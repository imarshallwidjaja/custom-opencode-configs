# Migrating from OpenCode V1 to V2

`scripts/install-profile.sh` installs the OpenCode V1 profile, and it stays the only supported install for V1. For OpenCode V2.4.2 this repository ships a minimal Agent Hive setup that you assemble by hand into a V2 home: [Agent Hive on OpenCode V2.4.2](#agent-hive-on-opencode-v242) describes it. This guide also records what was tested about carrying conversation history from V1 to V2, gives a short rehearsal you can run on scratch data, and lists the checks a cutover needs. It contains no commands that change an existing V1 install.

## Existing installs come first

When the machine already runs OpenCode V1 or V2, read this before any other step:

- Installing the plugin with npm, staging the shared files, and downloading the V2 binary write only new scratch directories, so they can run while existing hosts keep running. Every other step writes a V2 home or opens a database, and the [Hard cutover checklist](#hard-cutover-checklist) orders those steps for a move from V1.
- A new, empty 2.4.2 `HOME` still shares the projects and their `.hive/` directories with the previous host. Quiesce and stop every previous writer of those projects before the first 2.4.2 start, and run the [Launch environment check](#launch-environment-check) before the first start or sign-in ([First start](#first-start)).
- V2 converts any V1 database it opens and deletes V1's event log ([How history moves](#how-history-moves)). Never run V2 against V1's database or data directory.
- OpenCode 2.4.2 changes a 2.3.2 native database in place on its first start, and starting 2.3.2 on a home that 2.4.2 has opened has not been tested. OpenCode 2.3.2 and 2.4.2 also migrate a 2.0.26 native database in place, and 2.0.26 cannot use the result.
- `oc-arkive@7.0.0` is qualified on V2 only on 2.4.2. A V2 host that stays on 2.3.2 keeps `oc-arkive@6.0.0`, and one that stays on 2.0.26 keeps `oc-arkive@5.3.0`, which does not activate on 2.3.2. Before any 2.4.2 command touches an older V2 home, follow [Upgrading an existing V2 host](#upgrading-an-existing-v2-host).

## Agent Hive on OpenCode V2.4.2

The V2 setup has two parts:

- `profiles/opencode-v2/opencode.json` is a native V2 config that loads `oc-arkive@7.0.0` and sets `experimental.subagent_depth` to `2`. With the default depth of 1, a subagent cannot start its own subagents; depth 2 lets a delegated `architect-planner` call its Scout, Investigator, plan-reviewer, approach-advisor and Hive Helper agents. Agent Hive does not set this value itself.
- Shared files from the V1 profile with the `shared` AGENTS profile: `agent_hive.json`, `AGENTS.md`, `skills/`, `commands/`, `snippet/`, `plugins/shell-agents.js`, and the shared canonical skills. The V1 installer stages them in a private scratch home, and a fixed list of them is copied into the V2 home.

The setup covers Agent Hive only. It leaves out the V1 `opencode.json` settings (provider timeouts, `small_model`, the compaction agents, `disabled_providers`, `snapshot`, `autoupdate`, and the disabled `explore` agent), the `oc-multi-imagegen` and `arkive-compact` plugins, `tui.json`, the optional MCP bundles, the context-improved overlay, the personal AGENTS profiles and their skills, and the `cymbal` hook. None of those was checked on V2 with this profile. Add them later only as native V2 settings that you check on the V2 host.

### V2 home

Give the V2 host a new, empty `HOME` of its own, and leave its `XDG_*` variables unset or point them inside that `HOME`. Run every V2 process with that environment: the TUI, the managed service, `opencode serve`, and `opencode auth login`. This is the recommended setup, and the only one this guide describes step by step.

- The separate `HOME` also separates Agent Hive's own config. Agent Hive reads `$HOME/.config/opencode/agent_hive.json` and ignores `XDG_CONFIG_HOME`, so a V2 host with its own `HOME` reads its own copy.
- A separate `HOME` is required when the V1 and V2 hosts run different `oc-arkive` releases, such as V1 on 6.0.0 and V2 on 7.0.0. Both hosts would otherwise read the same `agent_hive.json`, which is written for one release, and a release before 5.2.0 does not honor the native locks a current host takes on that file ([Agent Hive operator guide](https://github.com/imarshallwidjaja/agent-hive/blob/v7.0.0/docs/OPERATOR-GUIDE.md#upgrade)).
- Upstream observed V1 1.18.30 rejecting V2's database when both shared one `HOME` with default `XDG_*` directories ([Agent Hive operator guide](https://github.com/imarshallwidjaja/agent-hive/blob/v7.0.0/docs/OPERATOR-GUIDE.md#switching-opencode-hosts-and-rollback)). This repository has not tested a V2 host that shares `HOME` with V1, even with separate `XDG_*` directories.

### Config and runtime pieces

Each piece of the setup lives in a different place, and each is changed separately:

| Piece | Location | Owner |
| --- | --- | --- |
| Plugin code | a dedicated npm install directory, such as `.local/share/oc-arkive/7.0.0` in the V2 `HOME`, outside every config directory and repository | `npm install oc-arkive@7.0.0` |
| Plugin entry and its options | the `plugins` entry in the V2 `opencode.json` | this template, plus the absolute path of that install |
| Hive roles, models, councils and skills | `$HOME/.config/opencode/agent_hive.json` of the `HOME` the V2 host runs with, whatever `XDG_CONFIG_HOME` says | `profiles/base/agent_hive.json` |
| Server password for an explicit server | the environment of the server and client processes | the operator; never in config |

The template points `plugins` at the absolute `dist` directory of the npm install, as the [Agent Hive v7.0.0 plugin README](https://github.com/imarshallwidjaja/agent-hive/blob/v7.0.0/packages/opencode-hive/README.md#opencode-v2) prescribes. In the 2.3.2 smoke run, OpenCode refused a file path there: an entry naming `dist/index.js` logged `configured plugin path must be a directory`, and no Hive agent or command was registered. Upstream documents only a package that plain npm has already installed; OpenCode resolving `oc-arkive` from the registry at first use was not part of its qualification, so the template does not use a package name.

### Session reader and Code Mode

Agent Hive reads live session state on V2 through a session reader. These operations need it:

- session-history reads, such as `hive_task_trace` and `hive_task_trace_content`
- `hive_background_status`, for the jobs and active executions of running children and for the settlement of one child
- `hive_background_cancel` on a child with no active execution, which reads that child's settlement
- every continuation of a child with `sessionID`, which Hive refuses until the child's whole session tree has settled

Without a working reader, history reads and continuations fail with a read-access code such as `not_configured`, and `hive_background_status` still lists the children but marks none of them as settled. A fresh dispatch needs no reader.

The template sets no `server` option, so Hive uses the managed local service: it reads the official service registration file and accepts it only when the registration names the OpenCode process that loaded the plugin, at a numeric loopback URL. Agent Hive documents this for the managed background service, as started with `opencode serve --service`; this repository has not checked the reader on a TUI-started service. Any other host process, such as a separately started `opencode serve`, gets `not_configured` from the reader until its `plugins` entry names the server:

```json
{
  "package": "/absolute/install/node_modules/oc-arkive/dist",
  "options": { "server": { "url": "http://127.0.0.1:4096", "passwordEnv": "OPENCODE_SERVER_PASSWORD" } }
}
```

`passwordEnv` names an environment variable for Hive's reader; the password itself never goes into config. It does not configure OpenCode's own server authentication. With the `server` option, start that server with the password in its environment under the variable `passwordEnv` names, because the plugin runs inside the server process. When `passwordEnv` names a custom variable, the server process also needs the same password under `OPENCODE_PASSWORD` (or legacy `OPENCODE_SERVER_PASSWORD`) for native authentication. Every client that connects to the server needs the same password under `OPENCODE_PASSWORD` (or `OPENCODE_SERVER_PASSWORD`) in its own environment. Trusted tool subprocesses can inherit a custom credential variable from the server environment. The plugin README's [Options](https://github.com/imarshallwidjaja/agent-hive/blob/v7.0.0/packages/opencode-hive/README.md#options) section covers the identity checks and this exposure.

The template keeps Hive's default `readTransport: "codemode"`. Nine Hive reads then run inside Code Mode as `tools.hive.<name>`, which needs the `execute` tool. If your permissions deny `execute` to Hive roles, add `"readTransport": "direct"` to the plugin entry's `options`. Avoid a global `"*": "allow"` rule: a permission rule makes a tool visible but does not grant a Hive operation, which Hive still refuses at call time. With 7.0.0, Hive leaves out of each ordinary turn and compaction the tools it refuses an agent for every input, but a tool refused only for some inputs stays visible.

### Assembling the V2 config

Prerequisites: OpenCode v2.4.2 (`opencode --version` prints `opencode v2.4.2`), Node.js with npm, `jq`, `python3`, and this repository's clone. Run the commands from the repository root in `bash`. Replace each `<...>` placeholder, angle brackets included, with an absolute path:

- `<install>`: a new, empty directory for the plugin install.
- `<v2home>`: the `HOME` the V2 host runs with, as [V2 home](#v2-home) describes.
- `<v2config>`: the V2 host's OpenCode config directory, `<v2home>/.config/opencode` unless the V2 host sets `XDG_CONFIG_HOME`.

Steps 1 to 3 write only `<install>` and a new scratch directory, so they can run while existing hosts keep running. Do not place the native V2 `opencode.json` in a config directory that a V1 host reads, because V1 would then load it in place of its own.

1. Install the plugin into a new, empty `<install>` with npm isolated from your own npm setup, and check it:

   ```bash
   (
     set -eu
     mkdir -p "$(dirname "<install>")"
     mkdir "<install>"
     npmtmp="$(realpath "$(mktemp -d)")"
     mkdir -m 700 "$npmtmp/home"
     echo "npm scratch: $npmtmp"
     cd "<install>"
     env -i PATH="$PATH" HOME="$npmtmp/home" \
       NPM_CONFIG_CACHE="$npmtmp/npm-cache" NPM_CONFIG_USERCONFIG="$npmtmp/user.npmrc" \
       NPM_CONFIG_GLOBALCONFIG="$npmtmp/global.npmrc" \
       npm --prefix "$PWD" install oc-arkive@7.0.0 --no-audit --no-fund
     test -f "<install>/node_modules/oc-arkive/dist/index.js"
     jq -r .version "<install>/node_modules/oc-arkive/package.json"
   )
   ```

   The block runs in a subshell with `set -eu`, so it stops at the first failed command even in an interactive shell without errexit. `mkdir "<install>"` fails when the directory already exists, so the install always starts empty. `env -i` drops inherited `npm_config_*` variables, and the scratch `HOME`, cache and two config paths keep npm away from your user and global `.npmrc`, cache and logs; npm writes its logs under the printed scratch directory's `npm-cache`. The two config files do not need to exist, but their names must differ, because npm rejects identical user and global config filenames, so do not point both at `/dev/null`. `--prefix "$PWD"` keeps the install in `<install>`: without it, npm installs into the nearest ancestor directory that holds a `package.json` or `node_modules`, even under `env -i`. If you need a registry or proxy setting, add a line before `cd` that writes only that setting into `"$npmtmp/user.npmrc"`. The block must end by printing `7.0.0`. On any failure, stop and do not continue to step 2.
2. Stage the shared files with the V1 installer in a private scratch home:

   ```bash
   stage="$(realpath "$(mktemp -d)")"
   mkdir -m 700 "$stage/home"
   env -i PATH="$PATH" HOME="$stage/home" \
     XDG_CONFIG_HOME="$stage/home/.config" XDG_DATA_HOME="$stage/home/.local/share" \
     XDG_STATE_HOME="$stage/home/.local/state" XDG_CACHE_HOME="$stage/home/.cache" \
     OPENCODE_CONFIG_DIR="$stage/config" AGENTS_SKILLS_DIR="$stage/agents-skills" \
     OPENCODE_AGENTS_PROFILE=shared OPENCODE_AGENTS_MODE=install \
     ./scripts/install-profile.sh --apply
   ```

   `env -i` drops every inherited variable except `PATH`, so a selector exported in your shell cannot change the result, and the fixed values select the `shared` profile and a full `AGENTS.md`. Every write lands under `$stage`, including writes by tools the installer calls: when `cymbal` is on `PATH`, its hook adds `plugins/cymbal-opencode.js` to the staged config, and step 3 leaves that file out. The installer must exit 0 and print `Installed AGENTS profile: shared`. It also warns that Agent Hive does not read the staged `agent_hive.json`; that is expected, because step 4 places that file.
3. Build the files to publish from a fixed list, with the V2 template in place of the V1 `opencode.json`:

   ```bash
   pub="$stage/publish"
   mkdir -p "$pub/config/plugins"
   for item in AGENTS.md commands skills snippet; do cp -a "$stage/config/$item" "$pub/config/"; done
   cp -a "$stage/config/plugins/shell-agents.js" "$pub/config/plugins/"
   jq --arg dist "<install>/node_modules/oc-arkive/dist" '.plugins[0].package = $dist' profiles/opencode-v2/opencode.json > "$pub/config/opencode.json"
   cp -a "$stage/config/agent_hive.json" "$pub/agent_hive.json"
   cp -a "$stage/agents-skills" "$pub/agents-skills"
   ls "$pub/config/plugins"
   ```

   The last command must print only `shell-agents.js`. The V1 `opencode.json`, `tui.json`, the Cymbal hook and every other staged file stay out of `$pub`.
4. Copy `$pub` into the V2 home. For a new, empty home, first check that none of the destinations exists; the loop prints nothing when they are all free:

   ```bash
   for path in "<v2config>" "<v2home>/.config/opencode/agent_hive.json" "<v2home>/.agents/skills"; do test ! -e "$path" || echo "exists: $path"; done
   ```

   Only when the loop printed nothing, copy the files:

   ```bash
   mkdir -p "<v2config>" "<v2home>/.config/opencode" "<v2home>/.agents/skills"
   cp -a "$pub/config/." "<v2config>/"
   cp -a "$pub/agent_hive.json" "<v2home>/.config/opencode/agent_hive.json"
   cp -a "$pub/agents-skills/." "<v2home>/.agents/skills/"
   ```

   `agent_hive.json` goes to one place, `$HOME/.config/opencode` of the V2 `HOME`, even when `<v2config>` is another directory.

   For a home that already holds OpenCode files, do not run those commands. Stop every host that uses the home, back up each destination, and merge `$pub` in by hand, file by file. The installer's skill checks in step 2 ran only on the empty scratch roots, so they did not see this home's skills. Before copying, list `<v2config>/skills`, `<v2home>/.agents/skills` and `<v2home>/.claude/skills`, and compare the names with the `HIVE_BUNDLED_SKILLS`, `OPENCODE_RETIRED_SKILLS` and `SHARED_SKILLS` arrays in `scripts/install-profile.sh`. A directory with a Hive-bundled name makes OpenCode skip Hive's copy, and a retired name is no longer maintained by this repository. Decide each match with the operator. Also review the home's `plugins/` directory and its `opencode.json` for plugins and settings this setup does not include.
5. Check the launcher as [Launch environment check](#launch-environment-check) describes, then start and sign in as [First start](#first-start) describes, after the conditions there are met.

To update the plugin later, `cd` into the same `<install>` directory and run `npm --prefix "$PWD" install oc-arkive@<version> --no-audit --no-fund` with the isolated environment from step 1, then restart the host process. A restart before the install changes keeps the old version running.

### Launch environment check

Run this check before the first start of the V2 host and before `opencode auth login` on the V2 home, including the private import server of a cutover. It needs only the V2 binary and the planned environment, so it has no other prerequisite in this guide.

1. Build a clean launcher command. Start from `env -i`, pass `PATH`, set `HOME` to the V2 home, and set each `XDG_*` variable only if you chose a value inside that `HOME`. Pass no inherited OpenCode override, especially `OPENCODE_DB`: `opencode debug paths` reports an inherited absolute `OPENCODE_DB` even when `HOME` and `XDG_*` point at the new home, and `env -i` drops it so the new home's database is selected. In the commands below, `<opencode>` is the absolute path of the 2.4.2 executable this launcher runs.
2. From that exact launcher, print the paths:

   ```bash
   env -i PATH="$PATH" HOME="<v2home>" "<opencode>" debug paths
   ```

   Add the same `XDG_*` values your launcher sets, and nothing else.
3. Resolve each printed path except `tmp` with `realpath -m "<path>"`, because `debug paths` prints paths as configured, without resolving links. The resolved `home` path must equal `realpath -m "<v2home>"` exactly, and every other resolved path must be inside it.
4. Compare the resolved V2 database and its config, data, state and cache roots with those of every previous host that used these projects, recorded through that host's own launcher as the first item of [Recovering history for a V2 install already in use](#recovering-history-for-a-v2-install-already-in-use) describes. The databases must be different files and no V2 root may equal or contain an old root, or the reverse. Different canonical names can still be hard links to one file: when both database files exist, `test "<old db>" -ef "<V2 db>"` must fail.
5. Stop on any mismatch, and do not start the host or sign in.

Use that launcher command, with the same environment, for every later V2 process: `opencode auth login`, the managed service, `opencode serve`, and the TUI.

### First start

Start the V2 host on this home only when all of these conditions hold:

- Every previous writer of the projects and shared Hive config this host will use is quiesced and stopped. This applies even when the 2.4.2 `HOME` is new and empty, because the projects and their `.hive/` directories are shared. Finish or abandon live Hive workers on the old host, then stop it, its workers and their Git children, anything that restarts them, and every VS Code instance with the Agent Hive companion that can write those projects, and confirm with `pgrep -af opencode`. Check whether the pre-5.2 condition in [README.md](../README.md#updating-an-existing-install) applies; when it does, handle the legacy lock files as that item describes before the first start, and keep the `.hive/.operation-locks/` files and interrupted-operation markers for step 4 below.
- The [Launch environment check](#launch-environment-check) passed for the exact launcher you will use.
- In a cutover from V1, the private import of every session you carry is complete ([Hard cutover checklist](#hard-cutover-checklist) step 5).
- The home has not been opened by an older V2 release, or [Upgrading an existing V2 host](#upgrading-an-existing-v2-host) step 2 is done.

Then:

1. Sign in to the OpenAI provider with the V2 binary and the checked launcher, because `agent_hive.json` pins its roles to `openai/gpt-6.1-sol` and `openai/gpt-6.1-terra`.
2. Start or restart the long-lived host process, such as the managed service (`opencode service restart`) or an `opencode serve` process. Restarting a client attached to it does not reload the plugin. Send a new message in each existing session before it uses Hive tools.
3. Check the result. `/sharpen`, `/council`, and the other Hive commands are listed and `/council-directive` is not, and a primary agent calling `hive_councils_list` resolves the `decision` council. Before the first council, check the resolved roster that way.
4. When the pre-5.2 condition applied, run the guarded recovery with `hive_worktree_recover` in a primary session before any ordinary worktree mutation, as README [step 7](../README.md#updating-an-existing-install) and the tagged [Agent Hive upgrade guidance](https://github.com/imarshallwidjaja/agent-hive/blob/v7.0.0/docs/OPERATOR-GUIDE.md#upgrade) describe.

### Upgrading an existing V2 host

An existing V2 host runs OpenCode 2.3.2 with `oc-arkive@6.0.0`, or 2.0.26 with `oc-arkive@5.3.0` at most. The move to 2.4.2 changes its native database in place ([Agent Hive operator guide](https://github.com/imarshallwidjaja/agent-hive/blob/v7.0.0/docs/OPERATOR-GUIDE.md#switching-opencode-hosts-and-rollback)):

- On its first start, 2.4.2 adds a `machine` table and a unique index on its `key` column. Starting 2.3.2 on a home that 2.4.2 has opened has not been tested. A home that 2.4.1 has already opened runs no new migration.
- A 2.0.26 home also goes through the 2.3.2 migration, which moves background-job records into a new table and deletes the old keys that 2.0.26 reads for job recovery. 2.0.26 cannot use the result.

Plan the rollback before the upgrade:

1. Finish or deliberately abandon live Hive workers on the old host. Then stop its sessions, its service or `opencode serve` process, and anything that restarts them, and confirm with `pgrep -af opencode`. Do this before any 2.4.2 command runs with that home, and treat every such command as able to open its database, including `opencode auth login`.
2. Keep the old home untouched. Either give 2.4.2 a new home assembled as above, which is the recommended route, or copy the whole old `HOME` with its `XDG_*` config, data and cache directories while the host is stopped.
3. Install `oc-arkive@7.0.0` into a new `<install>` directory for 2.4.2 as [Assembling the V2 config](#assembling-the-v2-config) step 1 describes, and keep the old install for rollback.
   - On a copied old home, the copy keeps the old config. Merge the 7.0.0 files from `$pub` into it as step 4 there describes for a home that already holds OpenCode files. Then, in the copy's `opencode.json`, change only the `package` field of the `oc-arkive` `plugins` entry to `<install>/node_modules/oc-arkive/dist`, keeping that entry's `options`, such as `server` or `readTransport`, and every other entry and setting. Leave the old install directory in place for rollback. Read the result back:

     ```bash
     jq -r '.plugins[] | if type == "object" then .package else . end' "<v2config>/opencode.json"
     jq -r .version "<install>/node_modules/oc-arkive/package.json"
     ```

     The first command must list exactly one `oc-arkive` entry, naming `<install>/node_modules/oc-arkive/dist`, and the second must print `7.0.0`.
4. Update custom instructions and scripts for the `oc-arkive` 7.0.0 changes that [README.md](../README.md#updating-an-existing-install) lists. From a release before 6.0.0, also apply the 6.0.0 changes listed there.

Rolling back has not been exercised end to end. Before you stop the 2.4.2 host, while it still runs 7.0.0, follow [Rolling back to 6.0.0](https://github.com/imarshallwidjaja/agent-hive/blob/v7.0.0/docs/OPERATOR-GUIDE.md#rolling-back-to-600): `oc-arkive` 6.0.0 cannot read, edit or clear a session or feature constraint register over 8,000 UTF-16 code units, and 7.0.0 accepts up to 16,000. Upstream documents a rollback from 7.0.0 to 6.0.0 only. `oc-arkive` 5.3.0 has the same 8,000-unit limit, so make the same checks before a rollback to 2.0.26. Then quiesce and stop the 2.4.2 host as in step 1, and switch back to the untouched old home or restore its copy:

- For 2.3.2, point its `plugins` entry at the kept `oc-arkive@6.0.0` install, or run `npm install oc-arkive@6.0.0` in the install root that entry names, and start 2.3.2.
- For 2.0.26, point its `plugins` entry at an `oc-arkive@5.3.0` install and start 2.0.26. Never start 2.0.26 on a home that 2.3.2 or 2.4.2 has opened.

Conversations and background jobs that started under 2.4.2 stay in that home. The session bindings 2.4.2 recorded in `.hive/runtime/opencode-v2/sessions.json` record dispatches, not running workers, so treat those sessions as work that may have ended.

### Smoke run on OpenCode 2.4.2

One smoke run assembled the config into a scratch `HOME` with an earlier form of steps 1 to 4, written before the npm isolation and the launch environment check were added, so it did not run the current numbered steps word for word. It ran the host there with no `XDG_*` variables set, no credentials and no provider sign-in. It used the official v2.4.2 `opencode-linux-x64.tar.gz`, checked against the release `SHA256SUMS`, and `oc-arkive@7.0.0` from npm, whose registry `gitHead` is the `v7.0.0` tag commit `c132afa648c92f821fd7ab51f28cc0f4b92e0ee2`. `opencode debug paths` placed every path except `tmp` inside the scratch `HOME`. A private `opencode serve` on `127.0.0.1` with a random password reported version `2.4.2`.

The server log showed a `loading plugin` event for `plugins/shell-agents.js` and for the `oc-arkive` `dist` directory, and no server warning or error lines. The API's plugin listing showed both as `active`. The agent, command and skill listings came back empty when read right after the server first answered; read again after the plugins had loaded, they showed:

- every Hive role and all sixteen custom agents from `agent_hive.json` registered as agents, with `forager-qa` on `forager-investigator`'s `openai/gpt-6.1-sol` at `high`
- the 18 Hive commands, including `/sharpen`, and the three repository commands, without `/council-directive`
- all 34 bundled Hive skills, including `black-box-testing` and `sharpening`, beside the profile's own skills
- `experimental.subagent_depth` set to `2` in the loaded config document

The run did not send a prompt or call a model, so it did not exercise any Hive tool, Code Mode reads, the session reader, a shell call through `shell-agents.js`, or model routing. It did not cover an upgrade from 2.3.2 or 2.0.26, a rollback, a V2 host that shares `HOME` with V1, macOS or Windows, or the plugins and settings the setup leaves out.

A separate credential-free run installed the V1 profile into a scratch `HOME` and started OpenCode 1.18.30 with `opencode serve`. The host fetched `oc-arkive@7.0.0` into its own cache, listed `/sharpen` among the 18 Hive commands, registered every Hive role and custom agent, and logged no warning or error lines. It sent no prompt.

### Smoke run on OpenCode 2.3.2

This section is a historical record of the 2.3.2 release. Its steps and config were those of that release, with `oc-arkive@6.0.0`, and the current 2.4.2 setup above does not repeat them. One smoke run followed that release's steps 1 to 4 in a scratch `HOME` with every `XDG_*` directory inside it, no credentials and no provider sign-in. It used the official v2.3.2 `opencode-linux-x64.tar.gz`, checked against the release `SHA256SUMS`, and `oc-arkive@6.0.0` from npm, whose `gitHead` is the `v6.0.0` tag commit `6f2546d47b1698a8a2be84beca81d413a7476929`. A private `opencode serve` on `127.0.0.1` with a random password reported version `2.3.2`. The run used an earlier form of steps 2 to 4. A later run of the 2.3.2 instructions for steps 2 to 4 as they stood at that time, with the same plugin install, produced byte-identical config files and shared skills; the earlier form had also copied an empty `agents/` directory.

The server log showed a `loading plugin` event for the `oc-arkive` `dist` directory and for `plugins/shell-agents.js`, and no warning or error lines. The API's plugin listing returned an empty list, so it does not show which plugins loaded. The API then showed:

- every Hive role and all sixteen custom agents from `agent_hive.json` registered as agents, with `forager-qa` on `forager-investigator`'s `openai/gpt-6.1-sol` at `high`
- the 17 Hive commands and the three repository commands, without `/council-directive`
- the 32 bundled Hive skills, including `council` and `security-audit`, beside the profile's own skills
- `experimental.subagent_depth` resolved to `2`

The run did not send a prompt or call a model, so it did not exercise any Hive tool, Code Mode reads, the session reader, a shell call through `shell-agents.js`, or model routing. It did not cover OpenCode V1 with `oc-arkive@6.0.0`, an upgrade from 2.0.26, a V2 host that shares `HOME` with V1, macOS or Windows, or the plugins and settings the setup leaves out.

### Destructive Command Guard on V2

This repository no longer installs a `dcg-guard.js` plugin. The adapter it used to install supports the V1 plugin interface only and does not check shell commands on V2. Destructive Command Guard now owns `plugins/dcg-guard.js` through `dcg install --opencode` (see [Optional Destructive Command Guard](../README.md#optional-destructive-command-guard)). One smoke run in a scratch home ran stock OpenCode 2.3.2 with no profile installed, the plugin generated by `dcg` v0.16.0, a scripted model provider, and a harmless custom `dcg` block rule. A direct `shell` tool call that matched no rule ran. A call that matched the custom rule ended with `BLOCKED by dcg` and did not run. That run did not cover this profile, other OpenCode or `dcg` versions, Code Mode, or background commands, and a V2 host still needs the README smoke check on its target OpenCode release before it relies on the guard.

## How history moves

V2 converts V1 sessions inside the database file it opens on its first start. The conversion ([`v1-migration.bun.ts`](https://github.com/anomalyco/opencode/blob/v2.4.2/packages/core/src/database/v1-migration.bun.ts)) writes V2 tables into that file and deletes V1's event log. Its source and the session import and export source ([`transfer.ts`](https://github.com/anomalyco/opencode/blob/v2.4.2/packages/core/src/session/transfer.ts)) are byte-identical in 2.3.2 and 2.4.2: both files have the same Git blob at the two release tags. V2 must therefore never start on V1's own database. The tested route lets V2 convert a private copy, exports the chosen sessions with `opencode session export`, and imports them into the destination V2 store with `opencode session import` ([CLI commands](https://opencode.ai/docs/cli/commands)).

## Tested results

Synthetic rehearsals on one Linux machine used V1 1.19.0, V2 2.3.2, a parent session and its child, and no real data. They have not been repeated on 2.4.2. They showed:

- A SQLite online backup (`.backup`) of the V1 database included a change that was still only in the `-wal` file. The V1 database and `-wal` file kept the same SHA-256 hashes through backup, conversion and import.
- V2 converted the copy. Both sessions kept their IDs and parent link, and all four message texts survived.
- Exports from the converted copy imported into a separate V2 store, parent first. Each re-export matched its export except `info.time.updated`, which import sets to the import time ([`transfer.ts`](https://github.com/anomalyco/opencode/blob/v2.3.2/packages/core/src/session/transfer.ts)). A session that already existed in that store, with a queued input, exported identically before and after.
- Importing a V1 export file directly fails with `Bad Request`, because V2 rejects the V1 shape (the error named the missing `info.cost`).
- Importing a child before its parent fails with `Not Found`.
- Importing an ID that already exists prints `Session already exists`, changes nothing and exits 0, even when the stored history differs. Only a content comparison shows whether the two match.
- `--directory` with another project path imports the session into that project with a new `location` and `projectID`.
- The migration status reports `completed` even for a store with no V1 data, so check each session itself.

Not tested: real or large databases, attachments and media, tool calls and their output, compacted sessions, continuing a converted conversation with a model, real launchers and services, existing V2 stores in daily use, operating systems other than Linux, and rollback. The conversion source also shows that rows which fail to decode are skipped with a `Skipped V1 migration row` warning, attachments not stored inline become an `[Attachment unavailable after migration: ...]` note, and tool output V1 had compacted becomes `[Old tool result content cleared]`.

## Rehearsing on scratch data

Use a disposable V1 database with synthetic sessions, such as a parent and child whose messages you know. Stop that disposable V1 instance and anything that restarts it before taking the backup. Do not use your regular V1 database or config for this rehearsal.

Command conventions: replace each `<...>` placeholder, angle brackets included, with your value, and keep the surrounding quotes. Use a scratch path made only of letters, digits, `/`, `.`, `-` and `_`, so the single quotes inside the SQLite `.backup` command stay valid. The commands need `bash`, `sqlite3`, `jq`, `pgrep` and `realpath`, in `/usr/bin` or `/bin`.

1. Create the scratch directory with `realpath "$(mktemp -d)"` and use its output as `<scratch>`. Then run `mkdir -m 700 "<scratch>/home" "<scratch>/work" "<scratch>/exports"`. Confirm that no ancestor of `<scratch>` contains `opencode.json`, `opencode.jsonc` or `.opencode/`. Stop if system-managed OpenCode config loads plugins, because a clean shell cannot switch it off.
2. Download the 2.4.2 build for your platform from the [v2.4.2 release](https://github.com/anomalyco/opencode/releases/tag/v2.4.2), check it against `SHA256SUMS`, and extract the executable to `<scratch>/opencode-v2.4.2`. The command literals in this rehearsal name 2.4.2 and expect 2.4.2 output, so use them only with that release. The [Tested results](#tested-results) above came from 2.3.2 and remain a historical record that was not repeated on 2.4.2. Keep it off `PATH`, and do not run the V2 installer, which replaces the V1 binary ([official migration guide](https://opencode.ai/docs/migrate-v1)).
3. In the disposable V1 environment, run `opencode db path` through the launcher that created the fixture, then run `realpath -e "<printed path>"`. Verify that the result is inside the disposable V1 data directory before recording it as `<V1 db>`. Stop if this is your regular database or the fixture's writers have not stopped.
4. Copy it. `.backup` overwrites an existing destination without asking, so the first test must succeed: `test ! -e "<scratch>/v1-copy.db" && sqlite3 -readonly "<V1 db>" ".backup '<scratch>/v1-copy.db'"`. Never copy `opencode.db` or its `-wal` and `-shm` files by hand.
5. Check the copy. `sqlite3 -readonly "<scratch>/v1-copy.db" 'PRAGMA integrity_check'` must print `ok`, and `realpath -e "<scratch>/v1-copy.db"` must print a path inside `<scratch>` that differs from `<V1 db>`. Note the session IDs to carry and each child's parent: `sqlite3 -readonly "<scratch>/v1-copy.db" 'SELECT id, parent_id, title FROM session'`.
6. Open a clean conversion shell. `env -i` drops every inherited variable, including V1's overrides and credentials: `cd "<scratch>/work" && env -i PATH=/usr/bin:/bin HOME="<scratch>/home" XDG_CONFIG_HOME="<scratch>/src/config" XDG_DATA_HOME="<scratch>/src/data" XDG_CACHE_HOME="<scratch>/src/cache" XDG_STATE_HOME="<scratch>/src/state" OPENCODE_DB="<scratch>/v1-copy.db" bash --noprofile --norc`
7. Check before the first start. `"<scratch>/opencode-v2.4.2" --version` must print `opencode v2.4.2`. In `"<scratch>/opencode-v2.4.2" debug paths`, `db` must be `<scratch>/v1-copy.db`, and every other path except `tmp` must be inside `<scratch>`. These paths are printed as configured, without resolving links, so also run `realpath -m "<path>"` on each one and compare the result. Stop on any difference.
8. Set a password for this shell only: `export OPENCODE_PASSWORD="$(head -c 32 /dev/urandom | base64)"`. Start the server and note its process ID: `"<scratch>/opencode-v2.4.2" serve --hostname 127.0.0.1 --port <port> > "<scratch>/serve.log" 2>&1 & echo $!`
9. Confirm you reached that server. `"<scratch>/opencode-v2.4.2" api --server http://127.0.0.1:<port> get /api/info` must show `"version":"2.4.2"`, the process ID from step 8 and `http://127.0.0.1:<port>`. Give every client command `--server`, because without it V2 starts its background service. Stop on a connection or password error. Another process may own the port, and `serve.log` shows why the server failed.
10. Wait until `"<scratch>/opencode-v2.4.2" api --server http://127.0.0.1:<port> get /api/experimental/migration/v1` prints `{"status":"completed"}`. Export each session: `"<scratch>/opencode-v2.4.2" session export --server http://127.0.0.1:<port> <id> > "<scratch>/exports/<id>.json"`
11. Check each export. `jq -c '{id: .info.id, parentID: .info.parentID, directory: .info.location.directory, messages: (.messages | length)}' "<scratch>/exports/<id>.json"` must show the expected parent and project. `jq -r '.messages[] | [.type, (.text // (.content[]? | select(.type == "text") | .text))] | @tsv' "<scratch>/exports/<id>.json"` prints the user and assistant texts to read.
12. Optionally rehearse the import into a second fresh store. Stop the server with `kill <pid>`, confirm `pgrep -af opencode-v2.4.2` prints nothing, and `exit`. Open the step 6 shell again with `src` replaced by `dst` and without `OPENCODE_DB`, repeat steps 7 to 9 (now `db` must be inside `<scratch>/dst`), then import parents before children. V2 loads a project's config and plugins when it serves that directory, so import into the scratch working directory instead of a real project: `"<scratch>/opencode-v2.4.2" session import --server http://127.0.0.1:<port> --directory "<scratch>/work" "<scratch>/exports/<id>.json"`. Export each session again to `"<scratch>/<id>-check.json"` and compare, ignoring the fields the new directory and the import change: `jq -n --slurpfile a "<scratch>/exports/<id>.json" --slurpfile b "<scratch>/<id>-check.json" '($a[0] | del(.info.time.updated, .info.location, .info.projectID)) == ($b[0] | del(.info.time.updated, .info.location, .info.projectID))'` must print `true`.
13. Stop the server with `kill <pid>`, confirm `pgrep -af opencode-v2.4.2` prints nothing, and `exit` the clean shell so the password goes with it.

## Recovering history for a V2 install already in use

If you already run V2, the same staging conversion and export/import can recover selected V1 sessions. It was tested only on scratch stores. This guide gives no command for it, because the paths depend on how each install is launched. Before any real recovery, the operator checks each item by hand and stops at the first one that cannot be verified:

- For V1 and V2 separately, read every launcher and service unit and record the environment it sets and the canonical database, config, data, state and cache paths. Treat aliases, functions and wrapper scripts as code to read, not as binaries. Resolve each effective path with `realpath`, including the database file itself. Stop if the roots overlap or the database paths refer to the same file. Different canonical names can still be hard links to one file; on Linux, `test "<V1 db>" -ef "<V2 db>"` detects this when both files exist.
- Stop every writer of both installs, disable anything that restarts them, and confirm with `pgrep -af opencode`.
- Back up both databases separately with `.backup`, including a V2 database with no sessions, together with each install's effective config and its credential and state roots.
- Run the conversion only on a staging copy, as in the rehearsal. V2 never starts on the original V1 database.
- Prepare a separate clean shell using only the recorded V2 launch settings, without inherited V1 overrides such as `OPENCODE_DB` or provider credentials. Before starting the server, run the [Launch environment check](#launch-environment-check) from that shell. The resolved paths must match the recorded V2 paths and pass the separation check above. For the private import server, set a fresh `OPENCODE_PASSWORD` just for that server and its clients. Confirm its process ID, URL and version before importing.
- Import parents before children, then compare each session's directory, parent and messages with its export.
- On `Session already exists` with different content, keep both histories. Never replace or overwrite either database.
- When you finish or stop the recovery, stop the private import server and confirm its process exited. Then leave the clean shell before resuming normal V2 use.

## Hard cutover checklist

Use this to move Agent Hive work from a V1 host to the V2 setup above. Each role stops at its boundary, and the steps run in order:

1. **V1 agent, in a V1 session.** Finish or stop every Agent Hive worker; a worker is stopped only when it has a terminal result. Record task reports and handoffs through the Hive tools. Write a private cutover note, outside any repository and without secrets, listing each project's checkout path, selected Hive feature, session constraints to keep, the session IDs whose history matters with each child's parent, and the `oc-arkive` release the V1 host runs. Hand off and leave the host running.
2. **Operator or external agent, while V1 still runs.** Do only scratch preparation: download and check the V2 binary off `PATH`, and run [Assembling the V2 config](#assembling-the-v2-config) steps 1 to 3. These write only new directories. Record the V1 launchers, paths and config as in the recovery checklist above. Inventory plugins in global, managed, project and ancestor config under both keys (`plugin` and `plugins`) and both directory forms (`plugin/` and `plugins/`), which V2 discovers ([official migration guide](https://opencode.ai/docs/migrate-v1)). Choose the V2 home; V1 and V2 share default locations, so the V2 host needs its own `HOME` as [V2 home](#v2-home) describes.
3. **Operator, stopping V1.** Stop every V1 writer of these projects and of the shared Hive config: the V1 host and anything that restarts it, its workers and their Git children, and every VS Code instance with the Agent Hive companion that can write the same projects. Confirm with `pgrep -af opencode`. Check whether the pre-5.2 condition in [README.md](../README.md#updating-an-existing-install) applies. It covers more than a V1 release before 5.2.0: any OpenCode install or VS Code Agent Hive companion that can write these projects or the shared Hive config and runs a release before 5.2.0, or was upgraded from one with its legacy lock cleanup or guarded recovery still unfinished, triggers it. When it applies, handle the legacy lock files as the tagged [Agent Hive upgrade guidance](https://github.com/imarshallwidjaja/agent-hive/blob/v7.0.0/docs/OPERATOR-GUIDE.md#upgrade) describes, and keep the `.hive/.operation-locks/` files and interrupted-operation markers for step 6. Then back up the V1 database with `.backup`, the V1 config, and the V1 `$HOME/.config/opencode/agent_hive.json`.
4. **Operator, publishing.** Run [Assembling the V2 config](#assembling-the-v2-config) step 4 into the V2 home. Never run V1 and V2 against this data at the same time.
5. **Operator, history.** Convert a staging copy of the V1 database and import the chosen sessions into the V2 store through a private import server, as the recovery checklist above describes. Before that server first starts on the V2 home, pass the [Launch environment check](#launch-environment-check). Do not start the V2 host normally or sign in until this import is complete.
6. **V2 agent, in a fresh V2 session after [First start](#first-start).** Check sign-ins with `opencode auth list` and `opencode mcp list` without printing credentials, and check models, agents, permissions and MCP servers as the [official migration guide](https://opencode.ai/docs/migrate-v1#verify-your-setup) describes. When step 3 applied the pre-5.2 condition, run the guarded recovery with `hive_worktree_recover` in a primary session before any ordinary worktree mutation, as the tagged upgrade guidance describes. Treat imported sessions as records; they do not resume V1 workers. Select the recorded feature and add the recorded constraints in fresh sessions.

Keep each checkout's `.hive/` directory in place. V1 keeps its session bindings in `.hive/sessions.json`; V2 Hive uses `.hive/runtime/opencode-v2/` and starts empty. Since 6.0.0, `oc-arkive` no longer reads the `background-jobs.json` files earlier releases left, and since 7.0.0 it neither writes nor reads feature-local `sessions.json` projections. It deletes neither. Do not copy one host's runtime files into the other ([Agent Hive operator guide](https://github.com/imarshallwidjaja/agent-hive/blob/v7.0.0/docs/OPERATOR-GUIDE.md#switching-opencode-hosts-and-rollback)).

**Rollback outline (not rehearsed).** When the V1 host will run an `oc-arkive` release from 3.0.0 to 6.0.0, first complete the constraint checks in [Rolling back to 6.0.0](https://github.com/imarshallwidjaja/agent-hive/blob/v7.0.0/docs/OPERATOR-GUIDE.md#rolling-back-to-600) while the V2 host still runs 7.0.0, because the tagged source of each of those releases (`v3.0.0`, `v4.0.0` to `v4.2.0`, `v5.0.0` to `v5.3.0`, and `v6.0.0`) limits a shared constraint register to 8,000 UTF-16 code units. For a release before 3.0.0 or an unrecorded release, verify its constraint limit and its compatibility with the projects' `.hive/` state before you proceed; this guide does not cover it. Then finish or abandon live V2 workers, and stop every V2 process and anything that restarts it, and confirm with `pgrep -af opencode`. Restore the V1 launcher and any config you changed, then start V1 with its recorded command and environment. V1 runs the `oc-arkive` release its retained config names, which the cutover note records; it does not change because V2 ran 7.0.0. A release before 5.3.0 must not run or recover work that targets a retained checkout. A release before 5.2.0 does not honor the native locks current hosts take, so keep every host with native locking stopped while that V1 host can write the same projects or Hive config, and follow the tagged upgrade guidance again before moving forward. V1 opens its original database, which V2 never opened, so do not copy a backup over it. Keep the V2 home and the cutover files, which hold any V2-only history.
