# Requirements — public-readiness-fixes

## Goal

Fix the problems that the root `README.md` lists as known limitations, so that the repository works as its README says before anyone is asked to look at it. `[User: brief]`

## Status

Approved by Avinash Srivastava on 2026-12-25.

## Business Context

- **Problem and why now:** Voice-Narration is the public example linked from an upcoming article about the PES plugin, so visitors will judge the plugin by this repository. `[User: brief]`
- **Actors:** visitors who read the repository and try the app on their own machine. The app has no real login, so there are no roles. `[User: brief]` `[Repo: README.md:7]`
- **Outcome:** every listed problem is fixed or explicitly deferred by the user, the checks are run and reported, and the README is accurate. `[User: brief]`
- **Rule:** tests are not deleted or skipped just to get a green run. `[User: brief]`

## Repository-Confirmed Facts

| ID | Fact | Source |
| --- | --- | --- |
| PF-1 | Both service scripts change into `voice_narration` and then start `python -m voice_narration...`. `start-all.bat` stays in the repository root. | `[Repo: start-voice-service.bat:18]` `[Repo: start-inference-service.bat:22]` `[Repo: start-all.bat:14]` |
| PF-2 | `start-inference-service.bat` always sets the provider to `google`. `start-all.bat` does so only when none is set. | `[Repo: start-inference-service.bat:11]` `[Repo: start-all.bat:18]` |
| PF-3 | An explicit `postgresql://` URL is rewritten to `postgresql+psycopg://`. The default URL is not. | `[Repo: voice_narration/inference/db.py:23]` `[Repo: voice_narration/inference/db.py:28]` |
| PF-4 | `requirements-dev.txt` lists neither `google-cloud-texttospeech` nor `pytest-asyncio`. CI, the harness image and the Chatterbox image install this file. | `[Repo: requirements-dev.txt:1]` `[Repo: .github/workflows/harness.yml:15]` `[Repo: containers/harness.Dockerfile:3]` `[Repo: cloudrun/chatterbox-service/Dockerfile:9]` |
| PF-5 | The Chatterbox guide names `VOICE_CLONING_*` settings, says `.env` is not read, and describes a `voice_cloning` mode. The code reads `CHATTERBOX_URL` and `CHATTERBOX_TIMEOUT_SECONDS`, and `.env` is loaded. | `[Repo: cloudrun/chatterbox-service/README.md:197]` `[Repo: cloudrun/chatterbox-service/README.md:202]` `[Repo: cloudrun/chatterbox-service/README.md:219]` `[Repo: voice_narration/inference/chatterbox.py:69]` `[Repo: voice_narration/inference/db.py:14]` |
| PF-6 | The guide deploys with a 600-second limit. The app's default limit is 1,200 seconds. | `[Repo: cloudrun/chatterbox-service/README.md:121]` `[Repo: voice_narration/inference/chatterbox.py:36]` |
| PF-7 | The lint configuration uses two plugins that `frontend/package.json` does not list. | `[Repo: frontend/.eslintrc.json:9]` `[Repo: frontend/.eslintrc.json:14]` |
| PF-8 | The home page names ElevenLabs, Azure, a 5,000-character limit, quality metrics and an approval wait. | `[Repo: frontend/src/App.tsx:165]` `[Repo: frontend/src/App.tsx:167]` `[Repo: frontend/src/App.tsx:215]` `[Repo: frontend/src/App.tsx:229]` `[Repo: frontend/src/App.tsx:233]` `[Repo: frontend/src/App.tsx:241]` |
| PF-9 | The rate limit is a fixed value in the frontend. A missing quality value is shown as 0, with a warning. | `[Repo: frontend/src/services/ttsApi.ts:177]` `[Repo: frontend/src/components/QualityMetrics.tsx:43]` `[Repo: frontend/src/components/QualityMetrics.tsx:112]` |
| PF-10 | The voice service gives every new voice a length of 45 and a score of 95. An approved contract states both values, and a passing test checks the score. | `[Repo: voice_narration/simple_voices/application.py:130]` `[Repo: voice_narration/simple_voices/application.py:134]` `[Repo: docs/.ai/chatterbox-original-app/API-Contract.md:129]` `[Repo: tests/test_voice_sample_persistence_red.py:305]` |
| PF-11 | Play in the voice library plays a fixed built-in clip. The service already returns the stored sample at `GET /voices/{voice_id}/sample`. | `[Repo: frontend/src/components/VoiceLibrary.tsx:66]` `[Repo: docs/.ai/chatterbox-original-app/API-Contract.md:239]` |
| PF-12 | `frontend/README.md` uses `pnpm` and settings the code does not read, and says MIT. `frontend/.env.example` has the same wrong names. There is no `LICENSE` file. | `[Repo: frontend/README.md:17]` `[Repo: frontend/README.md:91]` `[Repo: frontend/README.md:142]` `[Repo: frontend/.env.example:2]` `[Repo: frontend/src/utils/api-config.ts:8]` |

