---
name: content-setup
description: >-
  Configures and updates an editorial workspace. Use this skill when explicitly invoked by the user for setup or profile/strategy updates and focused review. Do not use for individual content ideas.
disable-model-invocation: true
---

# Content Setup

User invocation only. Check `content-flow --version` (0.4.3 or compatible later 0.4.x), then load the shared `content-flow guide` before workspace commands. Use direct CLI output and native selectors, not shell filters or direct managed-file reads. Run `check`; initialize only an incomplete workspace. If CLI is unavailable or incompatible, request installation of the verified version; never emulate persistence or overwrite legacy data.

Start with `setup read --select configuration,draft.id,states,missing,blocked_optional,unaddressed_optional,unconfirmed`. Resume relevant candidates; otherwise read only affected approved documents by stable ID via `knowledge read`. Do not merge unrelated pending changes. Follow the [setup contract](references/cli.md).

Load `interview-loop` by name when needed. If native discovery fails, try `content-flow skill resolve interview-loop` and read the unique match only when permitted. Otherwise notify once and continue: extract known information, ask one question at a time about unresolved relevant decisions, propose syntheses and confirm interpretations. Use the user's language. Never install dependencies automatically or bypass host restrictions.

Use field states for structural coverage and references for semantic sufficiency:

- [Editorial profile](references/editorial-profile.md): identity, objectives, audience, voice, scope, examples, inspirations and creative identity.
- [Distribution](references/distribution.md): destinations, formats, language and cadence.
- [Operations](references/operations.md): tools, memory, startup, evolution and delegation.

Build a usable baseline, not an exhaustive portrait. During initial setup cover applicable optional domains individually unless the user elects to defer or finish. Updates address only the requested scope. Absence is not refusal; avoid temporary moods, premature idea development and unnecessary personal detail.

Stage relevant interview proposals and explicit technical choices with `setup save`. Preserve provenance and IDs; avoid duplicate guidance. Offer asset import, inbox or deferral. Do not claim vision without capability.

An explicit focused review request already authorizes the review; otherwise offer it when useful. Before analyzing, read delegation preferences using `setup read --select active_technical.delegation,technical.delegation`. If enabled and supported, **invoke a generic native subagent** with [profile review](prompts/profile-review.md), balanced execution profile and minimal relevant input. Announce delegation, record the child identifier and use its findings; do not substitute a parent-only analysis. If disabled, unavailable, unsupported or failed, explain why and ask before direct review or another configuration. Relay feedback to the child, present revised prose and stage review changes only after user acceptance.

Before approval, read changed bodies with `setup read --details`, present material changes and remaining gaps. Resolve required gaps, confirm only accepted documents by ID, then `setup approve` on explicit approval of the entire candidate. Use `setup discard` only on request.
