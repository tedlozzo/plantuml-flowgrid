---
name: next-issue
description: Take the most important ready issue from idea to merged pull request. Use alone or in a loop.
---

# Next issue

Do one issue per run. Follow `AGENTS.md`.

1. **Check the state.** Run `git status` and `gh pr list --author @me`. If one of your PRs is open,
   finish it first. If the working tree has changes you did not make, stop and report them.
2. **Pick.** From open issues labeled `ready`, take the one in the earliest milestone, then with the
   highest priority (`P1` before `P2`), then the lowest number:
   `gh issue list --label ready --state open --json number,title,labels,milestone,author`.
   If there is none, say so and end the loop.
3. **Understand the goal.** Read the issue's goal and acceptance criteria. If they are unclear or
   need a decision, comment with one specific question, replace `ready` with `needs-decision`, and
   pick another issue.
4. **Build.** Update `main`, then branch `issue-N-short-name`. Write the failing test first, then the
   change, then the docs.
5. **Verify.** Run `npm run check` on the latest and the oldest supported PlantUML. If a diagram
   changed, run `npm run render`, convert one to PNG and look at it.
6. **Review.** Read your own diff against each acceptance criterion. Remove anything the goal does
   not need.
7. **Ship.** Commit, push, open a PR with `Closes #N` and run `tools/ship.sh`. It merges only when CI
   is green. If CI fails, fix the cause. After three failed attempts, comment with what you know,
   label the issue `needs-decision` and stop.
8. **Learn.** If something surprised you, add it to `AGENTS.md` or open an issue without `ready`.
