#!/usr/bin/env bash
set -euo pipefail

# 鎖住「流程守衛掛載在 plugin 的 hooks/hooks.json」。
REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
HOOKS_JSON="hooks/hooks.json"

STAGE_CHECK_REL='hooks/wf-guard-stage-check.sh'
DELEGATE_CWD_REL='hooks/wf-guard-delegate-cwd.sh'
FREEZE_REL='hooks/wf-guard-worktree-freeze.py'
BASH_GUARD_REL='hooks/guard-dangerous-bash.py'
DEV_LOG_REL='hooks/wf-dev-log.sh'

STAGE_CHECK='${CLAUDE_PLUGIN_ROOT}/'"$STAGE_CHECK_REL"
DELEGATE_CWD='${CLAUDE_PLUGIN_ROOT}/'"$DELEGATE_CWD_REL"
FREEZE='${CLAUDE_PLUGIN_ROOT}/'"$FREEZE_REL"
BASH_GUARD='${CLAUDE_PLUGIN_ROOT}/'"$BASH_GUARD_REL"
DEV_LOG='${CLAUDE_PLUGIN_ROOT}/'"$DEV_LOG_REL"

fail() {
  echo "FAIL: $*" >&2
  exit 1
}

echo "=== Test 1: hooks/hooks.json exists, not ignored, valid single JSON object ==="
[ -f "$REPO_ROOT/$HOOKS_JSON" ] || fail "$HOOKS_JSON does not exist"
IGNORED="$(git -C "$REPO_ROOT" -c core.excludesFile=/dev/null check-ignore --no-index -- "$HOOKS_JSON" || true)"
[ -z "$IGNORED" ] || fail "$HOOKS_JSON is matched by a repo ignore rule"
jq -se 'length == 1 and (.[0] | type == "object")' "$REPO_ROOT/$HOOKS_JSON" >/dev/null \
  || fail "$HOOKS_JSON is not exactly one valid JSON object"
echo "PASS: $HOOKS_JSON valid JSON"

echo "=== Test 2: each guard registered exactly once ==="
check_guard() {
  local got want event="$1" matcher="$2" cmd="$3" on_failure="${4:-}"
  got="$(jq -cS --arg e "$event" --arg m "$matcher" --arg c "$cmd" \
    '[(.hooks[$e] | arrays)[] | select(.matcher == $m) | (.hooks | arrays)[]
      | select(.command == $c)]' "$REPO_ROOT/$HOOKS_JSON")" \
    || fail "cannot query $event / $matcher in $HOOKS_JSON"
  if [ "$event" = "PreToolUse" ] && [ -z "$on_failure" ]; then on_failure=block; fi
  want="$(jq -ncS --arg c "$cmd" --arg f "$on_failure" \
    '[{"type": "command", "command": $c} + (if $f == "" then {} else {"onFailure": $f} end)]')"
  [ "$got" = "$want" ] || fail "$event / $matcher / $cmd handlers: $got (expected exactly $want)"
  echo "PASS: $event / $matcher / $cmd"
}
check_guard PreToolUse Agent "$STAGE_CHECK"
check_guard PreToolUse mcp__gemini-cli__ask-gemini "$DELEGATE_CWD pre"
check_guard PostToolUse mcp__gemini-cli__ask-gemini "$DELEGATE_CWD post"
check_guard PreToolUse 'Edit|Write' "$FREEZE"
check_guard PreToolUse Bash "$BASH_GUARD" continue
check_guard PostToolUse Bash "$DEV_LOG"
check_guard PostToolUseFailure Bash "$DEV_LOG"

echo "=== Test 3: guard scripts exist and are executable (100755 when tracked) ==="
for rel in "$STAGE_CHECK_REL" "$DELEGATE_CWD_REL" "$FREEZE_REL" "$BASH_GUARD_REL" "$DEV_LOG_REL"; do
  [ -f "$REPO_ROOT/$rel" ] || fail "$rel does not exist"
  [ -x "$REPO_ROOT/$rel" ] || fail "$rel is not executable"
  mode="$(git -C "$REPO_ROOT" ls-files -s -- "$rel" | cut -d' ' -f1)"
  if [ -n "$mode" ] && [ "$mode" != "100755" ]; then
    fail "$rel index mode is '$mode' (expected 100755)"
  fi
  echo "PASS: $rel exists and is executable"
done

echo "ALL TESTS PASSED!"
