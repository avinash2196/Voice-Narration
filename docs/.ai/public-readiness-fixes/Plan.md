# Plan — public-readiness-fixes

## Status

Approved by Avinash Srivastava on 2026-12-25.

This approval includes, by name, the removal of the 48 tests in [Tests Removed](#tests-removed).

## Objective

Deliver the approved requirements in `docs/.ai/public-readiness-fixes/requirements.md` (approved by Avinash Srivastava on 2026-12-25): fix the problems the root `README.md` lists as known limitations, leave both test suites and lint clean, and make the documents match the code.

## Current State

Inspected at `190a9d2` on 2026-12-25. Frontend results were measured again for this Plan in a temporary copy outside the repository. Backend results come from the requirements' Diagnosis.

| Area | What the repository shows | Existing tests that cover it |
| --- | --- | --- |
| Start scripts | Both service scripts fail with `No module named 'voice_narration'`. The inference script always sets the provider to `google` (PF-1, PF-2). | None |
| Default database URL | Loading the database module with no URL set fails with `No module named 'psycopg2'` (PF-3). | None |
| Python packages | Without `pytest-asyncio`, 6 backend test files fail to load. The Google package is missing (PF-4). | None |
| Backend suite | 1 failure, `test_production_inference_module_missing`. Three files need Docker. | — |
| Frontend suite | 372 tests, 90 failures: 27 in `tts.spec.tsx`, 63 in `voice.spec.tsx`. `npm run type-check` passes. | — |
| Pages | The home page names providers, a limit, quality metrics and an approval wait that do not exist. The voice and speech pages show a rate limit, a quality panel, an approval status, a score and a voice length (PF-8, PF-9). | M2.10.3, M2.10.4, M2.10.7, M2.13.5, M3.8.1 to M3.8.4, M3.10.1 to M3.10.6, M3.12.6. The home page has none. |
| Upload form | After an upload it calls a voice evaluation service that does not exist. Before an upload it shows a duration guessed from the file size. | M2.8.1 to M2.8.8, M2.9.1 to M2.9.8, M2.14.4; M2.4.6 |
| Play in the library | Every voice, Google voices included, plays the same built-in clip (PF-11). | M2.11.1, M2.11.2 |
| Lint | Two plugins are missing (PF-7). With both installed: 68 errors (12 in `src`, 56 in `tests`) and 34 warnings. | — |
| Documents | The Chatterbox guide, `frontend/README.md` and `frontend/.env.example` name settings the code does not read. There is no `LICENSE` (PF-5, PF-6, PF-12). | — |

**Why the frontend tests fail.** In the temporary copy, two changes were tried: the mocks answered the addresses the code calls, and real timers were restored after each test. 23 of the 27 `tts.spec.tsx` failures and 16 of the 63 `voice.spec.tsx` failures then passed. That leaves 4 and 47. The 4 look for ElevenLabs or for an old provider name. The 47 are sorted test by test in [Tests Repaired](#tests-repaired) and [Tests Removed](#tests-removed).

## In Scope

- PR-1 to PR-16 of the approved requirements.
- The user's answers recorded below as PD-1 to PD-3.

## Out of Scope

As the requirements exclude them:

- Real login, private voices and consent, and the files and branch of the `auth-consent` work item (PR 11).
- Deployment and calls to paid cloud services.
- Changes to the plugin or its repository.
- Deleting the committed logs, test outputs and audio files.

## Requirements and Constraints

The approved requirements apply as written. These answers were given while planning:

| ID | Decision | Source |
| --- | --- | --- |
| PD-1 | The voice evaluation step after an upload is removed, with its 17 tests: M2.8.1 to M2.8.8, M2.9.1 to M2.9.8, M2.14.4. | `[User: Q14, 2026-12-25]` answer "14a" |
| PD-2 | The checks run as listed in [Verification Environment](#verification-environment). The Chatterbox image is not built. | `[User: Q15, 2026-12-25]` answer "15a" |
| PD-3 | The upload form no longer shows an estimated duration. Its passing test M2.4.6 is removed. | `[User: Q16, 2026-12-25]` answer "16a" |

Constraints:

- The voice service's API responses stay unchanged (PR-16).
- A test is removed only if it is named in [Tests Removed](#tests-removed). No test is skipped to get a green run.

## Non-Blocking Open Decisions

- PQ-1, what the page shows when a voice sample cannot be loaded: left to the Implementation Plan for PM-6 and PM-7.

Choices this Plan makes, for you to accept or change at review:

| ID | Choice | Reason |
| --- | --- | --- |
| PD-4 | Answer to PQ-2: code is deleted when this work leaves it unused and it only served a removed feature (rate limit, quality panel, approval panel, voice evaluation and its setting). Three components that were already unused stay: `VoiceOperations.tsx`, `VoicePlayback.tsx`, `VoiceWaveform.tsx`. | Leaves no dead code from this work, and does not widen the change. |
| PD-5 | "Approval status" in PR-10 includes page text that calls voices "approved", such as "Choose from approved voices". | Every voice is usable at once, so the word suggests a step that does not exist. |
| PD-6 | The root `README.md` is updated once, in PM-9, after every fix is verified. | Its test counts and limitations are only final then. |
| PD-7 | M3.8.5, M3.8.6 and M3.9.6 stay. | They check the speech form, not the removed rate limit display, and they pass. |

## External Contract Requirements

No CONTRACT milestone. The existing contract, `docs/.ai/chatterbox-original-app/API-Contract.md`, stays unchanged and is a constraint. Play uses its existing Voice Sample operation. The stand-in voice service in the frontend tests is built from that contract.

## Milestones

Decomposition: Split, for these reasons:

| Boundary | Reason |
| --- | --- |
| PM-1 before everything else | Ordering: both suites must be clean before a later change can be judged by them. |
| PM-2 and PM-3, startup | Independent capability, and a different verification setup (Windows scripts and Python). One pair, one plan: 3 production files. |
| PM-4 and PM-5, page content | Independent capability. Size: it touches most pages, so each milestone has its own Implementation Plan. |
| PM-6 and PM-7, Play | Independent capability, and a different verification setup (a real browser). One pair, one plan: about 2 production files. |
| PM-8, lint | Ordering and size: it runs after the last code change and touches many files. |
| PM-9, documents | Ordering: it reports the final behaviour and test counts. |

"One pair, one plan" means one Implementation Plan and one approval for the RED and GREEN pair. The two milestones still run and are recorded separately.

No FOUNDATION milestone is needed:

- **PM-2** needs pytest and the database driver. Both are already in `requirements-dev.txt`.
- **PM-4 and PM-6** need Vitest, Testing Library and MSW. All are already in `frontend/package.json`.

### PM-1 — Python packages and test repair

- **Purpose:** both test suites can be installed, run and trusted.
- **Rationale:** the packages and the repairs together give one result: clean suites to build on.
- **Type:** OTHER
- **Predecessor:** Plan approval
- **Scope:**
  - `requirements-dev.txt` gains `google-cloud-texttospeech` and `pytest-asyncio`, so CI and the images that install this file get both.
  - The failing tests in [Tests Repaired](#tests-repaired) are corrected to check behaviour the app has.
  - The tests in [Tests Removed](#tests-removed) marked PM-1 are removed.
- **Owned requirements:** PR-4, PR-13
- **Exclusions:** no production code; no new page behaviour; no test removed or skipped outside the list; lint is not fixed here.
- **Success criteria:** `requirements-dev.txt` installs in full with no conflicts. Both suites have 0 failures, and type-check passes.
- **No-behavior-change statement:** only a development package list and tests change. The running app is untouched.
- **Baseline evidence:** the Google package cannot be imported; 6 backend test files do not load without `pytest-asyncio`; 1 backend failure; 90 frontend failures out of 372.
- **Preserved tests:** every test that passes today.
- **Completion evidence:** the install output, both packages present, and both suites with 0 failures. The frontend count is 342 (372 minus 30). The GitHub check runs once the pull request exists. Its result, including both packages in its version list, is added to this evidence.

### PM-2 — Startup RED

- **Purpose:** show that the start scripts and the default database URL are broken.
- **Rationale:** startup can be checked without the frontend.
- **Type:** RED
- **Predecessor:** PM-1
- **Scope:** tests that verify:
  - each service script, run from a folder other than the repository root, starts its service and the service answers (PR-1);
  - the inference script keeps a provider already set in the terminal, and uses `google` when none is set (PR-2);
  - with no database URL set, the database module loads with the installed driver, without connecting (PR-3).
- **Owned requirements:** none. Verifies PR-1, PR-2, PR-3.
- **Exclusions:** no change to scripts or production code; no database connection; no call to Google.
- **Success criteria:** the new tests fail for the reasons in Current State, not for a setup problem. All other backend tests still pass.

### PM-3 — Startup GREEN

- **Purpose:** the services start from their own scripts, and the default database URL works.
- **Rationale:** the smallest change that makes the PM-2 tests pass.
- **Type:** GREEN
- **Predecessor:** PM-2
- **Scope:**
  - Each service script starts its service from any folder.
  - The inference script uses `google` only when no provider is set in that terminal.
  - The default database URL uses the driver in the requirements.
- **Owned requirements:** PR-1, PR-2, PR-3
- **Exclusions:** no change to `start-all.bat`, ports or service behaviour.
- **Success criteria:** the PM-2 tests and the backend suite pass.

### PM-4 — Page content RED

- **Purpose:** show that the pages display things that do not exist.
- **Rationale:** all of these are one kind of change: the pages stop claiming or showing something.
- **Type:** RED
- **Predecessor:** PM-3
- **Scope:** tests that verify:
  - the home page names only providers and limits that exist, and no quality metrics (PR-8);
  - no page shows the rate limit, the quality panel, the approval score or the voice length (PR-9);
  - no page tells users to wait for approval or shows an approval status (PR-10, PD-5);
  - after an upload, no evaluation is requested or shown, and the upload still completes (PD-1);
  - the upload form shows no estimated duration (PD-3).
  - The tests marked PM-4 in [Tests Removed](#tests-removed) are removed.
- **Owned requirements:** none. Verifies PR-8, PR-9, PR-10, PD-1, PD-3.
- **Exclusions:** no production code; Play is not covered here.
- **Success criteria:** the new tests fail because the content is still shown or the evaluation is still requested. All other frontend tests still pass.

### PM-5 — Page content GREEN

- **Purpose:** the pages show only what is real.
- **Rationale:** the smallest change that makes the PM-4 tests pass.
- **Type:** GREEN
- **Predecessor:** PM-4
- **Scope:**
  - The home page names only existing providers and limits.
  - The rate limit, quality panel, approval score, voice length, approval status and approval wording are gone from every page.
  - An upload finishes without an evaluation step.
  - The upload form shows no estimated duration.
  - Code left unused by this is deleted, as PD-4 describes.
- **Owned requirements:** PR-8, PR-9, PR-10, PD-1, PD-3
- **Exclusions:** no change to the voice service or its responses (PR-16); no change to Play; the length and position shown while playing generated audio stay, because they are real.
- **Success criteria:** the PM-4 tests, the frontend suite and type-check pass.

### PM-6 — Play RED

- **Purpose:** show that Play does not play the selected voice.
- **Rationale:** Play is new behaviour, separate from hiding page content.
- **Type:** RED
- **Predecessor:** PM-5
- **Scope:** tests that verify:
  - Play requests the selected voice's stored sample and plays it (PR-11);
  - Google voices have no Play button, and uploaded voices keep theirs (PR-11).
  - M2.11.1 and M2.11.2 are updated where they overlap with this.
- **Owned requirements:** none. Verifies PR-11.
- **Exclusions:** no production code; no pause, progress or seek controls.
- **Success criteria:** the new tests fail because the built-in clip is played and Google voices show the button. All other frontend tests still pass.

### PM-7 — Play GREEN

- **Purpose:** a visitor hears the voice they uploaded.
- **Rationale:** the smallest change that makes the PM-6 tests pass.
- **Type:** GREEN
- **Predecessor:** PM-6
- **Scope:** Play plays the voice's stored sample. Google voices have no Play button.
- **Owned requirements:** PR-11
- **Exclusions:** no change to the voice service or its contract; no pause, progress or seek controls.
- **Success criteria:** the PM-6 tests, the frontend suite and type-check pass. In a real browser, a WAV uploaded to the local voice service plays when Play is pressed.

### PM-8 — Lint

- **Purpose:** `npm run lint` runs and reports no errors.
- **Rationale:** after the last code change, so errors in deleted code are not fixed first.
- **Type:** OTHER
- **Predecessor:** PM-7
- **Scope:** the two missing lint plugins are installed as development packages, and every remaining lint error is fixed.
- **Owned requirements:** PR-7
- **Exclusions:** the 34 existing warnings may stay; no lint rule is switched off or weakened; no test assertion is weakened.
- **Success criteria:** lint reports 0 errors. The frontend suite and type-check pass.
- **No-behavior-change statement:** the errors are unused names, text escaping, one type and `const` use. Fixing them does not change what the app does.
- **Baseline evidence:** lint stops because a plugin is missing. With both plugins it reported 68 errors before this work; the count is taken again when PM-8 starts.
- **Preserved tests:** the whole frontend suite as PM-7 leaves it.
- **Completion evidence:** lint output with 0 errors, and the same number of passing frontend tests as before PM-8.

### PM-9 — Documents and license

- **Purpose:** the documents match the finished code.
- **Rationale:** last, so that test counts and limitations are final.
- **Type:** OTHER
- **Predecessor:** PM-8
- **Scope:**
  - The Chatterbox guide describes the current settings and behaviour, in step 5 and in the later sections, and uses 1,200 seconds.
  - `LICENSE` holds the MIT license with "Copyright (c) 2026 Avinash Srivastava".
  - `frontend/README.md` and `frontend/.env.example` give commands and setting names that match the code.
  - The root `README.md` is updated: Quick start, Settings, Tests, Known limitations and License.
- **Owned requirements:** PR-5, PR-6, PR-12, PR-14, PR-15
- **Exclusions:** no code or test change; no change to other documents; nothing is deployed to check the guide.
- **Success criteria:** every command and setting in the changed documents exists in the code. The README commands work on this machine, and its test counts match the results. Both suites pass.
- **No-behavior-change statement:** only documents, an example settings file and a license file change. The app does not read any of them.
- **Baseline evidence:** the wrong names and values in PF-5, PF-6 and PF-12, and the README's current limitations and counts.
- **Preserved tests:** both suites. The voice service's tests, in `tests/test_voice_sample_persistence_red.py`, pass with no change to the file (PR-16).
- **Completion evidence:** a search of the changed documents for each setting and command against the code, the README steps as run, and the final results of both suites.

## Tests Repaired

All in PM-1. 56 tests: 27 in `tts.spec.tsx` and 29 in `voice.spec.tsx`.

| Tests | What is wrong with the test |
| --- | --- |
| M3.2.1 to M3.2.7, M3.3.4 to M3.3.6, M3.7.1 to M3.7.7, M3.11.1, M3.11.3, M3.11.5, M3.12.1, M3.12.5, M3.12.7 (23) | The mocks answer addresses the app does not call. |
| M3.3.1, M3.3.2, M3.3.3, M3.11.2 (4) | They also expect ElevenLabs or an old provider name. They will use Google and Chatterbox. |
| M2.10.1, M2.10.2, M2.11.1, M2.12.1, M2.12.5, M2.13.2, M2.13.6, M2.14.1, M2.14.5, M2.14.6, M2.14.7, M2.14.8 (12) | They fail only because M2.8.2 leaves fake timers on. |
| M2.2.4, M2.6.7 (2) | M2.2.4 expects the finished callback on Stop, but the app keeps the recording and calls back after its upload. M2.6.7 looks for the progress bar in a way that fails when it is gone. |
| M2.10.5, M2.10.6, M2.10.8, M2.10.9, M2.10.10 (5) | They expect one match where each voice gives one, mock an unused address, or look for markers the page does not have. |
| M2.11.2 (1) | It looks for a player the page does not have. It will check that pressing Play starts playback. |
| M2.12.2, M2.12.3, M2.12.4, M2.12.6, M2.12.7, M2.12.8, M2.13.1, M2.13.3, M2.13.4 (9) | They look for on-page dialogs, messages or markers. The app uses the browser's own rename and delete prompts. |

## Tests Removed

48 tests: 47 frontend, 1 backend. PM-1 removes 31 that fail today. PM-4 removes 17 that pass today or pass once PM-1's repairs are in.

| Milestone | Tests | Reason | Approved by |
| --- | --- | --- | --- |
| PM-1 | M2.8.2, M2.8.4, M2.8.7, M2.9.1 to M2.9.8, M2.14.4 (12) | Failing tests of the voice evaluation step | Q14 |
| PM-1 | M2.10.3 approval status, M2.10.4 approval score, M2.10.7 voice length, M2.13.5 status change (4) | Failing tests of values the pages will hide (PR-9, PR-10) | This Plan |
| PM-1 | M2.3.2 animated waveform, M2.3.5 frozen waveform (2) | The app never drew a live waveform | This Plan |
| PM-1 | M2.11.3 pause button, M2.11.4 pause, M2.11.5 resume, M2.11.6 progress bar, M2.11.7 current and total time, M2.11.8 seek, M2.11.9 stop when the voice is deleted (7) | The library never had these controls | This Plan |
| PM-1 | M2.12.9 buttons disabled during a delete, M2.13.7 error shown when loading fails, M2.13.8 dismiss that error, M2.14.2 Retry for a failed delete, M2.14.3 Retry for a failed rename (5) | The library never had these; it only logs errors | This Plan |
| PM-1 | `test_production_inference_module_missing` (1) | It imports names the module never had | This Plan |
| PM-4 | M2.8.1, M2.8.3, M2.8.5, M2.8.6, M2.8.8 (5) | The rest of the voice evaluation tests | Q14 |
| PM-4 | M2.4.6 (1) | Estimated duration | Q16 |
| PM-4 | M3.8.1 to M3.8.4, M3.12.6 (5) | Rate limit display (PR-9) | This Plan |
| PM-4 | M3.10.1 to M3.10.6 (6) | Quality panel (PR-9) | This Plan |

## Requirement Traceability

| Requirement / Concern | Owning Milestone | Verifying Milestone |
| --- | --- | --- |
| PR-1 scripts start the services (PS-1) | PM-3 | PM-2 |
| PR-2 provider only when none is set | PM-3 | PM-2 |
| PR-3 default database URL | PM-3 | PM-2 |
| PR-4 Python packages | PM-1 | PM-1 |
| PR-5 Chatterbox guide | PM-9 | PM-9 |
| PR-6 1,200 seconds in the guide | PM-9 | PM-9 |
| PR-7 lint | PM-8 | PM-8 |
| PR-8 home page | PM-5 | PM-4 |
| PR-9 placeholder values hidden | PM-5 | PM-4 |
| PR-10 approval wording and status | PM-5 | PM-4 |
| PR-11 Play (PS-3) | PM-7 | PM-6 |
| PR-12 license | PM-9 | PM-9 |
| PR-13 failing tests repaired or removed | PM-1 | PM-1 |
| PR-14 frontend README and example settings | PM-9 | PM-9 |
| PR-15 root README (PS-2) | PM-9 | PM-9 |
| PR-16 voice service responses unchanged | none — preserved | PM-9 |
| PD-1 evaluation step removed | PM-5 | PM-4 |
| PD-3 estimated duration removed | PM-5 | PM-4 |
| Deployment: one local copy of each service | none — preserved | PM-9 |
| Scale; availability and latency; observability; data durability and retention | none — not required | none |
| Consistency and concurrency; dependency failure (no change) | none — preserved | PM-9 |
| No login, private voices or consent work | none — exclusion | Final Review |
| No deployment or paid cloud calls | none — exclusion | Final Review |
| No plugin changes | none — exclusion | Final Review |
| Committed logs, outputs and audio files not deleted | none — exclusion | Final Review |

## Verification Commands

Run from the repository root in PowerShell, with a Python 3.13 virtual environment active. Backend tests use the README's `.env` (SQLite and the mock provider).

| Check | Command | Source |
| --- | --- | --- |
| Python install | `python -m pip install -r requirements-dev.txt`, then `python -m pip check` | `README.md` Quick start; `.github/workflows/harness.yml` |
| Evaluator packages | `python -m pip install --no-deps --only-binary=:all: --require-hashes -r requirements-evaluator.txt` | `README.md` Tests |
| Backend suite | `python -m pytest --ignore tests/test_persistence.py --ignore tests/test_authentication_consent.py --ignore tests/test_voice_enrollment.py` | `README.md` Tests |
| Frontend install | `npm --prefix frontend ci` | `README.md` Quick start |
| Frontend suite | `npm --prefix frontend test -- --run` | `README.md` Tests |
| Type-check | `npm --prefix frontend run type-check` | `README.md` Tests |
| Lint (from PM-8) | `npm --prefix frontend run lint` | `frontend/package.json` |
| Start scripts | `start-voice-service.bat`, `start-inference-service.bat` | Requirements PR-1 |
| CI and test image | The "Developer prerequisites" check on the pull request | `.github/workflows/harness.yml` |

## Verification Environment

Every row was confirmed by the user in Q15.

| Milestone | Level | Target | Who deploys | Fake built from | Source |
| --- | --- | --- | --- | --- | --- |
| PM-1 | Local tests, and CI | This machine, with the full `requirements-dev.txt` install including PyTorch. The GitHub check on the pull request, which builds the test image. The Chatterbox image is not built. | Nobody | Voice service mocks: the approved API contract. Google: the existing mock provider. | User: Q15 |
| PM-2 | Local tests | This machine, SQLite and the mock provider. The driver is loaded without connecting. | Nobody | Existing mock provider | User: Q15; requirements Q8 |
| PM-3 | Local tests | Same as PM-2 | Nobody | Existing mock provider | User: Q15; requirements Q8 |
| PM-4 | Local tests | This machine | Nobody | Stand-in voice service built from the approved API contract | User: Q15 |
| PM-5 | Local tests | This machine | Nobody | Same as PM-4 | User: Q15 |
| PM-6 | Local tests | This machine | Nobody | Same as PM-4 | User: Q15 |
| PM-7 | Local tests, and a real local run | This machine. The real run uploads a WAV to the local voice service and presses Play in a real browser. | Nobody | Tests: same as PM-4. Real run: no fake. | User: Q15 |
| PM-8 | Local tests | This machine | Nobody | Same as PM-4 | User: Q15 |
| PM-9 | Local tests | This machine, SQLite and the mock provider | Nobody | Existing mock provider | User: Q15 |

Not proven, with the gap accepted in the requirements (Q8, Q10): a live PostgreSQL, Google Text-to-Speech, and Chatterbox on Cloud Run.

## Execution Status

| Milestone | Status | Evidence / Notes |
| --- | --- | --- |
| PM-1 Python packages and test repair | Completed on 2026-12-25 | See [PM-1 evidence](#pm-1-evidence). The GitHub check passed. Committed as 5600794. |
| PM-2 Startup RED | Completed on 2026-12-25 | See [PM-2 evidence](#pm-2-evidence). Valid RED: the 5 new tests fail for the approved reasons. Committed as bc15560. |
| PM-3 Startup GREEN | Completed on 2026-12-25 | See [PM-3 evidence](#pm-3-evidence). The 5 new tests pass; backend suite 105 passed, 17 skipped. Committed as bc15560. |
| PM-4 Page content RED | Completed on 2026-12-25 | See [PM-4 evidence](#pm-4-evidence). Valid RED: the 19 new test cases fail for the approved reasons; the other 325 frontend tests pass. Committed as 909ecdb. |
| PM-5 Page content GREEN | Completed on 2026-12-26 | See [PM-5 evidence](#pm-5-evidence). The 19 PM-4 cases pass; frontend suite 344 passed, 0 failed, 0 skipped; type-check passes. Committed as 909ecdb. |
| PM-6 Play RED | Completed on 2026-12-26 | See [PM-6 evidence](#pm-6-evidence). Valid RED: the 4 new or updated tests fail for the approved reasons; the other 342 frontend tests pass. Committed as 2be0593. |
| PM-7 Play GREEN | Completed on 2026-12-26 | See [PM-7 evidence](#pm-7-evidence). The 4 PM-6 tests pass; frontend suite 346 passed, 0 failed; type-check passes. In a real browser an uploaded WAV plays. Committed as 2be0593. |
| PM-8 Lint | Completed on 2026-12-26 | See [PM-8 evidence](#pm-8-evidence). Lint: 0 errors (50 before), 34 warnings; frontend suite 351 passed, 0 failed, same as before; type-check passes. Committed as 57030f3. |
| PM-9 Documents and license | Completed on 2026-12-26 | See [PM-9 evidence](#pm-9-evidence). Document check: no problems. README commands work. Backend 105 passed, 17 skipped; frontend 351 passed; lint 0 errors. Committed as b4d1340. |
| Final Review | Accepted by Avinash Srivastava on 2026-12-26 | See [Final-Review.md](Final-Review.md). Approve with findings: 1 Medium, 3 Low. |

### PM-1 evidence

Run on 2026-12-25 on this machine, on `190a9d2` plus the five approved diffs, with Python 3.13.17. `python` is `.venv/Scripts/python`. Logs are `pm1-*.log` in the user's temporary folder.

| Command | Result |
| --- | --- |
| `python -m pip install -r requirements-dev.txt` | Exit code 0, with `chatterbox-tts` and PyTorch |
| `python -m pip install --no-deps --only-binary=:all: --require-hashes -r requirements-evaluator.txt` | Exit code 0 |
| `python -m pip check` | `No broken requirements found.` |
| `python -m pip show google-cloud-texttospeech pytest-asyncio` | `2.38.0` and `1.5.0` |
| `python -c "from google.cloud import texttospeech; print('google import ok')"` | `google import ok` |
| `python -m pytest --ignore tests/test_persistence.py --ignore tests/test_authentication_consent.py --ignore tests/test_voice_enrollment.py` | `100 passed, 17 skipped, 175 warnings`; no failures or load errors |
| `npm --prefix frontend ci` | Exit code 0 |
| `npm --prefix frontend test -- --run` | `Test Files 5 passed (5)`, `Tests 342 passed (342)` |
| `npm --prefix frontend run type-check` | Exit code 0 |
| `git diff --patience -U0 -- frontend/tests tests`, filtered to removed test names | 31 lines: the 30 frontend tests and 1 backend test marked PM-1 in [Tests Removed](#tests-removed) |
| `git status --short` | Only the five files in scope and `docs/.ai/public-readiness-fixes/` |

The plan's diffs, applied to clean copies of the files at `190a9d2`, give the same content as the working tree (line endings aside).

**Baseline:** the one measured on the unmodified code at `190a9d2` and recorded in `001_Implementation_Plan_PM-1.md`: 1 backend failure and 90 of 372 frontend failures. It was not measured again.

**Deviations:**

- An earlier run was interrupted after it applied the diffs and created `.venv`. This run resumed at step 3 and ran the install again in that `.venv`. The clean `git status` of step 1 was therefore not seen in this run; the file comparison above replaces it.
- The commands ran in Git Bash instead of PowerShell, with `.venv/Scripts/python` called directly instead of activating the environment, and `grep` instead of `Select-String`.
- `npm ci` and type-check ran during the Python install, before the suites, to save time.
- `pip show` also printed logging errors, because the console could not encode a letter in a package author's name. The versions were printed correctly.

**Cleanup:** no process started by this run is still running. `.venv`, `.env` (created in step 4) and `frontend/node_modules` stay; Git ignores them.

**GitHub check:** "Developer prerequisites" passed on `3464c15` in [pull request 14](https://github.com/avinash2196/Voice-Narration/pull/14), on both of its runs: [push](https://github.com/avinash2196/Voice-Narration/actions/runs/51884175379) and [pull request](https://github.com/avinash2196/Voice-Narration/actions/runs/51884179172). It built the test image. Its version list has `google-cloud-texttospeech==2.38.0` and `pytest-asyncio==1.5.0`. It does not run the two test suites.

**Outstanding:** nothing.

### PM-2 evidence

Run on 2026-12-25 on this machine, on `3464c15` plus `tests/test_startup.py`, with Python 3.13.17. `python` is `.venv/Scripts/python`. The log is `pm2-backend.log` in the user's temporary folder.

| Command | Result |
| --- | --- |
| `grep -c '^DATABASE_URL=sqlite' .env` | `1` |
| `Test-Path env:DATABASE_URL` | `False` |
| `Get-NetTCPConnection -State Listen -LocalPort 8002,8003 -ErrorAction SilentlyContinue`, before and after the suite | No output |
| `python -m pytest --ignore tests/test_persistence.py --ignore tests/test_authentication_consent.py --ignore tests/test_voice_enrollment.py` | `5 failed, 100 passed, 17 skipped, 171 warnings in 140.15s` |
| `git status --short` | Only `tests/test_startup.py` and `docs/.ai/public-readiness-fixes/` |

The 5 failures are the 5 new tests:

| Test in `tests/test_startup.py` | Failure |
| --- | --- |
| `test_voice_service_script_starts_its_service_from_another_folder` | The script ended with `No module named 'voice_narration'` |
| `test_inference_service_script_starts_its_service_from_another_folder[provider-set]` | Same. The script also printed `INFERENCE_PROVIDER=google`, although `mock` was set. |
| `test_inference_service_script_starts_its_service_from_another_folder[provider-not-set]` | The script ended with `No module named 'voice_narration'` |
| `test_inference_script_uses_google_only_when_no_provider_is_set` | `assert 'google' == 'mock'` |
| `test_default_database_url_loads_with_the_installed_driver` | `No module named 'psycopg2'`, raised when the module creates its engine |

No new test passed, as the Implementation Plan expects. The test file is identical to the code in that plan.

**Deviations:** the commands ran in Git Bash instead of PowerShell, with `.venv/Scripts/python` called directly and `grep` instead of `Select-String`. The port and `Test-Path` checks ran in PowerShell.

**Cleanup:** no process started by this run is still running.

### PM-3 evidence

Run on 2026-12-25 on this machine, on `3464c15` plus `tests/test_startup.py` and the approved diff, with Python 3.13.17. `python` is `.venv/Scripts/python`. Logs are `pm3-*.log` in the user's temporary folder.

| Command | Result |
| --- | --- |
| `grep -n "^DATABASE_URL=sqlite" .env` | One matching line |
| `Test-Path env:DATABASE_URL` | `False` |
| `Get-NetTCPConnection -State Listen -LocalPort 8002,8003 -ErrorAction SilentlyContinue`, before and after the tests | No output |
| `git apply --check pm3.diff`, then `git apply pm3.diff` | Applied. `git diff` of the three files is identical to the diff in the Implementation Plan. |
| `python -m pytest --ignore tests/test_persistence.py --ignore tests/test_authentication_consent.py --ignore tests/test_voice_enrollment.py --ignore tests/test_startup.py` | `100 passed, 17 skipped, 171 warnings in 84.91s` |
| `python -m pytest tests/test_startup.py` | `5 passed in 32.57s` |
| `python -m pytest tests/test_startup.py`, second run without cleaning up | `5 passed in 20.48s` |
| `git status --short` | Only the three GREEN files, `tests/test_startup.py` and `docs/.ai/public-readiness-fixes/` |

Backend suite in total: 105 passed, 17 skipped, 0 failed, as expected. The 5 tests that failed in PM-2 now pass, and `tests/test_startup.py` is unchanged since then.

**Deviations:**

- To save time, the backend suite ran as two parts at the same time: `tests/test_startup.py`, and everything else. The second run of the new tests also overlapped with the other part. Every test in the planned command ran.
- The commands ran in Git Bash instead of PowerShell, with `.venv/Scripts/python` called directly and `grep` instead of `Select-String`. The port and `Test-Path` checks ran in PowerShell.

**Cleanup:** the tests stopped the services they started, and nothing listens on ports 8002 and 8003.

### PM-4 evidence

Run on 2026-12-25 on this machine, on `e40c7c6` plus the changes in `003_Implementation_Plan_PM-4.md`. Logs are `pm4-red-*.log` in the session's temporary folder.

| Command | Result |
| --- | --- |
| `git status --short`, before any change | Only `CLAUDE.md` and `docs/.ai/public-readiness-fixes/` |
| `git apply --check pm4-red.diff`, then `git apply pm4-red.diff` | Applied. `git diff` of the three modified files is identical to the diff in the Implementation Plan, and `page-content.spec.tsx` is identical to its code. |
| `npx vitest --run tests/page-content.spec.tsx` | `Tests 19 failed (19)` |
| `npx vitest --run tests/voice.spec.tsx` | `Tests 70 passed (70)` |
| `npx vitest --run tests/tts.spec.tsx` | `Tests 83 passed (83)` |
| `npx vitest --run tests/tts-provider-choice.spec.tsx` | `Tests 19 passed (19)` |
| `npx vitest --run tests/auth.spec.tsx` | `Tests 73 passed (73)` |
| `npx vitest --run tests/auth-api.spec.tsx` | `Tests 80 passed (80)` |
| `git diff --patience -U0 -- frontend/tests`, filtered to removed test names | 17 lines: the tests marked PM-4 in [Tests Removed](#tests-removed) |
| `git status --short`, after the tests | Only the five files in scope, `CLAUDE.md` and `docs/.ai/public-readiness-fixes/` |

In total: 19 failed, 325 passed, 0 skipped, as expected. No new test passed. Each failure is at the test's check that something is absent, after the page, voice, player or message it belongs to had appeared:

| Tests | Why they fail |
| --- | --- |
| PM-4.1, PM-4.2, PM-4.3 | The home page still names ElevenLabs or Azure, a character limit, and approval |
| PM-4.4 (2 cases), PM-4.5 (2 cases) | The rate limit and the quality panel are still shown |
| PM-4.6, PM-4.7, PM-4.10 (4 cases) | The text still mentions approval |
| PM-4.8, PM-4.9 | The library still shows the voice length, and 2 approval statuses |
| PM-4.11 | A duration is still shown for the chosen file |
| PM-4.12 | One request to a service that does not exist: `GET http://localhost:9000/evaluate/voice/voice-5e6f7a8b/poll` |
| PM-4.13 | The form still shows an evaluation after the upload |
| PM-4.14 | `Server error: evaluation service temporarily unavailable` |

PM-4.1, PM-4.2, PM-4.8 and PM-4.13 stop at their first failing check, so their later checks have not run yet. PM-5 must satisfy all of them.

**Deviations:**

- To save time, the six test files ran as separate `npx vitest --run` processes at the same time, from `frontend`, instead of the single `npm --prefix frontend test -- --run`. Every test in the planned command ran.
- The commands ran in Git Bash instead of PowerShell, with `grep` instead of `Select-String`.

**Cleanup:** no test process started by this run is still running.

### PM-5 evidence

Run on 2026-12-26 on this machine, on `e40c7c6` plus the uncommitted PM-4 changes and the changes in `004_Implementation_Plan_PM-5.md`. Logs are `pm5-green-*.log` in the session's temporary folder.

| Command | Result |
| --- | --- |
| `git status --short`, before any change | Only the five PM-4 files, `CLAUDE.md` and `docs/.ai/public-readiness-fixes/` |
| `git apply --check pm5.diff`, then `git apply pm5.diff`; the four files deleted | Applied. `git diff` of the 16 modified files is identical to the diff in the Implementation Plan. |
| `npx vitest --run tests/page-content.spec.tsx` | `Tests 19 passed (19)` |
| `npx vitest --run tests/voice.spec.tsx` | `Tests 70 passed (70)` |
| `npx vitest --run tests/tts.spec.tsx` | `Tests 83 passed (83)` |
| `npx vitest --run tests/tts-provider-choice.spec.tsx` | `Tests 19 passed (19)` |
| `npx vitest --run tests/auth.spec.tsx` | `Tests 73 passed (73)` |
| `npx vitest --run tests/auth-api.spec.tsx` | `Tests 80 passed (80)` |
| `npm run type-check` | Exit code 0 |
| `grep -ac "localhost:9000"` on the `voice` and `page-content` logs | `0` and `0` |
| `ls frontend/tests/*.spec.tsx` | The six files above, so they are the full suite |
| `git status --short`, after the tests | The 16 modified and 4 deleted files in scope, the five PM-4 files, `CLAUDE.md` and `docs/.ai/public-readiness-fixes/` |

In total: 344 passed, 0 failed, 0 skipped, in one run. The slowest file took 24 seconds. The 19 cases that failed in PM-4 now pass in full, including the later checks of PM-4.1, PM-4.2, PM-4.8 and PM-4.13. The test files have the same content as before this milestone.

**Deviations:** the logs went to the session's own temporary folder instead of one made with `mktemp -d`. The test and type-check commands are the planned ones.

**Cleanup:** no test process started by this run is still running.

### PM-6 evidence

Run on 2026-12-26 on this machine, on `21bcb4e` plus the RED diff in `005_Implementation_Plan_PM-6_PM-7.md`. Logs are `pm6-red-*.log` in the session's temporary folder.

| Command | Result |
| --- | --- |
| `git status --short`, before any change | Only `docs/.ai/public-readiness-fixes/` |
| `git apply --check pm6-red.diff`, then `git apply pm6-red.diff` | Applied. `git diff` of `voice.spec.tsx` is identical to the diff in the Implementation Plan. |
| `npx vitest --run tests/voice.spec.tsx -t "M2\.[1-7]:"` | `Tests 43 passed, 29 skipped (72)` |
| `npx vitest --run tests/voice.spec.tsx -t "M2\.(9\|1[0-9]):"` | `Tests 4 failed, 25 passed, 43 skipped (72)` |
| `npx vitest --run tests/page-content.spec.tsx` | `Tests 19 passed (19)` |
| `npx vitest --run tests/tts.spec.tsx` | `Tests 83 passed (83)` |
| `npx vitest --run tests/tts-provider-choice.spec.tsx` | `Tests 19 passed (19)` |
| `npx vitest --run tests/auth.spec.tsx` | `Tests 73 passed (73)` |
| `npx vitest --run tests/auth-api.spec.tsx` | `Tests 80 passed (80)` |
| `npm run type-check` | Exit code 0 |
| `ls frontend/tests/*.spec.tsx` | The six files above, so they are the full suite |
| `git status --short`, after the tests | Only `frontend/tests/voice.spec.tsx` and `docs/.ai/public-readiness-fixes/` |

In total: 4 failed, 342 passed, as expected, in 29 seconds. The skipped counts come only from the `-t` filter: each half of `voice.spec.tsx` skips the tests the other half runs. The 4 failures are the 4 new or updated tests:

| Test | Failure |
| --- | --- |
| M2.11.1 | The Google voice has a Play button. The check that every uploaded voice has one passed first. |
| M2.11.2 | The built-in `data:audio/mp3` clip was played twice, instead of the two voices' sample addresses |
| PM-6.1 | `Unable to find role="alert"` on the voice's card after its sample failed to play |
| PM-6.2 | `Unable to find role="alert"` on the second voice's card after its sample failed to play |

PM-6.1 and PM-6.2 stop at their first failing check, so their later checks have not run yet. PM-7 must satisfy all of them.

**Deviations:** none.

**Cleanup:** no test process started by this run is still running.

### PM-7 evidence

Run on 2026-12-26 on this machine, on `21bcb4e` plus the uncommitted PM-6 change and the GREEN diff in `005_Implementation_Plan_PM-6_PM-7.md`. Logs are `pm7-green-*.log` in the session's temporary folder.

| Command | Result |
| --- | --- |
| `git status --short`, before any change | Only `frontend/tests/voice.spec.tsx` and `docs/.ai/public-readiness-fixes/` |
| `git apply --check pm7-green.diff`, then `git apply pm7-green.diff` | Applied. `git diff` of `frontend/src` is identical to the diff in the Implementation Plan. |
| `npx vitest --run tests/voice.spec.tsx -t "M2\.[1-7]:"` | `Tests 43 passed, 29 skipped (72)` |
| `npx vitest --run tests/voice.spec.tsx -t "M2\.(9\|1[0-9]):"` | `Tests 29 passed, 43 skipped (72)` |
| `npx vitest --run tests/page-content.spec.tsx` | `Tests 19 passed (19)` |
| `npx vitest --run tests/tts.spec.tsx` | `Tests 83 passed (83)` |
| `npx vitest --run tests/tts-provider-choice.spec.tsx` | `Tests 19 passed (19)` |
| `npx vitest --run tests/auth.spec.tsx` | `Tests 73 passed (73)` |
| `npx vitest --run tests/auth-api.spec.tsx` | `Tests 80 passed (80)` |
| `npm run type-check` | Exit code 0 |
| `npx vitest --run tests/voice.spec.tsx -t "M2\.11:" --reporter=verbose` | `Tests 4 passed, 68 skipped (72)`: M2.11.1, M2.11.2, PM-6.1 and PM-6.2 |
| `ls frontend/tests/*.spec.tsx` | The six files above, so they are the full suite |
| `git status --short`, after the tests | Only `VoiceLibrary.tsx`, `voiceApi.ts`, `voice.spec.tsx` and `docs/.ai/public-readiness-fixes/` |

In total: 346 passed, 0 failed, as expected, in 30 seconds. The skipped counts come only from the `-t` filter. The 4 tests that failed in PM-6 now pass in full, including the later checks of PM-6.1 and PM-6.2. `voice.spec.tsx` is unchanged since PM-6.

**Real browser run**, done by the main session on 2026-12-26 in the Claude desktop app's built-in browser. Both services ran from a scratch clone with SQLite and the mock provider, and the frontend from this worktree.

| Check | Result |
| --- | --- |
| Upload of a 3-second WAV to the local voice service | `201` |
| Play buttons in the voice library | The uploaded voice has one. The five Google voices have none. |
| Play pressed with a real click | The player loaded `/voices/<id>/sample` and played it to the end: `duration` 3, `currentTime` 3, `ended` true, `error` null, not muted. Service log: `200`. |
| Play pressed after the voice was deleted on the service | "This sample could not be played." on that voice's card only. Service log: `404`. |

The browser's player reported the playback; nobody listened to the sound. Google voices still show "NaN MB" and "Invalid Date", which is out of scope here.

**Deviations:** one extra command, the `M2\.11:` run, to show the four tests by name. The planned log does not list passing tests.

**Cleanup:** no test process started by this run is still running.

### PM-8 evidence

Run on 2026-12-26 on this machine, on `22add6b` plus the diff in `006_Implementation_Plan_PM-8.md`. Logs are `pm8-*.log` in the session's temporary folder.

**Baseline** of the unmodified code. The last row ran after the install, because it needs the plugins; the others ran before any change:

| Command | Result |
| --- | --- |
| `git status --short` | Nothing outside `docs/` |
| `npm run lint` | Exit code 2: `ESLint couldn't find the plugin "eslint-plugin-react-hooks"` |
| The seven test commands below | 351 passed, 0 failed, with the same count per file as below |
| `npm run type-check` | Exit code 0 |
| ESLint with both plugins, on a temporary copy of `22add6b` | `84 problems (50 errors, 34 warnings)` |

**After the change:**

| Command | Result |
| --- | --- |
| `git apply --check pm8.diff`, then `git apply pm8.diff` | Applied. `git diff` of `frontend` is identical to the diff in the Implementation Plan. |
| `npm --prefix frontend ci` | Exit code 0. Installed `react-hooks` 5.2.0 and `react-refresh` 0.4.26. |
| `npm run lint` | Exit code 0, `34 problems (0 errors, 34 warnings)` |
| `npx vitest --run tests/voice.spec.tsx -t "M2\.[1-7]:"` | `Tests 43 passed, 29 skipped (72)` |
| `npx vitest --run tests/voice.spec.tsx -t "M2\.(9\|1[0-9]):"` | `Tests 29 passed, 43 skipped (72)` |
| `npx vitest --run tests/page-content.spec.tsx` | `Tests 24 passed (24)` |
| `npx vitest --run tests/tts.spec.tsx` | `Tests 83 passed (83)` |
| `npx vitest --run tests/tts-provider-choice.spec.tsx` | `Tests 19 passed (19)` |
| `npx vitest --run tests/auth.spec.tsx` | `Tests 73 passed (73)` |
| `npx vitest --run tests/auth-api.spec.tsx` | `Tests 80 passed (80)` |
| `npm run type-check` | Exit code 0 |
| `ls frontend/tests/*.spec.tsx` | The six files above, so they are the full suite |
| `git diff` of `frontend`, searched for changed test titles, `expect` lines, added `eslint-disable` comments and `.eslintrc.json` | No output |
| `git status --short`, after the tests | The 17 files in scope and `docs/` |

In total: 351 passed, 0 failed, the same number as before. The skipped counts come only from the `-t` filter. The 34 warnings are 28 `any` types, 3 `console` calls and 3 `only-export-components`.

**Deviations:** the baseline was measured again before the change, which the execution steps do not list. Its first ESLint count on the temporary copy failed because the copy had no installed packages; it was run again with this worktree's packages and its unchanged `.eslintrc.json`.

**Cleanup:** no process started by this run is still running. The temporary copy was deleted.

### PM-9 evidence

Run on 2026-12-26 on this machine, on `22add6b` plus the uncommitted PM-8 and LM-3 changes and the five files of `007_Implementation_Plan_PM-9.md`, with Python 3.13.17. Logs are `pm9-*.log` in the session's temporary folder.

**Baseline:** `doccheck.py`, run on a temporary clone of `22add6b`, reported problems in all four documents: the old `VOICE_CLONING_*` and `CHATTERBOX_API_BASE_URL` settings, the `"mode"` call and 600 seconds in the Chatterbox guide; `pnpm` commands and unused setting names in the two frontend files; and `psycopg2`, 372 tests, ElevenLabs and the missing license in the root README.

| Command | Result |
| --- | --- |
| `git status --short`, before any change | Only PM-8's files, `docs/guides/APPLICATION_WORKFLOW.md` and the two `docs/.ai/` folders |
| Step 2 script, then `git apply --check pm9.diff` and `git apply pm9.diff` | Applied |
| `python doccheck.py` | `checked: {'setting': 22, 'npm command': 14, 'module': 3, 'file': 9, 'call': 11, 'link': 9}`, `problems: []` |
| `git apply --check -R pm9.diff` | `diff applied in full` |
| `python -m pip install -r requirements-dev.txt` | Exit code 0 |
| `python -m pip install --no-deps --only-binary=:all: --require-hashes -r requirements-evaluator.txt` | Exit code 0 |
| `python smoke.py` | The three parts, the generation and its removal each gave `200`; audio starts with `b'RIFF'` |
| `npm --prefix frontend test -- --run` | `Test Files 6 passed (6)`, `Tests 351 passed (351)` |
| `npm --prefix frontend run type-check` | Exit code 0 |
| `npm --prefix frontend run lint` | Exit code 0, `34 problems (0 errors, 34 warnings)` |
| `python -m pytest tests/test_startup.py` | `5 passed in 16.60s` |
| `python -m pytest --ignore tests/test_persistence.py --ignore tests/test_authentication_consent.py --ignore tests/test_voice_enrollment.py --ignore tests/test_startup.py` | `100 passed, 17 skipped, 171 warnings in 42.68s` |
| `git diff --stat 190a9d2 -- tests/test_voice_sample_persistence_red.py` | No output. Its 11 tests passed. |
| `git status --short`, after the tests | The files of the first row and the five files in scope. PM-8's and LM-3's changes are the same as before. |

Backend suite in total: 105 passed, 17 skipped, 0 failed. All results match the plan.

**Deviations:**

- The backend suite ran as two processes at the same time, `tests/test_startup.py` and everything else, to save time. Every test in the planned command ran.
- The frontend checks ran before the backend suite instead of after it.
- The baseline was measured again, in the temporary clone. The new `LICENSE` was copied into it, because `doccheck.py` stops when that file is missing.

**Cleanup:** no process started by this run is still running, and nothing listens on ports 5173, 8002 and 8003. The generation made by `smoke.py` was removed and the temporary clone deleted.

## Risks

| Risk | Evidence | Mitigation |
| --- | --- | --- |
| The Google package may conflict with the versions `chatterbox-tts` needs. The full install has not been tried. | `requirements-dev.txt:13`; the Diagnosis environment left out `chatterbox-tts` | PM-1 runs the full install and `pip check` first. A conflict stops PM-1 and comes back to you. |
| The Chatterbox image also installs the new packages but is not built. | `cloudrun/chatterbox-service/Dockerfile:9`; Q15 | The same file is installed locally and in the test image. |
| CI does not run the tests, and the start scripts only run on Windows. | `.github/workflows/harness.yml` | The suites and scripts are run on this machine, as confirmed in Q15. |
| The startup tests need ports 8002 and 8003 free. | `start-voice-service.bat:11`; `voice_narration/inference/__main__.py:65` | Check the ports before PM-2 and PM-3. A busy port is not valid RED evidence. |
| With no provider set, the inference script starts with Google. | `start-inference-service.bat:11` | The check sends no speech request, so no paid call is made. |
| Playwright's own browser was not found on this machine. | Its default browser folder is missing | The PM-6 and PM-7 Implementation Plan names the browser for the real Play check. |
| PR 11 may change the same files. | `README.md`, Known limitations | Its branch is not edited. Any merge conflict is handled when one of the two is merged. |

## Final Acceptance Criteria

| Criterion | Source | Demonstrated by |
| --- | --- | --- |
| PC-1 Each service script, run from any folder, starts its service and it answers | Requirements | PM-3 |
| PC-2 The inference script keeps a provider that is set, and otherwise uses `google` | Requirements | PM-3 |
| PC-3 The database module loads with the installed driver and no URL set | Requirements | PM-3. Live PostgreSQL: not proven (accepted, Q8) |
| PC-3 Both new Python packages are present after the install | Requirements | PM-1. Google Text-to-Speech: not proven (accepted, Q8) |
| PC-4 The Chatterbox guide matches the code and uses 1,200 seconds | Requirements | PM-9. Chatterbox on Cloud Run: not proven (accepted, Q8) |
| PC-5 Lint finishes with 0 errors | Requirements | PM-8 |
| PC-6 No page shows a provider, limit, score, status, wait or voice length that is not real | Requirements | PM-5 |
| PC-7 Play plays the selected voice's sample; Google voices have no Play button | Requirements | PM-7. Voice service: a double in the tests, and real in the browser run |
| PC-8 `LICENSE` holds the MIT text, and both READMEs agree with it | Requirements | PM-9 |
| PC-9 Both suites have no failures, and every removed test is on the approved list | Requirements | PM-9 for the final results; Final Review compares the removed tests with the list |
| PC-10 Every command and setting in the frontend README and example settings exists in the code | Requirements | PM-9 |
| PC-11 The root README lists no fixed problem, and its commands and test counts match the results | Requirements | PM-9 |
| PC-12 The voice service's tests pass unchanged | Requirements | PM-9 |
| An upload finishes with no evaluation step, and the form shows no estimated duration | PD-1, PD-3 | PM-5 |
| The GitHub check on the pull request passes and lists both new packages | PD-2, PR-4 | PM-1, once the pull request exists |
