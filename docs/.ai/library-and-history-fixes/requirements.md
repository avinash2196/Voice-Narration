# Requirements — library-and-history-fixes

## Goal

Fix three small page defects and one outdated guide before the last steps of `public-readiness-fixes`. `[User: brief]`

## Status

Approved by Avinash Srivastava on 2026-12-26.

## Business Context

- **Problem and why now:** the repository is the public example linked from an upcoming article, so visitors will judge the plugin by it `[Artifact: public-readiness-fixes/requirements.md Business Context]`. These fixes come before the lint milestone, PM-8 `[User: brief]`.
- **Actors:** visitors who read the repository and try the app on their own machine. There are no roles. `[Artifact: public-readiness-fixes/requirements.md Business Context]`
- **Outcome:** the four defects below no longer appear. `[User: brief]`
- **Rule:** tests are not removed or skipped to get a green run. `[User: brief]`

## Repository-Confirmed Facts

| ID | Fact | Source |
| --- | --- | --- |
| LF-1 | When a generation finishes, the form sends two actions, `GENERATION_COMPLETE` and `ADD_TO_HISTORY`. This happens both when the result is ready at once and after polling. | `[Repo: frontend/src/components/GenerationSubmitForm.tsx:48]` `[Repo: frontend/src/components/GenerationSubmitForm.tsx:59]` |
| LF-2 | Each of the two actions adds the generation to the history list. | `[Repo: frontend/src/context/TTSContext.tsx:51]` `[Repo: frontend/src/context/TTSContext.tsx:65]` |
| LF-3 | The five preloaded Google voices have no format, file size or upload date. | `[Repo: voice_narration/simple_voices/application.py:19]` |
| LF-4 | The library always shows format, size and upload date, and sorts by upload date. | `[Repo: frontend/src/components/VoiceLibrary.tsx:78]` `[Repo: frontend/src/components/VoiceLibrary.tsx:106]` |
| LF-5 | Existing tests check the format, size, date and newest-first order of uploaded voices. | `[Repo: frontend/tests/voice.spec.tsx:881]` `[Repo: frontend/tests/voice.spec.tsx:895]` `[Repo: frontend/tests/voice.spec.tsx:905]` `[Repo: frontend/tests/voice.spec.tsx:928]` |
| LF-6 | The home page says "Click delete on any voice". Google voices have no Delete button. | `[Repo: frontend/src/App.tsx:242]` `[Repo: frontend/src/components/VoiceLibrary.tsx:133]` |
| LF-7 | The guide describes voice approval, which the app does not have. | `[Repo: docs/guides/APPLICATION_WORKFLOW.md:55]` `[Repo: docs/guides/APPLICATION_WORKFLOW.md:91]` |
| LF-8 | The guide also names ElevenLabs and Azure, rate limits, a 5,000-character limit and services for evaluation and jobs. The text limit in the code is 20,000. | `[Repo: docs/guides/APPLICATION_WORKFLOW.md:105]` `[Repo: docs/guides/APPLICATION_WORKFLOW.md:127]` `[Repo: docs/guides/APPLICATION_WORKFLOW.md:199]` `[Repo: docs/guides/APPLICATION_WORKFLOW.md:347]` `[Repo: frontend/src/utils/constants.ts:10]` |

## Requirements

| ID | Requirement | Source |
| --- | --- | --- |
| LR-1 | A new generation is listed once in Generation History, without loading the list again. | `[User: brief]` |
| LR-2 | A voice card shows format, size or upload date only when the voice has that value. Google voices show none of the three. Uploaded voices look the same as today. | `[User: Q1]` |
| LR-3 | The voice library lists Google voices first, then uploaded voices with the newest first. | `[User: Q2]` |
| LR-4 | The home page does not say that any voice can be deleted. It says that recorded and uploaded voices can be deleted, and Google voices cannot. | `[User: brief]` |
| LR-5 | `docs/guides/APPLICATION_WORKFLOW.md` describes no voice approval, and everything else in it matches the current app. | `[User: brief]` `[User: Q3]` |
| LR-6 | The voice service's responses stay unchanged. | `[User: Q4]` |

## Scenarios

| ID | Scenario | Criteria | Source |
| --- | --- | --- | --- |
| LS-1 | A visitor generates speech once and sees one new entry in the history. | LC-1 | `[User: brief]` |
| LS-2 | A visitor opens the voice library and sees no empty or invalid value on any card. | LC-2 | `[User: brief]` |
| LS-3 | A visitor reads on the home page which voices can be deleted, and finds the same in the library. | LC-4 | `[User: brief]` |

## Operational Characteristics

