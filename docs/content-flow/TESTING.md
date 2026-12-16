# Test Content Setup v2 locally

Use a new disposable workspace for schema 2 or a backed-up existing 0.4.x schema 2 test workspace for targeted updates; retain the old project and its session transcript. For an existing schema 2 workspace under `.content`, follow the 0.4.5 migration section below before invoking setup. Never delete or rename the legacy store manually. Commands below assume a POSIX shell and Node.js >=22.20; replace paths as appropriate.

```sh
cd ~/Projects/ai-skills
git switch content-flow-mvp
git pull --ff-only
cd packages/content-flow-cli
npm install
npm test
npm link
content-flow --version  # 0.4.5
```

If npm link fails due to an unwritable global prefix, use a user-owned prefix or a PATH wrapper for the verified local `dist/cli.js`; never install an unverified registry package. Build and install from the same checkout.

```sh
mkdir -p ~/Projects/content-flow-test-v2
cd ~/Projects/content-flow-test-v2
npx skills@latest add ~/Projects/ai-skills --skill content-setup
npx skills@latest add ~/Projects/ai-skills --skill interview-loop
opencode
```

Select OpenCode and project-local installation. Invoke `@content-setup` (or request it by name); verify both skills load. Claude Code `/content-setup` or Codex `$content-setup` are alternatives. Manual-only metadata is host-specific; verify no unsolicited activation. No manual init before the first agent test.

During the interview, use another terminal in the test project:

```sh
content-flow setup read
content-flow setup read --details
content-flow knowledge list
```

Expect one question per turn, including optional branches; summaries are proposals until confirmed. The setup should ask separately for authentic writing samples and external communication inspirations (creator/blog/profile and what appeals to the user). Both are optional. Confirm an inspiration and verify `content-flow knowledge list --type inspiration`; `knowledge list --type example` remains independent and the approved `voice` is not overwritten. Test deferral/decline and subsequent addition or archive. Unanswered is not declined. Check that the agent saves cross-domain information and resumes a partial candidate on restart. Memory thresholds depend on memory_enabled. With only `@content-setup` in an English environment, English is acceptable until the user's language is known.

When asked about graphics, try the asset inbox option or explicitly authorize import of your local character sheet and brief. Confirm asset paths are relative and no vision claim is made by a text-only model. Before approval, check the candidate and explicitly confirm; active knowledge stays unchanged until promotion.

```sh
content-flow knowledge list --domain profile
content-flow knowledge list --domain strategy
content-flow knowledge read voice
content-flow knowledge search --query tutorial
content-flow asset list
```

Inspect `.content-flow/settings.json` (technical only) and `.content-flow/knowledge/` (Markdown revisions, manifest, derived index). Update just one rubric or voice through the skill and check prior versions remain available. Try archive via skill, verify default list excludes archived entity and explicit history still works. Test missing interview-loop in a separate workspace: one notice then fallback. Verify declined vs deferred vs unknown and no automatic publishing or external transfer.

Repository validators from the source checkout:

```sh
node skills/create-skill/scripts/validate-skill-metadata.mjs skills/content-setup skills/interview-loop
node skills/create-skill/scripts/validate-skill-links.mjs skills/content-setup skills/interview-loop
```

Fresh workspaces need no migration, n8n, NotebookLM or paid calls. Do not commit personal profiles, assets or credentials to the development repository.

## 0.4.1 validation note

The new optional inspiration document type and coverage logic were checked locally in isolation. Two integration regression tests were added to `tests/setup.test.mjs` (optional field states, independent documents/provenance/discovery/archive). The full package suite could not be rerun in the current environment because the full checkout was unavailable. Run `npm test` before the new real-agent trial; prior 0.4.0 test results are not a claim about 0.4.1.

## 0.4.2 targeted real-agent acceptance

Reinstall the updated content-setup skill including its prompts directory, and rebuild/link CLI 0.4.2 from the same checkout. Back up the existing approved 0.4.1 test workspace; no reset or migration required. Do not rerun an entire interview solely to test an update.

