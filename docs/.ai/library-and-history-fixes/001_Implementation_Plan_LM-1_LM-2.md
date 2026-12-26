# Implementation Plan

## Milestone

RED LM-1 (Page fixes RED) and GREEN LM-2 (Page fixes GREEN), in one paired plan (`docs/.ai/library-and-history-fixes/Plan.md`, Milestones: "one pair, one plan")

## Milestone Type

RED, then GREEN

## Review Summary

- **Behavior change:** a new generation is listed once. Google voice cards leave out format, size and upload date. Google voices come first, whatever order the service uses. The home page says which voices can be deleted.
- **Requirements covered:** LR-1 to LR-4, and LR-6 (service unchanged); open decision LQ-1.
- **Files:** modified `page-content.spec.tsx` (RED); `TTSContext.tsx`, `VoiceLibrary.tsx`, `voice.ts` and `App.tsx` (GREEN). None created or deleted.
- **Tests:** LM-1.1 to LM-1.5 added. They prove one history entry on both paths, the card lines, the order and the home page text.
- **Verification:** the frontend suite. Expected: RED 5 failed, 346 passed; GREEN 351 passed and type-check exit code 0. Then the 11 voice service tests and a real browser run.
- **Needs attention:** the home page text (IL1-1), and a second way to get a double entry that this plan does not fix (IL1-2).

## Authoritative References

| Document | Status |
| --- | --- |
| `docs/.ai/library-and-history-fixes/requirements.md` | Approved by Avinash Srivastava on 2026-12-26 |
| `docs/.ai/library-and-history-fixes/Plan.md` | Approved by Avinash Srivastava on 2026-12-26 |
| `docs/.ai/chatterbox-original-app/API-Contract.md`, "Voice Upload" and "Voice List" | Approved by Avinash Srivastava on 2026-11-13. Unchanged |
| `docs/.ai/public-readiness-fixes/005_Implementation_Plan_PM-6_PM-7.md` | Approved and executed on 2026-12-26. Read only for the fast check and the browser steps. |

There is no product-level `docs/requirements.md` and no `docs/code-standards.md`.

## Carried-Forward Decisions

None. This is the first Implementation Plan of this work item.

## Choices for Your Review

This section is added because LQ-1 was left to this plan, and the dry run found IL1-2.

| ID | Choice | Alternatives |
| --- | --- | --- |
| IL1-1 | **LQ-1, the home page text:** "You can delete voices you recorded or uploaded: Voice Management → Voice Library → Delete. Google voices cannot be deleted." | Any other wording that says both things. |
| IL1-2 | **Fix only the diagnosed cause of the double entry.** While polling, the page asks for the status every 2 seconds. If an answer takes longer than that, two answers can arrive and the generation is still listed twice. The dry run showed this with a 2.5-second answer. It cannot happen with the current service, which never needs polling. | Also make `ADD_TO_HISTORY` replace an entry with the same ID. It is one small change in `TTSContext.tsx`, and it passed the same check. It needs its own test, so this plan would be revised first. |

## Preconditions / Predecessor Evidence

- The Plan is approved. LM-1 and LM-2 are `Pending`, with no earlier Implementation Plan.
- The branch head is `8fcbd6d`. The only uncommitted change is `docs/.ai/library-and-history-fixes/`.
- Baseline in `Plan.md`, Current State: 346 frontend tests pass, type-check exit code 0, 11 voice service tests pass.
- No FOUNDATION is needed: the tests already render the real pages with stand-in services.

## Current Repository State

- `frontend/src/components/GenerationSubmitForm.tsx:48-49` and `:59-60` send `GENERATION_COMPLETE` and then `ADD_TO_HISTORY`. No other code sends them.
- `frontend/src/context/TTSContext.tsx:51` and `:65` each add the generation to the history.
- `frontend/src/components/VoiceLibrary.tsx:78-80` sorts by upload date, and `:106-108` always shows the three lines.
- `frontend/src/types/voice.ts:6`, `:10` and `:11` say that format, size and upload date always exist. Google voices have none of them (`voice_narration/simple_voices/application.py:20-61`). Uploaded voices always have all three (`application.py:126-135`).
- `frontend/src/App.tsx:242` holds the wrong text.
- `frontend/tests/page-content.spec.tsx` opens the real pages. It has a Google voice, an uploaded voice and an empty history list.

## Files in Scope

### Files to Create

None.

### Files to Modify

