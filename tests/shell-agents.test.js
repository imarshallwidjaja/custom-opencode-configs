import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import { chmod, mkdir, mkdtemp, realpath, rm, symlink, writeFile } from "node:fs/promises"
import os from "node:os"
import path from "node:path"

import shellAgents from "../profiles/base/plugins/shell-agents.js"

const ShellAgentsPlugin = shellAgents.server

let sandbox

beforeAll(async () => {
  sandbox = await mkdtemp(path.join(os.tmpdir(), "shell-agents-"))
})

afterAll(async () => {
  await rm(sandbox, { recursive: true, force: true })
})

function client(messages = [], error) {
  return {
    session: {
      async messages() {
        if (error) throw error
        return { data: messages }
      },
    },
  }
}

async function hooks(root, messages = [], error) {
  return ShellAgentsPlugin({ client: client(messages, error), directory: root })
}

function output(text = "command output") {
  return { title: "test", output: text, metadata: { exit: 0, retained: true } }
}

function message(sessionID, id, parts, info = {}) {
  return { info: { id, sessionID, role: "assistant", ...info }, parts }
}

function tool(toolName, loaded, output, compacted) {
  const metadata = toolName === "read"
    ? { loaded }
    : { shellAgents: { loaded } }
  return {
    type: "tool",
    tool: toolName,
    state: {
      status: "completed",
      metadata,
      output,
      time: { start: 1, end: 2, ...(compacted ? { compacted: 3 } : {}) },
    },
  }
}

function wrapper(entries) {
  return `\n\n<system-reminder>\n${entries
    .map(([filepath, content]) => `Instructions from: ${filepath}\n${content}`)
    .join("\n\n")}\n</system-reminder>`
}

async function prime(plugin, sessionID, messages = []) {
  await plugin["experimental.chat.messages.transform"]({}, {
    messages: messages.length > 0
      ? messages
      : [{ info: { id: "user", sessionID, role: "user" }, parts: [] }],
  })
}

async function bash(plugin, sessionID, workdir, result = output()) {
  await plugin["tool.execute.after"](
    { tool: "bash", sessionID, callID: crypto.randomUUID(), args: { command: "pwd", workdir } },
    result,
  )
  return result
}

