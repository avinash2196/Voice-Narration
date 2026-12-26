# Plan — library-and-history-fixes

## Status

Approved by Avinash Srivastava on 2026-12-26.

## Objective

Deliver the requirements in `docs/.ai/library-and-history-fixes/requirements.md` (approved by Avinash Srivastava on 2026-12-26): fix the double history entry, the Google voice cards and the delete text on the home page, and correct the application guide.

## Current State

Inspected at `8fcbd6d` on 2026-12-26. The causes are in the requirements' Diagnosis.

| Area | What the repository shows | Existing tests that cover it |
| --- | --- | --- |
| Generation history | A finished generation is added twice, both when the result is ready at once and after polling (LF-1, LF-2). | None checks the number of entries. M3.7.1 to M3.7.9 in `tts.spec.tsx` cover the list. |
| Voice cards | Format, size and upload date are always shown, also when the voice has none (LF-3, LF-4). | Uploaded voices: M2.10.5, M2.10.6, M2.10.8. Google voices: none. |
| Voice order | The list is sorted by upload date, and Google voices have none (LF-3, LF-4). | Uploaded voices: M2.10.10. Google voices: none. |
| Home page | It says any voice can be deleted (LF-6). | None for this text. PM-4.1 to PM-4.3 in `page-content.spec.tsx` cover other text on the page. |
| Guide | It describes voice approval and other things the app does not have (LF-7, LF-8). It also names components that do not exist, such as `VoiceApproval.tsx`, `QualityMetrics.tsx` and `RateLimitDisplay.tsx`. | None |

Results measured for this Plan: 346 frontend tests pass in 6 files, type-check ends with exit code 0, and the 11 voice service tests pass.

## In Scope

- LR-1 to LR-6 of the approved requirements.

## Out of Scope

- Changes to the approved `public-readiness-fixes` documents and to the `auth-consent` work item (PR 11).
- Deployment and calls to paid cloud services.

## Requirements and Constraints

- The approved requirements are the source for LR-1 to LR-6 and LC-1 to LC-6. They are not repeated here.
- The voice service's responses stay unchanged (LR-6).
- Tests are not removed or skipped to get a green run (requirements, Business Context).
- M2.10.5, M2.10.6, M2.10.8 and M2.10.10 keep passing unchanged. They show that uploaded voices look the same as today (LR-2) and stay newest first (LR-3).

## Non-Blocking Open Decisions

- LQ-1, the exact wording of the home page text: decided in the Implementation Plan of LM-1 and LM-2.

## External Contract Requirements

None. No contract changes, so there is no CONTRACT milestone. The approved contract `docs/.ai/chatterbox-original-app/API-Contract.md` describes both services and is a constraint.

## Milestones

Decomposition: one pair, one plan — for the three page fixes, LM-1 and LM-2. They are small, touch about 3 production files and change no contract.

Split: different verification setup, size and ordering — the guide is its own milestone, LM-3. It changes no behavior, is checked by comparing it with the repository, is a rewrite of a 425-line document, and must describe the fixed pages.

| Order | Milestone | Type | Predecessor | Implementation Plan |
| --- | --- | --- | --- | --- |
| 1 | LM-1 Page fixes RED | RED | Plan approval | Shared with LM-2 |
| 2 | LM-2 Page fixes GREEN | GREEN | LM-1 | Shared with LM-1 |
| 3 | LM-3 Application guide | OTHER | LM-2 | Its own |

No FOUNDATION milestone is needed. The existing tests already render the real pages with stand-in services, including a Google voice without format, size or date.

### LM-1 — Page fixes RED

