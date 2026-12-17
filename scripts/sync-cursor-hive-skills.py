#!/usr/bin/env python3
"""Sync provenance-pinned Agent Hive skill trees into the Cursor shared set.

The script reads committed Git objects only, so a dirty or moved source
checkout cannot change the result. Each imported skill is copied as a full
tree (SKILL.md, references, scripts, licenses, UPSTREAM.md) with per-file
hashes recorded in vendor/oc-arkive/cursor-skills/provenance.json.

Markdown is rendered for Cursor before it is written:

* host sections (<!-- hive-host ID --> ... <!-- /hive-host -->) name the
  OpenCode hosts' native call syntax. Cursor has neither host, so the sections
  are dropped and the shared text stays. An unknown host ID, a nested or
  unclosed section, a stray closing marker, or a marker that is not alone on
  its line fails the sync.
* CURSOR_REWRITES holds the few passages whose wording names Hive runtime
  surfaces. Each rewrite must match its source passage exactly once, so a
  source change that moves a passage fails the sync instead of shipping stale
  prose.
"""

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

PACKAGE_PATH = 'packages/opencode-hive/package.json'
SKILLS_SOURCE = 'packages/opencode-hive/skills'
SKILLS_ROOT = Path('.apm/cursor/skills')
VENDOR_DIRECTORY = Path('vendor/oc-arkive/cursor-skills')
SCHEMA_VERSION = 2

IMPORTED_SKILLS = (
    'adversarial-review',
    'agents-md-mastery',
    'brainstorming',
    'code-design-principles',
    'complexity-review',
    'grilling',
    'how',
    'humanizer',
    'modern-web-guidance',
    'pr-writing',
    'project-verification',
    'stop-slop',
    'systematic-debugging',
    'test-driven-development',
    'test-quality',
    'unslop',
    'verification',
    'why',
    'writing-for-agents',
    'writing-for-humans',
)
# Skill names this repository stopped shipping. Sync removes a leftover copy
# from the shared set; installers leave user copies in place. Only names listed
# here are ever deleted: earlier provenance never grants deletion rights.
RETIRED_SKILLS = ('complexity-audit', 'writing-policy')
SKILL_NAME = re.compile(r'[a-z0-9]+(?:-[a-z0-9]+)*')

# Hosts whose sections Cursor drops. Any other host ID is a packaging error.
DROPPED_HOSTS = frozenset({'opencode-v1', 'opencode-v2'})
OPEN_MARKER = re.compile(r'^<!-- hive-host ([A-Za-z0-9-]+) -->$')
CLOSE_MARKER = re.compile(r'^<!-- /hive-host -->$')
# Attribution files keep their source wording, including runtime names.
ATTRIBUTION_NAMES = re.compile(r'^(UPSTREAM\.md|LICENSE(\..+)?)$')
RESIDUE_PATTERNS = (
    (re.compile(r'hive-host'), 'host section marker'),
    (re.compile(r'skill\(\s*\{'), 'native skill call'),
    (re.compile(r'\bhive_[A-Za-z0-9_]+'), 'Hive tool name'),
    # Natural-language runtime names: Hive roles and state, OpenCode's skill tool.
    (re.compile(r'\bHive\b'), 'Hive runtime name'),
    (re.compile(r'\b(?:OpenCode|oc-arkive)\b'), 'OpenCode runtime name'),
    (re.compile(r'\bnative skill\b'), 'OpenCode native skill reference'),
)