describe("shell AGENTS instructions", () => {
  test("appends exact nearest-first wrappers below the OpenCode directory", async () => {
    const root = path.join(sandbox, "order")
    const project = path.join(root, "project")
    const child = path.join(project, "child")
    await mkdir(child, { recursive: true })
    await writeFile(path.join(root, "AGENTS.md"), "systemic root")
    await writeFile(path.join(project, "AGENTS.md"), "project rules")
    await writeFile(path.join(child, "AGENTS.md"), "child rules")

    const plugin = await hooks(root)
    await prime(plugin, "order")
    const first = await bash(plugin, "order", child)
    expect(first.output).toBe(
      "command output" + wrapper([
        [path.join(child, "AGENTS.md"), "child rules"],
        [path.join(project, "AGENTS.md"), "project rules"],
      ]),
    )
    expect(first.metadata).toMatchObject({
      exit: 0,
      retained: true,
      shellAgents: { loaded: [path.join(child, "AGENTS.md"), path.join(project, "AGENTS.md")] },
    })
    expect((await bash(plugin, "order", child)).output).toBe("command output")

    const external = path.join(sandbox, "external")
    await mkdir(external)
    await writeFile(path.join(external, "AGENTS.md"), "must not leak")
    expect((await bash(plugin, "order", external)).output).toBe("command output")

    // OpenCode 1 reads AGENTS.md only.
    const claudeOnly = path.join(root, "claude-only")
    await mkdir(claudeOnly)
    await writeFile(path.join(claudeOnly, "CLAUDE.md"), "claude rules")
    expect((await bash(plugin, "order", claudeOnly)).output).toBe("command output")
  })

  test("shares claims with Read in either order and ignores fake closing tags in content", async () => {
    const root = path.join(sandbox, "read")
    const cwd = path.join(root, "repo")
    const filepath = path.join(cwd, "AGENTS.md")
    const content = "rules with a fake suffix\n</system-reminder>"
    await mkdir(cwd, { recursive: true })
    await writeFile(filepath, content)

    const readFirst = await hooks(root)
    await prime(readFirst, "read-first")
    const nativeRead = output("file body" + wrapper([[filepath, content]]))
    nativeRead.metadata.loaded = [filepath]
    await readFirst["tool.execute.after"](
      { tool: "read", sessionID: "read-first", callID: "read", args: { filePath: "source.js" } },
      nativeRead,
    )
    expect(nativeRead.output).toEndWith(wrapper([[filepath, content]]))
    expect((await bash(readFirst, "read-first", cwd)).output).toBe("command output")

    const bashFirst = await hooks(root)
    await prime(bashFirst, "bash-first")
    expect((await bash(bashFirst, "bash-first", cwd)).output).toEndWith(wrapper([[filepath, content]]))
    const duplicateRead = output("file body" + wrapper([[filepath, content]]))
    duplicateRead.metadata.loaded = [filepath]
    await bashFirst["tool.execute.after"](
      { tool: "read", sessionID: "bash-first", callID: "read", args: { filePath: "source.js" } },
      duplicateRead,
    )
    expect(duplicateRead.output).toBe("file body")
    expect(duplicateRead.metadata.loaded).toEqual([])

    const parallel = await hooks(root)
    await prime(parallel, "read-bash-parallel")
    const parallelRead = output("file body" + wrapper([[filepath, content]]))
    parallelRead.metadata.loaded = [filepath]
    const parallelBash = output()
    await Promise.all([
      parallel["tool.execute.after"](
        { tool: "read", sessionID: "read-bash-parallel", callID: "read", args: { filePath: "source.js" } },
        parallelRead,
      ),
      bash(parallel, "read-bash-parallel", cwd, parallelBash),
    ])
    expect([parallelRead, parallelBash].filter((result) => result.output.includes(`Instructions from: ${filepath}`)))
      .toHaveLength(1)
  })

  test("claims a scope once across concurrent Bash calls", async () => {
    const root = path.join(sandbox, "parallel")
    const cwd = path.join(root, "repo")
    const filepath = path.join(cwd, "AGENTS.md")
    await mkdir(cwd, { recursive: true })
    await writeFile(filepath, "parallel rules")
    const plugin = await hooks(root)
    await prime(plugin, "parallel")

    const results = await Promise.all([
      bash(plugin, "parallel", cwd),
      bash(plugin, "parallel", cwd),
    ])
    expect(results.filter((result) => result.output.includes(`Instructions from: ${filepath}`))).toHaveLength(1)

    await prime(plugin, "other-session")
    expect((await bash(plugin, "other-session", cwd)).output).toContain(`Instructions from: ${filepath}`)
  })

  test("reattaches after pruning but honors an un-compacted retained tail", async () => {
    const root = path.join(sandbox, "compaction")
    const cwd = path.join(root, "repo")
    const filepath = path.join(cwd, "AGENTS.md")
    await mkdir(cwd, { recursive: true })
    await writeFile(filepath, "compaction rules")
    const plugin = await hooks(root)

    await prime(plugin, "pruned", [message("pruned", "a1", [tool("bash", [filepath], wrapper([[filepath, "compaction rules"]]), true)])])
    expect((await bash(plugin, "pruned", cwd)).output).toContain(`Instructions from: ${filepath}`)

    await prime(plugin, "retained", [message("retained", "a2", [tool("read", [filepath], wrapper([[filepath, "compaction rules"]]))])])
    expect((await bash(plugin, "retained", cwd)).output).toBe("command output")

    await prime(plugin, "retained", [])
    expect((await bash(plugin, "retained", cwd)).output).toContain(`Instructions from: ${filepath}`)
  })

  test("recovers active dedup from persisted history after plugin restart", async () => {
    const root = path.join(sandbox, "restart")
    const cwd = path.join(root, "repo")
    const filepath = path.join(cwd, "AGENTS.md")
    await mkdir(cwd, { recursive: true })
    await writeFile(filepath, "restart rules")
    const history = [message("restart", "a1", [tool("bash", [filepath], wrapper([[filepath, "restart rules"]]))])]

    const restartedProcess = await hooks(root, history)
    expect((await bash(restartedProcess, "restart", cwd)).output).toBe("command output")

    const droppedDir = path.join(root, "dropped")
    const retainedDir = path.join(root, "retained")
    const dropped = path.join(droppedDir, "AGENTS.md")
    const retained = path.join(retainedDir, "AGENTS.md")
    await mkdir(droppedDir)
    await mkdir(retainedDir)
    await writeFile(dropped, "dropped rules")
    await writeFile(retained, "retained rules")
    // Session.messages without a limit returns oldest-first history.
    const compactedHistory = [
      message("native-compaction", "old-assistant", [tool("read", [dropped], wrapper([[dropped, "dropped rules"]]))]),
      message("native-compaction", "tail-user", [], { role: "user" }),
      message("native-compaction", "tail-assistant", [tool("read", [retained], wrapper([[retained, "retained rules"]]))]),
      message("native-compaction", "compact", [{ type: "compaction", tail_start_id: "tail-user" }], { role: "user" }),
      message("native-compaction", "summary", [], {
        summary: true,
        finish: "stop",
        parentID: "compact",
      }),
      message("native-compaction", "continue", [], { role: "user" }),
    ]
    const compactedRestart = await hooks(root, compactedHistory)
    expect((await bash(compactedRestart, "native-compaction", retainedDir)).output).toBe("command output")
    expect((await bash(compactedRestart, "native-compaction", droppedDir)).output)
      .toContain(`Instructions from: ${dropped}`)
  })

  test("reattaches when media or compacted output retains metadata without a visible reminder", async () => {
    const root = path.join(sandbox, "media")
    const cwd = path.join(root, "repo")
    const filepath = path.join(cwd, "AGENTS.md")
    await mkdir(cwd, { recursive: true })
    await writeFile(filepath, "media rules")
    const plugin = await hooks(root)
    await prime(plugin, "media")

    const mediaRead = output("Image read successfully")
    mediaRead.metadata.loaded = [filepath]
    await plugin["tool.execute.after"](
      { tool: "read", sessionID: "media", callID: "read", args: { filePath: "image.png" } },
      mediaRead,
    )
    expect((await bash(plugin, "media", cwd)).output).toContain(`Instructions from: ${filepath}`)

    const mediaHistory = [message("media-restart", "a1", [tool("read", [filepath], "Image read successfully")])]
    const mediaTransform = await hooks(root)
    await prime(mediaTransform, "media-transform", [
      message("media-transform", "a1", [tool("read", [filepath], "Image read successfully")]),
    ])
    expect((await bash(mediaTransform, "media-transform", cwd)).output).toContain(`Instructions from: ${filepath}`)
    const mediaRestart = await hooks(root, mediaHistory)
    expect((await bash(mediaRestart, "media-restart", cwd)).output).toContain(`Instructions from: ${filepath}`)

    const omittedPart = tool(
      "bash",
      [filepath],
      "Output omitted due to a compaction operation. [content-id]",
    )
    const omittedHistory = [message("omitted", "a1", [omittedPart])]
    const omittedTransform = await hooks(root)
    await prime(omittedTransform, "omitted-transform", [message("omitted-transform", "a1", [omittedPart])])
    expect((await bash(omittedTransform, "omitted-transform", cwd)).output).toContain(`Instructions from: ${filepath}`)
    const omittedRestart = await hooks(root, omittedHistory)
    expect((await bash(omittedRestart, "omitted", cwd)).output).toContain(`Instructions from: ${filepath}`)
  })

  test("skips empty instructions and paths already present in the system prompt", async () => {
    const root = path.join(sandbox, "system")
    const emptyDir = path.join(root, "empty")
    const configuredDir = path.join(root, "configured")
    const configured = path.join(configuredDir, "AGENTS.md")
    await mkdir(emptyDir, { recursive: true })
    await mkdir(configuredDir)
    await writeFile(path.join(emptyDir, "AGENTS.md"), "")
    await writeFile(configured, "configured rules")

    const plugin = await hooks(root)
    await prime(plugin, "systemic")
    await prime(plugin, "other")
    expect((await bash(plugin, "systemic", emptyDir)).output).toBe("command output")

    await plugin["experimental.chat.system.transform"](
      { sessionID: "systemic", model: {} },
      { system: [`base system\nInstructions from: ${configured}\nconfigured rules`] },
    )
    await plugin["experimental.chat.system.transform"](
      { sessionID: "systemic", model: {} },
      { system: [] },
    )
    expect((await bash(plugin, "systemic", configuredDir)).output).toBe("command output")
    expect((await bash(plugin, "other", configuredDir)).output).toContain(`Instructions from: ${configured}`)

    await plugin.event({
      event: { type: "session.deleted", properties: { sessionID: "systemic", info: {} } },
    })
    expect((await bash(plugin, "systemic", configuredDir)).output).toContain(`Instructions from: ${configured}`)
  })

  test("rejects external real paths but preserves in-tree directory symlinks", async () => {
    const root = path.join(sandbox, "symlinks")
    const external = path.join(sandbox, "symlinks-external")
    const linkedCwd = path.join(root, "external-cwd")
    const linkedFileDir = path.join(root, "external-file")
    const internal = path.join(root, "internal")
    const internalLink = path.join(root, "internal-link")
    await mkdir(root)
    await mkdir(external)
    await mkdir(linkedFileDir)
    await mkdir(internal)
    const externalAgent = path.join(external, "AGENTS.md")
    await writeFile(externalAgent, "external rules")
    await chmod(externalAgent, 0o000)
    await writeFile(path.join(internal, "AGENTS.md"), "internal rules")
    await symlink(external, linkedCwd)
    await symlink(externalAgent, path.join(linkedFileDir, "AGENTS.md"))
    await symlink(internal, internalLink)

    const plugin = await hooks(root)
    await prime(plugin, "external-cwd")
    await prime(plugin, "external-file")
    await prime(plugin, "internal-link")
    expect((await bash(plugin, "external-cwd", linkedCwd)).output).toBe("command output")
    expect((await bash(plugin, "external-file", linkedFileDir)).output).toBe("command output")
    expect((await bash(plugin, "internal-link", internalLink)).output)
      .toContain(`Instructions from: ${path.join(internalLink, "AGENTS.md")}`)
  })

  test("keeps shell output visible when history or filesystem inspection fails", async () => {
    const apiRoot = path.join(sandbox, "api-error")
    const apiCwd = path.join(apiRoot, "repo")
    await mkdir(apiCwd, { recursive: true })
    await writeFile(path.join(apiCwd, "AGENTS.md"), "api rules")
    const apiPlugin = await hooks(apiRoot, [], new Error("history unavailable"))
    const apiResult = await bash(apiPlugin, "api-error", apiCwd)
    expect(apiResult.output).toStartWith("command output")
    expect(apiResult.output).toContain("history unavailable")
    expect(apiResult.metadata).toMatchObject({ exit: 0, retained: true, shellAgents: { error: "history unavailable" } })

    const fsRoot = path.join(sandbox, "fs-error")
    const fsCwd = path.join(fsRoot, "repo")
    await mkdir(fsCwd, { recursive: true })
    await symlink("AGENTS.md", path.join(fsCwd, "AGENTS.md"))
    const fsPlugin = await hooks(fsRoot)
    await prime(fsPlugin, "fs-error")
    const fsResult = await bash(fsPlugin, "fs-error", fsCwd)
    expect(fsResult.output).toStartWith("command output")
    expect(fsResult.metadata.shellAgents.error).toContain("symbolic links")
  })
})

