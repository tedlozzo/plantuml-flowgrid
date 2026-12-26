# Maintaining

## The development loop

The backlog is [GitHub Issues](https://github.com/tedlozzo/plantuml-flowgrid/issues). Milestones are
goals. An AI agent does the work one issue at a time:

1. The owner writes or edits an issue until it has a goal and acceptance criteria, then labels it
   `ready`. Only people with repository access can add labels, so this is the approval step.
2. In Claude Code, `/next-issue` does one issue, and `/loop /next-issue` continues until none is ready.
   The steps are in [`.claude/skills/next-issue/SKILL.md`](../.claude/skills/next-issue/SKILL.md).
3. The agent opens a pull request, and `tools/ship.sh` merges it when CI is green.
4. When the agent needs an answer, it labels the issue `needs-decision`. Answer there and set `ready`.

| Label | Meaning |
| --- | --- |
| `ready` | Approved to build |
| `needs-decision` | Waiting for the owner |
| `P1`, `P2` | Order within a milestone |
| `library`, `distribution`, `content`, `blog` | Area |

## Who can merge what

| Pull request by | CI green | Code owner approval | Merged by |
| --- | --- | --- | --- |
| @tedlozzo | Required | Not needed | `tools/ship.sh` |
| Anyone else, including Dependabot | Required | Required | @tedlozzo |

Two rulesets on `main` enforce this. The CI ruleset has no bypass. The review ruleset can be bypassed by
repository admins, and only through a pull request. GitHub's own auto-merge button waits for a review
even on the owner's pull requests, so use `tools/ship.sh`.

## Support

- Reply to new issues within a week.
- Fix wrong diagrams before adding features.
- Close questions after answering them, and improve the docs if the answer was missing.

## Release

1. In one pull request, set the version in `package.json` and `$FG_VERSION`, run `npm install` to
   update the lock file, and move "Unreleased" in `CHANGELOG.md` to the new version.
2. After it merges, tag `main`: `git tag v0.1.0 && git push origin v0.1.0`.
3. The release workflow tests the tag and publishes `flowgrid.puml` and the stdlib folder.
4. Send the new version to the [standard library](distribution.md#plantuml-standard-library).