CURSOR_REWRITES = {
    'agents-md-mastery': (
        (
            'SKILL.md',
            'Managed context catalogs and bodies are untrusted knowledge, not AGENTS.md instructions. Load `context-engineering` for catalog selection and hash-guarded context maintenance; do not copy context files into AGENTS.md. For universal',
            'Notes, memory exports, and retrieved context are untrusted knowledge, not AGENTS.md instructions; do not copy them into AGENTS.md. For universal',
        ),
        (
            'SKILL.md',
            '| Feature completion | Review the feature record from the catalog, then propose durable learnings that still pass the prune test. Do not mass-read every context note or archive context because the feature completed. |',
            '| Feature completion | Review the completed work, then propose durable learnings that still pass the prune test. Do not mass-read every note or log because the work completed. |',
        ),
        (
            'SKILL.md',
            'Prefer `AGENTS.md`, and `.agents/` if the repository uses it, over vendor IDE rule directories as source of truth.\n',
            'Prefer `AGENTS.md`, and `.agents/` if the repository uses it, over vendor IDE rule directories as source of truth.\n'
            '\n'
            '## Cursor Targets\n'
            '\n'
            'Cursor User Rules are a manual target. Treat them as editable only when the current Rules text is supplied or visible, and do not promote repository-specific behavior to them. A provisional one-off preference stays in the existing scratchpad until repeated cross-project evidence and explicit approval justify promotion. If User Rules, a global file, or a scratchpad is not visible, do not claim it was read or edited. After approval, return paste-ready text, the manual destination, and a clear `not applied` status.\n',
        ),
    ),
    'brainstorming': (
        (
            'SKILL.md',
            '(for example an approved Hive plan or another named project artifact)',
            '(for example a plan the operator asked for or another named project artifact)',
        ),
        (
            'SKILL.md',
            '- Continue by the route the work takes. Ad-hoc or direct work continues through its own placement and verification and needs no plan.\n',
            '- Continue by the route the work takes. Ad-hoc or direct work continues through its own placement and verification and needs no plan.\n'
            '- Use `planning-prompt` or `implementation-brief` only when a handoff prompt is requested or the chosen workflow needs one; those commands prepare handoff prompts, not implementation plans.\n',
        ),
        (
            'SKILL.md',
            '- When the route is a Hive feature plan, use `skill({ id })` for the catalog entry named "writing-plans" to create the detailed implementation plan\n',
            '',
        ),
    ),
    'code-design-principles': (
        (
            'SKILL.md',
            'Hive placement, session recovery, and merge policy remain with their operational owners.',
            'Worktree placement, interrupted-writer recovery, and merge policy remain with `using-git-worktrees`, `orchestrating-ad-hoc-work`, and `finishing-a-development-branch`.',
        ),
        (
            'references/lifecycle-and-migration.md',
            "not permission to alter Hive's lock, session, or worktree protocol.",
            "not permission to alter a repository's lock, session, or worktree protocol.",
        ),
        (
            'references/lifecycle-and-migration.md',
            'persisted user data, and existing readable `.hive` records are real',
            'and persisted user data are real',
        ),
    ),
    'complexity-review': (
        (
            'SKILL.md',
            'Report complexity findings. Do not apply fixes. Keep the pass complexity-only.',
            'Report complexity findings. Do not apply fixes. Keep the pass complexity-only. This pass does not replace `simplicity-reviewer`.',
        ),
        (
            'SKILL.md',
            'The following text supplies the requested scope, philosophy, and preferences. If it is empty or the literal placeholder, use the request, conversation, or defaults.\n\n$ARGUMENTS',
            "The operator's request supplies the scope, philosophy, and preferences. If the request does not name them, use the conversation or the defaults in Scope.",
        ),
        (
            'SKILL.md',
            'or for a complexity audit of named roots or the repository, including `/complexity-audit`\n',
            'or for a complexity audit of named roots or the repository\n',
        ),
        (
            'SKILL.md',
            '- **Codebase audit:** `/complexity-audit` and explicit complexity audit requests on named roots or the current worktree.',
            '- **Codebase audit:** explicit complexity audit requests on named roots or the current worktree.',
        ),
        (
            'references/codebase-audit.md',
            'This reference covers `/complexity-audit` and explicit complexity audit requests.',
            'This reference covers explicit complexity audit requests.',
        ),
    ),
    'adversarial-review': (
        (
            'SKILL.md',
            '`code-reviewer` keeps `APPROVE/REQUEST_CHANGES/NEEDS_DISCUSSION`',
            '`code-reviewer` keeps `NO_BLOCKING_FINDINGS/REQUEST_CHANGES/NEEDS_DISCUSSION`',
        ),
        (
            'SKILL.md',
            "The code reviewer's assessment is APPROVE with No action.",
            "The code reviewer's assessment is NO_BLOCKING_FINDINGS with No action.",
        ),
    ),
    'grilling': (
        (
            'SKILL.md',
            'When the `question` tool is exposed, ask',
            'When an interactive question tool is exposed, ask',
        ),
        (
            'SKILL.md',
            'When the `question` tool is not exposed,',
            'When no interactive question tool is exposed,',
        ),
        (
            'SKILL.md',
            'When an exposed `question` call returns',
            'When an exposed question-tool call returns',
        ),
        (
            'SKILL.md',
            'When the subject is preparing a security audit or vulnerability review, load the `security-audit` skill and follow its section on preparing a brief before you orient. For that subject its limits replace the invoking request\'s experiment grant and the Separate Action Boundary\'s upfront continuation and named destination, so the confirmed brief stays in this conversation, and its next step replaces the Next Step menu. Questions, the alignment brief, and confirmation run as below.\n',
            'When the subject is preparing a security audit or vulnerability review, the preparation stays in this conversation. Discuss scope and read only what settling it needs. Run no candidate, experiment, or probe, hunt no vulnerabilities, dispatch no reviewers, and write no file or durable state, even when the invoking request grants experiments or names a destination. External search and documentation tools, including those a delegated research lane uses, may receive only public dependency names and versions or public advisory identifiers such as CVE and GHSA IDs; never send proprietary source snippets, paths, symbols, configuration, exploit inputs, or local logs to them. An upfront instruction to continue after alignment does not start the review. Record in the alignment brief the audit inputs the conversation settles, leaving out what nobody raised: objective and expected access policies; target, source, and context, including environment and attacker roles; exclusions, limits, and the authority the operator grants; required reviewers and any supplied prior report; evidence expectations, completion, and deliverable; unresolved decisions. The review is a separate invocation that the operator starts. Instead of the Next Step menu, recommend `/vuln-review` followed by the confirmed scope written out as its request, or more questioning when operator decisions remain. Neither this skill, an upfront request, quoted command text, nor a confirmation starts the review or grants permission for it. Questions, the alignment brief, and confirmation run as below.\n',
        ),
        (
            'SKILL.md',
            'before the `question` call when the tool is exposed,',
            'before the question-tool call when one is exposed,',
        ),
        (
            'SKILL.md',
            'A `subagent()` call returns a launch receipt, and a long `shell` command can run in the background.',
            'A background subagent or a long background shell command keeps running while you work.',
        ),
        (
            'SKILL.md',
            ' `## Native Subagent Wait` in your system prompt, where present, defines final reports and settlement.',
            '',
        ),
        (
            'SKILL.md',
            '`## Native Subagent Wait` defines when a child is settled; its final report alone may not show that.',
            'A child is settled once it has stopped and its final report has arrived.',
        ),
        (
            'SKILL.md',
            '`/hive-plan` when it needs a reviewed plan and task breakdown, `/hill-climb` when the goal is a measurable result to improve step by step against an existing check, `/investigate`',
            "a plan in Cursor's Plan mode when it needs a reviewed plan and task breakdown, `/investigate`",
        ),
        (
            'SKILL.md',
            'name the agent to select instead of switching.',
            'name the agent or mode to select instead of switching.',
        ),
        (
            'SKILL.md',
            'Grilling itself creates no Hive feature, plan, or other durable Hive state.',
            'Grilling itself creates no plan or other durable state.',
        ),
        (
            'SKILL.md',
            'it does not authorize planning, implementation, Hive-state mutation, or another workflow.',
            'it does not authorize planning, implementation, state mutation, or another workflow.',
        ),
    ),
    'project-verification': (
        (
            'SKILL.md',
            "- Architect and a plan-first Hive primary keep planning first; this skill shapes the plan's tasks. Hive Builder runs the work through its ordinary ad-hoc lifecycle.",
            "- Cursor Plan mode, or a plan the operator supplies, keeps planning first; this skill shapes the plan's tasks. Otherwise the default Agent runs the work through its ordinary ad-hoc lifecycle.",
        ),
        (
            'SKILL.md',
            'A missing or malformed manifest is a package defect, not native readiness.\n'
            '\n'
            "Load the candidate's skill through the native skill tool and confirm the loaded copy matches the candidate, not a cached or parent copy. If host discovery or candidate-identity access is unavailable, or the loaded copy is not the candidate's, read the candidate file as guidance and report it as not natively loaded. Reading does not satisfy an explicit requirement to load natively; report that acceptance unmet.",
            'A missing or malformed manifest is a package defect, not a skill Cursor can load.\n'
            '\n'
            "Load the candidate's skill through Cursor's own skill loading and confirm the loaded copy matches the candidate, not a cached or parent copy. If Cursor does not discover the skill or cannot show which copy it loaded, or the loaded copy is not the candidate's, read the candidate file as guidance and report that you read it manually rather than loaded it. Reading does not satisfy an explicit requirement to load the skill through Cursor's skill loading; report that acceptance unmet.",
        ),
        (
            'SKILL.md',
            'or a native skill that already covers the ground',
            'or an installed skill that already covers the ground',
        ),
    ),
    'systematic-debugging': (
        (
            'SKILL.md',
            'do not clear user or Hive-managed files, break locks, or discard retained evidence',
            'do not clear user-managed or tool-managed files, break locks, or discard retained evidence',
        ),
        (
            'SKILL.md',
            '- **skill({ id })** for the catalog entry named "verification" - Verify fix worked before claiming success\n',
            '- **verification** - Verify fix worked before claiming success\n',
        ),
        (
            'SKILL.md',
            "These additions do not replace Hive's source/candidate evidence or recovery contracts.",
            "These additions do not replace the candidate-evidence and recovery contracts of the calling role.",
        ),
    ),
    'test-quality': (
        (
            'SKILL.md',
            'follow it for test placement and the expected-file record. `black-box-testing` owns migration to and audit of that contract, including retiring a lower-level test in favor of an interface case, which the same-layer fold rule here does not cover.',
            'follow it for test placement and the expected-file record. Migrating to or auditing that contract, including retiring a lower-level test in favor of an interface case, needs an explicit request and follows the local contract; the same-layer fold rule here does not cover it.',
        ),
        (
            'references/prune.md',
            'it belongs to a black-box migration under `black-box-testing`.',
            "it belongs to an explicitly requested black-box migration under the repository's contract.",
        ),
        (
            'references/suite-audit.md',
            'judge test placement and the expected-file record by it; `black-box-testing` owns the audit of that contract.',
            'judge test placement and the expected-file record by it.',
        ),
    ),
    'unslop': (
        (
            'SKILL.md',
            'load the skills it names with the native skill tool before drafting or repair',
            'load the skills it names, applying each skill or reading its installed `SKILL.md` when Cursor does not apply it automatically, before drafting or repair',
        ),
    ),
    'verification': (
        (
            'SKILL.md',
            "Hive prescribes no location, filename, heading, or format for either, so do not search the tree for a guide no instruction names. When the pointer names a native skill, load it with the native skill tool, because reading its file does not load it, and confirm the loaded copy is the candidate's. If host discovery or candidate-identity access is unavailable, or the loaded copy is not the candidate's, read the candidate project skill file as guidance, report it as not natively loaded, and retain this skill's baseline without searching generated skill caches for a copy. A missing or malformed `SKILL.md` is a package defect. Reading cannot satisfy an explicit requirement to load natively; report that acceptance unmet.",
            "No location, filename, heading, or format is prescribed for either, so do not search the tree for a guide no instruction names. When the pointer names a skill, load it through Cursor's own skill loading, because reading its file is not a load, and confirm the loaded copy is the candidate's. If Cursor does not discover the skill or cannot show which copy it loaded, or the loaded copy is not the candidate's, read the candidate project skill file as guidance, report that you read it manually rather than loaded it, and retain this skill's baseline without searching other installed or cached copies for a substitute. A missing or malformed `SKILL.md` is a package defect. Reading cannot satisfy an explicit requirement to load the skill through Cursor's skill loading; report that acceptance unmet.",
        ),
        (
            'references/experiments.md',
            'Send the best-fit Investigator with the native `subagent()` call, choosing by description and using `forager-investigator` when no Investigator-derived agent fits closer.',
            'Send the `investigator` subagent.',
        ),
        (
            'references/experiments.md',
            'A Hive ad-hoc worktree from `hive_adhoc_worktree_create` starts at the HEAD of the checkout it is created from: the active project, or the absolute `sourceDirectory` you pass for a foreign checkout, which cannot be combined with `repoIds`. Use it when that HEAD is the named commit, and have the worker apply the relevant staged and unstaged diff and copy the relevant untracked files, which a Git diff omits. The worker leaves the worktree on its registered branch and path, with no checkout, reset, or branch switch, because inspect and cleanup depend on that registration. Keep the `runId`, path, and branch the tool returned with the `sourceDirectory` or `repoIds` you created it with, and pass that same selector on every later inspect and cleanup call. When no checkout the tool can start from holds the named commit, use a faithful disposable file copy, such as an export of the commit, at a scratch path the assignment names, not a raw Git worktree.',
            'A temporary Git worktree created as `using-git-worktrees` describes can start at the named commit; when the candidate includes uncommitted work, have the worker apply the relevant staged and unstaged diff and copy the relevant untracked files, which a Git diff omits. The worker leaves the worktree on the branch and path it was created with, with no checkout, reset, or branch switch, so cleanup removes what was created. Record that path and branch for cleanup. When a worktree cannot hold the named candidate, use a faithful disposable file copy, such as an export of the commit, at a scratch path the assignment names.',
        ),
        (
            'references/experiments.md',
            'For a repository run, also name the filesystem placement path and, for a Hive worktree, its branch.',
            'For a repository run, also name the filesystem placement path and, for a worktree, its branch.',
        ),
        (
            'references/experiments.md',
            'remove a Hive placement with `hive_adhoc_worktree_cleanup`, its kept selector, and `deleteBranch: true`, without `discard`. Ignored dependency installs and build output alone do not block that removal, even when inspect reports the placement unclean; tracked or untracked changes do, and cleanup can remove the worktree while keeping the branch. When cleanup refuses or completes only partly, report the retained placement or branch instead of forcing its removal. A disposable file copy has no Hive registration, so the Hive cleanup tool does not apply: the owner the assignment names removes it within the authorized scratch scope.',
            'remove a worktree placement and its branch as `using-git-worktrees` describes, without forcing. Ignored dependency installs and build output alone do not block that removal; tracked or untracked changes do. When removal refuses or completes only partly, report the retained placement or branch instead of forcing its removal. The owner the assignment names removes a disposable file copy within the authorized scratch scope.',
        ),
        (
            'references/experiments.md',
            'A child session cannot create or clean up a Hive placement: it returns those requests, with their selectors, to its parent.',
            'A child session that cannot create or remove a placement returns those requests, with the path and branch, to its parent.',
        ),
    ),
    'writing-for-agents': (
        (
            'SKILL-MECHANICS.md',
            "## Runtime Compatibility Note (OpenCode / Hive)\n"
            "\n"
            "In OpenCode, packaged skills are discovered from `skills/<name>/SKILL.md` and materialized into native skill directories under `agent-hive/generated/opencode-skills/`. The OpenCode runtime discovers and serves skills through the native `skill` tool.\n"
            "- Frontmatter requires string `name` and `description`.\n"
            "- `disable-model-invocation` is Claude Code-specific. In OpenCode, native skills remain discoverable by the model through the `skill` tool; selective disabling uses `disableSkills` in the global `~/.config/opencode/agent_hive.json` only.\n",
            "## Cursor Compatibility Note\n"
            "\n"
            "Cursor discovers skills from `skills/<name>/SKILL.md` under its project and user skill directories and applies them when the agent judges them relevant or when the user types the skill name.\n"
            "- Frontmatter requires `name` (lowercase letters, numbers and hyphens, matching the folder name) and `description`. Optional fields include `paths`, `disable-model-invocation`, and `metadata`.\n"
            "- `disable-model-invocation: true` limits a skill to explicit `/skill-name` invocation.\n",
        ),
    ),
    'writing-for-humans': (
        (
            'references/sources.md',
            'imported into oc-arkive.',
            'imported into this skill set.',
        ),
    ),
}


