# Decision register

All 29 discussion nodes are consolidated below; later choices supersede earlier proposals. Technical defaults not expressly agreed are marked proposed in the specification or architecture.

| Node | Accepted decision | Rationale |
|---|---|---|
| 1 | Single user/brand, future multiple workspaces | Personal usefulness first |
| 2 | Collaborative adaptive idea interview | Discover intent; propose interpretations, never assume endorsement |
| 3 | Persist artifacts, versions and dependencies | Selective regeneration and merging; no deletion of valid old drafts |
| 4 | Extract context, ask gaps, verifiable completeness | No redundant questions; distinguish confirmed, inferred, hypothetical, missing |
| 5 | Explicit brief approval | Protect author's meaning; atomic skills independently callable |
| 6 | One flexible content-flow guide | State-aware routing; not mandatory sequential execution |
| 7 | Explicit request > current session > open saved > completed history | Resolve ambiguity before choosing an idea; stable identity |
| 8 | Core skills plus meaningful specializations | Reuse capability, not alias or duplicated logic |
| 9 | Local tracker for MVP; stable idea directories and rebuildable index | Document tracker conventions; defer external providers |
| 10 | Main spine plus derived spines for sequences | Vary angles without losing coherence |
| 11 | Optional visual identity and reusable assets; delegate media | User selects or supplies references; no required generator |
| 12 | Independent composition specification; local renderer preferred when needed | Preserve elements, visual inspection and iteration; external tools allowed; renderer postponed |
| 13 | Complete editorial MVP including publishing and analytics | Media/video infrastructure postponed |
| 14 | Publishing abstraction with verified outcomes | Manual fallback; unknown result never marked published |
| 15 | Originally automatic analytics first; superseded by screenshot/CSV/manual MVP | API/browser experiments deferred |
| 16 | No proprietary automatic publishing in MVP | Export; optional configured n8n or other tool; no requirement |
| 17 | Standard publish package and posting.md | Approved material distinct from drafts; per-post outputs for sequences |
| 18 | Upfront or progressive production | Choose at brief; adjust future posts on evidence |
| 19 | Status command and configurable start-of-flow check | Deterministic script; no background daemon |
| 20 | Optional persistent editorial memory: evidence, provisional, consolidated | Advice, not autonomous identity change |
| 21 | Configurable occurrence thresholds (5 support / 10 contrary initially) | Count independent evidence; preserve sources; scope by platform and post |
| 22 | Fixed criteria for individual posts; exploratory comparisons for multiple posts | Correlation is not causation |
| 23 | Structured modular resumable INIT | Skip optional details, approve setup |
| 24 | Shared references + local preferences | Avoid copies; respect technical constraints |
| 25 | Atomize by responsibility | Hooks/CTA remain references initially |
| 26 | Markdown + YAML for editorial artifacts; JSON for machine state | Human editable and machine verifiable |
| 27 | Review by default; corrected version on request; humanizer | Preserve meaning, authenticity and source facts |
| 28 | Full agreed MVP, incremental implementation | Personal use is sufficient motivation |
| 29 | Efficiency AND editorial quality | GO for personal use, not proof of market fit |

## Post-setup trial decisions

The successful OpenCode + Big Pickle setup trial prompted a storage refinement, not a change to the overall MVP.

| Decision | Accepted direction |
|---|---|
| D30 | Shared interview-loop primitive, explicit activation/delegation, sequential questions, dependency frontier, notice-and-continue fallback |
| D31 | Technical JSON and authoritative editorial Markdown + YAML; agent interprets, CLI persists/validates/indexes |
| D32 | One knowledge document per meaningful independent entity, without excessive fragmentation; separate profile, strategy, advisory memory domains |
| D33 | Shared Knowledge Store for the already planned three-level memory; no duplicate memory system; CLI retrieval with selective context, no MCP/vector store in MVP |
| D34 | Experimental/active/archived lifecycle, preserve approved versions and historical dependencies; explicit removal possible, no destructive defaults |
| D35 | User-placeable/importable visual assets; no vision model required; explicit provenance and unknown/declined distinction, sequential optional questions |
| D36 | Schema break allowed during development; no migration converter now; preserve old data, support CLI version reporting |

