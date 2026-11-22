# Migrating from OpenCode V1 to V2

This profile supports OpenCode V1 only, and this guide does not install or run it on V2. The guide records what was tested about carrying conversation history from V1 to V2, gives a short rehearsal you can run on scratch data, and lists the checks a real cutover needs once a V2-compatible profile exists. It does not contain commands for changing an existing V1 or V2 install.

## Profile status on V2

Keep the existing V1 profile as it is, and do not install this profile on a V2 host:

- The profile pins `oc-arkive@5.3.0`. Its README qualifies the V2 entry on OpenCode 2.0.26 only ([Agent Hive `v5.3.0` README](https://github.com/imarshallwidjaja/agent-hive/blob/v5.3.0/packages/opencode-hive/README.md)). The Agent Hive maintainers state, in unreleased source, that the published `oc-arkive@5.3.0` does not activate on OpenCode 2.3.2.
- The `shell-agents.js` plugin has an OpenCode 2 path that was run against 2.3.2 (see [Base plugins](../README.md#base-plugins)). The `oc-multi-imagegen@1.0.0` and `arkive-compact@1.3.0` pins have not been checked with it on 2.3.2.
- The `dcg-guard.js` plugin uses the V1 plugin interface only. On V2 it does not check shell commands.

Until this repository releases a V2 profile, Agent Hive work stays on V1.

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

## Hard cutover checklist for a future V2 profile

Use this once the repository ships a V2-compatible profile. Each role stops at its boundary:

1. **V1 agent, in a V1 session.** Finish or stop every Agent Hive worker; a worker is stopped only when it has a terminal result. Record task reports and handoffs through the Hive tools. Write a private cutover note, outside any repository and without secrets, listing each project's checkout path, selected Hive feature, session constraints to keep, and the session IDs whose history matters with each child's parent. Hand off and leave the host running.
2. **Operator or external agent, outside any OpenCode session that uses this data.** Record the V1 launchers, paths and config as in the recovery checklist. Inventory plugins in global, managed, project and ancestor config under both keys (`plugin` and `plugins`) and both directory forms (`plugin/` and `plugins/`), which V2 discovers ([official migration guide](https://opencode.ai/docs/migrate-v1)). V1 and V2 share default locations, so configure separate V2 config, data, state and cache roots before starting V2. Stop V1 and anything that restarts it, back up, convert a staging copy, and import as above. Never run V1 and V2 against this data at the same time.
3. **V2 agent, in a fresh V2 session.** Check sign-ins with `opencode auth list` and `opencode mcp list` without printing credentials, and check models, agents, permissions and MCP servers as the [official migration guide](https://opencode.ai/docs/migrate-v1#verify-your-setup) describes. Treat imported sessions as records; they do not resume V1 workers. Select the recorded feature and add the recorded constraints in fresh sessions.

Keep each checkout's `.hive/` directory in place. V1 keeps its session bindings and board in `.hive/sessions.json` and `.hive/background-jobs.json`; V2 Hive uses `.hive/runtime/opencode-v2/` and starts empty. Do not copy one host's runtime files into the other ([Agent Hive operator guide](https://github.com/imarshallwidjaja/agent-hive/blob/v5.3.0/docs/OPERATOR-GUIDE.md)).

**Rollback outline (not rehearsed).** Stop every V2 process and anything that restarts it, and confirm with `pgrep -af opencode`. Restore the V1 launcher and any config you changed, then start V1 with its recorded command and environment. V1 opens its original database, which V2 never opened, so do not copy a backup over it. Keep the V2 roots and the cutover files, which hold any V2-only history.
