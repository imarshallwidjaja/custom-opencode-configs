# AGENTS Profiles

This directory contains installable `AGENTS.md` profiles for Opencode.

The accompanying config targets OpenCode v1 >= 1.18.30 and pins `oc-arkive@7.0.0`; the manual OpenCode V2 setup in [docs/migrate-opencode-v2.md](../../docs/migrate-opencode-v2.md) copies the same AGENTS profiles. Ownership and skill inventory were checked against the Agent Hive `v7.0.0` source tag; the root [Requirements](../../README.md#requirements) say what that check covers. Before updating, check that `opencode --version` reports a 1.x version at 1.18.30 or later. Research MCPs are operator-configured and work independently of skill availability; Hive does not bundle an `ast-grep` skill, and these profiles route directly to the MCP tools.

All four profiles share the same baseline quality, delegation, verification, search, browser, handoff, worktree, and document-conversion rules. Interactive browser work routes to `chrome-devtools`. Standalone diagnosis, experiments, and verify-only work route to `forager-investigator`; diagnosis tied to an implementation stays with that Forager, and broad read-only retrieval is split into bounded parallel `scout-researcher` tasks. Their `## Prose policy` section references `unslop` for prose routing and delegated propagation, including each child's own skill loads and the task's required output format. `writing-for-humans` owns drafting, the finish pass, and durable naming. `stop-slop` and `humanizer` load conditionally for matching rewrite problems. Agent Hive asks every Hive role to load `unslop`; the three document-focused Hive roles also auto-load `writing-for-humans`, and `adversarial-documentation-reviewer` retains `adversarial-review`. [README.md](../../README.md#agent-hive-config) lists the effective auto-load rules.

The `personal-*` profiles install `ivan-writing` and load it for prose authored, published, submitted, or sent as Ivan, for Ivan's personal or job-application material, and when the operator explicitly selects Ivan's register or voice. Addressing Ivan alone does not select it. Register does not imply personal voice; internal worker reports stay neutral unless requested. PR and review drafts require explicit operator selection of personal voice under `pr-writing`. `ivan-writing` defers to `writing-for-humans` for substantial prose and keeps its own technical/product clarity checks and working-note preference. OpenCode loads Hive's `writing-for-humans`; Cursor installs its pinned rendering. The `shared*` profiles omit that personal layer. The `*-context-improved` profiles add strong explicit routing rules for the optional context-improved toolchain; the plain profiles use the baseline routing without those explicit assumptions.

OpenCode loads Hive's bundled skills, including `unslop`, `writing-for-agents`, `writing-for-humans`, `stop-slop`, `humanizer`, and `stop-design-slop`. `scripts/install-profile.sh` preserves and reports all 34 bundled names in `${AGENTS_SKILLS_DIR:-$HOME/.agents/skills}` and the OpenCode config `skills/` directory, then exits 1 after the install finishes. It also preserves and reports retired names, including `writing-policy` and `background-delegation`. Cursor installs its selected copies only into the Cursor config `skills/` directory; `CURSOR.md` explains the pin and the separate ownership. A leftover in `~/.claude/skills` still shadows Hive and is not reported by either installer. The fifteen shared canonical skills in the root README install once into the agents skills directory for both hosts.

All four profiles also share `Request And Skill Precedence`: explicit user intent overrides skill defaults within higher-priority instructions, tool permissions, and project requirements. Clear implementation requests proceed, advice-only scope stays read-only, and skill-driven pauses cite the instruction. Their `Quality Gates` section stops verification after acceptance and required gates absent new changes, failures, or concrete unresolved risk. Preserve both sections when merging a profile into an existing `AGENTS.md`.

## Why this exists

The profiles carry the shared current operating policy in four variants. This includes scoped workflow corrections, verification strength and failure evidence, prerequisite-scoped delegation, source and host provenance, published Git ancestry, and evidence-based self-improvement. The personal additions remain in `personal-*`; explicit context-tool assumptions remain in `*-context-improved`. Machine-specific AWS setup, absolute home paths, and service names are excluded.

For matching interface work, all four profiles require `impeccable`; motion, transitions, and storyboards also require `animate`. These skills are installed separately from their own upstreams and are not added by the profile installer; [README.md](../../README.md#agents-profiles) names the sources and the companion files each needs. Hive supplies `stop-design-slop`, and image work loads the selected tool's companion skill when available, such as the plugin-shipped `oc-multi-imagegen` skill. A missing skill is a capability gap to report, not permission to install it. MarkItDown dependency installation likewise requires authorization.

The repository root `AGENTS.md` governs work on this repository itself. The files in this directory are the profiles that get copied into `~/.config/opencode/AGENTS.md` by `scripts/install-profile.sh`; the base JSON payloads installed alongside them live under `profiles/base/`.

Running `./scripts/install-profile.sh` with no arguments previews without changes or hooks. Use `--apply` to install immediately, or `--help` for usage.

These Opencode AGENTS profiles are not Cursor global Rules. Cursor default-Agent guidance lives in the Cursor asset root and is printed by the helper. Use `./scripts/cursor-assets.sh print-rules` and paste the output into Cursor Customize -> Rules -> User Rules.

## Profiles

### `shared.md`

Purpose: A portable default for other operators.

Use this when:

- you want the repo's shared operating rules
- you do not want the more opinionated writing-style defaults
- you want the safest starting point for another machine or team member

### `personal-default.md`

Purpose: The shared profile plus Ivan's writing skill for prose authored, published, submitted, or sent as Ivan, Ivan's personal or job-application material, and an explicitly selected Ivan register or voice. The shared rule to explain findings and options before asking the operator to choose technical options moves into `explain-for-ivan`, so this profile omits that line. Addressing Ivan alone does not select it. Register does not imply personal voice; internal worker reports stay neutral unless requested. PR and review drafts require explicit operator selection of personal voice under `pr-writing`.

Use this when:

- you want Ivan's register and voice for prose authored, published, submitted, or sent as Ivan, and for Ivan's personal or job-application material
- you are comfortable with a more opinionated `AGENTS.md`
- you want a ready-made profile instead of writing a personal one from scratch

The `ivan-writing` skill is installed automatically by `scripts/install-profile.sh` when this profile is selected. It provides register-specific guidance (technical/product, professional/application, casual/informal) and personal voice conventions. The installer also adds `explain-for-ivan`, which sets what an explanation, status answer, or decision request for Ivan contains and in what order. Its skill description triggers it, so the profile adds no routing line for it.

### `shared-context-improved.md`

Purpose: The shared profile plus strong routing rules for the optional context-improved toolchain.

Use this when:

- you have enabled `profiles/optional/opencode.context-improved.json`
- you have applied `./scripts/enable-optional.sh context-improved` or installed this AGENTS profile with `./scripts/install-profile.sh --apply`
- local `ast_grep` and enabled `context7` are actually available in the running environment
- `cymbal` is available on `PATH` when you want agents to start unfamiliar-code navigation there; the context-improved install attempts to wire its OpenCode hook when present, without making hook success a bundle requirement
- you want agents to prefer the richer context and navigation workflow explicitly

### `personal-context-improved.md`

Purpose: The personal-default profile plus strong routing rules for the optional context-improved toolchain. Writing guidance is identical to personal-default.

Use this when:

- you want the same writing guidance as personal-default, with internal reports remaining neutral unless requested
- you have enabled `profiles/optional/opencode.context-improved.json`
- you have applied `./scripts/enable-optional.sh context-improved` or installed this AGENTS profile with `./scripts/install-profile.sh --apply`
- you want the AGENTS policy to assume the context-improved tool bundle is present
- `cymbal` is available on `PATH` when you want agents to start unfamiliar-code navigation there; the context-improved install attempts to wire its OpenCode hook when present, without making hook success a bundle requirement

## Install selection

The installer uses `shared` by default.

By default, the installer replaces the selected `AGENTS.md` after backing it up. When the operator needs to keep an existing file and reconcile the new routing rules afterward, the merge flow should use `OPENCODE_AGENTS_MODE=skip` so the user's file stays in place.

Install the shared profile:

```bash
./scripts/install-profile.sh --apply
```

Install the sanitized personal-default profile:

```bash
OPENCODE_AGENTS_PROFILE=personal-default ./scripts/install-profile.sh --apply
```

Install the shared context-improved profile after writing the Context7 key to `secrets/context7` in the target config directory (see the README's MCP API keys section):

```bash
./scripts/write-secret.sh context7
OPENCODE_AGENTS_PROFILE=shared-context-improved ./scripts/install-profile.sh --apply
```

Install the personal context-improved profile the same way:

```bash
OPENCODE_AGENTS_PROFILE=personal-context-improved ./scripts/install-profile.sh --apply
```

Some notes:

- the `*-context-improved` AGENTS profiles auto-apply `context-improved` during `./scripts/install-profile.sh --apply`; use `./scripts/enable-optional.sh context-improved` when you want to add the bundle after a plain install
- the `*-context-improved` install commands require `jq`, `uvx`, and a non-blank `secrets/context7` file under the selected `OPENCODE_CONFIG_DIR` because the installer preflights and auto-applies the matching bundle; `cymbal` remains optional
- `cymbal hook install opencode --scope user` also runs during a plain `./scripts/install-profile.sh --apply` when `cymbal` is already on `PATH`
- the plain `shared` and `personal-default` profiles are the capability-safe defaults for the base install
- `skip` is the preservation path for an existing `AGENTS.md`; it leaves the file untouched so the agent can fold in the new guidance structurally afterward

The installer backs up any existing target config files before replacing them.
