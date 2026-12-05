# Amanah Invest — Engineering factory SDLC

**December 5, 2026 · Owner-authorized governance · Architecture baseline v1**

## 1. Owner decision and responsibility

The product owner has authorized the orchestrator to create technical implementation issues beneath existing Linear stories and merge approved work only after every acceptance criterion and required CI check is validated. Product questions go through the orchestrator for the owner's ruling. For initial UI work, the owner wants to see actual feature behavior through a Playwright harness and test preview before a PR opens. Independent end-user testing is mandatory. Production requires explicit owner approval after reviewing the integrated test environment; merge is not release.

The orchestrator is responsible for architectural alignment, task decomposition, ready queue, dependencies, allocation, independent verification, CI, merge, audit evidence, and escalation. A builder receives one bounded technical child and works in its own branch/worktree. Builders may delegate subagents within task and available capacity; they are accountable for their output and tests. Reviewers/testers are independent of the implementing builder and have read-only/test scope. The product owner controls behavior and language approvals. No agent may silently opt out of a mandatory gate.

Target 3–4 active independent builders during active engineering, reserve capacity for testers and their subagents; respect actual concurrency and dependency limits. Do not maintain artificial busywork or allow conflicts just to meet a count. No promise of background autonomous continuation outside a live orchestration session; persist ready queue, decisions, branch SHA and status so work can resume safely. Use approved GitHub and Linear connections, no direct main pushes or unauthorized environment access.

## 2. Flow: from approved story to merged, tested feature

```mermaid
flowchart TD
  A[Parent PRD and architecture] --> B[Technical child and acceptance plan]
  B --> C{Ready gate}
  C -- blocked --> D[Orchestrator decision]
  D --> B
  C -- ready --> E[Isolated builder branch]
  E --> F[Builder tests]
  F --> G[Independent acceptance tester]
  G --> H[UI owner preview if relevant]
  H --> I[Open PR]
  I --> J[CI and independent review]
  J --> K[Orchestrator merge]
  K --> L[Shared test site and smoke tests]
  L --> M[Owner release approval and controlled production]
```

Failed tests, reviewer findings, new product ambiguity and owner UI feedback return to the relevant earlier gate. Merge is blocked until current candidate evidence is valid. No production auto-deploy from merged main. A UI slice must show the actual built feature, not just a prototype or screenshot. For now the product owner signs off material UI changes *before opening the PR*. Future reductions in owner review frequency require explicit new owner approval after feedback calibration; do not assume they are authorized.

## 3. Definition of Ready — mandatory task envelope

Every implementation technical child must contain these exact fields before dispatch. A planning/discovery task has a verifiable output/acceptance test too; no ambiguous “build feature” or “test later” tasks.

| Field | Required content |
| -- | -- |
| Parent and scope | Existing Linear issue + precise PR-sized outcome; non-goals and current approved revision; crosscutting Phase 0 enabler explicitly identified. No new product idea hidden as technical work. |
| Architecture | Relevant ADR IDs, contract C-ID/version, module ownership and exact repo paths/expected change boundaries, data/Migration/release implications. |
| Dependencies and blockers | Required earlier technical children, product decision IDs, language approval, access/environment needs. Do not dispatch blocked slices. |
| Acceptance criteria | Numbered AC IDs, initial fixture state, steps/actions, observable expected result and persistence/permissions assertions. Include valid, invalid/denied, empty/unavailable and failure/retry as relevant; do not add gratuitous cases that do not apply. |
| Tests | Exact planned unit/integration/contract/browser commands or test-intent IDs, data fixtures and known expected behavior; new test added in same PR. No test-only mocked success for authoritative behavior. If command names not yet created (Phase 0), name expected script and how to verify it. |
| UI proof | UI yes/no + justification. If yes: exact scenario/role/page/viewport, fixture path and Playwright test; protected candidate preview, end-user tester, owner review and evidence. |
| Completion artifacts | Branch/commit, test log and report, independent tester evidence with each AC result, owner review when needed, migration info, PR+CI run links and post-merge staging SHA. |

