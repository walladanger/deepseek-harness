# Local agent memory prototype plan

Attach memory to the DeepSeek Harness Host so a workspace keeps its memory when a Session ends, the Host restarts, or the generation model changes. Start with the existing Session store and SQLite full-text search. Add a dedicated SQLite memory catalog for compact state and source-backed evidence. Benchmark a small CPU embedding model before adopting Qdrant. Keep Obsidian as an optional Markdown export.

## Storage decision

| Component | Role | When to use it |
| --- | --- | --- |
| DSH Session persistence | Authority for the full recorded history, including turns that compaction shadows. | Always. Leave history ownership with the existing persistence provider. |
| DSH SQLite Session search | Existing disposable index for literal Session and event search. | Use as the baseline and for explicit exact-history search. Its current phrase matching and ranking are distinct from proposed memory ranking. [Session search provider](packages/session-query/session-query-sqlite/README.md) |
| SQLite memory catalog | Workspace checkpoints, explicit memories, revisions, visibility state, and optionally cached evidence, FTS5 and embeddings. | Pilot on one Host. Use a dedicated file under its persistent local data root, WAL and a single owning Host. [SQLite FTS5](https://sqlite.org/fts5.html) · [SQLite WAL](https://www.sqlite.org/wal.html) |
| Local Qdrant | Optional rebuildable approximate vector index. Store record IDs, vectors and minimal filter fields. | Add when the local vector path misses measured targets and Qdrant improves them, or several Hosts need shared index capacity. Keep permission and revision checks in the Host. [Qdrant hybrid queries](https://qdrant.tech/documentation/search/hybrid-queries/) |
| LanceDB | Embedded alternative to Qdrant for approximate vector search. | Benchmark if vector scan becomes the bottleneck and a daemon is undesirable. Verify native bindings against the shipped Windows Node and Electron setups. [LanceDB JavaScript SDK](https://lancedb.github.io/lancedb/js/) |
| Obsidian | Optional one-way Markdown export of deliberately selected records. | Use only if a vault later becomes useful. Agent recall uses the indexed catalog. [Obsidian file storage](https://obsidian.md/help/Files%2Band%2Bfolders/How%2BObsidian%2Bstores%2Bdata) |

The initial deployment runs on the same machine as DSH. Render is a later hosting option if multi-Host operation becomes a requirement. A Render service has ephemeral storage by default and would need an explicit persistent store. [Render persistent disks](https://render.com/docs/disks)

## What the model sees

1. **Working context.** Keep the existing compaction summary and a recent turn window. Store workspace checkpoints with the active objective, decisions, blockers and next actions. Retrieve the checkpoint automatically on Session start or resume and refresh it when the underlying state changes.
2. **Evidence for the current task.** At the first eligible step of a turn, use the direct user message and active checkpoint to form a query. Look up exact identifiers and eligible lexical matches. In the hybrid experiment, also run scoped vector search and fuse the ranked lists. Remove duplicates, suppress obsolete records for current-state questions and return prior revisions for explicit historical questions. When evidence is weak or contradictory, return a miss or mark the conflict.
3. **Exact history on demand.** Offer `memory_search` and `memory_read` for models with reliable tool calling. Return compact structured results with IDs, Session references, event sequence ranges, dates and a bounded excerpt. Resolve longer reads through `ctx.sessionQuery`. Use automatic recall for models that miss tool calls. [Session query API](packages/session-query/session-query/README.md)

For a 4,096-token route, start with a single **400-token total memory allowance**, including framing and citations. Reserve output capacity, system prompt, tools, the user message and recent history before deciding how much of that allowance remains. Count with the captured route's tokenizer where available and use a conservative estimate otherwise. Return zero memory when capacity or relevance is insufficient. Larger context routes can configure a different limit. Compare prompt prefill time with and without recall at equal output budgets.

For the demo, start one Session and record a decision to move a synthetic service from port `8787` to `9931`, including the reason in an earlier turn. Compact the Session, restart DSH and switch to a different local model. In a fresh Session in the same workspace, ask which port to use now and why the earlier port changed. The response should use the latest decision and retrieve the earlier reason with source references. Repeat in a different workspace and expect no result. Run the original workspace case with the embedder stopped to verify lexical fallback.

```mermaid
flowchart LR
    A[Durable Session events] --> B[Background cataloguing]
    B --> C[SQLite memory catalog]
    B -. optional vectors .-> D[Local vector index]
    E[User task and workspace scope] --> F[Bounded recall]
    C --> F
    D -. candidate IDs .-> F
    F --> G[Record the selected evidence in the Session]
    G --> H[Selected local generation model]
```

## Catalogue and retrieval design

- Record ID, owner workspace and visibility, kind, normalized subject, text, source Session and event range, observed time, validity interval, status, superseding ID, content digest and extraction revision. Keep embeddings and their model, tokenizer, dimension and preprocessing revision in a separate versioned index. Use one embedding space across generation models. Reindex alongside the active generation if the embedding model changes, then switch after coverage and evaluation pass.
- Start with deterministic, turn-aligned evidence chunks and committed compaction checkpoints. Measure 150–350 token chunks as a starting range. Preserve exact paths, error codes and commands in eligible excerpts. Index original evidence alongside summaries so discarded detail can be recovered. Reuse Session lineage to deduplicate inherited events and exclude previous recall packets from indexing. Add background extraction of decisions and preferences only if the deterministic baseline misses useful evidence. Require each extracted claim to cite its source and preserve conflicting claims until verified. [Compaction provider](packages/compaction/compaction-basic/README.md) · [Recallable compaction proposal](.agents/notes/proposed/feature/2026-07-06-recallable-compaction.md)
- Keep ingestion off the model request path. Use durable source checkpoints or paged catch-up, with stable idempotency keys and a transactional catalog cursor. After a crash, scan from the last committed cursor. If Qdrant is added, publish retries through a durable SQLite outbox. Scope candidates to the authorized workspace before ranking, then recheck revision and visibility against SQLite before using a text excerpt. Apply deletion and supersession in the catalog first so stale sidecar results cannot surface.
- Keep the latency-critical path on authorized cached excerpts and checkpoints. Read large source spans only through the explicit tool. Start with exact identifier lookup and SQLite text search. For hybrid recall, test scoped exact vector search off the Host event loop, then measure an approximate index with the same chunks and embeddings. Use rank fusion with stable tie-breaking. Avoid a generative query rewrite or reranker in the first prototype.
- Treat recalled text as attributed evidence. Admit only eligible surfaces and redact or exclude credential material before indexing. Keep workspace sharing opt-in and exclude private or log-only events from model recall. A retrieved record grants no permissions. Keep previously recorded request inputs available for replay under Session retention rules. Forgetting a memory blocks future selection and removes eligible derived copies, while any historical source or recalled text in the Session log remains subject to its separate retention policy.

## Implementation sequence

| Stage | Scope and exit evidence |
| --- | --- |
| 1. Lexical reference | Use a scratch data root and one opt-in `dsh` profile overlay. Reuse `ctx.sessionQuery` and drive catalog work from committed Session events with persisted catch-up. Demonstrate compact → restart → new Session → retrieve a source detail that survived only in shadowed history. Compare recall disabled versus lexical recall. An existing local memory MCP overlay can serve as a tool-only comparator. [Current MCP options](docs/user/guide/mcp-memory.md) |
| 2. Automatic recall | Define a typed memory service, local SQLite provider and a Cordis consumer. Follow `session-reference` for `agent/pre-step` admission and durable sourced messages. Delegate the waterfall and preserve the returned decision. Store the exact rendered evidence in the target Session before generation so keyless replay works with the index and embedder offline. Verify order and token interaction with compaction. [Session reference plugin](packages/context/session-reference/README.md) · [Architecture](docs/architecture.md) |
| 3. CPU semantic trial | Compare lexical-only and hybrid under fixed prompts and token budgets. Start with BGE Small for English and include multilingual E5 Small if the corpus mixes languages. Include Qwen3 Embedding 0.6B only as a quality challenger and measure CPU and RAM cost. Pin model revisions and query formatting. Measure while two generation models are active and keep the embedder off their GPUs during the initial trial. [BGE Small](https://huggingface.co/BAAI/bge-small-en-v1.5) · [Multilingual E5 Small](https://huggingface.co/intfloat/multilingual-e5-small) · [Qwen3 Embedding](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B) |
| 4. Persistent pilot | Persist the overlay and catalog path in the chosen profile after the prototype passes. Back up Session data and the authoritative catalog together, including explicit memories, visibility rules and tombstones. Use a consistent SQLite backup and test restore followed by index rebuild. Keep a disable switch and preserve the stored data when disabled. If desktop and web run separate Host processes, designate one owner or keep their files separate. [SQLite backup API](https://sqlite.org/backup.html) |

Use a typed, localized failure state. If embeddings or the vector index miss the deadline, use eligible lexical results. If the catalog cannot establish authorization, inject nothing and surface memory as unavailable. A fast miss and an unavailable store should be distinguishable. Use a keyless recorded-session scenario for the admitted recall, focused policy and lifecycle tests, and real Windows measurements through the opt-in profile. Review any declared persistence-type changes and update both SDK expected outputs if Session event types change. [Testing policy](docs/testing.md) · [Persistence type review](docs/cookbook/reviewing-persistence-type-changes.md)

## Prototype acceptance targets

These are proposed targets for the Windows pilot. Record hardware, model versions, active agent count, corpus size, and warm versus cold runs.

| Check | Proposed threshold |
| --- | --- |
| Recall time | At 100,000 indexed evidence chunks and two active local model sessions, warm p95 ≤ 30 ms for lexical and ≤ 150 ms for hybrid from query entry to packed evidence, including query embedding. Cap automatic waiting at 200 ms, then use available lexical evidence or skip. Report p50, p99, cold-start cost, timeout rate, index lag, CPU and RAM. |
| Recall quality | At least 90% evidence recall@5 on labeled local fixtures. Track evidence survival after 400-token packing, grounded answer accuracy, abstention and time-sensitive accuracy. Promote hybrid only if it improves paraphrase retrieval without regressing exact-identifier cases or violating the latency budget. |
| Durability and isolation | Zero unauthorized hits, obsolete answers to current-state fixtures, or duplicate records after catch-up in the fixture suite. Verify restart, crash during ingestion, deleted records, forks, model swap, embedder timeout and replay with all indexes offline. |
| Scale decision | Re-run at 10,000 and 100,000 chunks first, then at 1 million when growth warrants it. Compare SQLite-only, SQLite plus local vectors and, if needed, SQLite plus Qdrant or LanceDB against the same evidence and queries. Require a measured improvement before adding a persistent service. |

Build the local fixtures around hidden post-compaction details, exact code identifiers, paraphrases, superseded facts, multi-Session evidence, cross-workspace canaries and questions with no answer. Use a labeled LongMemEval subset as a secondary comparison. Score evidence retrieval independently of the generation model, then run both a small local model and a larger local model with identical evidence to distinguish retrieval misses from reasoning errors. [LongMemEval](https://arxiv.org/abs/2410.10813)
