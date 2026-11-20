// Extends OpenCode's nested AGENTS.md discovery to shell commands while deduplicating
// only instructions still visible in active history. OpenCode 1 loads `server`, which
// appends reminders to Bash and Read output. OpenCode 2 loads `setup`, which admits the
// instruction message native `read` uses for every shell call, including shell calls inside
// Code Mode programs. Verify with tests/shell-agents.test.js.
import { readFile, realpath, stat } from "node:fs/promises"
import os from "node:os"
import path from "node:path"

const INSTRUCTION_FILE = "AGENTS.md"
// OpenCode 2 reads CLAUDE.md in a directory without AGENTS.md (InstructionDiscovery.filenames
// and preferAgents) unless the CLI disables it (packages/cli/src/server-process.ts).
const CLAUDE_FILE = "CLAUDE.md"
const PLUGIN_METADATA = "shellAgents"
const INSTRUCTION_PREFIX = "Instructions from: "

function isInside(root, target) {
  const relative = path.relative(root, target)
  return relative !== "" && relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative)
}

async function pathIdentity(filepath) {
  try {
    return await realpath(filepath)
  } catch {
    return path.resolve(filepath)
  }
}

function carriesReminder(part, filepath) {
  return typeof part.state.output === "string"
    && part.state.output.includes(`${INSTRUCTION_PREFIX}${filepath}\n`)
}

async function loadedPaths(messages) {
  const result = new Set()
  for (const message of messages) {
    for (const part of message.parts ?? []) {
      if (part.type !== "tool" || part.state?.status !== "completed" || part.state.time?.compacted) continue

      let loaded
      if (part.tool === "read") loaded = part.state.metadata?.loaded
      if (part.tool === "bash") loaded = part.state.metadata?.[PLUGIN_METADATA]?.loaded
      if (!Array.isArray(loaded)) continue
      for (const filepath of loaded) {
        if (typeof filepath === "string" && carriesReminder(part, filepath)) {
          result.add(await pathIdentity(filepath))
        }
      }
    }
  }
  return result
}

// Match OpenCode's active native-compaction view. Callers provide newest-first messages.
function filterCompacted(messages) {
  const result = []
  const completed = new Set()
  let retain
  for (const message of messages) {
    result.push(message)
    if (retain) {
      if (message.info.id === retain) break
      continue
    }
    if (message.info.role === "user" && completed.has(message.info.id)) {
      const part = message.parts.find((item) => item.type === "compaction")
      if (!part) continue
      if (!part.tail_start_id) break
      retain = part.tail_start_id
      if (message.info.id === retain) break
      continue
    }
    if (message.info.role === "assistant" && message.info.summary && message.info.finish && !message.info.error) {
      completed.add(message.info.parentID)
    }
  }
  return result
}

function reminder(entries) {
  return `\n\n<system-reminder>\n${entries
    .map((entry) => `Instructions from: ${entry.filepath}\n${entry.content}`)
    .join("\n\n")}\n</system-reminder>`
}

// The first of `names` that is a file in `directory`. A later name stands in only where
// every earlier name is missing, even when the earlier file is empty.
async function instructionAt(directory, names) {
  for (const name of names) {
    const filepath = path.join(directory, name)
    try {
      if ((await stat(filepath)).isFile()) return filepath
    } catch (error) {
      if (error?.code !== "ENOENT" && error?.code !== "ENOTDIR") throw error
    }
  }
}

async function instructionsFor(root, rootReal, cwd, names) {
  // Native Read does not walk outside the OpenCode directory either.
  if (!isInside(root, cwd)) return []
  let cwdReal
  try {
    cwdReal = await realpath(cwd)
  } catch (error) {
    if (error?.code === "ENOENT" || error?.code === "ENOTDIR") return []
    throw error
  }
  if (!isInside(rootReal, cwdReal)) return []

  const files = []
  const seen = new Set()
  let current = cwd
  while (isInside(root, current)) {
    const filepath = await instructionAt(current, names)
    if (filepath) {
      try {
        const identity = await realpath(filepath)
        if (isInside(rootReal, identity) && !seen.has(identity)) {
          const content = await readFile(filepath, "utf8")
          if (content !== "") {
            seen.add(identity)
            files.push({ filepath, identity, content })
          }
        }
      } catch (error) {
        if (error?.code !== "ENOENT" && error?.code !== "ENOTDIR") throw error
      }
    }
    current = path.dirname(current)
  }
  return files
}

