# Content Flow skill catalog

This catalog lists implemented capabilities, not proof of installation. Use a skill only on explicit user invocation or a permitted delegation from a user-invoked skill. Do not auto-install or bypass host restrictions. Use the user's language.

## Invoke a skill

1. Call the requested skill by ID using native host discovery/loading (e.g. OpenCode skill tool). An explicit user request is authorization to load that skill, not to perform unrelated work.
2. If native discovery fails, run `content-flow skill resolve ID`. The resolver checks known project-local directories first (including .agents/skills, .opencode/skills, .codex/skills, .claude/skills, .pi/skills), then known user directories; it returns a unique path or an explicit not_found, unusable or ambiguous result. Do not guess paths or claim a missing result rules out every custom install location.
3. Read the returned SKILL.md and its relevant local references only when host permissions allow. Distinguish manual loading from native loading. If missing/unusable/forbidden, notify the user once and apply the caller's fallback; ask on ambiguity if needed. Never install automatically.

## Implemented skills

- **content-setup** (ID: `content-setup`): configure or update approved editorial profile, strategy and operational preferences; review existing knowledge. Use on explicit user request for setup or a focused update/review. Do not use for individual content ideas or routine context retrieval; use the CLI to read approved documents instead. If unavailable, report the blocker; do not emulate setup persistence.
- **idea-interview** (ID: `idea-interview`): capture and develop an idea into a brief, with or without CLI; uses adaptive node-by-node interviews, explicit completion choices and approval. Do not use for final content drafting or publishing. A missing optional interview skill does not reduce required depth.
- **interview-loop** (ID: `interview-loop`): general-purpose adaptive decision-tree interview. Use when user decisions need collaborative clarification; callers define domain and persistence. Do not use for direct answers or execution. If unavailable, notify once and continue with the caller's domain-appropriate interview: extract known information, track applicable nodes and prerequisites, ask one relevant unresolved question at a time, confirm interpretations. It has no Content Flow dependency.

## Generic subagents and execution profiles

The caller selects the effort class (light, balanced, deep); approved preferences select resources. Read `content-flow setup read --select active_technical.delegation` before spawning. If unset, delegation defaults to enabled with inherited session settings; an omitted class inherits. Use the candidate configuration only with explicit user acceptance for this task.

When the user requests or accepts a delegated task and delegation is enabled, use the native generic subagent tool with the actual contents of the skill-local prompt and minimal permitted evidence. Inspect the available tool schema and pass the configured model and reasoning effort as **actual invocation parameters**, not merely as prompt text or a statement of intent. For a configured class, do not launch with those parameters omitted.

- OpenCode: if the installed tool supports the model reference suffix (verified in a user trial on 2.4.1), translate model `openai/gpt-6.2-sol` plus effort `low` to the actual model argument `openai/gpt-6.2-sol#low`, with generic agent `general`. Check the current tool schema and capability; do not assume every version supports it.
- Codex: use the generic/default subagent and separate model and reasoning effort arguments when exposed. Resolve the configured identifier to a supported host model; never silently change resources.
- Other hosts: use only supported native parameters, no invented tool arguments.

If delegation is disabled, unsupported, unavailable or fails, explain the reason and ask before direct execution, inheritance or a different model. Do not silently escalate cost. Announce the selected class and requested resources, retain the child session ID, and verify effective model/effort from host metadata when exposed. Distinguish requested values from runtime-confirmed values and unavailable metadata.

Use read-only permissions where supported for analysis tasks; child must not persist/approve changes. Parent verifies findings, collects feedback, delegates corrections using the same session if possible, otherwise supplies necessary context again, and persists only accepted proposals. No generic orchestrator or named specialist agent is required.
