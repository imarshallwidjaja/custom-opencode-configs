# Migrating from OpenCode V1 to V2

`scripts/install-profile.sh` installs the OpenCode V1 profile, and it stays the only supported install for V1. For OpenCode V2.3.2 this repository ships a minimal Agent Hive setup that you assemble by hand into a V2 home: [Agent Hive on OpenCode V2.3.2](#agent-hive-on-opencode-v232) describes it. This guide also records what was tested about carrying conversation history from V1 to V2, gives a short rehearsal you can run on scratch data, and lists the checks a cutover needs. It contains no commands that change an existing V1 install.

## Existing installs come first

When the machine already runs OpenCode V1 or V2, read this before any other step:

- Installing the plugin with npm, staging the shared files, and downloading the V2 binary write only new scratch directories, so they can run while existing hosts keep running. Every other step writes a V2 home or opens a database, and the [Hard cutover checklist](#hard-cutover-checklist) orders those steps for a move from V1.
- V2 converts any V1 database it opens and deletes V1's event log ([How history moves](#how-history-moves)). Never run V2 against V1's database or data directory.
- OpenCode 2.3.2 migrates a 2.0.26 native database in place on its first start, and 2.0.26 cannot use the result. `oc-arkive@6.0.0` needs 2.3.2 and does not support 2.0.26, and `oc-arkive@5.3.0` does not activate on 2.3.2. Before any 2.3.2 command touches a 2.0.26 home, follow [Upgrading a V2 host from 2.0.26](#upgrading-a-v2-host-from-2026).

## Agent Hive on OpenCode V2.3.2

The V2 setup has two parts:

- `profiles/opencode-v2/opencode.json` is a native V2 config that loads `oc-arkive@6.0.0` and sets `experimental.subagent_depth` to `2`. With the default depth of 1, a subagent cannot start its own subagents; depth 2 lets a delegated `architect-planner` call its Scout, Investigator, plan-reviewer, approach-advisor and Hive Helper agents. Agent Hive does not set this value itself.
- Shared files from the V1 profile with the `shared` AGENTS profile: `agent_hive.json`, `AGENTS.md`, `skills/`, `commands/`, `snippet/`, `plugins/shell-agents.js`, and the shared canonical skills. The V1 installer stages them in a private scratch home, and a fixed list of them is copied into the V2 home.

The setup covers Agent Hive only. It leaves out the V1 `opencode.json` settings (provider timeouts, `small_model`, the compaction agents, `disabled_providers`, `snapshot`, `autoupdate`, and the disabled `explore` agent), the `oc-multi-imagegen` and `arkive-compact` plugins, `tui.json`, the optional MCP bundles, the context-improved overlay, the personal AGENTS profiles and their skills, and the `cymbal` hook. None of those was checked on V2 with this profile. Add them later only as native V2 settings that you check on the V2 host.

### V2 home

Give the V2 host a new, empty `HOME` of its own, and leave its `XDG_*` variables unset or point them inside that `HOME`. Run every V2 process with that environment: the TUI, the managed service, `opencode serve`, and `opencode auth login`. This is the recommended setup, and the only one this guide describes step by step.

- The separate `HOME` also separates Agent Hive's own config. Agent Hive reads `$HOME/.config/opencode/agent_hive.json` and ignores `XDG_CONFIG_HOME`, so a V2 host with its own `HOME` reads its own copy.
- A separate `HOME` is required when the V1 and V2 hosts run different `oc-arkive` releases, such as V1 on 5.3.0 and V2 on 6.0.0. Both hosts would otherwise read the same `agent_hive.json`, which is written for one release, and a release before 5.2.0 does not honor the native locks a current host takes on that file ([Agent Hive operator guide](https://github.com/imarshallwidjaja/agent-hive/blob/v6.0.0/docs/OPERATOR-GUIDE.md#upgrade)).
- Upstream observed V1 1.18.30 rejecting V2's database when both shared one `HOME` with default `XDG_*` directories ([Agent Hive operator guide](https://github.com/imarshallwidjaja/agent-hive/blob/v6.0.0/docs/OPERATOR-GUIDE.md#switching-opencode-hosts-and-rollback)). This repository has not tested a V2 host that shares `HOME` with V1, even with separate `XDG_*` directories.

### Config and runtime pieces

Each piece of the setup lives in a different place, and each is changed separately:

| Piece | Location | Owner |
| --- | --- | --- |
| Plugin code | a dedicated npm install directory, such as `.local/share/oc-arkive/6.0.0` in the V2 `HOME`, outside every config directory and repository | `npm install oc-arkive@6.0.0` |
| Plugin entry and its options | the `plugins` entry in the V2 `opencode.json` | this template, plus the absolute path of that install |
| Hive roles, models, councils and skills | `$HOME/.config/opencode/agent_hive.json` of the `HOME` the V2 host runs with, whatever `XDG_CONFIG_HOME` says | `profiles/base/agent_hive.json` |
| Server password for an explicit server | the environment of the server and client processes | the operator; never in config |

The template points `plugins` at the absolute `dist` directory of the npm install, as the [Agent Hive v6.0.0 plugin README](https://github.com/imarshallwidjaja/agent-hive/blob/v6.0.0/packages/opencode-hive/README.md#opencode-v2) prescribes. OpenCode 2.3.2 refuses a file path there: in the smoke run, an entry naming `dist/index.js` logged `configured plugin path must be a directory`, and no Hive agent or command was registered. Upstream qualified a package that plain npm had already installed; OpenCode resolving `oc-arkive@6.0.0` from the registry at first use was not part of that qualification, so the template does not use a package name.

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

`passwordEnv` names an environment variable for Hive's reader; the password itself never goes into config. It does not configure OpenCode's own server authentication. With the `server` option, start that server with the password in its environment under the variable `passwordEnv` names, because the plugin runs inside the server process. When `passwordEnv` names a custom variable, the server process also needs the same password under `OPENCODE_PASSWORD` (or legacy `OPENCODE_SERVER_PASSWORD`) for native authentication. Every client that connects to the server needs the same password under `OPENCODE_PASSWORD` (or `OPENCODE_SERVER_PASSWORD`) in its own environment. Trusted tool subprocesses can inherit a custom credential variable from the server environment. The plugin README's [Options](https://github.com/imarshallwidjaja/agent-hive/blob/v6.0.0/packages/opencode-hive/README.md#options) section covers the identity checks and this exposure.

The template keeps Hive's default `readTransport: "codemode"`. Nine Hive reads then run inside Code Mode as `tools.hive.<name>`, which needs the `execute` tool. If your permissions deny `execute` to Hive roles, add `"readTransport": "direct"` to the plugin entry's `options`. Avoid a global `"*": "allow"` rule: on V2 it also exposes Hive reads a role is not granted, which Hive then refuses at call time.

### Assembling the V2 config

Prerequisites: OpenCode v2.3.2 (`opencode --version` prints `opencode v2.3.2`), Node.js with npm, `jq`, `python3`, and this repository's clone. Run the commands from the repository root in `bash`. Replace each `<...>` placeholder, angle brackets included, with an absolute path:

- `<install>`: a new, empty directory for the plugin install.
- `<v2home>`: the `HOME` the V2 host runs with, as [V2 home](#v2-home) describes.
- `<v2config>`: the V2 host's OpenCode config directory, `<v2home>/.config/opencode` unless the V2 host sets `XDG_CONFIG_HOME`.

Steps 1 to 3 write only `<install>` and a new scratch directory, so they can run while existing hosts keep running. Do not place the native V2 `opencode.json` in a config directory that a V1 host reads, because V1 would then load it in place of its own.

1. Install the plugin into `<install>` and check it:

   ```bash
   mkdir -p "<install>" && cd "<install>" && npm install oc-arkive@6.0.0 && cd -
   test -f "<install>/node_modules/oc-arkive/dist/index.js" && jq -r .version "<install>/node_modules/oc-arkive/package.json"
   ```

   The second command must print `6.0.0`.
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
5. Start and sign in as [First start](#first-start) describes, after the conditions there are met.

To update the plugin later, run `npm install oc-arkive@<version>` in the same `<install>` directory, then restart the host process. A restart before the install changes keeps the old version running.

### First start

Start the V2 host on this home only when both conditions hold:

- In a cutover from V1, the private import of every session you carry is complete ([Hard cutover checklist](#hard-cutover-checklist) step 5).
- The home is not a 2.0.26 home, or [Upgrading a V2 host from 2.0.26](#upgrading-a-v2-host-from-2026) step 2 is done.

Then:

1. Sign in to the OpenAI provider with the V2 binary and the V2 environment, because `agent_hive.json` pins its roles to `openai/gpt-6.1-sol` and `openai/gpt-6.1-terra`.
2. Start or restart the long-lived host process, such as the managed service (`opencode service restart`) or an `opencode serve` process. Restarting a client attached to it does not reload the plugin. Send a new message in each existing session before it uses Hive tools.
3. Check the result. `/council` and the other Hive commands are listed and `/council-directive` is not, and a primary agent calling `hive_councils_list` resolves the `decision` council. Before the first council, check the resolved roster that way.

### Upgrading a V2 host from 2.0.26

A V2 host on 2.0.26 runs `oc-arkive@5.3.0` at most, and the move to 2.3.2 changes its native database in a way 2.0.26 cannot undo. On its first start, 2.3.2 moves background-job records into a new table and deletes the old keys, which 2.0.26 reads for job recovery ([Agent Hive operator guide](https://github.com/imarshallwidjaja/agent-hive/blob/v6.0.0/docs/OPERATOR-GUIDE.md#switching-opencode-hosts-and-rollback)). Plan the rollback before the upgrade:

1. Finish or deliberately abandon live Hive workers on the 2.0.26 host. Then stop its sessions, its service or `opencode serve` process, and anything that restarts them, and confirm with `pgrep -af opencode`. Do this before any 2.3.2 command runs with that home, and treat every such command as able to open its database, including `opencode auth login`.
2. Keep the 2.0.26 home untouched. Either give 2.3.2 a new home assembled as above, which is the recommended route, or copy the whole 2.0.26 `HOME` with its `XDG_*` config, data and cache directories while the host is stopped.
3. Install `oc-arkive@6.0.0` into a new `<install>` directory for 2.3.2, and keep the 5.3.0 install for rollback.

To roll back, quiesce and stop the 2.3.2 host the same way. Switch back to the untouched 2.0.26 home, or restore its copy, point its `plugins` entry at an `oc-arkive@5.3.0` install, and start 2.0.26. Never start 2.0.26 on a home that 2.3.2 has opened. Conversations and background jobs that started under 2.3.2 stay in that home. The session bindings 2.3.2 recorded in `.hive/runtime/opencode-v2/sessions.json` record dispatches, not running workers, so treat those sessions as work that may have ended.

### Smoke run on OpenCode 2.3.2

One smoke run followed steps 1 to 4 in a scratch `HOME` with every `XDG_*` directory inside it, no credentials and no provider sign-in. It used the official v2.3.2 `opencode-linux-x64.tar.gz`, checked against the release `SHA256SUMS`, and `oc-arkive@6.0.0` from npm, whose `gitHead` is the `v6.0.0` tag commit `6f2546d47b1698a8a2be84beca81d413a7476929`. A private `opencode serve` on `127.0.0.1` with a random password reported version `2.3.2`. The run used an earlier form of steps 2 to 4. A later run of the current steps 2 to 4, with the same plugin install, produced byte-identical config files and shared skills; the earlier form had also copied an empty `agents/` directory.

The server log showed a `loading plugin` event for the `oc-arkive` `dist` directory and for `plugins/shell-agents.js`, and no warning or error lines. The API's plugin listing returned an empty list, so it does not show which plugins loaded. The API then showed:

- every Hive role and all sixteen custom agents from `agent_hive.json` registered as agents, with `forager-qa` on `forager-investigator`'s `openai/gpt-6.1-sol` at `high`
- the 17 Hive commands and the three repository commands, without `/council-directive`
- the 32 bundled Hive skills, including `council` and `security-audit`, beside the profile's own skills
- `experimental.subagent_depth` resolved to `2`

The run did not send a prompt or call a model, so it did not exercise any Hive tool, Code Mode reads, the session reader, a shell call through `shell-agents.js`, or model routing. It did not cover OpenCode V1 with `oc-arkive@6.0.0`, an upgrade from 2.0.26, a V2 host that shares `HOME` with V1, macOS or Windows, or the plugins and settings the setup leaves out.

### Destructive Command Guard on V2

This repository no longer installs a `dcg-guard.js` plugin. The adapter it used to install supports the V1 plugin interface only and does not check shell commands on V2. Destructive Command Guard now owns `plugins/dcg-guard.js` through `dcg install --opencode` (see [Optional Destructive Command Guard](../README.md#optional-destructive-command-guard)). One smoke run in a scratch home ran stock OpenCode 2.3.2 with no profile installed, the plugin generated by `dcg` v0.16.0, a scripted model provider, and a harmless custom `dcg` block rule. A direct `shell` tool call that matched no rule ran. A call that matched the custom rule ended with `BLOCKED by dcg` and did not run. That run did not cover this profile, other OpenCode or `dcg` versions, Code Mode, or background commands, and a V2 host still needs the README smoke check on its target OpenCode release before it relies on the guard.

## How history moves

V2 converts V1 sessions inside the database file it opens on its first start. The 2.3.2 conversion ([`v1-migration.bun.ts`](https://github.com/anomalyco/opencode/blob/v2.3.2/packages/core/src/database/v1-migration.bun.ts)) writes V2 tables into that file and deletes V1's event log. V2 must therefore never start on V1's own database. The tested route lets V2 convert a private copy, exports the chosen sessions with `opencode session export`, and imports them into the destination V2 store with `opencode session import` ([CLI commands](https://opencode.ai/docs/cli/commands)).

## Tested results

Synthetic rehearsals on one Linux machine used V1 1.19.0, V2 2.3.2, a parent session and its child, and no real data. They showed:

- A SQLite online backup (`.backup`) of the V1 database included a change that was still only in the `-wal` file. The V1 database and `-wal` file kept the same SHA-256 hashes through backup, conversion and import.
- V2 converted the copy. Both sessions kept their IDs and parent link, and all four message texts survived.
- Exports from the converted copy imported into a separate V2 store, parent first. Each re-export matched its export except `info.time.updated`, which import sets to the import time ([`transfer.ts`](https://github.com/anomalyco/opencode/blob/v2.3.2/packages/core/src/session/transfer.ts)). A session that already existed in that store, with a queued input, exported identically before and after.
- Importing a V1 export file directly fails with `Bad Request`, because V2 rejects the V1 shape (the error named the missing `info.cost`).
- Importing a child before its parent fails with `Not Found`.
- Importing an ID that already exists prints `Session already exists`, changes nothing and exits 0, even when the stored history differs. Only a content comparison shows whether the two match.
- `--directory` with another project path imports the session into that project with a new `location` and `projectID`.
- The migration status reports `completed` even for a store with no V1 data, so check each session itself.

Not tested: real or large databases, attachments and media, tool calls and their output, compacted sessions, continuing a converted conversation with a model, real launchers and services, existing V2 stores in daily use, operating systems other than Linux, and rollback. The 2.3.2 conversion source also shows that rows which fail to decode are skipped with a `Skipped V1 migration row` warning, attachments not stored inline become an `[Attachment unavailable after migration: ...]` note, and tool output V1 had compacted becomes `[Old tool result content cleared]`.

## Rehearsing on scratch data

Use a disposable V1 database with synthetic sessions, such as a parent and child whose messages you know. Stop that disposable V1 instance and anything that restarts it before taking the backup. Do not use your regular V1 database or config for this rehearsal.

Command conventions: replace each `<...>` placeholder, angle brackets included, with your value, and keep the surrounding quotes. Use a scratch path made only of letters, digits, `/`, `.`, `-` and `_`, so the single quotes inside the SQLite `.backup` command stay valid. The commands need `bash`, `sqlite3`, `jq`, `pgrep` and `realpath`, in `/usr/bin` or `/bin`.

1. Create the scratch directory with `realpath "$(mktemp -d)"` and use its output as `<scratch>`. Then run `mkdir -m 700 "<scratch>/home" "<scratch>/work" "<scratch>/exports"`. Confirm that no ancestor of `<scratch>` contains `opencode.json`, `opencode.jsonc` or `.opencode/`. Stop if system-managed OpenCode config loads plugins, because a clean shell cannot switch it off.
2. Download the 2.3.2 build for your platform from the [v2.3.2 release](https://github.com/anomalyco/opencode/releases/tag/v2.3.2), check it against `SHA256SUMS`, and extract the executable to `<scratch>/opencode-v2.3.2`. Keep it off `PATH`, and do not run the V2 installer, which replaces the V1 binary ([official migration guide](https://opencode.ai/docs/migrate-v1)).
3. In the disposable V1 environment, run `opencode db path` through the launcher that created the fixture, then run `realpath -e "<printed path>"`. Verify that the result is inside the disposable V1 data directory before recording it as `<V1 db>`. Stop if this is your regular database or the fixture's writers have not stopped.
4. Copy it. `.backup` overwrites an existing destination without asking, so the first test must succeed: `test ! -e "<scratch>/v1-copy.db" && sqlite3 -readonly "<V1 db>" ".backup '<scratch>/v1-copy.db'"`. Never copy `opencode.db` or its `-wal` and `-shm` files by hand.
5. Check the copy. `sqlite3 -readonly "<scratch>/v1-copy.db" 'PRAGMA integrity_check'` must print `ok`, and `realpath -e "<scratch>/v1-copy.db"` must print a path inside `<scratch>` that differs from `<V1 db>`. Note the session IDs to carry and each child's parent: `sqlite3 -readonly "<scratch>/v1-copy.db" 'SELECT id, parent_id, title FROM session'`.
6. Open a clean conversion shell. `env -i` drops every inherited variable, including V1's overrides and credentials: `cd "<scratch>/work" && env -i PATH=/usr/bin:/bin HOME="<scratch>/home" XDG_CONFIG_HOME="<scratch>/src/config" XDG_DATA_HOME="<scratch>/src/data" XDG_CACHE_HOME="<scratch>/src/cache" XDG_STATE_HOME="<scratch>/src/state" OPENCODE_DB="<scratch>/v1-copy.db" bash --noprofile --norc`
7. Check before the first start. `"<scratch>/opencode-v2.3.2" --version` must print `opencode v2.3.2`. In `"<scratch>/opencode-v2.3.2" debug paths`, `db` must be `<scratch>/v1-copy.db`, and every other path except `tmp` must be inside `<scratch>`. These paths are printed as configured, without resolving links, so also run `realpath -m "<path>"` on each one and compare the result. Stop on any difference.
8. Set a password for this shell only: `export OPENCODE_PASSWORD="$(head -c 32 /dev/urandom | base64)"`. Start the server and note its process ID: `"<scratch>/opencode-v2.3.2" serve --hostname 127.0.0.1 --port <port> > "<scratch>/serve.log" 2>&1 & echo $!`
9. Confirm you reached that server. `"<scratch>/opencode-v2.3.2" api --server http://127.0.0.1:<port> get /api/info` must show `"version":"2.3.2"`, the process ID from step 8 and `http://127.0.0.1:<port>`. Give every client command `--server`, because without it V2 starts its background service. Stop on a connection or password error. Another process may own the port, and `serve.log` shows why the server failed.
10. Wait until `"<scratch>/opencode-v2.3.2" api --server http://127.0.0.1:<port> get /api/experimental/migration/v1` prints `{"status":"completed"}`. Export each session: `"<scratch>/opencode-v2.3.2" session export --server http://127.0.0.1:<port> <id> > "<scratch>/exports/<id>.json"`
11. Check each export. `jq -c '{id: .info.id, parentID: .info.parentID, directory: .info.location.directory, messages: (.messages | length)}' "<scratch>/exports/<id>.json"` must show the expected parent and project. `jq -r '.messages[] | [.type, (.text // (.content[]? | select(.type == "text") | .text))] | @tsv' "<scratch>/exports/<id>.json"` prints the user and assistant texts to read.
12. Optionally rehearse the import into a second fresh store. Stop the server with `kill <pid>`, confirm `pgrep -af opencode-v2.3.2` prints nothing, and `exit`. Open the step 6 shell again with `src` replaced by `dst` and without `OPENCODE_DB`, repeat steps 7 to 9 (now `db` must be inside `<scratch>/dst`), then import parents before children. V2 loads a project's config and plugins when it serves that directory, so import into the scratch working directory instead of a real project: `"<scratch>/opencode-v2.3.2" session import --server http://127.0.0.1:<port> --directory "<scratch>/work" "<scratch>/exports/<id>.json"`. Export each session again to `"<scratch>/<id>-check.json"` and compare, ignoring the fields the new directory and the import change: `jq -n --slurpfile a "<scratch>/exports/<id>.json" --slurpfile b "<scratch>/<id>-check.json" '($a[0] | del(.info.time.updated, .info.location, .info.projectID)) == ($b[0] | del(.info.time.updated, .info.location, .info.projectID))'` must print `true`.
13. Stop the server with `kill <pid>`, confirm `pgrep -af opencode-v2.3.2` prints nothing, and `exit` the clean shell so the password goes with it.

## Recovering history for a V2 install already in use

If you already run V2, the same staging conversion and export/import can recover selected V1 sessions. It was tested only on scratch stores. This guide gives no command for it, because the paths depend on how each install is launched. Before any real recovery, the operator checks each item by hand and stops at the first one that cannot be verified:

- For V1 and V2 separately, read every launcher and service unit and record the environment it sets and the canonical database, config, data, state and cache paths. Treat aliases, functions and wrapper scripts as code to read, not as binaries. Resolve each effective path with `realpath`, including the database file itself. Stop if the roots overlap or the database paths refer to the same file. Different canonical names can still be hard links to one file; on Linux, `test "<V1 db>" -ef "<V2 db>"` detects this when both files exist.
- Stop every writer of both installs, disable anything that restarts them, and confirm with `pgrep -af opencode`.
- Back up both databases separately with `.backup`, including a V2 database with no sessions, together with each install's effective config and its credential and state roots.
- Run the conversion only on a staging copy, as in the rehearsal. V2 never starts on the original V1 database.
- Prepare a separate clean shell using only the recorded V2 launch settings, without inherited V1 overrides or provider credentials. Before starting the server, resolve the paths reported by `opencode debug paths`. They must match the recorded V2 paths and pass the separation check above. For the private import server, set a fresh `OPENCODE_PASSWORD` just for that server and its clients. Confirm its process ID, URL and version before importing.
- Import parents before children, then compare each session's directory, parent and messages with its export.
- On `Session already exists` with different content, keep both histories. Never replace or overwrite either database.
- When you finish or stop the recovery, stop the private import server and confirm its process exited. Then leave the clean shell before resuming normal V2 use.

## Hard cutover checklist

Use this to move Agent Hive work from a V1 host to the V2 setup above. Each role stops at its boundary, and the steps run in order:

1. **V1 agent, in a V1 session.** Finish or stop every Agent Hive worker; a worker is stopped only when it has a terminal result. Record task reports and handoffs through the Hive tools. Write a private cutover note, outside any repository and without secrets, listing each project's checkout path, selected Hive feature, session constraints to keep, the session IDs whose history matters with each child's parent, and the `oc-arkive` release the V1 host runs. Hand off and leave the host running.
2. **Operator or external agent, while V1 still runs.** Do only scratch preparation: download and check the V2 binary off `PATH`, and run [Assembling the V2 config](#assembling-the-v2-config) steps 1 to 3. These write only new directories. Record the V1 launchers, paths and config as in the recovery checklist above. Inventory plugins in global, managed, project and ancestor config under both keys (`plugin` and `plugins`) and both directory forms (`plugin/` and `plugins/`), which V2 discovers ([official migration guide](https://opencode.ai/docs/migrate-v1)). Choose the V2 home; V1 and V2 share default locations, so the V2 host needs its own `HOME` as [V2 home](#v2-home) describes.
3. **Operator, stopping V1.** Stop every V1 writer of these projects and of the shared Hive config: the V1 host and anything that restarts it, its workers and their Git children, and every VS Code instance with the Agent Hive companion that can write the same projects. Confirm with `pgrep -af opencode`. Check whether the pre-5.2 condition in [README.md](../README.md#updating-an-existing-install) applies. It covers more than a V1 release before 5.2.0: any OpenCode install or VS Code Agent Hive companion that can write these projects or the shared Hive config and runs a release before 5.2.0, or was upgraded from one with its legacy lock cleanup or guarded recovery still unfinished, triggers it. When it applies, handle the legacy lock files as the tagged [Agent Hive upgrade guidance](https://github.com/imarshallwidjaja/agent-hive/blob/v6.0.0/docs/OPERATOR-GUIDE.md#upgrade) describes, and keep the `.hive/.operation-locks/` files and interrupted-operation markers for step 6. Then back up the V1 database with `.backup`, the V1 config, and the V1 `$HOME/.config/opencode/agent_hive.json`.
4. **Operator, publishing.** Run [Assembling the V2 config](#assembling-the-v2-config) step 4 into the V2 home. Never run V1 and V2 against this data at the same time.
5. **Operator, history.** Convert a staging copy of the V1 database and import the chosen sessions into the V2 store through a private import server, as the recovery checklist above describes. Do not start the V2 host normally or sign in until this import is complete.
6. **V2 agent, in a fresh V2 session after [First start](#first-start).** Check sign-ins with `opencode auth list` and `opencode mcp list` without printing credentials, and check models, agents, permissions and MCP servers as the [official migration guide](https://opencode.ai/docs/migrate-v1#verify-your-setup) describes. When step 3 applied the pre-5.2 condition, run the guarded recovery with `hive_worktree_recover` in a primary session before any ordinary worktree mutation, as the tagged upgrade guidance describes. Treat imported sessions as records; they do not resume V1 workers. Select the recorded feature and add the recorded constraints in fresh sessions.

Keep each checkout's `.hive/` directory in place. V1 keeps its session bindings in `.hive/sessions.json`; V2 Hive uses `.hive/runtime/opencode-v2/` and starts empty. `oc-arkive` 6.0.0 no longer reads the `background-jobs.json` files earlier releases left, and it does not delete them. Do not copy one host's runtime files into the other ([Agent Hive operator guide](https://github.com/imarshallwidjaja/agent-hive/blob/v6.0.0/docs/OPERATOR-GUIDE.md#switching-opencode-hosts-and-rollback)).

**Rollback outline (not rehearsed).** Finish or abandon live V2 workers, then stop every V2 process and anything that restarts it, and confirm with `pgrep -af opencode`. Restore the V1 launcher and any config you changed, then start V1 with its recorded command and environment. V1 runs the `oc-arkive` release its retained config names, which the cutover note records; it does not change because V2 ran 6.0.0. A release before 5.3.0 must not run or recover work that targets a retained checkout. A release before 5.2.0 does not honor the native locks current hosts take, so keep every host with native locking stopped while that V1 host can write the same projects or Hive config, and follow the tagged upgrade guidance again before moving forward. V1 opens its original database, which V2 never opened, so do not copy a backup over it. Keep the V2 home and the cutover files, which hold any V2-only history.