function responseData(response) {
  if (Array.isArray(response)) return response
  if (response?.error) throw new Error(String(response.error.message ?? response.error))
  if (Array.isArray(response?.data)) return response.data
  throw new Error("OpenCode returned an invalid session history response")
}

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error)
}

function diagnosticReminder(message) {
  return `<system-reminder>\nshell-agents could not load directory instructions: ${message}\n</system-reminder>`
}

function diagnostic(output, error) {
  const message = errorMessage(error)
  output.output += `\n\n${diagnosticReminder(message)}`
  output.metadata = {
    ...(output.metadata && typeof output.metadata === "object" ? output.metadata : {}),
    [PLUGIN_METADATA]: {
      ...(output.metadata?.[PLUGIN_METADATA] ?? {}),
      error: message,
    },
  }
}

async function ShellAgentsServer({ client, directory }) {
  const root = path.resolve(directory)
  const rootReal = await realpath(root)
  const sessions = new Map()
  const loading = new Map()
  const systemPaths = new Map()

  async function claims(sessionID) {
    const cached = sessions.get(sessionID)
    if (cached) return cached

    let pending = loading.get(sessionID)
    if (!pending) {
      pending = (async () => {
        const response = await client.session.messages({
          path: { id: sessionID },
          query: { directory: root },
        })
        // Session.messages without a limit returns chronological history.
        const loaded = await loadedPaths(filterCompacted([...responseData(response)].reverse()))
        const current = sessions.get(sessionID)
        if (current) return current
        if (loading.get(sessionID) === pending) sessions.set(sessionID, loaded)
        return loaded
      })()
      loading.set(sessionID, pending)
    }

    try {
      return await pending
    } finally {
      if (loading.get(sessionID) === pending) loading.delete(sessionID)
    }
  }

  async function handleRead(input, output) {
    const paths = output.metadata?.loaded
    if (!Array.isArray(paths) || paths.length === 0) return

    const entries = []
    for (const value of paths) {
      if (typeof value !== "string") return
      const filepath = path.resolve(value)
      try {
        entries.push({ filepath, identity: await pathIdentity(filepath), content: await readFile(filepath, "utf8") })
      } catch (error) {
        if (error?.code === "ENOENT" || error?.code === "ENOTDIR") return
        throw error
      }
    }

    const suffix = reminder(entries)
    if (!output.output.endsWith(suffix)) return // Images and PDFs expose loaded metadata without a reminder.

    const active = await claims(input.sessionID)
    const systemic = systemPaths.get(input.sessionID)
    const globalSystemic = systemPaths.get("")
    const kept = []
    for (const entry of entries) {
      if (active.has(entry.identity) || systemic?.has(entry.identity) || globalSystemic?.has(entry.identity)) continue
      active.add(entry.identity)
      kept.push(entry)
    }

    output.output = output.output.slice(0, -suffix.length) + (kept.length > 0 ? reminder(kept) : "")
    output.metadata = { ...output.metadata, loaded: kept.map((entry) => entry.filepath) }
  }

  async function handleBash(input, output) {
    const workdir = input.args?.workdir
    const cwd = path.resolve(root, typeof workdir === "string" ? workdir : ".")
    const entries = await instructionsFor(root, rootReal, cwd, [INSTRUCTION_FILE])
    if (entries.length === 0) return

    const active = await claims(input.sessionID)
    const systemic = systemPaths.get(input.sessionID)
    const globalSystemic = systemPaths.get("")
    const attached = []
    for (const entry of entries) {
      if (active.has(entry.identity) || systemic?.has(entry.identity) || globalSystemic?.has(entry.identity)) continue
      active.add(entry.identity)
      attached.push(entry)
    }
    if (attached.length === 0) return

    output.output += reminder(attached)
    output.metadata = {
      ...(output.metadata && typeof output.metadata === "object" ? output.metadata : {}),
      [PLUGIN_METADATA]: {
        ...(output.metadata?.[PLUGIN_METADATA] ?? {}),
        loaded: attached.map((entry) => entry.filepath),
      },
    }
  }

  return {
    "experimental.chat.messages.transform": async (_input, output) => {
      const bySession = new Map()
      for (const message of output.messages) {
        const sessionID = message.info?.sessionID
        if (typeof sessionID !== "string") continue
        const list = bySession.get(sessionID) ?? []
        list.push(message)
        bySession.set(sessionID, list)
      }
      for (const [sessionID, messages] of bySession) {
        sessions.set(sessionID, await loadedPaths(messages))
      }
    },
    "experimental.chat.system.transform": async (input, output) => {
      const loaded = new Set()
      for (const text of output.system) {
        for (const line of text.split("\n")) {
          if (!line.startsWith(INSTRUCTION_PREFIX)) continue
          const filepath = line.slice(INSTRUCTION_PREFIX.length)
          if (path.isAbsolute(filepath)) loaded.add(await pathIdentity(filepath))
        }
      }
      const key = input.sessionID ?? ""
      if (loaded.size > 0 || !systemPaths.has(key)) systemPaths.set(key, loaded)
    },
    event: async ({ event }) => {
      if (event.type !== "session.deleted") return
      const sessionID = event.properties.sessionID
      sessions.delete(sessionID)
      loading.delete(sessionID)
      systemPaths.delete(sessionID)
    },
    "tool.execute.after": async (input, output) => {
      try {
        const tool = input.tool.toLowerCase()
        if (tool === "read") await handleRead(input, output)
        if (tool === "bash") await handleBash(input, output)
      } catch (error) {
        diagnostic(output, error)
      }
    },
  }
}

