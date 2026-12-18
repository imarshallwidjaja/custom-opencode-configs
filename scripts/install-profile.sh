#!/usr/bin/env bash

set -euo pipefail

usage() {
  printf '%s\n' 'Usage: ./scripts/install-profile.sh [--apply | --help]' \
    'No arguments previews the install without changes or hooks.' \
    '--apply installs immediately; --help prints this usage.'
}

if (( $# > 1 )); then
  usage >&2
  exit 2
fi
MODE=apply
case "${1:-}" in
  --apply) ;;
  --help) usage; exit 0 ;;
  *)
    if (( $# != 0 )); then
      printf 'Unknown argument: %s\n' "$1" >&2
      usage >&2
      exit 2
    fi
    MODE=preview
    ;;
esac

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
TARGET_DIR="${OPENCODE_CONFIG_DIR:-${HOME}/.config/opencode}"
AGENTS_SKILLS_DIR="${AGENTS_SKILLS_DIR:-${HOME}/.agents/skills}"
AGENTS_PROFILE="${OPENCODE_AGENTS_PROFILE:-shared}"
OPENCODE_LOCAL_SKILLS=(
  writing-skills
)
OPENCODE_RETIRED_SKILLS=(
  code-reviewer
  docker-mastery
  verification-before-completion
  verification-reviewer
  writing-policy
  ast-grep
  using-git-worktrees
  finishing-a-development-branch
  consolidate-test-suites
  root-cause-finder
  context-mode
  background-delegation
  complexity-audit
)
SHARED_SKILLS=(
  aero-design
  applied-design-theory
  connecting-atlassian-tools
  cymbal
  decomposing-work
  drawio-skill
  frontend-slides
  hard-cut
  managing-work-in-jira
  react-best-practices
  resume-tailoring
  running-agile-delivery
  ui-mockups
  web-design-guidelines
  working-with-atlassian
  writing-work-items
)
HIVE_BUNDLED_SKILLS=(
  adversarial-review
  agents-md-mastery
  black-box-testing
  brainstorming
  code-design-principles
  complexity-review
  context-engineering
  council
  dispatching-parallel-agents
  executing-plans
  grilling
  hill-climbing
  hive-config
  how
  humanizer
  modern-web-guidance
  orchestrating-ad-hoc-work
  parallel-exploration
  pr-writing
  project-verification
  security-audit
  sharpening
  starting-ad-hoc-implementation
  stop-design-slop
  stop-slop
  systematic-debugging
  test-driven-development
  test-quality
  unslop
  verification
  why
  writing-for-agents
  writing-for-humans
  writing-plans
)
AGENTS_SOURCE="${REPO_ROOT}/profiles/agents/${AGENTS_PROFILE}.md"
AGENTS_MODE="${OPENCODE_AGENTS_MODE:-install}"
BASE_PAYLOAD_DIR="${REPO_ROOT}/profiles/base"
OPENCODE_SOURCE="${BASE_PAYLOAD_DIR}/opencode.json"
AGENT_HIVE_SOURCE="${BASE_PAYLOAD_DIR}/agent_hive.json"
BASE_PLUGINS=(
  shell-agents.js
)
# Snippets install as individual managed files; other files in the target
# snippet directory, including snippet/config.jsonc, are left alone.
SNIPPET_SOURCE_DIR="${BASE_PAYLOAD_DIR}/snippet"
BASE_SNIPPETS=(
  advisor-design.md
  audit-fit.md
  autonomous.md
  braver.md
  cleanup-git.md
  deepen.md
  design-lenses.md
  handoff.md
  higher-abstraction.md
  merge-to-main.md
  milestone-reviews.md
  new-checkout.md
  parallel.md
  propose-first.md
  rca.md
  recover.md
  review-loop.md
  root-target.md
  state-machine.md
  test-scope.md
  untangle.md
)
# Snippets this profile used to install. The install removes these names from
# the target snippet directory after the whole-directory backup.
RETIRED_SNIPPETS=(
  eli5.md
  teach-me.md
)
ENABLE_OPTIONAL_SCRIPT="${SCRIPT_DIR}/enable-optional.sh"
LEGACY_PROMPT_COMMANDS=(
  approve-sync-plan
  compact-summary
  council-directive
  council
  hive-plan
  implementation-planning-prompt
  interview
  start-execution
)

check_command() {
  local binary="$1"
  if ! command -v "${binary}" >/dev/null 2>&1; then
    printf 'Missing prerequisite on PATH: %s\n' "${binary}" >&2
    exit 1
  fi
}

profile_needs_context_improved() {
  case "${AGENTS_PROFILE}" in
    shared-context-improved|personal-context-improved)
      return 0
      ;;
    *)
      return 1
      ;;
  esac
}

preflight_context_improved() {
  check_command jq
  check_command uvx
  local secret_path="${TARGET_DIR}/secrets/context7"
  if [[ ! -f "${secret_path}" || ! -r "${secret_path}" ]] || ! LC_ALL=C grep -q '[^[:space:]]' "${secret_path}"; then
    printf 'Context7 secret file is missing, unreadable, or blank: %s. It is required for %s.\n' "${secret_path}" "${AGENTS_PROFILE}" >&2
    exit 1
  fi
}

