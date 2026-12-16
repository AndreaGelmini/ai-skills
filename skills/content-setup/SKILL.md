---
name: content-setup
description: >-
  Configures and updates an editorial workspace. Use this skill when explicitly invoked by the user for setup or profile/strategy updates and focused review. Do not use for individual content ideas.
disable-model-invocation: true
---

# Content Setup

User invocation only. Run `content-flow --version` once. If the command is not found, treat the CLI as unavailable for the entire session: stop searching and report the blocker. Recheck only on explicit user request. Never search neighboring projects or alternate installations. If incompatible, report the blocker and stop. Otherwise (0.4.5 or later compatible 0.4.x), run `content-flow check`. If workspace or shared references are missing, run `content-flow init` (create missing only). If check reports a legacy .content workspace, ask the user to run explicit migration with other sessions closed; do not initialize over it. If unavailable or invalid, report the blocker; never emulate persistence. Consult workspace `.content-flow/references/skills/cli-reference.md` for command usage; use native selectors, direct output and stable IDs, not shell filters or direct managed-file reads.

Start with `setup read --select configuration,draft.id,states,missing,blocked_optional,unaddressed_optional,unconfirmed`. Resume relevant candidates; otherwise read only affected approved documents by stable ID via `knowledge read`. Do not merge unrelated pending changes. Follow the [setup contract](references/cli.md).

For interviews, call `interview-loop` by ID following workspace `.content-flow/references/skills/skill-catalog.md`, including resolver and notice-and-continue fallback. Use the user's language.

Use field states for structural coverage and references for semantic sufficiency:

- [Editorial profile](references/editorial-profile.md): identity, objectives, audience, voice, scope, examples, inspirations and creative identity.
- [Distribution](references/distribution.md): destinations, formats, language and cadence.
- [Operations](references/operations.md): tools, memory, startup, evolution and delegation.

Build a usable baseline, not an exhaustive portrait. During initial setup cover applicable optional domains individually unless the user elects to defer or finish. Updates address only the requested scope. Absence is not refusal; avoid temporary moods, premature idea development and unnecessary personal detail.

Stage relevant interview proposals and explicit technical choices with `setup save`. Preserve provenance and IDs; avoid duplicate guidance. Offer asset import, inbox or deferral. Do not claim vision without capability.

An explicit focused review request authorizes review; otherwise offer it when useful. Delegate [profile review](prompts/profile-review.md) with the balanced execution profile following `.content-flow/references/skills/skill-catalog.md`: retrieve approved delegation settings, pass configured model/effort as actual native tool arguments or ask before fallback. Include relevant current documents and privacy boundaries, not the entire profile. Use the child's findings, relay feedback, present revised prose and stage review changes only after user acceptance.

Before approval, read changed bodies with `setup read --details`, present material changes and remaining gaps. Resolve required gaps, confirm only accepted documents by ID, then `setup approve` on explicit approval of the entire candidate. Use `setup discard` only on request.