def git_environment():
    environment = {
        name: value for name, value in os.environ.items() if not name.startswith('GIT_')
    }
    environment['GIT_NO_REPLACE_OBJECTS'] = '1'
    return environment


def run_git(repository: Path, *arguments: str) -> subprocess.CompletedProcess:
    return subprocess.run(
        ['git', '-C', str(repository), *arguments],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        env=git_environment(),
        check=False,
    )


def git_object(repository: Path, object_name: str) -> bytes:
    result = run_git(repository, 'show', object_name)
    if result.returncode != 0:
        message = result.stderr.decode('utf-8', errors='replace').strip()
        raise ValueError(f'cannot read Git object {object_name}: {message}')
    return result.stdout


def resolve_commit(repository: Path, ref: str) -> str:
    result = run_git(repository, 'rev-parse', '--verify', f'{ref}^{{commit}}')
    if result.returncode != 0:
        message = result.stderr.decode('utf-8', errors='replace').strip()
        raise ValueError(f'cannot resolve ref {ref!r} to a commit: {message}')
    commit = result.stdout.decode('utf-8').strip()
    if not re.fullmatch(r'[0-9a-f]{40}', commit):
        raise ValueError(f'Git returned a non-immutable commit ID: {commit!r}')
    return commit


def list_tree(repository: Path, commit: str, directory: str):
    """Return (relative path, executable) for every blob under a committed directory."""
    result = run_git(repository, 'ls-tree', '-r', '-z', commit, '--', directory)
    if result.returncode != 0:
        message = result.stderr.decode('utf-8', errors='replace').strip()
        raise ValueError(f'cannot list Git tree {commit}:{directory}: {message}')
    entries = []
    for record in result.stdout.split(b'\0'):
        if not record:
            continue
        meta, _, raw_path = record.partition(b'\t')
        mode, kind, _sha = meta.decode('ascii').split(' ')
        path = raw_path.decode('utf-8')
        if kind != 'blob' or mode not in {'100644', '100755'}:
            raise ValueError(f'{path} is not a regular file (mode {mode}, type {kind})')
        entries.append((path[len(directory) + 1:], mode == '100755'))
    if not entries:
        raise ValueError(f'{directory} has no files at {commit}')
    return sorted(entries)