| Characteristic | Answer | Source |
| --- | --- | --- |
| Deployment | One local copy of each service | `[User: Q4]` |
| Consistency and concurrency | No change for this work item | `[User: Q4]` |
| Scale | Not required for this work item | `[User: Q4]` |
| Availability and latency | Not required for this work item | `[User: Q4]` |
| Dependency failure | Not required for this work item | `[User: Q4]` |
| Observability | Not required for this work item | `[User: Q4]` |
| Data durability and retention | Not required for this work item | `[User: Q4]` |

## Real-System Verification

| System | Proven how | Where it runs | Who deploys / revision read by | Fake built from | Cannot run locally | Gap accepted | Source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Google Text-to-Speech | Not proven. Checks use the mock provider. | — | — | existing mock provider | Paid cloud service, not called | Yes | `[User: Q4]` |
| Chatterbox on Cloud Run | Not proven | — | — | none | Paid cloud service, not called | Yes | `[User: Q4]` |
| PostgreSQL | Not proven. Local checks use SQLite. | — | — | none | — | Yes | `[User: Q4]`; SQLite `[User: brief]` |

## Diagnosis

Reproduced on 2026-12-26 at `8fcbd6d`, in a temporary copy, with the real pages and the voice list returned by the real voice service code. The speech service was a test stand-in.

| Defect | How to reproduce | Actual result | Cause |
| --- | --- | --- | --- |
| Double entry | Open `/tts`, or `/voices` and the "Generate Speech" tab. Generate once and look at Generation History. | Two entries with the same ID on both pages. The case where the result is ready at once was run; the polling case was read in the code. | LF-1 and LF-2: two actions each add the same generation. |
| Google voice cards | Open `/voices`, tab "Voice Library". | All five Google voices show an empty format, "NaN MB" and "Invalid Date". They came first, then uploads with the newest first. | LF-3 and LF-4: missing values are shown and sorted as if they existed. |
| Home page text | Open `/` and read "Delete voice?". | "Yes! Go to Voice Management → Click delete on any voice" | Quick path: the text is wrong (LF-6). |
| Guide | Read the guide. | It describes approval and other things the app does not have. | Quick path: the guide was not updated with the app (LF-7, LF-8). |

Alternative ruled out for the double entry: the service listing a generation twice. In the reproduction the service returned an empty list, and two entries still appeared.

## Explicit Exclusions

- Changes to the approved `public-readiness-fixes` documents and to the `auth-consent` work item (PR 11). `[User: brief]`
- Deployment and calls to paid cloud services. `[User: brief]`

## Non-Blocking Decisions

- LQ-1: the exact wording of the home page text. `[Left to Implementation Plan — non-blocking]`

## Acceptance Criteria

| ID | Criterion | Requirements |
| --- | --- | --- |
| LC-1 | After one generation, the history shows exactly one entry for it, both when the result is ready at once and after polling. | LR-1 |
| LC-2 | With the voice service's real list, no card shows an empty format, "NaN" or "Invalid Date". Google cards have no format, size or upload line. Uploaded voices still show all three. | LR-2 |
| LC-3 | Google voices are listed first, then uploaded voices with the newest first, in whatever order the service returns them. | LR-3 |
| LC-4 | The home page says that recorded and uploaded voices can be deleted and that Google voices cannot. | LR-4 |
| LC-5 | The guide does not mention approval. Every provider, limit, tab, component, service, command and file it names exists in the repository. | LR-5 |
| LC-6 | The voice service's tests pass unchanged. | LR-6 |

## Clarification Log

| Q | Question | Answer (user, 2026-12-26) |
| --- | --- | --- |
| 1 | What should Google voice cards show instead of the empty and invalid values? | Leave the lines out: a line appears only when the voice has that value |
| 2 | In which order should the library list the voices? | Keep today's order: Google voices first, then uploads with the newest first |
| 3 | Correct only voice approval in the guide, or the whole guide? | The whole guide |
| 4 | Record these limits: voice service responses unchanged; running conditions unchanged, with one local copy of each service; real Google speech, Chatterbox and PostgreSQL not tested, gap accepted? | Yes, record all |

## Provenance Check

- Every requirement, fact, scenario, answer, exclusion and decision above carries a source label. Criteria name their requirements.
- `Derived` items: none.
- `Left to` items: LQ-1.
- `Repo` citations checked during this capture: every path and line in LF-1 to LF-8.
- Requirements without a criterion: none (LR-1 LC-1; LR-2 LC-2; LR-3 LC-3; LR-4 LC-4; LR-5 LC-5; LR-6 LC-6).
- Scenarios without a criterion: none.
- Contradictions: none found. LR-6 agrees with PR-16 of `public-readiness-fixes`. There is no product-level `docs/requirements.md`.
- Answers taken from a recommended option: Q1 to Q4. The user chose each one separately from the options shown.
