---
name: content-setup
description: >-
  Configures and updates an editorial workspace. Use this skill when explicitly invoked by the user for setup or profile/strategy updates. Do not use for individual content ideas.
disable-model-invocation: true
---

# Content Setup

User invocation only. Check availability and version of `content-flow` (0.4.2 or compatible later 0.4.x), then run `content-flow init` and `content-flow setup read` in the project. If unavailable, request installation of the verified CLI; do not emulate persistence. Resolve structural errors first; never overwrite a legacy workspace.

Resume the candidate, otherwise use approved metadata; for updates read only affected documents. Do not merge unrelated pending changes or approve them without consent. Follow the [CLI contract](references/cli.md).

Load `interview-loop` by name. If native discovery fails, try `content-flow skill resolve interview-loop` and read the resolved file only when permitted. If unavailable or unusable, notify once and continue: extract known information, ask one question at a time about unresolved relevant decisions, propose syntheses and confirm material interpretations. Use the user's language. Never install dependencies automatically or bypass host restrictions.

Use CLI field states for structural coverage and references for semantic sufficiency:

- [Editorial profile](references/editorial-profile.md): identity, objectives, audience, voice, scope, examples, inspirations and creative identity.
- [Distribution](references/distribution.md): destinations, formats, language and cadence.
- [Operations](references/operations.md): tools, memory, startup, evolution and delegation preferences.

Build a usable baseline, not an exhaustive portrait. During initial setup cover applicable optional domains individually unless the user elects to defer or finish. During updates address the requested scope only. Absence is not refusal; avoid temporary moods, premature idea development and unnecessary personal detail.

After each answer, stage relevant Markdown proposals and confirmed technical choices with `setup save`. Preserve provenance and stable IDs; avoid duplicate guidance. Offer asset import, inbox or deferral. Do not claim visual inspection without vision.

Offer an explicit focused review when candidate prose is long, redundant, privacy-sensitive or its interpretation is disputed. Use [profile review](prompts/profile-review.md) and the configured balanced execution profile via a generic subagent when available and accepted; otherwise review directly with permission. Present findings, relay corrections and present revised prose. Do not persist the review's changes until accepted.

Before approval, read changed bodies with `setup read --details`. Present material interpretations, changes, and remaining gaps including `unaddressed_optional`. Resolve required gaps, confirm only accepted documents by ID, then `setup approve` on explicit approval of the entire candidate. Use `setup discard` only on request.