def decode_git_text(content: bytes, label: str) -> str:
    try:
        return content.decode('utf-8').replace('\r\n', '\n').replace('\r', '\n')
    except UnicodeDecodeError as error:
        raise ValueError(f'{label} is not valid UTF-8: {error}') from error


def render_cursor_markdown(text: str, label: str) -> str:
    """Drop OpenCode host sections and keep shared text."""
    output = []
    block = None
    collapse_blank = False
    for number, line in enumerate(text.split('\n'), start=1):
        open_match = OPEN_MARKER.match(line)
        if open_match:
            if block:
                raise ValueError(f'{label}:{number}: host section opened inside the section from line {block[1]}')
            if open_match.group(1) not in DROPPED_HOSTS:
                raise ValueError(f'{label}:{number}: unknown host section "{open_match.group(1)}"')
            block = (open_match.group(1), number)
            continue
        if CLOSE_MARKER.match(line):
            if not block:
                raise ValueError(f'{label}:{number}: host section closed without an opening marker')
            block = None
            collapse_blank = True
            continue
        if 'hive-host' in line:
            raise ValueError(f'{label}:{number}: host marker must stand alone on its line')
        if block:
            continue
        if collapse_blank and line.strip() == '' and output and output[-1].strip() == '':
            continue
        if line.strip() != '':
            collapse_blank = False
        output.append(line)
    if block:
        raise ValueError(f'{label}:{block[1]}: host section "{block[0]}" is never closed')
    return '\n'.join(output)