1. In a workspace with interview-loop installed locally, run `content-flow skill resolve interview-loop`. Exercise native lookup first, resolver fallback, and separately missing dependency fallback. Verify no installation or permission bypass.
2. Run `content-flow setup read --select configuration,active_manifest,states,missing,technical.delegation`. A missing path is explicitly unavailable; false/null are values. Check compact write receipt and `--full` during an authorized update. No jq/Python needed.
3. Explicitly invoke content-setup for a focused review of identity/voice and privacy boundaries. Accept review, inspect the generic subagent's findings, correct at least one keep/remove decision, inspect the revised prose, and approve only after satisfaction. Verify the child does not write to the store (use host read-only permissions where supported), the parent persists accepted documents, and untouched revisions remain unchanged. Decline or try a host without delegation; offer direct review only with consent.
4. Configure optional balanced execution profile and evolution policy (e.g. mixed with 7 days). Verify actual child model/effort in host metadata, not self-report. Test unsupported model/effort: ask before fallback. No automatic cost escalation or provider install. OpenCode 2.4.1 user trial confirmed the host's provider/model#variant form, but actual capability must be verified for each host.
5. Check `content-flow review status`, explicitly complete a review with `content-flow review complete`, then make an ordinary profile edit. Verify the timestamp did not change with the ordinary edit. Existing approved workspaces without a timestamp are due when reminders are enabled; disabled reminders are not due. No background scheduling.
6. Import the same permitted asset twice (or identical renamed bytes). Verify the returned relative path is reused with deduplicated true; source and historical duplicates retained. Different bytes get a distinct path.
7. Export actual CLI/tool events and approved affected Markdown, excluding private data; report active time, corrections, host/model metadata and token usage if available. Compare compact output sizes without double-counting duplicate export events.

The test is acceptance of the focused update/review flow, not a model benchmark. Contextual profile-evolution prompts and stand-up UI are future consumers; review clock and settings alone do not implement those workflows.

### 0.4.2 implementation validation

- All 14 package inputs (8 TypeScript modules, package.json, tsconfig.json and 4 test files) were reconstructed from exact Git blobs and their Git hashes matched.
- TypeScript 5.8.3 compilation and 42/42 Node test cases passed on Linux as a non-root user (0 failures/skips). Available runtime was Node 22.16.0 and local Node types 25.1.0; this is below the declared Node >=22.20.0 floor and not the declared @types/node major. The declared versions still need verification on a normal checkout.
- Offline local pack/install smoke test returned version 0.4.2, with the expected engine warning for the available runtime.
- The repository metadata/link validator source executed against the exact virtual repository tree with filesystem/path simulated: two skills valid, 30 local Markdown links in 14 Markdown files all valid. Native validator CLI invocation and real skill installation/delegation are still part of the user acceptance test.
- Synthetic 24-document candidate, identical technical boolean patch: full response 13,258 bytes, compact 497 bytes (96.3% smaller). This measures JSON output, not token usage or real session costs.

No model calls, live publishing, external integration or new runtime dependency was introduced by these tests. The real host acceptance trial, not another full interview, is the next gate.

## 0.4.3 focused regression

Update CLI and reinstall content-setup, retaining the existing approved test workspace. Run `content-flow guide` from an uninitialized directory; it should print the bundled reference without creating anything. Verify local pack/install includes the reference. The generic interview-loop needs no change.

Start a fresh session using native explicit skill selection where supported. Repeat the previously failed identity-review request. The agent should read the shared guide, request narrow setup state and delegation settings, retrieve relevant approved documents by ID, and make an actual native generic subagent call with the prompt and balanced profile. No tail/head/sed/jq/Python output filters, hardcoded v1 reads, unnecessary full setup reads or parent-only initial review. Verify child ID and effective model/effort where exposed. Correct a finding and inspect the revised proposal before permitting save. If native activation fails, record that separately; a permitted resolver/manual read is not proof of native activation. If delegation is disabled or unsupported, verify the agent asks before direct review. No new profile interview required.

### 0.4.3 validation scope

The exact changed CLI entry point, guide, package.json and tsconfig were reconstructed and matched their Git blob hashes. TypeScript 5.8.3 compiled the entry point with throwing test doubles for the unchanged workspace modules. Offline local pack/install verified that the guide ships in the package, prints the exact reference without initializing a workspace, advertises itself in help, reports 0.4.3 and rejects an unexpected positional argument. This is an isolated command/packaging smoke test, not a full package build or full integration-suite run. Node 22.16.0 was available; declared Node >=22.20 remains to be tested on a normal checkout. The full suite now contains an additional guide regression (43 cases expected); direct checkout was unavailable due to network/DNS restrictions. The repository metadata and link validator sources passed for both skills against the exact virtual skill tree (8 links across 7 Markdown files), with filesystem/path simulated. Actual native agent activation and delegation are still acceptance checks, not guaranteed by prompt validation.

