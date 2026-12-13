#!/usr/bin/env bash
# 跑完所有可自動化的測試（層 1 狀態機 + 層 2 hook 守衛與側錄 + 層 3 技能規範）。
# 端到端是手動冒煙測試，見 examples/sandbox/README.md。
set -o pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RC=0

echo "### 層 1：wf-state.sh 狀態機"
"$DIR/test_wf_state.sh" || RC=1
echo
echo "### 層 1b：wf-state.sh done 重入 STAGE 5/6"
"$DIR/test_wf_state_done_reentry.sh" || RC=1
echo
echo "### 層 1c：wf-state.sh total_tasks 閘門"
"$DIR/test_wf_state_total_tasks.sh" || RC=1
echo
echo "### 層 1d：wf-state.sh STAGE 3 退回上限與三值裁決"
"$DIR/test_wf_state_rework_verdict.sh" || RC=1
echo
echo "### 層 1e：wf-state.sh STAGE 3→2 計畫更新閘門"
"$DIR/test_wf_state_rework_plan_gate.sh" || RC=1
echo
echo "### 層 2a：plugin hooks.json 掛載鎖定"
"$DIR/test_plugin_hooks.sh" || RC=1
echo
echo "### 層 2b：wf-guard-delegate-cwd.sh 純函式"
python3 "$DIR/test_delegate_cwd_logic.py" || RC=1
echo
echo "### 層 2c：wf-guard-worktree-freeze.py 凍結守衛"
"$DIR/test_worktree_freeze.sh" || RC=1
echo
echo "### 層 2d：guard-dangerous-bash.py 危險指令分級"
"$DIR/test_dangerous_bash.sh" || RC=1
echo
echo "### 層 2e：wf-dev-log.sh subagent Bash 側錄"
"$DIR/test_wf_dev_log.sh" || RC=1
echo
echo "### 層 3：retro 技能規範檢驗"
"$DIR/test_retro_skill.sh" || RC=1

echo
[ "$RC" -eq 0 ] && echo "==> 全部通過" || echo "==> 有測試失敗" >&2
exit "$RC"