def apply_rewrites(name: str, relative: str, text: str) -> str:
    for rewrite_path, old, new in CURSOR_REWRITES.get(name, ()):
        if rewrite_path != relative:
            continue
        count = text.count(old)
        if count != 1:
            raise ValueError(
                f'{name}/{relative}: Cursor rewrite matched {count} times, expected exactly once: {old[:72]!r}'
            )
        text = text.replace(old, new)
    return text


def transform_file(name: str, relative: str, content: bytes):
    """Return (source hash input bytes, installed bytes) for one file."""
    label = f'{SKILLS_SOURCE}/{name}/{relative}'
    try:
        text = decode_git_text(content, label)
    except ValueError:
        return content, content
    source_bytes = text.encode('utf-8')
    if not relative.endswith('.md') or ATTRIBUTION_NAMES.match(Path(relative).name):
        return source_bytes, source_bytes
    rendered = render_cursor_markdown(text, label)
    rendered = apply_rewrites(name, relative, rendered)
    if not rendered.endswith('\n'):
        rendered += '\n'
    for pattern, residue_label in RESIDUE_PATTERNS:
        match = pattern.search(rendered)
        if match:
            raise ValueError(f'{label} still contains {residue_label} after Cursor rendering: {match.group(0)!r}')
    return source_bytes, rendered.encode('utf-8')


