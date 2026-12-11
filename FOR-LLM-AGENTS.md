# For LLM Agents

This document tells an Opencode agent how to set up this repository for a less technical operator.

Use it when the operator says things like:

- "Set this repo up as my Opencode config."
- "Install this custom Opencode profile for me."
- "Install the Cursor assets from this repo."
- "Read this repo and walk me through the setup."

## Operator Prompt

Give the agent this repository and this document, then say:

```text
Use FOR-LLM-AGENTS.md in this repository as the source of truth. Interview me one decision at a time, recommend the safest default when I am unsure, preserve my existing AGENTS.md as the base document for any merge unless I explicitly approve full replacement, run the setup commands for me, and verify the final Opencode config.
```

If the request is only for Cursor assets, replace the final Opencode verification instruction with Cursor validation, install or dry-run, Rules paste guidance, and target-layout verification.

## What This Repo Actually Supports

Do not invent extra setup questions. This repository exposes the following real choices:

1. Which installable `AGENTS.md` profile to use:
   - `shared`
   - `personal-default`
   - `shared-context-improved`
   - `personal-context-improved`
2. Which Opencode config directory to install into:
   - default `~/.config/opencode`
   - a custom `OPENCODE_CONFIG_DIR`
   - for a custom or isolated install only, a separate `AGENTS_SKILLS_DIR` for the shared skills (installer writes only; see step 1 of the setup workflow)
3. Whether to enable the optional context-improved bundle:
   - none
   - `context-improved`
4. Whether to enable the optional `context7`-only MCP snippet when the full context-improved bundle is not being used:
   - none
   - `mcp-context7-enabled`
5. Whether to enable the optional `chrome-devtools` browser MCP:
   - none
   - `chrome-devtools`
6. Whether to enable the optional Keenable web search MCP:
   - none
   - `keenable`
7. Whether to enable the optional Railway and Atlassian MCPs:
   - none
   - `railway`
   - `atlassian`
8. Whether to install the optional Agent Hive / `oc-arkive` VS Code companion from the `v7.0.0` release `.vsix`.
9. Whether to install the separate Cursor prompt-level assets:
   - skip Cursor setup
   - validate and inspect the Cursor assets only
   - install the Cursor assets into `${CURSOR_CONFIG_DIR:-$HOME/.cursor}` or semicolon-separated `CURSOR_CONFIG_DIRS` targets and paste Rules manually

Some setup facts are not user choices:

