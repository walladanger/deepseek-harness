# Implementation tracker

Machine-readable source: [tracker.json](tracker.json). Update that file and this summary together in each task PR. All initial tasks are unverified; inspect before implementation.

| ID | Task | Dependencies | Status |
|---|---|---|---|
| DSH-001 | Architecture audit | None | unverified |
| DSH-002 | Windows baseline | DSH-001 | unverified |
| DSH-003 | Provider contracts | DSH-001, DSH-002 | unverified |
| DSH-004 | LM Studio | DSH-003 | unverified |
| DSH-005 | Ollama | DSH-003 | unverified |
| DSH-006 | NInfer-3090 evaluation | DSH-003 | unverified |
| DSH-007 | GPU allocation | DSH-002, DSH-003 | unverified |
| DSH-008 | Model inventory | DSH-007 | unverified |
| DSH-009 | Concurrent workers | DSH-004, DSH-005, DSH-007, DSH-008 | unverified |
| DSH-010 | Agent creation | DSH-003, DSH-009 | unverified |
| DSH-011 | Orchestrators | DSH-010 | unverified |
| DSH-012 | Persistent queue | DSH-010 | unverified |
| DSH-013 | Agent communication | DSH-011, DSH-012 | unverified |
| DSH-014 | Dual-GPU escalation | DSH-009, DSH-012, DSH-013, DSH-015 | unverified |
| DSH-015 | Recovery | DSH-012 | unverified |
| DSH-016 | MCP permissions | DSH-010 | unverified |
| DSH-017 | Desktop control | DSH-016 | unverified |
| DSH-018 | GitHub workflows | DSH-012, DSH-016 | unverified |
| DSH-019 | Codex review | DSH-018 | unverified |
| DSH-020 | Workspace UI | DSH-010, DSH-011 | unverified |
| DSH-021 | Telemetry | DSH-007, DSH-020 | unverified |
| DSH-022 | Benchmarking | DSH-004, DSH-005, DSH-006, DSH-009 | unverified |
| DSH-023 | Additional backends | DSH-003, DSH-022 | unverified |
| DSH-024 | Windows release | DSH-015, DSH-017, DSH-020, DSH-022 | unverified |
| DSH-025 | Production acceptance | DSH-014, DSH-017, DSH-018, DSH-019, DSH-021, DSH-023, DSH-024 | unverified |
