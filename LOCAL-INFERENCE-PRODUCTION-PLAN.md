# Local inference servers production plan

Read this plan before starting local inference server work. It covers the Ollama, LM Studio, and llama.cpp presets in **Settings → Models** for Desktop and Web. Follow [AGENTS.md](AGENTS.md) and the [fork production guide](.agents/production/MASTER-BUILD-GUIDE.md) while executing it. The wider Agent Control Center work has its own scope and [fork handover](.agents/production/HANDOVER.md).

## Claim and complete work

1. Start with the first unclaimed job whose dependencies are complete. Read the [production tracker](.agents/production/IMPLEMENTATION-TRACKER.md), [published handover](.agents/production/HANDOVER.md), and current branch/worktree state. Use an isolated task worktree and coordinate overlapping work before editing.
2. Tick **Claimed** and fill in the owner, timestamp with time zone, branch/worktree, baseline commit, and coordination reference. A claim must be visible on the shared review branch or in its approved coordination record before implementation starts. A private copy of a checked box does not reserve work for other agents.
3. Leave **Complete** unchecked until each acceptance box passes and its evidence is recorded. For incomplete work, record the blocker, exact failing check, last safe commit, and next step under the job. Keep the original claim visible. On handoff, add the new owner and timestamp to the claim record. If a completed job is reopened, uncheck **Complete** and record the reason.
4. Record the implementation commit or PR, exact commands and exit statuses, relevant evidence links, and reviewer disposition. Update the corresponding production tracker and handover entries in the implementation PR. A local **Complete** box records job evidence and does not replace the tracker’s independent acceptance process.
5. Work through the dependency order below. Jobs with independent prerequisites may proceed in separate worktrees once their claims and interface dependencies are visible. At release, all mandatory jobs must be complete.

Copyable record format for every job

- Claim record — Owner, claimed at, branch/worktree, baseline commit, coordination reference.
- Evidence record — Commit/PR, commands and exit statuses, test fixture or artifact links, external runtime version where applicable, reviewer disposition.
- Handoff record — Current state, blocker or next step, last safe commit, successor and timestamp if transferred.

## Intended behavior

Show three durable, editable preset cards on both standard GUI profiles. Untouched fields retain their defaults, and the provider identity remains stable once saved. Present the API status with text and a dot, separately from whether Harness may route requests to it. **Search** checks the selected endpoint and lists available models. **Connect** checks the draft and persists an enabled provider with explicitly selected models. **Off** prevents new Harness inference requests and preserves fields, selected models and credential references. An external server stays running. An in-flight request may finish using its captured route. Existing local sessions can use the route again when it is re-enabled. A failed local request stays on its chosen provider.