- The four AGENTS profiles carry the shared current operating policy, including scoped workflow corrections, bounded verification and failure evidence, prerequisite-scoped delegation, runtime provenance, published Git ancestry, and evidence-based self-improvement. Personal and context-tool additions remain in their respective variants. Machine-specific AWS setup, home paths, and service names are excluded.
- All four profiles require `impeccable` for matching UI work and `animate` for motion, transitions, or storyboards. This repository does not package or install either skill; [README.md](README.md#agents-profiles) names each upstream and the companion files each needs, including `animate`'s `RECIPES.md` and its `pick-ui-library` hand-off. Report missing capabilities and ask before installing them; do not add them as mandatory base-setup prerequisites. Image work loads the selected tool's companion skill when available, including the plugin-shipped `oc-multi-imagegen` skill. Installing MarkItDown dependencies also requires authorization.

- Running `./scripts/install-profile.sh` with no arguments previews without changes or hooks. Use `--apply` for the full install, or `--help` for usage.
- Every model in `agent_hive.json`, including the task-trace summarizer, is exactly `openai/gpt-6.1-sol` or `openai/gpt-6.1-terra`, with no `-fast` or `-ultrafast` variant and no other provider. The base Opencode config sets `small_model` to Sol, runs `agent.compaction` and `agent.magic-compact-summarizer` on Sol with `variant: low`, disables the built-in `explore` agent and the `amazon-bedrock` provider, sets the OpenAI `headerTimeout` to 60000 and `chunkTimeout` to 1800000, and sets `snapshot: false` (no UI rollback of agent edits) and `autoupdate: false` (Opencode updates are manual). Top-level compaction `auto` and `prune` stay disabled. It sets no `permission` block, so Opencode's default permission policy applies.
- The base `opencode.json` pins three plugins: `oc-arkive@7.0.0`, `oc-multi-imagegen@2.0.0`, and `arkive-compact@1.3.1`. The installer merges `profiles/base/tui.json` into the target `tui.json` instead of replacing it: it manages only the `arkive-compact` TUI entry, replaces an older `arkive-compact` entry or the local Magic Compact checkout entry (a file URL, absolute, Windows, or `./`-relative path ending in `magic-compact/packages/opencode-plugin/src/tui.ts`) in place, keeps `[name, options]` options, and preserves other keys and plugins, including other local paths. For a `tui.json` that nests settings under a `tui` object, it edits the plugin array Opencode reads: the top-level `plugin` when present, otherwise `tui.plugin`; a shadowed nested array stays untouched. It refuses before writing anything when `tui.json` is a symlink, not a regular file, unreadable, not a strict JSON object (`NaN` and `Infinity` included), has an invalid `plugin` value, holds `arkive-compact` entries with different options, or sits next to a `tui.jsonc`. The installer needs `python3` for that merge.
- The installer copies `plugins/shell-agents.js`, which extends Opencode's nested `AGENTS.md` discovery from the `read` tool to `bash` commands and deduplicates reminders still visible in active history. It has no prerequisites. It relies on experimental Opencode hooks; `bun test tests/shell-agents.test.js` from the repository root checks it against stand-in hosts. The same file exports an OpenCode 2 `setup`, written for OpenCode v2.3.2, that covers `shell` calls, including those inside a Code Mode `execute` program and background shells. It delivers the files as one instruction message in the form native `read` uses, which the model receives at its next step; the shell result is unchanged. Like OpenCode 2, it uses `CLAUDE.md` in a directory without an `AGENTS.md` unless `OPENCODE_DISABLE_CLAUDE_CODE` or `OPENCODE_DISABLE_CLAUDE_CODE_PROMPT` is `1` or `true`. A file counts as delivered while an instruction message for it, from the plugin or from native `read`, is in the model's context, so a file that compaction or a committed revert removed is attached again, even by a shell call that runs while the session is idle. A message the plugin added also counts while it waits in the session inbox; the plugin tracks it by inbox ID until OpenCode reports it delivered, cancelled, or removed by a committed revert, so a retried step does not duplicate it. If the event subscription ends, a waiting message stops counting only when a model step shows it, and a restart forgets waiting messages, so a message still in the inbox at restart can be followed by a second copy. Native `read` skips files a shell command already delivered, except within the same step, where a shell command followed by a `read` can still add a second copy. The message resets the agent's step counter when the model receives it, like any steered input, and on an untitled top-level session it can start title generation. A message added by a step that was then interrupted or aborted stays in the inbox until the next turn; on such an idle session, `/compact` or Undo then Redo can start a model turn without a new prompt, and the plugin API cannot cancel an inbox item. A loading failure adds a diagnostic to the output of a direct shell call; a Code Mode program receives only the shell's structured output and does not see it. The OpenCode 1 path was tested in containers on OpenCode 1.18.30 with a scripted provider, not a real model. The OpenCode 2 path was run against OpenCode v2.3.2 in an isolated sandbox with a scripted provider in place of a model, which checks what it delivers but not whether a model follows it, and is tested against stand-in hosts in `tests/shell-agents.test.js`. On v2.4.2, the release the manual V2 setup now targets, a smoke run showed only that OpenCode loaded the file and listed it `active`; no shell call ran there. The rest of this profile still targets OpenCode 1, and the OpenCode 2 path should be checked again on any other OpenCode 2 release. OpenCode 1 loads plugins only at startup, so restart every Opencode process that uses the config directory, including a long-lived `opencode serve`, after install or update. In earlier testing, OpenCode 2.0.26 reloaded an updated `shell-agents.js` from the watched config directory; that has not been checked on v2.3.2 or v2.4.2, and a change it does not watch, such as an updated plugin dependency, may still need a restart.
- Destructive Command Guard (`dcg`) is optional and owns its OpenCode plugin, `plugins/dcg-guard.js`, which `dcg install --opencode` generates with a `dcg-opencode-plugin` marker on its first line. The installer does not install or run `dcg`, does not write that file, and leaves an existing copy byte-for-byte unchanged on preview, apply, and reinstall. `dcg install --opencode` does not read `OPENCODE_CONFIG_DIR` (observed on v0.16.0); it writes one global guard under `${XDG_CONFIG_HOME:-$HOME/.config}/opencode/plugins/` for the `HOME` and `XDG_CONFIG_HOME` it runs with. [README.md](README.md#optional-destructive-command-guard) covers the inventory before setup, setup for v0.16.0 or later, moving from this repository's earlier unmarked adapter, and a scratch smoke check. It does not cover a guard only for a custom `OPENCODE_CONFIG_DIR`.
- Hive routing follows the 30-seat map in [README.md](README.md#agent-hive-config). Terra (`openai/gpt-6.1-terra`) runs `plan-reviewer`, `ui-reviewer`, and `adversarial-plan-reviewer` at `high`; `forager-backup`, `forager-documents`, `forager-browser`, `documentation-reviewer`, `adversarial-documentation-reviewer`, and `adversarial-approach-advisor` at `xhigh`; and `code-reviewer`, `simplicity-reviewer`, `vulnerability-reviewer`, `complexity-reviewer`, `adversarial-code-reviewer`, and `adversarial-simplicity-reviewer` at `max`. Sol (`openai/gpt-6.1-sol`) runs every other role and the task-trace summarizer, each with an explicit effort, except `forager-qa`. `forager-qa` sets no model or effort, so Agent Hive runs it on its base role `forager-investigator`'s Sol model at `high`. Each effort is a native catalog value for its model: Sol accepts `low`, `medium`, `high`, `xhigh`, and `max`; Terra also accepts `none`. Do not change a model or effort without updating the seat map and `tests/test-install-contracts.sh`.
- `scout-researcher` is the search agent; fan independent questions out in parallel. `plan-reviewer` and `code-reviewer` own their full first-pass scope. `forager-worker` is the default for every named implementation, fix, refactor, integration, review remediation, and recovery of interrupted work, including state, concurrency, and coupled-invariant changes. `forager-investigator` owns standalone diagnosis, experiments, judgment-based stocktakes, and verify-only work. `forager-smart` takes implementation work only, after a same-change substantive dead end or when the handoff names a specific reasoning obstacle; state, concurrency, review remediation, or recovery alone do not qualify. `complexity-reviewer` runs alongside `simplicity-reviewer`, on an explicit operator request for a bounded complexity review or as its `minimal-change` council seat, never as a routine extra pass. `forager-qa` derives from `forager-investigator` and takes a known, focused check on a settled candidate whose result can be judged from text output or automated assertions; it reports expected against observed results without changing the candidate, and open-ended diagnosis stays with `forager-investigator`. `forager-backup` covers a confirmed Sol-model availability failure while Terra is available; it shares the OpenAI account with every other role, so it cannot recover from a Terra outage or an account-wide OpenAI outage, sign-in failure, or quota limit. Adversarial passes supplement ordinary review on risk: public contracts, persistence, authorization, concurrency, state transitions, destructive behavior, or other failure-sensitive logic for code, and added abstractions, configuration, flags, adapters, validation layers, fallback paths, or branching for simplicity. The `minimal-change` council group seats `simplicity-reviewer`, `complexity-reviewer`, and `adversarial-simplicity-reviewer` beside `scout-researcher` and `code-reviewer`. The `security` council group seats `scout-researcher`, `vulnerability-reviewer`, `adversarial-code-reviewer`, and `approach-advisor-xhigh-reasoning`. Since 6.0.0, Agent Hive runs every usable seat a group lists. Portable profiles exclude personal `ivan-writing` and `impeccable` auto-loads and all non-OpenAI providers.
- `oc-multi-imagegen` uses the Opencode ChatGPT sign-in through its default Codex backend and needs no separate image key. It ships its own `oc-multi-imagegen` skill; this repository does not vendor a copy. From 2.0.0, `imagegen` creates images and a separate `imageedit` tool takes reference images; an `imagegen` call with reference `images` on the Codex or OpenAI Images API backend fails, and there is no alias. Each tool is its own permission action, so a permission rule that allows only `imagegen` must also allow `imageedit`. No credentials are stored in this repository.
- `arkive-compact` commands need Opencode running with a listener: `opencode --port 0`, or `opencode serve` plus `opencode attach`. `/magic-trim --heuristic` and `/magic-compact --heuristic` work without any extra key. Task-aware retention, the default without `--heuristic`, needs `TYPESAFE_API_KEY` (TypeSafe Jev, the default backend) or `MAGIC_COMPACT_OPENAI_DECISIONS_API_KEY` with `MAGIC_COMPACT_RETENTION_BACKEND=openai-decisions` in the Opencode server environment. The OpenAI Decisions key is a separate plain OpenAI API key, not the ChatGPT sign-in. Do not ask for, store, or print either key.
- Configured `autoLoadSkills` add load guidance on top of Agent Hive's built-in defaults and cannot remove them; an empty list `[]` does not subtract a default. The guidance tells the model to load each named skill with the native skill tool and does not preload skill bodies. [README.md](README.md#agent-hive-config) is the reference for the effective names per role and for how Hive resolves or leaves out each name; keep this profile's configured arrays as they are unless the operator asks for a change. Hidden summarizers are not normal seats. Custom agents use only supported `baseAgent` values from the current Hive contract.
- All four Opencode AGENTS profiles reference `unslop` for human-facing prose and prose handoffs, conditional depth-skill routing, and the task's required output format. Permitted prose handoffs require each child to load the named skills itself. `writing-for-humans` owns drafting, the finish pass, and durable naming. OpenCode loads Hive's bundled skills. The OpenCode installer preserves and reports all 34 current bundled names in the agents skills directory and OpenCode config `skills/` directory, then exits 1 after the install finishes. Retired `writing-policy` and `background-delegation`, which Agent Hive removed in 6.0.0, are preserved and reported as unversioned. Cursor installs its selected copies only into the Cursor config `skills/` directory and leaves an agents-dir copy in place with a conflict line. A leftover in `~/.claude/skills` still shadows Hive and is not reported by either installer. See `CURSOR.md` for the pinned imports and local adapters.
- Opencode downloads the pinned plugins on first run.
- Updating this repository's profile files does not prove Opencode loaded the pinned versions. After a profile update, restart Opencode. If the Agent Hive commands or plugin manifest still match an older release, follow step 6 of the after-install list in [README.md](README.md#updating-an-existing-install) before touching the plugin cache.
- The installed profile targets OpenCode v1 >= 1.18.30 and pins `oc-arkive@7.0.0`. Ownership and skill inventory were checked against the Agent Hive `v7.0.0` source tag. That check read tagged source only and did not inspect the published npm package or a running host. Before updating, check that `opencode --version` reports a 1.x version at 1.18.30 or later. Hive no longer configures research MCPs or bundles an `ast-grep` skill; operator-configured research MCPs work independently of skill availability. Hive rejects `agent_hive.json` files containing `disableMcps`, `sandbox`, `dockerImage`, or `persistentContainers`. A rejected file falls back to defaults, losing agents, customAgents, council, and model routing; repository and worktree tools can also fail with an invalid-config error. Replace or update that file before restarting. The base config omits all four fields; the optional context-improved bundle adds local `ast_grep` and enabled `context7` to `opencode.json` only.
- Agent Hive reads `$HOME/.config/opencode/agent_hive.json` whatever `OPENCODE_CONFIG_DIR` says, and writes a default there when it is missing. With a custom config directory, the installed Hive copy is not read and the installer warns. Obtain approval to replace the shared default-location file, review and back up an existing regular file, and resolve any symlink or non-regular destination manually before copying from the installed custom directory as shown in [README.md](README.md#target-config-directory).
- `context7` is present in the base config but disabled by default and has no API-key header. The `context-improved` and `mcp-context7-enabled` snippets enable it and add a `{file:secrets/context7}` header; the `keenable` snippet uses `{file:secrets/keenable}`. Opencode resolves those paths relative to the config directory and refuses to start when a referenced file is missing, so `scripts/enable-optional.sh` and the context-improved install check that the file exists and contains a non-whitespace character. The installers never create or back up `secrets/`; the operator writes keys with `./scripts/write-secret.sh <name>`. Older installs could pass the Context7 key through `CONTEXT7_API_KEY`; this profile no longer reads that variable.
- Keenable also answers without a key on a shared public tier limited per IP address. This profile requires a Keenable key on purpose so agent traffic runs on the operator's own account limits; do not remove the header to skip the key.
- `cymbal` is a separate optional CLI tool. When it is available on `PATH`, both the base installer and the context-improved bundle attempt to install its supported OpenCode hook into the selected `OPENCODE_CONFIG_DIR` with `cymbal hook install opencode --scope user`; a hook failure warns without failing the install. Do not copy `cymbal-opencode.js` by hand unless the CLI is unavailable.
- The Railway CLI, with auth, installs and maintains its own `use-railway` agent skill via `railway setup agent` / `railway skills`; this repository does not package or install it.
- The optional `railway` bundle runs `railway mcp`, which reuses the Railway CLI login; it needs the Railway CLI on `PATH` (5.44.0 or later) and `railway login`. The optional `atlassian` bundle adds the remote Atlassian Rovo MCP at `https://mcp.atlassian.com/v2/mcp`; after enabling it, the operator runs `opencode mcp auth atlassian` and signs in through a browser. Neither bundle stores credentials.
- The packaged `drawio-skill` needs `uv` and the draw.io desktop CLI; Graphviz (`dot`) is optional for auto-layout. Without those tools it is unused.
- The packaged `frontend-slides` skill needs `uv` for PPTX conversion and Node.js for PDF export or Vercel deploy. Without those tools the authoring guidance still applies.
- The packaged `resume-tailoring` skill produces DOCX or PDF only when the session has a skill or tool that creates those files. This repository does not package one; without it the skill delivers Markdown and reports the missing format.
- The packaged `design-precedents` skill needs an attached Arkive MCP server that serves the `design-precedents` topic, and a client that reads the images its `view_page` tool returns; this repository does not configure that server. Without it the skill reports the gap and asks whether the operator will supply images or links.
- The packaged `ui-mockups` skill needs an exposed image generation or editing tool that accepts reference images; it names no specific tool and reports a missing one before generating. Its layout references use Pillow, its storyboard helper runs through `uv` (`--with pillow --with numpy`) and needs `fc-match` from fontconfig unless font file paths are passed, and studying a named reference site needs a browser tool. Its transition storyboards also need an `animate` skill installed separately (for example at `~/.agents/skills/animate/SKILL.md`); this repository does not install it.
- Direct `apm install -g ...` is not the right default for first-time setup because it does not install `opencode.json`, `agent_hive.json`, or `AGENTS.md`.
- This profile ships non-Hive prompt-backed commands `interview-drill-down`, `planning-prompt`, and `reflect`. Each of those three has one tracked source under `.apm/prompts/` for both Opencode and Cursor; `$ARGUMENTS` is used only when it was interpolated, and Cursor falls back to the text typed after the command name. It proposes scratchpad, project, global, or manual Cursor User Rules learnings and waits for explicit approval before durable edits. Hive workflow commands still come from the published `oc-arkive` plugin; the installer removes the old managed Hive command files from `commands/` after backing the directory up.
- Cursor setup is separate from Opencode setup. It does not install `opencode.json`, `tui.json`, `agent_hive.json`, Opencode `AGENTS.md`, or `oc-arkive`.
- Cursor v1 is prompt-level, Hive-Builder-like orchestration using Cursor-native named subagents. The default parent delegates non-trivial work and owns lane coordination, result and diff inspection, combined verification, review, synthesis, and integration. Planning uses Cursor's Plan mode or a supplied plan, integration authority and history intent are settled before any lane is placed, and creating a worktree grants no Git authority. `investigator` runs standalone diagnosis, reproduction, scoped temporary experiments, verify-only checks, and source or evidence assessment and returns evidence without a product change; experiments never merge, keep evidence outside worktrees because Cursor can prune them, and published commits integrate by a normal merge proven with `git merge-base --is-ancestor`. It has no Agent Hive tools, state, task DAG, board, or worktree lifecycle and is not Agent Hive runtime parity.
- Cursor delegation is a strong prompt policy, but routing is heuristic and not runtime-guaranteed. Its bounded direct-work exception covers coordination, setup, and trivial conversation. Bounded direct reads and cheap parent checks stay with the parent. Non-trivial implementation, test, debug, refactor, integration, and review stay delegated. Separate context does not isolate files in a shared checkout. Every tracked-write lane, including overlapping writers and a small mechanical edit, gets its own git worktree or isolated project copy, and each placement has one writer. Writing in the shared checkout is reserved for an operator-authorized continuation of specific existing uncommitted changes and for work already inside a worktree dedicated to the change; a dirty checkout alone does not justify it. If a separate placement cannot be created, report the blocker. Do not put two writers in one checkout, even on disjoint paths.
- Cursor installs assets under `${CURSOR_CONFIG_DIR:-$HOME/.cursor}` or every target in semicolon-separated `CURSOR_CONFIG_DIRS`, sources `commands/reflect.md`, `commands/planning-prompt.md`, and `commands/interview-drill-down.md` from `.apm/prompts/`, appends the capability contract (`rules/capability-contract.md`) and the pinned Engineering Judgment to every installed agent file, and requires manual paste of the printed Rules into Cursor Customize -> Rules -> User Rules (paste the complete output again whenever it changes). Cursor documents User Rules for the parent Agent but does not guarantee propagation to every child, so critical child instructions remain in named agent definitions and delegation handoffs. Cursor documents subagents, native isolation, skills, Rules, and Plan mode, but this package is validated statically and the Cursor CLI is not installed on the maintainer host, so live Cursor behavior is unvalidated.
- Cursor human-facing prose is governed by `unslop` plus a short `## Prose Policy` section in the Cursor Rules template with an always-on draft, audit, fix loop. Each of the eight Cursor agent definitions requires the child to load `unslop`, and the `subagent-delegation` skill requires handoffs to state the governing workspace, authority, required skills, artifact, audience, and voice because parent-loaded skills do not propagate. None of this adds a setup step or prerequisite. `writing-for-humans`, `stop-slop`, and `humanizer` remain conditional depth skills. The Cursor copy of `stop-design-slop` ships `scripts/contrast_check.py` for computed WCAG contrast ratios; like `audit_ui.py`, it needs only `python3`.
- Cursor asset setup must run from the repository root with `python3` and `scripts/cursor-assets.sh` available. Use `CURSOR_CONFIG_DIR=/path/to/cursor-config` for one custom Cursor target, or `CURSOR_CONFIG_DIRS="/path/one;/path/two"` when Cursor needs multiple global config roots.
- Windows Cursor with WSL projects should normally install into both the WSL config root and the Windows config root, for example `CURSOR_CONFIG_DIRS="$HOME/.cursor;/mnt/c/Users/<WindowsUser>/.cursor"` from WSL.
- If the operator asks only for Cursor assets, skip Opencode install, Opencode startup, and final Opencode verification. Stop after Cursor validation, optional install, Rules paste or paste instructions, and target-layout verification.
- When merging into an existing `AGENTS.md`, start from the user's file and reconcile the selected profile into it instead of replacing it by default.
- AGENTS profile selection changes operating rules, not just tool routing. Preserve the selected profile's parity-validation wording, failed-subagent retry policy, subagent final-response instructions, and both the `Request And Skill Precedence` and `Quality Gates` sections when merging. `Request And Skill Precedence` keeps explicit user intent above skill defaults within higher-priority instructions and permissions, respects advice-only scope, and requires source quotes for skill-driven pauses. `Quality Gates` bounds verification after acceptance and required gates. Cursor carries the same precedence guidance in its manually pasted Rules; after an update, reprint and repaste Rules and reinstall changed managed skills.

To make it simple: use the repo scripts for the normal setup path, then offer the optional bundles only after the base profile is installed.

## Updating An Existing Install

Use this workflow when the operator already has an older version of this repository's config installed and wants to update it in place.

Start by explaining the update boundary: `curl -fsSL https://opencode.ai/install | bash` updates or installs the Opencode binary, but it does not update this repository's profile files. Updating the profile means updating the repository clone and rerunning this repo's installer against the active Opencode config directory.

Follow this safe order:

1. Identify the target config directory. Recommend `~/.config/opencode` unless the existing install clearly uses a custom `OPENCODE_CONFIG_DIR`. Run every later step against that directory: for a custom directory, put `OPENCODE_CONFIG_DIR=/path/to/opencode-config` with the real path on the same command line as each `./scripts/...` command, each `opencode` command that starts, signs in, or checks the host (such as `opencode`, `opencode serve`, `opencode auth login`, `opencode mcp auth`, `opencode mcp list`, and `opencode models`), and each file check. Alternatively, have the operator run `export OPENCODE_CONFIG_DIR=/path/to/opencode-config` once and run every update command from that shell; a process started from another shell or by a service needs its own setting. A prefix applies to one command only, and a script or `opencode` command run without it uses `$HOME/.config/opencode` unless the shell exports the variable. If uncertain, ask:

```text
I recommend updating the normal Opencode config at ~/.config/opencode. Is this the config you want updated, or do you use a custom OPENCODE_CONFIG_DIR?
```

2. Inspect the existing target before writing. Check whether `opencode.json`, `agent_hive.json`, `AGENTS.md`, `skills/`, `agents/`, or `commands/` exist. Read the existing `AGENTS.md` when present and note any local operator-specific instructions. If `commands/` contains the old Hive prompt command files, explain that this repo now removes those managed files because `oc-arkive` owns the command surface. Record which optional bundles the current `opencode.json` has, because the installer replaces that file and drops them. Then complete these checks:
   - Run `opencode --version`. It must report a 1.x version at 1.18.30 or later. Upgrade an older OpenCode v1 host with `curl -fsSL https://opencode.ai/install | bash` and rerun the version check before any plugin or profile update or host restart. Stop on any other major version, because this profile supports OpenCode v1 only. For a V2 host, follow [OpenCode V2 Migration Requests](#opencode-v2-migration-requests) instead.
   - Check for `opencode.jsonc` beside `opencode.json` and handle it as the `opencode.jsonc` item in [README.md](README.md#updating-an-existing-install) describes. The installer and `scripts/enable-optional.sh` write only `opencode.json`. Show the operator the keys that overlap the profile or the bundles they want, explain what each kept key does, and keep each override unless the operator approves moving it. Save each approved value outside `opencode.json`, because the installer replaces that file; step 8 applies them. A file holding only `$schema` needs no action.
   - Ask the operator to finish or abandon live Hive workers on every host that uses this config, whichever `oc-arkive` release it pins. An older binary must not run or recover work that targets a retained checkout, which needs 5.3.0 or later.
   - Establish whether the pre-5.2 condition applies. The pre-5.2 condition applies when any OpenCode install or VS Code Agent Hive companion that can write the same projects or the shared `~/.config/opencode/agent_hive.json` currently uses an `oc-arkive` or companion release before 5.2.0, or was upgraded from such a release and its legacy lock cleanup or guarded recovery is still unfinished. This covers the install being updated and installs whose processes are running, stopped, or crashed. An earlier upgrade from a release before 5.2.0 whose cleanup and recovery both finished does not trigger the condition. Agent Hive reads that one file from every config directory, so an install that uses another config directory can still write it. Those releases predate native locking, so they can leave legacy lock files and interrupted operations behind after their processes exit. Under the pre-5.2 condition, ask the operator to stop every OpenCode host, v1 or v2, that still runs a release before 5.2.0 and can write those projects or that shared file, together with its workers and their Git children, whatever config directory each host uses. Also ask them to stop every VS Code instance that can write those projects or that shared file, whatever companion release it runs. Leave VS Code instances that cannot write them, and other processes on the machine, running. Confirm those writers are stopped before step 6 or any other shared config write, and keep them stopped through the whole update. In step 11, restart only hosts that now run 7.0.0 or another release with native locking (5.2.0 or later); newly targeted work needs 5.3.0 or later. Every other pre-5.2.0 host stays stopped until it is upgraded to such a release or isolated from the shared projects and Hive config, and until the step 13 recovery is done. With those writers confirmed stopped, walk the operator through the legacy lock files as the [v7.0.0 Operator Guide upgrade section](https://github.com/imarshallwidjaja/agent-hive/blob/v7.0.0/docs/OPERATOR-GUIDE.md#upgrade) describes: remove only confirmed legacy state lock files and `.plan-patch.lock` directories. Keep the `.hive/.operation-locks/` files and interrupted-operation markers for the guarded recovery in step 13. This repository has no script for those steps. Outside the pre-5.2 condition, skip this check; the worker check above and step 10 still apply.
   - If this machine has the Cursor assets, record whether the agents-dir `ivan-writing` or `explain-for-ivan` has `.cursor-managed`, or the operator's explicit opt-in choice, before any installer runs, as the Cursor personal-skill opt-in item in [README.md](README.md#updating-an-existing-install) describes. A `personal-*` OpenCode install in step 6 can remove those markers, so step 9 uses this record. Opting in later replaces both agents-dir personal skills, unmarked copies included, after backing each one up to `<target>/.backup/custom-opencode-configs-cursor-<timestamp>.<suffix>/agents-skills/<name>` in the Cursor target.
   - If `plugins/dcg-guard.js` exists, read its first line. Without the `dcg-opencode-plugin` marker it may be the adapter earlier versions of this profile installed; the update leaves it in place and no longer updates it. Tell the operator, and point to [Moving from the guard this repository used to install](README.md#moving-from-the-guard-this-repository-used-to-install) if they want Destructive Command Guard to own the guard. Do not move or change the file yourself.
   - Tell the operator about the `oc-arkive` 7.0.0 changes that need their action, as the 7.0.0 item in [README.md](README.md#updating-an-existing-install) lists: update custom instructions, commands, and scripts that read the changed `hive_status`, `hive_plan_read` outline, constraint, `hive_feature_select`, `hive_worklog_read`, and `hive_explore_update` results, and parse JSON results instead of matching their layout. Before any host returns to 6.0.0, it needs the rollback checks that item links to, because 6.0.0 cannot read a constraint register over 8,000 UTF-16 code units.
   - Tell the operator about the `oc-multi-imagegen` 2.0.0 change, as its item in [README.md](README.md#updating-an-existing-install) lists: reference edits move from `imagegen` to `imageedit`, with no alias. Before step 6, ask the operator to list the custom instructions, commands, and scripts that edit images through `imagegen`, and the permission rules that allow `imagegen` without `imageedit`, with the file that holds each. The installer replaces `opencode.json` and can overwrite the managed snippets and `AGENTS.md`, so ask the operator to save a copy of each affected local edit outside every path the installer replaces, in a location only they can read. This profile sets no `permission` block, so the permission policy stays the operator's: they update it and those callers in step 11. Do not edit their other config files yourself.
   - When the old install runs a release before 6.0.0, also tell the operator about the `oc-arkive` 6.0.0 changes that need their action, as the 6.0.0 item in [README.md](README.md#updating-an-existing-install) lists: remove `hive_background_reconcile`, `hive_background_reconcile_batch`, and `/council-directive` from custom instructions and scripts, and on OpenCode v1 remove `disable: true` from any Hive subagent they still want to use. The profile's `agent_hive.json` already drops the ignored council caps and exclusions.
   - Record whether the old setup exports `CONTEXT7_API_KEY`. This profile no longer reads that variable. Step 3 moves the key after the pull, because the updated clone provides the helper that writes it.
3. Update the repository clone with `git pull`. If the repository is not cloned, clone it first. If there are local changes in the repository clone, stop and ask before pulling or changing branches. Then, if step 2 recorded a `CONTEXT7_API_KEY` export, have the operator move the key into the target directory with `printf '%s\n' "$CONTEXT7_API_KEY" | OPENCODE_CONFIG_DIR=/path/to/opencode-config ./scripts/write-secret.sh context7`, using the step 1 directory (`$HOME/.config/opencode` for the default). Then have them remove the export from startup files and run `unset CONTEXT7_API_KEY` in the current shell.
4. Choose the AGENTS profile. Recommend preserving the currently intended profile when it is evident from prior install notes or operator preference; otherwise recommend `shared` as the safest portable default. If uncertain, ask one question and include the recommendation.
5. Decide how to handle the existing `AGENTS.md`:
   - If the operator wants the current canonical profile and approves replacement, run the installer normally. It will back up the old `AGENTS.md` before replacing it.
   - If the existing `AGENTS.md` has local instructions or the operator is unsure, recommend preservation. Run the installer with `OPENCODE_AGENTS_MODE=skip`, then merge the selected profile guidance into the user's file manually after comparing both documents.
6. Run the installer with the selected `OPENCODE_CONFIG_DIR`, `AGENTS_SKILLS_DIR`, and `OPENCODE_AGENTS_PROFILE` values. Unless `AGENTS_SKILLS_DIR` is set, it writes the shared skills into the live `$HOME/.agents/skills` directory that Cursor and other agents also read.
7. Reapply the optional bundles recorded in step 2 that the operator still wants, when their prerequisites pass, with `./scripts/enable-optional.sh <name>` against the step 1 directory; only the `*-context-improved` profiles reapply `context-improved` automatically. Do not assume an older local optional setup still belongs in the updated config.
8. Apply the `opencode.jsonc` moves the operator approved in step 2, after steps 6 and 7, as step 2 of the after-install list in [README.md](README.md#updating-an-existing-install) describes. For keys other than `plugin`, merge each value at the level it belongs and keep the profile's other fields and the three plugin pins. Validate `opencode.json` as JSON and confirm each moved value is present. Only then remove the moved key from `opencode.jsonc`, and leave the keys the operator chose to keep. The `plugin` key moves as a whole list or not at all, because OpenCode keeps only the last entry for each package name and a list left in `opencode.jsonc` still affects the result:
   - If any entry is meant to stay in the `opencode.jsonc` `plugin` list, leave the whole `plugin` key unchanged in both files and report the resulting divergence from the 7.0.0 profile.
   - Otherwise, stop before editing the `plugin` key in either file and get the operator's approval for the complete replacement list that README step defines. In that list, compare each package name with the three pinned packages: each name appears once, a pinned package keeps its pinned version and carries its approved options onto that one entry, conflicting options go back to the operator, and another version of a pinned package stays only as a divergence the operator explicitly chose.
       - After approval, replace the `opencode.json` `plugin` list and validate it. Before you remove anything from `opencode.jsonc`, read the written `plugin` list back privately and compare it with the approved list: they must be equal entry for entry and in the same order, with the same package names, versions, and options. Name uniqueness or the presence of the pins does not show that options survived. Print only whether the lists match and the names of differing entries, never options or option values. If the lists differ, keep the `opencode.jsonc` `plugin` key and correct `opencode.json` or ask the operator. Only when the read-back equals the approved list, remove the whole `plugin` key from `opencode.jsonc`, and report any chosen alternate version as a divergence from 7.0.0.
9. If this machine has the Cursor assets installed, update them as step 3 of the after-install list in [README.md](README.md#updating-an-existing-install) describes. That step owns the targets, the Rules repaste, and the personal-skill opt-in. First decide the opt-in. Use the opt-in recorded in step 2, not the current markers. When the record shows an opt-in, set `CURSOR_INSTALL_PERSONAL_SKILLS=1`, and leave it unset when the record shows no opt-in and the operator has not approved one. Do not set the retired `CURSOR_INSTALL_IVAN_WRITING`; the installer refuses a non-empty value before any write. As step 1 notes for `OPENCODE_CONFIG_DIR`, a prefix applies to one command only and a setting does not carry between shells, so give each Cursor command its own environment with `env`, which clears the retired variable and sets or clears the new one. For a recorded opt-in, run `env -u CURSOR_INSTALL_IVAN_WRITING CURSOR_INSTALL_PERSONAL_SKILLS=1 ./scripts/cursor-assets.sh validate`, then `env -u CURSOR_INSTALL_IVAN_WRITING CURSOR_INSTALL_PERSONAL_SKILLS=1 ./scripts/cursor-assets.sh install`. Without one, run `env -u CURSOR_INSTALL_IVAN_WRITING -u CURSOR_INSTALL_PERSONAL_SKILLS ./scripts/cursor-assets.sh validate`, then `env -u CURSOR_INSTALL_IVAN_WRITING -u CURSOR_INSTALL_PERSONAL_SKILLS ./scripts/cursor-assets.sh install`. Put the same `CURSOR_CONFIG_DIR` or `CURSOR_CONFIG_DIRS` and `AGENTS_SKILLS_DIR` as the original install on each command, after the `env -u` options.
10. If VS Code has the Agent Hive companion installed, install the `v7.0.0` `.vsix` with the commands in step 9 of the setup workflow below, or have the operator keep the extension disabled and those VS Code instances stopped until it is updated. An extension from another release can use a different `.hive` lock protocol than the plugin.
11. Before the restart, have the operator reapply the permission policy they intend and update the custom image callers listed in step 2, as step 5 of the after-install list in [README.md](README.md#updating-an-existing-install) describes: move reference edits to `imageedit` where they intend it, merge each saved edit into the installed file instead of copying the old file over it, keep their unrelated rules, and do not override a kept sidecar such as `opencode.jsonc`. Restart every Opencode process that uses the config directory, including a long-lived `opencode serve`, so config and plugin resolution are reloaded. Send a new message in each existing session before it uses Hive tools. If Opencode still exposes an older Agent Hive command surface, follow step 6 of the after-install list in [README.md](README.md#updating-an-existing-install) before touching the plugin cache. That step checks each config source active for the affected process for an explicit `oc-arkive` entry, keeps an intentional entry and reports the divergence, and refreshes the cache only when no explicit entry explains the older release.
12. Verify the result: validate `opencode.json`, `tui.json`, and `agent_hive.json` as JSON, run `opencode` or the smallest available Opencode startup check, confirm the `oc-arkive` plugin manifest or Agent Hive commands match 7.0.0, including the `/sharpen` command, and report the backup directory printed by the installer. When the old install ran a release before 6.0.0, ask a primary agent in a new session to call `hive_councils_list` and confirm that the `decision` council resolves its seats before the first council, because Agent Hive 6.0.0 changed council resolution. When `opencode.jsonc` still sets a key other than `$schema`, or a key moved out of it, check the two files: list the top-level key names in each and the entry names in each `plugin` list. Confirm that each package name appears once in the `opencode.json` `plugin` list with the three pinned packages at their pinned versions apart from an alternate version the operator chose in step 8, and report any `opencode.jsonc` `plugin` entry that names a pinned package, because that later entry replaces the pin. Never print values that can hold credentials, such as provider options, MCP headers, or plugin options. Do not run `opencode debug config` for this check, because it prints the complete resolved config with `{env:...}` and `{file:...}` secrets substituted. The file check shows what each file sets, not how OpenCode combined them. Report how the kept or moved values resolved as unverified unless a running session shows the result without printing a credential. The manifest and command check shows which plugin version the host loaded; it does not qualify the host. Agent Hive 7.0.0 adds no new v1 host evidence, and its V2 evidence is a wiring run on OpenCode 2.4.2 with scripted providers ([known limits](https://github.com/imarshallwidjaja/agent-hive/blob/v7.0.0/docs/releases/v7.0.0.md#known-limits)).
13. Under the pre-5.2 condition from step 2, before any ordinary worktree mutation, walk the operator through the guarded recovery in a primary session on the restarted 7.0.0 host: inspect and acknowledge the retained operation locks and interrupted-operation markers with `hive_worktree_recover` as the [v7.0.0 Operator Guide upgrade section](https://github.com/imarshallwidjaja/agent-hive/blob/v7.0.0/docs/OPERATOR-GUIDE.md#upgrade) describes. This applies even when step 2 stopped no process, because a stopped or crashed pre-5.2.0 host leaves the same locks and markers. Then update custom merge callers and copied instructions to supply `historyIntent`, as the same section describes.

Clean replacement example:

```bash
git pull
./scripts/install-profile.sh --apply
```

Preserve and manually merge an existing `AGENTS.md`:

```bash
git pull
OPENCODE_AGENTS_MODE=skip ./scripts/install-profile.sh --apply
```

Custom directory and selected profiles:

```bash
git pull
OPENCODE_CONFIG_DIR=/path/to/opencode-config OPENCODE_AGENTS_PROFILE=personal-default AGENTS_SKILLS_DIR=/path/to/agents-skills ./scripts/install-profile.sh --apply
```

Some notes:

- never use direct `apm install -g ...` as the update path for this full profile because it does not update `opencode.json`, `agent_hive.json`, or `AGENTS.md`
- never silently overwrite an existing hand-maintained `AGENTS.md`; preserve it by default when uncertain
- do not delete `.backup/` directories during an update
- if `git pull` fails because the repository clone has local edits, stop and ask whether to preserve, commit, stash, or discard those edits
- when updating from a much older config, prefer asking one focused question with a recommendation over presenting every install option again

## OpenCode V2 Migration Requests

When the operator asks to move to OpenCode V2, set up Agent Hive on V2, upgrade to V2, or keep conversation history across V1 and V2, read [docs/migrate-opencode-v2.md](docs/migrate-opencode-v2.md) first. The setup and update workflows in this document stay V1-only: never run `scripts/install-profile.sh` against a live V2 config directory.

- Leave every existing install alone. Do not stop, start, sign in to, or restart an existing V1 or V2 host, and do not write its `HOME`, config, skills, or database: stopping the host ends your session, V2 converts any V1 database it opens, OpenCode 2.4.2 changes a 2.3.2 home in a way 2.3.2 has not been tested against, and OpenCode 2.3.2 and later migrate a 2.0.26 home that 2.0.26 cannot read back. For an existing install, give the operator the guide's "Existing installs come first" section, its steps for upgrading an existing V2 host, and the recovery and cutover checklists to carry out by hand, in the guide's order.
- Report the V2 setup scope and the smoke results from the guide: it covers Agent Hive on OpenCode v2.4.2 with the `shared` AGENTS profile only, and the image plugin, Magic Compact, V1 provider settings, personal profiles, and optional MCP bundles are not part of it.
- Within those limits, you may prepare a V2 Hive setup in scratch: install `oc-arkive@7.0.0` into a new npm directory with the guide's isolated npm command and run the guide's staging and publication steps, which write only new scratch directories. Show the operator the published files and the intended V2 `HOME` before copying anything. Copy into a new, empty V2 `HOME` only with the operator's approval. Merging into a `HOME` that already holds OpenCode files is the operator's manual step.
- Offer the guide's scratch rehearsal when the operator wants to try the history transfer. Use only a disposable V1 database with synthetic sessions and stop its writers before copying it. Run the rehearsal outside any OpenCode session that uses the operator's data.

Report the boundary you stopped at and what the operator must check next.

## Files To Read First

Before making changes, read these files from this repository:

- `README.md`
- `profiles/agents/README.md`
- `profiles/optional/README.md`
- `scripts/install-profile.sh`
- `scripts/enable-optional.sh`
- `CURSOR.md` when the operator asks for Cursor setup
- `scripts/cursor-assets.sh` when the operator asks for Cursor setup

## Interview Rules

- Ask one setup question at a time.
- Explain each option in plain language.
- Recommend the safest default when the operator is unsure.
- Read the user's existing `AGENTS.md` before proposing any merge edits.
- Compare the user's `AGENTS.md` against the selected profile before writing anything.
- Add missing prescribed guidance into the user's structure instead of overwriting it by default.
- Identify real conflicts before editing them.
- Ask permission before consolidating, rewriting, or deleting conflicting instructions.
- Do not push optional tooling unless the operator wants it and the machine can support it.
- Use the repository scripts instead of manually copying files.
- If a prerequisite is missing, ask whether the operator wants you to install it or skip the related optional feature.
- If the operator wants the context-improved workflow, explain that the matching `shared-context-improved` or `personal-context-improved` profile applies the `context-improved` OpenCode JSON snippet automatically during install.
- Make it clear that `cymbal` is an optional CLI dependency. When it is on `PATH`, every `--apply` install attempts to wire its OpenCode hook into the selected config directory, whatever the profile, and so does `scripts/enable-optional.sh context-improved`; a hook failure warns without failing the install or the bundle.
- When the operator wants `cymbal`, install it with Homebrew using `brew install 1broseidon/tap/cymbal` if Homebrew is available on the machine.
- Keep the operator informed about what you are about to run.
- Treat AGENTS profile choice as an operating-policy choice too, not only a toolchain choice.
- During AGENTS merges, preserve the selected profile's parity-validation wording, new-session retry rule for failed subagents, and explicit subagent final-response instructions.

## Recommended Defaults

Use these defaults unless the operator asks for something else:

- Install into `~/.config/opencode`.
- Use the `shared` AGENTS profile.
- Skip optional MCP snippets unless there is a clear need.
- Install the VS Code companion extension only if the operator uses VS Code.
- Skip Cursor setup unless the operator explicitly wants Cursor prompt-level assets.

When the operator explicitly wants the richer local search and context workflow, recommend this pair together:

- `shared-context-improved` as the AGENTS profile
- `context-improved` as the optional JSON overlay

## Interview And Setup Workflow

Follow this order.

### 1. Confirm the target location

Ask:

```text
Do you want this installed into the normal Opencode config directory at ~/.config/opencode, or do you want a custom config directory?
```

Recommendation:

- Recommend `~/.config/opencode` unless the operator already uses a custom config layout.

If they choose a custom location, put `OPENCODE_CONFIG_DIR=/path/to/dir` on the same command line as every `./scripts/install-profile.sh`, `./scripts/write-secret.sh`, and `./scripts/enable-optional.sh` command in this workflow, and as every `opencode` command that starts, signs in, or checks the host, such as `opencode`, `opencode auth login`, `opencode mcp auth atlassian`, `opencode mcp list`, and `opencode models`. Check files under that directory. Alternatively, have the operator run `export OPENCODE_CONFIG_DIR=/path/to/dir` once and run every setup command from that shell; a process started from another shell or by a service needs its own setting. A prefix applies to one command only, and a script or `opencode` command run without it uses `$HOME/.config/opencode` unless the shell exports the variable.

The Opencode config directory does not decide where shared skills go. `scripts/install-profile.sh` and `scripts/cursor-assets.sh` write the sixteen shared canonical skills, and personal skills when selected, into `${AGENTS_SKILLS_DIR:-$HOME/.agents/skills}`. Without `AGENTS_SKILLS_DIR`, that is the live `$HOME/.agents/skills` directory that Cursor and other agents on the machine also read, even when `OPENCODE_CONFIG_DIR` points elsewhere. Ask about a separate target only when the operator wants a custom config directory or an isolated install, or wants the installers to leave the live directory untouched. `AGENTS_SKILLS_DIR=/path/to/agents-skills` redirects only where the installers write; OpenCode and Cursor do not read that path without their own setup, as [README.md](README.md#target-config-directory) explains. Describe a redirected install as isolating its files, not the runtime. When a separate target is chosen, pass it to every install command.

Before writing, check the chosen directory for an existing `opencode.jsonc` and handle it as step 2 of [Updating An Existing Install](#updating-an-existing-install) describes: show the overlapping keys and record which moves the operator approves. Apply them at the end of section 8 of this workflow, after the install and any optional bundles.

### 2. Check the required base prerequisites

Verify or install the local tools:

- `git`
- `curl`
- OpenCode v1 >= 1.18.30. This profile targets OpenCode v1 only. Ownership and skill inventory were checked against the Agent Hive `v7.0.0` source tag (commit `c132afa648c92f821fd7ab51f28cc0f4b92e0ee2`), the source of the pinned `oc-arkive@7.0.0`. That check read the tagged source only. It did not inspect the published npm package or a running Opencode process.
- `python3` for the installer's `tui.json` merge and snippet validation

Also verify that the operator has OpenAI access available before running `opencode auth login -p openai`.

Run `opencode --version`. It must report a 1.x version at 1.18.30 or later. If it reports any other major version, stop and tell the operator that this profile supports OpenCode v1 only. If Opencode is missing or older than 1.18.30, use the standard install/upgrade command, then rerun the version check before installing the plugin or profile:

```bash
curl -fsSL https://opencode.ai/install | bash
```

That script installs the latest OpenCode v1 release and refuses a requested major version above 1. Append `-s -- --version <1.x.y>` to `bash` to install one exact release.

If the operator wants the richer local navigation workflow and `cymbal` is missing, install it with:

```bash
brew install 1broseidon/tap/cymbal
```

Only do that when Homebrew is available. If `brew` is missing, explain that `cymbal` stays optional and continue with the base install unless the operator asks you to stop and install Homebrew first.

Destructive Command Guard (`dcg`) is optional and not part of the profile install. If the operator wants it, follow [Optional Destructive Command Guard](README.md#optional-destructive-command-guard) after the profile install, with their approval for installing `dcg` itself. Do not install or upgrade `dcg` on your own, and do not treat its absence as an install blocker.

Before any step that can write a guard, including `dcg`'s `install.sh` without `--no-configure`, take the inventory in step 1 of the README setup and follow its branches. Do not move, delete, or overwrite any file the inventory finds. If the only guard is a regular, unmarked file and the operator confirms that it is this repository's earlier adapter, have the operator follow [Moving from the guard this repository used to install](README.md#moving-from-the-guard-this-repository-used-to-install). If the README says to stop, report what the inventory found and stop the optional setup.

If the repository is not already cloned, clone it before continuing.

### 3. Authenticate Opencode

Ask:

```text
Have you already signed Opencode into OpenAI on this machine, or should I do that now?
```

If needed, run:

```bash
opencode auth login -p openai
```

### 4. Choose the AGENTS profile

Ask:

```text
Do you want the neutral shared profile, the personal-default profile with the author's writing style, or one of the context-improved variants that assume the richer optional local toolchain is enabled too?
```

Explain the options like this:

- `shared`: the safest team-friendly default
- `personal-default`: the shared rules plus `ivan-writing` for prose authored, published, submitted, or sent as Ivan, Ivan's personal or job-application material, and an explicitly selected Ivan register or voice. Addressing Ivan alone does not select it. Register does not imply personal voice. Internal reports stay neutral unless requested. PR and review drafts require explicit operator selection of personal voice under `pr-writing`. It also installs `explain-for-ivan`, which sets what an explanation, status answer, or decision request for Ivan contains. The shared rule to explain findings and options before asking the operator to choose technical options moves into `explain-for-ivan`, so the personal profiles omit that line.
- `shared-context-improved`: the shared profile plus strong routing rules for `ast-grep`, `context7`, and optional `cymbal`
- `personal-context-improved`: the personal-default profile plus the same context-improved routing rules

Recommendation:

- Recommend `shared` unless the operator explicitly wants the author's style.
- Recommend `shared-context-improved` only when the operator wants that richer workflow and is willing to satisfy the extra dependencies.

### 5. Install the base profile

`profiles/base/agent_hive.json` is the sole Hive config source. It uses `openai/gpt-6.1-sol` and `openai/gpt-6.1-terra`. Confirm OpenAI ChatGPT OAuth is available before install.

Explain this before running the installer: it replaces the target directory's `opencode.json`, `agent_hive.json`, and `AGENTS.md` with this repo's versions, merges only the pinned `arkive-compact` entry into `tui.json`, and writes the 21 managed prompt snippets into `snippet/` while keeping other snippet files, including `snippet/config.jsonc`. After backing up `snippet/`, it deletes the retired `snippet/eli5.md` and `snippet/teach-me.md` and reports each deletion. Before writing anything it refuses a snippet source outside the README's frontmatter subset, a target `snippet/` that is not a readable, writable, searchable real directory, a sticky `snippet/` owned by another user whose managed or retired files the installing user cannot replace or delete, an entry under it that the whole-directory backup cannot read, and a retired snippet name that is a symlink or not a regular file. Those snippets are files for a compatible client or plugin that reads `<config>/snippet/*.md`. Native expansion by OpenCode was not validated, and this profile installs no expander. In `skills/`, it replaces the OpenCode-local skill (`writing-skills`). A leftover shared canonical skill is preserved and reported there. All 34 current Hive-bundled names and retired names (including the legacy aliases `code-reviewer`, `docker-mastery`, `verification-before-completion`, and `verification-reviewer`, plus `writing-policy`, `ast-grep`, `using-git-worktrees`, `finishing-a-development-branch`, `consolidate-test-suites`, `root-cause-finder`, `context-mode`, and `background-delegation`) are preserved and reported in both the OpenCode and agents skill roots. Current Hive names are conflicts with Hive materialization; retired names and legacy aliases are unversioned. Each produces one `decision needed` line on stderr. Unrelated user-managed skills stay in place and are not reported.

In `${AGENTS_SKILLS_DIR}`, the installer replaces the sixteen shared canonical skills for both hosts and adds personal skills when selected. Shared-profile installs leave an unowned `skills/ivan-writing` in place and do not report it; personal profiles copy `ivan-writing` and `explain-for-ivan` into the agents dir and leave a leftover OpenCode `skills/<name>` copy of either in place as a conflict. After plugins, commands, the optional bundle, and warnings, the installer exits 1 when any decision line was printed. A clean install exits 0. It installs optional standalone `agents/` or prompt-backed `commands/` only when this repo packages them; removes the old managed Hive command prompt files from `commands/`; and writes timestamped backups under `<target>/.backup/` first when those paths already exist, including a whole-`skills/` backup before that directory is mutated. For the `shared-context-improved` and `personal-context-improved` profiles, it also preflights `jq`, `uvx`, and a non-blank `secrets/context7` file in the target config directory, then auto-applies the `context-improved` OpenCode snippet. This is the clean install path; when you are merging into an existing `AGENTS.md`, use the manual merge workflow below so the user's file stays the base.

Keep all seventeen `.apm/skills/` trees, including third-party snapshots; their external upstreams are not plugins managed by this profile. Local-only third-party skills remain under their own installer or operator's control. The `oc-multi-imagegen` plugin ships its own skill. `ui-mockups` owns screen sets, viewport scale, layout references, storyboard composition, and measured deliverables; `oc-multi-imagegen` owns image-tool operations. See the root README's skill ownership guidance before changing packaging.

Run one of these:

```bash
./scripts/install-profile.sh --apply
```

```bash
OPENCODE_AGENTS_PROFILE=personal-default ./scripts/install-profile.sh --apply
```

```bash
OPENCODE_AGENTS_PROFILE=shared-context-improved ./scripts/install-profile.sh --apply
```

```bash
OPENCODE_AGENTS_PROFILE=personal-context-improved ./scripts/install-profile.sh --apply
```

Before either context-improved command, have the operator run `./scripts/write-secret.sh context7` from the repository root; it prompts without echo and writes a mode-600 `secrets/context7` in the target config directory (see [README.md](README.md#mcp-api-keys)). Never ask them to paste the key into chat, and never print it. If a custom config directory was chosen, include `OPENCODE_CONFIG_DIR=/path/to/dir` as well, and include `AGENTS_SKILLS_DIR=/path/to/agents-skills` when the operator chose a separate shared-skills target in step 1.

Do not use the APM-only install path for first-time setup unless the operator explicitly asks for it.

### Merge an existing `AGENTS.md` with the selected profile

When the target already has an `AGENTS.md`, follow this order:

1. Run `OPENCODE_AGENTS_MODE=skip ./scripts/install-profile.sh --apply` so the installer does not replace the user's file.
2. Read the user's current `AGENTS.md` and the selected profile from this repository.
3. Map the sections and instruction intent in both documents.
4. Add compatible missing guidance into the user's structure without overwriting user content by default. That includes the profile's parity-validation wording, failed-subagent retry policy, and subagent final-response instructions.
5. Stop when you find a real conflict and present it to the user.
6. Only consolidate, rewrite, or delete conflicting instructions after explicit approval.
7. Back up the user's `AGENTS.md` before writing the merged result.

### 6. Offer the optional context-improved bundle first

Ask:

```text
Do you want the richer local context and code-navigation workflow on this machine? That adds local ast-grep and context7 together, and pairs best with the shared-context-improved or personal-context-improved AGENTS profile.
```

Only enable it if:

- the operator wants it
- `jq` is installed
- `uvx` is on `PATH`
- `secrets/context7` in the target config directory contains a non-whitespace character; check with `LC_ALL=C grep -q '[^[:space:]]' <file> && echo present`
- the machine can reach `https://mcp.context7.com/mcp`

Optional but recommended for the full navigation workflow:

- `cymbal` on `PATH`

If `cymbal` is missing and `brew` is available, install it with:

```bash
brew install 1broseidon/tap/cymbal
```

Explain this clearly:

- `cymbal` is an optional CLI tool; when it is on `PATH`, every `--apply` install and the `context-improved` bundle attempt its supported OpenCode hook, and hook success is not a requirement for either

If the operator wants the context-improved bundle and the selected AGENTS profile is one of the context-improved variants, let `scripts/install-profile.sh` handle it automatically.

If the operator wants the context-improved bundle but the selected AGENTS profile is not one of the context-improved variants, offer to switch the AGENTS profile first.

If all conditions are met and the selected AGENTS profile is not one of the context-improved variants, run:

```bash
./scripts/enable-optional.sh context-improved
```

### 7. Offer the optional `context7` MCP when the full bundle is not being used

Ask:

```text
Do you want me to enable the optional context7 documentation MCP? It needs a Context7 API key saved in secrets/context7 in your Opencode config directory.
```

Only enable it if:

- the operator wants it
- the context-improved bundle was not already enabled
- `jq` is installed
- `secrets/context7` in the target config directory contains a non-whitespace character; check with `LC_ALL=C grep -q '[^[:space:]]' <file> && echo present`
- the machine can reach `https://mcp.context7.com/mcp`

If all conditions are met, run:

```bash
./scripts/enable-optional.sh mcp-context7-enabled
```

Some notes:

- `scripts/enable-optional.sh` requires `jq`.
- the `context-improved` bundle updates `opencode.json` only. Hive does not register research MCPs; the operator-configured servers work independently of skill availability.
- when `shared-context-improved` or `personal-context-improved` is selected, `scripts/install-profile.sh` applies that bundle automatically instead of requiring this separate step.

### 8. Offer the optional chrome-devtools and Keenable MCPs

Ask this first:

```text
Do you want interactive browser automation through chrome-devtools on this machine, or would you prefer to keep the setup minimal for now?
```

Before applying the bundle:

- check that `jq` is installed
- check that `npx` is on `PATH`
- explain that this is the canonical browser solution, that it opens a visible Chrome window with a temporary profile (`--isolated=true`), and that it exposes extension tools (`--category-extensions=true`)

Apply with:

```bash
./scripts/enable-optional.sh chrome-devtools
```

Then offer the optional Keenable web search MCP:

```text
Do you want the Keenable web search MCP? It needs a Keenable API key saved in secrets/keenable in your Opencode config directory.
```

Only enable it if the operator wants it, `jq` is installed, `secrets/keenable` in the target config directory contains a non-whitespace character (write it with `./scripts/write-secret.sh keenable`), and the machine can reach `https://api.keenable.ai/mcp`. Apply with:

```bash
./scripts/enable-optional.sh keenable
```

Then offer the Railway and Atlassian MCPs:

```text
Do you want the Railway MCP (needs the Railway CLI signed in with railway login) or the Atlassian MCP for Jira and Confluence (needs an Atlassian Cloud sign-in in a browser)?
```

Enable `railway` only when `railway` is on `PATH` and `railway whoami` succeeds. Enable `atlassian` only when the operator has an Atlassian Cloud account:

```bash
./scripts/enable-optional.sh railway
./scripts/enable-optional.sh atlassian
```

Do not apply a snippet before the base profile exists in the target directory.

If step 1 recorded approved `opencode.jsonc` moves, apply them now, after the last bundle and before the Atlassian sign-in and the first start with the installed profile, as step 8 of [Updating An Existing Install](#updating-an-existing-install) describes.

After enabling `atlassian`, run `opencode mcp auth atlassian` so the operator can complete the OAuth sign-in:

```bash
opencode mcp auth atlassian
```

### 9. Offer the optional VS Code extension

Ask:

```text
Do you use VS Code on this machine, and if so, do you want the optional Agent Hive / oc-arkive extension installed there too?
```

If yes and the `code` CLI is available, install the `.vsix` from the `v7.0.0` Agent Hive fork release, which matches the pinned `oc-arkive@7.0.0` plugin; an extension from another release can use a different `.hive` lock protocol:

```bash
curl -L -o vscode-arkive.vsix https://github.com/imarshallwidjaja/agent-hive/releases/download/v7.0.0/vscode-arkive.vsix
code --install-extension ./vscode-arkive.vsix
```

If the `code` CLI is not available, give the operator the `v7.0.0` release page and tell them to install the `vscode-arkive.vsix` asset manually:

```text
https://github.com/imarshallwidjaja/agent-hive/releases/tag/v7.0.0
```

### 10. Offer the separate Cursor prompt-level assets

Ask:

```text
Do you also want the separate Cursor prompt-level assets installed for Cursor, or should we leave Cursor unchanged?
```

Before running commands, verify that you are in the repository root, `python3` is available, and `scripts/cursor-assets.sh` exists. Use the default target `${HOME}/.cursor` unless the operator gives `CURSOR_CONFIG_DIR` for one target or `CURSOR_CONFIG_DIRS` for multiple targets. If the operator uses Windows Cursor with WSL projects, recommend dual install to both `$HOME/.cursor` and the Windows config path visible from WSL.

Shared canonical skills install to `${AGENTS_SKILLS_DIR:-$HOME/.agents/skills}`. Override that destination with `AGENTS_SKILLS_DIR`. Tests and other installer runs that keep the real `$HOME` must set this to a temp directory so they do not mutate `~/.agents/skills`. `CURSOR_INSTALL_PERSONAL_SKILLS` accepts only unset/empty (opt-out, no personal skills) or exact `1` (opt-in). Any other value (0, false, 2, etc.) fails before mutation, and so does any non-empty value of the retired `CURSOR_INSTALL_IVAN_WRITING`. Opt-in installs `ivan-writing` and `explain-for-ivan` and writes a marker file `.cursor-managed` inside each agents-dir skill directory. Opt-in replaces both agents-dir copies, including unmarked ones such as an `explain-for-ivan` installed by an OpenCode personal profile, after backing each one up to `<target>/.backup/custom-opencode-configs-cursor-<timestamp>.<suffix>/agents-skills/<name>` in the Cursor target. On later opt-out, a copy that still has its marker is left in place and reported as unversioned; a copy with no marker is left untouched and is not reported, except that a directory the installer cannot read or traverse is reported as unversioned, and the installer exits 1, because its marker cannot be checked. The sixteen shared canonical skills, including `connecting-atlassian-tools`, `managing-work-in-jira`, and `working-with-atlassian`, install once into that agents dir for both Cursor and OpenCode and are not copied into Cursor `skills/` or the OpenCode config `skills/` directory. A Hive-bundled skill (`humanizer`, `modern-web-guidance`, `stop-design-slop`, `stop-slop`, `unslop`, `writing-for-agents`, `writing-for-humans`) found in the agents dir during a Cursor install, including a dangling symlink, is left in place and reported as a conflict with the Cursor config `skills/<name>` path where this repo installs that skill. Those seven skills are installed only into each Cursor target `skills/` directory; `stop-design-slop` is Cursor-only because `oc-arkive` supplies it to OpenCode. Dry-run prints the same `decision needed` lines, changes nothing, and exits 1 when any finding exists. A clean dry-run exits 0. Findings across `CURSOR_CONFIG_DIRS` are collected and the installer exits once at the end. Cursor and OpenCode also scan `~/.claude/skills`, so shared skills must not be left there either. A leftover copy of any of those skills in `~/.claude/skills` still shadows Hive and is not reported.

If the operator only wants to inspect the assets, run:

```bash
./scripts/cursor-assets.sh validate
cursor_temp="$(mktemp -d)"
agents_temp="$(mktemp -d)"
CURSOR_CONFIG_DIR="$cursor_temp" AGENTS_SKILLS_DIR="$agents_temp" ./scripts/cursor-assets.sh install --dry-run
./scripts/cursor-assets.sh print-rules
```

If the operator approves installation into the selected Cursor config target, run:

```bash
./scripts/cursor-assets.sh validate
./scripts/cursor-assets.sh install
./scripts/cursor-assets.sh print-rules
```

Then paste the complete printed Rules text into Cursor Customize -> Rules -> User Rules, or tell the operator exactly where to paste it if they prefer to do that part themselves. The output combines the default Agent rules, the capability contract, and the provenance-pinned oc-arkive Engineering Judgment snapshot. If `rules/default-agent.md`, the contract, or the recorded vendor hash changes, rerun `print-rules` and repaste the complete output. A change to the contract or the vendor snapshot also needs `./scripts/cursor-assets.sh install`, because every installed agent file carries both. Every Cursor agent uses `model: inherit`; Cursor publishes no IDs for the Sol 6.1 or Terra 6.1 models, so tell the operator to select the unsuffixed model and effort in Cursor's picker (see `CURSOR.md`) rather than writing OpenCode model IDs into agent files.

The vendored Engineering Judgment and imported skills are provenance-pinned to Agent Hive `v7.0.0` (commit `c132afa648c92f821fd7ab51f28cc0f4b92e0ee2`), whose package metadata reads 7.0.0. These Cursor source pins match the `oc-arkive@7.0.0` plugin pin that OpenCode loads, but they do not attest the build loaded by a live process, and Agent Hive's `v7.0.0` qualification does not cover Cursor. OpenCode receives Engineering Judgment from the installed plugin; do not copy the vendored body into OpenCode AGENTS profiles, `profiles/base/agent_hive.json`, OpenCode agent definitions, commands, or skills. Cursor continues to use that vendored snapshot because Cursor cannot load the plugin prompt directly, and each installed agent file carries it. Cursor-local adapters, agent definitions, commands, and Rules were adapted by hand against Agent Hive `e3ac0056ffd231cbbd2e3bef8b4434dd4ac1bf54`, after a source comparison with `bce587395000ebdb4d381d2ad183b2673b374065` (`v5.2.0`); the `v5.3.0` and `v6.0.0` agent-prompt changes were then folded in by hand, as [CURSOR.md](CURSOR.md#maintainer-sync) lists. The `v7.0.0` agent-prompt changes cover OpenCode v2 compaction and session-entry mechanics, Hive constraint and Worklog guidance, and deduplicated Hive prompts, so no Cursor adapter changed. Moving the import pin does not re-adapt them. The Cursor port to `v6.0.0` changed the Engineering Judgment snapshot and `rules/default-agent.md`, so a Cursor install from before it needs `./scripts/cursor-assets.sh install` and a fresh `print-rules` repaste. The move to `v7.0.0` changed only the imported `test-quality` skill, so it needs the install and no repaste. The `v6.0.0` port also retired `/council-directive`: tell the operator that an installed `commands/council-directive.md` is left in place without a backup and reported as unversioned. Dry-run reports it, writes nothing, and exits 1. Install finishes every managed target first and then exits 1. The operator removes the file themselves once they no longer need it. Cursor User Rules apply to Agent Chat, not Inline Edit. Project `.cursor/rules/*.mdc` is a separate opt-in path and this helper must not install it automatically.

Hive-overlapping skill packaging is in README.md. Maintainer sync for the twenty-one Hive-imported Cursor skills, the source-to-Cursor mapping, and the exclusions are in CURSOR.md. OpenCode does not package Hive-overlapping skills and does not package `using-git-worktrees`, `finishing-a-development-branch`, `consolidate-test-suites`, or `root-cause-finder`. Hive/`oc-arkive` owns worktrees and merge. Cursor keeps the worktree and finish skills because it has no Hive runtime. Test placement follows Engineering Judgment / Quality Gates; Hive's `test-quality` skill, also imported for Cursor, covers assertion, coverage-claim, and duplicate-test review.

Verify the installed layout by checking for:

- eight files under `${CURSOR_CONFIG_DIR:-$HOME/.cursor}/agents/`: `approach-advisor.md`, `code-reviewer.md`, `forager.md`, `investigator.md`, `plan-reviewer.md`, `scout.md`, `simplicity-reviewer.md`, and `vulnerability-reviewer.md`
- sixteen managed command files under `${CURSOR_CONFIG_DIR:-$HOME/.cursor}/commands/`: thirteen Cursor-specific commands (`compact-summary`, `council`, `dash-review`, `grill`, `handoff`, `implement`, `implementation-brief`, `interview`, `investigate`, `merge-to-main`, `test-audit`, `vuln-review`, `walkthrough`) plus `interview-drill-down.md`, `planning-prompt.md`, and `reflect.md` sourced from the shared canonical prompts
- the twenty-eight managed Cursor skills under `${CURSOR_CONFIG_DIR:-$HOME/.cursor}/skills/`: `adversarial-review`, `agents-md-mastery`, `brainstorming`, `code-design-principles`, `complexity-audit`, `complexity-review`, `council`, `finishing-a-development-branch`, `grilling`, `how`, `humanizer`, `modern-web-guidance`, `orchestrating-ad-hoc-work`, `parallel-exploration`, `pr-writing`, `project-verification`, `stop-design-slop`, `stop-slop`, `subagent-delegation`, `systematic-debugging`, `test-driven-development`, `test-quality`, `unslop`, `using-git-worktrees`, `verification`, `why`, `writing-for-agents`, and `writing-for-humans`
- the sixteen shared canonical skills under `${AGENTS_SKILLS_DIR:-$HOME/.agents/skills}`, installed once for both Cursor and OpenCode and not copied into Cursor `skills/` or the OpenCode config `skills/` directory: `aero-design`, `connecting-atlassian-tools`, `cymbal`, `decomposing-work`, `design-precedents`, `drawio-skill`, `frontend-slides`, `hard-cut`, `managing-work-in-jira`, `react-best-practices`, `resume-tailoring`, `running-agile-delivery`, `ui-mockups`, `web-design-guidelines`, `working-with-atlassian`, and `writing-work-items`
- `ivan-writing` and `explain-for-ivan` under the agents dir when installed via `CURSOR_INSTALL_PERSONAL_SKILLS=1`

If `CURSOR_CONFIG_DIRS` was used, check those three layout conditions under every target in the semicolon-separated list.

Do not ask the operator to install `oc-arkive` for Cursor v1. Do not use direct `apm install -g` as proof that global Cursor assets were installed.

If the operator asked only for Cursor assets, stop here and report the Cursor target, validation result, install or dry-run result, and whether Rules were pasted into Cursor Customize -> Rules -> User Rules or handed off for manual paste.

### 11. Start Opencode once

Run:

```bash
opencode
```

This allows Opencode to download the pinned plugins from `opencode.json` on first run. To use the `/magic-compact` commands later, start Opencode with `opencode --port 0` instead.

If the context-improved bundle was enabled, this first run also needs to start the local MCP tooling without errors.

Success signal:

- Opencode starts without reporting plugin-resolution or command-not-found errors for the base profile.

### 12. Verify the final state

Verify that the target config directory now contains:

- `opencode.json`
- `agent_hive.json`
- `tui.json`
- `AGENTS.md`
- `plugins/shell-agents.js`
- `skills/`
- `agents/`
- `commands/` when present, especially legacy managed Hive prompt commands that the installer now removes

If optional snippets were enabled, verify that the relevant entries exist in `opencode.json`.

Concrete checks:

- if `context-improved` was enabled, verify `mcp.ast_grep` and `mcp.context7.enabled` exist in `opencode.json`
- if `context7` was enabled, verify `mcp.context7.enabled` is `true`
- if `chrome-devtools` was enabled, verify `mcp.chrome-devtools.command` is `["npx", "-y", "chrome-devtools-mcp@latest", "--isolated=true", "--category-extensions=true"]`
- if `keenable` was enabled, verify `mcp.keenable.enabled` is `true` and its `X-API-Key` header is `{file:secrets/keenable}`
- if any secret-file MCP was enabled, verify the referenced file under `secrets/` contains a non-whitespace character without printing it, for example with `LC_ALL=C grep -q '[^[:space:]]' <file> && echo present`
- verify the `plugin` array in the installed `opencode.json` file. When the operator approved a `plugin` move, it is exactly the complete replacement list they approved, as step 2 of the after-install list in [README.md](README.md#updating-an-existing-install) describes. Otherwise it holds `oc-arkive@7.0.0`, `oc-multi-imagegen@2.0.0`, and `arkive-compact@1.3.1` and nothing else. Each package name appears once. If the operator approved neither additional packages nor options for a pinned package, and chose no alternate version, it is exactly `["oc-arkive@7.0.0", "oc-multi-imagegen@2.0.0", "arkive-compact@1.3.1"]`. Print entry names only, because a `[name, options]` entry can carry credentials in its options. The effective config also lists the plugins Opencode auto-discovers in `plugins/`, such as `shell-agents.js`, the optional Cymbal hook, and `dcg-guard.js` when `dcg install --opencode` generated it. Do not run `opencode debug config` to see that list, because it prints the complete resolved config with `{env:...}` and `{file:...}` secrets substituted. If `opencode.jsonc` still sets a key other than `$schema`, or a key moved out of it, check the two files the same way as step 12 of [Updating An Existing Install](#updating-an-existing-install) and report how the kept or moved values resolved as unverified unless a running session shows the result without printing a credential. Verify `tui.json` `plugin` contains `arkive-compact@1.3.1` once alongside any other TUI plugins the operator already had
- if `railway` was enabled, verify `mcp.railway.command` is `["railway", "mcp"]`; if `atlassian` was enabled, verify `mcp.atlassian.url` is `https://mcp.atlassian.com/v2/mcp` and `opencode mcp list` shows it signed in
- verify `plugins/shell-agents.js` exists in the target config directory. If `plugins/dcg-guard.js` existed before the install, verify it is unchanged; the installer never writes it
- verify the 21 files under `profiles/base/snippet/` match their copies under `snippet/` in the target config directory byte for byte, for example with `cmp`, that `snippet/eli5.md` and `snippet/teach-me.md` are gone, and that other files there were left alone
- verify every Hive model is exactly `openai/gpt-6.1-sol` or `openai/gpt-6.1-terra`, with no other provider; `small_model` is Sol, the base `opencode.json` `compaction` and `magic-compact-summarizer` agents use Sol with `variant` `low`, and `explore` is disabled. Confirm model IDs and configured variants with `opencode models openai --verbose --refresh` (without a cached catalog, Opencode 1.19.0 listed neither model), then separately verify inference access; listing alone is insufficient

If the operator wanted `cymbal`, verify that `cymbal` is available on `PATH` with a simple command such as:

```bash
which cymbal
```

If `brew` was used to install it, prefer confirming the installed formula too:

```bash
brew list --versions cymbal
```

If the operator set up `dcg`, first count every `dcg-guard.js` across the directories in step 1 of the README setup, marked or not, and report that total; it must be exactly one. Then check that this file's first line contains `dcg-opencode-plugin`. Find the binary the plugin runs: a nonempty `DCG_BIN` in the OpenCode process environment, otherwise the path in the plugin's `const DCG_BIN = "...";` line. Do not use the `dcg` on your `PATH` instead. Verify that this binary's `--version` reports 0.16.0 or later. A marked file shows the plugin is wired in; it does not show that commands are checked. Report the plugin as wired only. Report it as refusing commands only after the operator ran the README smoke check and saw the refusal and the allowed command. Do not upgrade `dcg` without the operator's approval.

Then report back with:

- the install directory used
- the AGENTS profile selected
- whether the context-improved bundle was enabled
- whether `context7` was enabled
- whether `chrome-devtools` was enabled
- whether `keenable` was enabled
- whether `railway` or `atlassian` was enabled
- whether `cymbal` is installed as a CLI on this machine
- whether the operator set up `dcg`, the version it reported, where its marked `dcg-guard.js` lives, and whether the smoke check ran
- whether the VS Code extension was installed
- whether Cursor assets were skipped, inspected only, or installed; if installed, whether Rules were pasted into Cursor Customize -> Rules -> User Rules
- any skipped options and why

## Decision Inventory From The Repo Audit

Use this as the source of truth for the interview.

| Decision | Choices | Default | Requirements |
|---|---|---|---|
| AGENTS merge strategy | preserve the user's `AGENTS.md` as the base, or replace it only with explicit approval | preserve the user's file | explicit approval required before full replacement or conflict consolidation |
| AGENTS profile | `shared`, `personal-default`, `shared-context-improved`, `personal-context-improved` | `shared` | none |
| Config directory | `~/.config/opencode` or custom path | `~/.config/opencode` | none |
| Shared-skills directory | live `$HOME/.agents/skills`, or a separate `AGENTS_SKILLS_DIR` | live directory; ask only for a custom or isolated install | a separate path redirects installer writes only; hosts do not read it without their own setup ([README.md](README.md#target-config-directory)) |
| Context-improved bundle | enable or skip | skip | `jq`, `uvx`, `secrets/context7`, network access; `cymbal` optional CLI |
| `context7` MCP only | enable or skip | skip | `jq`, `secrets/context7`, network access |
| chrome-devtools MCP | enable or skip | skip | `jq`, `npx`, network for first `npx` download |
| Keenable MCP | enable or skip | skip | `jq`, `secrets/keenable`, network access |
| Railway MCP | enable or skip | skip | `jq`, Railway CLI 5.44.0 or later on `PATH`, `railway login` |
| Atlassian MCP | enable or skip | skip | `jq`, Atlassian Cloud account, browser for `opencode mcp auth atlassian` |
| Destructive Command Guard (optional) | set up `dcg` or skip | skip unless the operator asks; not part of the profile install | `dcg` v0.16.0 or later installed from upstream; `dcg install --opencode` writes the plugin under `${XDG_CONFIG_HOME:-$HOME/.config}/opencode`, one global guard per `HOME` and `XDG_CONFIG_HOME`; take the inventory in [README.md](README.md#optional-destructive-command-guard) before any step that can write one |
| VS Code companion extension | install or skip | skip unless operator uses VS Code | VS Code and usually `code` CLI; `v7.0.0` Agent Hive fork release `.vsix` |
| Cursor prompt-level assets | skip, inspect only, or install into the selected Cursor config target | skip unless operator asks for Cursor | `python3`; manual paste into Cursor Customize -> Rules -> User Rules |

## Commands The Agent Will Usually Need

Base install:

```bash
./scripts/install-profile.sh --apply
```

Base install with the personal profile:

```bash
OPENCODE_AGENTS_PROFILE=personal-default ./scripts/install-profile.sh --apply
```

Base install with the shared context-improved profile, after `secrets/context7` exists:

```bash
OPENCODE_AGENTS_PROFILE=shared-context-improved ./scripts/install-profile.sh --apply
```

Base install with the personal context-improved profile, after `secrets/context7` exists:

```bash
OPENCODE_AGENTS_PROFILE=personal-context-improved ./scripts/install-profile.sh --apply
```

Base install into a custom config directory, with shared skills kept out of the live `$HOME/.agents/skills` (omit `AGENTS_SKILLS_DIR` only when the operator chose the live directory):

```bash
OPENCODE_CONFIG_DIR=/path/to/opencode-config AGENTS_SKILLS_DIR=/path/to/agents-skills ./scripts/install-profile.sh --apply
```

Enable the context-improved bundle:

```bash
./scripts/enable-optional.sh context-improved
```

Use that command when the install already used `shared` or `personal-default` and you want to add the richer bundle afterward.

Enable `context7` only:

```bash
./scripts/enable-optional.sh mcp-context7-enabled
```

Enable chrome-devtools browser MCP:

```bash
./scripts/enable-optional.sh chrome-devtools
```

Enable the Keenable web search MCP, after `secrets/keenable` exists:

```bash
./scripts/enable-optional.sh keenable
```

Enable the Railway MCP, after `railway login`, or the Atlassian MCP and its OAuth sign-in:

```bash
./scripts/enable-optional.sh railway
./scripts/enable-optional.sh atlassian
opencode mcp auth atlassian
```

Install the VS Code companion extension:

```bash
curl -L -o vscode-arkive.vsix https://github.com/imarshallwidjaja/agent-hive/releases/download/v7.0.0/vscode-arkive.vsix
code --install-extension ./vscode-arkive.vsix
```

Validate and inspect Cursor assets:

```bash
./scripts/cursor-assets.sh validate
cursor_temp="$(mktemp -d)"
agents_temp="$(mktemp -d)"
CURSOR_CONFIG_DIR="$cursor_temp" AGENTS_SKILLS_DIR="$agents_temp" ./scripts/cursor-assets.sh install --dry-run
./scripts/cursor-assets.sh print-rules
```

Install Cursor assets:

```bash
./scripts/cursor-assets.sh validate
./scripts/cursor-assets.sh install
./scripts/cursor-assets.sh print-rules
```

Install Cursor assets into Windows and WSL global config roots from WSL:

```bash
./scripts/cursor-assets.sh validate
CURSOR_CONFIG_DIRS="$HOME/.cursor;/mnt/c/Users/<WindowsUser>/.cursor" ./scripts/cursor-assets.sh install --dry-run
CURSOR_CONFIG_DIRS="$HOME/.cursor;/mnt/c/Users/<WindowsUser>/.cursor" ./scripts/cursor-assets.sh install
./scripts/cursor-assets.sh print-rules
```

## What Not To Do

- Do not ask the operator to choose model IDs from this repo. Those defaults are already encoded.
- Do not add `opencode-go/*`, `xai/*`, or other non-OpenAI providers to the portable Hive config.
- Do not change the installed plugin pins to `@latest` or to a local build path; a version change belongs in this repository.
- Do not add a `permission` block to `opencode.json`; the profile keeps Opencode's default permission policy.
- Do not default to direct `apm install -g` for first-time setup.
- Do not treat AGENTS merge as a blind append.
- Do not silently overwrite the user's existing `AGENTS.md` during merge.
- Do not silently clean up conflicts by deleting or rewriting instructions.
- Do not enable optional snippets without first checking their prerequisites.
- Do not ask for, echo, log, or commit MCP API keys; the operator writes them to `secrets/<name>` in the config directory.
- Do not enable the context-improved bundle without also checking whether the chosen `AGENTS.md` profile matches that capability set.
- Do not assume `personal-default` is appropriate for every operator.
- Do not describe `cymbal` as a bundled MCP or JSON config entry. It is a separate CLI dependency.
- Do not treat Cursor setup as Opencode setup; it does not install `opencode.json`, `agent_hive.json`, Opencode `AGENTS.md`, or `oc-arkive`.
- Do not claim Cursor v1 has Agent Hive runtime/tool parity.
- Do not document undocumented Cursor settings-file writes; use Cursor Customize -> Rules -> User Rules for the printed Rules text.
- Do not overwhelm the operator with all questions at once.