- **Purpose:** tests that show the three page defects.
- **Rationale:** the defects are proved before any fix.
- **Type:** RED
- **Predecessor:** Plan approval
- **Scope:** tests that check:
  - After one generation, the history shows exactly one entry for it, without loading the list again. One test covers a result that is ready at once, another a result that arrives after polling (LR-1).
  - A Google voice's card has no format, size or upload line, and no card shows an empty format, "NaN" or "Invalid Date". An uploaded voice in the same list still shows all three (LR-2).
  - Google voices come first, then uploaded voices with the newest first, also when the service returns them mixed (LR-3).
  - The home page says that recorded and uploaded voices can be deleted and that Google voices cannot. It does not say that any voice can be deleted (LR-4).
- **Owned requirements:** none. It verifies LR-1 to LR-4.
- **Exclusions:** no production change; no change to M2.10.5, M2.10.6, M2.10.8 or M2.10.10.
- **Success criteria:** at least one new test for each of LR-2, LR-3 and LR-4, and both history tests for LR-1, fail because of the defects in the Diagnosis. All 346 existing tests pass, and type-check passes.

### LM-2 — Page fixes GREEN

- **Purpose:** the three page defects are fixed.
- **Rationale:** one small change that makes the LM-1 tests pass.
- **Type:** GREEN
- **Predecessor:** LM-1
- **Scope:**
  - A finished generation is added to the history once, both when it is ready at once and after polling (LR-1).
  - A card shows format, size and upload date only when the voice has that value. Uploaded voices look the same as today (LR-2).
  - The library lists Google voices first, then uploaded voices with the newest first, whatever order the service uses (LR-3).
  - The home page text says which voices can be deleted and which cannot (LR-4).
- **Owned requirements:** LR-1, LR-2, LR-3, LR-4
- **Exclusions:** no change to the voice service or its responses; no change to the LM-1 tests; no guide change.
- **Success criteria:**
  - The LM-1 tests, the whole frontend suite and type-check pass.
  - The voice service's tests pass with no change to their file or to the service.
  - In a real local run, one generation gives one history entry. The library, filled by the real voice service, shows the five Google voices first with none of the three lines, then two uploaded voices, newest first, with all three. The home page shows the new text, and only the uploaded voices have a Delete button.

### LM-3 — Application guide

- **Purpose:** the guide matches the app.
- **Rationale:** last, so that it describes the fixed pages.
- **Type:** OTHER
- **Predecessor:** LM-2
- **Scope:** `docs/guides/APPLICATION_WORKFLOW.md` is corrected as a whole. It does not mention approval. Every provider, limit, tab, component, service, command and file it names exists in the repository, and what it says about them matches the code (LR-5).
- **Owned requirements:** LR-5
- **Exclusions:** no code or test change; no change to other documents.
- **Success criteria:** a search finds no mention of approval, every named item is found in the repository, and all verification commands pass.
- **No-behavior-change statement:** only a document changes, and the app does not read it.
- **Baseline evidence:** the wrong statements in LF-7 and LF-8, and the missing components in Current State, recorded again before the change.
- **Preserved tests:** the whole frontend suite and the voice service's tests.
- **Completion evidence:** the search result for approval, a table of every named item with the place in the repository that confirms it, and a file list showing that only the guide and this work item's folder changed.

## Requirement Traceability

| Requirement / Concern | Owning Milestone | Verifying Milestone |
| --- | --- | --- |
| LR-1 one history entry | LM-2 | LM-1 |
| LR-2 only existing values on cards | LM-2 | LM-1 |
| LR-3 order of voices | LM-2 | LM-1 |
| LR-4 home page delete text | LM-2 | LM-1 |
| LR-5 guide | LM-3 | LM-3 |
| LR-6 voice service responses unchanged | none — preserved | LM-2 |
| Tests are not removed or skipped | none — exclusion | Final Review |
| Deployment: one local copy of each service | none — preserved | LM-2 |
| Consistency and concurrency: no change | none — preserved | LM-2 |
| Scale; availability and latency; dependency failure; observability; data durability and retention | none — not required | none |
| No change to `public-readiness-fixes` documents or `auth-consent` | none — exclusion | Final Review |
| No deployment and no paid cloud call | none — exclusion | Final Review |