// Native Read attaches nested instructions as a synthetic message whose text is
// `Instructions from: <path>\n<content>` blocks joined by blank lines, with the canonical
// paths in `metadata.instruction.paths` (packages/core/src/session/instructions.ts). The
// OpenCode 2 adapter publishes the same shape. A path counts only while its block is still
// in the text the model receives, and only with that metadata, so text alone cannot claim.
function addInstructionPaths(claims, metadata, text) {
  const paths = metadata?.instruction?.paths
  if (!Array.isArray(paths) || typeof text !== "string") return
  for (const filepath of paths) {
    if (typeof filepath !== "string" || !path.isAbsolute(filepath)) continue
    const block = `${INSTRUCTION_PREFIX}${filepath}\n`
    if (text.startsWith(block) || text.includes(`\n\n${block}`)) claims.add(filepath)
  }
}

// Model messages from the `context` hook. Only text the model receives counts; `metadata`
// is the stored message's metadata, which the host strips before the request. Compaction
// summaries and retained transcript arrive as text without instruction metadata, so a
// compacted synthetic claims nothing and the next shell attaches its files again.
function contextClaims(messages) {
  const claims = new Set()
  for (const message of messages) {
    const content = typeof message?.content === "string" ? [{ type: "text", text: message.content }] : message?.content
    if (!Array.isArray(content)) continue
    for (const part of content) {
      if (part?.type === "text") addInstructionPaths(claims, message.metadata, part.text)
    }
  }
  return claims
}

// Public messages from `session.context`, the active (post-compaction) history including
// synthetics promoted during the current step. Only synthetic messages claim: a summary
// compaction's `summary` and `metadata.recent` are transcript, and a provider compaction's
// `native.messages` replay only on the model that made it.
function historyClaims(messages) {
  const claims = new Set()
  for (const message of messages) {
    if (message?.type === "synthetic") addInstructionPaths(claims, message.metadata, message.text)
  }
  return claims
}

// Rejections from `ctx.session.*` for a session that no longer exists, such as a finished
// subagent child. The Promise adapter rejects with the core error (`Session.NotFoundError`).
function sessionGone(error) {
  return error?._tag === "Session.NotFoundError"
}

// Effect tagged errors can carry an empty message (`Session.SyntheticConflictError`).
function hostErrorMessage(error) {
  return errorMessage(error) || (typeof error?._tag === "string" && error._tag) || String(error)
}