list_agents_profiles() {
  local profile_file
  for profile_file in "${REPO_ROOT}"/profiles/agents/*.md; do
    basename "${profile_file}" ".md"
  done | sort
}

# Portable stand-in for GNU `realpath -m`: resolve the longest existing
# directory prefix physically, then apply the missing components lexically.
resolve_path() {
  local path="$1" head tail="" part resolved
  [[ "${path}" == /* ]] || path="${PWD}/${path}"
  while [[ "${path}" == //* ]]; do path="${path#/}"; done
  head="${path}"
  while [[ ! -d "${head}" ]]; do
    tail="${head##*/}/${tail}"
    head="${head%/*}"
    [[ -n "${head}" ]] || head="/"
  done
  resolved="$(cd -P -- "${head}" && pwd -P)" || return 1
  while [[ -n "${tail}" ]]; do
    part="${tail%%/*}"
    tail="${tail#*/}"
    case "${part}" in
      ''|.) ;;
      ..) resolved="${resolved%/*}"; [[ -n "${resolved}" ]] || resolved="/" ;;
      *)
        resolved="${resolved%/}/${part}"
        if [[ -d "${resolved}" ]]; then
          resolved="$(cd -P -- "${resolved}" && pwd -P)" || return 1
        fi
        ;;
    esac
  done
  printf '%s\n' "${resolved}"
}

same_resolved_path() {
  local left right
  left="$(resolve_path "$1")" || return 1
  right="$(resolve_path "$2")" || return 1
  [[ "${left}" == "${right}" ]]
}

abort_if_agents_skills_aliased() {
  local other="$1"
  local label="$2"
  if same_resolved_path "${AGENTS_SKILLS_DIR}" "${other}"; then
    printf 'ERROR: AGENTS_SKILLS_DIR resolves to the same directory as %s (%s)\n' "${label}" "${other}" >&2
    exit 1
  fi
}

DECISION_COUNT=0

note_conflict() {
  printf 'decision needed: conflict: %s is outside the managed install path %s; left in place\n' "$1" "$2" >&2
  DECISION_COUNT=$((DECISION_COUNT + 1))
}

note_conflict_if_outside() {
  local path="$1"
  local managed="$2"
  if same_resolved_path "${path}" "${managed}"; then
    return 0
  fi
  note_conflict "${path}" "${managed}"
}

note_unversioned() {
  printf 'decision needed: unversioned: %s is not packaged by this install; left in place\n' "$1" >&2
  DECISION_COUNT=$((DECISION_COUNT + 1))
}

exit_if_decisions() {
  if [[ "${DECISION_COUNT}" -gt 0 ]]; then
    exit 1
  fi
}