## Requirements

| ID | Requirement | Source |
| --- | --- | --- |
| PR-1 | `start-voice-service.bat` and `start-inference-service.bat` start their services. | `[User: brief]` |
| PR-2 | `start-inference-service.bat` uses the Google provider only when no provider is set in that terminal, the same as `start-all.bat`. | `[Derived from PF-2 — confirmed Q12]` |
| PR-3 | The default database URL works with the database driver in the requirements. | `[User: brief]` |
| PR-4 | `requirements-dev.txt` includes `google-cloud-texttospeech` and `pytest-asyncio`. The images and CI that install this file get both packages. | `[User: brief]` `[Derived from PF-4 — confirmed Q13]` |
| PR-5 | The Chatterbox guide describes the settings and behaviour of the current code, in step 5 and in the later sections. | `[User: brief]` |
| PR-6 | The Chatterbox guide uses 1,200 seconds for the Cloud Run limit. | `[Derived from recommended option — confirmed Q10]` (answer to Q6) |
| PR-7 | `npm run lint` runs and reports no errors. The 34 existing warnings may stay. | `[Derived from recommended option — confirmed Q10]` (answer to Q5) |
| PR-8 | The home page names only providers and limits that exist. | `[User: brief]` |
| PR-9 | The pages do not show the rate limit, the quality panel, the approval score or the voice length. Their tests are removed. | `[Derived from recommended option — confirmed Q10]` (answer to Q3) |
| PR-10 | The pages do not tell users to wait for approval and do not show an approval status. | `[Derived from PR-9 — confirmed Q10]` |
| PR-11 | Play in the voice library plays the voice's stored sample. Google voices have no Play button. | `[Derived from recommended option — confirmed Q10]` (answer to Q4) `[Derived from PF-11 — confirmed Q11]` |
| PR-12 | A `LICENSE` file holds the MIT license with "Copyright (c) 2026 Avinash Srivastava". | `[Derived from recommended option — confirmed Q10]` (answer to Q1) |
| PR-13 | Failing tests for behaviour the app has are repaired. Failing tests for things the app never had are removed, each approved by name in the plan. | `[Derived from recommended option — confirmed Q10]` (answer to Q2) |
| PR-14 | `frontend/README.md` and `frontend/.env.example` give commands and setting names that match the code. | `[Derived from recommended option — confirmed Q10]` (answer to Q7) |
| PR-15 | When a fix lands, the matching lines of the root `README.md` are updated (Quick start, Settings, Tests, Known limitations, License). | `[User: brief]` |
| PR-16 | The voice service's API responses stay unchanged, including the length of 45 and the score of 95. | `[Derived from recommended option — confirmed Q10]` (answer to Q3) |

## Scenarios

| ID | Scenario | Criteria | Source |
| --- | --- | --- | --- |
| PS-1 | A visitor starts each service with its own script, and the service answers. | PC-1 | `[User: brief]` |
| PS-2 | A visitor follows the README on a clean machine. The install, tests and lint work without extra packages beyond those the README names. | PC-3, PC-5, PC-9 | `[User: brief]` |
| PS-3 | A visitor presses Play on an uploaded voice and hears that voice. | PC-7 | `[Derived from recommended option — confirmed Q10]` (answer to Q4) |