Proposed technical realization: [Knowledge Store contract](KNOWLEDGE-STORE.md). Implementation details not explicitly discussed (manifest-based atomic selection, precise metadata, command flags) are defaults to verify during coding.

## Post 0.4.1 real-agent trials

| Decision | Accepted direction |
|---|---|
| D37 | Compact write receipts by default; full metadata on request, read projections with `--select`; no general jq clone |
| D38 | Native dependency lookup first, then deterministic local skill resolution; no automatic installation or permission bypass |
| D39 | Byte-identical asset reuse, preserve existing copies and historical references |
| D40 | Profile as an evolving baseline; distinguish personal preference changes from evidence-based performance claims; user confirms updates |
| D41 | Explicit iterative semantic review via generic subagent with a skill-local prompt, narrow context and parent verification; no host-specific specialized agents |
| D42 | Optional execution profiles light/balanced/deep: user configures model and effort, skill chooses class, host verifies support, ask on fallback |
| D43 | Configurable immediate/mixed/review/manual evolution policy and optional review interval; deterministic timestamp/scanning, no scheduler or separate AI stand-up skill |

Implement stand-up and contextual evolution hooks progressively in existing consumers, not a generic event engine. No autonomous knowledge promotion.

## Post 0.4.2 focused review trial

| Decision | Accepted direction |
|---|---|
| D44 | One canonical shared CLI guide bundled in the CLI and exposed by `content-flow guide`; all current/future Content Flow domain skills load it before workspace operations. Use native projections and ID reads, no shell output filters or hardcoded revision paths. |
| D45 | An explicit review request is the trigger for actual generic delegation when enabled/supported. Parent-only review is an explicitly accepted fallback, not a convenience choice. |

## Post 0.4.3 delegated review trial

| Decision | Accepted direction |
|---|---|
| D46 | Supersedes D44 distribution: canonical shared CLI reference and implemented-skill catalog under skills/references; bundle at CLI build, copy missing files on init, explicitly refresh the two files in existing workspaces. No runtime downloads, guide command or duplicated per-skill instructions. |
| D47 | Execution profiles must become actual supported native invocation parameters, not prompt wording; ask before omitting configured resources. Internal knowledge is not a public biography. Finish the current setup refinement after the targeted test and proceed with the remaining MVP skills; revisit nonblocking issues through real use. |

## Namespace refinement (0.4.5)

| Decision | Accepted direction |
|---|---|
| D48 | Workspace infrastructure lives under .content-flow; distributed skill references under .content-flow/references/skills, canonical sources remain skills/references in the repository. ideas stays visible. Explicit schema 2 relocation preserves the original .content, historical IDs, approved revisions, asset locators and draft confirmation validity. No schema 1 converter. |

## Latest implementation constraints

Skill Builder conventions apply: concise English instructions, conversation-language outputs, meaningful routing descriptions, one job, aim well below 500 words. Keep private scripts/references/assets within skill; shared resources in the nearest common parent, without runtime duplication. TypeScript or Python scripts for deterministic operations. Existing repo skills remain independent. No new feature without explicit scope decision.

## Superseded proposals

No mandatory eight-platform pack, compulsory spine for generic drafts, automatic social publishing, browser login storage, automatic analytics collection, third-party tracker, mandatory visual identity, graph database, or sophisticated rendering engine in the MVP. Do not confuse the agreed full MVP with implementing every future integration.

## 0.4.6 — idea-interview development

- Stable idea IDs, raw/progress/done/archived/deleted; logical reversible deletion; lifecycle independent of approval. Files authoritative, JSON index and README rebuildable projections.
- Independent core skill, full-depth fallback if interview-loop unavailable. Explicit capture-only creates RAW. Node-by-node adaptive interview; direct/early brief offers propose-fill or leave gaps unless choice known. Proposals are not confirmations; no automatic approval.
- ICI/IMI trial rubric guides decisions, not gates. Deterministic local arithmetic; semantic ratings by agent. Managed candidates and approved snapshots retained. Relations separate from actual revision dependencies.
- See [idea store](IDEA-STORE.md), [authoring conventions](SKILL-CONVENTIONS.md) and [agent trials](IDEA-INTERVIEW-TESTS.md). Real-agent acceptance pending.