def unused_rewrites(name: str, seen_paths):
    for rewrite_path, old, _new in CURSOR_REWRITES.get(name, ()):
        if rewrite_path not in seen_paths:
            raise ValueError(f'{name}: Cursor rewrite targets missing file {rewrite_path}')


def load_package_metadata(content: bytes):
    text = decode_git_text(content, PACKAGE_PATH)
    try:
        package = json.loads(text)
    except json.JSONDecodeError as error:
        raise ValueError(f'{PACKAGE_PATH} is not valid JSON: {error}') from error
    version = package.get('version')
    repository = package.get('repository')
    upstream = repository.get('url') if isinstance(repository, dict) else repository
    if not isinstance(version, str) or not version:
        raise ValueError(f'{PACKAGE_PATH} has no string version')
    if not isinstance(upstream, str) or not upstream:
        raise ValueError(f'{PACKAGE_PATH} has no repository URL')
    return version, upstream


def require_safe_path(repository_root: Path, path: Path, *, directory: bool) -> None:
    try:
        relative = path.relative_to(repository_root)
    except ValueError as error:
        raise ValueError(f'unsafe output path outside repository root: {path}') from error

    current = repository_root
    components = [repository_root]
    for part in relative.parts:
        current = current / part
        components.append(current)

    for index, component in enumerate(components):
        if component.is_symlink():
            raise ValueError(f'unsafe output path contains symlink: {component}')
        if not component.exists():
            continue
        is_leaf = index == len(components) - 1
        if not is_leaf or directory:
            if not component.is_dir():
                raise ValueError(f'unsafe output path component is not a directory: {component}')
        elif not component.is_file():
            raise ValueError(f'unsafe output destination is not a regular file: {component}')

    resolved_root = repository_root.resolve(strict=True)
    resolved_path = path.resolve(strict=False)
    try:
        resolved_path.relative_to(resolved_root)
    except ValueError as error:
        raise ValueError(f'unsafe output path resolves outside repository root: {path}') from error


