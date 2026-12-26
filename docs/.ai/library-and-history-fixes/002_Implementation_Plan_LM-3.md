# Implementation Plan

## Milestone

LM-3 Application guide (`docs/.ai/library-and-history-fixes/Plan.md`, Milestones)

## Milestone Type

OTHER

## Review Summary

- **Behavior change:** none. Only a document changes, and the app does not read it.
- **Requirement covered:** LR-5 (LC-5). LC-6 is checked again.
- **File:** `docs/guides/APPLICATION_WORKFLOW.md` is replaced: 54 lines instead of 425. None created or deleted.
- **Tests added:** none.
- **Verification:** a guide check, the frontend suite (expected 351 passed) and the voice service tests (expected 11 passed).
- **Needs attention:** the text limit (IL3-1) and what the short guide leaves out (IL3-2).

## Authoritative References

| Document | Status |
| --- | --- |
| `docs/.ai/library-and-history-fixes/requirements.md` | Approved by Avinash Srivastava on 2026-12-26 |
| `docs/.ai/library-and-history-fixes/Plan.md` | Approved by Avinash Srivastava on 2026-12-26 |
| `docs/.ai/library-and-history-fixes/001_Implementation_Plan_LM-1_LM-2.md` | Approved by Avinash Srivastava on 2026-12-26, and executed |
| `docs/.ai/public-readiness-fixes/Plan.md`, PM-9 | Read only, to see which documents PM-9 changes |

There is no product-level `docs/requirements.md`. No contract applies to this milestone.

## Carried-Forward Decisions

- The fast check and the voice service test command (`001_Implementation_Plan_LM-1_LM-2.md`, Commands).
- Google voices come first and have no Delete button (same plan, GREEN).

## Choices for Your Review

| ID | Choice | Alternative |
| --- | --- | --- |
| IL3-1 | **The guide says that nothing checks the 20,000-character limit.** `MAX_TEXT_LENGTH` is defined in `frontend/src/utils/constants.ts:10`, but no other code uses it, and the inference service does not check the length. Calling it the app's limit would be wrong. | Leave the limit out of the guide. |
| IL3-2 | **The guide covers only how to use the pages.** It links to the root `README.md` for setup, services, deployment and tests. It names no components or source files. | Add a list of the main components. It would need an update whenever the code changes. |

## Preconditions / Predecessor Evidence

- LM-1 and LM-2 are completed and committed as `f814bcf` (`Plan.md`, Execution Status): 351 frontend tests and 11 voice service tests pass.
- LM-3 is `Pending`, with no earlier Implementation Plan.
- The branch head is `22add6b`, and the working tree was clean before this plan was written. Since `f814bcf`, only `Plan.md` of this work item has changed.

## Current Repository State

Baseline of the guide at `22add6b`:

| Wrong content | Found |
| --- | --- |
| Voice approval | 21 lines |
| ElevenLabs or Azure | 4 lines |
| Rate limits or quota | 11 lines |
| 5,000-character limit | 4 lines |
| Evaluation and Jobs services | 2 lines |
| "Production" | 2 lines |
| Components that do not exist | `VoiceApproval.tsx`, `QualityMetrics.tsx`, `RateLimitDisplay.tsx` |

