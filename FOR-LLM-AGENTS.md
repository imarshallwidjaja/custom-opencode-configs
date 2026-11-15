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
8. Whether to install the optional Agent Hive / `oc-arkive` VS Code companion from the `v5.2.0` release `.vsix`.
9. Whether to install the separate Cursor prompt-level assets:
   - skip Cursor setup
   - validate and inspect the Cursor assets only
   - install the Cursor assets into `${CURSOR_CONFIG_DIR:-$HOME/.cursor}` or semicolon-separated `CURSOR_CONFIG_DIRS` targets and paste Rules manually

Some setup facts are not user choices:

- The four AGENTS profiles carry the shared current operating policy, including scoped workflow corrections, bounded verification and failure evidence, prerequisite-scoped delegation, runtime provenance, published Git ancestry, and evidence-based self-improvement. Personal and context-tool additions remain in their respective variants. Machine-specific AWS setup, home paths, and service names are excluded.
- All four profiles require `impeccable` for matching UI work and `animate` for motion, transitions, or storyboards. This repository does not install those skills automatically. Report missing capabilities and ask before installing them; do not add them as mandatory base-setup prerequisites. Image work loads the selected tool's companion skill when available, including the plugin-shipped `oc-multi-imagegen` skill. Installing MarkItDown dependencies also requires authorization.