// Mirrors OpenCode 2's shell working-directory resolution, including `~` expansion.
function shellDirectory(root, workdir) {
  if (typeof workdir !== "string") return root
  const home = os.homedir()
  const expanded = workdir === "~" ? home : workdir.startsWith("~/") ? path.join(home, workdir.slice(2)) : workdir
  return path.resolve(root, expanded)
}

function appendText(result, text) {
  const content = typeof result.content === "string" ? [{ type: "text", text: result.content }] : result.content
  if (Array.isArray(content)) result.content = [...content, { type: "text", text }]
}

// Matches the CLI's own check (packages/cli/src/server-process.ts `truthy`).
function truthy(value) {
  return value === "1" || value?.toLowerCase() === "true"
}

async function setupV2(ctx) {
  const names = truthy(process.env.OPENCODE_DISABLE_CLAUDE_CODE) || truthy(process.env.OPENCODE_DISABLE_CLAUDE_CODE_PROMPT)
    ? [INSTRUCTION_FILE]
    : [INSTRUCTION_FILE, CLAUDE_FILE]
  // sessionID -> { claims, pending, early, generation }.
  // - `claims`: canonical paths whose instruction message is in the model context.
  // - `pending`: each path this process admitted whose message is still in the session inbox,
  //   mapped to its admission token `{ inboxID }`. `inboxID` is unset while `synthetic` is in
  //   flight. Paths sharing one message share one token.
  // - `early`: inbox IDs delivered or cancelled before their `synthetic` call returned.
  // - `generation`: counts `context` hooks and history rewrites, so a history read that one
  //   overtook is dropped.
  const sessions = new Map()

  function recordFor(sessionID) {
    let record = sessions.get(sessionID)
    if (!record) {
      record = { claims: new Set(), pending: new Map(), early: new Set(), generation: 0 }
      sessions.set(sessionID, record)
    }
    return record
  }

  function claimed(record, identity) {
    return record.claims.has(identity) || record.pending.has(identity)
  }

  function release(record, token) {
    for (const [identity, owner] of record.pending) {
      if (owner === token) record.pending.delete(identity)
    }
  }

  // `early` only needs entries while an admission is in flight.
  function trimEarly(record) {
    for (const token of record.pending.values()) {
      if (token.inboxID === undefined) return
    }
    record.early.clear()
  }

  // The host removed an inbox item: promoted it into history, or cancelled it.
  function inboxSettled(sessionID, inboxID) {
    const record = sessions.get(sessionID)
    if (!record) return
    let matched = false
    let inFlight = false
    for (const [identity, token] of record.pending) {
      if (token.inboxID === inboxID) {
        record.pending.delete(identity)
        matched = true
      } else if (token.inboxID === undefined) inFlight = true
    }
    if (!matched && inFlight) record.early.add(inboxID)
  }

  async function handleShell(event) {
    const sessionID = event.sessionID
    const record = recordFor(sessionID)
    const session = await ctx.session.get({ sessionID })
    const root = path.resolve(session.location.directory)
    const rootReal = await realpath(root)
    const cwd = shellDirectory(root, event.input?.workdir)
    const entries = await instructionsFor(root, rootReal, cwd, names)
    // A `session.deleted` handled during an await removed the record; do not bring it back.
    if (entries.length === 0 || sessions.get(sessionID) !== record) return

    // A `read` earlier in this step publishes its message before it returns, after the step's
    // `context` hook ran, so only history shows it. History also covers a restarted process.
    if (entries.some((entry) => !claimed(record, entry.identity))) {
      const generation = record.generation
      const history = historyClaims(await ctx.session.context({ sessionID }))
      if (sessions.get(sessionID) !== record) return
      // A `context` hook that ran during the read already reflects newer history.
      if (record.generation === generation) for (const identity of history) record.claims.add(identity)
    }

    // No awaits until the claims are taken, so concurrent shells cannot both admit one file.
    // A `context` hook may have started the next step meanwhile; the message is still due.
    const fresh = entries.filter((entry) => !claimed(record, entry.identity))
    if (fresh.length === 0) return
    const token = {}
    for (const entry of fresh) record.pending.set(entry.identity, token)

    let admitted
    try {
      // The message native `read` publishes, steered into the next model step. With
      // `resume: false` a shell that finishes while the session is idle, such as one in a
      // detached Code Mode program, waits for the next turn instead of starting one.
      admitted = await ctx.session.synthetic({
        sessionID,
        text: fresh.map((entry) => `${INSTRUCTION_PREFIX}${entry.identity}\n${entry.content}`).join("\n\n"),
        description: `Loaded ${fresh.map((entry) => path.relative(rootReal, entry.identity)).join(", ")}`,
        metadata: { instruction: { paths: fresh.map((entry) => entry.identity) } },
        delivery: "steer",
        resume: false,
      })
    } catch (error) {
      release(record, token)
      trimEarly(record)
      throw error
    }
    token.inboxID = admitted?.id
    if (record.early.delete(token.inboxID)) release(record, token)
    trimEarly(record)
  }

  await ctx.session.hook("context", (event) => {
    const record = recordFor(event.sessionID)
    record.generation++
    record.claims = contextClaims(event.messages)
    // A pending path whose message is visible needs no separate claim. Retried steps run this
    // hook without promoting the inbox, so a path that is not visible stays pending until the
    // host reports its message delivered or removed.
    for (const identity of record.pending.keys()) {
      if (record.claims.has(identity)) record.pending.delete(identity)
    }
  })

  await ctx.tool.hook("execute.after", async (event) => {
    // Shell calls inside Code Mode `execute` programs reach this hook as `shell` too.
    if (event.tool !== "shell" || event.status !== "completed") return
    try {
      await handleShell(event)
    } catch (error) {
      if (sessionGone(error)) {
        sessions.delete(event.sessionID)
        return
      }
      const message = hostErrorMessage(error)
      appendText(event.result, diagnosticReminder(message))
      event.result.metadata = {
        ...(event.result.metadata && typeof event.result.metadata === "object" ? event.result.metadata : {}),
        [PLUGIN_METADATA]: { error: message },
      }
    }
  })

  // Inbox lifecycle (packages/schema/src/session-event.ts, core session/projector.ts):
  // `session.inbox.delivered` promotes the item into history under the same ID, and
  // `session.inbox.cancelled` deletes it. `session.revert.committed` deletes every message and
  // inbox row at or after the boundary message, which the plugin cannot locate, so it releases
  // all pending paths and claims of that session. `session.compaction.ended` replaces history,
  // and a manual compaction runs no `context` hook, so it drops the claims; it leaves the inbox
  // alone, so pending paths stay. A session's inbox goes with `session.deleted`. Dropped claims
  // matter when a shell runs while the session is idle, such as one in a detached Code Mode
  // program, since no `context` hook refreshes them first.
  //
  // Events arrive asynchronously, unordered against hooks. A delivery event that lands after
  // the next `context` hook changes nothing, since that hook already released the visible
  // path. If compaction removes the message in that window, its path stays pending until the
  // event arrives. If the subscription ends, pending paths are released only by a `context`
  // hook that shows their message.
  const subscription = new AbortController()
  void (async () => {
    const types = [
      "session.inbox.delivered",
      "session.inbox.cancelled",
      "session.revert.committed",
      "session.compaction.ended",
      "session.deleted",
    ]
    for await (const event of ctx.event.subscribe({ types, signal: subscription.signal })) {
      const sessionID = event?.data?.sessionID
      if (event?.type === "session.inbox.delivered" || event?.type === "session.inbox.cancelled") {
        inboxSettled(sessionID, event.data.inboxID)
      } else if (event?.type === "session.revert.committed") {
        const record = sessions.get(sessionID)
        if (record) {
          record.pending.clear()
          record.early.clear()
          record.claims.clear()
          record.generation++
        }
      } else if (event?.type === "session.compaction.ended") {
        const record = sessions.get(sessionID)
        if (record) {
          record.claims.clear()
          record.generation++
        }
      } else if (event?.type === "session.deleted") {
        sessions.delete(sessionID)
      }
    }
  })().catch(() => {})

  return () => {
    subscription.abort()
    sessions.clear()
  }
}

export default { id: "shell-agents", server: ShellAgentsServer, setup: setupV2 }
