# Migrating from OpenCode V1 to V2

Use the [profile installer](../README.md#quick-start) with the latest OpenCode 2.x release (minimum 2.5.1). It now installs the full V2 profile with `oc-arkive@8.0.0` and `oc-multi-imagegen@3.0.0`. **If you stay on V1, keep your existing profile and pin `oc-arkive@7.0.0`.** Hive 8 has no V1 entry.

For an earlier V2 install, stop its writers and back up its native home before starting the new release. Follow [Updating an existing install](../README.md#updating-an-existing-install). If you previously pointed `plugins` at an npm installation's `dist` directory, check every active config for a second Hive entry. The base now uses the pinned package name. Keep only one active copy.

## Move a V1 project

Keep the project checkout and `.hive/` in place. Give V2 a **separate `HOME`** with independent configuration, database, state and cache directories. `OPENCODE_CONFIG_DIR` alone does not isolate the database or `$HOME/.config/opencode/agent_hive.json`. Never start V2 on the original V1 database.

1. **Record the handoff in V1.** Finish or abandon workers and confirm termination. Record the checkout, feature, constraints, outstanding work, release, session IDs and parent links privately. Save any reports and handoffs. Inventory local overrides, plugin files, MCP servers, skills and credentials without printing secrets.
2. **Prepare V2.** Download the latest 2.x release from the [OpenCode releases page](https://github.com/anomalyco/opencode/releases) outside the old binary's directory. Record the launchers and paths for both hosts, then run the [launch environment check](#launch-environment-check). Use the same clean environment for installation, sign-in and runtime.
3. **Stop shared writers.** Stop V1, anything that restarts it, workers and their Git children, and VS Code instances that write these projects. Check for [legacy lock recovery](../README.md#updating-an-existing-install) and follow the [upstream upgrade instructions](https://github.com/imarshallwidjaja/agent-hive/blob/v8.0.0/docs/OPERATOR-GUIDE.md#upgrade) for the installed release. Back up configuration, credentials, state and the database separately. Use SQLite `.backup` for the database. Upgrade or stop all hosts and companions sharing the project before Hive 8 writes explorations. Hive 7 cannot read the new schema version 2, even for closed explorations.
4. **Install in the new home.** Run the commands below from the clone. Reapply the [optional MCP bundles](../README.md#optional-mcp-bundles) you want and install the [matching VS Code companion](../README.md#vs-code-companion-extension). Check global, managed and ancestor project settings for conflicting plugins before the first start. Port your own rules using [OpenCode's migration guide](https://opencode.ai/docs/migrate-v1). Keep V1 terminal plugins out of V2's global `cli.json`.
5. **Optional history transfer.** To keep conversations, rehearse on synthetic data first. Follow [Recovering history](#recovering-history-for-a-v2-install-already-in-use) with a private copy, before signing in or starting the destination normally. The profile installer does not import sessions.
6. **Start a fresh V2 session.** Sign in and verify the [first start](#first-start). If legacy recovery applies, have the primary run `hive_worktree_recover` before ordinary worktree mutations. Select the feature and reapply the recorded constraints. Imported conversations do not resume workers.

V1 records stay in `.hive/sessions.json`. V2 uses `.hive/runtime/opencode-v2/sessions.json`. Do not copy, rename or combine session stores. See [Moving a project from OpenCode v1](https://github.com/imarshallwidjaja/agent-hive/blob/v8.0.0/docs/OPERATOR-GUIDE.md#moving-a-project-from-opencode-v1).

## Launch environment check

Run this check before the first start of the V2 host, including sign-in or a private import server. This cutover uses the default XDG directories under a new `HOME`. Leave `XDG_*`, `OPENCODE_CONFIG_DIR` and `OPENCODE_DB` unset throughout. The installer and OpenCode then use `$HOME/.config/opencode`, where Hive requires `agent_hive.json`.

1. From the clone, enter a clean shell. Substitute the new private home and the directory containing the V2 `opencode` binary. Use a home without symlinks to V1. Check that the shell can find the [prerequisites](../README.md#requirements).

   ```bash
   env -i HOME="<v2home>" PATH="<v2-bin>:$PATH" bash --noprofile --norc
   ```

2. In that shell, run `opencode --version` and `opencode debug paths`. Confirm a 2.x version at or above 2.5.1, such as `opencode v2.6.3`, and the expected configuration directory.
3. Resolve each printed path except `tmp` with `realpath -m "<path>"`, because `debug paths` prints paths as configured, without resolving links. The resolved `home` path must equal `realpath -m "<v2home>"` exactly, and every other resolved path must be inside it.
4. Compare the resolved V2 database and its config, data, state and cache roots with those of every previous host that used these projects, recorded through that host's own launcher as the first item of [Recovering history for a V2 install already in use](#recovering-history-for-a-v2-install-already-in-use) describes. The databases must be different files and no V2 root may equal or contain an old root, or the reverse. Different canonical names can still be hard links to one file: when both database files exist, `test "<old db>" -ef "<V2 db>"` must fail.
5. Stop on any mismatch, and do not start the host or sign in.

Keep this shell for installation and sign-in. Use the same clean environment for every later V2 process, including the managed service, `opencode serve` and the TUI.

## Install the profile

In the shell you just checked, preview and install the default `shared` profile:

```bash
./scripts/install-profile.sh
./scripts/install-profile.sh --apply
```

Resolve any `decision needed` lines before proceeding. For another AGENTS profile, set `OPENCODE_AGENTS_PROFILE` as in [Install options](../README.md#install-options). Keep the new home's default shared-skills directory, `$HOME/.agents/skills`. If you already use the destination home, preserve its local edits and follow the [update procedure](../README.md#updating-an-existing-install) instead.

## First start

Use `opencode auth login openai`. For the default image backend, choose **Codex browser (legacy)** or **Codex device code (legacy)**. Start `opencode` and wait for plugin installation. From the same environment and project, check `opencode plugin list`, `opencode debug agents`, `opencode models` and `opencode mcp list`. Confirm both pinned packages are active, the [Hive roles and models](../README.md#agent-hive-config) match, and the expected commands include `/hill-climb` and `/sharpen`. A standalone list command that exits during startup can return an incomplete catalog. Check the running server.

See [Base plugins](../README.md#base-plugins) for the startup check on 2.6.3 and its limits.

## Hive options

The base uses the default `readTransport: "codemode"`. Nine reads run inside Code Mode under `tools.hive`; other Hive tools are direct. If you deny `execute`, use `"readTransport": "direct"` in Hive's plugin options. `experimental.subagent_depth: 2` lets a delegated Architect call planning helpers.

Hive can read history and continue child sessions through the managed local service when that service loaded the plugin. Fresh dispatch does not require a reader. A separately started server needs an explicit reader binding. Replace the Hive string in `plugins` with one object, preserving the image plugin. Supply the server URL and the **name** of the password variable. Put `OPENCODE_PASSWORD` in the environment of the server and its clients, never its value in the file.

```json
{
  "package": "oc-arkive@8.0.0",
  "options": {
    "server": { "url": "http://127.0.0.1:4096", "passwordEnv": "OPENCODE_PASSWORD" }
  }
}
```

Use your actual loopback endpoint. See [plugin options and identity checks](https://github.com/imarshallwidjaja/agent-hive/blob/v8.0.0/packages/opencode-hive/README.md#options).

## Rollback

Before stopping V2, follow [Rolling back to 7.0.0](https://github.com/imarshallwidjaja/agent-hive/blob/v8.0.0/docs/OPERATOR-GUIDE.md#rolling-back-to-700). Settle or record incompatible checkouts, features and workers. Copy out the observations and conclusions you need from explorations. Then stop V2 and retain its entire native home. Return to the old binary, matching plugin and companion, and their original separate home. New V2 conversations and jobs remain there in the V2 home. This rollback has not been rehearsed.

## Optional Destructive Command Guard

This repository no longer installs a `dcg-guard.js` plugin. The adapter it used to install supports the V1 plugin interface only and does not check shell commands on V2. Destructive Command Guard now owns `plugins/dcg-guard.js` through `dcg install --opencode` (see [Optional Destructive Command Guard](../README.md#optional-destructive-command-guard)). One smoke run in a scratch home ran stock OpenCode 2.3.2 with no profile installed, the plugin generated by `dcg` v0.16.0, a scripted model provider, and a harmless custom `dcg` block rule. A direct `shell` tool call that matched no rule ran. A call that matched the custom rule ended with `BLOCKED by dcg` and did not run. That run did not cover this profile, other OpenCode or `dcg` versions, Code Mode, or background commands, and a V2 host still needs the README smoke check on its target OpenCode release before it relies on the guard.

## How history moves

OpenCode can [migrate a V1 database in place](https://github.com/anomalyco/opencode/blob/v2.5.1/packages/core/src/database/v1-migration.bun.ts). Use only a staging copy. Export selected converted sessions with `opencode session export` and import them into the destination V2 store with `opencode session import` ([CLI commands](https://opencode.ai/docs/cli/commands)).

## Tested results

Synthetic rehearsals on one Linux machine used V1 1.19.0, V2 2.3.2, a parent session and its child, and no real data. They have not been repeated on 2.5.1 or later. They showed:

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
2. Download the latest 2.x release for your platform from the [OpenCode releases page](https://github.com/anomalyco/opencode/releases) and extract the executable to `<scratch>/opencode-v2`. Keep it off `PATH`. The commands below were written for 2.5.1. On 2.6.3, `session export` and `session import` accept the same options, and `/api/info` reports the version in the same field. The [tested results](#tested-results) are historical and cover 2.3.2 only.
3. In the disposable V1 environment, run `opencode db path` through the launcher that created the fixture, then run `realpath -e "<printed path>"`. Verify that the result is inside the disposable V1 data directory before recording it as `<V1 db>`. Stop if this is your regular database or the fixture's writers have not stopped.
4. Copy it. `.backup` overwrites an existing destination without asking, so the first test must succeed: `test ! -e "<scratch>/v1-copy.db" && sqlite3 -readonly "<V1 db>" ".backup '<scratch>/v1-copy.db'"`. Never copy `opencode.db` or its `-wal` and `-shm` files by hand.
5. Check the copy. `sqlite3 -readonly "<scratch>/v1-copy.db" 'PRAGMA integrity_check'` must print `ok`, and `realpath -e "<scratch>/v1-copy.db"` must print a path inside `<scratch>` that differs from `<V1 db>`. Note the session IDs to carry and each child's parent: `sqlite3 -readonly "<scratch>/v1-copy.db" 'SELECT id, parent_id, title FROM session'`.
6. Open a clean conversion shell. `env -i` drops every inherited variable, including V1's overrides and credentials: `cd "<scratch>/work" && env -i PATH=/usr/bin:/bin HOME="<scratch>/home" XDG_CONFIG_HOME="<scratch>/src/config" XDG_DATA_HOME="<scratch>/src/data" XDG_CACHE_HOME="<scratch>/src/cache" XDG_STATE_HOME="<scratch>/src/state" OPENCODE_DB="<scratch>/v1-copy.db" bash --noprofile --norc`
7. Check before the first start. `"<scratch>/opencode-v2" --version` must print the version you downloaded, at or above 2.5.1. In `"<scratch>/opencode-v2" debug paths`, `db` must be `<scratch>/v1-copy.db`, and every other path except `tmp` must be inside `<scratch>`. These paths are printed as configured, without resolving links, so also run `realpath -m "<path>"` on each one and compare the result. Stop on any difference.
8. Set a password for this shell only: `export OPENCODE_PASSWORD="$(head -c 32 /dev/urandom | base64)"`. Start the server and note its process ID: `"<scratch>/opencode-v2" serve --hostname 127.0.0.1 --port <port> > "<scratch>/serve.log" 2>&1 & echo $!`
9. Confirm you reached that server. `"<scratch>/opencode-v2" api --server http://127.0.0.1:<port> get /api/info` must show that version in `"version"`, the process ID from step 8 and `http://127.0.0.1:<port>`. Give every client command `--server`, because without it V2 starts its background service. Stop on a connection or password error. Another process may own the port, and `serve.log` shows why the server failed.
10. Wait until `"<scratch>/opencode-v2" api --server http://127.0.0.1:<port> get /api/experimental/migration/v1` prints `{"status":"completed"}`. Export each session: `"<scratch>/opencode-v2" session export --server http://127.0.0.1:<port> <id> > "<scratch>/exports/<id>.json"`
11. Check each export. `jq -c '{id: .info.id, parentID: .info.parentID, directory: .info.location.directory, messages: (.messages | length)}' "<scratch>/exports/<id>.json"` must show the expected parent and project. `jq -r '.messages[] | [.type, (.text // (.content[]? | select(.type == "text") | .text))] | @tsv' "<scratch>/exports/<id>.json"` prints the user and assistant texts to read.
12. Optionally rehearse the import into a second fresh store. Stop the server with `kill <pid>`, confirm `pgrep -af "<scratch>/opencode-v2"` prints nothing, and `exit`. Open the step 6 shell again with `src` replaced by `dst` and without `OPENCODE_DB`, repeat steps 7 to 9 (now `db` must be inside `<scratch>/dst`), then import parents before children. V2 loads a project's config and plugins when it serves that directory, so import into the scratch working directory instead of a real project: `"<scratch>/opencode-v2" session import --server http://127.0.0.1:<port> --directory "<scratch>/work" "<scratch>/exports/<id>.json"`. Export each session again to `"<scratch>/<id>-check.json"` and compare, ignoring the fields the new directory and the import change: `jq -n --slurpfile a "<scratch>/exports/<id>.json" --slurpfile b "<scratch>/<id>-check.json" '($a[0] | del(.info.time.updated, .info.location, .info.projectID)) == ($b[0] | del(.info.time.updated, .info.location, .info.projectID))'` must print `true`.
13. Stop the server with `kill <pid>`, confirm `pgrep -af "<scratch>/opencode-v2"` prints nothing, and `exit` the clean shell so the password goes with it.

## Recovering history for a V2 install already in use

If you already run V2, the same staging conversion and export/import can recover selected V1 sessions. It was tested only on scratch stores. This guide gives no command for it, because the paths depend on how each install is launched. Before any real recovery, the operator checks each item by hand and stops at the first one that cannot be verified:

- For V1 and V2 separately, read every launcher and service unit and record the environment it sets and the canonical database, config, data, state and cache paths. Treat aliases, functions and wrapper scripts as code to read, not as binaries. Resolve each effective path with `realpath`, including the database file itself. Stop if the roots overlap or the database paths refer to the same file. Different canonical names can still be hard links to one file; on Linux, `test "<V1 db>" -ef "<V2 db>"` detects this when both files exist.
- Stop every writer of both installs, disable anything that restarts them, and confirm with `pgrep -af opencode`.
- Back up both databases separately with `.backup`, including a V2 database with no sessions, together with each install's effective config and its credential and state roots.
- Run the conversion only on a staging copy, as in the rehearsal. V2 never starts on the original V1 database.
- Prepare a separate clean shell using only the recorded V2 launch settings, without inherited V1 overrides such as `OPENCODE_DB` or provider credentials. For an existing V2 home with custom XDG paths, keep the recorded settings when you check `opencode debug paths` and start the private server. Resolve and compare the paths as in the [launch environment check](#launch-environment-check). They must match the recorded V2 paths and pass the separation check above. Set a fresh `OPENCODE_PASSWORD` just for that server and its clients. Confirm its process ID, URL and version before importing.
- Import parents before children, then compare each session's directory, parent and messages with its export.
- On `Session already exists` with different content, keep both histories. Never replace or overwrite either database.
- When you finish or stop the recovery, stop the private import server and confirm its process exited. Then leave the clean shell before resuming normal V2 use.
