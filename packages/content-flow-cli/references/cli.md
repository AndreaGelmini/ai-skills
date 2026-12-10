# Content Flow CLI — shared agent reference

Use the installed CLI as the interface to managed workspace state. Check its version before use; see `content-flow --help` for the installed command surface. Run from the target workspace or use `--workspace PATH`. Use `check` for preflight; `init` only for an incomplete workspace. If unavailable, incompatible or structurally invalid, report the blocker; do not emulate persistence.

**Do not pipe Content Flow output through shell filters** (tail, head, sed, grep, awk, jq, Python). Consume the JSON and exit status directly. Exit 0 = ok, 1 = incomplete, 2 = error. Never truncate receipts or hide errors. If output is too large, request a narrower read using the CLI.

- `content-flow setup read --select configuration,draft.id,states,missing,unconfirmed`: structural state without the entire profile. Dotted object paths are literal output keys; absent paths appear in `unavailable`. False, zero and null are values, not missing fields.
- `content-flow setup read --select active_technical.delegation,technical.delegation`: approved vs candidate settings. Use approved preferences for normal execution; use a candidate choice only when the user explicitly accepts it for the current task.
- `content-flow knowledge list --type inspiration` or `knowledge search --query TEXT --domain profile`: discover IDs with native filters and limits.
- `content-flow knowledge read identity scope`: retrieve only relevant approved documents by stable ID. Never use a hardcoded revision path or guess the current version. Use `--version-number N` only for intentional historical reads.
- `content-flow setup read --details`: changed candidate bodies for a relevant draft or final approval, not a way to read approved document bodies.

Writes return compact receipts; reuse generated IDs, check outstanding fields and errors. Use `--full` only when full metadata is needed. Supply JSON on stdin (a safely quoted heredoc or native equivalent), not a shell output-filter pipeline. Do not edit managed JSON, manifests, revisions or index directly. Respect the domain skill's provenance, review and approval contract. The CLI validates structure, not truth or consent.

For missing skill dependencies, try native discovery first, then `content-flow skill resolve NAME` where authorized. Never bypass host restrictions. General-purpose skills that do not use Content Flow need not load this reference.