Readiness check is explicit: `not ready / blocked / ready for builder`; a missing acceptance criterion, contract, product decision, safe environment or dependency means **not ready**. A builder returns ambiguous specs to the orchestrator, not a guess. The orchestrator distinguishes an already-settled product question (cite existing requirements), a purely technical decision within approved design (record ADR change if needed) and new product behavior (seek owner ruling with choices, recommendation and impact). No direct builder requests to owner. Existing story crosswalk supplies test focus; it does not replace the child-specific acceptance plan.

## 4. Parallel factory rules

Use branch naming such as `tar-<parent-or-child>/short-slice` and one worktree per active builder, starting from a known reviewed base. Record child ID, base SHA, ownership and scope. Assign changes to disjoint modules; one shared schema/migration owner, one shared contract owner, one package/lock owner at once. Independent frontends may build against frozen contract fixtures; synthetic copy only pending language approval. No two agents edit the same shared files without orchestrator sequencing. Rebase/merge only reviewed compatible changes, repeat affected tests after changes. No unrelated refactors or user worktree overwrites.

Maintain a live queue with stage and blocked reason, child ID, builder, tester, branch/SHA, parent/ADR/contracts, tests, dependency, review/PR/CI/staging evidence. Dispatch three or four ready independent tasks when safe. If a task blocks, stop its affected scope, route question through me, and move builder to another genuinely ready task. Keep independent testers separate from implementation; builders' own subagents cannot serve as the sole independent reviewer of their own result. Finish a parent only after all implementation children and parent-level end-to-end criteria pass; scope/dependency not included means still open. Keep backlog IDs stable and use Linear-assigned new child IDs, not invented issue identifiers.

## 5. Acceptance test proof before PR

1. Builder writes/updates tests alongside implementation, runs the approved suite in isolated non-production environment, records concrete command, result and exact commit. No claim "tests pass" without evidence. Ensure relevant real data effects are verified; no real payment, credentials or student data.
2. Independent tester checks the exact candidate commit using the task acceptance matrix and approved fixtures, executes required tests and end-user UI journey if applicable. For each AC report expected vs observed, pass/fail, test path/identifier, actual logs/artifact and environment/commit. Fail or unavailable means no PR. Reopen builder task with defect and evidence; rerun impacted tests on repaired commit.
3. For UI, enable real feature preview on candidate branch *before* PR. If provider supports previews only after PR, use an explicit isolated branch-review service or approved accessible live test mechanism, not an opened PR that violates the gate. Use exact candidate SHA, synthetic seeded account/scenario, accessible URL/instructions, reset/reproducible state and screenshots; no public draft text or actual records. A screenshot/trace alone can supplement not replace access to actual feature.
4. Owner visually reviews the real UI and gives feedback/approval. Record user decision and candidate SHA in review log. Apply requested changes, rerun tests/review material changes. This early feedback trains future agents; maintain concise approved visual examples/Playwright assertions and rubric. Do not replace human review until explicit policy change.
5. PR opens only after all child-specific criteria validated, independent tester signed off and owner initial UI review complete. Include linked issue and accepted revision, ADR/contract references, summary/non-goals, per-AC evidence, CI test reports, migration/recovery implications, open shortcomings (none blocking), preview link/SHA where applicable. No credentials in PR or artifacts.

## 6. Playwright harness and review evidence specification

Use the existing Next.js native app with an actual isolated test DB and deterministic fixtures. Recommend Playwright TypeScript configuration with project(s) for desktop Chromium and mobile viewport/touch, plus reduced-motion/keyboard cases where relevant. Use semantic labels and test IDs only where useful, stable fixture clocks/event steps instead of arbitrary sleeps. Test real authorization and network/persistence, not just mocked components. Seed solo granted/ungranted, leader, club member both paces, verified retained completion and unavailable revision; add specific fixtures for each feature. No real child information. Test UI cases from actual entry, transitions, error/retry, persisted reload, responsive layout, accessible focus and non-color state labels; verify API/data effects against tests, not optimistic UI. Preserve deterministic scenario outcomes and event pause markers.

