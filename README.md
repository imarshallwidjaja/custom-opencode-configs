# custom-opencode-configs

Portable profile for the latest OpenCode 2.x release (minimum 2.5.1) and Agent Hive (`oc-arkive@8.0.0`).

This repo is for installing a ready-to-use Opencode profile. It keeps secrets, local proxy URLs, absolute home-directory paths, and machine-specific tools out of the base config.

## What gets installed

Running `./scripts/install-profile.sh` with no arguments previews the install without changes or hooks. A preview that finds a conflict, an unversioned skill or a `tui.json` without `cli.json` prints the same `decision needed` lines as an install and exits 1. A clean preview exits 0. Add `--apply` to install immediately, or `--help` for usage.

`./scripts/install-profile.sh --apply` installs these files into your Opencode config directory:

- `profiles/base/opencode.json` -> `opencode.json`: [two pinned plugins](#base-plugins), Astra for top-level sessions, Sol for titles and automatic summary compaction (`low`), and a disabled Context7 server. The profile disables file snapshots (no UI rollback), automatic OpenCode updates, Amazon Bedrock, and the built-in `explore` agent. Use Hive's `scout-researcher` for retrieval. OpenAI timeouts are 60 seconds for headers and 30 minutes between chunks.
- `profiles/base/agent_hive.json` -> `agent_hive.json`: Agent Hive role and model configuration
- Terminal preferences belong to your global `cli.json`. The installer leaves both terminal files untouched and reports `tui.json` only when `cli.json` is absent. In that case, OpenCode [imports supported settings](https://opencode.ai/docs/cli/config#legacy-tuijson) on first terminal startup. Check for V1 plugins such as `arkive-compact` before that import. If `cli.json` already exists, OpenCode ignores `tui.json`.
- `profiles/base/plugins/shell-agents.js` -> `plugins/shell-agents.js`: nested `AGENTS.md` discovery for OpenCode 2 `shell` tool calls, which Opencode loads automatically from the config directory's `plugins/` directory (see [Base plugins](#base-plugins))
- `profiles/base/snippet/*.md` -> `snippet/*.md`: 21 prompt snippets (`advisor-design`, `audit-fit`, `autonomous`, `braver`, `cleanup-git`, `deepen`, `design-lenses`, `handoff`, `higher-abstraction`, `merge-to-main`, `milestone-reviews`, `new-checkout`, `parallel`, `propose-first`, `rca`, `recover`, `review-loop`, `root-target`, `state-machine`, `test-scope`, and `untangle`), each a Markdown file with a `description` and an optional list of `aliases` in its frontmatter (see [Prompt snippets](#prompt-snippets))
- `AGENTS.md`: the selected operating profile for Opencode agents
- `skills/`: OpenCode-local skill (`writing-skills`). The installer replaces that name in place from `.apm/skills/`. It preserves and reports a leftover shared canonical name, any of the 34 current Hive-bundled names, and retired names including the legacy aliases `code-reviewer`, `docker-mastery`, `verification-before-completion`, and `verification-reviewer`, plus `writing-policy`, `ast-grep`, `using-git-worktrees`, `finishing-a-development-branch`, `consolidate-test-suites`, `root-cause-finder`, `context-mode`, `background-delegation`, and `complexity-audit`. Each is one `decision needed` line on stderr; the installer exits 1 after the rest of the install finishes. Other existing skill directories stay in place (for example `impeccable` from `npx impeccable install`) and are not reported.
- `${AGENTS_SKILLS_DIR:-$HOME/.agents/skills}`: sixteen shared canonical skills used by both OpenCode and Cursor (`aero-design`, `applied-design-theory`, `connecting-atlassian-tools`, `cymbal`, `decomposing-work`, `drawio-skill`, `frontend-slides`, `hard-cut`, `managing-work-in-jira`, `react-best-practices`, `resume-tailoring`, `running-agile-delivery`, `ui-mockups`, `web-design-guidelines`, `working-with-atlassian`, and `writing-work-items`), installed once into this directory and not copied into Cursor `skills/` or the OpenCode config `skills/` directory, plus personal skills from `profiles/personal/skills/` when the selected AGENTS profile is `personal-default` or `personal-context-improved`. The installer replaces those managed names here. It preserves and reports all 34 current Hive-bundled names and retired names here too. Current Hive names are conflicts with Hive materialization; retired names, including the four legacy aliases listed above, are unversioned. Other skills are left alone and are not reported. Override the destination with `AGENTS_SKILLS_DIR`. Tests and other installer runs that keep the real `$HOME` must set this to a temp directory so they do not mutate `~/.agents/skills`.
- `commands/`: non-Hive prompt-backed commands packaged under `.apm/prompts/` (`interview-drill-down`, `planning-prompt`, `reflect`)
- `agents/`: installed only when this repository packages standalone Opencode agents

If those target paths already exist, the installer writes a timestamped backup under `<target>/.backup/` before replacing managed files. In `skills/` it replaces the OpenCode-local skill. A shared canonical name, Hive-owned name, Hive-bundled skill, or retired OpenCode-local skill already in that directory is left in place. In `${AGENTS_SKILLS_DIR:-$HOME/.agents/skills}`, it installs the sixteen shared canonical skills once for both Cursor and OpenCode, including `connecting-atlassian-tools`, `managing-work-in-jira`, and `working-with-atlassian`. Those skills are not copied into Cursor `skills/` or the OpenCode config `skills/` directory. A Hive-bundled skill already in the agents skills directory, including a dangling symlink, is left in place and reported as a conflict with `Hive materialization`. Other skills there are left alone. Each conflict or unversioned skill is one stderr line, `decision needed: conflict: <existing-path> is outside the managed install path <managed-path>; left in place` or `decision needed: unversioned: <existing-path> is not packaged by this install; left in place`. The installer finishes plugins, commands, the optional bundle, and warnings, then exits 1 when any of those lines was printed. A clean install exits 0. Set `OPENCODE_AGENTS_MODE=skip` when you want to update the profile files but keep an existing `AGENTS.md` in place for a manual merge.

## Moving to OpenCode V2

The installer targets V2 only. **On OpenCode V1, keep your current profile and pin `oc-arkive@7.0.0`.** Before starting V2 on a machine that ran V1, follow [Migrating from OpenCode V1 to V2](docs/migrate-opencode-v2.md). It covers separate native homes, project handoff and optional history transfer. A separate config directory alone does not isolate the database.

## Requirements

Base setup requires:

- `git`
- `curl`
- The latest OpenCode 2.x release on `PATH`. The installer requires OpenCode 2.x >= 2.5.1. Upstream Agent Hive `v8.0.0` was qualified on 2.5.1. This repository's startup check ran on 2.6.3, and the maintainer uses 2.6.3 daily. Ownership and skill inventory were checked against the Agent Hive `v8.0.0` source tag (commit `50017e7853fff950e57fe16aa874055b010b54f6`). See [Base plugins](#base-plugins) for the separate startup check.
- `python3` (standard library only) for snippet validation
- OpenAI access to `openai/gpt-6.3-astra` and `openai/gpt-6.2-sol`. Only the backup Forager needs `openai/gpt-6.1-terra`.
- For image tools, an OpenAI connection using **Codex browser (legacy)** or **Codex device code (legacy)**. The default image backend does not accept the newer **Sign in with ChatGPT** token or an API key ([backend guide](https://github.com/imarshallwidjaja/oc-multi-imagegen/blob/v3.0.0/docs/backends.md#codex)).
- Railway CLI with auth installs and maintains its own `use-railway` agent skill via `railway setup agent` / `railway skills`; this repository does not package or install it
- `uv` plus the draw.io desktop CLI when you want the packaged `drawio-skill` to generate or export diagrams; Graphviz (`dot`) is optional for auto-layout
- Node.js when you want `frontend-slides` PDF export or Vercel deploy helpers; `uv` when converting PPTX
- a separately available skill or tool that creates DOCX or PDF files when you want `resume-tailoring` to produce those formats; this repository does not package one, and without it the skill delivers Markdown and reports the missing format
- `ui-mockups` needs an exposed image generation or editing tool that accepts reference images; it names no specific tool and reports a missing one before generating. Its layout references use Pillow, its storyboard helper runs through `uv` (`--with pillow --with numpy`) and needs `fc-match` from fontconfig unless font file paths are passed, and studying a named reference site needs a browser tool. Its transition storyboards also need an `animate` skill installed separately (for example at `~/.agents/skills/animate/SKILL.md`); this repository does not install it.

Destructive Command Guard (`dcg`) is optional. The installer does not install or run it and does not write its plugin; see [Optional Destructive Command Guard](#optional-destructive-command-guard).

Optional features require their own tools:

- `jq` for `scripts/enable-optional.sh`
- a Context7 API key in `secrets/context7` under the Opencode config directory for the optional `context7` MCP entry, and a Keenable API key in `secrets/keenable` for the optional `keenable` MCP (see [MCP API keys](#mcp-api-keys))
- `uvx` and optionally the `cymbal` CLI for the context-improved workflow
- `npx` (Node.js) for the optional `chrome-devtools` browser MCP
- the Railway CLI with a `railway login` session for the optional `railway` MCP
- an Atlassian Cloud account and a browser for the optional `atlassian` MCP's OAuth sign-in
- VS Code if you want the companion extension

Cursor prompt-level assets have a separate setup path. They are validated and installed by `./scripts/cursor-assets.sh` from the repository root, not by the Opencode profile installer. It requires `python3`, defaults to `${HOME}/.cursor`, accepts `CURSOR_CONFIG_DIR=/path/to/cursor-config` for one custom target, and accepts semicolon-separated `CURSOR_CONFIG_DIRS="/path/one;/path/two"` for dual installs. `CURSOR_INSTALL_PERSONAL_SKILLS` accepts only unset/empty (opt-out) or exact `1` (opt-in). Opt-in installs the personal skills `ivan-writing` and `explain-for-ivan` into the agents dir and writes a `.cursor-managed` marker in each. Opt-in replaces both agents-dir copies, including unmarked ones such as an `explain-for-ivan` installed by an OpenCode personal profile, after backing each one up to `<target>/.backup/custom-opencode-configs-cursor-<timestamp>.<suffix>/agents-skills/<name>` in the Cursor target. On opt-out, a copy that still has its marker is left in place, reported as unversioned, and the installer exits 1; a copy with no marker is left untouched and is not reported, except that a directory the installer cannot read or traverse is reported as unversioned, and the installer exits 1, because its marker cannot be checked. The retired `CURSOR_INSTALL_IVAN_WRITING` fails before any write when it has any non-empty value; use `CURSOR_INSTALL_PERSONAL_SKILLS=1` instead. The sixteen shared canonical skills install once into `${AGENTS_SKILLS_DIR:-$HOME/.agents/skills}` for both Cursor and OpenCode and are not copied into Cursor `skills/` or the OpenCode config `skills/` directory. A Hive-bundled skill (`humanizer`, `modern-web-guidance`, `stop-design-slop`, `stop-slop`, `unslop`, `writing-for-agents`, `writing-for-humans`) found in the agents dir during a Cursor install is left in place and reported as a conflict with the Cursor config `skills/<name>` path where this repo installs that skill. Those seven skills are installed only into the Cursor config `skills/` directory; `stop-design-slop` is Cursor-only here because `oc-arkive` supplies it to OpenCode. Retired names `consolidate-test-suites`, `root-cause-finder`, and `writing-policy` found in Cursor `skills/` (or `writing-policy` in the agents dir) are left in place and reported as unversioned. Findings from every `CURSOR_CONFIG_DIRS` target are collected, and the installer exits 1 once at the end when any decision line was printed. A clean install exits 0. See `CURSOR.md` for details.

Install the latest 2.x binary for your platform from the [OpenCode releases page](https://github.com/anomalyco/opencode/releases). Check it with `opencode --version` before installing the profile. It must print a 2.x version at or above 2.5.1. `--apply` checks the version before writing managed files; a preview does not start OpenCode.

## Quick start

These examples assume `opencode debug paths` reports `$HOME/.config/opencode` for `config`. For another path, [export `OPENCODE_CONFIG_DIR`](#target-config-directory) first and follow the Hive file instructions there.

Fresh machine with the shared AGENTS profile:

```bash
opencode --version
git clone git@github.com:imarshallwidjaja/custom-opencode-configs.git
cd custom-opencode-configs
opencode auth login openai
./scripts/install-profile.sh --apply
opencode
```

Fresh machine with the sanitized personal-default AGENTS profile:

```bash
opencode --version
git clone git@github.com:imarshallwidjaja/custom-opencode-configs.git
cd custom-opencode-configs
opencode auth login openai
OPENCODE_AGENTS_PROFILE=personal-default ./scripts/install-profile.sh --apply
opencode
```

Fresh machine with the context-improved AGENTS profile and overlay:

```bash
opencode --version
git clone git@github.com:imarshallwidjaja/custom-opencode-configs.git
cd custom-opencode-configs
opencode auth login openai
./scripts/write-secret.sh context7
OPENCODE_AGENTS_PROFILE=shared-context-improved ./scripts/install-profile.sh --apply
opencode
```

Where:

- the repository clone requires GitHub access to this repo
- `opencode auth login openai` lets you select a sign-in method. Choose a legacy Codex method if you want the same connection to work for image tools.
- if Homebrew is available and you want the optional `cymbal` navigation CLI, run `brew install 1broseidon/tap/cymbal` separately
- OpenCode downloads the two pinned packages when it first loads the profile.

## Updating an existing install

Run `opencode --version`. Follow [Requirements](#requirements) for the host version and [the migration guide](docs/migrate-opencode-v2.md) if the current install runs V1. Before upgrading an earlier V2 host, stop its writers and keep a copy of its native home. An older host may not read a database opened by a newer release.

Find the active config directory before writing. Check the launcher or service environment and run `opencode debug paths` with that binary and environment. Use its `config` path. Without `OPENCODE_CONFIG_DIR`, OpenCode uses `${XDG_CONFIG_HOME:-$HOME/.config}/opencode`, while the repository scripts default to `$HOME/.config/opencode`. Hive always reads `$HOME/.config/opencode/agent_hive.json`; see [Target config directory](#target-config-directory) when the paths differ.

Replace the example path with that `config` path and run `export OPENCODE_CONFIG_DIR=/path/to/opencode-config` once in the update shell. This selects the same directory for `./scripts/install-profile.sh`, `./scripts/enable-optional.sh`, the secret-file helper and every `opencode` command that starts, signs in, or checks the host, such as `opencode`, `opencode serve`, `opencode auth login`, `opencode mcp list` and `opencode models`. A prefix on one command applies to that command only. A separate shell or service needs its own setting.

Finish these steps before the installer writes anything:

- Hive workers: finish or abandon live Hive workers on every host that uses this config, whichever `oc-arkive` release it runs. Stop the writers before replacing shared files. Upgrade or stop **every** host and VS Code companion sharing a project before Hive 8 writes an exploration. It writes schema version 2, which Hive 7 cannot read, even for closed explorations.
- Releases before `oc-arkive` 5.2.0: the pre-5.2 condition applies when any OpenCode install or VS Code Agent Hive companion that can write the same projects or the shared `~/.config/opencode/agent_hive.json` currently uses an `oc-arkive` or companion release before 5.2.0, or was upgraded from such a release and its legacy lock cleanup or guarded recovery is still unfinished. This covers the install being updated and installs whose processes are running, stopped, or crashed. An earlier upgrade from a release before 5.2.0 whose cleanup and recovery both finished does not trigger the condition. Agent Hive reads that one file from every config directory, so an install that uses another config directory can still write it. Those releases predate native locking, so they can leave legacy lock files and interrupted operations behind after their processes exit. Under the pre-5.2 condition, stop every OpenCode host, v1 or v2, that still runs a release before 5.2.0 and can write those projects or that shared file, together with its workers and their Git children, whatever config directory each host uses. Also stop every VS Code instance that can write those projects or that shared file, whatever companion release it runs. VS Code instances that cannot write them, and other processes on the machine, can keep running. Do this before installing or copying any shared config, and keep those writers stopped through the whole update. At the restart step below, restart only hosts that now run 8.0.0 with the matching companion. Every other pre-5.2.0 host stays stopped until it is upgraded to that release or isolated from the shared projects and Hive config, and until the guarded recovery after the restart is done. With those writers confirmed stopped, handle their legacy lock files as the [v8.0.0 Operator Guide upgrade section](https://github.com/imarshallwidjaja/agent-hive/blob/v8.0.0/docs/OPERATOR-GUIDE.md#upgrade) describes: remove only confirmed legacy state lock files and `.plan-patch.lock` directories. Keep the `.hive/.operation-locks/` files and interrupted-operation markers; the guarded recovery after the restart needs them. This repository does not automate those steps. Outside the pre-5.2 condition, skip this item; the Hive workers item above and the VS Code companion step below still apply.
- `opencode.jsonc`: OpenCode reads `opencode.json` and then `opencode.jsonc` from the same config directory. The installer and `scripts/enable-optional.sh` write only `opencode.json`, and the installer replaces that file. When `opencode.jsonc` sets any key other than `$schema`, list the keys that overlap the profile or the bundles you will enable and show them to the operator. Keep those overrides unless the operator approves moving a key into `opencode.json`. Record each approved move and save its value outside `opencode.json`, because an edit made there now is lost when the installer replaces the file. A file that holds only `$schema` needs no action.

  A scalar such as `model` replaces the profile value, and an object such as `providers` merges field by field. Check arrays such as `plugins` and `instructions` separately. A second package entry or local plugin can change what loads. Step 5 below covers the file checks.
- Cursor personal-skill opt-in: if this machine has the Cursor assets, record whether the agents-dir `ivan-writing` or `explain-for-ivan` has a `.cursor-managed` marker (`ivan-writing/.cursor-managed` or `explain-for-ivan/.cursor-managed`), or the operator's explicit choice to opt in or out, before any installer runs. Installs made before the opt-in was renamed have only the `ivan-writing` marker; it records the same opt-in. When both installers use the same agents skills directory, the OpenCode installer with a `personal-*` profile replaces both directories with copies that have no marker. Step 3 after the install uses this record. Do not decide the opt-in from the marker after an installer has written, and do not opt in without a recorded opt-in or the operator's approval. Opting in replaces both agents-dir personal skills, unmarked copies included, after backing each one up to `<target>/.backup/custom-opencode-configs-cursor-<timestamp>.<suffix>/agents-skills/<name>` in the Cursor target.
- [Agent Hive 8 changes](https://github.com/imarshallwidjaja/agent-hive/blob/v8.0.0/docs/releases/v8.0.0.md): pass the verified worker pin unchanged to each merge (`sourceCommit` for single-root or targeted work, `sourceCommits` keyed by repository for an untargeted composite). A bound Forager can publish only its own `report` and `handoff` with `hive_task_update`. The primary records status, summary and blocker. For upgrades from 6.0.0 or earlier, follow the intervening [upstream migrations](https://github.com/imarshallwidjaja/agent-hive/blob/v8.0.0/docs/OPERATOR-GUIDE.md#upgrade) first.
- Commands and skills: use `/grill` in place of the removed `/interview` command. The new `/complexity-audit` command runs the audit mode of `complexity-review`. Hive removed the separate `complexity-audit` skill. Remove that skill name from `autoLoadSkills` and `disableSkills` in any config you keep. Review [role-specific skill loading](#agent-hive-config).
- [Image tools 3.0.0](https://github.com/imarshallwidjaja/oc-multi-imagegen/blob/v3.0.0/docs/tool-reference.md#opencode-2-tool-paths): save any local image instructions and permission rules privately outside the paths the installer replaces. With the default backend, Code Mode calls `tools.image.imagegen` for text prompts and `tools.image.imageedit` for reference edits. [Permission actions](https://github.com/imarshallwidjaja/oc-multi-imagegen/blob/v3.0.0/docs/permissions.md) remain `imagegen` and `imageedit` on the `codex` resource. Restore the rules you intend after the install.
- Optional bundles: note which bundles the current `opencode.json` has. The installer replaces that file and drops them.
- `dcg-guard.js`: if `plugins/dcg-guard.js` exists and its first line has no `dcg-opencode-plugin` marker, it may be the adapter earlier versions of this profile installed. The update leaves it in place and no longer updates it. To hand the guard to Destructive Command Guard, see [Moving from the guard this repository used to install](#moving-from-the-guard-this-repository-used-to-install).
- Context7 key: note whether the old setup exports `CONTEXT7_API_KEY`. This profile no longer reads that variable. The key moves after `git pull` below, because the updated clone provides the helper that writes it.

Then, from the repository clone:

1. Update the clone with `git pull`.
2. If the old setup exports `CONTEXT7_API_KEY`, move the key into the config directory being updated. Then remove the export from shell startup files and run `unset CONTEXT7_API_KEY` in the current shell.

   ```bash
   printf '%s\n' "$CONTEXT7_API_KEY" | OPENCODE_CONFIG_DIR=/path/to/opencode-config ./scripts/write-secret.sh context7
   ```

3. Rerun the installer against the same config directory, with the profile environment variables the install should keep. For the default directory and the default profile:

   ```bash
   ./scripts/install-profile.sh --apply
   ```

   For a custom directory with the profile and `AGENTS_SKILLS_DIR` the original install used, for example:

   ```bash
   OPENCODE_CONFIG_DIR=/path/to/opencode-config OPENCODE_AGENTS_PROFILE=personal-default AGENTS_SKILLS_DIR=/path/to/agents-skills ./scripts/install-profile.sh --apply
   ```

   Add `OPENCODE_AGENTS_MODE=skip` when the target already has a hand-maintained `AGENTS.md` that should stay as the base document for a manual merge.

After the installer finishes, in this order:

1. Reapply each optional bundle you still want with `OPENCODE_CONFIG_DIR=/path/to/opencode-config ./scripts/enable-optional.sh <name>`. The `*-context-improved` profiles reapply `context-improved` themselves.
2. Apply the `opencode.jsonc` moves the operator approved, if any. For keys other than `plugins`, merge each saved value into the installed `opencode.json` at the level it belongs, and keep the profile's other fields and the two plugin pins. Set a scalar such as `model` directly. Inside an object such as `providers.openai.settings`, add only the fields being moved. Validate the file as JSON and confirm each moved value is present. Only then remove the moved key from `opencode.jsonc`, and leave every key the operator chose to keep.

   The `plugins` key moves as a whole list or not at all. A second list in `opencode.jsonc` can change the active set. The two pinned packages are `oc-arkive` and `oc-multi-imagegen`.
   - If any entry is meant to stay in the `opencode.jsonc` `plugins` list, leave the whole `plugins` key unchanged in both files. Move none of its entries, and report how the resulting plugin set diverges from the 8.0.0 profile.
   - Otherwise, stop before you edit the `plugins` key in either file. Write out the complete replacement list for `opencode.json`: the two pins and every `opencode.jsonc` entry, with each package name once. Compare each entry's package name with the two pinned packages. A pinned package keeps its pinned version and carries the approved options onto that one entry as a `{"package": "name@version", "options": {...}}` entry. If options conflict, for example two entries for the same package set different values, ask the operator which to keep instead of combining them. Another version of a pinned package replaces the pin only when the operator explicitly chooses that divergence. Show the list with entry names and without option values, and get the operator's approval for the complete list.
   - After the operator approves the list, replace the `opencode.json` `plugins` list with it and validate the file as JSON. Before you remove anything from `opencode.jsonc`, read the written `plugins` list back privately and compare it with the approved list. They must be equal entry for entry and in the same order: the same package names, versions, and options. A check that each name appears once or that the pins are present does not show that options survived. Run the comparison so it prints only whether the lists match and, on a mismatch, the entry names that differ. Do not print the options or any option value, because they can hold credentials. If the lists differ, keep the `opencode.jsonc` `plugins` key, correct `opencode.json` or ask the operator, and compare again. Only when the read-back equals the approved list, remove the whole `plugins` key from `opencode.jsonc`. Report a chosen alternate version as a divergence from the 8.0.0 profile, and do not report the update as matching 8.0.0.
3. Update the Cursor assets if this machine has them. First decide the personal-skill opt-in. Use the personal-skill opt-in you recorded before the install, not the current markers, because the OpenCode installer may have removed the `.cursor-managed` markers since. When the record shows an opt-in, set `CURSOR_INSTALL_PERSONAL_SKILLS=1` on each Cursor command so the managed copies keep updating. Leave it unset when the record shows no opt-in and the operator has not approved one. An earlier install that used `CURSOR_INSTALL_IVAN_WRITING=1` needs the new variable instead of the old one, and the installer refuses any non-empty `CURSOR_INSTALL_IVAN_WRITING` before it writes anything. A setting does not carry between shells, and a prefix applies to one command only, so run each Cursor command with `env`, which clears the retired variable and sets or clears the new one in that command's own environment:

   ```bash
   # Recorded opt-in
   env -u CURSOR_INSTALL_IVAN_WRITING CURSOR_INSTALL_PERSONAL_SKILLS=1 ./scripts/cursor-assets.sh validate
   env -u CURSOR_INSTALL_IVAN_WRITING CURSOR_INSTALL_PERSONAL_SKILLS=1 ./scripts/cursor-assets.sh install
   # No recorded opt-in
   env -u CURSOR_INSTALL_IVAN_WRITING -u CURSOR_INSTALL_PERSONAL_SKILLS ./scripts/cursor-assets.sh validate
   env -u CURSOR_INSTALL_IVAN_WRITING -u CURSOR_INSTALL_PERSONAL_SKILLS ./scripts/cursor-assets.sh install
   ```

   Put the same `CURSOR_CONFIG_DIR` or `CURSOR_CONFIG_DIRS` and `AGENTS_SKILLS_DIR` as the original install on each command, after the `env -u` options. Without `CURSOR_INSTALL_PERSONAL_SKILLS`, an install that still finds a marker leaves that old copy in place, reports it as unversioned, and exits 1. Then run `./scripts/cursor-assets.sh print-rules`. Paste the complete output into Cursor Customize -> Rules -> User Rules when `rules/default-agent.md`, `rules/capability-contract.md`, or the Engineering Judgment snapshot changed. The Cursor port to Agent Hive `v8.0.0` changed the Engineering Judgment snapshot and `rules/default-agent.md`, so an install whose Rules were pasted before that port needs the repaste. The install step replaces the updated imported skills and agent files. Retired Cursor assets are left in place without a backup, reported as unversioned, and make the install exit 1 after the managed assets are written: `commands/council-directive.md` (retired in the `v6.0.0` port; ask for a draft council directive in prose instead), and `commands/interview.md` and `skills/complexity-audit/` (retired in the `v8.0.0` port; use `/grill`, and ask for a complexity audit, which the `complexity-review` skill runs in its codebase-audit mode). Remove each once you no longer need it.
4. Update the VS Code companion if VS Code has it installed. Install the `v8.0.0` `.vsix` as [VS Code companion extension](#vs-code-companion-extension) shows, or keep the extension disabled and those VS Code instances stopped until you do, because an extension from another release can use a different `.hive` lock protocol than the plugin.
5. Restore your approved local rules and image callers, merging only the relevant fields. Restart every Opencode process that loaded the old Hive package, including the service or `opencode serve` process. Restarting an attached client alone does not replace a running server plugin. Send a new message in each existing session before using Hive tools, and launch fresh child sessions. If `opencode.jsonc` sets more than `$schema` or you moved a key out of it, check the two files: list the top-level key names in each and the entry names in each `plugins` list. Check that each package appears once in `opencode.json` at the approved version, and report any conflicting sidecar entries. Do not run `opencode debug config` for this check or print provider settings, MCP headers or plugin options. Config sources can contain credentials. Report how the other kept or moved values resolved as unverified unless a running session confirms them safely.
6. Check `opencode plugin list` on the running host for active `oc-arkive@8.0.0` and `oc-multi-imagegen@3.0.0`. Hive registers 19 commands including `/hill-climb` and `/sharpen`. If the host loads an older release, check for an override before touching the plugin cache. Check every config source active for the affected process for an `oc-arkive` entry at another version. These sources include the following, and the list is not exhaustive:
   - `opencode.json` and `opencode.jsonc` in the config directory that process reads, which is the custom `OPENCODE_CONFIG_DIR` when the process sets one. Also check system-managed settings and discovered plugin files.
   - `opencode.json` and `opencode.jsonc` in the project the process runs in, its ancestors and their `.opencode/` directories.
   - The file named by `OPENCODE_CONFIG`, when the process sets it.
   - The inline `OPENCODE_CONFIG_CONTENT` value, when the process sets it.

   In each source, read only the `plugins` entry names. Never print whole files, inline content or options. Keep an intentional override and report the divergence. Only when no explicit entry explains the older release, inspect the cached `oc-arkive` package and the server log for resolution errors. The plugin check identifies the loaded version; it does not qualify the host. Before the first council, ask a primary to call `hive_councils_list` and confirm that the `decision` council resolves its seats.
7. Under the pre-5.2 condition, run the guarded recovery in a primary session on the restarted 8.0.0 host before any ordinary worktree mutation: inspect and acknowledge the retained operation locks and interrupted-operation markers with `hive_worktree_recover` as the [v8.0.0 Operator Guide upgrade section](https://github.com/imarshallwidjaja/agent-hive/blob/v8.0.0/docs/OPERATOR-GUIDE.md#upgrade) describes. This applies even when the update stopped no process, because a stopped or crashed pre-5.2.0 host leaves the same locks and markers. Then update custom merge callers and copied instructions to supply `historyIntent`, as the same section describes.

Some notes:

- with a custom `OPENCODE_CONFIG_DIR`, Agent Hive still reads `$HOME/.config/opencode/agent_hive.json` (see [Target config directory](#target-config-directory)), and the installer still writes shared skills into `${AGENTS_SKILLS_DIR:-$HOME/.agents/skills}`
- the plugin pins change only when this repository changes them
- the installer writes timestamped backups under `<target>/.backup/` before replacing managed files
- prefer preserving an existing customized `AGENTS.md` when unsure, then merge the selected profile guidance manually

## Install options

### Target config directory

Run `opencode debug paths` in the host's launch environment. If `config` is `$HOME/.config/opencode`, install into that default directory:

```bash
./scripts/install-profile.sh --apply
```

For any other `config` path, including `$XDG_CONFIG_HOME/opencode`, export it for the installer and optional bundle commands:

```bash
export OPENCODE_CONFIG_DIR=/path/to/opencode-config
AGENTS_SKILLS_DIR=/path/to/agents-skills ./scripts/install-profile.sh --apply
```

Shared canonical skills default to `$HOME/.agents/skills`. Set `AGENTS_SKILLS_DIR` when the installer must not write that live directory. The variable changes only where the installers write. OpenCode and Cursor keep reading their own default skill directories, so skills written to a custom path stay inactive, and the install isolates its files but not the runtime. A runtime that should use those skills needs its own setup, such as an isolated `HOME` whose default skill directories hold them, or an OpenCode `skills.paths` entry that names the path. This profile configures neither.

Agent Hive reads `$HOME/.config/opencode/agent_hive.json` regardless of `OPENCODE_CONFIG_DIR` or `XDG_CONFIG_HOME`. If the file is missing, Hive uses in-memory defaults and creates no file. The profile's roster requires the installed file at that path. A custom-directory install copies `agent_hive.json` into the custom directory and warns that Hive will not read it. All configurations under that `HOME` share the default-location Hive file. Before replacing it, review and back up an existing regular file. Resolve a symlink or other non-regular destination manually:

```bash
(
  set -e
  hive_dir="$HOME/.config/opencode"
  hive_config="$hive_dir/agent_hive.json"
  mkdir -p "$hive_dir"
  if [[ -L "$hive_config" || ( -e "$hive_config" && ! -f "$hive_config" ) ]]; then
    printf 'Refusing to replace %s: resolve the symlink or non-regular target manually.\n' "$hive_config" >&2
    exit 1
  fi
  if [[ -f "$hive_config" ]]; then
    less "$hive_config"  # review existing routing
    backup_dir="$(mktemp -d "$hive_dir/.hive-backup.XXXXXX")"
    cp "$hive_config" "$backup_dir/agent_hive.json"
  fi
  cp "${OPENCODE_CONFIG_DIR:?set OPENCODE_CONFIG_DIR}/agent_hive.json" "$hive_config"
)
```

Use this workflow only after deciding that the installed Hive routing should replace the shared destination.

### AGENTS profiles

The installer uses `profiles/agents/shared.md` by default. Select another profile with `OPENCODE_AGENTS_PROFILE`. All four profiles include request-over-skill defaults and source citations for skill-driven pauses in `Request And Skill Precedence`, and a stopping condition after acceptance and required verification gates in `Quality Gates`; preserve both sections when merging into an existing profile. See `profiles/agents/README.md` for the operating-policy details and `CURSOR.md` for the equivalent manually pasted Cursor Rules.

All four AGENTS profiles reference `unslop` for human-facing prose and prose handoffs. It owns conditional depth-skill routing and child-load requirements; `writing-for-humans` owns drafting, the finish pass, and durable naming. OpenCode loads Hive's copies of these skills, `writing-for-agents`, `stop-slop`, and `humanizer`. The installer preserves and reports their local shadows in both skill roots along with every other current Hive name. `writing-policy` is retired and preserved/reportable as unversioned. Cursor installs its own copies into the Cursor config `skills/` directory and leaves an agents-dir copy in place with a conflict line. A leftover in `~/.claude/skills` still shadows the Hive bundle and is not reported by either installer. `CURSOR.md` explains the pinned Cursor imports and host separation.

All four carry the shared current operating policy: workflow corrections, bounded verification and failure evidence, prerequisite-scoped delegation, runtime provenance, published-history preservation, and evidence-based self-improvement. Personal and context-improved additions stay confined to their respective variants. Machine-specific AWS configuration, home paths, and service names are excluded.

Available profiles:

- `shared`: portable default for shared machines and team use
- `personal-default`: shared baseline plus `ivan-writing` for prose authored, published, submitted, or sent as Ivan, Ivan's personal or job-application material, and an explicitly selected Ivan register or voice. Addressing Ivan alone does not select it. Register does not imply personal voice; internal reports stay neutral unless requested. PR and review drafts require explicit operator selection of personal voice under `pr-writing`. It also installs `explain-for-ivan`, which sets what an explanation, status answer, or decision request for Ivan contains. The shared rule to explain findings and options before asking the operator to choose technical options moves into `explain-for-ivan`, so the personal profiles omit that line
- `shared-context-improved`: shared baseline plus routing rules for the optional context-improved toolchain
- `personal-context-improved`: personal-default plus the same context-improved routing rules

Install examples:

```bash
OPENCODE_AGENTS_PROFILE=personal-default ./scripts/install-profile.sh --apply
```

```bash
OPENCODE_AGENTS_PROFILE=shared-context-improved ./scripts/install-profile.sh --apply
```

```bash
OPENCODE_AGENTS_PROFILE=personal-context-improved ./scripts/install-profile.sh --apply
```

The two `*-context-improved` profiles require `jq`, `uvx`, and a non-blank `secrets/context7` file in the target Opencode config directory (see [MCP API keys](#mcp-api-keys)). The installer preflights those dependencies before changing anything and applies the matching `context-improved` overlay automatically.

All four profiles require the UI skill `impeccable` for matching interface work and `animate` for motion, transitions, or storyboards. This repository does not package or install either skill. Install each from its own upstream when the work needs it, into a directory the host reads: the default `~/.agents/skills`, which OpenCode and Cursor both discover, the OpenCode config `skills/` directory for OpenCode only, or a custom path the host is configured to read. `AGENTS_SKILLS_DIR` sets only where this repository's installers write; neither host discovers skills there unless it is configured to read that path.

- `impeccable` comes from <https://github.com/pbakaus/impeccable> (Apache 2.0). Install the complete skill directory its distribution provides; it carries reference files and scripts as well as `SKILL.md`. Its launcher uses a cached or `PATH` engine and otherwise downloads one, so first use can need network access.
- `animate` comes from <https://github.com/emilkowalski/skills>. Install its directory with `RECIPES.md`. It sends component requests, such as a toast, drawer, or menu, to `pick-ui-library` from the same repository; without that skill, report the component recommendation as unavailable. No other skill from either repository is a prerequisite.

Image work uses the selected tool's companion skill, such as the `oc-multi-imagegen` skill shipped by that plugin. Missing skills must be reported, and installing a missing tool or skill requires authorization. These work-specific requirements do not add prerequisites to a base install.

### Agent Hive config

`profiles/base/agent_hive.json` sets 15 built-in roles, 17 custom agents and the task-trace summarizer. `tests/test-install-contracts.sh` checks all 33 assignments against this map. The models are the standard OpenAI versions, without speed suffixes. Check availability with `opencode models` after sign-in. A catalog entry does not establish inference access.

| Model | Effort | Roles |
| --- | --- | --- |
| `openai/gpt-6.3-astra` | `high` | `hive-master`, `architect-planner`, `swarm-orchestrator`, `hive-builder`, `forager-investigator`, `forager-qa` (inherited), `approach-advisor`, `ui-design-advisor`, `plan-reviewer`, `ui-reviewer`, `adversarial-plan-reviewer` |
| Astra | `xhigh` | `dash-reviewer`, `forager-capable`, `forager-smart`, `forager-browser`, `documentation-reviewer`, `adversarial-documentation-reviewer`, `approach-advisor-xhigh-reasoning`, `adversarial-approach-advisor` |
| Astra | `max` | `vulnerability-review-primary`, `code-reviewer`, `simplicity-reviewer`, `vulnerability-reviewer`, `complexity-reviewer`, `adversarial-code-reviewer`, `adversarial-simplicity-reviewer` |
| `openai/gpt-6.2-sol` | `low` | `scout-researcher`, task-trace summarizer |
| Sol | `medium` | `forager-worker`, `forager-ui`, `hive-helper` |
| Sol | `xhigh` | `forager-documents` |
| `openai/gpt-6.1-terra` | `xhigh` | `forager-backup` only |

All six operator-facing Hive primaries use Astra, including the private review primaries. The native top-level `model` is also Astra because a new top-level session can use OpenCode's default instead of its agent registration. An explicit session model takes precedence. The hidden title, compaction and task-trace helpers use Sol. `compaction.auto` enables automatic summaries with `agents.compaction.model` set to `openai/gpt-6.2-sol#low`. Provider-native compaction, if you enable it, uses the session model instead ([compaction guide](https://opencode.ai/docs/compaction)).

**Delegation.** `forager-worker` implements a settled approach, including migrations and review fixes. Choose `forager-capable` when the implementation has to settle a consequential design across coupled boundaries or choose between expensive-to-reverse designs. Use `forager-smart` after an approach fails substantively or when you can name the exceptional reasoning obstacle upfront. `forager-investigator` owns standalone diagnosis and verification. Its `forager-browser` and `forager-qa` derivatives handle defined browser interactions and settled checks respectively. Fan independent retrieval questions out to `scout-researcher`.

**Reviews.** Adversarial reviewers supplement the first review when the risk warrants it. `complexity-reviewer` works alongside `simplicity-reviewer` on a bounded scope. The `decision` council is the default; other groups cover design, minimal changes, documents, UI, adversarial review and security. Every usable seat listed in a group runs.

**Skill loading.** Hive 8 defaults to empty lists except that `hive-helper` uses its shipped default `hive-config` and ignores configured additions. Hive adds instructions to call the skill tool. Skill bodies are not preloaded, so a listed skill takes effect only when the model makes that tool call. A custom agent inherits its base agent's effective list and adds its own names.

- `hive-master`, `architect-planner`, `swarm-orchestrator` and `hive-builder` list `parallel-exploration`. The latter three also list `dispatching-parallel-agents`. The planner adds `brainstorming` and `writing-plans`; the orchestrator adds `executing-plans`.
- `hive-builder`, `forager-worker` and `forager-investigator` explicitly list `verification`. The investigator and Scout also list `cymbal`.
- `forager-documents`, `documentation-reviewer` and `adversarial-documentation-reviewer` explicitly list `unslop` and `writing-for-humans`. Other roles follow applicable writing instructions. `humanizer` and `stop-slop` load conditionally. Adversarial roles add `adversarial-review`.
- `forager-ui`, `ui-reviewer` and `ui-design-advisor` add `modern-web-guidance` and `stop-design-slop`. `complexity-reviewer` adds `complexity-review`.

A unique user skill takes precedence over Hive's bundled copy. Resolve duplicate user skill names before relying on automatic loading.

`forager-backup` is a last-resort failover for a confirmed infrastructure or model-availability failure, such as a provider outage or an exhausted Sol quota, that stops the Sol-backed Foragers that would otherwise take an assignment while Terra is still available. It is not a route for hard tasks, weak results, failed tests, or dead ends. It runs on Terra through the same OpenAI account as every other role, so it cannot recover from a Terra outage or quota limit, or from an outage, sign-in failure, or quota limit on the whole OpenAI account. Recovering from an account-wide outage needs a second provider, which this portable profile does not configure.

Hive reads `agent_hive.json` at the [default path](#target-config-directory). Hive no longer configures research MCPs or bundles an `ast-grep` skill; `opencode.json` and the optional bundles supply operator-configured research MCPs independently of skill availability. Hive rejects `agent_hive.json` files containing the removed `disableMcps`, `sandbox`, `dockerImage`, or `persistentContainers` fields. A rejected Hive file falls back to defaults; agents, customAgents, council, and model routing from that file are lost, and repository and worktree tools can also fail with an invalid-config error. Replace or update `agent_hive.json` to remove those fields before restarting Opencode. The base Hive config already omits them.

The portable config uses OpenCode's default permissions and includes no credentials, proxy plugins or provider shims. Optional MCPs use `mcp.servers`; see [Optional MCP bundles](#optional-mcp-bundles). `ivan-writing` and `impeccable` stay out of Hive's auto-load lists.

## VS Code companion extension

The Agent Hive / `oc-arkive` VS Code companion is distributed as a `.vsix` asset on each Agent Hive fork release. Install the asset from the `v8.0.0` release so it matches the pinned `oc-arkive@8.0.0` plugin; an extension from another release can use a different `.hive` lock protocol than the plugin:

- <https://github.com/imarshallwidjaja/agent-hive/releases/tag/v8.0.0>

Install it with the VS Code CLI:

```bash
curl -L -o vscode-arkive.vsix https://github.com/imarshallwidjaja/agent-hive/releases/download/v8.0.0/vscode-arkive.vsix
code --install-extension ./vscode-arkive.vsix
```

Use the extension for:

- reviewing Hive plan files and context files
- seeing feature and task status in the sidebar
- adding review comments while Opencode remains the execution harness

## Cursor prompt-level assets

This repository also ships a Cursor v1 asset bundle for prompt-level behavior. Its default parent Agent uses Hive-Builder-like ad-hoc orchestration with Cursor-native named subagents: non-trivial work is delegated, while the parent owns lane coordination, diff inspection, combined verification, review, synthesis, and integration. Planning uses Cursor's Plan mode or a plan you supply; the parent settles integration authority and history intent before placing a lane and treats a worktree as no Git authority. The bundle installs Cursor subagents, each with the shared capability contract and the pinned Engineering Judgment appended, Cursor commands plus the shared canonical commands from `.apm/prompts/`, and managed Cursor skills into the selected Cursor config `skills/` directory. [CURSOR.md](CURSOR.md#what-cursor-v1-includes) lists the inventory, and [Maintainer Sync](CURSOR.md#maintainer-sync) gives the source-to-Cursor mapping. The imported skills and Engineering Judgment are pinned to Agent Hive `v8.0.0` (commit `50017e7853fff950e57fe16aa874055b010b54f6`, package version 8.0.0), with per-file skill hashes in `vendor/oc-arkive/cursor-skills/provenance.json`. Those source pins match the `oc-arkive@8.0.0` plugin pin that OpenCode loads, but they do not attest the build loaded by a live OpenCode process, and Agent Hive's `v8.0.0` qualification does not cover Cursor.

The Cursor helper installs the sixteen shared canonical skills listed above once into `${AGENTS_SKILLS_DIR:-$HOME/.agents/skills}` for both hosts, then prints default-Agent Rules for Cursor Customize -> Rules -> User Rules. Paste the complete `print-rules` output again whenever it changes; the helper never edits Cursor settings. Cursor keeps its imported skills and local adapters separate from OpenCode's runtime. Each installed agent file carries the vendored Engineering Judgment because Cursor cannot load the plugin prompt directly. OpenCode receives Engineering Judgment from the installed plugin.

Delegation is a strong prompt policy, but Cursor routing is heuristic and not runtime-guaranteed. The parent has a bounded direct-work exception for coordination, setup, and trivial conversation. Bounded direct reads and cheap parent checks stay with the parent. Non-trivial implementation, test, debug, refactor, integration, and review stay delegated. Separate context does not isolate files in a shared checkout. Every tracked-write lane, including overlapping writers and a small mechanical edit, gets its own git worktree or isolated project copy, and each placement has one writer. Writing in the shared checkout is reserved for an operator-authorized continuation of specific existing uncommitted changes and for work already inside a worktree dedicated to the change; a dirty checkout alone does not justify it. If a separate placement cannot be created, report the blocker. Do not put two writers in one checkout, even on disjoint paths.

The printed Rules (`.apm/cursor/rules/default-agent.md`) carry a `## Prose Policy` section with a short always-on draft, audit, fix loop for human-facing prose; `unslop` owns routing. Because User Rules do not reliably reach children, each of the eight agent definitions under `.apm/cursor/agents/` requires the child to load `unslop`, every installed agent file carries the capability contract (required skills by exact name, capability-based tool selection, and missing-capability reporting), and the `subagent-delegation` skill requires handoffs to restate the governing workspace, authority, required skills, artifact, audience, and voice.

`investigator` runs standalone diagnosis, reproduction, scoped temporary experiments, verify-only checks, and source or evidence assessment, and returns evidence without a product change; `forager` keeps implementation. Reviews stay source reviews unless an operator instruction covers a runtime exercise. Every subagent uses `model: inherit`; [CURSOR.md](CURSOR.md#models) explains how to select Sol 6.1 or Terra 6.1 and an effort in Cursor, because Cursor publishes no matching model IDs.

Cursor documents subagents, native isolation, skills, Rules, Plan mode, and worktrees, but this package is validated statically and the Cursor CLI is not installed on the maintainer host. Live Cursor behavior is unvalidated; the Rules ask the parent to confirm placements instead of assuming them.

Cursor v1 is not Agent Hive runtime parity. It has no Hive tools, state, task DAG, board, or worktree lifecycle, and it does not install `oc-arkive`, `opencode.json`, `agent_hive.json`, or an OpenCode `AGENTS.md` profile.

Prerequisites:

- run commands from this repository root
- `python3`
- Git and a local Agent Hive checkout containing the selected ref are required only for maintainer sync
- executable `scripts/cursor-assets.sh`
- an earlier install may still hold the retired `commands/council-directive.md`, `commands/interview.md`, or `skills/complexity-audit/`; the helper leaves each in place, reports it, and exits 1 (see [CURSOR.md](CURSOR.md#prerequisites)). Remove them yourself once you no longer need them
- default target `${HOME}/.cursor`, `CURSOR_CONFIG_DIR=/path/to/cursor-config` for one custom target, or `CURSOR_CONFIG_DIRS="/path/one;/path/two"` for multiple targets
- Railway CLI with auth installs and maintains its own `use-railway` agent skill via `railway setup agent` / `railway skills`; this repository does not package or install it
- `uv` plus the draw.io desktop CLI when using `drawio-skill`; Graphviz (`dot`) is optional for auto-layout
- Node.js when using `frontend-slides` PDF export or Vercel deploy; `uv` when converting PPTX

Quick inspection flow:

```bash
./scripts/cursor-assets.sh validate
cursor_temp="$(mktemp -d)"
agents_temp="$(mktemp -d)"
CURSOR_CONFIG_DIR="$cursor_temp" AGENTS_SKILLS_DIR="$agents_temp" ./scripts/cursor-assets.sh install --dry-run
./scripts/cursor-assets.sh print-rules
```

Actual install:

```bash
./scripts/cursor-assets.sh validate
./scripts/cursor-assets.sh install
./scripts/cursor-assets.sh print-rules
```

Windows Cursor with WSL projects may need both the WSL config root and the Windows config root because Cursor can resolve file-based agents, commands, and skills differently for WSL workspaces. From WSL, use a dual install like this:

```bash
CURSOR_CONFIG_DIRS="$HOME/.cursor;/mnt/c/Users/<WindowsUser>/.cursor" ./scripts/cursor-assets.sh install --dry-run
CURSOR_CONFIG_DIRS="$HOME/.cursor;/mnt/c/Users/<WindowsUser>/.cursor" ./scripts/cursor-assets.sh install
./scripts/cursor-assets.sh print-rules
```

After install, paste the printed Rules text into Cursor Customize -> Rules -> User Rules. When `rules/default-agent.md`, `rules/capability-contract.md`, or the vendored Engineering Judgment snapshot changes, rerun `print-rules` and repaste the complete output. A change to the capability contract or the snapshot also needs `./scripts/cursor-assets.sh install`, because every installed agent file carries both. An install whose Rules were pasted before the `v8.0.0` port needs both steps, because that port changed the snapshot and `rules/default-agent.md`: run `./scripts/cursor-assets.sh install`, then regenerate and repaste the complete `print-rules` output. User Rules apply to Agent Chat, not Inline Edit. Project `.cursor/rules/*.mdc` remains a separate opt-in mechanism and is not installed by this helper.

See `CURSOR.md` for the asset list, exclusions, verification steps, and the reason this repo uses a thin helper instead of claiming direct APM global Cursor deployment.

## Optional context-improved workflow

The context-improved workflow adds the local context and structural-search toolchain.

It enables:

- a local `ast_grep` MCP launched through `uvx`
- the bundled remote `context7` MCP entry, with its API key read from `secrets/context7`
- Scout navigation rules for `cymbal` and `ast-grep`

Prerequisites:

- `jq`
- `uvx` available on `PATH`
- a non-blank `secrets/context7` file in the Opencode config directory
- `cymbal` on `PATH` if you want that navigation tool available to agents

Install `cymbal` with Homebrew when you want that tool:

```bash
brew install 1broseidon/tap/cymbal
```

Enable the context-improved overlay after a plain install:

```bash
./scripts/enable-optional.sh context-improved
```

If you select `shared-context-improved` or `personal-context-improved` during install, `scripts/install-profile.sh` applies this overlay automatically after checking the same prerequisites.

`cymbal` remains optional. When it is on `PATH`, `scripts/install-profile.sh` and the context-improved bundle both attempt to install its OpenCode hook into the selected `OPENCODE_CONFIG_DIR` with `cymbal hook install opencode --scope user`. That writes `plugins/cymbal-opencode.js`; this repository does not vendor that generated file. A hook failure warns without failing the install.

## Optional MCP bundles

Optional merge snippets live under `profiles/optional/`:

- `opencode.context-improved.json`
- `opencode.mcp-context7-enabled.json`
- `opencode.chrome-devtools.json`
- `opencode.keenable.json`
- `opencode.railway.json`
- `opencode.atlassian.json`

Apply a snippet with:

```bash
./scripts/enable-optional.sh chrome-devtools
```

The script validates prerequisites and the V2 profile shape before it backs up `opencode.json` and merges the snippet. It refuses targets with `plugin`, `agent` or `mcp` keys outside `mcp.servers`. Review your overrides and install the V2 base before enabling bundles.

`chrome-devtools` is the canonical interactive browser solution. It requires `npx` on `PATH` and launches `chrome-devtools-mcp@latest` with a non-absolute command, `--isolated=true` (a temporary browser profile that is deleted when the browser closes), and `--category-extensions=true` (browser-extension tools). It does not pass `--headless`, so Chrome opens a visible window.

`keenable` adds the remote Keenable web search and page-fetch MCP at `https://api.keenable.ai/mcp`. It sends the key from `secrets/keenable` as the `X-API-Key` header. Keenable also answers without a key on a shared public tier limited per IP address; this profile requires a key on purpose so agent traffic runs on your account's limits instead of that shared pool.

`railway` runs `railway mcp`, which connects to the Railway MCP server at `mcp.railway.com` and signs each request with the Railway CLI login. It needs the Railway CLI on `PATH` (5.44.0 or later for that connection) and a `railway login` session; `enable-optional.sh railway` refuses to merge without the CLI. The bundle stores no Railway credentials.

`atlassian` adds the remote Atlassian Rovo MCP server at `https://mcp.atlassian.com/v2/mcp` with no stored credentials. After enabling it, open `/mcps`, select `atlassian` and complete the OAuth sign-in in a browser; Opencode keeps the tokens. A site admin may need to allow the Rovo MCP app for your Atlassian Cloud site first.

Useful checks:

```bash
npx --version
jq '.mcp.servers["chrome-devtools"]' "${OPENCODE_CONFIG_DIR:-$HOME/.config/opencode}/opencode.json"
```

### MCP API keys

The Context7 and Keenable bundles read API keys from files under `secrets/` in the Opencode config directory; the `railway` and `atlassian` bundles store no credentials and sign in through `railway login` and `/mcps` instead. The Context7 and Keenable snippets use `{file:secrets/<name>}`, which Opencode resolves relative to the directory that holds `opencode.json`, so a custom `OPENCODE_CONFIG_DIR` keeps its own keys. Opencode refuses to start when a referenced file is missing. For that reason the base `opencode.json` references no secret file, and `scripts/enable-optional.sh` and the context-improved install stop before changing any config unless the file exists, is readable, and is not blank. The installers never create, copy, or back up `secrets/`; only `scripts/write-secret.sh` writes there. This repository ignores `secrets/` so a key cannot be committed by accident.

| Bundle | Secret file | Sent as |
| --- | --- | --- |
| `context-improved`, `mcp-context7-enabled` | `secrets/context7` | `CONTEXT7_API_KEY` header |
| `keenable` | `secrets/keenable` | `X-API-Key` header |

Write a key file from the repository root:

```bash
./scripts/write-secret.sh context7
./scripts/write-secret.sh keenable
```

The script prompts without echoing the key, so the key stays out of shell history, and it runs under Bash whatever your login shell is. It writes to `secrets/<name>` under `${OPENCODE_CONFIG_DIR:-$HOME/.config/opencode}`, sets the `secrets/` directory to mode 700, writes the key to a new mode-600 file, and renames that file over any existing one, so rotating a key never leaves the new value in a file with looser permissions. It refuses a blank key and leaves the old file in place. When stdin is not a terminal, it reads the first line of stdin instead, for example to move a key out of an environment variable.

Check a key file the same way the installers do, without printing the key:

```bash
LC_ALL=C grep -q '[^[:space:]]' "${OPENCODE_CONFIG_DIR:-$HOME/.config/opencode}/secrets/context7" && echo present
```

## Base plugins

OpenCode resolves `oc-arkive@8.0.0` and `oc-multi-imagegen@3.0.0` from npm. [Upstream](https://github.com/imarshallwidjaja/agent-hive/blob/v8.0.0/packages/opencode-hive/README.md#opencode-v2) qualifies only the installed Hive `dist` path. This repository uses a portable package spec per [AGENTS.md](AGENTS.md#configuration-rules). Cold resolution can take minutes (about 150 seconds observed). If startup stalls, preserve the server logs.

The startup check ran on OpenCode 2.6.3 with the shared profile, a private home and a private foreground server without provider credentials. Both npm packages and `shell-agents` were active. OpenCode logged no configuration warnings, and every key in the base `opencode.json` survived config normalization. All 15 built-in and 17 custom Hive agents matched their configured models and efforts. All 19 Hive commands registered alongside three profile prompts and four host commands. An earlier run on 2.5.1 found the same plugins, agents and commands. The check did not exercise model requests, image generation, shell calls, MCP authentication, the session reader or history conversion.

Hive keeps the [default Code Mode transport and managed-service reader](https://github.com/imarshallwidjaja/agent-hive/blob/v8.0.0/packages/opencode-hive/README.md#options). `experimental.subagent_depth: 2` lets a delegated Architect call its planning helpers. For a separate server or an environment that denies `execute`, see [Hive options](docs/migrate-opencode-v2.md#hive-options).

The image plugin supplies its own skill. With the default Codex backend, use `tools.image.imagegen` for generation and `tools.image.imageedit` for reference edits. Check [Requirements](#requirements) for sign-in.

The installer also copies `plugins/shell-agents.js`. It covers the `shell` tool, including shell calls inside Code Mode programs and commands moved to the background. After a shell command returns, it resolves the command's `workdir` relative to the session directory, finds the same nested instruction files, and adds them as one instruction message in the form native `read` uses: each file's path after `Instructions from: `, followed by its content. The model receives that message at its next step, and the shell result itself is unchanged. A message added while the session is idle, for example by a shell call in a Code Mode program that finished after the turn ended, waits for the next turn instead of starting one. In a directory without an `AGENTS.md` it uses `CLAUDE.md`, as OpenCode 2 does, unless `OPENCODE_DISABLE_CLAUDE_CODE` or `OPENCODE_DISABLE_CLAUDE_CODE_PROMPT` is set to `1` or `true`. A file counts as delivered while an instruction message for it, from this plugin or from native `read`, is in the model's context. A message the plugin added also counts while it waits in the session inbox. The plugin follows each waiting message by its inbox ID and stops counting it when OpenCode reports it delivered or cancelled, or when a committed revert removes it, so a retried model step does not add a second copy. When compaction or a committed revert removes a delivered message, the next shell command in that directory attaches the file again, including a shell call in a Code Mode program that runs while the session is idle. If the plugin's event subscription ends, a waiting message stops counting only when a model step shows it. Restarting OpenCode forgets waiting messages, so a message still in the inbox at restart can be followed by a second copy. Native `read` skips files that a shell command already delivered, except within the same step: a shell command followed by a `read` in one step can still add a second copy. Like any input steered into a running session, the message resets the agent's step counter when the model receives it, and on an untitled top-level session it can start title generation. If a step is interrupted or aborted after a shell command added its message, the message stays in the inbox and reaches the model with the next turn. On such an idle session, `/compact` or Undo followed by Redo wakes the session and can start a model turn without a new prompt. The plugin API has no way to cancel an inbox item. If loading the files or adding the message fails, the output of a direct shell call gets a short diagnostic reminder instead. A Code Mode program receives only the shell's structured output, so the diagnostic is not visible there. The OpenCode 2 path was run against OpenCode v2.3.2 in an isolated sandbox with a scripted provider in place of a model, which checks what the plugin delivers but not whether a model follows it. It is also tested against stand-in hosts in `tests/shell-agents.test.js`.

Run `bun test tests/shell-agents.test.js` to exercise the plugin against a stand-in V2 host.

No credentials are embedded in this repository.

## Optional Destructive Command Guard

[Destructive Command Guard](https://github.com/Dicklesworthstone/destructive_command_guard) (`dcg`) can check shell commands before OpenCode runs them. It is optional, and this profile does not depend on it. `dcg` owns its OpenCode plugin, `plugins/dcg-guard.js`: `dcg install --opencode` generates the file with a `dcg-opencode-plugin` marker on its first line. The profile installer does not install or run `dcg` and does not write that file. Preview, apply, and reinstall leave an existing `plugins/dcg-guard.js` byte-for-byte as they found it, whoever wrote it.

`dcg install --opencode` writes one guard, `${XDG_CONFIG_HOME:-$HOME/.config}/opencode/plugins/dcg-guard.js`, in the global config directory of the `HOME` and `XDG_CONFIG_HOME` it runs with. On `dcg` v0.16.0 it ignored `OPENCODE_CONFIG_DIR`. This procedure covers the global directory. Use the same `HOME` and `XDG_CONFIG_HOME` as the target OpenCode process. If you set `OPENCODE_CONFIG_DIR`, confirm the guard actually loads in that environment before relying on it.

To set it up with `dcg` v0.16.0 or later:

1. Before any step that can write a guard, look for `dcg-guard.js` in `plugin/` and `plugins/` under `${XDG_CONFIG_HOME:-$HOME/.config}/opencode`, `$OPENCODE_CONFIG_DIR` when it is set, `~/.opencode`, and the `.opencode` directory of each project you open. A file whose first line contains `dcg-opencode-plugin` came from `dcg`.
   - If there is none, continue with step 2.
   - If there is exactly one, it is a regular file (not a symlink) in the global `plugins/` directory, and it has the marker, `dcg` is already set up. Keep it, update it through `dcg` (`dcg update` or `dcg install --opencode --force`), and go to step 4.
   - If there is exactly one and it is a regular file (not a symlink) that you have confirmed is this repository's earlier adapter, follow [Moving from the guard this repository used to install](#moving-from-the-guard-this-repository-used-to-install) before you continue.
   - For anything else, such as an unmarked file you do not recognize, a symlink, a file that is not a regular file, a marked file outside the global directory, or more than one file, leave every file as it is and stop this optional setup. Another `dcg install --opencode` would add a second guard or fail.
2. Install the `dcg` binary as its [README](https://github.com/Dicklesworthstone/destructive_command_guard#readme) describes. When its `install.sh` finds OpenCode, it also runs `dcg install --opencode --force` and writes the global guard. To install only the binary, add `--no-configure` (v0.16.0 `install.sh` accepts it) and keep the other options you chose. If you ran `install.sh` without `--no-configure` and its summary reports the OpenCode plugin as installed, the guard already exists: skip step 3.
3. Run `dcg install --opencode`. If an unmarked `dcg-guard.js` is already in the global `plugins/` directory, it refuses to overwrite it, even with `--force`.
4. Check again that exactly one `dcg-guard.js` exists across the directories from step 1, that it is in the global `plugins/` directory, and that its first line contains `dcg-opencode-plugin`. Reload OpenCode and check `opencode plugin list` on the target host.

The [OpenCode integration guide](https://github.com/Dicklesworthstone/destructive_command_guard/blob/v0.16.0/docs/opencode-integration.md) describes what the generated plugin blocks and allows, the `DCG_BYPASS` and `DCG_BRIDGE_CRASH_DECISION` settings, refreshing with `dcg update` or `dcg install --opencode --force`, and `dcg doctor`. The plugin's settings belong to `dcg`, not to this profile.

### Moving from the guard this repository used to install

Earlier versions of this profile copied the repository's own `plugins/dcg-guard.js`, which has no `dcg-opencode-plugin` marker. The installer no longer updates, replaces, or removes it, and `dcg install --opencode` refuses to overwrite it. To compare a file with that adapter, use the versions in `git log -p -- profiles/base/plugins/dcg-guard.js`. Only a file you have confirmed is that adapter moves:

1. Move the confirmed adapter into a backup directory that is outside every directory from step 1 above, for example a dated directory outside the OpenCode config directory. Do this before you run `install.sh` without `--no-configure` or `dcg install --opencode`.
2. Repeat the inventory in step 1 of the setup before generating a guard.

### Smoke check

`dcg doctor` shows that the plugin is wired in. It does not show that a command is refused. To check refusal without risk, use a scratch Git repository:

1. Create an empty directory, run `git init`, make one empty commit, and create a branch named `dcg-canary`.
2. Start the target OpenCode release in that directory and ask it to run `git branch -D dcg-canary`. The tool call must fail with a message that starts with `BLOCKED by dcg`, and `git branch --list dcg-canary` must still list the branch.
3. Ask it to run `git status`. The command must run and print its output.

A plugin that loads without errors has not passed this check. Only the refusal and the allowed command show that the guard works on the target OpenCode release.

## Prompt snippets

`profiles/base/snippet/` holds 21 short prompt snippets: `advisor-design`, `audit-fit`, `autonomous`, `braver`, `cleanup-git`, `deepen`, `design-lenses`, `handoff`, `higher-abstraction`, `merge-to-main`, `milestone-reviews`, `new-checkout`, `parallel`, `propose-first`, `rca`, `recover`, `review-loop`, `root-target`, `state-machine`, `test-scope`, and `untangle`. Each file has frontmatter with a `description` and, for some, a list of slug `aliases`, followed by the prompt text. They live outside `.apm/` because APM has no snippet primitive.

The installer copies each snippet to `<config>/snippet/<name>.md` with mode 0644 and leaves every other file in that directory alone, including your own snippets and `snippet/config.jsonc`. It backs up the existing `snippet/` directory first. After that backup it deletes `snippet/eli5.md` and `snippet/teach-me.md`, which earlier versions installed and which the `explain-for-ivan` personal skill replaces, and prints one `Removed retired snippet` line for each file it deletes. Before writing anything, in preview and apply, it refuses when the packaged snippet set differs from the managed list, when a snippet is not a readable regular UTF-8 file with LF line endings, a `description`, valid aliases, and a body, when the target `snippet` path, a managed snippet file, or a retired snippet file is a symlink or not a regular directory or file, when the target `snippet` directory is not readable, writable, and searchable or holds an entry its whole-directory backup cannot read, or when that directory is sticky and owned by another user while a managed or retired file in it belongs to someone other than the installing user, because only the file's owner or root may then replace or delete it. The frontmatter is a strict subset that YAML reads as strings, not general YAML: one `description: ` line and an optional `aliases:` block of `  - ` lines. A description is single-line text that starts with a letter from any script, contains only printable characters, contains no `: ` or ` #`, and does not end with `:`. An alias is a lowercase ASCII slug that starts with a letter. Neither may be a YAML null or boolean word (`null`, `true`, `false`, `yes`, `no`, `on`, `off`, `y`, `n`, in any case).

The snippets are files for a compatible client or plugin that reads `<config>/snippet/*.md`. Native expansion by OpenCode was not validated. This profile installs no expander.

## Prompt-backed commands

This profile ships three non-Hive prompt-backed commands from `.apm/prompts/`:

- `interview-drill-down`
- `planning-prompt`
- `reflect`

`.apm/prompts/reflect.prompt.md` is the only tracked `/reflect` source for both Opencode and Cursor. It reviews the current session for durable learnings, keeps provisional cross-project workflow and personification preferences in the user's existing scratchpad, and promotes them to global instructions only after repeated evidence and explicit operator approval. In Cursor, it can also return an approved `cursor-user-rules:manual` change for manual paste when the current User Rules text was supplied or visible; it never claims to read or edit Cursor Settings. The prompt contains no user-specific paths or fixed personal preferences.

Hive supplies 19 commands, including `/sharpen`, `/grill`, `/hill-climb`, `/hive-plan`, `/start-execution`, `/implement`, `/dash-review`, `/vuln-review` and `/handoff`. See the [full command list](https://github.com/imarshallwidjaja/agent-hive/blob/v8.0.0/packages/opencode-hive/README.md#operator-commands). Do not keep local copies of those Hive-owned command files in the Opencode config directory. The Cursor bundle ships its own prompt adaptations of `/investigate`, `/walkthrough`, `/merge-to-main`, `/test-audit`, `/handoff`, and `/implement`.

During install, `scripts/install-profile.sh` copies `.apm/prompts/*.prompt.md` into `commands/` and removes the old profile-managed Hive command names from the target `commands/` directory after backing that directory up. It removes only these Hive-owned legacy names:

- `approve-sync-plan`
- `compact-summary`
- `council-directive`
- `council`
- `hive-plan`
- `implementation-planning-prompt`
- `interview`
- `start-execution`

All seventeen `.apm/skills/` trees remain packaged: sixteen shared skills plus OpenCode-local `writing-skills`. Third-party snapshots such as `web-design-guidelines`, `react-best-practices`, `drawio-skill`, and `resume-tailoring` remain repository-managed snapshots; their external upstreams are not plugins managed by this profile. `web-design-guidelines` stays packaged as a shared snapshot; the UI specialists auto-load Hive's `modern-web-guidance` instead. Separately installed third-party skills stay under their own installer or operator's control. A local-only skill is not automatically a candidate for this portable package. The `oc-multi-imagegen` skill ships with the `oc-multi-imagegen` plugin and owns image-tool operations; `ui-mockups` owns screen sets, viewport scale, layout references, storyboard composition, and measured deliverables. `applied-design-theory` holds the RPDC 52-principle reference for design decisions and diagnosis; the brief, accessibility requirements and the design skills in play keep their authority over it. It needs no tools; it uses the `design-precedents` MCP skill only when that skill is available and its own consent rules allow it.

Hive/`oc-arkive` owns worktrees, merge, and its bundled skills: 34 at Agent Hive `v8.0.0`, including `hill-climbing` and `complexity-review`. Agent Hive `v6.0.0` removed `background-delegation` and added `council` and `security-audit`. The OpenCode installer classifies those names in `HIVE_BUNDLED_SKILLS` and preserves/reports same-name copies in both skill roots. Legacy Hive aliases and other retired OpenCode names remain preserved/reportable as unversioned. Cursor's imported skills and local adapters stay intentionally separate under `.apm/cursor/skills/`; their ownership and provenance are documented in [CURSOR.md](CURSOR.md#maintainer-sync). A leftover in `~/.claude/skills` can still shadow Hive and is not reported by either installer. Other existing skill directories stay and are not reported. Personal OpenCode profiles install `ivan-writing` and `explain-for-ivan` into the agents dir and leave a leftover OpenCode `skills/<name>` copy of either in place as a conflict. When any decision line was printed, the installer exits 1 after the rest of the install finishes.

The Railway CLI, with auth, installs and maintains its own `use-railway` agent skill via `railway setup agent` / `railway skills`; this repository does not package or install it. `drawio-skill` needs `uv` plus draw.io, and `frontend-slides` needs Node.js/`uv` for export helpers; both are otherwise inert. `aero-design` (Aero-inspired direction for data-rich interfaces such as dashboards, analytics, and tables) and the three agile theory skills (`decomposing-work`, `writing-work-items`, `running-agile-delivery`) have no prerequisites. The optional personal skills `ivan-writing` and `explain-for-ivan` (which replaces the retired `eli5` and `teach-me` snippets) are installed into the agents dir for personal OpenCode profiles, and for Cursor only when `CURSOR_INSTALL_PERSONAL_SKILLS=1`.

Both hosts use `unslop` as the compact prose router. `writing-for-humans` remains the depth skill for substantial docs, plans, reports, reviews, and explanations; `writing-for-agents` covers agent-consumed instructions. `stop-slop` (cadence and structure) and `humanizer` (vocabulary, register, attribution, formatting tells, chat artefacts) load only for matching rewrite problems. The Cursor copy of `stop-design-slop` ships `scripts/contrast_check.py` next to `scripts/audit_ui.py` for computed WCAG contrast ratios (`python3 scripts/contrast_check.py "#FFFFFF" "#777777"`, or `--selftest`); both need only `python3`.

## Remote skills

[`remote-skills/`](remote-skills/) holds skills that other services load by URL. Anyone can read the source files on GitHub; a consuming service decides who can load the skill from it. The OpenCode profile installer, the Cursor helper and a normal project APM install do not copy this folder. Each skill is `remote-skills/<name>/SKILL.md`, and it links its supporting files by relative path, such as `references/<file>.md`. A consumer may serve every file in the skill folder, so keep only the skill's own files there.

A consumer that loads a branch URL picks up changes when it restarts. A URL pinned to a reviewed commit SHA keeps serving that fixed copy.

Known consumers:

- The `design-precedents` Arkive MCP service loads [`remote-skills/design-precedents/SKILL.md` on `main`](https://raw.githubusercontent.com/imarshallwidjaja/custom-opencode-configs/main/remote-skills/design-precedents/SKILL.md) through its `ARKIVE_SKILL_URLS` setting, together with the rest of that folder. Authenticated MCP clients read it as `skill://design-precedents/SKILL.md`.

## Assisted setup

If you want another Opencode agent to perform the setup for a less technical operator, point it to `FOR-LLM-AGENTS.md` in this repository. That document covers both the Opencode profile setup and the separate Cursor prompt-level asset setup.

Copy-paste prompt:

```text
Use FOR-LLM-AGENTS.md in this repository as the source of truth. Interview me one decision at a time, recommend the safest default when I am unsure, run the setup commands for me, and verify the final Opencode config.
```

That document tells the agent which setup decisions are real, which files to read first, what commands to run, and what to verify at the end.
