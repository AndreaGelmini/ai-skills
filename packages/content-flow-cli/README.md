# Content Flow CLI — development 0.4.6

Node.js >=22.20. TypeScript, no runtime dependencies. Private package; no registry release. Schema 2 replaces the monolithic schema 1 settings. Use a new workspace for schema 1; old settings are rejected, never migrated or overwritten. Existing 0.4.x schema 2 workspaces remain compatible.

```sh
npm install
npm test
npm link
content-flow --version
content-flow init --workspace /path/to/existing/project
```

`check` is a read-only structural preflight; `init` creates missing managed paths, never overwrites. Exit codes: 0 OK, 1 incomplete workspace, 2 error. Commands default to current directory. Settings contain technical choices and approved manifest pointer; editorial prose lives in independent Markdown revisions. `setup read` distinguishes active settings, candidate, missing fields, optional states and unconfirmed documents. See the [skill CLI contract](../../skills/content-setup/references/cli.md) for exact JSON patch examples.

`setup save` receives JSON on stdin; `setup approve` promotes candidate only after caller obtains explicit user approval and required coverage/provenance checks pass. `setup discard` abandons candidate without changing approved data. Manual draft edits invalidate confirmation. `knowledge save` takes a single document proposal on stdin; `knowledge archive ID` stages a proposed archive; `knowledge approve` shares the setup approval gate. Use `setup save` with confirm IDs after user acceptance. Use stable IDs for updates, not titles. The CLI validates declared provenance, not actual consent.

```sh
content-flow knowledge list --domain strategy
content-flow knowledge search --query tutorial --type rubric
content-flow knowledge list --type inspiration
content-flow knowledge read voice
content-flow knowledge read voice --version-number 1
content-flow knowledge reindex
content-flow asset folder
content-flow asset list
content-flow asset import /path/to/avatar.png
```

List/search use case-insensitive literal matching and return metadata only, bounded by `--limit` (default 50, max 500); archived documents excluded unless explicitly filtered. Read returns selected bodies or historical versions. Index is regenerated after approval or by reindex; list/search independently validate selected revisions and do not trust a stale index. Imported assets reuse byte-identical managed files (size + SHA-256); new bytes receive a unique local copy. Existing duplicate files and source files are retained; only relative managed paths are accepted in document metadata. The CLI checks presence, not visual meaning or asset-byte integrity after manual edits. No memory learning engine, external integrations, publishing, background jobs or registry package in this increment.

Storage limits: JSON object frontmatter (YAML 1.2 subset), one writer with a filesystem lock, no automatic stale-lock removal, no arbitrary YAML, no purge or migration. Do not edit approved files, manifests or settings directly; manual draft body edits can be reviewed/confirmed. Orphaned files can remain after an interrupted write; only committed manifest ancestry is approved history. Use a local filesystem supporting hard links and atomic rename. See [Knowledge Store](../../docs/content-flow/KNOWLEDGE-STORE.md).

## 0.4.2: lean tool results and optional preferences

```sh
content-flow setup read --select states,missing,technical.delegation
content-flow skill resolve interview-loop
content-flow review status
content-flow review complete # only after explicit completed editorial review
```

Setup/knowledge mutations return compact receipts (affected IDs/keys, unresolved fields and errors) by default; `--full` restores metadata. `--details` remains available for review. Read projections preserve status/errors and distinguish unknown paths from empty values. Optional execution profiles, evolution mode and review reminders use the same candidate approval mechanism; old approved preferences are not automatically changed. No model calls are performed by the CLI. Skill resolution is limited to known project/user directories, checks aliases and conflicts, and cannot grant host permission. Review timing uses UTC elapsed days and is independent of profile updates. See the [CLI contract](../../skills/content-setup/references/cli.md) and [operations reference](../../skills/content-setup/references/operations.md).

## 0.4.4: shared workspace references

Canonical [CLI reference](../../skills/references/cli-reference.md) and [skill catalog](../../skills/references/skill-catalog.md) are copied into dist/references by the build and included in the package. CLI init creates missing copies in workspace .content-flow/references/skills. It never replaces existing files; explicit `content-flow references sync` refreshes just the two distributed files (including local edits) without changing profile, settings, ideas or installed skills. Core check remains read-only and does not require the references. No runtime network access. The former guide command is superseded by the local files; update CLI and Content Flow skills together. Generic interview-loop stays independent.

## 0.4.5 namespace relocation

New workspace state is stored in .content-flow. For an existing schema 2 .content workspace, close other sessions and run `content-flow migrate` once. It copies into a temporary workspace, verifies old revision hashes, relocates structured paths and confirmation fingerprints, validates approved history, then publishes .content-flow while leaving .content unchanged as a backup. Refuses an existing destination and invalid schema 1. Literal old paths in prose are not rewritten; warnings identify their presence. References now live in .content-flow/references/skills. Do not use the old CLI to update the legacy backup. See [testing](../../docs/content-flow/TESTING.md).

## 0.4.6 — idea store

Create a fresh workspace with `content-flow init`. Capture a RAW idea with `printf '%s\n' '{"origin":"A new idea","title":"A new idea"}' | content-flow idea create`. Use `idea list`, `idea search --query TEXT`, `idea read ID`, `idea save ID`, `idea approve ID`, `idea restore ID`, lifecycle commands and `idea reindex`. Writes require the current token except create and reindex. See the [CLI contract](../../skills/references/cli-reference.md#ideas-046) and [idea store](../../docs/content-flow/IDEA-STORE.md). No runtime dependencies added. Run `npm test` before agent trials.