| Evidence | Required record |
| -- | -- |
| Candidate | Child/PR intended, commit SHA and fixture/version, exact review URL and reset path, role and journey. |
| Browser runs | Test files + named AC mappings, assertions, desktop/mobile, successful report and relevant screenshots; capture trace/video on failure or representative milestones per test policy. |
| User visual review | Actual candidate link, screenshots with relevant states and actions, user feedback/approval and precise version. No raw real data/secrets in images or report. |
| Independent tester | Every AC passed, command/result, environment and exact SHA, noted failures and fixes. Independently rerun failed/modified tests. |
| Integrated test site | Visible deployed SHA, test fixture accounts via approved safe access, recent merged feature links, post-merge smoke status; product owner can review accumulated changes. |

Playwright review opens a live page for the user wherever feasible; test HTML report and trace enable detailed inspection. All early changes reviewed by owner. Keep approved examples and feedback in `docs/` test review rubric once repository governance is established. Gracefully expose pending/failed/unavailable states; don't upload unapproved curriculum to public artifacts. Keep retention short and access scoped. Use test-only sample wording until P17 approval.

## 7. CI and source-control gates

Baseline the current repository's exact Next/npm/Prisma versions and existing instructions. Configure a lockfile install and pinned compatible runtime, deterministic seed and scripts, typecheck, lint, unit and contract tests, real isolated PostgreSQL integration/migration tests, build and Playwright acceptance smoke/affected suites. Run relevant acceptance in branch candidate before PR, rerun required suite on actual PR merge result, post-merge smoke on main/staging. Check duplicate/transaction/retry and authorization for relevant slices. Add defensive dependency/secret checks with minimum workflow privileges and approved handling of existing baseline findings. Use local disposable test database only, no production secrets, no production deployment step. Keep individual CI status names stable. Do not write separate fictitious tests for each PR just to satisfy coverage: assert approved behavior and regression.

Require protected main, required status checks and independent review; no bypass/direct push. Verify repository administration permission to enable rules and actual hosting triggers; if unavailable, request owner assistance, do not claim configured. A bootstrap workflow is itself a branch-tested contribution with independent acceptance; require passing candidate/PR evidence and confirmed protected-main policy before first merge. Verify merging cannot trigger production deploy **before any merge**. Any branch/CI/environment permission barrier is a stop condition for merge. Owner-approved merge authority applies only when all gates satisfied, not permission to override a failure or change production settings silently.

## 8. Merge, staging and production

* Orchestrator examines scope, latest code/CI SHA, test evidence, review/owner approval and resolved blockers, checks base freshness, independently validates changed behavior and migrations; if changes invalidate evidence, new acceptance and review. Merge reviewed approved PR using repository policy then verify integrated main and post-merge tests. Update child and parent trace; no marking parent done prematurely. Do not directly push to main.
* Shared integration test environment runs only latest passing merged main, separate DB/data/secrets and accessible review URL. Each merge produces visible feature state, shared smoke evidence, version/SHA and updated demo/review log. If staging fails, block further unsafe promotion, investigate/repair via PR; maintain last known good deployment if available. Feature preview is branch-specific, staging accumulates changes. If no provider/permission for isolated staging, escalate exact blocker. No use of production DB for visual review.
* Owner authorizes each production release of an immutable reviewed SHA/artifact after staging and release acceptance; include actual changes, passed tests, known risk, controlled reviewed migration/backup, smoke and rollback/recovery plan. No automatic production deployment from main, no production schema changes or live charges without explicit release approval. Environment settings/cost require scope and authorization if meaningful. Release remains a separate record.

## 9. Phase 0 — initial engineering enabler backlog (not feature implementation)

These are proposed technical slices to establish the factory, not additional product features. A crosscutting technical enabler may own them in Linear because no single product story owns CI or hosting. Existing parent crosswalk makes phase 0 a dependency for all. Initial wave builds in parallel where disjoint; actual execution waits for verified access/requirements and approved isolated environment. Each task must be refined into exact PR scope and test commands at dispatch; do not file/mark a blocked task ready.