## Operational Characteristics

| Characteristic | Answer | Source |
| --- | --- | --- |
| Deployment | One local copy of each service | `[Derived from recommended option — confirmed Q10]` (answer to Q9) |
| Scale | Not required for this work item | same |
| Availability and latency | Not required for this work item | same |
| Consistency and concurrency | No change for this work item | same |
| Dependency failure | No change for this work item | same |
| Observability | Not required for this work item | same |
| Data durability and retention | Not required for this work item | same |

## Real-System Verification

| System | Proven how | Where it runs | Who deploys / revision read by | Fake built from | Cannot run locally | Gap accepted | Source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PostgreSQL | Not proven. The driver is loaded without connecting; other local checks use SQLite. | — | — | none | — | Yes | Q8, confirmed Q10; SQLite `[User: brief]` |
| Google Text-to-Speech | Not proven. Local checks use the mock provider. | — | — | existing mock provider | Paid cloud service, not called | Yes | Q8, confirmed Q10; mock `[User: brief]` |
| Chatterbox on Cloud Run | Not proven. Nothing is deployed. | — | — | none | Paid cloud service, not called | Yes | Q8, confirmed Q10 |

## Diagnosis

Measured on 2026-12-25 at `190a9d2`, in a temporary copy outside the repository. The Python environment left out `chatterbox-tts`.

| Problem | Path | Cause and evidence |
| --- | --- | --- |
| Start scripts | Quick | From inside `voice_narration`, both commands fail with `No module named 'voice_narration'` (PF-1). |
| Database URL | Quick | With no `DATABASE_URL`, loading the module fails with `No module named 'psycopg2'` (PF-3). |
| Python packages | Quick | Without `pytest-asyncio`, 6 test files fail to load. `google` cannot be imported. |
| Lint | Quick | ESLint cannot find `eslint-plugin-react-hooks` (PF-7). With both plugins installed: 68 errors (12 in `src`, 56 in `tests`) and 34 warnings. |
| Backend test, 1 failure | Quick | The test imports `ProductionInferenceProvider` and helper functions that `voice_narration/inference/production.py` does not define `[Repo: tests/test_real_model_inference.py:105]`. |
| `tts.spec.tsx`, 27 failures | Diagnosis | 20 pass when the mocks answer the addresses the code calls (`/voices/approved`, `/inference/backends`, `/inference/generations`). Seven still fail; at least two of them look for ElevenLabs. |
| `voice.spec.tsx`, 63 failures | Diagnosis | One test turns on fake timers and times out before restoring them `[Repo: frontend/tests/voice.spec.tsx:913]`. Restoring them after each test makes 16 pass. The other 47 have separate causes, not yet assigned test by test: parts of the UI that do not exist, the voice evaluation service that does not exist, and checks that match several elements. |

Alternative ruled out: running services changing the results. Ports 8002, 8003 and 5173 were free.

## Explicit Exclusions

- Real login, private voices and consent. They belong to the `auth-consent` work item (PR 11), whose files and branch are not edited. `[User: brief]`
- Deployment and calls to paid cloud services. `[User: brief]`
- Changes to the plugin or its repository. `[User: brief]`
- Deleting the committed logs, test outputs and audio files. `[Derived from recommended option — confirmed Q10]` (answer to Q7)

## Non-Blocking Decisions

- PQ-1: what the page shows when a voice sample cannot be loaded. `[Left to Implementation Plan — non-blocking]`
- PQ-2: whether components no page uses any more are deleted or left. `[Left to Plan — non-blocking]`

## Acceptance Criteria