- RED: `frontend/tests/page-content.spec.tsx`
- GREEN: `frontend/src/context/TTSContext.tsx`, `frontend/src/components/VoiceLibrary.tsx`, `frontend/src/types/voice.ts`, `frontend/src/App.tsx`

The Plan expected about 3 production files. The fourth, `voice.ts`, only corrects a type.

### Files to Delete

None.

## Proposed Changes

### RED

In `page-content.spec.tsx`, the opening comment names this work item, `within` is imported, and five tests are added at the end:

- **LM-1.1:** a result that is ready at once gives one history entry.
- **LM-1.2:** a result that arrives after polling gives one history entry. The first answer is not finished, and the status check then returns the result.
- **LM-1.3:** an uploaded voice shows its three lines, and the Google voice in the same list shows none. The page has no "NaN" or "Invalid Date".
- **LM-1.4:** five voices returned in a mixed order are listed as Google voices first, then uploads with the newest first.
- **LM-1.5:** the "Delete voice?" answer names recorded and uploaded voices, says that Google voices cannot be deleted, and does not say "any voice".

The approved contract defines no unfinished answer, so LM-1.2 follows the page code (Plan, Risks).

### GREEN

- `TTSContext.tsx`: `GENERATION_COMPLETE` no longer adds to the history. `ADD_TO_HISTORY` still does, so one line fixes both paths.
- `voice.ts`: `format`, `fileSize` and `uploadedAt` become optional, with a comment that says why.
- `VoiceLibrary.tsx`: each of the three lines is shown only when the voice has that value. A new `uploadTime(voice: Voice)` counts a voice without an upload date as the newest, so Google voices come first and keep the service's order.
- `App.tsx`: the new "Delete voice?" answer (IL1-1).

## Proposed Code / Tests

### RED: `lm1-red.diff`

```diff
diff --git a/frontend/tests/page-content.spec.tsx b/frontend/tests/page-content.spec.tsx
index 65b57fd..ed334a9 100644
--- a/frontend/tests/page-content.spec.tsx
+++ b/frontend/tests/page-content.spec.tsx
@@ -1,6 +1,7 @@
 // ============================================================================
 // The pages show only what is real (public-readiness-fixes PM-4;
-// requirements PR-8, PR-9, PR-10; decisions PD-1, PD-3, PD-5).
+// requirements PR-8, PR-9, PR-10; decisions PD-1, PD-3, PD-5), and the library,
+// history and home page fixes (library-and-history-fixes LM-1; LR-1 to LR-4).
 //
 // The voice and inference services are msw stand-ins that answer as the approved
 // API contract defines. A catch-all handler answers every other request, so no
@@ -8,7 +9,7 @@
 // ============================================================================
 
 import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
-import { render, screen, fireEvent, waitFor } from '@testing-library/react';
+import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
 import userEvent from '@testing-library/user-event';
 import { rest } from 'msw';
 
@@ -303,3 +304,83 @@ describe('PM-4: voice upload (PD-1, PD-3)', () => {
     expect(await screen.findByText(/server error/i)).not.toHaveTextContent(/evaluat/i);
   });
 });
+
+describe('LM-1: generation history (LR-1)', () => {
+  // The history list the service returns stays empty, so every entry shown comes from the page
+  async function generateOnSpeechPage() {
+    openPage('/tts');
+    await waitForSpeechForm();
+    await generateSpeech();
+    await screen.findByTestId('audio-player-container');
+  }
+
+  it('LM-1.1: lists a generation once when its result is ready at once', async () => {
+    await generateOnSpeechPage();
+
+    expect(screen.getAllByTestId(/^history-item-/)).toHaveLength(1);
+  });
+
+  it('LM-1.2: lists a generation once when its result arrives after polling', async () => {
+    let statusChecks = 0;
+    server.use(
+      rest.post(`${INFERENCE}/inference/jobs/:jobId/infer`, (req, res, ctx) =>
+        res(ctx.json({ job_id: req.params.jobId, status: 'processing' }))
+      ),
+      rest.get(`${INFERENCE}/inference/jobs/:jobId/output`, (_req, res, ctx) => {
+        statusChecks += 1;
+        return res(ctx.json({ audio_bytes: 'UklGRg==', duration_seconds: 2 }));
+      })
+    );
+    await generateOnSpeechPage();
+
+    expect(statusChecks).toBe(1);
+    expect(screen.getAllByTestId(/^history-item-/)).toHaveLength(1);
+  });
+});
+
+describe('LM-1: voice library (LR-2, LR-3)', () => {
+  function detailLines(name: string) {
+    const details = screen.getByRole('heading', { name }).nextElementSibling;
+    return Array.from(details!.children).map(({ textContent }) => textContent);
+  }
+
+  it('LM-1.3: shows format, size and upload date only for a voice that has them', async () => {
+    openPage('/voices');
+    await screen.findByText(UPLOADED_VOICE.name);
+
+    const uploadDate = new Date(UPLOADED_VOICE.uploadedAt).toLocaleDateString();
+    expect(detailLines(UPLOADED_VOICE.name)).toEqual([
+      'Format: WAV',
+      'Size: 0.1 MB',
+      `Uploaded: ${uploadDate}`,
+    ]);
+    expect(detailLines(GOOGLE_VOICE.name)).toEqual([]);
+    expect(document.body).not.toHaveTextContent(/NaN|Invalid Date/);
+  });
+
+  it('LM-1.4: lists Google voices first, then uploads with the newest first', async () => {
+    const hindiVoice = { ...GOOGLE_VOICE, id: 'hi-IN-Neural2-A', name: 'Google Neural2-A (Hindi)' };
+    const oldest = { ...UPLOADED_VOICE, id: 'voice-1', name: 'Oldest', uploadedAt: '2026-11-11T10:00:00' };
+    const middle = { ...UPLOADED_VOICE, id: 'voice-2', name: 'Middle', uploadedAt: '2026-11-12T10:00:00' };
+    const newest = { ...UPLOADED_VOICE, id: 'voice-3', name: 'Newest', uploadedAt: '2026-11-13T10:00:00' };
+    voices = [middle, GOOGLE_VOICE, oldest, newest, hindiVoice];
+    openPage('/voices');
+
+    const heading = await screen.findByRole('heading', { name: 'My Voices' });
+    const names = within(heading.parentElement!)
+      .getAllByRole('heading', { level: 3 })
+      .map(({ textContent }) => textContent);
+    expect(names).toEqual([GOOGLE_VOICE.name, hindiVoice.name, 'Newest', 'Middle', 'Oldest']);
+  });
+});
+
+describe('LM-1: home page (LR-4)', () => {
+  it('LM-1.5: says which voices can be deleted and which cannot', async () => {
+    await openHomePage();
+
+    const answer = screen.getByRole('heading', { name: 'Delete voice?' }).nextElementSibling;
+    expect(answer).toHaveTextContent(/record.*upload/i);
+    expect(answer).toHaveTextContent(/Google voices cannot/i);
+    expect(answer).not.toHaveTextContent(/any voice/i);
+  });
+});
```