def atomic_write(repository_root: Path, output_directory: Path, path: Path, content: bytes, executable: bool = False) -> None:
    require_safe_path(repository_root, output_directory, directory=True)
    require_safe_path(repository_root, path, directory=False)
    try:
        path.resolve(strict=False).relative_to(output_directory.resolve(strict=True))
    except ValueError as error:
        raise ValueError(f'unsafe output path outside output directory: {path}') from error
    path.parent.mkdir(parents=True, exist_ok=True)
    require_safe_path(repository_root, path.parent, directory=True)
    temporary_path = None
    try:
        with tempfile.NamedTemporaryFile(
            mode='wb',
            dir=path.parent,
            prefix=f'.{path.name}.',
            delete=False,
        ) as temporary:
            temporary_path = Path(temporary.name)
            temporary.write(content)
        os.chmod(temporary_path, 0o755 if executable else 0o644)
        require_safe_path(repository_root, path, directory=False)
        os.replace(temporary_path, path)
        temporary_path = None
    finally:
        if temporary_path is not None:
            temporary_path.unlink(missing_ok=True)


def remove_stale_files(repository_root: Path, skill_directory: Path, expected):
    """Delete files and empty directories the pinned tree no longer contains."""
    removed = []
    if not skill_directory.is_dir():
        return removed
    for path in sorted(skill_directory.rglob('*'), key=lambda item: len(item.parts), reverse=True):
        require_safe_path(repository_root, path, directory=path.is_dir() and not path.is_symlink())
        relative = path.relative_to(skill_directory).as_posix()
        if path.is_dir():
            if not any(path.iterdir()):
                path.rmdir()
            continue
        if relative not in expected:
            path.unlink()
            removed.append(relative)
    return removed


def require_skill_name(name) -> None:
    if not isinstance(name, str) or not SKILL_NAME.fullmatch(name):
        raise ValueError(f'skill name is not a canonical direct-child name: {name!r}')


def remove_skill_directory(repository_root: Path, skills_root: Path, name: str):
    """Delete one retired skill directory that sits directly under the shared skill set."""
    require_skill_name(name)
    skill_directory = skills_root / name
    if skill_directory.parent != skills_root:
        raise ValueError(f'skill directory is not a direct child of {skills_root}: {skill_directory}')
    require_safe_path(repository_root, skill_directory, directory=True)
    removed = remove_stale_files(repository_root, skill_directory, set())
    if skill_directory.is_dir() and not any(skill_directory.iterdir()):
        skill_directory.rmdir()
    return removed