// OpenCode 2 host double: the Promise plugin context surface shell-agents uses, with the
// result, message, and history shapes of OpenCode v2.3.2. `synthetics` records every
// admitted instruction message.
function v2Host({ roots = {}, history = {}, historyError, historyDelay, syntheticError, syntheticDelay } = {}) {
  const hooks = {}
  const events = []
  const synthetics = []
  let wake
  const subscription = {}
  const calls = { context: 0, synthetic: 0 }
  const ctx = {
    session: {
      async get({ sessionID }) {
        return { id: sessionID, location: { directory: roots[sessionID] ?? roots.default } }
      },
      async context({ sessionID }) {
        calls.context++
        if (historyDelay) await historyDelay
        if (historyError) throw historyError
        return history[sessionID] ?? []
      },
      async synthetic(input) {
        calls.synthetic++
        if (syntheticDelay) await syntheticDelay
        if (syntheticError) throw syntheticError
        synthetics.push(structuredClone(input))
        return { id: `msg_${synthetics.length}`, sessionID: input.sessionID, delivery: input.delivery }
      },
      async hook(name, callback) {
        hooks[`session.${name}`] = callback
        return { dispose: async () => {} }
      },
    },
    tool: {
      async hook(name, callback) {
        hooks[`tool.${name}`] = callback
        return { dispose: async () => {} }
      },
    },
    event: {
      subscribe({ types, signal }) {
        subscription.types = types
        subscription.active = true
        return {
          async *[Symbol.asyncIterator]() {
            try {
              while (!signal.aborted) {
                if (events.length > 0) {
                  const event = events.shift()
                  if (!types || types.includes(event.type)) yield event
                } else await new Promise((resolve) => {
                  wake = resolve
                  signal.addEventListener("abort", resolve, { once: true })
                })
              }
            } finally {
              subscription.active = false
            }
          },
        }
      },
    },
  }
  return {
    ctx,
    hooks,
    calls,
    history,
    synthetics,
    subscription,
    // Pushes a host event and lets the plugin's subscriber handle it.
    async emit(type, data) {
      events.push({ type, data })
      wake?.()
      await Bun.sleep(5)
    },
  }
}

async function v2Plugin(options, env = {}) {
  const host = v2Host(options)
  // The plugin reads the CLAUDE.md switches once, at setup, as the CLI does at launch.
  const saved = Object.fromEntries(Object.keys(env).map((key) => [key, process.env[key]]))
  Object.assign(process.env, env)
  try {
    host.cleanup = await shellAgents.setup(host.ctx)
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  }
  return host
}

// The shell tool's result: structured `output` for Code Mode programs, `content` for the model.
function shellResult(text = "command output") {
  return {
    output: { output: text, wallTimeSeconds: 0.1, exitCode: 0 },
    content: [{ type: "text", text }],
    metadata: { status: "completed", truncated: false, exit: 0 },
  }
}

async function shell(host, sessionID, workdir, result = shellResult(), event = {}) {
  await host.hooks["tool.execute.after"]({
    tool: "shell",
    sessionID,
    agent: "build",
    messageID: "message",
    id: crypto.randomUUID(),
    input: { command: "pwd", ...(workdir === undefined ? {} : { workdir }) },
    status: "completed",
    result,
    ...event,
  })
  return result
}