### GREEN: `lm2-green.diff`

```diff
diff --git a/frontend/src/App.tsx b/frontend/src/App.tsx
index 32c28bb..7e852b7 100644
--- a/frontend/src/App.tsx
+++ b/frontend/src/App.tsx
@@ -239,7 +239,7 @@ function HomePageContent({ onLogout }: { onLogout: () => void }) {
             <div>
               <h3 style={{ fontWeight: 'bold', color: '#1f2937', marginBottom: '8px' }}>Delete voice?</h3>
               <p style={{ fontSize: '14px', color: '#6b7280' }}>
-                Yes! Go to Voice Management → Click delete on any voice
+                You can delete voices you recorded or uploaded: Voice Management → Voice Library → Delete. Google voices cannot be deleted.
               </p>
             </div>
           </div>
diff --git a/frontend/src/components/VoiceLibrary.tsx b/frontend/src/components/VoiceLibrary.tsx
index 00a4857..8e44636 100644
--- a/frontend/src/components/VoiceLibrary.tsx
+++ b/frontend/src/components/VoiceLibrary.tsx
@@ -75,9 +75,10 @@ export function VoiceLibrary() {
     });
   };
 
-  const sortedVoices = [...voiceState.voices].sort(
-    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
-  );
+  // Google voices have no upload date. Counting them as the newest puts them first.
+  const uploadTime = (voice: Voice) =>
+    voice.uploadedAt ? new Date(voice.uploadedAt).getTime() : Number.MAX_SAFE_INTEGER;
+  const sortedVoices = [...voiceState.voices].sort((a, b) => uploadTime(b) - uploadTime(a));
 
   if (isLoading) {
     return <div className="p-4">Loading voices...</div>;
@@ -103,9 +104,13 @@ export function VoiceLibrary() {
               <div className="mb-2">
                 <h3 className="font-semibold">{voice.name}</h3>
                 <div className="text-sm text-gray-600 space-y-1 mt-2">
-                  <p>Format: {voice.format}</p>
-                  <p>Size: {(voice.fileSize / 1024 / 1024).toFixed(1)} MB</p>
-                  <p>Uploaded: {new Date(voice.uploadedAt).toLocaleDateString()}</p>
+                  {voice.format && <p>Format: {voice.format}</p>}
+                  {voice.fileSize !== undefined && (
+                    <p>Size: {(voice.fileSize / 1024 / 1024).toFixed(1)} MB</p>
+                  )}
+                  {voice.uploadedAt && (
+                    <p>Uploaded: {new Date(voice.uploadedAt).toLocaleDateString()}</p>
+                  )}
                 </div>
               </div>
 
diff --git a/frontend/src/context/TTSContext.tsx b/frontend/src/context/TTSContext.tsx
index 6ba9b87..6a3a2e0 100644
--- a/frontend/src/context/TTSContext.tsx
+++ b/frontend/src/context/TTSContext.tsx
@@ -48,7 +48,6 @@ function ttsReducer(state: TTSState, action: TTSAction): TTSState {
         ...state,
         isGenerating: false,
         currentGeneration: action.payload,
-        generationHistory: [action.payload, ...state.generationHistory],
       };
 
     case 'GENERATION_FAILED':
diff --git a/frontend/src/types/voice.ts b/frontend/src/types/voice.ts
index 4bd59f4..7cb619a 100644
--- a/frontend/src/types/voice.ts
+++ b/frontend/src/types/voice.ts
@@ -3,12 +3,13 @@ export type VoiceStatus = 'pending' | 'approved' | 'rejected';
 export interface Voice {
   id: string;
   name: string;
-  format: 'MP3' | 'WAV' | 'OGG';
+  // Google voices have no format, file size or upload date
+  format?: 'MP3' | 'WAV' | 'OGG';
   provider?: 'google' | 'azure' | 'elevenlabs';
   language?: string;
   duration: number;
-  fileSize: number;
-  uploadedAt: string;
+  fileSize?: number;
+  uploadedAt?: string;
   status: VoiceStatus;
   approvalScore: number | null;
 }
```