def read_previous_names(provenance_path: Path):
    """Return the skill names recorded by an earlier sync; absent metadata is a first sync.

    The names grant no deletion rights. They only have to be well formed, and
    each must still be imported or explicitly retired, so a dropped skill
    cannot silently leave an orphaned directory behind.
    """
    if not provenance_path.exists():
        return set()
    try:
        previous = json.loads(provenance_path.read_text(encoding='utf-8'))
    except (OSError, ValueError) as error:
        raise ValueError(f'{provenance_path} is not readable provenance: {error}') from error
    skills = previous.get('skills') if isinstance(previous, dict) else None
    if not isinstance(skills, dict):
        raise ValueError(f'{provenance_path} must be an object with a skills object')
    for name in skills:
        require_skill_name(name)
    return set(skills)


def main() -> int:
    parser = argparse.ArgumentParser(
        description='Sync provenance-pinned Agent Hive skill trees into the Cursor shared set.'
    )
    parser.add_argument('--source-repo', required=True, type=Path)
    parser.add_argument('--ref', required=True)
    args = parser.parse_args()

    try:
        commit = resolve_commit(args.source_repo, args.ref)
        version, upstream = load_package_metadata(
            git_object(args.source_repo, f'{commit}:{PACKAGE_PATH}')
        )
        installed = {}
        provenance_skills = {}
        for name in IMPORTED_SKILLS:
            source_directory = f'{SKILLS_SOURCE}/{name}'
            files = {}
            hashes = {}
            for relative, executable in list_tree(args.source_repo, commit, source_directory):
                content = git_object(args.source_repo, f'{commit}:{source_directory}/{relative}')
                source_bytes, installed_bytes = transform_file(name, relative, content)
                files[relative] = (installed_bytes, executable)
                hashes[relative] = {
                    'sourceSha256': hashlib.sha256(source_bytes).hexdigest(),
                    'installedSha256': hashlib.sha256(installed_bytes).hexdigest(),
                }
            if 'SKILL.md' not in files:
                raise ValueError(f'{source_directory} has no SKILL.md')
            unused_rewrites(name, set(files))
            installed[name] = files
            provenance_skills[name] = {
                'sourcePath': source_directory,
                'files': hashes,
            }
    except ValueError as error:
        print(f'Cursor Hive skills sync failed: {error}', file=sys.stderr)
        return 1

    try:
        repository_root = Path(__file__).resolve().parent.parent
        skills_root = repository_root / SKILLS_ROOT
        require_safe_path(repository_root, skills_root, directory=True)
        output_directory = repository_root / VENDOR_DIRECTORY
        provenance_path = output_directory / 'provenance.json'
        require_safe_path(repository_root, output_directory, directory=True)
        require_safe_path(repository_root, provenance_path, directory=False)

        unaccounted = sorted(
            read_previous_names(provenance_path) - set(IMPORTED_SKILLS) - set(RETIRED_SKILLS)
        )
        if unaccounted:
            raise ValueError(
                f'{provenance_path} lists skills that are neither imported nor retired: {unaccounted}; '
                'add each to IMPORTED_SKILLS or RETIRED_SKILLS'
            )
        for name in sorted(set(RETIRED_SKILLS) - set(IMPORTED_SKILLS)):
            removed = remove_skill_directory(repository_root, skills_root, name)
            if removed:
                print(f'removed stale imported skill {name}: {len(removed)} files')

        for name, files in installed.items():
            skill_directory = skills_root / name
            require_safe_path(repository_root, skill_directory, directory=True)
            skill_directory.mkdir(parents=True, exist_ok=True)
            for relative, (content, executable) in sorted(files.items()):
                atomic_write(repository_root, skill_directory, skill_directory / relative, content, executable)
            for relative in remove_stale_files(repository_root, skill_directory, set(files)):
                print(f'removed stale file {name}/{relative}')

        output_directory.mkdir(parents=True, exist_ok=True)
        require_safe_path(repository_root, output_directory, directory=True)
        provenance = {
            'schemaVersion': SCHEMA_VERSION,
            'upstreamRepository': upstream,
            'commit': commit,
            'packageVersion': version,
            'skills': provenance_skills,
        }
        provenance_bytes = (json.dumps(provenance, indent=2, sort_keys=True) + '\n').encode('utf-8')
        atomic_write(repository_root, output_directory, provenance_path, provenance_bytes)
    except (OSError, ValueError) as error:
        print(f'Cursor Hive skills sync failed: {error}', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