| Slice | Scope / change boundary | Acceptance criteria and planned test evidence | Dependency / initial scheduling |
| -- | -- | -- | -- |
| F0-A — Repository architecture & governance | Repository `docs/architecture/` baseline, ADRs, root instructions and `.github/PULL_REQUEST_TEMPLATE.md`. No application behavior, package or migration edit. | AC1 all 58 parents mapped exactly; ADR/contract links and product/content gates; AC2 agent instructions supersede direct main push and no auto prod; AC3 template requires acceptance IDs, tester/owner UI preview and CI; independent tester exercises readiness checklist with missing AC and observes rejection. | Architecture docs filed first; independent first wave. |
| F0-B — Isolated PostgreSQL & migration safety | Existing Prisma schema/migrations, explicit reviewed bootstrap/migration/seed scripts and synthetic fixture data; **no package.json** changes (handoff to C). No live DB access. | AC1 empty disposable DB and representative legacy fixture can bootstrap/upgrade via reviewed commands; preserve existing completion timestamps/relations; AC2 validate test environment DB identity and safety refusal for non-test target; AC3 no auto-DDL in proposed startup workflow; document exact migration chain and test outputs. | Independent design first wave; real implementation after authorized isolated DB, sole schema owner; actual unsafe start edit coordinated C. |
| F0-C — Native test harness & safe startup | Own `package.json`/lock, linter/typecheck/test configuration and automated test files, local runner, Playwright settings; use frozen B bootstrap contract; separate start from migration, isolate market timers. No feature implementation. | AC1 install/build/typecheck/lint + deterministic unit/contract/integration scripts runnable; AC2 startup performs no schema mutation, test app seed and actual auth/lesson navigation smoke in desktop/mobile Playwright; AC3 failure is detected, reports generated and no production creds, safe test env guard; AC4 deterministic timer/seed and traces/screens test. | Independent fixture/config preparation; integrate B script contract before final acceptance. |
| F0-D — Branch protection and environment verification | Verify GitHub admin capabilities/rules, actual Railway/runtime deployments if authorized, merge-to-prod trigger risk, plan isolated pre-PR review and merged staging. Documentation/config only within explicitly authorized safe target. | AC1 read-only evidence of current protection/deployment triggers or precise access blocker; AC2 target separate env/DB/secret/preview/stage and safe owner-access test plan; AC3 before merge prove main cannot release prod automatically and enforce required branch checks, report owner actions if denied. | Independent first wave for discovery, no production writes; blocked if provider/admin access; do not mark complete from assumptions. |
| F0-E — CI gate wiring | `.github/workflows/` and evidence upload policy only; consume actual scripts from B/C, configure required stable statuses; no package edits. | AC1 candidate workflow runs lock install/typecheck/lint/unit/contract/DB/migration/build/Playwright, catches intentional red fixture and green corrected fixture, red prevents merge once protection confirmed; AC2 minimal permissions, no prod tokens; redacted trace/report; AC3 independent CI and branch/merged-result verification and template links. | Wait B/C real scripts and D protection verification for merge; prepare disjoint workflow skeleton after commands frozen. |
| F0-F — Candidate preview and shared integration staging | Authorized isolated test hosting, review branch-SHA preview before PR, merged main staging with test-only DB, post-merge smoke and visible SHA. | AC1 real accessible candidate preview with seeded role and Playwright evidence before PR; AC2 stage runs two independently merged test changes together and shows SHA; AC3 actual DB/secret isolation and main merge cannot prod deploy; controlled reset, failed build last-good behavior; owner can view and exercise end-user. | D access + B/C/E verified; may require owner action/permission; hold UI dispatch and any merge until mandatory guarantees. |

For F0-A–D initial preparation, use independent owners and not overlapping files. Implementation and CI wiring are gated by real environment readiness and repository permissions, not artificial simultaneous PR merges. Follow with [TAR-5](https://linear.app/carematesa/issue/TAR-5/story-15-paid-access-entitlement-model) provider-neutral resolver only after its P01/P03/P04/P05 relevant decisions and C01 fixtures approved; independent frontend shell and content fixture work only when the corresponding contract/test/preview gates pass. No final learner wording until P17. No product work, staging deployment or merge is claimed by these architecture documents.

[Authoritative Linear document](https://linear.app/carematesa/document/amanah-invest-engineering-factory-sdlc-e17dae12d4c5)