| ID | Criterion | Requirements |
| --- | --- | --- |
| PC-1 | Each service script, run from any folder, starts its service and the service answers. | PR-1 |
| PC-2 | With a provider set in the terminal, the inference script uses it. With none set, it uses `google`. | PR-2 |
| PC-3 | With `DATABASE_URL` unset, the database module loads using the installed driver. After installing `requirements-dev.txt`, `pytest-asyncio` and the Google package are present. | PR-3, PR-4 |
| PC-4 | The Chatterbox guide names no setting or request mode the code does not have, says `.env` is read, and uses 1,200 seconds. | PR-5, PR-6 |
| PC-5 | `npm run lint` finishes with 0 errors. | PR-7 |
| PC-6 | No page shows a provider or limit that does not exist, a rate limit, a quality score, an approval score, an approval status or wait, or a voice length. | PR-8, PR-9, PR-10 |
| PC-7 | Play requests the selected voice's sample and plays it. Google voices show no Play button. | PR-11 |
| PC-8 | `LICENSE` holds the MIT text with the confirmed copyright line. The root README and `frontend/README.md` agree with it. | PR-12 |
| PC-9 | The backend suite (without the three files that need Docker) and the frontend suite have no failures. Every removed test is on the list the user approved. | PR-13, PR-9 |
| PC-10 | Every command and setting in `frontend/README.md` and `frontend/.env.example` exists in the code. | PR-14 |
| PC-11 | The root README no longer lists a fixed problem as a limitation, and its commands and test counts match the results. | PR-15 |
| PC-12 | The voice service's tests pass unchanged. | PR-16 |

## Clarification Log

| Q | Question | Answer |
| --- | --- | --- |
| 1 | Which license, and whose name? | Recommended: MIT, "Copyright (c) 2026 Avinash Srivastava" |
| 2 | Repair, remove or keep the failing tests? | Recommended: repair for behaviour the app has; remove for things it never had, approved by name |
| 3 | Hide the placeholder values or make them real? | Recommended: hide them and remove their tests; API unchanged |
| 4 | Fix Play in the voice library here? | Recommended: yes |
| 5 | How far should the lint fix go? | Recommended: all 68 errors; leave the 34 warnings |
| 6 | Raise the Cloud Run limit in the guide to 1,200 seconds? | Recommended: yes |
| 7 | Include the frontend README, its example settings and the old committed files? | Recommended: the first two; not the old files |
| 8 | What is tested against real systems? | Recommended: the database driver without connecting; gaps accepted for Google, Chatterbox and a live PostgreSQL |
| 9 | Do the running conditions change? | Recommended: not required; local, one copy of each service |
| 10 | Confirm answers 1 to 9 as listed back, and that approval wording and status are hidden too? | "Confirm all" (user, 2026-12-25) |
| 11 | Google voices have no sample, so they get no Play button? | "Confirm all" (user, 2026-12-25) |
| 12 | The inference script uses Google only when no provider is set? | "Confirm all" (user, 2026-12-25) |
| 13 | The new Python packages also reach the images and CI? | "Confirm all" (user, 2026-12-25) |

## Provenance Check

- `Derived` items and their confirming question: PR-6, PR-7, PR-9, PR-10, PR-12, PR-13, PR-14, PR-16, PS-3, the operational answers and the last exclusion (Q10); PR-11 (Q10, Q11); PR-2 (Q12); PR-4, images and CI (Q13).
- `Left to` items: PQ-1, PQ-2.
- `Repo` citations checked during this capture: every path and line in PF-1 to PF-12, Business Context and Diagnosis.
- Requirements without a criterion: none (PR-1 PC-1; PR-2 PC-2; PR-3 and PR-4 PC-3; PR-5 and PR-6 PC-4; PR-7 PC-5; PR-8 to PR-10 PC-6; PR-11 PC-7; PR-12 PC-8; PR-13 PC-9; PR-14 PC-10; PR-15 PC-11; PR-16 PC-12).
- Scenarios without a criterion: none.
- Contradictions: none found between PR-9 (hidden on the pages) and PR-16 (kept in the API). There is no product-level `docs/requirements.md`.
- Answers taken from a recommended option: Q1 to Q9, confirmed in Q10.
