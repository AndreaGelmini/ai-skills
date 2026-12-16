---
name: idea-interview
description: >-
  Develops content ideas into briefs. Use this skill when explicitly invoked to explore an idea or create its brief. Do not use for content drafting or publishing.
disable-model-invocation: true
---

# Idea Interview

Develop the author's idea, not just its brief. Challenge assumptions without replacing the author's intent. Use their language.

## Context

Work from supplied context in the selected workspace. Run `content-flow --version` once. **If the command is not found, treat the CLI as unavailable for the entire session. Stop searching; skip all CLI commands and use standalone mode. Recheck only on explicit user request.** Never search neighboring projects, alternate installations or the source checkout.

If present, verify compatible idea commands (0.4.6 or compatible later) with `--help`, then run `content-flow check`. Resolve `.content-flow/references/skills/cli-reference.md` and `skill-catalog.md` relative to the selected workspace. Initialize missing paths/references only with authorization; follow explicit migration and integrity rules. An incompatible CLI permits standalone fallback; never bypass managed-state errors. Use native JSON, selectors and stable IDs, not shell filters or direct managed-file edits.

Read the [brief contract](references/brief.md) for storage in either mode. Capture explicitly initiated new ideas immediately; resolve existing ideas by ID or search, asking on ambiguity. For capture-only requests, save RAW and stop. In managed mode, retrieve only relevant approved knowledge and selected ideas. If standalone, disclose the limitation once; never emulate a managed workspace.

## Interview

Invoke `interview-loop` by ID using native discovery; use the shared catalog's resolver only when the CLI is available. Resolve bundled paths relative to this skill's installed directory, not the workspace. If the interview skill is unavailable, notify once and apply the same adaptive decision-tree principles yourself.

Use the [decision map](references/interview.md) to track nodes, prerequisites, evidence and unresolved choices. Recompute the frontier after each answer; extract all supplied information before asking one highest-impact question. Reopen affected nodes when decisions change. Follow its node-state, checkpoint and completion rules in both modes. Persist material progress as it is made.

Use the [assessment rubric](references/assessment.md) and [calculator](scripts/assess.mjs) to assess completeness and maturity. Reassess affected criteria after material changes. Use criterion-level gaps to choose what to ask or explore, not scores as compulsory gates.

Challenge assumptions; ask open questions for meaning and closed choices for real decisions. Explore relevant evidence and perspectives proportionately; offer autonomous or collaborative execution for substantial exploration. Distinguish facts, hypotheses and author choices; protect private context.

## Brief

Follow the [brief contract](references/brief.md). For a direct or early brief with material gaps, ask once whether to propose missing information or leave it open, unless the author has already chosen. Follow the completion policy: use relevant permitted knowledge when available; distinguish proposals from confirmed information. Produce the requested brief without restarting the interview.

Before presenting a brief, reassess all criteria and review all nodes. Preserve open questions, uncertainty and deferred choices. Present the actual candidate (the saved version if persisted) for explicit approval. Material edits require a fresh candidate and approval. Approval is not idea completion or authorization to draft content. Use the CLI for every managed save and revision.

After the brief, surface lasting profile or strategy changes according to the approved evolution policy. Obtain separate approval for scoped updates; never approve unrelated pending changes. Offer the next appropriate skill without imposing a pipeline.
