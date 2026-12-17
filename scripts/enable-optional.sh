#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
TARGET_DIR="${OPENCODE_CONFIG_DIR:-${HOME}/.config/opencode}"
TARGET_JSON="${TARGET_DIR}/opencode.json"
SNIPPET_NAME="${1:-}"
SKIP_BACKUP="${OPENCODE_OPTIONAL_SKIP_BACKUP:-0}"

usage() {
  printf 'Usage: %s <snippet-name>\n' "$(basename "$0")" >&2
  printf 'Available snippets:\n' >&2
  for snippet_file in "${REPO_ROOT}"/profiles/optional/opencode.*.json; do
    basename "${snippet_file}" | sed 's/^opencode\.\(.*\)\.json$/  \1/' >&2
  done
}

if [[ -z "${SNIPPET_NAME}" ]]; then
  usage
  exit 1
fi

SNIPPET_FILE="${REPO_ROOT}/profiles/optional/opencode.${SNIPPET_NAME}.json"
if [[ ! -f "${SNIPPET_FILE}" ]]; then
  printf 'Unknown snippet: %s\n' "${SNIPPET_NAME}" >&2
  usage
  exit 1
fi

if [[ ! -f "${TARGET_JSON}" ]]; then
  printf 'Target config not found: %s\n' "${TARGET_JSON}" >&2
  exit 1
fi

if ! command -v jq >/dev/null 2>&1; then
  printf 'jq is required to merge optional snippets.\n' >&2
  exit 1
fi

check_command() {
  local binary="$1"
  if ! command -v "${binary}" >/dev/null 2>&1; then
    printf 'Missing prerequisite on PATH: %s\n' "${binary}" >&2
    exit 1
  fi
}

# Snippets reference API keys as {file:secrets/<name>}, which Opencode resolves
# relative to the config directory and refuses to start without.
check_secret_file() {
  local secret_path="${TARGET_DIR}/secrets/$1"
  if [[ ! -f "${secret_path}" || ! -r "${secret_path}" ]] || ! LC_ALL=C grep -q '[^[:space:]]' "${secret_path}"; then
    printf 'Secret file is missing, unreadable, or blank: %s\n' "${secret_path}" >&2
    exit 1
  fi
}

BACKUP_DIR=""

# One backup directory per run, created on first use. mktemp keeps it unique when
# two runs start in the same second, so a later run cannot overwrite an earlier backup.
backup_json() {
  local source_path="$1"
  local backup_name="$2"

  if [[ "${SKIP_BACKUP}" == "1" ]]; then
    return
  fi

  if [[ -f "${source_path}" ]]; then
    if [[ -z "${BACKUP_DIR}" ]]; then
      mkdir -p "${TARGET_DIR}/.backup"
      BACKUP_DIR="$(mktemp -d "${TARGET_DIR}/.backup/$(date +%Y%m%d-%H%M%S).XXXXXX")"
    fi
    cp -a "${source_path}" "${BACKUP_DIR}/${backup_name}"
  fi
}

merge_json() {
  local target_path="$1"
  local snippet_path="$2"
  local tmpfile

  tmpfile="$(mktemp)"
  jq -s '.[0] * .[1]' "${target_path}" "${snippet_path}" > "${tmpfile}"
  install -m 0644 "${tmpfile}" "${target_path}"
  rm -f "${tmpfile}"
}

if ! jq -se '
  length == 1 and (.[0] |
    type == "object" and
    (has("plugin") or has("agent") | not) and
    ((has("mcp") | not) or (.mcp |
      type == "object" and (keys - ["servers"] == []) and
      ((has("servers") | not) or (.servers | type == "object"))
    ))
  )
' "${TARGET_JSON}" >/dev/null 2>&1; then
  printf 'Expected a V2 profile in %s (plugins, agents, mcp.servers). Review your config and run ./scripts/install-profile.sh --apply before enabling bundles.\n' "${TARGET_JSON}" >&2
  exit 1
fi

case "${SNIPPET_NAME}" in
  context-improved)
    check_command uvx
    check_secret_file context7
    ;;
  chrome-devtools)
    check_command npx
    ;;
  mcp-context7-enabled)
    check_secret_file context7
    ;;
  keenable)
    check_secret_file keenable
    ;;
  railway)
    check_command railway
    ;;
esac

backup_json "${TARGET_JSON}" "opencode.json"
merge_json "${TARGET_JSON}" "${SNIPPET_FILE}"

if [[ "${SNIPPET_NAME}" == "context-improved" ]]; then
  if command -v cymbal >/dev/null 2>&1; then
    if ! OPENCODE_CONFIG_DIR="${TARGET_DIR}" cymbal hook install opencode --scope user; then
      printf 'Warning: failed to install optional Cymbal OpenCode hook.\n' >&2
    fi
  fi
fi

printf 'Applied %s to %s\n' "${SNIPPET_NAME}" "${TARGET_JSON}"
case "${SNIPPET_NAME}" in
  railway) printf 'The railway MCP reuses the Railway CLI sign-in; run `railway login` if it is not signed in.\n' ;;
  atlassian) printf 'Open /mcps in OpenCode and select atlassian to complete the OAuth sign-in.\n' ;;
esac
if [[ -n "${BACKUP_DIR}" ]]; then
  printf 'Backed up the previous config to %s\n' "${BACKUP_DIR}"
fi
