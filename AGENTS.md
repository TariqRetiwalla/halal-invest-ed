<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Amanah Invest engineering factory

Use the December 5 v1 [system architecture](docs/factory/v1/Amanah-Invest-System-Architecture.md), [ADRs](docs/factory/v1/Amanah-Invest-Architecture-Decision-Records.md), [SDLC](docs/factory/v1/Amanah-Invest-Engineering-Factory-SDLC.md) and [parent crosswalk](docs/factory/v1/Amanah-Invest-Linear-Architecture-Crosswalk.md). These supersede conflicting historical instructions. The orchestrator records current state in Linear and GitHub.

Before dispatch, record the approved requirement revision, parent and child issue, PR-sized scope and exclusions, ADRs, versioned contracts, file ownership, dependencies, builder, independent tester, isolated branch and disposable environment. Number each acceptance criterion and specify its test, fixture and expected result. Hold incomplete tasks.

Builders test their branch. An independent tester repeats all criteria against the exact candidate SHA. For material UI, provide an accessible pre-PR preview, synthetic reproduction steps, desktop/mobile Playwright report, screenshots and relevant traces. Record owner visual approval before opening the PR. Repeat affected tests and approvals after material changes. Use the [evidence template](.github/pull_request_template.md).

Never push directly to main or bypass protection. Before merging, verify enforced required checks, all-green CI, independent review and actual provider proof that main cannot deploy to production. Verify the merged SHA and smoke results in shared staging. Only the owner can authorize a separate production release. Keep tests on synthetic data and all learner-facing language behind explicit owner approval.
