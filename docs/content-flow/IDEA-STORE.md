# Idea store — 0.4.6 development contract

The filesystem is authoritative. A workspace can be initialized with configuration pending; idea capture and brief work do not require completed content-setup.

```text
workspace/
  .content-flow/
    settings.json
    references/skills/
    ideas.lock              # transient writer lock
  .content-index.json       # derived
  ideas/
    README.md               # derived
    idea-0001/
      metadata.json
      origin.md             # immutable original stimulus
      idea-brief.md         # working candidate, when present
      versions/v1.md        # immutable checkpoint or approved snapshot
```

IDs are sequential, stable and never reused by normal commands. Titles can change without renaming folders. A raw idea only has metadata and original stimulus. Additional idea artifact folders are deferred to their consumers.

Metadata schema 1 holds ID, title (nullable), summary, tags, lifecycle status, timestamps, optimistic token, origin/working digests, node map, assessment, relations, exact-version dependencies, working/approved version pointers and revision history. Snapshots have JSON frontmatter (YAML-compatible) with context, artifact identity and version plus Markdown body. Each changed brief or explicit checkpoint creates a candidate snapshot; approval creates a separate approved snapshot. Metadata-only updates can remain uncheckpointed until approval. Restore creates a new candidate; no historical snapshot is overwritten. Approval does not imply factual verification, resolved nodes or lifecycle completion.

Lifecycle: raw (capture), progress (substantive work), done (author explicitly closes the idea), archived, deleted (logical, reversible). Reopen returns to raw if no substantive work exists, otherwise progress. Closed ideas must be reopened before editing. No permanent deletion in this increment.

Discovery returns metadata, not raw input, body, node evidence or private notes. Search is lexical case/accent-insensitive, not semantic/vector search. Use explicit ID first; never choose a plausible ambiguous result without the author. Related ideas are semantic links with rationale and strength 1–3; actual dependencies reference a materially relied-upon approved version of a knowledge document or another brief. Review flags compare direct upstream current versions; no cascade or automatic rewriting.

Both projections are generated lazily on the first write or explicit reindex and refreshed after successful mutations. README excludes deleted records; index includes lifecycle metadata. Reads are independent of projections. If a projection fails after a committed write, receipt warns; repair separately. A stale token or modified managed file causes an error; do not silently override. Writes use temporary files, immutable snapshot creation and a store lock; process interruption can leave orphan snapshots or a working/metadata mismatch requiring inspection. No cross-store transaction or automatic recovery in this increment.

See [CLI reference](../../skills/references/cli-reference.md) for all operations/payloads, [brief contract](../../skills/idea-interview/references/brief.md) for domain content, [trial protocol](IDEA-INTERVIEW-TESTS.md) for acceptance.
