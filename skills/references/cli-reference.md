# Content Flow CLI reference

Check `content-flow --version` against the calling skill's minimum version. Run commands from the workspace or use `--workspace PATH`. Use the native CLI for managed state, not direct filesystem reads/writes. Do not pipe CLI output through tail, head, sed, grep, awk, jq or Python; narrow the request instead. Consume JSON and exit status directly (0 ok, 1 incomplete, 2 error). Never hide errors or infer consent from structural validation. Help: `content-flow --help`.

## Workspace and shared references

- `content-flow check`: read-only structural preflight. Run before initialization or workspace operations.
- `content-flow migrate`: explicitly relocate a legacy schema 2 .content store to .content-flow, retaining the original. Close other sessions first; run only with user permission. Refuses an existing destination, schema 1 and integrity conflicts.
- `content-flow init`: create missing workspace paths and missing shared references; never overwrite existing files. Use for first setup or missing resources in an existing workspace. Does not approve a profile.
- `content-flow references sync`: explicitly refresh the two distributed files in `.content-flow/references/skills/` from the installed CLI package. Use after updating the CLI. Replaces those two files if different; does not change settings, drafts, ideas, skills or unrelated files. No network access.

## Setup

- `content-flow setup read`: inspect active and candidate state. Select only needed fields, e.g. `content-flow setup read --select configuration,draft.id,states,missing,unconfirmed`. Dotted paths appear as literal keys, absent paths in `unavailable`. False, zero and null are values. `active_technical` is approved; `technical` is candidate if present. For execution preferences: `--select active_technical.delegation`. Use `--details` to review changed candidate bodies, not approved bodies.
- `content-flow setup save`: stage documents, technical choices, optional decisions, confirmations, withdrawals or archives using JSON stdin. Example: `{"technical":{"startup_status":true}}`. See the calling skill's setup contract for schema and provenance. Returns affected IDs/keys and unresolved fields; reuse IDs. Use `--full` only when full metadata is needed.
- `content-flow setup approve`: promote the entire candidate after explicit user approval; required fields and confirmation gates must pass. Never approve unrelated pending changes.
- `content-flow setup discard`: abandon candidate selection, retaining history. Only on user request.

## Knowledge

- `content-flow knowledge list`: discover approved IDs and metadata; filters `--domain`, `--type`, `--tag`, `--status`, `--limit`. Example: `content-flow knowledge list --type inspiration`.
- `content-flow knowledge search --query TEXT`: literal case-insensitive search of approved title, summary, tags and body, with the same filters. Default list/search excludes archives; limit defaults to 50, maximum 500.
- `content-flow knowledge read ID [ID ...]`: read only relevant approved documents by stable ID, e.g. `content-flow knowledge read identity scope`. Use `--version-number N` only for intentional historical reads. Never guess a revision path.
- `content-flow knowledge save`: stage one document proposal (JSON stdin, explicit provenance); `knowledge archive ID` stages archive. `knowledge approve` shares the setup candidate and approval gate.
- `content-flow knowledge reindex`: rebuild derived index; use only for explicit refresh or repair, not routine reads. Does not change approved revisions.

## Assets

- `content-flow asset folder`: create/return the inbox for user placement.
- `content-flow asset list`: inspect local inbox and imported files.
- `content-flow asset import PATH`: copy a permitted regular file, reusing byte-identical managed assets. Use returned relative path in document assets; source retained. File presence does not establish visual understanding.

## Dependencies and review

- `content-flow skill resolve NAME`: read-only lookup in known local/user skill directories. Use after native discovery fails; see `.content-flow/references/skills/skill-catalog.md`.
- `content-flow review status`: read approved review timing, no background scheduler.
- `content-flow review complete`: record explicit completed editorial review only with approved workspace and no pending candidate. Ordinary edits or skipped reviews do not reset timing.

Read commands support `--select KEY[,KEY]` (dotted object keys); use native list/search filters for documents. Writes return compact receipts by default; inspect errors, warnings and affected IDs. Send JSON via safely quoted heredoc or native stdin. Do not edit settings, manifests, revisions or index directly. Respect each domain skill's input and approval contract.
