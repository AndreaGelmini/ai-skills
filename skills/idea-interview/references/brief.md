# Brief contract

Produce a reusable, self-contained Markdown brief in the author's language. It is not a transcript or finished social content. Organize only relevant sections, but preserve decisions and unresolved matters needed by a downstream writer. A direct or early brief must still be produced. Apply the completion policy below; do not fabricate answers, claims or source validation. Distinguish interview completion from author approval of the artifact.

## Completion policy

When the author requests a direct brief or ends the interview early and material information is missing, ask one choice: should the agent propose completions or leave the gaps open? Skip the question if the preference is explicit, or if no material gaps exist. This is not a request to resume the interview.

- Yes, with compatible CLI: retrieve relevant approved knowledge and permitted relevant history, and memory only if implemented and enabled. Use stable IDs and exact source revisions where materially relied upon. If there is no relevant stored context, use available context and permitted sources as in standalone mode; disclose the limitation.
- Yes, without CLI: propose reasonable completions from supplied context, general knowledge and permitted sources. Never pretend that workspace knowledge, history or memory was retrieved.
- No: preserve missing information as unknown/open; do not silently fill it from profile, history or inference. Previously supplied and confirmed information remains usable.

In either yes case, identify the basis of each material completion (supplied fact, retrieved approved preference, supported inference, or proposal). Never invent personal experiences, facts, sources, or the author's decisions. A proposal does not resolve a material node until accepted. Reassess using actual evidence, show the resulting candidate and obtain explicit approval. Do not equate approval with verification of factual claims.

## Content

Semantic sections: title (working title if needed), origin/context, intent (focus, purpose, message/question), audience/value, exploration (activities, evidence, results and limits), editorial direction (actual selected platforms, formats, single/sequence or deferral), constraints, sources, assessment, decisions and open nodes, notes, potential developments, related ideas/briefs. Proposed future developments are not commissioned deliverables. Preserve original user input separately in managed mode; otherwise include or reference it in the agreed output. Mark unknowns and provisional interpretations clearly; avoid unnecessary empty sections. Assessment may be compact: actual scores, material gaps and a reference to criterion details; do not hide relevant limitations.

Related ideas: stable identity where available, nature of relationship, degree (1 weak, 2 moderate, 3 strong; trial convention), rationale, optional relevant brief reference. Semantic links are not dependencies. Record exact revision of managed sources materially relied upon as actual dependencies; no invented IDs or unapproved private references. In standalone mode cite supplied titles/files instead of claiming managed resolution.

In managed mode use `idea create`, `idea read`, `idea save` and `idea approve` as documented in the selected workspace's shared CLI reference. Save the working candidate and node/assessment state for resumption. Read the actual saved candidate before approval. Only explicit acceptance of that candidate authorizes approval, never mere generation or a request to stop questioning. Keep approval separate from lifecycle and profile changes. No direct writes into managed folders.

Without a compatible CLI, produce the same semantic brief in conversation or ordinary files agreed with the author. Record state as an ordinary note when useful; do not create a parallel workspace/index or claim managed revisions. The user controls external file versioning. Missing interview-loop does not reduce required depth; the author may still request a direct or early brief.