| Preset | Factory endpoint | Authentication and alternatives |
| --- | --- | --- |
| Ollama | `http://127.0.0.1:11434/v1` | Local Ollama accepts requests without a real key. The local listener can also send requests to Ollama cloud models. [OpenAI compatibility](https://docs.ollama.com/api/openai-compatibility) · [Authentication](https://docs.ollama.com/api/authentication) |
| LM Studio | `http://127.0.0.1:1234/v1` | Optional bearer API token. A listing can include downloaded models that load on demand. [Compatible API](https://lmstudio.ai/docs/developer/openai-compat) · [Authentication](https://lmstudio.ai/docs/developer/core/authentication) · [Model listing](https://lmstudio.ai/docs/developer/openai-compat/models) |
| llama.cpp | `http://127.0.0.1:9931/v1` | Optional server key. Offer `http://127.0.0.1:8080/v1` as an explicit fallback candidate for older installs. [Released server guide](https://github.com/ggml-org/llama.cpp/blob/v1.1.1/tools/server/README.md) · [Port change](https://github.com/ggml-org/llama.cpp/pull/30159) |

All three default to OpenAI Chat Completions, with model listing at `GET {baseURL}/models`. The owner's Local AI Launcher setup uses the editable `http://127.0.0.1:8787/v1` override with `local-coder` if the server advertises that alias. Start qualification at the recorded 4K context, verify the live server settings, and treat tool use as a separate capability. The presets connect to externally managed servers. Process lifecycle, downloads, GPU placement, automated cloud fallback, and Control Center window work are outside this release.

## Execution checklist

### LI-01 · Verify the baseline and coordinate ownership

Dependencies — None · DSH-001 and DSH-002 evidence

- [x] **Claimed**
- [x] **Complete**

Claim record — Codex, 2026-12-06 22:03 EST (UTC−05:00), `codex/li-01-baseline` in the isolated `.worktrees/li-01-baseline` checkout, based on [the baseline pinned in the production tracker](.agents/production/tracker.json). Coordinate through [draft PR #1](https://github.com/walladanger/deepseek-harness/pull/1) and the [claim branch](https://github.com/walladanger/deepseek-harness/tree/codex/li-01-baseline).

Evidence record — [Windows baseline audit and follow-up verification](.agents/production/HANDOVER.md#2026-12-09--li-01-follow-up-verification).

Handoff record — LI-01 is complete on `codex/li-01-baseline` and targets `feature/native-local-models-agent-workspace` through the fork review sequence. LI-02 through LI-08 await DSH-003 acceptance; the live tracker still has DSH-002 and DSH-003 unverified. See the [production handover](.agents/production/HANDOVER.md#2026-12-09--li-01-follow-up-verification) for the exact endpoint, test, and documentation-check evidence.

Record current HEAD, tracked development base, worktree cleanliness, installed Node/pnpm versions, and available profile launch commands. Inspect the provider-contracts and Control Center branches before choosing the base. The Control Center has a separate worktree and shares the production tracker. Read scoped client and LLM instructions, architecture, defensive patterns, testing policy, and persistence policy.

- [x] Record the base and intended integration target. Identify overlapping claims and where the local-server work will land.
- [x] Trace the Models client through Remote discovery, pi-ai model discovery, settings and credential storage, route resolution, and the composer picker. Identify test owners for each.
- [x] Record actual runtime installations, ports and available test models. Treat missing access as a qualification blocker only for the affected runtime.

### LI-02 · Define preset identity and settings behavior

Dependencies — LI-01 · DSH-003

- [x] **Claimed**
- [ ] **Complete**

Claim record — Codex, 2026-12-09 13:52 EST (UTC−05:00), `codex/li-01-baseline` in `.worktrees/li-01-baseline`, based on [the pinned tracker baseline](.agents/production/tracker.json); coordination comment [#7562228975](https://github.com/walladanger/deepseek-harness/pull/1#issuecomment-7562228975).

Evidence record — Partial: the English Models Web flow passed 18/18 cases; the first-run and custom-provider lifecycle acceptance listed below remains open. See the [verification handover](.agents/production/HANDOVER.md#2026-12-09--local-inference-verification-update).

Handoff record — The preset and settings implementation is present. Keep LI-02 incomplete until first-run no-write behavior, legacy provider adoption, the stored-field review, and DSH-003 acceptance are recorded.

Define factory preset metadata in one owner. Keep the effective route separate from the editable draft, and mark managed routes with a stable identity so future display-name, base URL and protocol edits cannot break the association. Use custom route IDs that cannot accidentally return the pi-ai bundled catalog. Inspect existing profile and row settings before selecting stored fields.

- [ ] Document exact stored fields, defaults, merge precedence, normalization and credential-reference ownership. Absent enablement on existing routes must preserve behavior.
- [ ] First run renders three Off cards without registering active models, writing a profile patch or changing the selected model. Opening and canceling an editor perform no write.
- [ ] Legacy or colliding IDs keep their original meaning. Offer explicit adoption of an existing matching custom provider and preserve its route identity and credential reference.
- [ ] Decide whether the change affects a declared persistence type. Record the required acknowledgement and any upgrade guide entry before committing a breaking change.

### LI-03 · Implement Host route enablement

Dependencies — LI-02 · DSH-003

- [x] **Claimed**
- [ ] **Complete**

Claim record — Codex, 2026-12-09 14:18 EST (UTC−05:00), `codex/li-01-baseline` in `.worktrees/li-01-baseline`, based on [the pinned tracker baseline](.agents/production/tracker.json); coordination comment [#7562916924](https://github.com/walladanger/deepseek-harness/pull/1#issuecomment-7562916924).

Evidence record — Partial: the route implementation typechecked and passed the aggregate build checks, and the English Models Web suite passed 18/18. The focused package suite did not return a result. See the [verification handover](.agents/production/HANDOVER.md#2026-12-09--local-inference-verification-update).

Handoff record — Keep LI-03 incomplete until Off rejection before HTTP, in-flight stream behavior, session and subagent callers, re-enable identity, and DSH-003 acceptance pass.

Extend pi-ai settings resolution and the existing provider listing flow. Track configured-but-off routes for settings while excluding them from inference availability. Enforce availability at the Host request path, including sessions, subagents and other callers that already hold the provider/model ID.

- [ ] Cover registry and dictionary/profile configuration and their precedence wherever the setting is supported.
- [ ] Prove Off removes the route from selectable model lists and rejects direct new requests before sending any HTTP inference traffic.
- [ ] Prove an in-flight stream finishes with its captured settings and that the next turn is refused while Off.
- [ ] Re-enable restores the same route identity and configured models. Stored sessions survive. An unavailable selection gets explicit feedback and is never silently switched to a cloud route.

### LI-04 · Implement bounded endpoint discovery

Dependencies — LI-02 · DSH-003

- [x] **Claimed**
- [ ] **Complete**

Claim record — Codex, 2026-12-09 14:18 EST (UTC−05:00), `codex/li-01-baseline` in `.worktrees/li-01-baseline`, based on [the pinned tracker baseline](.agents/production/tracker.json); coordination comment [#7562920666](https://github.com/walladanger/deepseek-harness/pull/1#issuecomment-7562920666).

Evidence record — Partial: the current Windows listing probes and Web Search flow are recorded in the [verification handover](.agents/production/HANDOVER.md#2026-12-09--local-inference-verification-update). Focused Host discovery tests remain without a final result.

Handoff record — Keep LI-04 incomplete until bounded response handling, timeout and cancellation, stale-response rejection, redirect rejection, and unsupported-response cases pass, and DSH-003 is accepted.

Reuse the existing llm discovery Remote and pi-ai parser. Make the Host the authority for probe results and URL handling. Preserve the existing generic custom-provider behavior unless a shared change has compatible evidence.

- [ ] Implement typed outcomes for valid listing, valid empty list, auth refusal, loading, unreachable or timed out, and unsupported response. Verify that a generic HTTP 200 page does not appear as Server found.
- [ ] Use bounded timeout, response size, and Host cancellation. Abort or discard checks on edits, a newer check, leaving the page and switching Off.
- [ ] First open may check only the three stock loopback URLs once, with a bounded request count. Search checks the address displayed. A llama.cpp search can offer the older default when the factory address is still in use. Apply a discovered alternate only after selection.
- [ ] An edited address requires explicit Search or Connect. Reject redirects on preset probes. Validate the HTTP(S) URL and reject URL-embedded credentials. Keep the probe to read-only endpoint checks without prompts.
- [ ] Prove an edited origin receives no saved key or stored authorization headers unless explicitly provided for that origin. Use the Host profile's loopback proxy bypass.

### LI-05 · Wire credentials and settings writes

Dependencies — LI-02, LI-03, LI-04 · DSH-003

- [x] **Claimed**
- [ ] **Complete**

Claim record — Codex, 2026-12-09 14:47 EST (UTC−05:00), `codex/li-01-baseline` in `.worktrees/li-01-baseline`, based on [the pinned tracker baseline](.agents/production/tracker.json); coordination comment [#7563675394](https://github.com/walladanger/deepseek-harness/pull/1#issuecomment-7563675394).

Evidence record — Partial: a keyless Ollama request completed in the isolated Web app; the new adapter test and credential failure cases remain unverified. See the [verification handover](.agents/production/HANDOVER.md#2026-12-09--local-inference-verification-update).

Handoff record — Keep LI-05 incomplete until bearer-key behavior, stale revisions, partial credential/settings failure, retry, origin-scoped authorization, and DSH-003 acceptance pass.

Reuse the settings revision API and write-only credential store. Resolve effective credentials on the Host by route. Keep the OpenAI adapter’s placeholder inside the local-compatible adapter configuration for keyless loopback; never use a configured cloud key as the placeholder.

- [ ] Verify no-auth connections and real bearer credentials. Secrets remain write-only and are excluded from logs, notices, screenshots and test artifacts.
- [ ] Apply profile edits with the correct expected revision. Preserve unsaved drafts on stale revision, expose a reload/retry path, and never show a failed write as Connected or Off.
- [ ] Exercise a partial failure spanning credential and settings operations, including retry, with a coherent visible result and no destructive cleanup of shared credentials.
- [ ] Switching Off retains saved fields and key reference. Restoring preset defaults retains saved models and key reference, and does not send the key to a changed origin without explicit authorization.

### LI-06 · Adopt models and describe capability

Dependencies — LI-04, LI-05 · DSH-003

- [x] **Claimed**
- [ ] **Complete**

Claim record — Codex, 2026-12-09 14:47 EST (UTC−05:00), `codex/li-01-baseline` in `.worktrees/li-01-baseline`, based on [the pinned tracker baseline](.agents/production/tracker.json); coordination comment [#7563682221](https://github.com/walladanger/deepseek-harness/pull/1#issuecomment-7563682221).

Evidence record — Partial: the English model-picker Web suite passed 18/18 and an explicitly selected Ollama model completed a local request. See the [verification handover](.agents/production/HANDOVER.md#2026-12-09--local-inference-verification-update).

Handoff record — Keep LI-06 incomplete until model capability metadata, cloud-backed model handling, context limits, manual IDs, and tool badges are qualified for supported runtimes, and DSH-003 is accepted.

Reuse the model picker and model-options editor. Preserve IDs verbatim, including slashes and tags. Keep identity, list availability and observed generation separate.

- [ ] Support selection from discovery and manual IDs when the list is empty or unsupported. Import only explicitly selected candidates and preserve the user's model fields on refresh.
- [ ] Use trustworthy capacity and modality metadata when supplied. Expose editable context and output limits when omitted. Verify sane limits on the target runtime.
- [ ] Use documented Ollama metadata where available to flag cloud-backed models. Exclude known cloud-backed entries from automatic suggestions. Require explicit selection and show when locality is unknown. A loopback address alone must never promise on-device inference.
- [ ] A listed model does not acquire a tool-use badge merely from discovery. Mark tool capability only after verifying the corresponding runtime/model behavior.

### LI-07 · Build the Models settings UI

Dependencies — LI-03, LI-05, LI-06 · DSH-003

- [x] **Claimed**
- [ ] **Complete**

Claim record — Codex, 2026-12-09 14:47 EST (UTC−05:00), `codex/li-01-baseline` in `.worktrees/li-01-baseline`, based on [the pinned tracker baseline](.agents/production/tracker.json); coordination comment [#7563682666](https://github.com/walladanger/deepseek-harness/pull/1#issuecomment-7563682666).

Evidence record — Partial: the Models page rendered in English with the regular app's dark/System appearance, and its Web suite passed 18/18. No theme CSS changed. See the [verification handover](.agents/production/HANDOVER.md#2026-12-09--local-inference-verification-update).

Handoff record — Keep LI-07 incomplete until Desktop, keyboard and accessibility review, narrow and light-theme checks, visible status cases, a GUI review recording, and DSH-003 acceptance pass.

Extend the existing Models section and custom editor with three compact preset rows. Reuse the locale dictionaries, settings typography, toggle, feedback, input and model-selection patterns. Keep connection state visible by text as well as color.

- [ ] Demonstrate first run, keyboard navigation, editing one field, Cancel, Apply, and Restore defaults. Carry untouched defaults forward. Include visible status labels for Checking, Server found, No models listed, Authentication required, Server loading, Unavailable and Unsupported response.
- [ ] Search refreshes discovery without enabling or writing. Connect adopts selected models and enables the provider. Off and reconnect retain entered values. Failed responses and profile conflicts show actionable row feedback.
- [ ] Changing provider connectivity does not change the current composer selection silently. Verify view updates across client windows through existing settings events.
- [ ] Check real Desktop and Web screens at normal and narrow widths, in dark and light themes, with visible focus, long URLs, localized labels and accessible switch/state announcements. Obtain product or design review and capture a GUI review GIF.

### LI-08 · Add deterministic regression coverage

Dependencies — LI-03 through LI-07 · DSH-003

- [x] **Claimed**
- [ ] **Complete**

Claim record — Codex, 2026-12-09 14:47 EST (UTC−05:00), `codex/li-01-baseline` in `.worktrees/li-01-baseline`, based on [the pinned tracker baseline](.agents/production/tracker.json); coordination comment [#7563683052](https://github.com/walladanger/deepseek-harness/pull/1#issuecomment-7563683052).

Evidence record — Partial: the English Models Web suite passed 18/18, `build:check` passed both gates, and translation pairing checked 1,496 documentation pairs. The focused package Vitest command remained silent and `doc-sync` has not completed. See the [verification handover](.agents/production/HANDOVER.md#2026-12-09--local-inference-verification-update).

Handoff record — Keep LI-08 incomplete until the focused package suite, final `doc-sync`, the keyless recorded-session replay, remaining lifecycle/error cases, and DSH-003 acceptance pass.

Extend focused pi-ai discovery and protocol specs, Models component specs, and an owner-local profile/Web flow. Follow snapshot ownership rules for recorded sessions.

- [ ] Controlled endpoints cover good and empty listings, malformed JSON, HTML, oversized replies, HTTP 401/403/503, unavailable server, timeout, cancellation, stale responses and rejected redirects. Assert expected methods, destinations and absence of accidental inference or credential forwarding.
- [ ] Exercise pre-existing profiles, ID collisions, pending and refused writes, multi-window changes, Off and re-enable, failed server after connection, and history without cloud fallback.
- [ ] Run a keyless recorded-session replay that selects the local route, streams a turn with a controlled fixture and exercises the changed user-visible behavior. Keep provider/settings-only expected output in its owner-local test suite.
- [ ] Record exact commands and outputs for focused tests and the snapshot. Distinguish controlled transport results from live qualification.

### LI-09 · Qualify Ollama on Windows

Dependencies — LI-08 · DSH-005

- [ ] **Claimed**
- [ ] **Complete**

Claim record — Pending.

Evidence record — Pending.

Handoff record — Pending.

Use an already installed or explicitly authorized local runtime and a known local model. Record the executable/app version, server configuration, actual URL, model ID, configured context and key mode.

- [ ] Verify factory-port discovery, a streamed chat, cancellation, and server-down recovery from the supported GUI.
- [ ] Validate any cloud-model indicator with documented metadata or report what could not be established without a cloud request.
- [ ] Exercise a tool round trip for an advertised tool-capable model. Record failure or unsupported capability per model/template.

### LI-10 · Qualify LM Studio on Windows

Dependencies — LI-08 · DSH-004

- [ ] **Claimed**
- [ ] **Complete**

Claim record — Pending.

Evidence record — Pending.

Handoff record — Pending.

Record version, local server settings, actual port, runtime, model ID and context. Record whether just-in-time loading is on.

- [ ] Verify default discovery, streaming, cancellation, and outage/recovery. Exercise the valid empty/catalog state where the installed build allows it.
- [ ] Verify token-required mode and recovery with the correct token on an authorized test instance. Keep secrets out of evidence.
- [ ] Exercise a tool round trip for an advertised tool-capable model. Record qualified and unqualified combinations.

### LI-11 · Qualify llama.cpp and Local AI Launcher on Windows

Dependencies — LI-08 · DSH-003 and llama.cpp follow-up

- [ ] **Claimed**
- [ ] **Complete**

Claim record — Pending.

Evidence record — Pending.

Handoff record — Pending.

Record llama.cpp build/version, launcher configuration, alias, real context and model template. Distinguish a native default-port run from the launcher's port override.

- [ ] Verify the current default endpoint. Cover the older-port Search fallback with an older release or a controlled fixture and label which evidence was obtained.
- [ ] Verify the owner's 8787 route with local-coder at the recorded starting context if available. Record listing, streaming, cancellation and outage/recovery. Confirm the authorized hardware arrangement before any optional hardware measurement.
- [ ] Revisit the reported Jinja system/message ordering failure. Preserve a minimal redacted trace and isolate adapter message formatting from server model-template behavior. Verify a tool call and tool-result round trip for any model claimed to support it.

### LI-12 · Document and validate the release candidate

Dependencies — LI-08 through LI-11

- [ ] **Claimed**
- [ ] **Complete**

Claim record — Pending.

Evidence record — Pending.

Handoff record — Pending.

Update the Models user guide and affected package README/JSDoc with default URLs, custom ports, credentials, Host-relative loopback, model selection, and what Off means. Document the actual supported runtime/model evidence, including explicitly scoped limitations.

- [ ] Run relevant focused tests and pnpm run doc-sync. Run pnpm run build:artifacts followed by pnpm run build:check using the supported toolchain. Record command, commit and exit status.
- [ ] Verify a fresh Web and Desktop profile and an existing profile with a custom local provider. Check changes survive restart, prior sessions can still be opened, and existing model credentials remain usable.
- [ ] Record an authorized rollback procedure that preserves sessions and user settings. Verify how disabling routes or reverting the feature affects saved settings before recommending a downgrade.
- [ ] Self-review against the core guidelines. Attach evidence to the relevant tracker and handover entries. Obtain independent review and the applicable CI verdicts, and record owner release acceptance before shipping.

## Code and policy entry points

- [Models page and editor](packages/client/ui-settings-models/src/client/ModelsSection.tsx) · [Custom provider editor](packages/client/ui-settings-models/src/client/CustomProviderCard.tsx) · [Remote operations](packages/client/ui-settings-models/src/client/operations.ts)
- [LLM discovery service](packages/llm/llm/src/index.ts) · [pi-ai discovery](packages/llm/llm-pi-ai/src/discovery.ts) · [pi-ai route composition](packages/llm/llm-pi-ai/src/index.ts) · [Protocol tests](packages/llm/llm-pi-ai/tests/protocol-roundtrip.spec.ts)
- [Model configuration guide](docs/user/guide/providers.md) · [Persistence type review](docs/cookbook/reviewing-persistence-type-changes.md) · [Testing policy](docs/testing.md) · [Core Guidelines](docs/core-guidelines/README.md)