## 0.4.4 final focused setup acceptance

Build/link CLI, reinstall content-setup and keep the existing schema 2 test workspace. Run `content-flow references sync` from that workspace and read the two local files in skills/references. Fresh CLI init creates missing references; repeat init must not replace existing files. Sync replaces only the two distributed references and preserves approved settings, revisions, other files and installed skills. No guide command or network request is needed. The 0.4.3 section above is historical.

Repeat the identity-review request with explicit native skill activation or permitted manual fallback. Check actual native subagent arguments: for the previously tested OpenCode version and balanced profile, the model argument should be openai/gpt-6.2-sol#low if supported. If it cannot be passed, the agent must ask before spawning or doing a parent-only review. Inspect child metadata when available. Ensure the review treats internal usefulness and public disclosure separately. This targeted test is sufficient to move on to idea-interview; record nonblocking issues for future iteration instead of repeating full interviews.

### 0.4.4 implementation validation

- Nine reconstructed source/build/test/reference inputs, including the changed CLI entry point and new reference module, matched the exact Git blob hashes.
- TypeScript 5.8.3 compiled the reference/workspace modules and build copied the canonical Markdown byte-for-byte. All five new reference tests passed on Linux as a non-root user (no failures/skips), including fresh init, idempotency, explicit refresh, legacy schema rejection, conflicting paths and symlink protection.
- The changed CLI entry point was also compiled with throwing test doubles for unrelated, unchanged modules. An isolated offline pack/install smoke test verified version 0.4.4, init, references sync, missing workspace behavior, help, removal of guide, and preservation of settings, ideas and unrelated reference files. This is not a full package integration test.
- Repository skill metadata/link validator sources passed against the exact virtual skill/reference tree and relevant README/catalog (two skills, 15 local Markdown links in 11 files); filesystem/path were simulated.
- Full checkout was unavailable due to DNS/network restrictions. The full suite now has 48 cases, including the updated setup integration test; run npm test on the normal checkout. Available Node 22.16.0 and local Node types 25.1.0 differ from declared Node >=22.20 and @types/node 22. Native host execution and effective subagent model/effort are acceptance checks, not guarantees from prompt validation.

## 0.4.5 namespace migration and focused acceptance

Close all agents in the workspace; back up the legacy directory and do not run the old CLI concurrently. Update and rebuild/link CLI 0.4.5; reinstall content-setup. In the existing schema 2 workspace run `content-flow migrate` once. The command keeps .content intact, checks legacy hashes, rewrites structured asset locators and manifest paths/hashes, preserves IDs, versions, timestamps, technical choices and valid draft confirmation marks, validates the relocated history and copies shared references. A pre-existing .content-flow is refused. No schema 1 conversion. Literal paths in prose are retained and reported for review; do not delete the original backup. Old skills/references copies are left untouched. New workspaces use init normally. Never point an older CLI at the migrated workspace for updates.

Run `content-flow check`, `content-flow setup read --select configuration,active_manifest,unconfirmed,missing`, `content-flow knowledge read identity`, a known historical revision if present, `content-flow asset list`, `content-flow references sync`. Verify .content-flow/references/skills contains both references. Repeat the focused review from 0.4.4; check native model/effort arguments and feedback. Do not redo the initial interview. Move on to idea-interview after this targeted acceptance; record nonblocking refinements in backlog.

### 0.4.5 implementation validation

- Direct Git checkout was blocked by DNS. All 21 package/build/test/reference inputs (10 TypeScript modules, 6 test files, package.json, tsconfig.json, copy-references script and 2 canonical Markdown files) were reconstructed and checked against the exact Git blob hashes. Full runtime compiled without test doubles using TypeScript 5.8.3.
- Full suite passed 54/54 tests on Linux as a non-root user (0 failures/skips), including six migration cases and existing regressions. The final rerun included rejection of a partial destination when legacy data exists. The migration fixture checks history, asset bytes, valid and invalid draft confirmations, continued approval after migration, unchanged original hashes, and refusal of schema 1, missing assets, symlinks, tampered historical revisions and locks.
- Offline npm pack/install smoke test verified version 0.4.5 and byte-identical distribution of both references in the new namespace, including idempotent sync. Available Node 22.16.0 and local Node types 25.1.0 differ from declared Node >=22.20 and @types/node 22; the installed package emitted the expected engine warning. Verify on the normal user runtime.
- Repository skill metadata and link validator sources passed against the exact virtual skill/reference and related document tree (2 skills, 17 relative links across 13 Markdown files; filesystem simulated).
- Real user workspace migration and host activation/model delegation remain acceptance checks. No user data was used in the migration fixture or committed to the repository.

