#!/usr/bin/env bash
# Merges the current branch's PR once CI is green. Owner's own PRs only.
set -euo pipefail

owner="tedlozzo"
pr="${1:-$(gh pr view --json number --jq .number)}"
author="$(gh pr view "$pr" --json author --jq .author.login)"
user="$(gh api user --jq .login)"

if [[ "$author" != "$owner" || "$user" != "$owner" ]]; then
  echo "PR #$pr is by @$author. Only PRs by @$owner merge without review." >&2
  exit 1
fi

# Checks take a moment to register after a push.
for _ in {1..12}; do
  [[ "$(gh pr view "$pr" --json statusCheckRollup --jq '.statusCheckRollup | length')" != 0 ]] && break
  sleep 5
done

head="$(gh pr view "$pr" --json headRefOid --jq .headRefOid)"
gh pr checks "$pr" --watch --fail-fast --interval 10
# --admin skips the review rule, which has an owner bypass. The CI rule has no bypass, so GitHub
# still refuses the merge if CI is not green.
gh pr merge "$pr" --squash --delete-branch --admin --match-head-commit "$head"
