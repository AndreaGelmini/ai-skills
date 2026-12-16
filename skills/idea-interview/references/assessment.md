# ICI and IMI — trial rubric v1

Primary purpose: help the agent decide what to ask, investigate or revisit. The scores may also help the author understand the idea. They are not publication gates, popularity scores or objective measures of a person's worth. Semantic ratings are judgments constrained by anchors; arithmetic is deterministic. Do not reward agreement, willingness to proceed or unsupported confidence.

Rate each criterion 0 (missing/unresolved/unsupported), 1 (partial), or 2 (sufficient for this communicative purpose). Give a concise reason and evidence reference (user statement, source, decision, or explicit statement of missing information). A justified inapplicable concern may be sufficient for the task; missing information is not automatically inapplicable. Safe deliberate deferral may satisfy a criterion only where the underlying decision is not necessary yet. Do not inflate ratings after the author elects to finish.

| ID | Criterion | 0 | 1 | 2 |
|---|---|---|---|---|
| C1 | Focus | Topic unclear | Topic known, boundaries/ambiguity matter | Focus and material boundaries clear |
| C2 | Purpose | No identifiable communicative goal | Tentative or partly specified goal | Purpose sufficiently clear |
| C3 | Message/question | No discernible intended message | Message/question tentative or ambiguous | Intended message or open question understood |
| C4 | Recipient | Recipient unknown where material | Broad or partly understood audience | Recipient and relevant needs sufficiently clear |
| C5 | Delivery/scope | Important delivery decision unresolved | Some relevant choices known | Relevant scope/destination resolved or safely deferred explicitly |
| M1 | Grounding | Material claims unsupported or confused | Some grounding; significant limits remain | Grounding proportionate to claim type; limitations clear |
| M2 | Coherence | Material contradictions or unclear reasoning | Reasoning partly developed | Reasoning coherent for purpose |
| M3 | Perspectives | Material alternatives ignored | Some relevant alternatives considered | Relevant objections/alternatives considered or their absence justified |
| M4 | Limits | Material uncertainty or assumptions obscured | Some limitations identified | Material uncertainty, assumptions and boundaries explicit |
| M5 | Depth/value | Little discernible substance or value | Potential value; important development missing | Sufficient substance and recipient value for purpose |

ICI = 10 × sum C1–C5; IMI = 10 × sum M1–M5. Start with a full assessment, update affected ratings after material changes (retain unaffected ratings only with valid evidence), and run a fresh full assessment before presenting any final or early/direct brief. Retain the evaluated brief/context and rubric version. Scores of 80 per index are trial reference points, not approval conditions. A material unresolved node cannot be concealed by a high total. Use criterion findings, prerequisites and impact to choose next actions. Show scores at idea-interview checkpoints and before candidate review, or when requested, not compulsorily every turn.

**Score evidence, not progress through questions.** Rate 2 only when the criterion's anchor is met for the purpose, with a specific reason and evidence. If a material decision is unknown, score 0 or 1 as appropriate, not 2. Example: format known but a material destination still unknown → C5=1; both irrelevant to the current purpose or explicitly and safely deferred → C5=2 with the reason. An intentional open question as the message may satisfy C3=2; an unanswered question about what the message is cannot. If the author says to finish now, keep unresolved ratings and gaps. If a new correction invalidates earlier evidence, ratings may decrease. Never announce 100/100 while a criterion's material sufficiency condition is unmet.

Run the bundled `scripts/assess.mjs` using Node from its actual installed skill path, passing JSON on stdin. The script validates exactly ten ratings with reasons and evidence references, calculates the two totals, and prints JSON. Example input shape: `{"rubric_version":1,"criteria":{"C1":{"rating":2,"reason":"Focus clear","evidence":"Author turn 1"}}}` (illustrative excerpt; all ten keys required). Never use a workspace-relative guess for the script. If execution is unavailable, disclose it and report a manual calculation using the same fixed rubric; do not pretend a script ran. When saving via CLI, combine the original rubric_version and criteria with the calculated ici and imi fields; omit the calculator's status field.