// Paths admitted for `sessionID` since the host started, or since `from` admissions.
function admitted(host, sessionID, from = 0) {
  return host.synthetics
    .slice(from)
    .filter((input) => input.sessionID === sessionID)
    .flatMap((input) => input.metadata.instruction.paths)
}

// Runs `run` and returns the paths it admitted for `sessionID`.
async function admits(host, sessionID, run) {
  const from = host.synthetics.length
  await run()
  return admitted(host, sessionID, from)
}

function instructionText(entries) {
  return entries.map(([filepath, content]) => `Instructions from: ${filepath}\n${content}`).join("\n\n")
}

// An instruction message as the `context` hook shows it once promoted: a user text message
// that still carries the stored metadata.
function contextMessage(text, paths) {
  return { role: "user", content: [{ type: "text", text }], ...(paths ? { metadata: { instruction: { paths } } } : {}) }
}

// The same message as `session.context` returns it.
function historyMessage(text, paths) {
  return { type: "synthetic", text, description: "Loaded", ...(paths ? { metadata: { instruction: { paths } } } : {}) }
}

async function context(host, sessionID, ...messages) {
  await host.hooks["session.context"]({
    messages: [{ role: "user", content: [{ type: "text", text: "go" }] }, ...messages],
    sessionID,
    agent: "build",
    model: {},
    system: [],
    options: {},
    tools: {},
  })
}

// Waits for a host call the test is about to race against.
async function until(condition) {
  for (let attempt = 0; !condition(); attempt++) {
    if (attempt === 200) throw new Error("host call did not happen")
    await Bun.sleep(5)
  }
}

async function tree(name, files) {
  const root = await realpath(await mkdtemp(path.join(sandbox, `${name}-`)))
  for (const [relative, content] of Object.entries(files)) {
    await mkdir(path.join(root, path.dirname(relative)), { recursive: true })
    await writeFile(path.join(root, relative), content)
  }
  return root
}

