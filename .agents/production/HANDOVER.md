# Handover

Initial production plan. Repository source policies and package inventory inspected; no product build, runtime test or hardware benchmark performed. Start DSH-001 and DSH-002. Record date, agent, branch, commit, claimed task, changes, commands/results, evidence, blockers, next action and outstanding review in each handover. Preserve previous entries; redact secrets.

## 2026-12-04 · First-run initialization

Codex is working on `docs/production-agent-guide` for [PR #1](https://github.com/walladanger/deepseek-harness/pull/1) and has started DSH-001. The active development ref, fork default, and upstream default resolved to the [tracked baseline](tracker.json). The guide branch had no runtime changes. GitHub Issues are disabled on the fork. PR #1 is the draft integration PR targeting the active development branch and requires independent review.

The [production compliance run](https://github.com/walladanger/deepseek-harness/actions/runs/47463117152) failed during Git checkout because the `CLAUDE.md` symlink contained Markdown as its Git target. Linux Git reproduced the failure and checked out the restored target `AGENTS.md` successfully. The fork directions at that target link to the [guide](MASTER-BUILD-GUIDE.md). The new instructions also exceeded the upstream word limit. The compact guide link and shorter vendoring paragraph fit the existing ceiling. The repository reference check permits the exact pinned `baseline` field in the JSON tracker.

`node scripts/verify-fork-production.mjs` exited 0 on native Windows and Ubuntu WSL. `node --test scripts/verify-fork-production.test.mjs` passed 17 tests on each system with Node 24.22.3. The cases cover the symlink target, tracker records, summary agreement, dependency checks, and acceptance evidence.

`pnpm run doc-sync` passed 42 of 43 gates. The site test fixture could not create a file symlink on native Windows without elevated privileges. The revised fixture uses a directory junction and still asserts that an image which resolves outside the repository is rejected. Rerunning the reported documentation site test command passed all 166 tests in eight files.

`pnpm run lint`, `pnpm run build:artifacts`, and `pnpm run build:check` each exited 0 on native Windows. The artifact run passed eight gates, including the Web and Desktop builds. Both Host and Client aggregate checks passed.

### DSH-001 source audit

The baseline below is the pinned revision in [tracker.json](tracker.json). Source inspection and focused runtime tests support the reuse findings. DSH-001 awaits independent review.

| Tasks | Service, provider, and consumer | Baseline finding and test entry |
|---|---|---|
| DSH-003–006, DSH-023 | [LLM runtime](../../packages/llm/llm/src/index.ts) → [pi-ai adapter](../../packages/llm/llm-pi-ai/src/adapter.ts) and [model discovery](../../packages/llm/llm-pi-ai/src/discovery.ts) → [agent loop](../../packages/core/agent-loop/src/index.ts) | Present for typed and cancellable model streams and compatible endpoint discovery. Partial for local runtimes. Dedicated lifecycle, real tool round trips, and the reported Jinja ordering failure still need verification. Existing [discovery](../../packages/llm/llm-pi-ai/tests/discovery.spec.ts) and [protocol](../../packages/llm/llm-pi-ai/tests/protocol-roundtrip.spec.ts) specs use controlled endpoints. |
| DSH-007–009, DSH-014, DSH-022 | [Subprocess service](../../packages/subprocess/subprocess/src/index.ts) → [local execution](../../packages/subprocess/subprocess-local/src/index.ts) → [local jobs](../../packages/jobs/jobs-local/src/index.ts) | The process and job primitives exist. The source search found no GPU reservation, runtime model inventory, card placement, or combined-mode implementation in the shipped composition. [Local job tests](../../packages/jobs/jobs-local/tests/jobs.spec.ts) cover process-local job behavior. Real GPU benchmark evidence is pending. |
| DSH-010–011, DSH-013 | [Subagent runtime](../../packages/subagent/subagent/src/index.ts) → [in-process provider](../../packages/subagent/subagent-spawn-in-process/src/index.ts) → [delegation tools](../../packages/subagent/tool-subagent/src/index.ts), [control tools](../../packages/subagent/tool-subagent-control/src/index.ts), and [workflow tool](../../packages/workflow/tool-workflow/src/index.ts) | Present for in-process delegation, model selection, cancellation, and sibling messages. Partial for persistent agent identities, GPU admission, task correlation, and explicit cloud transfer policy. Existing [model selection](../../packages/subagent/subagent/tests/model-selection.spec.ts), [sibling messaging](../../packages/subagent/subagent/tests/sibling-messages.spec.ts), and [workflow integration](../../packages/workflow/workflow-ptc/tests/integration.spec.ts) specs pin reuse candidates. |
| DSH-012, DSH-015 | [Team service](../../packages/team/agent-team/src/index.ts) → [Team tools](../../packages/team/tool-agent-team/src/index.ts). [Job registry](../../packages/jobs/jobs/src/index.ts) → [local provider](../../packages/jobs/jobs-local/src/index.ts) → [job tools](../../packages/jobs/tool-jobs/src/index.ts). [Session persistence](../../packages/session/session-persistence/src/index.ts) → [JSONL backend](../../packages/session/session-persistence-jsonl/src/index.ts) → [checkpoint policy](../../packages/session/session-checkpoint-policy/src/index.ts). | Partial. Team persists tasks and dependencies in the Session. Local jobs remain process-local. Session checkpoints report interrupted tool calls with unknown outcomes. Queue leases, heartbeat, retry and restart reconciliation are unverified. See [Team persistence](../../packages/team/agent-team/tests/persistence.spec.ts) and [checkpoint policy](../../packages/session/session-checkpoint-policy/tests/session-checkpoint-policy.spec.ts). |
| DSH-016–017 | [MCP manager](../../packages/mcp/mcp-manager/src/index.ts) → [MCP client](../../packages/mcp/mcp-client/src/index.ts) → [tool registry](../../packages/core/tools/src/index.ts). [Computer-use registry](../../packages/computer-use/computer-use/src/index.ts) → [experimental Windows provider](../../packages/experimental/cua-windows/src/index.ts) → [CUA bundle](../../packages/experimental/cua-bundle/cordis.patch.yml). | Partial. MCP has scoped tool execution and credentials. The [MCP limitation](../../packages/mcp/mcp-client/README.md#known-limitations-and-deferred-work) requires execution guards for tools loaded on demand. Windows computer use has [provider lifecycle tests](../../packages/experimental/cua-windows/tests/provider-lifecycle.spec.ts). Fork permission enforcement and emergency stop require verification. |
| DSH-018–019 | [Forge](../../packages/experimental/forge/src/index.ts) → [GitHub provider](../../packages/experimental/forge-github/src/index.ts) → [Session binding](../../packages/experimental/forge-session/src/index.ts). | Partial. Experimental GitHub PR reading and review operations exist. The fork's scope, claims, and independent approval process need verification. Existing [GitHub review](../../packages/experimental/forge-github/tests/review.spec.ts) tests cover the provider. |
| DSH-020–021 | [Workspace registry](../../packages/workspace/workspace/src/index.ts) → [Web workspace](../../packages/client/ui-workspace/README.md) and [Team UI](../../packages/client/ui-agent-team/README.md). [Token meter](../../packages/llm/token-meter/src/index.ts) and [session telemetry backend](../../packages/session/session-telemetry-otel/src/index.ts) consume LLM or Session data. | Present for workspace grouping, Agent Teams, token usage, and session telemetry. Partial for the fork's runtime controls and per-GPU telemetry. See [workspace](../../packages/workspace/workspace/tests/workspace.spec.ts) and [token meter](../../packages/llm/token-meter/tests/token-meter.spec.ts) specs. |
| DSH-024–025 | [Desktop](../../apps/desktop/README.md) uses the reserved profile and [Windows signing flow](../../apps/desktop/windows-signing/README.md). | Upstream packaging exists. Fork installer compatibility, dual-GPU end-to-end evidence, and owner signoff are pending. |

The following Windows command exited 0. Seven test files passed, with 204 passing tests and one POSIX-only symlink test skipped by the suite.

```powershell
pnpm run test packages/llm/llm-pi-ai/tests/discovery.spec.ts packages/llm/llm-pi-ai/tests/protocol-roundtrip.spec.ts packages/team/agent-team/tests/persistence.spec.ts packages/jobs/jobs-local/tests/jobs.spec.ts packages/subagent/subagent/tests/sibling-messages.spec.ts packages/session/session-checkpoint-policy/tests/session-checkpoint-policy.spec.ts scripts/verify-repository-references.spec.ts
```

### Windows baseline preflight

Verified Git 2.55.0.windows.5, PowerShell 7.6.9, Node 24.22.3 and pnpm 11.28.5. `nvidia-smi --query-gpu=index,name,pci.bus_id,memory.total,driver_version --format=csv` found two RTX 3090s (24,576 MiB each) and one RTX 4070 (12,282 MiB) with driver 621.14. The production inference target is the two 3090s.

`pnpm install --frozen-lockfile` initially encountered registry resets and timeouts. The successful retry added `--network-concurrency=4 --fetch-retries=1 --fetch-timeout=20000 --reporter=append-only`, exited 0, and installed the Git hooks. DSH-002 follows acceptance of DSH-001. Web and Desktop launch evidence is pending.

## 2026-12-04 · Integration follow-up

On [PR #1](https://github.com/walladanger/deepseek-harness/pull/1), GitHub assigned the queued Linux and Windows jobs to upstream enterprise runner labels. The repository runner inventory reported zero registered self-hosted runners. The PR workflow selectors now fall back to GitHub-hosted `ubuntu-24.04` and `windows-2025` in forks. Explicit Blacksmith and eligible self-hosted selections take precedence.

`pnpm exec vitest run scripts/ci-workflow.spec.ts -t "when the repository is a fork"` reproduced both incorrect runner selections. After the change, `pnpm exec vitest run scripts/ci-workflow.spec.ts` passed all 85 tests. The native Windows `pnpm run doc-sync` rerun passed all 43 gates.

`pnpm run test:expected apps/cli/tests/profiles/web/tests/web-default-isolation.expected.e2e.ts` passed on native Windows with `CI=true` and `DSH_TELEMETRY_DISABLED=1` in the environment. It started the built Web profile on a temporary loopback port, authenticated, received HTTP 200, and verified the delivered client boot graph and mounted Host services. This is build and startup evidence for the current PR checkout. DSH-002 still requires clean-checkout verification and a Desktop launch after DSH-001 acceptance.

DSH-001 awaits independent review. [Issue policy](https://github.com/walladanger/deepseek-harness/actions/runs/47473519308) reads upstream repository configuration from the trusted default branch and received HTTP 404. [Issue lifecycle](https://github.com/walladanger/deepseek-harness/actions/runs/47473519253) lacks its project App client ID. [Weighted approval](https://github.com/walladanger/deepseek-harness/actions/runs/47473520450) reported a startup failure before allocating a job. Review and repository policy configuration are still pending.

## 2026-12-04 · Hosted CI follow-up

Codex continued DSH-001 on `docs/production-agent-guide` from the revision tested by [Linux CI](https://github.com/walladanger/deepseek-harness/actions/runs/47474337413). [Production compliance](https://github.com/walladanger/deepseek-harness/actions/runs/47474337320) and the [Windows verdict](https://github.com/walladanger/deepseek-harness/actions/runs/47474337417/job/145535692349) passed. The [Linux static job](https://github.com/walladanger/deepseek-harness/actions/runs/47474337413/job/145530109553) stopped because the fork PR template added a fifth section. The template now carries the fork evidence prompts in a comment and preserves the four headings required by the PR description skill.

On native Windows with Node 24.22.3 and pnpm 11.28.5, `pnpm run test:issue-management` exited 0 with 50 passing tests and one Ubuntu-only test skipped. In Ubuntu WSL with Node 24.22.3, `node .github/issue-management/policy.test.mjs` exited 0 with all 51 tests passing.

The [Linux snapshots and artifacts job](https://github.com/walladanger/deepseek-harness/actions/runs/47474337413/job/145531037855) recorded three requests where the Headless DeepSeek defaults test expected two. Its test and overlay match the pinned baseline. On native Windows with the pinned toolchain, `pnpm run test:expected apps/cli/tests/profiles/headless/tests/headless.expected.e2e.ts -t 'keeps provider comments alive'` exited 0 with the focused test passing, using `CI=true` and `DSH_TELEMETRY_DISABLED=1`. The Linux result still needs verification.

[PR #1](https://github.com/walladanger/deepseek-harness/pull/1) remains a draft with no submitted reviews or requested reviewers. The inherited issue and approval workflows still fail on the fork. The next action is to check CI on the template correction and obtain independent review of DSH-001. DSH-002 still requires the clean Windows checkout and supported profile launches after that review.

## 2026-12-04 · DSH-002 clean Windows baseline

Codex ran DSH-002 on the clean `codex/dsh-002-windows-baseline` worktree at the pinned revision in [tracker.json](tracker.json). The owner directed work to proceed while DSH-001 remained in review. The evidence branch `codex/dsh-002-baseline-evidence` is based on the production-guide branch so these records remain separate from PR #1.

Git 2.55.0.windows.5, PowerShell 7.7.0, Node 24.22.3, and pnpm 11.28.5 were verified. `nvidia-smi --query-gpu=index,name,pci.bus_id,memory.total,driver_version --format=csv` confirmed both RTX 3090s at 24,576 MiB each and an RTX 4070 at 12,282 MiB, all on driver 621.14.

- `pnpm install --frozen-lockfile --network-concurrency=4 --fetch-retries=1 --fetch-timeout=20000 --reporter=append-only` exited 0 from the clean checkout.
- `pnpm run build:artifacts` and `pnpm run build:check` exited 0. All eight artifact gates and both aggregate compiler checks passed.
- `pnpm run test:expected apps/cli/tests/profiles/web/tests/web-default-isolation.expected.e2e.ts` passed one test with `CI=true` and `DSH_TELEMETRY_DISABLED=1`. The built `dsh --profile web` process authenticated on loopback, returned HTTP 200, and served the expected Client boot graph with mounted Host services.
- `pnpm --filter @deepseek-ai/dsh-desktop exec install-electron` exited 0 with `ELECTRON_GET_USE_PROXY=1`. `pnpm --filter @deepseek-ai/dsh-desktop run prepare:primary-runtime` exited 1 when started before its Host artifacts were available. After Host bundling, the same command exited 0 and passed runtime dependency and Office round-trip smokes.
- `pnpm run start:desktop` launched Electron 44.11.5 with isolated Harness and Electron data directories. A loopback DevTools probe verified the `dsh-app://app/` renderer used the Desktop Host transport and rendered the application shell at `#root [data-shell-bottom]`. The first probe closed during plugin loading. The corrected probe observed full shell mount before closing. On quit, the Host inspection timed out and automatic shutdown did not finish within 15 seconds. The probe terminated its own process tree and verified that its loopback listeners closed.

Install, build, Web startup, and Desktop startup evidence is ready for independent review. The quit inspection timeout is a separate observed limitation. DSH-001 review remains open.

## 2026-12-05 · Agent Control Center kickoff

Codex created the local `codex/agent-control-center-production` branch in a worktree linked to the owner-confirmed checkout, based on `origin/docs/production-agent-guide` at the draft PR head. The fork default `origin/master` and `origin/feature/native-local-models-agent-workspace` both matched the [tracked baseline](tracker.json).

| Area | Starting point |
|---|---|
| Team tasks and dispatch | [Team](../../packages/team/agent-team/README.md) owns task revisions and persistence. [Subagent messaging](../../packages/subagent/subagent/README.md#messaging-interrupting-and-discovering) can start an idle turn or resume a cold target under its live root. Reuse both for assignment and delivery. |
| Schedules | [Schedule](../../packages/schedule/schedule/README.md) owns persisted automation delivery and receipts. [Schedule UI](../../packages/client/ui-schedule/README.md) presents its existing catalog. A delivery receipt acknowledges the inbox write. A diagnostic completion will need its own outcome. |
| Desktop and Web | [Desktop](../../apps/desktop/README.md) already keeps the Host running when the main window hides. The [Team client](../../packages/client/ui-agent-team/README.md) projects the member tree and shared tasks. Check how a second authenticated renderer can use the existing Host before wiring the control window. |
| SSH | The [existing SSH provider](../../packages/ssh/ssh/README.md) requires Linux or macOS on both endpoints. Verify a Windows-compatible execution provider before committing to Windows SSH support. |

The first slice is one PC Operations channel shown in Desktop and Web using the same Session and Team identifiers. The [browser scenario](../../apps/web/tests/agent-team-panel.e2e.ts) passed with two authenticated browser contexts observing one task through claim and completion, including an update after the second window closed. The [Desktop shell](../../apps/desktop/src/main.ts) currently attaches the Host credential to WebSocket requests from the primary renderer. Add the control window as a second owned renderer for that transport, then verify that dispatch wakes the intended idle teammate and closing the control window preserves ordinary chat.

On Windows with Node 24.22.3 and pnpm 11.28.5, dependency installation passed with `pnpm install --frozen-lockfile --network-concurrency=4 --fetch-retries=1 --fetch-timeout=20000 --reporter=append-only`. The focused tests passed all 24 cases with `CI=true` and `DSH_TELEMETRY_DISABLED=1`.

```powershell
pnpm run test packages/team/agent-team/tests/persistence.spec.ts packages/subagent/subagent/tests/sibling-messages.spec.ts packages/schedule/schedule/tests/target-restart.spec.ts
```

`pnpm run build:artifacts` passed all eight checks and `pnpm run build:check` passed both compiler checks. The new browser scenario passed with `DSH_SNAPSHOT=replay` and the pinned Playwright Chromium build.

```powershell
pnpm run test:web:built apps/web/tests/agent-team-panel.e2e.ts -t 'shares the PC Operations task board'
```

## 2026-12-06 · Desktop Control Center window

The [Desktop shell](../../apps/desktop/src/main.ts) opens one Agent Control Center from the application menu once the workspace and Host are ready. It loads the existing Session and Team views against that Host. The dedicated preload exposes Host bootstrap and locale calls. Closing the Control Center withdraws its renderer authorization while the Host and primary window stay live.

`pnpm run test apps/desktop/tests/main-startup.spec.ts apps/desktop/tests/shell-file-selection.spec.ts` passed 195 cases. The tests cover the localized menu, a shared Host credential scoped to both owned renderers, rejection after close, and isolated handling of a secondary boot failure. `pnpm run build:artifacts` passed eight checks, `pnpm run build:check` passed both compiler checks, `pnpm run doc-sync` passed 43 checks, and `pnpm run lint:contracts-ready` reported zero errors and warnings.

The Windows `pnpm run start:desktop` smoke used isolated Harness and Electron data. It opened the real caption menu and invoked the Control Center command, verified that both renderers mounted against the same Host, checked the separate window title, and closed the Control Center while the main workspace remained live.

Next, create or select the PC Operations Session by a durable identity, open its Team view directly from the Control Center, and connect task assignment to delivery through the existing subagent messaging API. Verify that dispatch wakes the intended idle teammate.
