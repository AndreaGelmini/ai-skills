---
name: idea-interview
description: >-
  Develops content ideas into briefs. Use this skill when explicitly invoked to explore an idea or create its brief. Do not use for content drafting or publishing.
disable-model-invocation: true
---

# Idea Interview

Develop the author's idea, not just its brief. Challenge assumptions without replacing the author's intent. Use their language.

## Context

Work independently from supplied context. Check `content-flow --version` (0.4.6 or compatible later) and `--help` for compatible idea commands, then `content-flow check`. Run from the selected workspace or use `--workspace PATH`. Resolve `.content-flow/references/skills/cli-reference.md` and `.content-flow/references/skills/skill-catalog.md` relative to that workspace. Initialize missing paths/references only with authorization via `content-flow init`; follow explicit migration and integrity rules. Never bypass managed-state errors. Use native JSON output, selectors and stable IDs, not shell filters or direct managed-file edits.

In managed mode, capture explicitly initiated new ideas immediately; resolve existing ideas by ID or search, asking on ambiguity. For capture-only requests, save RAW ideas without interviewing. Save progress and retrieve only relevant approved knowledge and selected ideas. Without a compatible CLI, disclose the limitation and use supplied context or agreed ordinary files; do not emulate a managed workspace.

## Interview

Invoke `interview-loop` by ID using native discovery; follow the shared catalog's resolver when available. Resolve bundled paths relative to this skill's installed directory, not the workspace. If the interview skill is unavailable, apply the same adaptive decision-tree principles yourself.

Use the [decision map](references/interview.md) to track nodes, prerequisites, evidence and unresolved choices. Recompute the frontier after each answer; extract all supplied information before asking one highest-impact question. Reopen affected nodes when decisions change. Normal completion requires every applicable node to be resolved, not merely asked about.

Use the [assessment rubric](references/assessment.md) and [calculator](scripts/assess.mjs) to assess completeness and maturity. Reassess affected criteria after material changes. Use criterion-level gaps to choose what to ask or explore, not scores as compulsory gates.

Explore relevant evidence, alternative and interdisciplinary perspectives. For substantial exploration, offer autonomous or collaborative execution. Distinguish facts, hypotheses and author choices; protect private context.

## Brief

Follow the [brief contract](references/brief.md). For a direct or early brief with material gaps, ask once whether to propose missing information or leave it open, unless the author has already chosen. Follow the completion policy: use relevant permitted knowledge when available; distinguish proposals from confirmed information. Produce the requested brief without restarting the interview.

Before presenting a brief, reassess all criteria and review all nodes. Preserve open questions, uncertainty and deferred choices. Present the actual candidate for explicit approval; an instruction to generate it is not approval. Save and version managed artifacts through the CLI.

After the brief, surface lasting profile or strategy changes according to the approved evolution policy. Obtain separate approval for scoped updates; never approve unrelated pending changes. Offer the next appropriate skill without imposing a pipeline.