## Execution Steps

**RED (LM-1)**

1. Confirm that `git status --short` lists nothing outside `docs/.ai/library-and-history-fixes/`.
2. Save the RED diff to the session's temporary folder and apply it with `git apply`.
3. Run the fast check with `RUN=lm1-red`. Record the result in `Plan.md` and stop.

**GREEN (LM-2)**

1. Confirm that LM-1 is recorded as completed, and that only `page-content.spec.tsx` and `docs/.ai/library-and-history-fixes/` have changed.
2. Save the GREEN diff to the same folder and apply it with `git apply`.
3. Run the fast check with `RUN=lm2-green`, then the voice service tests. Record the results, with the LM-2 row as `Waiting — real browser run from the main session`.
4. The main session, not the implementation agent, does the [real browser run](#real-browser-run-lm-2-main-session-only) and records it. Only then is LM-2 completed.

## Acceptance / Completion Criteria

### RED

1. LM-1.1 to LM-1.5 fail for the reasons in [Expected Evidence](#expected-evidence), not for a setup problem.
2. The 346 existing tests pass, and type-check ends with exit code 0. No test is removed or skipped.
3. Only `page-content.spec.tsx` changed, apart from `docs/.ai/library-and-history-fixes/`.

### GREEN

1. LM-1.1 to LM-1.5 pass, with `page-content.spec.tsx` unchanged since RED.
2. The whole frontend suite passes: 351 passed, 0 failed. Type-check ends with exit code 0. M2.10.5, M2.10.6, M2.10.8 and M2.10.10 are unchanged.
3. The 11 voice service tests pass, with no change to their file or to the service.
4. In a real browser, one generation gives one history entry.
5. In the same browser, the library shows the five Google voices first with none of the three lines, then two uploaded voices, newest first, with all three. Only the uploaded voices have a Delete button.
6. In the same browser, the home page shows the new text.
7. Beyond the RED change, only the four GREEN files changed, apart from `docs/.ai/library-and-history-fixes/`.

## Verification

### Commands

#### Fast check (RED and GREEN)

Git Bash, from the repository root. It runs the whole frontend suite and type-check at the same time, in about 35 seconds. Set `LOGS` to the session's temporary folder, and `RUN` to `lm1-red` or `lm2-green`.

```bash
cd frontend
run() { name="$1"; shift; npx vitest --run "$@" > "$LOGS/$RUN-$name.log" 2>&1; echo "$name exit $?"; }
run voice-a tests/voice.spec.tsx -t "M2\.[1-7]:" &
run voice-b tests/voice.spec.tsx -t "M2\.(9|1[0-9]):" &
for t in page-content tts tts-provider-choice auth auth-api; do run "$t" "tests/$t.spec.tsx" & done
(npm run type-check > "$LOGS/$RUN-types.log" 2>&1; echo "type-check exit $?") &
wait
cd ..
grep -aE "Tests |FAIL" "$LOGS/$RUN"-*.log
ls frontend/tests/*.spec.tsx
git status --short
```

The two `voice` parts report each other's tests as skipped, because of the `-t` filter. Together they run all 72.

#### Voice service tests (GREEN)

```bash
.venv/Scripts/python -m pytest -q tests/test_voice_sample_persistence_red.py > "$LOGS/lm2-green-voice-service.log" 2>&1; echo "exit $?"
tail -1 "$LOGS/lm2-green-voice-service.log"
git diff --stat 8fcbd6d -- voice_narration tests
```

The last command must print nothing.

#### Real browser run (LM-2, main session only)

The three servers run as background tasks. `WORK` is the worktree and `CLONE` is a new folder `lm2-real-run` in the session's temporary folder. Set both in each command, as absolute paths. The services run from the clone, which has no `.env`, so no server touches the worktree's data, port 5432 or a paid service.

1. In PowerShell, `Get-NetTCPConnection -State Listen -LocalPort 5173,8002,8003 -ErrorAction SilentlyContinue` prints nothing. If a port is busy, stop and ask.
2. Make the scratch clone and a 3-second test WAV:

```bash
git clone -q "$WORK" "$CLONE" && cd "$CLONE"
"$WORK/.venv/Scripts/python" -c "
import math, struct, wave
w = wave.open('tone.wav', 'wb')
w.setparams((1, 2, 24000, 0, 'NONE', 'NONE'))
w.writeframes(b''.join(struct.pack('<h', int(9000 * math.sin(i * 2 * math.pi * 440 / 24000))) for i in range(72000)))
w.close()"
```

3. Start each server as its own background task, the voice service first:

```bash
cd "$CLONE" && "$WORK/.venv/Scripts/python" -m voice_narration.simple_voices
```

```bash
cd "$CLONE" && DATABASE_URL=sqlite:///./voice_storage/generations.db AUDIO_STORAGE_PATH=./voice_storage/audio INFERENCE_PROVIDER=mock "$WORK/.venv/Scripts/python" -m voice_narration.inference
```

```bash
cd "$WORK/frontend" && node node_modules/vite/bin/vite.js --port 5173 --strictPort
```

4. The inference service's output must say "Using mock provider". If not, stop. Then upload two voices, in this order:

```bash
curl -s -F "name=First upload" -F "file=@$CLONE/tone.wav" http://localhost:8002/voice/upload; echo
curl -s -F "name=Second upload" -F "file=@$CLONE/tone.wav" http://localhost:8002/voice/upload; echo
```

5. In the Claude desktop app's built-in browser, open `http://localhost:5173` and run:

```js
localStorage.setItem('auth_token', 'local'); localStorage.setItem('refresh_token', 'local');
```

6. Open `http://localhost:5173/` again. Check the text under "Delete voice?". Take a screenshot.
7. Open `http://localhost:5173/voices`, take a screenshot and run:

```js
[...document.querySelectorAll('.voice-library h3')].map((h) => ({ name: h.textContent, lines: [...h.nextElementSibling.children].map((p) => p.textContent), buttons: [...h.parentElement.parentElement.querySelectorAll('button')].map((b) => b.textContent) }));
```

8. Open `http://localhost:5173/tts`. Generation History says "No generations yet". Keep Google selected, enter "One entry check." and press Generate Speech once, with real input. When the audio player appears, do not reload. Take a screenshot and run:

```js
[...document.querySelectorAll('[data-testid^="history-item-"]')].map((e) => e.dataset.testid);
```

9. Remove both `localStorage` entries, stop the three background tasks, repeat step 1 to confirm the ports are free, and delete `CLONE`.

If a check cannot be done in the built-in browser, LM-2 is not complete: stop and ask.

### Affected Tests

- `page-content.spec.tsx` (24 after RED, 19 before) shows all the changed pages.
- `voice.spec.tsx` (72) shows the voice library. M2.10.5, M2.10.6, M2.10.8 and M2.10.10 protect the uploaded voices.
- `tts.spec.tsx` (83) and `tts-provider-choice.spec.tsx` (19) use the changed history code and voice type.
- `auth` and `auth-api` (73, 80) run because GREEN runs the full suite.
- `tests/test_voice_sample_persistence_red.py` (11) shows that the voice service is unchanged.

Found by searching `frontend/src` and `frontend/tests` for the two actions, the three voice fields and `types/voice`.

### Expected Evidence

Expected / Predicted — Not Yet Verified.

| Check | RED | GREEN |
| --- | --- | --- |
| `page-content` | 5 failed, 19 passed | 24 passed |
| `voice-a`, `voice-b` | 43 and 29 passed | 43 and 29 passed |
| Other four files | 255 passed | 255 passed |
| Total | 5 failed, 346 passed | 351 passed |
| Type-check | Exit code 0 | Exit code 0 |
| Voice service tests | Not run | 11 passed |

| Test | Why it fails in RED |
| --- | --- |
| LM-1.1, LM-1.2 | The generation is listed more than once |
| LM-1.3 | The Google voice's card shows the three lines with empty or invalid values |
| LM-1.4 | The voices are not listed in the required order |
| LM-1.5 | The answer still says "any voice", and does not name recorded and uploaded voices |

Real browser run: step 7 lists the five Google voices with no lines and only an Edit button, then "Second upload" and "First upload", each with three lines and a Delete button. Step 8 lists one entry.

- Preserved-behavior tests (expected to pass at RED): none. One check inside LM-1.3 already passes before the fix: the uploaded voice shows its three lines. It is not RED evidence. LM-1.3 fails at the next check, the Google voice.

### Planning-Time Dry Run

Run on 2026-12-26 in a clone outside the repository, at `8fcbd6d`. This is not milestone evidence.

| Command | Result |
| --- | --- |
| RED diff only: `npx vitest --run tests/page-content.spec.tsx` | 5 failed, 19 passed, with the reasons above |
| RED and GREEN diffs: the fast check | 351 passed (43, 29, 24, 83, 19, 73, 80), type-check exit code 0, in 33 seconds |
| RED and GREEN diffs: the voice service tests | 11 passed |
| Steps 2 to 4 on spare ports (18002, 18003), without the browser and the frontend server | Both uploads `201`. The list has five Google voices without the three values, then the two uploads. "Using mock provider". One generation answered `complete` at once. |
| LM-1.2 with a 2.5-second status answer, GREEN applied | 2 entries (IL1-2). With the alternative in IL1-2: 1 entry. |
| `git apply` of both diffs, taken from this document, on the clean clone | Applied. The five files are the same as the tested ones. |

Each part of GREEN was also broken on its own, with `page-content.spec.tsx` run each time. Exactly one test failed in every case:

| Broken part | Failing test |
| --- | --- |
| Ready at once: entry added twice, or not at all | LM-1.1 |
| After polling: entry added twice, or not at all | LM-1.2 |
| Format, size or upload line always shown (3 runs), or never shown (3 runs) | LM-1.3 |
| Google voices sorted by their missing date, or last | LM-1.4 |
| Uploads not sorted, or oldest first | LM-1.4 |
| Home page: old text, no Google sentence, or no sentence about your own voices | LM-1.5 |

Deferred to execution on this machine: the run in the built-in browser, because the planner does not have that browser. No failure was found that existed before this milestone.

## Risks

| Risk | Handling |
| --- | --- |
| A slow status answer can still give a double entry. | Your choice in IL1-2. The current service never needs polling. |
| The library knows a Google voice's place by its missing upload date. If the service ever gave Google voices a date, they would no longer come first. | LR-6 keeps the service's answers unchanged. |

No identity, role or ownership comparison is added. No new package or setting is added.

Code quality: no High finding. One Medium is kept: `VoiceLibrary` and `HomePageContent` are over 40 lines (SZ2). They were before, and splitting them is not part of this milestone.

## Pre-authorized Contingencies

None.

## Rollback / Recovery

Reverse the GREEN diff with `git apply -R`, then the RED diff.

## Explicitly Out of Scope

- The voice service and its responses (LR-6).
- The application guide (LM-3).
- The empty text of an entry that arrives after polling (Plan, Risks).

## Human Review

Status: RED executed — see Plan.md; GREEN executed, with the real browser run — see Plan.md. Approved by Avinash Srivastava on 2026-12-26, as written, including choices IL1-1 and IL1-2.