describe("OpenCode 2 shell AGENTS instructions", () => {
  test("exports one plugin for both hosts", () => {
    expect(shellAgents.id).toBe("shell-agents")
    expect(typeof shellAgents.server).toBe("function")
    expect(typeof shellAgents.setup).toBe("function")
  })

  test("admits one steered instruction message in native read's shape and leaves the result alone", async () => {
    const root = await tree("v2-order", {
      "AGENTS.md": "root rules",
      "project/AGENTS.md": "project rules",
      "project/child/AGENTS.md": "child rules",
      "project/sibling/AGENTS.md": "sibling rules",
      "project/empty/AGENTS.md": "",
    })
    const external = await tree("v2-order-external", { "AGENTS.md": "must not leak" })
    const host = await v2Plugin({ roots: { default: root } })
    const child = path.join(root, "project/child/AGENTS.md")
    const project = path.join(root, "project/AGENTS.md")
    const sibling = path.join(root, "project/sibling/AGENTS.md")

    const first = await shell(host, "s1", "project/child")
    expect(first).toEqual(shellResult())
    expect(host.synthetics).toEqual([{
      sessionID: "s1",
      text: `Instructions from: ${child}\nchild rules\n\nInstructions from: ${project}\nproject rules`,
      description: "Loaded project/child/AGENTS.md, project/AGENTS.md",
      metadata: { instruction: { paths: [child, project] } },
      delivery: "steer",
      resume: false,
    }])

    // Later shells in the same step, before any `context` hook shows the message, add nothing.
    expect(await admits(host, "s1", () => shell(host, "s1", path.join(root, "project/child")))).toEqual([])
    expect(await admits(host, "s1", () => shell(host, "s1", "project/sibling"))).toEqual([sibling])
    expect(await admits(host, "s1", async () => {
      await shell(host, "s1", "project/empty")
      await shell(host, "s1", undefined)
      await shell(host, "s1", external)
    })).toEqual([])

    expect(await admits(host, "s2", () => shell(host, "s2", "project/child"))).toEqual([child, project])
  })

  test("admits shared ancestors once across concurrent shells and sessions", async () => {
    const root = await tree("v2-parallel", {
      "repo/AGENTS.md": "shared rules",
      "repo/a/AGENTS.md": "a rules",
      "repo/b/AGENTS.md": "b rules",
    })
    let releaseHistory
    let releaseSynthetic
    const host = await v2Plugin({
      roots: { default: root },
      historyDelay: new Promise((resolve) => (releaseHistory = resolve)),
      syntheticDelay: new Promise((resolve) => (releaseSynthetic = resolve)),
    })
    const pending = [
      shell(host, "p1", "repo/a"),
      shell(host, "p1", "repo/b"),
      shell(host, "p1", "repo/a"),
      shell(host, "p2", "repo/a"),
      shell(host, "p2", "repo/b"),
    ]
    await Bun.sleep(10)
    releaseHistory()
    await Bun.sleep(10)
    // A shell that starts while earlier admissions are still in flight sees their claims.
    pending.push(shell(host, "p1", "repo/b"))
    await Bun.sleep(10)
    releaseSynthetic()
    await Promise.all(pending)
    for (const session of ["p1", "p2"]) {
      expect(admitted(host, session).sort()).toEqual(["repo/AGENTS.md", "repo/a/AGENTS.md", "repo/b/AGENTS.md"].map((file) => path.join(root, file)))
    }
  })

  test("leaves Read, failed shells, and the execute tool to the host", async () => {
    const root = await tree("v2-read", { "repo/AGENTS.md": "repo rules", "repo/file.txt": "body" })
    const host = await v2Plugin({ roots: { default: root } })
    const read = { output: { type: "text-page" }, content: [{ type: "text", text: "1: body" }], metadata: { truncated: false } }
    const before = structuredClone(read)
    await host.hooks["tool.execute.after"]({ tool: "read", sessionID: "r", id: "read", input: { path: "repo/file.txt" }, status: "completed", result: read })
    expect(read).toEqual(before)

    const failed = { tool: "shell", sessionID: "r", id: "fail", input: { command: "false", workdir: "repo" }, status: "error", error: { message: "boom" } }
    const failedBefore = structuredClone(failed)
    await host.hooks["tool.execute.after"](failed)
    expect(failed).toEqual(failedBefore)
    expect(host.calls.synthetic).toBe(0)
    expect(await admits(host, "r", () => shell(host, "r", "repo"))).toEqual([path.join(root, "repo/AGENTS.md")])
  })

  test("delivers shells inside Code Mode programs without execute hooks", async () => {
    const root = await tree("v2-codemode", { "repo/AGENTS.md": "codemode rules" })
    const filepath = path.join(root, "repo/AGENTS.md")
    const host = await v2Plugin({ roots: { default: root } })
    expect(host.hooks["tool.execute.before"]).toBeUndefined()

    // A nested `tools.shell` call reaches `execute.after` as `shell` with the program's
    // message; the program reads its structured output, which stays as the command left it.
    const nested = await shell(host, "m", "repo", shellResult(), { messageID: "msg_1" })
    expect(nested).toEqual(shellResult())
    expect(admitted(host, "m")).toEqual([filepath])

    const program = {
      tool: "execute",
      sessionID: "m",
      messageID: "msg_1",
      id: "exec",
      input: { code: "await tools.shell({ workdir: 'repo' })" },
      status: "completed",
      result: { output: { output: "program result" }, content: [{ type: "text", text: "program result" }], metadata: {} },
    }
    const programBefore = structuredClone(program)
    await host.hooks["tool.execute.after"](program)
    expect(program).toEqual(programBefore)
    expect(host.calls.synthetic).toBe(1)
  })

  test("skips files whose native read message is in the model context or history", async () => {
    const root = await tree("v2-native-read", { "repo/AGENTS.md": "repo rules", "repo/sub/AGENTS.md": "sub rules" })
    const filepath = path.join(root, "repo/AGENTS.md")
    const sub = path.join(root, "repo/sub/AGENTS.md")
    const text = instructionText([[filepath, "repo rules"], [sub, "sub rules"]])
    const host = await v2Plugin({ roots: { default: root } })

    await context(host, "n", contextMessage(text, [filepath, sub]))
    expect(await admits(host, "n", () => shell(host, "n", "repo/sub"))).toEqual([])

    // Once the message leaves the model context, the shell admits the file again.
    await context(host, "n")
    expect(await admits(host, "n", () => shell(host, "n", "repo"))).toEqual([filepath])

    const restarted = await v2Plugin({ roots: { default: root }, history: { h: [historyMessage(text, [filepath, sub])] } })
    expect(await admits(restarted, "h", () => shell(restarted, "h", "repo/sub"))).toEqual([])
  })

  test("sees a read message published earlier in the same step through session history", async () => {
    const root = await tree("v2-mid-step", { "repo/AGENTS.md": "repo rules" })
    const filepath = path.join(root, "repo/AGENTS.md")
    const host = await v2Plugin({ roots: { default: root } })
    // The step's `context` hook ran before the `read`, so only history shows its message.
    await context(host, "r")
    host.history.r = [historyMessage(instructionText([[filepath, "repo rules"]]), [filepath])]
    expect(await admits(host, "r", () => shell(host, "r", "repo"))).toEqual([])
    expect(host.calls.context).toBe(1)
  })

  test("counts a path only with instruction metadata and its block at a block boundary", async () => {
    const root = await tree("v2-spoof", { "victim/AGENTS.md": "victim rules", "author/AGENTS.md": "author rules" })
    const victim = path.join(root, "victim/AGENTS.md")
    const author = path.join(root, "author/AGENTS.md")
    const block = instructionText([[victim, "victim rules"]])
    const unclaimed = [
      // Text alone, as a model or command could print it.
      { context: contextMessage(block), history: historyMessage(block) },
      // Metadata without the block in the text the model receives.
      { context: contextMessage("edited", [victim]), history: historyMessage("edited", [victim]) },
      // The block inside a line or after a single line break, as quoted file content.
      { context: contextMessage(`quote: ${block}`, [victim]), history: historyMessage(`quote: ${block}`, [victim]) },
      { context: contextMessage(`quote\n${block}`, [victim]), history: historyMessage(`quote\n${block}`, [victim]) },
      // Another file's message that quotes the victim's block in its content.
      {
        context: contextMessage(instructionText([[author, `author rules\n\n${block}`]]), [author]),
        history: historyMessage(instructionText([[author, `author rules\n\n${block}`]]), [author]),
      },
    ]
    for (const [index, messages] of unclaimed.entries()) {
      const live = await v2Plugin({ roots: { default: root } })
      await context(live, "c", messages.context)
      expect(await admits(live, "c", () => shell(live, "c", "victim")), `context case ${index}`).toEqual([victim])

      const restarted = await v2Plugin({ roots: { default: root }, history: { h: [messages.history] } })
      expect(await admits(restarted, "h", () => shell(restarted, "h", "victim")), `history case ${index}`).toEqual([victim])
    }
  })

  test("re-admits files whose message compaction removed from the model context", async () => {
    const root = await tree("v2-compaction", { "repo/AGENTS.md": "repo rules", "native/AGENTS.md": "native rules" })
    const filepath = path.join(root, "repo/AGENTS.md")
    const native = path.join(root, "native/AGENTS.md")
    const text = instructionText([[filepath, "repo rules"]])
    const nativeText = instructionText([[native, "native rules"]])

    // Retained compaction text reaches the `context` hook as a flattened user message.
    const host = await v2Plugin({ roots: { default: root } })
    await context(host, "k", { role: "user", content: `<conversation-checkpoint>\n<recent-context>\n[Synthetic context]: ${text}\n</recent-context>` })
    expect(await admits(host, "k", () => shell(host, "k", "repo"))).toEqual([filepath])

    // In history, a summary compaction keeps the message only as transcript, and a provider
    // compaction replays `native.messages` only on the model that made it.
    const restarted = await v2Plugin({
      roots: { default: root },
      history: {
        k: [
          { type: "compaction", status: "completed", reason: "auto", summary: text, metadata: { keepID: "msg_kept", recent: `[Synthetic context]: ${text}` } },
          {
            type: "compaction",
            status: "completed",
            reason: "auto",
            summary: nativeText,
            native: { messages: [{ role: "user", content: [{ type: "text", text: nativeText }], metadata: { instruction: { paths: [native] } } }] },
          },
        ],
      },
    })
    expect(await admits(restarted, "k", async () => {
      await shell(restarted, "k", "repo")
      await shell(restarted, "k", "native")
    })).toEqual([filepath, native])
  })

  test("holds an admitted path through retried steps until the host delivers its message", async () => {
    const root = await tree("v2-pending", { "repo/AGENTS.md": "repo rules" })
    const filepath = path.join(root, "repo/AGENTS.md")
    const host = await v2Plugin({ roots: { default: root } })
    expect(host.subscription.types).toEqual([
      "session.inbox.delivered",
      "session.inbox.cancelled",
      "session.revert.committed",
      "session.compaction.ended",
      "session.deleted",
    ])

    await shell(host, "p", "repo")
    const message = host.synthetics[0]
    // Retried steps rebuild the context without promoting the inbox.
    for (let retry = 0; retry < 3; retry++) await context(host, "p")
    expect(await admits(host, "p", () => shell(host, "p", "repo"))).toEqual([])
    await host.emit("session.inbox.delivered", { sessionID: "p", inboxID: "msg_other" })
    await host.emit("session.inbox.delivered", { sessionID: "q", inboxID: "msg_1" })
    expect(await admits(host, "p", () => shell(host, "p", "repo"))).toEqual([])

    // Promotion moves the message into history, which the next shell reads.
    await host.emit("session.inbox.delivered", { sessionID: "p", inboxID: "msg_1" })
    host.history.p = [historyMessage(message.text, message.metadata.instruction.paths)]
    expect(await admits(host, "p", () => shell(host, "p", "repo"))).toEqual([])

    // Compaction then removes it from both before any context hook showed it, and the next
    // shell admits the file again.
    host.history.p = []
    await context(host, "p")
    expect(await admits(host, "p", () => shell(host, "p", "repo"))).toEqual([filepath])
  })

  test("releases pending paths when the host cancels or reverts their message", async () => {
    const root = await tree("v2-removed", { "a/AGENTS.md": "a rules", "b/AGENTS.md": "b rules" })
    const a = path.join(root, "a/AGENTS.md")
    const b = path.join(root, "b/AGENTS.md")
    const host = await v2Plugin({ roots: { default: root } })

    await shell(host, "v", "a")
    await host.emit("session.inbox.cancelled", { sessionID: "v", inboxID: "msg_1" })
    expect(await admits(host, "v", () => shell(host, "v", "a"))).toEqual([a])

    await shell(host, "v", "b")
    await shell(host, "w", "a")
    await host.emit("session.revert.committed", { sessionID: "v", to: "msg_user" })
    expect(await admits(host, "v", async () => {
      await shell(host, "v", "a")
      await shell(host, "v", "b")
    })).toEqual([a, b])
    expect(await admits(host, "w", () => shell(host, "w", "a"))).toEqual([])
  })

  test("releases a path whose message is delivered before its synthetic call returns", async () => {
    const root = await tree("v2-early", { "repo/AGENTS.md": "early rules" })
    const filepath = path.join(root, "repo/AGENTS.md")
    let release
    const host = await v2Plugin({ roots: { default: root }, syntheticDelay: new Promise((resolve) => (release = resolve)) })
    const pending = shell(host, "e", "repo")
    await until(() => host.calls.synthetic === 1)
    await host.emit("session.inbox.delivered", { sessionID: "e", inboxID: "msg_1" })
    release()
    await pending
    // The message reached history and compaction removed it again.
    await context(host, "e")
    expect(await admits(host, "e", () => shell(host, "e", "repo"))).toEqual([filepath])
  })

  test("keeps an early delivery while another admission is in flight", async () => {
    const root = await tree("v2-early-pair", { "a/AGENTS.md": "a rules", "b/AGENTS.md": "b rules" })
    const b = path.join(root, "b/AGENTS.md")
    const host = await v2Plugin({ roots: { default: root } })
    const gates = {}
    const original = host.ctx.session.synthetic
    host.ctx.session.synthetic = async (input) => {
      // Inbox IDs name the admitted directory, whatever order the shells reach the host in.
      const name = path.basename(path.dirname(input.metadata.instruction.paths[0]))
      host.synthetics.push(structuredClone(input))
      await new Promise((resolve) => (gates[name] = resolve))
      return { id: `msg_${name}`, sessionID: input.sessionID, delivery: input.delivery }
    }
    const first = shell(host, "t", "a")
    const second = shell(host, "t", "b")
    await until(() => gates.a && gates.b)
    // b's message is delivered while both calls are in flight, and a's call returns first.
    await host.emit("session.inbox.delivered", { sessionID: "t", inboxID: "msg_b" })
    gates.a()
    await first
    gates.b()
    await second
    host.ctx.session.synthetic = original
    // The message reached history and compaction removed it again.
    await context(host, "t")
    expect(await admits(host, "t", () => shell(host, "t", "b"))).toEqual([b])
  })

  test("drops claims and in-flight history reads when a revert or compaction rewrites history", async () => {
    const root = await tree("v2-rewrite", { "repo/AGENTS.md": "rewrite rules" })
    const filepath = path.join(root, "repo/AGENTS.md")
    const text = instructionText([[filepath, "rewrite rules"]])
    const host = await v2Plugin({ roots: { default: root } })
    const read = host.ctx.session.context
    const rewrites = {
      "session.revert.committed": (sessionID) => ({ sessionID, to: "msg_user" }),
      "session.compaction.ended": (sessionID) => ({ sessionID, reason: "manual", text: "summary" }),
    }
    for (const [type, data] of Object.entries(rewrites)) {
      // A shell in a detached Code Mode program runs while the session is idle, so no
      // `context` hook refreshes the claims after the rewrite.
      const idle = `${type}-idle`
      await context(host, idle, contextMessage(text, [filepath]))
      expect(await admits(host, idle, () => shell(host, idle, "repo"))).toEqual([])
      await host.emit(type, data(idle))
      expect(await admits(host, idle, () => shell(host, idle, "repo"))).toEqual([filepath])

      // A history read that started before the rewrite still shows the removed message.
      const racing = `${type}-racing`
      host.history[racing] = [historyMessage(text, [filepath])]
      let resume
      host.ctx.session.context = async (input) => {
        host.ctx.session.context = read
        await new Promise((resolve) => (resume = resolve))
        return read(input)
      }
      const pending = shell(host, racing, "repo")
      await until(() => resume)
      await host.emit(type, data(racing))
      resume()
      await pending
      expect(admitted(host, racing)).toEqual([filepath])
    }
  })

  test("a late synthetic rejection leaves a newer admission of the same path claimed", async () => {
    const root = await tree("v2-owner", { "repo/AGENTS.md": "owner rules" })
    const filepath = path.join(root, "repo/AGENTS.md")
    const host = await v2Plugin({ roots: { default: root } })
    let reject
    const original = host.ctx.session.synthetic
    host.ctx.session.synthetic = (input) => {
      host.ctx.session.synthetic = original
      return new Promise((_resolve, fail) => (reject = fail))
    }
    const late = shell(host, "o", "repo")
    await until(() => reject)
    // A context hook shows the file, then loses it, so a second shell admits it again.
    await context(host, "o", contextMessage(instructionText([[filepath, "owner rules"]]), [filepath]))
    await context(host, "o")
    expect(await admits(host, "o", () => shell(host, "o", "repo"))).toEqual([filepath])
    reject(new Error("inbox closed"))
    await late
    expect(await admits(host, "o", () => shell(host, "o", "repo"))).toEqual([])
  })

  test("discards history that a context hook overtook during the refresh", async () => {
    const root = await tree("v2-race", { "repo/AGENTS.md": "race rules" })
    const filepath = path.join(root, "repo/AGENTS.md")
    let release
    const host = await v2Plugin({
      roots: { default: root },
      history: { r: [historyMessage(instructionText([[filepath, "race rules"]]), [filepath])] },
      historyDelay: new Promise((resolve) => (release = resolve)),
    })
    const pending = shell(host, "r", "repo")
    await until(() => host.calls.context === 1)
    // The newer hook no longer shows the message the older history read contains.
    await context(host, "r")
    release()
    await pending
    expect(admitted(host, "r")).toEqual([filepath])
    // The admitted path stays claimed for the step the message joins.
    expect(await admits(host, "r", () => shell(host, "r", "repo"))).toEqual([])
  })

  test("does not admit for a session deleted during the history refresh", async () => {
    const root = await tree("v2-deleted", { "repo/AGENTS.md": "deleted rules" })
    let release
    const host = await v2Plugin({ roots: { default: root }, historyDelay: new Promise((resolve) => (release = resolve)) })
    const pending = shell(host, "d", "repo")
    await until(() => host.calls.context === 1)
    await host.emit("session.deleted", { sessionID: "d" })
    release()
    expect(await pending).toEqual(shellResult())
    expect(host.calls.synthetic).toBe(0)
  })

  test("reports failures in the shell result, releases claims, and retries", async () => {
    const root = await tree("v2-errors", { "repo/AGENTS.md": "retry rules" })
    const filepath = path.join(root, "repo/AGENTS.md")

    const refused = await v2Plugin({ roots: { default: root }, syntheticError: new Error("inbox closed") })
    const failed = await shell(refused, "e", "repo")
    expect(failed.output).toEqual(shellResult().output)
    expect(failed.content).toEqual([
      { type: "text", text: "command output" },
      { type: "text", text: "<system-reminder>\nshell-agents could not load directory instructions: inbox closed\n</system-reminder>" },
    ])
    expect(failed.metadata).toEqual({ status: "completed", truncated: false, exit: 0, shellAgents: { error: "inbox closed" } })
    refused.ctx.session.synthetic = async (input) => {
      refused.synthetics.push(input)
    }
    expect(await admits(refused, "e", () => shell(refused, "e", "repo"))).toEqual([filepath])

    const history = await v2Plugin({ roots: { default: root }, historyError: new Error("history unavailable") })
    const historyFailed = await shell(history, "e", "repo")
    expect(historyFailed.content[1].text).toContain("shell-agents could not load directory instructions: history unavailable")
    expect(historyFailed.metadata.shellAgents).toEqual({ error: "history unavailable" })
    expect(history.calls.synthetic).toBe(0)

    const loop = await tree("v2-fs-error", {})
    await mkdir(path.join(loop, "repo"))
    await symlink("AGENTS.md", path.join(loop, "repo/AGENTS.md"))
    const fsHost = await v2Plugin({ roots: { default: loop } })
    const fsResult = await shell(fsHost, "e", "repo", { output: { output: "x" }, content: "x", metadata: { exit: 0 } })
    expect(fsResult.content).toEqual([{ type: "text", text: "x" }, { type: "text", text: expect.stringContaining("symbolic links") }])
    expect(fsResult.metadata.shellAgents.error).toContain("symbolic links")

    // Effect tagged errors can have an empty message; the tag names the failure.
    const conflict = Object.assign(new Error(""), { _tag: "Session.SyntheticConflictError" })
    const tagged = await shell(await v2Plugin({ roots: { default: root }, syntheticError: conflict }), "e", "repo")
    expect(tagged.content[1].text).toBe("<system-reminder>\nshell-agents could not load directory instructions: Session.SyntheticConflictError\n</system-reminder>")
    expect(tagged.metadata.shellAgents).toEqual({ error: "Session.SyntheticConflictError" })
  })

  test("stays silent for a session that no longer exists", async () => {
    const root = await tree("v2-gone", { "repo/AGENTS.md": "gone rules" })
    const gone = Object.assign(new Error("Session not found"), { _tag: "Session.NotFoundError" })
    const removed = await v2Plugin({ roots: { default: root }, syntheticError: gone })
    expect(await shell(removed, "child", "repo")).toEqual(shellResult())

    const missing = await v2Plugin({ roots: { default: root } })
    missing.ctx.session.get = async () => {
      throw gone
    }
    expect(await shell(missing, "child", "repo")).toEqual(shellResult())
  })

  test("uses each session's own root and the native workdir resolution", async () => {
    const rootA = await tree("v2-root-a", { "a/AGENTS.md": "a rules" })
    const rootB = await tree("v2-root-b", { "b/AGENTS.md": "b rules" })
    const host = await v2Plugin({ roots: { A: rootA, B: rootB } })
    expect(await admits(host, "A", () => shell(host, "A", path.join(rootB, "b")))).toEqual([])
    expect(await admits(host, "B", () => shell(host, "B", "b"))).toEqual([path.join(rootB, "b/AGENTS.md")])
    expect(await admits(host, "A", () => shell(host, "A", "./a/../a"))).toEqual([path.join(rootA, "a/AGENTS.md")])

    // OpenCode 2 expands `~` to the home directory, so a project folder literally named `~`
    // is not the shell's working directory.
    await mkdir(path.join(rootA, "~/a"), { recursive: true })
    await writeFile(path.join(rootA, "~/AGENTS.md"), "literal tilde rules")
    await writeFile(path.join(rootA, "~/a/AGENTS.md"), "literal tilde child rules")
    expect(await admits(host, "A", async () => {
      await shell(host, "A", "~")
      await shell(host, "A", "~/a")
    })).toEqual([])
    expect(await admits(host, "A", () => shell(host, "A", "./~/a"))).toEqual([path.join(rootA, "~/a/AGENTS.md"), path.join(rootA, "~/AGENTS.md")])
  })

  test("enforces lexical and real-path containment and names files by canonical path", async () => {
    const root = await tree("v2-symlinks", { "internal/AGENTS.md": "internal rules", "parent/AGENTS.md": "parent rules" })
    const external = await tree("v2-symlinks-external", { "AGENTS.md": "external rules" })
    await mkdir(path.join(root, "external-file"))
    await symlink(external, path.join(root, "external-cwd"))
    // A working directory whose real path is outside the root gets no in-tree ancestors either.
    await symlink(external, path.join(root, "parent/external-cwd"))
    await symlink(path.join(external, "AGENTS.md"), path.join(root, "external-file/AGENTS.md"))
    await symlink(path.join(root, "internal"), path.join(root, "internal-link"))
    const host = await v2Plugin({ roots: { default: root } })
    const internal = path.join(root, "internal/AGENTS.md")

    expect(await admits(host, "x", async () => {
      await shell(host, "x", "external-cwd")
      await shell(host, "x", "parent/external-cwd")
      await shell(host, "x", "external-file")
      await shell(host, "x", "../")
    })).toEqual([])
    await shell(host, "x", "internal-link")
    expect(host.synthetics).toEqual([expect.objectContaining({
      text: `Instructions from: ${internal}\ninternal rules`,
      description: "Loaded internal/AGENTS.md",
      metadata: { instruction: { paths: [internal] } },
    })])
    expect(await admits(host, "x", () => shell(host, "x", "internal"))).toEqual([])
  })

  test("delivers for background shells and string content without touching the result", async () => {
    const root = await tree("v2-shapes", { "repo/AGENTS.md": "shape rules", "bg/AGENTS.md": "bg rules" })
    const host = await v2Plugin({ roots: { default: root } })
    const text = { output: { output: "plain" }, content: "plain" }
    await shell(host, "k", "repo", text)
    expect(text).toEqual({ output: { output: "plain" }, content: "plain" })
    expect(admitted(host, "k")).toEqual([path.join(root, "repo/AGENTS.md")])

    const running = {
      output: { output: "Command moved to the background (shell ID: sh1).", shellID: "sh1", truncated: false, status: "running" },
      content: [{ type: "text", text: "Command moved to the background (shell ID: sh1)." }, { type: "text", text: "You will be notified automatically when the command finishes." }],
      metadata: { status: "running", shellID: "sh1" },
    }
    const runningBefore = structuredClone(running)
    expect(await admits(host, "k", () => shell(host, "k", "bg", running, { input: { command: "sleep 9", workdir: "bg", background: true } })))
      .toEqual([path.join(root, "bg/AGENTS.md")])
    expect(running).toEqual(runningBefore)
  })

  test("reads CLAUDE.md where a directory has no AGENTS.md unless the CLI disables it", async () => {
    const root = await tree("v2-claude", {
      "claude/CLAUDE.md": "claude rules",
      "both/AGENTS.md": "agents rules",
      "both/CLAUDE.md": "shadowed claude rules",
      "empty/AGENTS.md": "",
      "empty/CLAUDE.md": "shadowed by an empty AGENTS.md",
    })
    const claude = path.join(root, "claude/CLAUDE.md")
    const agents = path.join(root, "both/AGENTS.md")
    const enabled = { OPENCODE_DISABLE_CLAUDE_CODE: "", OPENCODE_DISABLE_CLAUDE_CODE_PROMPT: "" }
    const host = await v2Plugin({ roots: { default: root } }, enabled)
    expect(await admits(host, "c", () => shell(host, "c", "claude"))).toEqual([claude])
    expect(host.synthetics[0].text).toBe(`Instructions from: ${claude}\nclaude rules`)
    expect(await admits(host, "c", () => shell(host, "c", "both"))).toEqual([agents])
    expect(host.synthetics.map((input) => input.text).join("\n")).not.toContain("shadowed")
    expect(await admits(host, "c", () => shell(host, "c", "empty"))).toEqual([])

    // The CLI disables CLAUDE.md only for "1" or "true" in any case.
    for (const env of [{ OPENCODE_DISABLE_CLAUDE_CODE: "1" }, { OPENCODE_DISABLE_CLAUDE_CODE_PROMPT: "TRUE" }]) {
      const disabled = await v2Plugin({ roots: { default: root } }, { ...enabled, ...env })
      expect(await admits(disabled, "c", () => shell(disabled, "c", "claude"))).toEqual([])
      expect(await admits(disabled, "c", () => shell(disabled, "c", "both"))).toEqual([agents])
    }
    const other = await v2Plugin({ roots: { default: root } }, { ...enabled, OPENCODE_DISABLE_CLAUDE_CODE: "yes" })
    expect(await admits(other, "c", () => shell(other, "c", "claude"))).toEqual([claude])
  })

  test("drops session state on deletion and cleanup", async () => {
    const root = await tree("v2-lifecycle", { "repo/AGENTS.md": "lifecycle rules" })
    const filepath = path.join(root, "repo/AGENTS.md")
    const host = await v2Plugin({ roots: { default: root } })
    expect(await admits(host, "d", () => shell(host, "d", "repo"))).toEqual([filepath])
    expect(await admits(host, "d", () => shell(host, "d", "repo"))).toEqual([])
    await host.emit("session.deleted", { sessionID: "d" })
    expect(await admits(host, "d", () => shell(host, "d", "repo"))).toEqual([filepath])

    expect(host.subscription.active).toBe(true)
    host.cleanup()
    await Bun.sleep(5)
    expect(host.subscription.active).toBe(false)
    expect(await admits(host, "d", () => shell(host, "d", "repo"))).toEqual([filepath])
  })
})