## Verification Commands

Run from the repository root, with the Python virtual environment active.

| Check | Command | Milestones | Source |
| --- | --- | --- | --- |
| Frontend suite | `npm --prefix frontend test -- --run` | All | `README.md` Tests |
| Type-check | `npm --prefix frontend run type-check` | All | `README.md` Tests |
| Voice service tests | `python -m pytest tests/test_voice_sample_persistence_red.py` | LM-2, LM-3 | `pytest.ini`; the file tests the running voice service |
| Local run | `python -m voice_narration.simple_voices`, `python -m voice_narration.inference` and `npm --prefix frontend run dev`, with SQLite and the mock provider | LM-2 | `README.md` Quick start |

The frontend files may be run at the same time to save time, as long as all of them run.

## Verification Environment

| Milestone | Level | Target | Who deploys | Fake built from | Source |
| --- | --- | --- | --- | --- | --- |
| LM-1 | Local tests | This machine | Nobody | Stand-in services in the existing page tests, built from the approved API contract. For polling, see Risks. | Requirements Q4 |
| LM-2 | Local tests, and a real local run in a browser | This machine, with the real voice service, SQLite and the mock provider | Nobody | Tests: same as LM-1. Local run: only the existing mock provider. | Requirements Q4 |
| LM-3 | Local tests, and a comparison of the guide with the repository | This machine | Nobody | Same as LM-1 | Requirements Q4 |

Not proven, with the gap accepted in the requirements (Q4): Google Text-to-Speech, Chatterbox on Cloud Run, and PostgreSQL.

## Execution Status

| Milestone | Status | Evidence / Notes |
| --- | --- | --- |
| LM-1 Page fixes RED | Completed 2026-12-26 | 5 new tests fail as intended, 346 existing tests pass, type-check exit code 0. See "LM-1 evidence" below. Committed as f814bcf. |
| LM-2 Page fixes GREEN | Completed 2026-12-26 | 351 frontend tests pass, type-check exit code 0, 11 voice service tests pass, and the real browser run passed. See "LM-2 evidence" below. Committed as f814bcf. |
| LM-3 Application guide | Completed 2026-12-26 | The guide is replaced and all 62 statements checked against the code are confirmed. 351 frontend tests pass, type-check exit code 0, 11 voice service tests pass. See "LM-3 evidence" below. Committed as e0589bd. |
| Final Review | Accepted by Avinash Srivastava on 2026-12-26 | See [Final-Review.md](Final-Review.md). Approve with findings: 1 Medium, 1 Low. |

### LM-1 evidence (RED, 2026-12-26, at `8fcbd6d`)

The RED diff was applied exactly as written in `001_Implementation_Plan_LM-1_LM-2.md` (`git diff` is identical to it). Then the plan's fast check ran with `RUN=lm1-red`, all parts at the same time:

```text
page-content exit 1          Tests  5 failed | 19 passed (24)
voice-a exit 0               Tests  43 passed | 29 skipped (72)
voice-b exit 0               Tests  29 passed | 43 skipped (72)
tts exit 0                   Tests  83 passed (83)
tts-provider-choice exit 0   Tests  19 passed (19)
auth exit 0                  Tests  73 passed (73)
auth-api exit 0              Tests  80 passed (80)
type-check exit 0
```

Total: 5 failed, 346 passed. The skipped tests are only the `-t` split of `voice.spec.tsx`; both parts together run all 72.

| Failing test | Observed failure | Missing behavior |
| --- | --- | --- |
| LM-1.1 | `to have a length of 1 but got 2` (history entries) | LR-1, ready at once |
| LM-1.2 | The one status check passed, then `to have a length of 1 but got 2` | LR-1, after polling |
| LM-1.3 | The uploaded voice's three lines passed, then the Google voice's lines were `"Format: "`, `"Size: NaN MB"`, `"Uploaded: Invalid Date"` instead of none | LR-2 |
| LM-1.4 | `Middle` is listed first instead of the Google voices | LR-3 |
| LM-1.5 | Received `Yes! Go to Voice Management → Click delete on any voice` | LR-4 |