The facts the new guide depends on are in [Where Each Statement Comes From](#where-each-statement-comes-from).

## Files in Scope

### Files to Create

None.

### Files to Modify

- `docs/guides/APPLICATION_WORKFLOW.md`

### Files to Delete

None.

## Proposed Changes

The whole guide is replaced by the text below. It describes the pages, adding a voice, the library, generating speech and the history. Everything else in the old guide is removed.

## Proposed Code / Tests

Complete new content of `docs/guides/APPLICATION_WORKFLOW.md`:

```markdown
# How the app works

A short tour of the pages. To install, start and set up the app, see the [main README](../../README.md).

## Pages

| Page | Address | What it does |
| --- | --- | --- |
| Login | `/auth/login` | Shows the login form |
| Sign up | `/auth/signup` | Shows the sign-up form |
| Home | `/` | Links to the two pages below |
| Voice Management | `/voices` | Add, manage and use voices, in four tabs |
| Text to Speech | `/tts` | Generate speech, the same as the Generate Speech tab |

Login and sign-up have no backend yet, so they do not work. Without a session, the other pages send you to the login page. The [main README](../../README.md) shows how to open the app anyway.

Voice Management has the tabs **Record Voice**, **Upload Voice**, **Voice Library** and **Generate Speech**. It opens on Voice Library.

## Add a voice

- **Record Voice:** press **Start**, speak, and press **Stop**. Enter a name and press **Upload Recording**, or press **Discard** to start again.
- **Upload Voice:** select an MP3, WAV or OGG file of up to 100 MB and press **Upload**. The voice is called "Unnamed Voice" until you rename it.

The new voice then appears in Voice Library, and you can use it at once. It is deleted 5 days after you added it.

## Voice Library

Google voices come first, then recorded and uploaded voices with the newest first.

| Button | Google voices | Recorded and uploaded voices |
| --- | --- | --- |
| **Play** | No | Yes |
| **Edit** (rename) | Yes, until the voice service restarts | Yes |
| **Delete** | No | Yes |

## Generate speech

1. Enter your text. The code names a limit of 20,000 characters, but nothing checks it yet.
2. Choose a provider. It decides which voices you can select:

   | Provider | Voices |
   | --- | --- |
   | Google Cloud Text-to-Speech | Google voices, in English or Hindi |
   | Chatterbox voice cloning | Recorded and uploaded voices. Also choose English or Hindi under **Language**. |

3. Select a voice and press **Generate Speech**.

When the audio is ready, a player appears with a **Download** button. If something goes wrong, the page shows "Generation Failed" and the reason.

Both providers need setup first. Without it, Google audio is silent and Chatterbox shows an error.

## Generation History

Earlier generations are listed below the form, newest first, 10 on each page. You can search their text or filter them by voice. **Play** opens one in the player, where you can also download it. **Delete** removes it and its audio.
```

## Where Each Statement Comes From

This section is added because the Plan asks for it as completion evidence. The guide check confirms that each text is on the line named.

| In the guide | File and line | Text there |
| --- | --- | --- |
| Main README exists and shows how to open the app without login | `README.md:84` | `localStorage.setItem('auth_token', 'local');` |
| `/auth/login`, login form | `frontend/src/App.tsx:274` | `path="/auth/login"` |
| `/auth/signup`, sign-up form | `frontend/src/App.tsx:275` | `path="/auth/signup"` |
| `/`, home page | `frontend/src/App.tsx:279` | `path="/"` |
| Home links to Voice Management | `frontend/src/App.tsx:51` | `navigate('/voices')` |
| Home links to Text to Speech | `frontend/src/App.tsx:67` | `navigate('/tts')` |
| `/voices` | `frontend/src/App.tsx:287` | `path="/voices"` |
| `/tts` | `frontend/src/App.tsx:295` | `path="/tts"` |
| Page name Voice Management | `frontend/src/pages/VoiceManagement.tsx:51` | `>Voice Management</h1>` |
| Page name Text to Speech | `frontend/src/pages/TextToSpeech.tsx:39` | `>Text to Speech</h1>` |
| Login has no backend: it calls port 9000, which nothing here serves | `frontend/.env.development:2` | `VITE_AUTH_API_BASE_URL=http://localhost:9000` |
| Without a session you go to the login page | `frontend/src/components/ProtectedRoute.tsx:24` | `<Navigate to="/auth/login" replace />` |
| Tab Record Voice | `frontend/src/pages/VoiceManagement.tsx:67` | `Record Voice` |
| Tab Upload Voice | `frontend/src/pages/VoiceManagement.tsx:77` | `Upload Voice` |
| Tab Voice Library | `frontend/src/pages/VoiceManagement.tsx:87` | `Voice Library` |
| Tab Generate Speech | `frontend/src/pages/VoiceManagement.tsx:97` | `Generate Speech` |
| It opens on Voice Library | `frontend/src/pages/VoiceManagement.tsx:17` | `useState<TabType>('library')` |
| Same form on `/voices` and `/tts` | `frontend/src/pages/VoiceManagement.tsx:144` | `<GenerationSubmitForm />` |
| Same form on `/voices` and `/tts` | `frontend/src/pages/TextToSpeech.tsx:52` | `<GenerationSubmitForm />` |
| **Start** | `frontend/src/components/VoiceRecorder.tsx:229` | `◉ Start` |
| **Stop** | `frontend/src/components/VoiceRecorder.tsx:250` | `⏹ Stop` |
| A name is needed | `frontend/src/components/VoiceRecorder.tsx:268` | `disabled={!voiceName \|\| isUploading}` |
| **Upload Recording** | `frontend/src/components/VoiceRecorder.tsx:271` | `✓ Upload Recording` |
| **Discard** | `frontend/src/components/VoiceRecorder.tsx:278` | `✕ Discard` |
| MP3, WAV, OGG | `frontend/src/components/VoiceUpload.tsx:79` | `['.mp3', '.wav', '.ogg']` |
| 100 MB | `frontend/src/components/VoiceUpload.tsx:89` | `file.size > 100 * 1024 * 1024` |
| **Upload** | `frontend/src/components/VoiceUpload.tsx:280` | `'In Progress...' : 'Upload'` |
| "Unnamed Voice": the upload form sends no name | `voice_narration/simple_voices/application.py:107` | `voice_name = 'Unnamed Voice'` |
| A new voice opens Voice Library | `frontend/src/pages/VoiceManagement.tsx:25` | `setActiveTab('library');` |
| Usable at once | `frontend/src/pages/VoiceManagement.tsx:131` | `You can use them as soon as they are listed here.` |
| Deleted after 5 days (120 hours) | `voice_narration/simple_voices/store.py:13` | `RETENTION = timedelta(hours=120)` |
| Google voices first, then the newest | `frontend/src/components/VoiceLibrary.tsx:81` | `uploadTime(b) - uploadTime(a)` |
| **Play** and **Delete** not for Google voices | `frontend/src/components/VoiceLibrary.tsx:124` | `{!isSystemVoice && (` |
| **Play** | `frontend/src/components/VoiceLibrary.tsx:126` | `handlePlay(voice.id)` |
| **Edit** renames any voice | `frontend/src/components/VoiceLibrary.tsx:133` | `handleRename(voice)` |
| **Delete** | `frontend/src/components/VoiceLibrary.tsx:140` | `handleDelete(voice.id)` |
| A Google voice's new name lasts until a restart | `voice_narration/simple_voices/application.py:77` | `changes to them last until a restart` |
| 20,000 characters | `frontend/src/utils/constants.ts:10` | `MAX_TEXT_LENGTH = 20000` |
| Google Cloud Text-to-Speech | `voice_narration/inference/application.py:386` | `Google Cloud Text-to-Speech (requires` |
| Chatterbox voice cloning | `voice_narration/inference/chatterbox.py:34` | `Chatterbox voice cloning (deployed` |
| Only these two providers can be selected | `frontend/src/services/ttsApi.ts:8` | `['google', 'chatterbox']` |
| Google voices, English | `voice_narration/simple_voices/application.py:22` | `Google Neural2-A (US English)` |
| Google voices, Hindi | `voice_narration/simple_voices/application.py:49` | `Google Neural2-A (Hindi)` |
| Google lists Google voices | `frontend/src/components/VoiceSelector.tsx:38` | `provider === 'google' \|\| isGoogleId` |
| Chatterbox lists recorded and uploaded voices | `frontend/src/components/VoiceSelector.tsx:24` | `!voice.provider` |
| **Language**, for Chatterbox only | `frontend/src/components/GenerationSubmitForm.tsx:89` | `selectedProvider === 'chatterbox' && <LanguageSelector />` |
| English | `frontend/src/components/LanguageSelector.tsx:6` | `label: 'English'` |
| Hindi | `frontend/src/components/LanguageSelector.tsx:7` | `label: 'Hindi'` |
| **Generate Speech** button | `frontend/src/components/GenerationSubmitForm.tsx:101` | `'Generating...' : 'Generate Speech'` |
| Player with **Download** | `frontend/src/components/AudioPlayer.tsx:86` | `download={downloadFileName}` |
| "Generation Failed" and the reason | `frontend/src/components/GenerationErrorDisplay.tsx:48` | `Generation Failed</h3>` |
| Without setup, the mock provider answers | `voice_narration/inference/__main__.py:35` | `os.getenv("INFERENCE_PROVIDER", "mock")` |
| Its audio is silent | `voice_narration/inference/providers/mock.py:137` | `# silent PCM data` |
| Chatterbox error without setup | `voice_narration/inference/chatterbox.py:21` | `Chatterbox voice cloning is not configured.` |
| Generation History | `frontend/src/components/GenerationHistory.tsx:152` | `>Generation History</h3>` |
| Newest first | `voice_narration/inference/application.py:222` | `reverse=True` |
| 10 on each page | `frontend/src/components/GenerationHistory.tsx:8` | `ITEMS_PER_PAGE = 10` |
| Search the text | `frontend/src/components/GenerationHistory.tsx:104` | `placeholder="Search generation text"` |
| Filter by voice | `frontend/src/components/GenerationHistory.tsx:112` | `"history-voice-filter"` |
| **Play** opens the player | `frontend/src/components/GenerationHistory.tsx:188` | `handleLoadAudio(generation.id)` |
| **Delete** removes the entry | `frontend/src/components/GenerationHistory.tsx:197` | `handleDelete(generation.id)` |
| **Delete** removes its audio | `voice_narration/inference/application.py:261` | `self.storage.delete_file(file_path)` |

Two statements say that something is missing. They were checked by search: no code uses `MAX_TEXT_LENGTH` apart from its definition, and nothing in `voice_narration/` or the `.bat` and `.yaml` files names port 9000.

## Execution Steps

1. Confirm that `git status --short` lists nothing outside `docs/.ai/library-and-history-fixes/`.
2. Replace the guide with the text above.
3. Run the three checks. Record the results and the file list in `Plan.md`, and stop.

## Acceptance / Completion Criteria

1. The guide is exactly the text in this plan. It mentions none of the words the guide check searches for, including approval.
2. Every row of the table is confirmed, and the guide's link opens an existing file.
3. The whole frontend suite passes (351 passed, 0 failed), type-check ends with exit code 0, and the 11 voice service tests pass.
4. Only the guide changed, apart from `docs/.ai/library-and-history-fixes/`.

## Verification

### Commands

Git Bash, from the repository root. Set `LOGS` to the session's temporary folder.

**Guide check**

```bash
.venv/Scripts/python - <<'PY'
import re
from pathlib import Path

read = lambda path: Path(path).read_text(encoding="utf-8")
guide = read("docs/guides/APPLICATION_WORKFLOW.md")
plan = read("docs/.ai/library-and-history-fixes/002_Implementation_Plan_LM-3.md")

expected = re.search(r"^```markdown\n(.*?)^```$", plan, re.S | re.M).group(1)
print("same as plan:", guide.strip() == expected.strip())

banned = r"approv|elevenlabs|azure|rate limit|quota|5,?000|evaluation|production|last updated|\d+ tests"
print("banned words:", re.findall(banned, guide, re.I))

links = re.findall(r"\]\(([^)]+)\)", guide)
print("missing links:", [link for link in links if not (Path("docs/guides") / link).is_file()])

rows = re.findall(r"^\| .+ \| `([^`]+):(\d+)` \| `(.+)` \|$", plan, re.M)
wrong = [row for row in rows if row[2].replace("\\|", "|") not in read(row[0]).splitlines()[int(row[1]) - 1]]
print("rows checked:", len(rows), "wrong:", wrong)
PY
git grep -n "MAX_TEXT_LENGTH" -- frontend/src
git grep -n "9000" -- voice_narration '*.bat' '*.yaml'
git status --short
```

**Frontend suite and type-check:** the fast check in `001_Implementation_Plan_LM-1_LM-2.md`, "Fast check (RED and GREEN)", with `RUN=lm3`.

**Voice service tests**

```bash
.venv/Scripts/python -m pytest -q tests/test_voice_sample_persistence_red.py > "$LOGS/lm3-voice-service.log" 2>&1; echo "exit $?"
tail -1 "$LOGS/lm3-voice-service.log"
```

### Affected Tests

None. No test reads the guide (searched for `APPLICATION_WORKFLOW` in `tests`, `frontend/tests` and `frontend/src`). Both suites run because the Plan asks for them.

### Expected Evidence

Expected / Predicted — Not Yet Verified.

| Check | Expected |
| --- | --- |
| Guide check | `same as plan: True`, `banned words: []`, `missing links: []`, `rows checked: 62 wrong: []` |
| `MAX_TEXT_LENGTH` | One line, the definition |
| Port 9000 | Nothing |
| `git status --short` | Only the guide and this work item's folder |
| Frontend | 351 passed (24, 43, 29, 83, 19, 73, 80), type-check exit code 0 |
| Voice service tests | 11 passed |

- Preserved-behavior tests (expected to pass at RED): none, because this is not a RED milestone.

### Planning-Time Dry Run

Run on 2026-12-26 in a clone outside the repository, at `22add6b`, with this plan and the new guide. This is not milestone evidence. The clone is deleted.

| Command | Result |
| --- | --- |
| Guide check, taken from this document | `same as plan: True`, `banned words: []`, `missing links: []`, `rows checked: 62 wrong: []` |
| The same check with the old guide | `same as plan: False`, and it lists banned words |
| Search for `MAX_TEXT_LENGTH` | One line, the definition |
| Search for port 9000 | Nothing |
| `git status --short` | Only the guide and this plan |

The two test suites were not run, because no test reads the guide and no code changes. They last passed on the same code in LM-2, and run at execution.

## Risks

| Risk | Handling |
| --- | --- |
| PM-8 or PM-9 may move lines, so the line numbers in the table become old. | The table is evidence for this milestone only. The guide has no line numbers. |
| The guide sends readers to the root `README.md`, which PM-9 updates. | The guide links to the file, not to a heading. |

## Pre-authorized Contingencies

None.

## Rollback / Recovery

`git restore docs/guides/APPLICATION_WORKFLOW.md`, before the change is committed.

## Explicitly Out of Scope

- Any code or test change, including a check of the text length.
- Other documents, including the root `README.md`, `docs/INDEX.md` and the documents PM-9 changes.

## Human Review

Status: Executed on 2026-12-26 — see `Plan.md`, "LM-3 evidence". Approved by Avinash Srivastava on 2026-12-26, as written, including choices IL3-1 and IL3-2.
