# Brief contract

Produce a reusable, self-contained Markdown brief in the author's language. It is not a transcript or finished social content. Organize only relevant sections, but preserve decisions and unresolved matters needed by a downstream writer. A direct or early brief must still be produced. Apply the completion policy below; do not fabricate answers, claims or source validation. Distinguish interview completion from author approval of the artifact.

## Completion policy

When the author requests a direct brief or ends the interview early and material information is missing, ask one choice: should the agent propose completions or leave the gaps open? Skip the question if the preference is explicit, or if no material gaps exist. This is not a request to resume the interview.

- Yes, with compatible CLI: retrieve relevant approved knowledge and permitted relevant history, and memory only if implemented and enabled. Use stable IDs and exact source revisions where materially relied upon. If there is no relevant stored context, use available context and permitted sources as in standalone mode; disclose the limitation.
- Yes, without CLI: propose reasonable completions from supplied context, general knowledge and permitted sources. Never pretend that workspace knowledge, history or memory was retrieved.
- No: preserve missing information as unknown/open; do not silently fill it from profile, history or inference. Previously supplied and confirmed information remains usable.

In either yes case, identify the basis of each material completion (supplied fact, retrieved approved preference, supported inference, or proposal). Never invent personal experiences, facts, sources, or the author's decisions. A proposal does not resolve a material node until accepted. Reassess using actual evidence, show the resulting candidate and obtain explicit approval. Do not equate approval with verification of factual claims.

## Content

Semantic sections: title (working title if needed), origin/context, intent (focus, purpose, message/question), audience/value, exploration (activities, evidence, results and limits), editorial direction (actual selected platforms, formats, single/sequence or deferral), constraints, sources, assessment, decisions and open nodes, notes, potential developments, related ideas/briefs. Proposed future developments are not commissioned deliverables. Preserve original user input separately from the editable brief when storing files, in either mode. Reference the origin rather than duplicating it. Mark unknowns and provisional interpretations clearly; avoid unnecessary empty sections. Assessment may be compact: actual scores, material gaps and a reference to criterion details; do not hide relevant limitations.

Related ideas: stable identity where available, nature of relationship, degree (1 weak, 2 moderate, 3 strong; trial convention), rationale, optional relevant brief reference. Semantic links are not dependencies. Record exact revision of managed sources materially relied upon as actual dependencies; no invented IDs or unapproved private references. In standalone mode cite supplied titles/files instead of claiming managed resolution.

## Persistence and approval

**Capture, develop, review, approve — never conflate these actions.** RAW means captured but not developed. Substantive work changes the lifecycle to PROGRESS. The brief has its own approval state: candidate or approved. An approved brief may still have open nodes and the idea remains PROGRESS unless explicitly completed. Never mark DONE or start drafting because a brief was approved.

In managed mode use `idea create`, `idea read`, `idea save` and `idea approve` as documented in the selected workspace's shared CLI reference. Save the working candidate and node/assessment state for resumption. Read the actual saved candidate before approval. Use the latest receipt/token; never bypass a stale token or integrity error. No direct writes into managed folders.

**Approve only the exact candidate presented.** If the author materially changes a candidate in their approval message, incorporate the change, save and present the revised candidate, then request explicit approval again. Example: "I approve, but make this a blog article instead of a social post" changes editorial direction; do not approve the previous version or silently approve the new one. An unqualified "I approve this brief" accepts the unchanged candidate. Keep profile updates, lifecycle actions and content production separate. Stop at the approved brief; offer the next step without executing it.

## Standalone files

Without a compatible CLI, produce the same semantic brief in conversation or ordinary Markdown files. Explicit capture/save in a selected writable non-managed project authorizes the default ordinary layout below, unless the author requests another destination or conversation only. Ask once if the destination, write permission or choice of storage is unclear. Never write into a managed/legacy store or its managed idea directory without the CLI; if such a workspace exists, offer an ordinary location outside it or conversation only. Do not search other projects.

Default when saving files:

```text
ideas/
├── small-rituals/
│   └── origin.md
└── learning-breaks/
    ├── origin.md
    └── idea-brief.md
```

- One stable slug directory per idea, even for capture of multiple ideas. Do not overwrite another idea on a slug collision; disambiguate and ask if identity is ambiguous. Use known files in the selected location to resume.
- `origin.md`: the original input, separately preserved. Capture-only creates this file and nothing else; its absence of a brief implies RAW. Do not modify the origin to track interview progress or duplicate it into an aggregate list.
- `idea-brief.md`: the working and reviewed semantic brief, including decision/node and assessment state. Create it when substantive development starts; update it after meaningful changes. Use plain Markdown notes for lifecycle (PROGRESS) and approval (candidate/approved). Update the approval note only after explicit acceptance; if reopened for material revision, label the proposed content candidate and do not claim it remains approved. If the author needs to retain an earlier approved copy, use an agreed ordinary file or external versioning.
- A downstream drafting task may use `draft.md` in the same idea directory only on separate instruction; it is not an output of this skill.

Do not create a workspace/index, managed IDs, metadata files or fake CLI revisions. Respect existing user-chosen ordinary file layouts; ask before relocating or replacing existing artifacts. Report actual saved paths and current state. If only conversation is available, make clear nothing was saved. Missing interview-loop does not reduce required depth; the author may still request a direct or early brief.