- Running `./scripts/install-profile.sh` with no arguments previews without changes or hooks. Use `--apply` for the full install, or `--help` for usage.
- Every model in `agent_hive.json`, including the task-trace summarizer, is exactly `openai/gpt-6.1-sol` or `openai/gpt-6.1-terra`, with no `-fast` or `-ultrafast` variant and no other provider. The base Opencode config sets `small_model` to Sol, runs `agent.compaction` and `agent.magic-compact-summarizer` on Sol with `variant: low`, disables the built-in `explore` agent and the `amazon-bedrock` provider, sets the OpenAI `headerTimeout` to 60000 and `chunkTimeout` to 1800000, and sets `snapshot: false` (no UI rollback of agent edits) and `autoupdate: false` (Opencode updates are manual). Top-level compaction `auto` and `prune` stay disabled. It sets no `permission` block, so Opencode's default permission policy applies.
- The base `opencode.json` pins three plugins: `oc-arkive@5.2.0`, `oc-multi-imagegen@1.0.0`, and `arkive-compact@1.3.0`. The installer merges `profiles/base/tui.json` into the target `tui.json` instead of replacing it: it manages only the `arkive-compact` TUI entry, replaces an older `arkive-compact` entry or the local Magic Compact checkout entry (a file URL, absolute, Windows, or `./`-relative path ending in `magic-compact/packages/opencode-plugin/src/tui.ts`) in place, keeps `[name, options]` options, and preserves other keys and plugins, including other local paths. For a `tui.json` that nests settings under a `tui` object, it edits the plugin array Opencode reads: the top-level `plugin` when present, otherwise `tui.plugin`; a shadowed nested array stays untouched. It refuses before writing anything when `tui.json` is a symlink, not a regular file, unreadable, not a strict JSON object (`NaN` and `Infinity` included), has an invalid `plugin` value, holds `arkive-compact` entries with different options, or sits next to a `tui.jsonc`. The installer needs `python3` for that merge.
- The installer copies `plugins/shell-agents.js`, which extends Opencode's nested `AGENTS.md` discovery from the `read` tool to `bash` commands and deduplicates reminders still visible in active history. It has no prerequisites. It relies on experimental Opencode hooks; `bun test tests/shell-agents.test.js` from the repository root checks it against stand-in hosts. The same file exports an OpenCode 2 `setup` that appends those files to `shell` output only, delivered with the next model step; native OpenCode 2 `read` keeps its own handling. The plugin was tested in containers on OpenCode 1.18.30 and 2.0.26 with a scripted provider, not a real model. The rest of this profile still targets OpenCode 1, and the OpenCode 2 path should be checked again on any other OpenCode 2 release. OpenCode 1 loads plugins only at startup, so restart every Opencode process that uses the config directory, including a long-lived `opencode serve`, after install or update. OpenCode 2.0.26 reloads an updated `shell-agents.js` from the watched config directory; a change it does not watch, such as an updated plugin dependency, may still need a restart.
- The installer copies `plugins/dcg-guard.js`. Opencode auto-loads it. Before each `bash` call it sends the command text to `dcg` (from nonempty `DCG_BIN`, otherwise `PATH`, with no fallback from an invalid override) as a JSON hook request with `dcg_explicit_verdict: true`; the protocol was checked against `dcg` v0.15.2. A `deny` or `ask` verdict blocks the call with `dcg`'s full reason, whatever the exit status, signal, or spawn error. Only `{"dcg_verdict":"allow"}` from a clean exit lets it run. A missing or non-executable `dcg` (spawn error `ENOENT` or `EACCES`) lets the call run with a warning on stderr. Any other result (no valid verdict, a non-zero exit, a signal, any other spawn error, or a run past 10 seconds) blocks the call unless `DCG_BRIDGE_CRASH_DECISION=allow` is set, which never overrides `deny` or `ask`. An older `dcg` that ignores `dcg_explicit_verdict` gives no valid verdict for allowed commands, so it can block every `bash` call. `DCG_BYPASS` (`1`, `true`, `yes`, `y`, or `on`, case-insensitive) skips the check. `dcg install --opencode` and `dcg update` may overwrite the installed adapter; reinstall the profile after either. `bun test tests/dcg-guard.test.js` checks the hook with stand-in analyzers and simulated spawn errors. Installed-DCG tests require v0.15.2 or later and an absent POSIX `/etc/dcg/config.toml`, because DCG merges that file even with `DCG_CONFIG` set. If the file exists or its absence cannot be established, the tests are skipped with a reason. Each native probe rechecks absence, then runs with a controlled environment and temporary config/state paths; this is not filesystem isolation, and the system config must remain absent during execution. Sentinel control probes use only their own temporary paths. Install `dcg` from [destructive_command_guard](https://github.com/dicklesworthstone/destructive_command_guard) with `curl -fsSL "https://raw.githubusercontent.com/Dicklesworthstone/destructive_command_guard/main/install.sh?$(date +%s)" | bash -s -- --easy-mode`.
- Hive routing follows the 29-seat map in [README.md](README.md#agent-hive-config). Terra (`openai/gpt-6.1-terra`) runs `plan-reviewer`, `ui-reviewer`, and `adversarial-plan-reviewer` at `high`; `forager-backup`, `forager-documents`, `forager-browser`, `documentation-reviewer`, `adversarial-documentation-reviewer`, and `adversarial-approach-advisor` at `xhigh`; and `code-reviewer`, `simplicity-reviewer`, `vulnerability-reviewer`, `complexity-reviewer`, `adversarial-code-reviewer`, and `adversarial-simplicity-reviewer` at `max`. Sol (`openai/gpt-6.1-sol`) runs every other role and the task-trace summarizer, each with an explicit effort. Each effort is a native catalog value for its model: Sol accepts `low`, `medium`, `high`, `xhigh`, and `max`; Terra also accepts `none`. Do not change a model or effort without updating the seat map and `tests/test-install-contracts.sh`.
- `scout-researcher` is the search agent; fan independent questions out in parallel. `plan-reviewer` and `code-reviewer` own their full first-pass scope. `forager-worker` is the default for every named implementation, fix, refactor, integration, review remediation, and recovery of interrupted work, including state, concurrency, and coupled-invariant changes. `forager-investigator` owns standalone diagnosis, experiments, judgment-based stocktakes, and verify-only work. `forager-smart` takes implementation work only, after a same-change substantive dead end or when the handoff names a specific reasoning obstacle; state, concurrency, review remediation, or recovery alone do not qualify. `complexity-reviewer` runs only on an explicit operator request for a bounded complexity review, alongside `simplicity-reviewer`. `forager-backup` covers a confirmed Sol-model availability failure while Terra is available; it shares the OpenAI account with every other role, so it cannot recover from a Terra outage or an account-wide OpenAI outage, sign-in failure, or quota limit. Adversarial passes supplement ordinary review on risk: public contracts, persistence, authorization, concurrency, state transitions, destructive behavior, or other failure-sensitive logic for code, and added abstractions, configuration, flags, adapters, validation layers, fallback paths, or branching for simplicity. The `minimal-change` council group uses `adversarial-simplicity-reviewer`. Portable profiles exclude personal `ivan-writing` and `impeccable` auto-loads and all non-OpenAI providers.
- `oc-multi-imagegen` uses the Opencode ChatGPT sign-in through its default Codex backend and needs no separate image key. It ships its own `oc-multi-imagegen` skill; this repository does not vendor a copy. No credentials are stored in this repository.
- `arkive-compact` commands need Opencode running with a listener: `opencode --port 0`, or `opencode serve` plus `opencode attach`. `/magic-trim --heuristic` and `/magic-compact --heuristic` work without any extra key. Task-aware retention, the default without `--heuristic`, needs `TYPESAFE_API_KEY` (TypeSafe Jev, the default backend) or `MAGIC_COMPACT_OPENAI_DECISIONS_API_KEY` with `MAGIC_COMPACT_RETENTION_BACKEND=openai-decisions` in the Opencode server environment. The OpenAI Decisions key is a separate plain OpenAI API key, not the ChatGPT sign-in. Do not ask for, store, or print either key.
- `forager-worker`'s and `forager-investigator`'s configured `autoLoadSkills` in this profile are canonical `verification` only. This profile does not add a verification auto-load to `hive-builder`. Agent Hive may prepend built-in defaults before these configured additions, so this file does not describe the runtime-effective skill list. Planner, swarm, and builder include `background-delegation`. Only `forager-documents`, `documentation-reviewer`, and `adversarial-documentation-reviewer` auto-load `unslop` together with `writing-for-humans`; `humanizer` and `stop-slop` load conditionally through `unslop`. `adversarial-documentation-reviewer` also retains `adversarial-review`. Other seats load `unslop` on demand. `forager-ui`, `ui-reviewer`, and `ui-design-advisor` auto-load `modern-web-guidance` and `web-design-guidelines` with `stop-design-slop`. The published `oc-arkive@5.2.0` package does not bundle `modern-web-guidance`; with that package Hive logs an auto-load warning for those three agents, and they load `web-design-guidelines` from the shared agents skills directory plus `stop-design-slop`. Agent Hive checkouts and releases from `e3ac0056ffd231cbbd2e3bef8b4434dd4ac1bf54` onward load `modern-web-guidance` as well. Keep both until the `oc-arkive` pin in `opencode.json` moves past 5.2.0, then drop `web-design-guidelines` from those roles. `hive-helper` is hardcoded to no auto-loaded skills; hidden summarizers are not normal seats. Custom agents use only supported `baseAgent` values from the current Hive contract.
- All four Opencode AGENTS profiles reference `unslop` for human-facing prose and prose handoffs, conditional depth-skill routing, and the task's required output format. Permitted prose handoffs require each child to load the named skills itself. `writing-for-humans` owns drafting, the finish pass, and durable naming. OpenCode loads Hive's bundled skills. The OpenCode installer preserves and reports all 31 current bundled names in the agents skills directory and OpenCode config `skills/` directory, then exits 1 after the install finishes. Retired `writing-policy` is preserved and reported as unversioned. Cursor installs its selected copies only into the Cursor config `skills/` directory and leaves an agents-dir copy in place with a conflict line. A leftover in `~/.claude/skills` still shadows Hive and is not reported by either installer. See `CURSOR.md` for the pinned imports and local adapters.
- Opencode downloads the pinned plugins on first run.
- Updating this repository's profile files does not prove Opencode loaded the pinned versions. After a profile update, restart Opencode. If the Agent Hive commands or plugin manifest still match an older release, remove the cached `oc-arkive` package according to the local Opencode cache layout before starting Opencode again.
- This profile targets OpenCode v1 >= 1.18.30 only and pins `oc-arkive@5.2.0`. Ownership and skill inventory were checked against `oc-arkive` 5.2.0. The `modern-web-guidance` and `test-quality` skills come from the later Agent Hive commit `e3ac0056ffd231cbbd2e3bef8b4434dd4ac1bf54`; the published 5.2.0 package does not contain them. Check `opencode --version` before updating. Hive no longer configures research MCPs or bundles an `ast-grep` skill; operator-configured research MCPs work independently of skill availability. Hive rejects `agent_hive.json` files containing `disableMcps`, `sandbox`, `dockerImage`, or `persistentContainers`. A rejected file falls back to defaults, losing agents, customAgents, council, and model routing; repository and worktree tools can also fail with an invalid-config error. Replace or update that file before restarting. The base config omits all four fields; the optional context-improved bundle adds local `ast_grep` and enabled `context7` to `opencode.json` only.
- Agent Hive reads `$HOME/.config/opencode/agent_hive.json` whatever `OPENCODE_CONFIG_DIR` says, and writes a default there when it is missing. With a custom config directory, the installed Hive copy is not read and the installer warns. Obtain approval to replace the shared default-location file, review and back up an existing regular file, and resolve any symlink or non-regular destination manually before copying from the installed custom directory as shown in [README.md](README.md#target-config-directory).
- `context7` is present in the base config but disabled by default and has no API-key header. The `context-improved` and `mcp-context7-enabled` snippets enable it and add a `{file:secrets/context7}` header; the `keenable` snippet uses `{file:secrets/keenable}`. Opencode resolves those paths relative to the config directory and refuses to start when a referenced file is missing, so `scripts/enable-optional.sh` and the context-improved install check that the file exists and contains a non-whitespace character. The installers never create or back up `secrets/`; the operator writes keys with `./scripts/write-secret.sh <name>`. Older installs could pass the Context7 key through `CONTEXT7_API_KEY`; this profile no longer reads that variable.
- Keenable also answers without a key on a shared public tier limited per IP address. This profile requires a Keenable key on purpose so agent traffic runs on the operator's own account limits; do not remove the header to skip the key.
- `cymbal` is a separate optional CLI tool. When it is available on `PATH`, both the base installer and the context-improved bundle attempt to install its supported OpenCode hook into the selected `OPENCODE_CONFIG_DIR` with `cymbal hook install opencode --scope user`; a hook failure warns without failing the install. Do not copy `cymbal-opencode.js` by hand unless the CLI is unavailable.
- The Railway CLI, with auth, installs and maintains its own `use-railway` agent skill via `railway setup agent` / `railway skills`; this repository does not package or install it.
- The optional `railway` bundle runs `railway mcp`, which reuses the Railway CLI login; it needs the Railway CLI on `PATH` (5.44.0 or later) and `railway login`. The optional `atlassian` bundle adds the remote Atlassian Rovo MCP at `https://mcp.atlassian.com/v2/mcp`; after enabling it, the operator runs `opencode mcp auth atlassian` and signs in through a browser. Neither bundle stores credentials.
- The packaged `drawio-skill` needs `uv` and the draw.io desktop CLI; Graphviz (`dot`) is optional for auto-layout. Without those tools it is unused.
- The packaged `frontend-slides` skill needs `uv` for PPTX conversion and Node.js for PDF export or Vercel deploy. Without those tools the authoring guidance still applies.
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

1. Identify the target config directory. Recommend `~/.config/opencode` unless the existing install clearly uses a custom `OPENCODE_CONFIG_DIR`. If uncertain, ask:

```text
I recommend updating the normal Opencode config at ~/.config/opencode. Is this the config you want updated, or do you use a custom OPENCODE_CONFIG_DIR?
```

2. Inspect the existing target before writing. Check whether `opencode.json`, `agent_hive.json`, `AGENTS.md`, `skills/`, `agents/`, or `commands/` exist. Read the existing `AGENTS.md` when present and note any local operator-specific instructions. If `commands/` contains the old Hive prompt command files, explain that this repo now removes those managed files because `oc-arkive` owns the command surface. Run `opencode --version`; if older than 1.18.30, upgrade with `curl -fsSL https://opencode.ai/install | bash` and rerun the version check before any plugin or profile update or host restart.
3. Update the repository clone with `git pull`. If the repository is not cloned, clone it first. If there are local changes in the repository clone, stop and ask before pulling or changing branches.
4. Choose the AGENTS profile. Recommend preserving the currently intended profile when it is evident from prior install notes or operator preference; otherwise recommend `shared` as the safest portable default. If uncertain, ask one question and include the recommendation.
5. Decide how to handle the existing `AGENTS.md`:
   - If the operator wants the current canonical profile and approves replacement, run the installer normally. It will back up the old `AGENTS.md` before replacing it.
   - If the existing `AGENTS.md` has local instructions or the operator is unsure, recommend preservation. Run the installer with `OPENCODE_AGENTS_MODE=skip`, then merge the selected profile guidance into the user's file manually after comparing both documents.
6. Run the installer with the selected `OPENCODE_CONFIG_DIR` and `OPENCODE_AGENTS_PROFILE` values.
7. The installer replaces `opencode.json`, which drops every optional bundle merged into it earlier; only the `*-context-improved` profiles reapply `context-improved` automatically. Record which bundles the old `opencode.json` had before step 6, then reapply the ones the operator still wants when prerequisites pass. If the old setup exported `CONTEXT7_API_KEY`, have the operator run `printf '%s\n' "$CONTEXT7_API_KEY" | OPENCODE_CONFIG_DIR="${OPENCODE_CONFIG_DIR:-$HOME/.config/opencode}" ./scripts/write-secret.sh context7` before step 6 or before reapplying a Context7 bundle. Remove the export from startup files and run `unset CONTEXT7_API_KEY` in the current shell. Do not assume an older local optional setup still belongs in the updated config.
8. Restart every Opencode process that uses the config directory, including a long-lived `opencode serve`, so config and plugin resolution are reloaded. If Opencode still exposes an older Agent Hive command surface, remove or refresh the cached `oc-arkive` plugin entry according to the local Opencode cache layout, then start Opencode again.
9. Verify the result: validate `opencode.json`, `tui.json`, and `agent_hive.json` as JSON, run `opencode` or the smallest available Opencode startup check, confirm the `oc-arkive` plugin manifest or Agent Hive commands match 5.2.0, and report the backup directory printed by the installer.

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
- Make it clear that `cymbal` is an optional CLI dependency. If present, the context-improved install attempts to wire its OpenCode hook automatically; hook failure does not make the bundle fail.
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

If they choose a custom location, use `OPENCODE_CONFIG_DIR=/path/to/dir` for both install scripts.

### 2. Check the required base prerequisites

Verify or install the local tools:

- `git`
- `curl`
- OpenCode v1 >= 1.18.30. This profile targets OpenCode v1 only. Ownership and skill inventory were checked against `oc-arkive` 5.2.0, the version the profile pins.
- `python3` for the installer's `tui.json` merge and snippet validation

Also verify that the operator has OpenAI access available before running `opencode auth login -p openai`.

Run `opencode --version`. If Opencode is missing or older than 1.18.30, use the standard install/upgrade command, then rerun the version check before installing the plugin or profile:

```bash
curl -fsSL https://opencode.ai/install | bash
```

If the operator wants the richer local navigation workflow and `cymbal` is missing, install it with:

```bash
brew install 1broseidon/tap/cymbal
```

Only do that when Homebrew is available. If `brew` is missing, explain that `cymbal` stays optional and continue with the base install unless the operator asks you to stop and install Homebrew first.

If `dcg` is missing, offer to install Destructive Command Guard so the bundled `dcg-guard` plugin can intercept destructive shell commands:

```bash
curl -fsSL "https://raw.githubusercontent.com/Dicklesworthstone/destructive_command_guard/main/install.sh?$(date +%s)" | bash -s -- --easy-mode
```

Do not treat a missing `dcg` binary as an install blocker. The plugin is copied either way. A nonempty `DCG_BIN` takes precedence over `PATH`, even when invalid; it never falls back to another `dcg` on `PATH`. Unset `DCG_BIN` to use `PATH`, or point it to an executable. If the selected binary cannot start in the Opencode process environment, the plugin lets `bash` commands run unchecked and prints a warning for each one. Tell the operator that the plugin needs `dcg` v0.15.2 or later; an older release can make it block every `bash` call.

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
- `personal-default`: the shared rules plus `ivan-writing` for prose authored, published, submitted, or sent as Ivan, Ivan's personal or job-application material, and an explicitly selected Ivan register or voice. Addressing Ivan alone does not select it. Register does not imply personal voice. Internal reports stay neutral unless requested. PR and review drafts require explicit operator selection of personal voice under `pr-writing`.
- `shared-context-improved`: the shared profile plus strong routing rules for `ast-grep`, `context7`, and optional `cymbal`
- `personal-context-improved`: the personal-default profile plus the same context-improved routing rules

Recommendation:

- Recommend `shared` unless the operator explicitly wants the author's style.
- Recommend `shared-context-improved` only when the operator wants that richer workflow and is willing to satisfy the extra dependencies.

### 5. Install the base profile

`profiles/base/agent_hive.json` is the sole Hive config source. It uses `openai/gpt-6.1-sol` and `openai/gpt-6.1-terra`. Confirm OpenAI ChatGPT OAuth is available before install.

Explain this before running the installer: it replaces the target directory's `opencode.json`, `agent_hive.json`, and `AGENTS.md` with this repo's versions, merges only the pinned `arkive-compact` entry into `tui.json`, and writes the twelve managed prompt snippets into `snippet/` while keeping other snippet files, including `snippet/config.jsonc`. Before writing anything it refuses a snippet source outside the README's frontmatter subset, a target `snippet/` that is not a readable, writable, searchable real directory, a sticky `snippet/` owned by another user whose managed files the installing user cannot replace, and an entry under it that the whole-directory backup cannot read. Those snippets are files for a compatible client or plugin that reads `<config>/snippet/*.md`. Native expansion by OpenCode was not validated, and this profile installs no expander. In `skills/`, it replaces the OpenCode-local skill (`writing-skills`). A leftover shared canonical skill is preserved and reported there. All 31 current Hive-bundled names and retired names (including the legacy aliases `code-reviewer`, `docker-mastery`, `verification-before-completion`, and `verification-reviewer`, plus `writing-policy`, `ast-grep`, `using-git-worktrees`, `finishing-a-development-branch`, `consolidate-test-suites`, `root-cause-finder`, and `context-mode`) are preserved and reported in both the OpenCode and agents skill roots. Current Hive names are conflicts with Hive materialization; retired names and legacy aliases are unversioned. Each produces one `decision needed` line on stderr. Unrelated user-managed skills stay in place and are not reported.

In `${AGENTS_SKILLS_DIR}`, the installer replaces the fifteen shared canonical skills for both hosts and adds personal skills when selected. Shared-profile installs leave an unowned `skills/ivan-writing` in place and do not report it; personal profiles copy `ivan-writing` into the agents dir and leave a leftover OpenCode `skills/ivan-writing` in place as a conflict. After plugins, commands, the optional bundle, and warnings, the installer exits 1 when any decision line was printed. A clean install exits 0. It installs optional standalone `agents/` or prompt-backed `commands/` only when this repo packages them; removes the old managed Hive command prompt files from `commands/`; and writes timestamped backups under `<target>/.backup/` first when those paths already exist, including a whole-`skills/` backup before that directory is mutated. For the `shared-context-improved` and `personal-context-improved` profiles, it also preflights `jq`, `uvx`, and a non-blank `secrets/context7` file in the target config directory, then auto-applies the `context-improved` OpenCode snippet. This is the clean install path; when you are merging into an existing `AGENTS.md`, use the manual merge workflow below so the user's file stays the base.

Keep all sixteen `.apm/skills/` trees, including third-party snapshots; their external upstreams are not plugins managed by this profile. Local-only third-party skills remain under their own installer or operator's control. The `oc-multi-imagegen` plugin ships its own skill. `ui-mockups` owns screen sets, viewport scale, layout references, storyboard composition, and measured deliverables; `oc-multi-imagegen` owns image-tool operations. See the root README's skill ownership guidance before changing packaging.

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

Before either context-improved command, have the operator run `./scripts/write-secret.sh context7` from the repository root; it prompts without echo and writes a mode-600 `secrets/context7` in the target config directory (see [README.md](README.md#mcp-api-keys)). Never ask them to paste the key into chat, and never print it. If a custom config directory was chosen, include `OPENCODE_CONFIG_DIR=/path/to/dir` as well.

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

- `cymbal` is an optional CLI tool; when present, the installer attempts its supported OpenCode hook without making hook success a bundle requirement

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

Enable `railway` only when `railway` is on `PATH` and `railway whoami` succeeds. Enable `atlassian` only when the operator has an Atlassian Cloud account; after enabling it, run `opencode mcp auth atlassian` so the operator can complete the OAuth sign-in:

```bash
./scripts/enable-optional.sh railway
./scripts/enable-optional.sh atlassian
opencode mcp auth atlassian
```

Do not apply a snippet before the base profile exists in the target directory.

### 9. Offer the optional VS Code extension

Ask:

```text
Do you use VS Code on this machine, and if so, do you want the optional Agent Hive / oc-arkive extension installed there too?
```

If yes and the `code` CLI is available, install the `.vsix` from the `v5.2.0` Agent Hive fork release, which matches the pinned `oc-arkive@5.2.0` plugin; an extension from another release can use a different `.hive` lock protocol:

```bash
curl -L -o vscode-arkive.vsix https://github.com/imarshallwidjaja/agent-hive/releases/download/v5.2.0/vscode-arkive.vsix
code --install-extension ./vscode-arkive.vsix
```

If the `code` CLI is not available, give the operator the `v5.2.0` release page and tell them to install the `vscode-arkive.vsix` asset manually:

```text
https://github.com/imarshallwidjaja/agent-hive/releases/tag/v5.2.0
```

### 10. Offer the separate Cursor prompt-level assets

Ask:

```text
Do you also want the separate Cursor prompt-level assets installed for Cursor, or should we leave Cursor unchanged?
```

Before running commands, verify that you are in the repository root, `python3` is available, and `scripts/cursor-assets.sh` exists. Use the default target `${HOME}/.cursor` unless the operator gives `CURSOR_CONFIG_DIR` for one target or `CURSOR_CONFIG_DIRS` for multiple targets. If the operator uses Windows Cursor with WSL projects, recommend dual install to both `$HOME/.cursor` and the Windows config path visible from WSL.

Shared canonical skills install to `${AGENTS_SKILLS_DIR:-$HOME/.agents/skills}`. Override that destination with `AGENTS_SKILLS_DIR`. Tests and other installer runs that keep the real `$HOME` must set this to a temp directory so they do not mutate `~/.agents/skills`. `CURSOR_INSTALL_IVAN_WRITING` accepts only unset/empty (opt-out, no personal skill) or exact `1` (opt-in). Any other value (0, false, 2, etc.) fails before mutation. When opt-in installs `ivan-writing`, a marker file `ivan-writing/.cursor-managed` is written inside the agents-dir skill directory. On later opt-out, a copy that still has that marker is left in place and reported as unversioned; a copy with no marker is left untouched and is not reported. The fifteen shared canonical skills, including `connecting-atlassian-tools`, `managing-work-in-jira`, and `working-with-atlassian`, install once into that agents dir for both Cursor and OpenCode and are not copied into Cursor `skills/` or the OpenCode config `skills/` directory. A Hive-bundled skill (`humanizer`, `modern-web-guidance`, `stop-design-slop`, `stop-slop`, `unslop`, `writing-for-agents`, `writing-for-humans`) found in the agents dir during a Cursor install, including a dangling symlink, is left in place and reported as a conflict with the Cursor config `skills/<name>` path where this repo installs that skill. Those seven skills are installed only into each Cursor target `skills/` directory; `stop-design-slop` is Cursor-only because `oc-arkive` supplies it to OpenCode. Dry-run prints the same `decision needed` lines, changes nothing, and exits 1 when any finding exists. A clean dry-run exits 0. Findings across `CURSOR_CONFIG_DIRS` are collected and the installer exits once at the end. Cursor and OpenCode also scan `~/.claude/skills`, so shared skills must not be left there either. A leftover copy of any of those skills in `~/.claude/skills` still shadows Hive and is not reported.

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

Then paste the complete printed Rules text into Cursor Customize -> Rules -> User Rules, or tell the operator exactly where to paste it if they prefer to do that part themselves. The output combines the default Agent rules, the capability contract, and the provenance-pinned oc-arkive Engineering Judgment snapshot. If the Rules, the contract, or the recorded vendor hash changes, rerun `print-rules` and repaste the complete output. Every Cursor agent uses `model: inherit`; Cursor publishes no IDs for the Sol 6.1 or Terra 6.1 models, so tell the operator to select the unsuffixed model and effort in Cursor's picker (see `CURSOR.md`) rather than writing OpenCode model IDs into agent files.

The vendored Engineering Judgment and imported skills are provenance-pinned to Agent Hive commit `e3ac0056ffd231cbbd2e3bef8b4434dd4ac1bf54`, an untagged commit after `v5.2.0` whose package metadata still reads 5.2.0. This does not attest the build loaded by a live process. OpenCode receives Engineering Judgment from the installed plugin; do not copy the vendored body into OpenCode AGENTS profiles, `profiles/base/agent_hive.json`, OpenCode agent definitions, commands, or skills. Cursor continues to use that vendored snapshot because Cursor cannot load the plugin prompt directly, and each installed agent file carries it. Cursor-local adapters, agent definitions, commands, and Rules were last adapted by hand against Agent Hive `e3ac0056ffd231cbbd2e3bef8b4434dd4ac1bf54`, after a source comparison with `bce587395000ebdb4d381d2ad183b2673b374065` (`v5.2.0`); moving the import pin does not re-adapt them. Cursor User Rules apply to Agent Chat, not Inline Edit. Project `.cursor/rules/*.mdc` is a separate opt-in path and this helper must not install it automatically.

Hive-overlapping skill packaging is in README.md. Maintainer sync for the twenty-one Hive-imported Cursor skills, the source-to-Cursor mapping, and the exclusions are in CURSOR.md. OpenCode does not package Hive-overlapping skills and does not package `using-git-worktrees`, `finishing-a-development-branch`, `consolidate-test-suites`, or `root-cause-finder`. Hive/`oc-arkive` owns worktrees and merge. Cursor keeps the worktree and finish skills because it has no Hive runtime. Test placement follows Engineering Judgment / Quality Gates; Hive's `test-quality` skill, also imported for Cursor, covers assertion, coverage-claim, and duplicate-test review.

Verify the installed layout by checking for:

- eight files under `${CURSOR_CONFIG_DIR:-$HOME/.cursor}/agents/`: `approach-advisor.md`, `code-reviewer.md`, `forager.md`, `investigator.md`, `plan-reviewer.md`, `scout.md`, `simplicity-reviewer.md`, and `vulnerability-reviewer.md`
- seventeen files under `${CURSOR_CONFIG_DIR:-$HOME/.cursor}/commands/`: fourteen Cursor-specific commands (`compact-summary`, `council-directive`, `council`, `dash-review`, `grill`, `handoff`, `implement`, `implementation-brief`, `interview`, `investigate`, `merge-to-main`, `test-audit`, `vuln-review`, `walkthrough`) plus `interview-drill-down.md`, `planning-prompt.md`, and `reflect.md` sourced from the shared canonical prompts
- the twenty-seven managed Cursor skills under `${CURSOR_CONFIG_DIR:-$HOME/.cursor}/skills/`: `adversarial-review`, `agents-md-mastery`, `brainstorming`, `code-design-principles`, `complexity-audit`, `complexity-review`, `finishing-a-development-branch`, `grilling`, `how`, `humanizer`, `modern-web-guidance`, `orchestrating-ad-hoc-work`, `parallel-exploration`, `pr-writing`, `project-verification`, `stop-design-slop`, `stop-slop`, `subagent-delegation`, `systematic-debugging`, `test-driven-development`, `test-quality`, `unslop`, `using-git-worktrees`, `verification`, `why`, `writing-for-agents`, and `writing-for-humans`
- the fifteen shared canonical skills under `${AGENTS_SKILLS_DIR:-$HOME/.agents/skills}`, installed once for both Cursor and OpenCode and not copied into Cursor `skills/` or the OpenCode config `skills/` directory: `aero-design`, `connecting-atlassian-tools`, `cymbal`, `decomposing-work`, `drawio-skill`, `frontend-slides`, `hard-cut`, `managing-work-in-jira`, `react-best-practices`, `resume-tailoring`, `running-agile-delivery`, `ui-mockups`, `web-design-guidelines`, `working-with-atlassian`, and `writing-work-items`
- `ivan-writing` under the agents dir when installed via `CURSOR_INSTALL_IVAN_WRITING=1`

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
- `plugins/dcg-guard.js`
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
- verify the `plugin` array in the installed `opencode.json` file is exactly `["oc-arkive@5.2.0", "oc-multi-imagegen@1.0.0", "arkive-compact@1.3.0"]`; the effective config Opencode resolves also lists the plugins it auto-discovers in `plugins/`, such as `dcg-guard.js`, `shell-agents.js`, and the optional Cymbal hook, so do not expect the exact list there. Verify `tui.json` `plugin` contains `arkive-compact@1.3.0` once alongside any other TUI plugins the operator already had
- if `railway` was enabled, verify `mcp.railway.command` is `["railway", "mcp"]`; if `atlassian` was enabled, verify `mcp.atlassian.url` is `https://mcp.atlassian.com/v2/mcp` and `opencode mcp list` shows it signed in
- verify `plugins/dcg-guard.js` and `plugins/shell-agents.js` exist in the target config directory
- verify the twelve files under `profiles/base/snippet/` match their copies under `snippet/` in the target config directory byte for byte, for example with `cmp`, and that other files there were left alone
- verify every Hive model is exactly `openai/gpt-6.1-sol` or `openai/gpt-6.1-terra`, with no other provider; `small_model` is Sol, the base `opencode.json` `compaction` and `magic-compact-summarizer` agents use Sol with `variant` `low`, and `explore` is disabled. Confirm model IDs and configured variants with `opencode models openai --verbose --refresh` (without a cached catalog, Opencode 1.19.0 listed neither model), then separately verify inference access; listing alone is insufficient

If the operator wanted `cymbal`, verify that `cymbal` is available on `PATH` with a simple command such as:

```bash
which cymbal
```

If the operator wanted `dcg`, verify the binary the plugin will run, `DCG_BIN` when set and otherwise `dcg` on `PATH`, in the environment Opencode runs with:

```bash
"${DCG_BIN:-$(command -v dcg)}" --version
```

Its standard output must report version 0.15.2 or later. If the command fails, or prints an older or unreadable version, report that `dcg` is not ready: a missing `dcg` lets commands run unchecked, and an older one can block every `bash` call. Do not upgrade `dcg` without the operator's approval.

If `brew` was used to install it, prefer confirming the installed formula too:

```bash
brew list --versions cymbal
```

Then report back with:

- the install directory used
- the AGENTS profile selected
- whether the context-improved bundle was enabled
- whether `context7` was enabled
- whether `chrome-devtools` was enabled
- whether `keenable` was enabled
- whether `railway` or `atlassian` was enabled
- whether `cymbal` is installed as a CLI on this machine
- whether `DCG_BIN` or `PATH` provides `dcg`, and the version it reported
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
| Context-improved bundle | enable or skip | skip | `jq`, `uvx`, `secrets/context7`, network access; `cymbal` optional CLI |
| `context7` MCP only | enable or skip | skip | `jq`, `secrets/context7`, network access |
| chrome-devtools MCP | enable or skip | skip | `jq`, `npx`, network for first `npx` download |
| Keenable MCP | enable or skip | skip | `jq`, `secrets/keenable`, network access |
| Railway MCP | enable or skip | skip | `jq`, Railway CLI 5.44.0 or later on `PATH`, `railway login` |
| Atlassian MCP | enable or skip | skip | `jq`, Atlassian Cloud account, browser for `opencode mcp auth atlassian` |
| Destructive Command Guard CLI | install `dcg` or skip | recommend install; not required for profile copy | `dcg` v0.15.2 or later; network for the upstream installer; without `dcg` from `DCG_BIN` or `PATH`, the plugin lets commands run unchecked with a warning; an older `dcg` can make it block every `bash` call |
| VS Code companion extension | install or skip | skip unless operator uses VS Code | VS Code and usually `code` CLI; `v5.2.0` Agent Hive fork release `.vsix` |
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

Base install into a custom config directory:

```bash
OPENCODE_CONFIG_DIR=/path/to/opencode-config ./scripts/install-profile.sh --apply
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
curl -L -o vscode-arkive.vsix https://github.com/imarshallwidjaja/agent-hive/releases/download/v5.2.0/vscode-arkive.vsix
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