report_opencode_decisions() {
  local skill_name path personal_skills personal_entry personal_name

  path="${TARGET_DIR}/tui.json"
  if [[ -e "${path}" && ! -e "${TARGET_DIR}/cli.json" ]]; then
    printf 'decision needed: %s left in place. Check for V1 plugins such as arkive-compact before OpenCode imports terminal settings into cli.json.\n' "${path}" >&2
    DECISION_COUNT=$((DECISION_COUNT + 1))
  fi

  for skill_name in "${SHARED_SKILLS[@]}"; do
    path="${TARGET_DIR}/skills/${skill_name}"
    if [[ -e "${path}" || -L "${path}" ]]; then
      note_conflict_if_outside "${path}" "${AGENTS_SKILLS_DIR}/${skill_name}"
    fi
  done
  for skill_name in "${HIVE_BUNDLED_SKILLS[@]}"; do
    path="${AGENTS_SKILLS_DIR}/${skill_name}"
    if [[ -e "${path}" || -L "${path}" ]]; then
      note_conflict_if_outside "${path}" "Hive materialization"
    fi
    path="${TARGET_DIR}/skills/${skill_name}"
    if [[ -e "${path}" || -L "${path}" ]]; then
      note_conflict_if_outside "${path}" "Hive materialization"
    fi
  done
  for skill_name in "${OPENCODE_RETIRED_SKILLS[@]}"; do
    path="${AGENTS_SKILLS_DIR}/${skill_name}"
    if [[ -e "${path}" || -L "${path}" ]]; then
      note_unversioned "${path}"
    fi
    path="${TARGET_DIR}/skills/${skill_name}"
    if [[ -e "${path}" || -L "${path}" ]]; then
      note_unversioned "${path}"
    fi
  done
  case "${AGENTS_PROFILE}" in
    personal-default|personal-context-improved)
      personal_skills="${REPO_ROOT}/profiles/personal/skills"
      if [[ -d "${personal_skills}" ]]; then
        for personal_entry in "${personal_skills}"/*; do
          [[ -e "${personal_entry}" ]] || continue
          personal_name="$(basename "${personal_entry}")"
          path="${TARGET_DIR}/skills/${personal_name}"
          if [[ -e "${path}" || -L "${path}" ]]; then
            note_conflict_if_outside "${path}" "${AGENTS_SKILLS_DIR}/${personal_name}"
          fi
        done
      fi
      ;;
  esac
}

# Checks the packaged snippet set and the target snippet paths without writing.
# Source: exactly BASE_SNIPPETS, each a readable regular UTF-8 file with LF line
# endings, a nonempty body, and frontmatter limited to a strict subset that YAML
# reads as strings without type resolution: a `description: ` line and an
# optional `aliases:` block of `  - ` lines, nothing else. A description is
# nonempty plain text whose first character is a letter (any script) and whose
# characters are all printable (no control, tab, or other non-space separator
# characters); it contains no ': ' or ' #' and does not end with ':'. An alias is
# a lowercase ASCII slug that starts with a letter. Neither may be a YAML
# null or boolean word (null, true, false, yes, no, on, off, y, n, in any case).
# A letter-led value cannot be a YAML number or date, and quoted, block, flow,
# and indicator forms cannot start with a letter, so this is not a YAML parser.
# Target: snippet/ and each managed file, when present, must be a real directory
# and regular files, not links. The install writes into snippet/ and backs it up
# whole with `cp -a`, so snippet/ must be readable, writable, and searchable,
# and every entry below it must be readable (directories also searchable); links
# are copied, not followed. `install` replaces a managed file by unlinking it,
# which a sticky snippet/ owned by another user permits only to the file's owner
# or root, so that combination is refused too. A RETIRED_SNIPPETS name that is
# present must also be a regular file the install may unlink; it is removed, not
# followed. An inspection error other than a missing path is a refusal.
plan_snippets() {
  check_command python3
  python3 - "${SNIPPET_SOURCE_DIR}" "${TARGET_DIR}/snippet" "${BASE_SNIPPETS[@]}" --retired "${RETIRED_SNIPPETS[@]}" <<'PY'
import os
import re
import stat
import sys

source, target = sys.argv[1], sys.argv[2]
separator = sys.argv.index("--retired")
names, retired = sys.argv[3:separator], sys.argv[separator + 1:]
slug = re.compile(r"[a-z][a-z0-9]*(?:-[a-z0-9]+)*")
# Letter-led plain words that YAML 1.1 or 1.2 reads as null or boolean.
reserved_words = {"null", "true", "false", "yes", "no", "on", "off", "y", "n"}


def refuse(message):
    print(f"ERROR: {message}", file=sys.stderr)
    raise SystemExit(1)


def check_description(path, value):
    if not value:
        refuse(f"snippet source {path} has empty description")
    if not value[0].isalpha() or not value.isprintable():
        refuse(f"snippet source {path} description must start with a letter and contain only printable characters: {value!r}")
    if ": " in value or " #" in value or value.endswith(":"):
        refuse(f"snippet source {path} description must not contain ': ', ' #', or a trailing ':': {value}")
    if value.lower() in reserved_words:
        refuse(f"snippet source {path} description is a YAML null or boolean word, not text: {value}")


def check_frontmatter(path, text):
    lines = text.split("\n")
    if lines[0] != "---":
        refuse(f"snippet source {path} is missing opening --- frontmatter delimiter")
    try:
        end = lines.index("---", 1)
    except ValueError:
        refuse(f"snippet source {path} has unterminated frontmatter")
    description = None
    aliases = None
    index = 1
    while index < end:
        line = lines[index]
        if line == "description:" or line.startswith("description: "):
            if description is not None:
                refuse(f"snippet source {path} has duplicate description key")
            description = line[len("description:"):].strip(" ")
            check_description(path, description)
        elif line == "aliases:":
            if aliases is not None:
                refuse(f"snippet source {path} has duplicate aliases key")
            aliases = []
            while index + 1 < end and lines[index + 1].startswith("  - "):
                index += 1
                alias = lines[index][len("  - "):]
                if not slug.fullmatch(alias) or alias in reserved_words:
                    refuse(f"snippet source {path} has invalid alias: {alias!r}; aliases are lowercase slugs starting with a letter and are not YAML null or boolean words")
                aliases.append(alias)
            if not aliases:
                refuse(f"snippet source {path} has an empty aliases list")
        else:
            refuse(f"snippet source {path} has unknown or malformed frontmatter line: {line}")
        index += 1
    if description is None:
        refuse(f"snippet source {path} has empty description")
    if not "\n".join(lines[end + 1:]).strip():
        refuse(f"snippet source {path} has an empty body")


if os.path.islink(source) or not os.path.isdir(source):
    refuse(f"snippet source {source} must be a real directory")
try:
    present = set(os.listdir(source))
except OSError as error:
    refuse(f"snippet source {source} is not readable: {error.strerror}")
extra = sorted(present - set(names))
if extra:
    refuse(f"snippet source {source} has entries outside the managed set: {' '.join(extra)}")
for name in names:
    path = os.path.join(source, name)
    if os.path.islink(path) or not os.path.isfile(path):
        refuse(f"snippet source {path} is missing or is not a regular file")
    try:
        with open(path, "rb") as handle:
            data = handle.read()
    except OSError as error:
        refuse(f"snippet source {path} is not readable: {error.strerror}")
    try:
        text = data.decode("utf-8")
    except UnicodeDecodeError:
        refuse(f"snippet source {path} is not valid UTF-8")
    if "\r" in text:
        refuse(f"snippet source {path} must use LF line endings")
    if not text.endswith("\n"):
        refuse(f"snippet source {path} must end with a newline")
    check_frontmatter(path, text)

def target_lstat(path):
    try:
        return os.lstat(path)
    except FileNotFoundError:
        return None
    except OSError as error:
        refuse(f"snippet target {path} cannot be inspected: {error.strerror}")


def check_backup_readable(directory):
    try:
        entries = sorted(os.listdir(directory))
    except OSError as error:
        refuse(f"snippet target {directory} cannot be listed for backup: {error.strerror}")
    for entry in entries:
        path = os.path.join(directory, entry)
        mode = target_lstat(path)
        if mode is None:
            continue
        if stat.S_ISDIR(mode.st_mode):
            if not os.access(path, os.R_OK | os.X_OK, effective_ids=os.access in os.supports_effective_ids):
                refuse(f"snippet target {path} is not readable and searchable for backup")
            check_backup_readable(path)
        elif stat.S_ISREG(mode.st_mode):
            if not os.access(path, os.R_OK, effective_ids=os.access in os.supports_effective_ids):
                refuse(f"snippet target {path} is not readable for backup")


target_mode = target_lstat(target)
if target_mode is not None:
    if not stat.S_ISDIR(target_mode.st_mode):
        refuse(f"snippet target {target} exists and is not a real directory")
    if not os.access(target, os.R_OK | os.W_OK | os.X_OK, effective_ids=os.access in os.supports_effective_ids):
        refuse(f"snippet target {target} must be readable, writable, and searchable")
    # In a sticky directory, unlink needs the caller to own the directory or the
    # file, or to be root. The check uses the effective UID, which is the
    # filesystem UID for ordinary processes.
    euid = os.geteuid()
    sticky_foreign = bool(target_mode.st_mode & stat.S_ISVTX) and euid not in (0, target_mode.st_uid)
    # Managed names are replaced and retired names are removed; both unlink.
    for name, is_retired in [(name, False) for name in names] + [(name, True) for name in retired]:
        path = os.path.join(target, name)
        mode = target_lstat(path)
        if mode is None:
            continue
        if not stat.S_ISREG(mode.st_mode):
            if is_retired:
                refuse(f"snippet target {path} has a retired snippet name and is not a regular file; move it aside and rerun")
            refuse(f"snippet target {path} exists and is not a regular file")
        if sticky_foreign and mode.st_uid != euid:
            action = "removed" if is_retired else "replaced"
            refuse(f"snippet target {path} cannot be {action}: {target} is sticky and owned by another user, so only the file's owner or root may unlink it")
        if is_retired:
            print(f"Would remove retired snippet {path}")
    check_backup_readable(target)
print(f"Would install {len(names)} snippets into {target}; other files there are kept")
PY
}

if [[ "${MODE}" == preview ]]; then
  abort_if_agents_skills_aliased "${TARGET_DIR}" "OpenCode TARGET_DIR"
  abort_if_agents_skills_aliased "${TARGET_DIR}/skills" "OpenCode TARGET_DIR/skills"
  printf 'Would install Opencode profile into %s\n' "${TARGET_DIR}"
  printf 'Would install shared skills into %s\n' "${AGENTS_SKILLS_DIR}"
  printf 'AGENTS profile: %s; mode: %s\n' "${AGENTS_PROFILE}" "${AGENTS_MODE}"
  snippet_status=0
  plan_snippets || snippet_status=$?
  printf 'Run with --apply to install.\n'
  report_opencode_decisions
  if [[ "${snippet_status}" -ne 0 ]]; then
    exit 1
  fi
  exit_if_decisions
  exit 0
fi

check_command opencode
version="$(opencode --version 2>&1)" || version="(failed)"
if [[ ! "${version}" =~ ^opencode\ v2\.([0-9]+)\.([0-9]+)$ ]] ||
   (( 10#${BASH_REMATCH[1]} < 5 || (10#${BASH_REMATCH[1]} == 5 && 10#${BASH_REMATCH[2]} < 1) )); then
  printf 'OpenCode 2.x >= 2.5.1 required; found %s. Install the latest 2.x release. On OpenCode V1, keep your existing profile and pin oc-arkive@7.0.0.\n' "${version}" >&2
  exit 1
fi

if [[ ! -f "${AGENTS_SOURCE}" ]]; then
  printf 'Unknown AGENTS profile: %s\n' "${AGENTS_PROFILE}" >&2
  printf 'Available profiles:\n' >&2
  while IFS= read -r profile_name; do
    printf '  %s\n' "${profile_name}" >&2
  done < <(list_agents_profiles)
  exit 1
fi

case "${AGENTS_MODE}" in
  install|skip)
    ;;
  *)
    printf 'Unknown OPENCODE_AGENTS_MODE: %s\n' "${AGENTS_MODE}" >&2
    printf 'Expected one of: install, skip\n' >&2
    exit 1
    ;;
esac

if profile_needs_context_improved; then
  preflight_context_improved
fi

allowed_entry() {
  local candidate="$1"
  local allowed
  for allowed in $2; do
    if [[ "${candidate}" == "${allowed}" ]]; then
      return 0
    fi
  done
  return 1
}

validate_frontmatter_value() {
  local value="$1"
  local key="$2"
  local label="$3"
  local rest c

  case "${value}" in
    \"*|\'*)
      printf 'ERROR: %s/SKILL.md %s has quoted scalar: %s\n' "${label}" "${key}" "${value}" >&2
      return 1
      ;;
  esac

  case "${value}" in *\\*)
    printf 'ERROR: %s/SKILL.md %s contains backslash: %s\n' "${label}" "${key}" "${value}" >&2
    return 1
    ;;
  esac

  case "${value}" in
    ' '*)
      printf 'ERROR: %s/SKILL.md %s has leading whitespace: %s\n' "${label}" "${key}" "${value}" >&2
      return 1
      ;;
  esac

  case "${value}" in
    *' ')
      printf 'ERROR: %s/SKILL.md %s has trailing whitespace: %s\n' "${label}" "${key}" "${value}" >&2
      return 1
      ;;
  esac

  rest="${value#Use when}"
  if [[ "${rest}" != "${value}" ]]; then
    value="${rest}"
  fi

  case "${value}" in *": "*)
    printf 'ERROR: %s/SKILL.md %s contains unquoted colon-space sequence\n' "${label}" "${key}" >&2
    return 1
    ;;
  esac

  for c in '{' '}' '[' ']'; do
    case "${value}" in *"${c}"*)
      printf 'ERROR: %s/SKILL.md %s contains flow collection delimiter\n' "${label}" "${key}" >&2
      return 1
      ;;
  esac
  done

  case "${value}" in *"#"*)
    printf 'ERROR: %s/SKILL.md %s contains hash character\n' "${label}" "${key}" >&2
    return 1
    ;;
  esac

  return 0
}

validate_skill_frontmatter() {
  local skill_file="$1"
  local expected_name="$2"
  local label="$3"
  local first_line line actual_name="" description="" closed=0
  local name_seen=0 desc_seen=0

  {
    IFS= read -r first_line || true
    if [[ "${first_line}" != "---" ]]; then
      printf 'ERROR: %s/SKILL.md is missing opening --- frontmatter delimiter\n' "${label}" >&2
      return 1
    fi
    while IFS= read -r line; do
      case "${line}" in *$'\t'*)
        printf 'ERROR: %s/SKILL.md frontmatter contains tab\n' "${label}" >&2
        return 1
        ;;
      esac
      case "${line}" in
        ---)
          closed=1
          break
          ;;
        ---*)
          printf 'ERROR: %s/SKILL.md has invalid closing frontmatter delimiter: %s\n' "${label}" "${line}" >&2
          return 1
          ;;
        ' '*|$'\t'*)
          printf 'ERROR: %s/SKILL.md has indented continuation line: %s\n' "${label}" "${line}" >&2
          return 1
          ;;
        name:\ *)
          if [[ "${name_seen}" -eq 1 ]]; then
            printf 'ERROR: %s/SKILL.md has duplicate name key\n' "${label}" >&2
            return 1
          fi
          name_seen=1
          actual_name="${line#name: }"
          validate_frontmatter_value "${actual_name}" name "${label}" || return 1
          ;;
        description:\ *)
          if [[ "${desc_seen}" -eq 1 ]]; then
            printf 'ERROR: %s/SKILL.md has duplicate description key\n' "${label}" >&2
            return 1
          fi
          desc_seen=1
          description="${line#description: }"
          validate_frontmatter_value "${description}" description "${label}" || return 1
          ;;
        description:)
          if [[ "${desc_seen}" -eq 1 ]]; then
            printf 'ERROR: %s/SKILL.md has duplicate description key\n' "${label}" >&2
            return 1
          fi
          desc_seen=1
          description=""
          ;;
        ''|'#'*)
          ;;
        *)
          printf 'ERROR: %s/SKILL.md has unknown or malformed frontmatter line: %s\n' "${label}" "${line}" >&2
          return 1
          ;;
      esac
    done
  } < "${skill_file}"

  if [[ "${closed}" -ne 1 ]]; then
    printf 'ERROR: %s/SKILL.md has unterminated frontmatter\n' "${label}" >&2
    return 1
  fi
  if [[ "${actual_name}" != "${expected_name}" ]]; then
    printf 'ERROR: %s/SKILL.md frontmatter name is %s, expected %s\n' "${label}" "${actual_name:-<missing>}" "${expected_name}" >&2
    return 1
  fi
  if [[ -z "${description}" ]]; then
    printf 'ERROR: %s/SKILL.md has empty description\n' "${label}" >&2
    return 1
  fi
  case "${description}" in
    "Use when"*) ;;
    *)
      printf 'ERROR: %s/SKILL.md description must begin with "Use when"\n' "${label}" >&2
      return 1
      ;;
  esac
}

validate_reference_manifest() {
  local reference_dir="$1"
  local label="$2"
  local allowed_files="$3"
  local entry base required

  if [[ -L "${reference_dir}" || ! -d "${reference_dir}" ]]; then
    printf 'ERROR: %s/references must be a real directory\n' "${label}" >&2
    return 1
  fi
  for entry in "${reference_dir}"/* "${reference_dir}"/.*; do
    [[ -e "${entry}" || -L "${entry}" ]] || continue
    base="$(basename "${entry}")"
    [[ "${base}" == "." || "${base}" == ".." ]] && continue
    if [[ -L "${entry}" ]]; then
      printf 'ERROR: %s/references/%s is a symlink\n' "${label}" "${base}" >&2
      return 1
    fi
    if [[ ! -f "${entry}" ]] || ! allowed_entry "${base}" "${allowed_files}"; then
      printf 'ERROR: %s/references/%s is not in the source manifest\n' "${label}" "${base}" >&2
      return 1
    fi
    if [[ ! -r "${entry}" ]]; then
      printf 'ERROR: %s/references/%s is not readable\n' "${label}" "${base}" >&2
      return 1
    fi
  done
  for required in ${allowed_files}; do
    if [[ -L "${reference_dir}/${required}" || ! -f "${reference_dir}/${required}" ]]; then
      printf 'ERROR: %s/references/%s is missing or is not a regular file\n' "${label}" "${required}" >&2
      return 1
    fi
    if [[ ! -r "${reference_dir}/${required}" ]]; then
      printf 'ERROR: %s/references/%s is not readable\n' "${label}" "${required}" >&2
      return 1
    fi
  done
}

validate_skill_source() {
  local source="$1"
  local expected_name="$2"
  local label="$3"
  local allowed_root_files="$4"
  local allowed_reference_files="$5"
  local entry base required

  if [[ -L "${source}" || ! -d "${source}" ]]; then
    printf 'ERROR: %s must be a real directory\n' "${label}" >&2
    return 1
  fi
  if [[ ! -x "${source}" ]]; then
    printf 'ERROR: %s is not traversable\n' "${label}" >&2
    return 1
  fi
  for entry in "${source}"/* "${source}"/.*; do
    [[ -e "${entry}" || -L "${entry}" ]] || continue
    base="$(basename "${entry}")"
    [[ "${base}" == "." || "${base}" == ".." ]] && continue
    if [[ -L "${entry}" ]]; then
      printf 'ERROR: %s/%s is a symlink\n' "${label}" "${base}" >&2
      return 1
    fi
    if [[ -d "${entry}" ]]; then
      if [[ "${base}" != "references" || -z "${allowed_reference_files}" ]]; then
        printf 'ERROR: %s/%s is not in the source manifest\n' "${label}" "${base}" >&2
        return 1
      fi
    elif [[ ! -f "${entry}" ]] || ! allowed_entry "${base}" "${allowed_root_files}"; then
      printf 'ERROR: %s/%s is not in the source manifest\n' "${label}" "${base}" >&2
      return 1
    else
      if [[ ! -r "${entry}" ]]; then
        printf 'ERROR: %s/%s is not readable\n' "${label}" "${base}" >&2
        return 1
      fi
    fi
  done
  for required in ${allowed_root_files}; do
    if [[ -L "${source}/${required}" || ! -f "${source}/${required}" ]]; then
      printf 'ERROR: %s/%s is missing or is not a regular file\n' "${label}" "${required}" >&2
      return 1
    fi
    if [[ ! -r "${source}/${required}" ]]; then
      printf 'ERROR: %s/%s is not readable\n' "${label}" "${required}" >&2
      return 1
    fi
  done
  if [[ -n "${allowed_reference_files}" ]]; then
    validate_reference_manifest "${source}/references" "${label}" "${allowed_reference_files}" || return 1
  fi
  validate_skill_frontmatter "${source}/SKILL.md" "${expected_name}" "${label}" || return 1
}

validate_skill_source "${REPO_ROOT}/.apm/skills/decomposing-work" decomposing-work ".apm/skills/decomposing-work" "SKILL.md" "decomposition-example.md" || exit 1
validate_skill_source "${REPO_ROOT}/.apm/skills/writing-work-items" writing-work-items ".apm/skills/writing-work-items" "SKILL.md" "work-item-templates.md" || exit 1
case "${AGENTS_PROFILE}" in
  personal-default|personal-context-improved)
    validate_skill_source "${REPO_ROOT}/profiles/personal/skills/ivan-writing" ivan-writing "profiles/personal/skills/ivan-writing" "SKILL.md" "registers.md examples.md" || exit 1
    validate_skill_source "${REPO_ROOT}/profiles/personal/skills/explain-for-ivan" explain-for-ivan "profiles/personal/skills/explain-for-ivan" "SKILL.md" "" || exit 1
    ;;
esac

# Pre-mutation source readability check
preflight_source_readable() {
  local file plugin_name
  local files=("${OPENCODE_SOURCE}" "${AGENT_HIVE_SOURCE}")
  for plugin_name in "${BASE_PLUGINS[@]}"; do
    files+=("${BASE_PAYLOAD_DIR}/plugins/${plugin_name}")
  done
  for file in "${files[@]}"; do
    if [[ ! -r "${file}" ]]; then
      printf 'ERROR: %s is not readable\n' "${file}" >&2
      exit 1
    fi
  done
  if [[ "${AGENTS_MODE}" == "install" && ! -r "${AGENTS_SOURCE}" ]]; then
    printf 'ERROR: %s is not readable\n' "${AGENTS_SOURCE}" >&2
    exit 1
  fi
}
preflight_source_readable
plan_snippets >/dev/null || exit 1

BACKUP_DIR=""

# One backup directory per run, created on first use. mktemp keeps it unique when
# two runs start in the same second, so a rerun cannot overwrite an earlier backup.
ensure_backup_dir() {
  if [[ -z "${BACKUP_DIR}" ]]; then
    mkdir -p "${TARGET_DIR}/.backup"
    BACKUP_DIR="$(mktemp -d "${TARGET_DIR}/.backup/$(date +%Y%m%d-%H%M%S).XXXXXX")"
  fi
}

backup_path() {
  local path="$1"
  if [[ -e "${path}" ]]; then
    ensure_backup_dir
    cp -a "${path}" "${BACKUP_DIR}/$(basename "${path}")"
  fi
}

backup_agents_skill() {
  local skill_name="$1"
  local path="${AGENTS_SKILLS_DIR}/${skill_name}"
  if [[ -e "${path}" || -L "${path}" ]]; then
    ensure_backup_dir
    mkdir -p "${BACKUP_DIR}/agents-skills"
    cp -a "${path}" "${BACKUP_DIR}/agents-skills/${skill_name}"
  fi
}

preflight_agents_skills_dir() {
  local dir="${AGENTS_SKILLS_DIR}"
  local parent
  if [[ -e "${dir}" || -L "${dir}" ]]; then
    if [[ -L "${dir}" || ! -d "${dir}" ]]; then
      printf 'ERROR: AGENTS_SKILLS_DIR exists and is not a directory: %s\n' "${dir}" >&2
      exit 1
    fi
    if [[ ! -w "${dir}" || ! -x "${dir}" ]]; then
      printf 'ERROR: AGENTS_SKILLS_DIR is not writable/traversable: %s\n' "${dir}" >&2
      exit 1
    fi
    return 0
  fi
  parent="${dir}"
  while [[ ! -e "${parent}" && ! -L "${parent}" && "${parent}" != "/" ]]; do
    parent="$(dirname "${parent}")"
  done
  if [[ ! -d "${parent}" || ! -w "${parent}" || ! -x "${parent}" ]]; then
    printf 'ERROR: cannot create AGENTS_SKILLS_DIR: %s\n' "${dir}" >&2
    exit 1
  fi
}

abort_if_agents_skills_aliased "${TARGET_DIR}" "OpenCode TARGET_DIR"
abort_if_agents_skills_aliased "${TARGET_DIR}/skills" "OpenCode TARGET_DIR/skills"
preflight_agents_skills_dir

mkdir -p "${TARGET_DIR}"

backup_path "${TARGET_DIR}/opencode.json"
backup_path "${TARGET_DIR}/agent_hive.json"
backup_path "${TARGET_DIR}/snippet"
for plugin_name in "${BASE_PLUGINS[@]}"; do
  backup_path "${TARGET_DIR}/plugins/${plugin_name}"
done
if [[ "${AGENTS_MODE}" == "install" ]]; then
  backup_path "${TARGET_DIR}/AGENTS.md"
fi
backup_path "${TARGET_DIR}/skills"
backup_path "${TARGET_DIR}/agents"
backup_path "${TARGET_DIR}/commands"

mkdir -p "${TARGET_DIR}/skills" "${TARGET_DIR}/agents" "${AGENTS_SKILLS_DIR}"

install -m 0644 "${OPENCODE_SOURCE}" "${TARGET_DIR}/opencode.json"
install -m 0644 "${AGENT_HIVE_SOURCE}" "${TARGET_DIR}/agent_hive.json"
mkdir -p "${TARGET_DIR}/plugins"
for plugin_name in "${BASE_PLUGINS[@]}"; do
  install -m 0644 "${BASE_PAYLOAD_DIR}/plugins/${plugin_name}" "${TARGET_DIR}/plugins/${plugin_name}"
done
mkdir -p "${TARGET_DIR}/snippet"
for snippet_name in "${BASE_SNIPPETS[@]}"; do
  install -m 0644 "${SNIPPET_SOURCE_DIR}/${snippet_name}" "${TARGET_DIR}/snippet/${snippet_name}"
done
# plan_snippets refused any retired name that is not a regular file, and the
# snippet directory backup above already holds a copy of each file removed here.
for snippet_name in "${RETIRED_SNIPPETS[@]}"; do
  retired_snippet="${TARGET_DIR}/snippet/${snippet_name}"
  if [[ -f "${retired_snippet}" && ! -L "${retired_snippet}" ]]; then
    rm -f -- "${retired_snippet}"
    printf 'Removed retired snippet %s\n' "${retired_snippet}"
  fi
done
if [[ "${AGENTS_MODE}" == "install" ]]; then
  install -m 0644 "${AGENTS_SOURCE}" "${TARGET_DIR}/AGENTS.md"
fi
for skill_name in "${OPENCODE_LOCAL_SKILLS[@]}"; do
  skill_source="${REPO_ROOT}/.apm/skills/${skill_name}"
  if [[ -L "${skill_source}" || ! -d "${skill_source}" ]]; then
    printf 'ERROR: missing OpenCode-local skill source: %s\n' "${skill_source}" >&2
    exit 1
  fi
  rm -rf -- "${TARGET_DIR}/skills/${skill_name}"
  cp -a "${skill_source}" "${TARGET_DIR}/skills/${skill_name}"
done
for skill_name in "${SHARED_SKILLS[@]}"; do
  skill_source="${REPO_ROOT}/.apm/skills/${skill_name}"
  if [[ -L "${skill_source}" || ! -d "${skill_source}" ]]; then
    printf 'ERROR: missing shared skill source: %s\n' "${skill_source}" >&2
    exit 1
  fi
  if [[ -e "${AGENTS_SKILLS_DIR}/${skill_name}" || -L "${AGENTS_SKILLS_DIR}/${skill_name}" ]]; then
    backup_agents_skill "${skill_name}"
  fi
  rm -rf -- "${AGENTS_SKILLS_DIR}/${skill_name}"
  cp -a "${skill_source}" "${AGENTS_SKILLS_DIR}/${skill_name}"
done
if [[ -d "${REPO_ROOT}/.apm/agents" ]]; then
  cp -a "${REPO_ROOT}/.apm/agents/." "${TARGET_DIR}/agents/"
fi
case "${AGENTS_PROFILE}" in
  personal-default|personal-context-improved)
    personal_skills="${REPO_ROOT}/profiles/personal/skills"
    if [[ -d "${personal_skills}" ]]; then
      for personal_entry in "${personal_skills}"/*; do
        [[ -e "${personal_entry}" ]] || continue
        personal_name="$(basename "${personal_entry}")"
        if [[ -e "${AGENTS_SKILLS_DIR}/${personal_name}" || -L "${AGENTS_SKILLS_DIR}/${personal_name}" ]]; then
          backup_agents_skill "${personal_name}"
        fi
        rm -rf -- "${AGENTS_SKILLS_DIR}/${personal_name}"
        cp -a "${personal_entry}" "${AGENTS_SKILLS_DIR}/${personal_name}"
      done
    fi
    ;;
esac
report_opencode_decisions

shopt -s nullglob
if (( ${#LEGACY_PROMPT_COMMANDS[@]} > 0 )); then
  mkdir -p "${TARGET_DIR}/commands"
fi
for prompt_name in "${LEGACY_PROMPT_COMMANDS[@]}"; do
  rm -f "${TARGET_DIR}/commands/${prompt_name}.md"
done
for prompt_file in "${REPO_ROOT}"/.apm/prompts/*.prompt.md; do
  mkdir -p "${TARGET_DIR}/commands"
  prompt_name="$(basename "${prompt_file}" ".prompt.md")"
  install -m 0644 "${prompt_file}" "${TARGET_DIR}/commands/${prompt_name}.md"
done

if profile_needs_context_improved; then
  OPENCODE_CONFIG_DIR="${TARGET_DIR}" OPENCODE_OPTIONAL_SKIP_BACKUP=1 "${ENABLE_OPTIONAL_SCRIPT}" context-improved
fi

if command -v cymbal >/dev/null 2>&1; then
  if ! OPENCODE_CONFIG_DIR="${TARGET_DIR}" cymbal hook install opencode --scope user; then
    printf 'Warning: failed to install optional Cymbal OpenCode hook.\n' >&2
  fi
fi

if ! same_resolved_path "${TARGET_DIR}" "${HOME}/.config/opencode"; then
  printf 'Warning: Agent Hive reads %s regardless of OPENCODE_CONFIG_DIR; it does not read %s.\n' "${HOME}/.config/opencode/agent_hive.json" "${TARGET_DIR}/agent_hive.json" >&2
fi

printf 'Installed Opencode profile into %s\n' "${TARGET_DIR}"
printf 'Installed shared skills into %s\n' "${AGENTS_SKILLS_DIR}"
if [[ "${AGENTS_MODE}" == "install" ]]; then
  printf 'Installed AGENTS profile: %s\n' "${AGENTS_PROFILE}"
else
  printf 'Skipped AGENTS.md replacement; selected profile for manual merge: %s\n' "${AGENTS_PROFILE}"
fi
printf 'Installed canonical Agent Hive config\n'
printf 'Installed shell-agents plugin\n'
printf 'Installed %s snippets into %s\n' "${#BASE_SNIPPETS[@]}" "${TARGET_DIR}/snippet"
if profile_needs_context_improved; then
  printf 'Auto-applied optional bundle: context-improved\n'
fi
if [[ -n "${BACKUP_DIR}" ]]; then
  printf 'Backed up replaced config into %s\n' "${BACKUP_DIR}"
fi
exit_if_decisions
