## Assignment record

- Linear parent and technical child, approved requirement or technical scope revision
- Objective, explicit exclusions, owned files and dependencies or blockers
- Architecture decisions and frontend/backend contract version or reason inapplicable
- Builder, independent tester, isolated branch, candidate commit SHA and synthetic environment

## Pre-PR acceptance

Record one row for every numbered acceptance criterion. Include reproducible commands, fixtures, expected and observed outcomes, and evidence from both the builder and the independent tester on the candidate SHA.

| AC | Expected outcome | Test and fixture | Builder result | Independent result and evidence |
| --- | --- | --- | --- | --- |
| | | | | |

- UI applicability and reason
- For UI, protected preview and exact SHA, synthetic sign-in/reset steps, Playwright desktop and mobile screenshots, report and relevant traces
- For material UI, owner decision, feedback, disposition and dated approval on this candidate

Open the PR only after every AC passes independent acceptance and applicable UI approval is recorded.

## Integration and shared staging

Update as each gate is reached.

- Required check names, CI run links and tested integration SHA
- Independent review of scope, implementation and evidence
- Verified branch protection and production deployment boundary evidence
- Merged SHA, staging URL and observed SHA, post-merge smoke result and evidence
- Remaining blockers or follow-up issue

<!-- Reviewer calibration, synthetic examples only. Use the gates above on each real record.
Start with a complete assignment linked to its approved parent/child, fixed candidate,
separate tester and disposable fixture. Suppose AC1 covers desktop navigation and AC2
covers mobile reload. Both have reproducible passing builder and independent reports,
and the owner approved the live preview on that SHA. The pre-PR gate passes.
Remove the numbered criteria: hold dispatch. Change independent AC2 to failure:
return to the builder. Remove owner approval: hold the PR for visual review.
CI, independent review and stage verification remain separate subsequent gates. -->