- New tests that pass at RED: none, as planned.
- Changed files: only `frontend/tests/page-content.spec.tsx`, apart from this folder.
- Deviations: none. The plan has no contingencies. All started processes have ended.

### LM-2 evidence (GREEN, 2026-12-26, uncommitted on `8fcbd6d`)

The GREEN diff was applied exactly as written in `001_Implementation_Plan_LM-1_LM-2.md` (`git diff -- frontend/src` is identical to it). Then the plan's fast check ran with `RUN=lm2-green`, all parts at the same time:

```text
page-content exit 0          Tests  24 passed (24)
voice-a exit 0               Tests  43 passed | 29 skipped (72)
voice-b exit 0               Tests  29 passed | 43 skipped (72)
tts exit 0                   Tests  83 passed (83)
tts-provider-choice exit 0   Tests  19 passed (19)
auth exit 0                  Tests  73 passed (73)
auth-api exit 0              Tests  80 passed (80)
type-check exit 0
```

Total: 351 passed, 0 failed. The skipped tests are only the `-t` split of `voice.spec.tsx`; both parts together run all 72.

Then the voice service tests, `.venv/Scripts/python -m pytest -q tests/test_voice_sample_persistence_red.py`:

```text
exit 0
11 passed, 2 warnings in 9.91s
```

`git diff --stat 8fcbd6d -- voice_narration tests` printed nothing.

| GREEN criterion | Result |
| --- | --- |
| 1. LM-1.1 to LM-1.5 pass, test file unchanged since RED | Met. The file's checksum is the same before and after GREEN, and its diff is identical to the plan's RED diff. |
| 2. Whole frontend suite and type-check pass | Met |
| 3. Voice service tests pass, service and test file unchanged | Met |
| 4 to 6. Real browser run | Met. See below. |
| 7. Only the four GREEN files changed beyond RED | Met: `App.tsx`, `VoiceLibrary.tsx`, `TTSContext.tsx`, `voice.ts` |

- Deviations: none. The plan has no contingencies.
- All started processes have ended.

Real browser run, by the main session on 2026-12-26, in the built-in browser, with the steps of the Implementation Plan. The services ran from a scratch clone, with SQLite and the mock provider ("Using mock provider").

| Page | Observed |
| --- | --- |
| Home page | "You can delete voices you recorded or uploaded: Voice Management → Voice Library → Delete. Google voices cannot be deleted." |
| Voice library | Five Google voices first, with none of the three lines and only an Edit button. Then "Second upload" and "First upload", each with "Format: WAV", "Size: 0.1 MB" and "Uploaded: 12/26/2026", and a Delete button. |
| Text to speech | One generation, one entry in Generation History, without loading the page again. The service also holds one generation. |

The browser console showed no error on the speech page. The servers are stopped and the clone is deleted.

### LM-3 evidence (OTHER, 2026-12-26, uncommitted on `22add6b`)

Baseline, recorded before the change. The old guide had 425 lines:

| Wrong content | Lines found |
| --- | --- |
| Voice approval | 21 |
| ElevenLabs or Azure | 4 |
| Rate limits or quota | 12, including the one naming `RateLimitDisplay.tsx` |
| 5,000-character limit | 4 |
| Evaluation and Jobs services | 2 |
| "Production" | 2 |
| `VoiceApproval.tsx`, `QualityMetrics.tsx`, `RateLimitDisplay.tsx` | 1 each; none of these files is in the repository |

The guide was then replaced with the text in `002_Implementation_Plan_LM-3.md`, copied from the plan by script. It now has 54 lines. The plan's guide check printed:

```text
same as plan: True
banned words: []
missing links: []
rows checked: 62 wrong: []
```