## 0.4.6 — idea-interview development trials

Run npm test from packages/content-flow-cli, then follow [the idea-interview trial protocol](IDEA-INTERVIEW-TESTS.md). The new idea store and file primitives compiled and passed eight CLI scenarios in an isolated local harness with reconstructed workspace/output helpers and a stub knowledge reader; Node 22.16.0 and local Node types 25.1.0 differ from declared versions. The actual checkout build, full existing regression suite, real knowledge dependency integration and real-agent acceptance have not been verified in that harness. No claim that all tests pass. Do not start real agent tests on a real profile before disposable trials. Skill-local assessment arithmetic was smoke-tested; formal repository validators still need execution.

### Integrated source validation (2026-12-15)

The exact published 0.4.6 TypeScript sources were reconstructed locally after direct checkout failed on DNS. All twelve modules compiled together without test doubles (TypeScript 5.8.3, Node 22.16.0 and @types/node 25.1.0; the latter two differ from the declared versions). The eight published idea CLI tests passed; the added ninth test exercised an actual KnowledgeStore approval, revision change, stale dependency detection and preserved historical brief. All nine passed, with no failures or skips. This isolated build used placeholder bundled Markdown references, so it does not verify the exact reference-distribution payload. The earlier 54-test regression suite and repository skill validators were not rerun here. Run the entire `npm test` suite on Node >=22.20 before the six real-agent trials. No production data was used.


### Regression test maintenance (2026-12-15)

A real checkout reported a stale hard-coded CLI version in the setup integration test (expected 0.4.5, actual 0.4.6). The public version check now compares against package.json in a separate test so a version failure cannot prevent the setup/knowledge integration scenario from executing. All seven existing test files share tests/test-utils.mjs for temporary workspace creation/cleanup; public CLI scenarios also share subprocess and JSON assertion helpers, while preserving both cwd and explicit --workspace coverage. Domain-specific fixtures and all existing behavioral assertions remain. Future releases must review the entire test suite for outdated expectations, reuse existing fixtures/helpers where appropriate, and run npm test (full build and all tests) before declaring an increment validated. Keep release-independent expectations tied to their authoritative configuration; do not make behavior assertions tautological or replace full regressions with a focused smoke test. Record exact scope and any environment blockers. The helper passed two isolated subprocess/cleanup checks with a synthetic CLI; transformed test bodies passed syntax checks. The complete repository suite could not be rerun here because direct checkout was blocked by DNS. Run npm test on the normal checkout; 64 cases are expected (63 previous cases plus the isolated version test, whose assertion was moved from the setup scenario).

### Standalone trial follow-up (2026-12-16)

Three real standalone sessions (Codex, OpenCode GPT Sol and Big Pickle) were reviewed; the author confirmed the CLI npm test suite passed in the normal checkout. The follow-up changes affect skill instructions/references and the test protocol only: terminal CLI preflight, proactive checkpoints, incremental persistence, separate origin/brief, evidence-grounded assessment, exact candidate approval and distinct lifecycle. The CLI remains 0.4.6; no runtime behavior or existing CLI test expectation changed. The active acceptance step is the integrated stage of IDEA-INTERVIEW-TESTS.md with the existing backed-up test workspaces. Do not repeat all standalone trials; verify actual model behavior independently of metadata/link validation.

Follow-up validation: native repository metadata validator passed for idea-interview, content-setup and interview-loop; link validator passed 14 local links across 14 reconstructed Markdown files; the unchanged calculator passed a targeted ICI 90/IMI 100 example. These are local structural and arithmetic checks on retrieved files, not a real-agent trial. The full CLI suite was not rerun here (no runtime inputs changed); run npm test on the normal checkout before relinking.