- The 62 rows are the plan's table "Where Each Statement Comes From". Each names the file and line that confirms a statement in the guide.
- `git grep -n "MAX_TEXT_LENGTH" -- frontend/src` printed only the definition, `frontend/src/utils/constants.ts:10`.
- `git grep -n "9000" -- voice_narration '*.bat' '*.yaml'` printed nothing.

The fast check of `001_Implementation_Plan_LM-1_LM-2.md` with `RUN=lm3`, all parts at the same time:

```text
page-content exit 0          Tests  24 passed (24)
voice-a exit 0               Tests  43 passed | 29 skipped (72)
voice-b exit 0               Tests  29 passed | 43 skipped (72)
tts exit 0                   Tests  83 passed (83)
tts-provider-choice exit 0   Tests  19 passed (19)
auth exit 0                  Tests  73 passed (73)
auth-api exit 0              Tests  80 passed (80)
type-check exit 0
```

Total: 351 passed, 0 failed. The skipped tests are only the `-t` split of `voice.spec.tsx`; both parts together run all 72.

The voice service tests, `.venv/Scripts/python -m pytest -q tests/test_voice_sample_persistence_red.py`:

```text
exit 0
11 passed, 2 warnings in 24.32s
```

`git status --short`, before this evidence was recorded:

```text
 M docs/guides/APPLICATION_WORKFLOW.md
?? docs/.ai/library-and-history-fixes/002_Implementation_Plan_LM-3.md
?? docs/.ai/public-readiness-fixes/006_Implementation_Plan_PM-8.md
```

| Criterion | Result |
| --- | --- |
| 1. The guide is exactly the plan's text, with none of the searched words | Met |
| 2. Every table row is confirmed, and the guide's link opens an existing file | Met |
| 3. Frontend suite, type-check and voice service tests pass | Met |
| 4. Only the guide changed, apart from this folder | Met by LM-3. The PM-8 plan was there before and was not touched. |

Deviations:

- Execution step 1 expects nothing outside this folder. The approved PM-8 plan of `public-readiness-fixes` was also uncommitted; the instructions for this run name it as expected.
- The three checks ran at the same time instead of one after another, as asked for this run. Their commands are unchanged.

The plan has no contingencies. All started processes have ended.

## Risks

| Risk | Handling |
| --- | --- |
| The local inference service always answers with a finished result, so polling cannot be seen in the local run. | LM-1 tests it with a stand-in first answer that is not finished, as the page code expects (`frontend/src/services/ttsApi.ts`). The approved contract defines no such answer. |
| After polling, the new entry has no text, because the page fills it with an empty text (`frontend/src/services/ttsApi.ts`). | Not changed here: the requirements ask only for one entry. It does not happen with the current service. |
| Test counts in the guide would soon be out of date, because later work can change them. | LR-5 does not ask for counts. The Implementation Plan of LM-3 decides whether the guide gives any. |

## Final Acceptance Criteria

| Criterion | Source | Demonstrated by |
| --- | --- | --- |
| LC-1 One history entry, both when ready at once and after polling | Requirements | LM-2: tests for both cases, and the local run for "ready at once". Speech: double (mock provider); real Google and Chatterbox not proven (accepted, Q4) |
| LC-2 No empty or invalid value on any card; Google cards have none of the three lines; uploaded voices show all three | Requirements | LM-2: tests, and the local run with the real voice service's list |
| LC-3 Google voices first, then uploads with the newest first, in whatever order the service returns them | Requirements | LM-2: tests with a mixed order, and the local run |
| LC-4 The home page says which voices can be deleted | Requirements | LM-2: tests and the local run |
| LC-5 The guide does not mention approval, and everything it names exists | Requirements | LM-3 |
| LC-6 The voice service's tests pass unchanged | Requirements | LM-2, and again LM-3 |
| The whole frontend suite and type-check pass, with no test removed or skipped | Plan; requirements, Business Context | LM-3 for the final results; Final Review compares the tests with `8fcbd6d` |
