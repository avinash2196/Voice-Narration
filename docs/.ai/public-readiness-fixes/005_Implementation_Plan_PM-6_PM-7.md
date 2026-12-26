# Implementation Plan

## Milestone

RED PM-6 (Play RED) and GREEN PM-7 (Play GREEN), in one paired plan (`docs/.ai/public-readiness-fixes/Plan.md`, Milestones: "One pair, one plan")

## Milestone Type

RED, then GREEN

## Review Summary

- **Behavior change:** Play plays the selected voice's stored sample. Google voices have no Play button. If a sample cannot be played, that voice's card says so.
- **Requirements covered:** PR-11; open decision PQ-1.
- **Files:** modified `frontend/tests/voice.spec.tsx` (RED); `frontend/src/components/VoiceLibrary.tsx` and `frontend/src/services/voiceApi.ts` (GREEN). None created or deleted.
- **Tests:** M2.11.1 and M2.11.2 updated, PM-6.1 and PM-6.2 added. They prove which sample is played, who has a Play button, and when the message shows.
- **Verification:** the frontend suite. Expected: RED 4 failed, 342 passed; GREEN 346 passed and type-check exit code 0. Then a real browser run.
- **Needs attention:** the choice for PQ-1 (IP6-1), choice IP6-2, and the first risk: a playing sample has no stop control.

## Authoritative References

| Document | Status |
| --- | --- |
| `docs/.ai/public-readiness-fixes/requirements.md` | Approved by Avinash Srivastava on 2026-12-25 |
| `docs/.ai/public-readiness-fixes/Plan.md` | Approved by Avinash Srivastava on 2026-12-25 |
| `001_Implementation_Plan_PM-1.md`, `002_Implementation_Plan_PM-2_PM-3.md`, `003_Implementation_Plan_PM-4.md` | Approved by Avinash Srivastava and executed on 2026-12-25 |
| `004_Implementation_Plan_PM-5.md` | Approved by Avinash Srivastava and executed on 2026-12-26 |
| `docs/.ai/chatterbox-original-app/API-Contract.md`, "Voice Sample (HTTP)" | Approved by Avinash Srivastava on 2026-11-13. Unchanged |

There is no product-level `docs/requirements.md` and no `docs/code-standards.md`.

## Carried-Forward Decisions

- Spies are restored after every test in `voice.spec.tsx` (IP1-4, `001_Implementation_Plan_PM-1.md`).

## Choices for Your Review

This section is added because PQ-1 was left to this plan.

| ID | Choice | Alternatives |
| --- | --- | --- |
| IP6-1 | **PQ-1, what the page shows when a sample cannot be played:** the text "This sample could not be played." on that voice's card. It goes away when Play is pressed again on any voice. | (b) A browser pop-up with the same text. (c) Nothing on the page, only a line in the browser console, as today for a failed rename or delete. |
| IP6-2 | The browser's audio player loads the sample address directly. This is the smallest change. | Download the sample first, with the login token, and then play it. The voice service does not check a token today, so this adds code with no effect now. The work in PR 11 may need it later. |

Choosing (b) or (c) changes PM-6.1, PM-6.2 and the GREEN code, so this plan would be revised first.

## Preconditions / Predecessor Evidence

- PM-5 is completed and committed as `909ecdb`: 344 passed, 0 failed, 0 skipped; type-check exit code 0 (`Plan.md`, PM-5 evidence).
- PM-6 and PM-7 are `Pending`, with no earlier Implementation Plan.
- The branch head is `21bcb4e` and the working tree was clean.
- No FOUNDATION is needed: Vitest, Testing Library and MSW are installed.

## Current Repository State

- `frontend/src/components/VoiceLibrary.tsx:66` plays a fixed built-in clip for every voice, and ignores any failure.
- `VoiceLibrary.tsx:94` already decides which voices are Google voices, to hide Delete. The Play button at `:108` does not use it.
- `VoiceLibrary.tsx:63` already pauses the previous sound when Play is pressed again.
- `voice_narration/simple_voices/application.py:184-198` serves the sample, or a 404 JSON error. Google voices never have a sample.
- `voice_narration/simple_voices/application.py:21-62` lists Google voices with `provider: "google"` and no format, size or upload date. The test's Google voice copies this.
- `frontend/tests/voice.spec.tsx:944-972` holds M2.11.1 and M2.11.2. They pass today with the built-in clip.

## Files in Scope

### Files to Create

None.

### Files to Modify

- RED: `frontend/tests/voice.spec.tsx`
- GREEN: `frontend/src/components/VoiceLibrary.tsx`, `frontend/src/services/voiceApi.ts`

### Files to Delete

None.

## Proposed Changes

### RED

In the `M2.11: Voice Playback` group of `voice.spec.tsx`:

- **Setup:** a Google voice, a voice list that holds it with the three uploaded voices, and `voiceCard(name)`, which finds one voice's card.
- **M2.11.1, updated and renamed:** every uploaded voice has a Play button, and the Google voice has none. Before, it only checked that some Play button exists.
- **M2.11.2, updated and renamed:** pressing Play on two voices plays each voice's own sample address. Before, it only checked that something plays.
- **PM-6.1, new:** a sample that cannot be played shows the message on that card only. Pressing Play again removes it.
- **PM-6.2, new:** a sample stopped by playing another voice is not reported as a failure, while a real failure still is. The interruption arrives after the second voice's failure, so the test fails if the GREEN check that ignores a replaced sample is missing.

Contract rules covered: the address (M2.11.2), and a sample the player cannot use, such as a 404 (PM-6.1, with a stand-in player). The `200` body and the 404 texts are the service's own behaviour, tested in the backend suite.

### GREEN

- `voiceApi.ts`: new `VoiceAPI.getSampleUrl(id: string): string`.
- `VoiceLibrary.tsx`:
  - `handlePlay` plays `getSampleUrl(voiceId)` instead of the built-in clip.
  - New state `unplayableVoiceId`. It is cleared on every press of Play, and set when the current sample fails. The failure is also logged, like the other failures in this file. A sample replaced by another one is ignored.
  - The card shows the message above the buttons.
  - The Play button is shown only for voices that are not Google voices.

## Proposed Code / Tests

### RED: `pm6-red.diff`

```diff
diff --git a/frontend/tests/voice.spec.tsx b/frontend/tests/voice.spec.tsx
index ec476d7..358cb7d 100644
--- a/frontend/tests/voice.spec.tsx
+++ b/frontend/tests/voice.spec.tsx
@@ -3,7 +3,7 @@
 // ============================================================================
 
 import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
-import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
+import { act, render, screen, fireEvent, waitFor, within } from '@testing-library/react';
 import userEvent from '@testing-library/user-event';
 import { useState } from 'react';
 import { rest } from 'msw';
@@ -941,31 +941,109 @@ describe('M2.10: Voice Library Display', () => {
 });
 
 describe('M2.11: Voice Playback', () => {
-  it('M2.11.1: should show play button for each voice', async () => {
+  // As the voice service lists its preloaded voices: no format, size or upload date
+  const googleVoice = {
+    id: 'en-US-Neural2-A',
+    name: 'Google Neural2-A (US English)',
+    provider: 'google',
+    language: 'en-US',
+    gender: 'Female',
+    approvalScore: 100,
+    status: 'approved',
+  };
+
+  beforeEach(() => {
     server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
+      rest.get('*/voices', (_req, res, ctx) => res(ctx.json({ data: [googleVoice, ...fixtures.mockVoices] })))
     );
-    
+  });
+
+  function voiceCard(name: string) {
+    const card = screen
+      .getAllByRole('button', { name: /edit/i })
+      .map((button) => button.parentElement!.parentElement!)
+      .find((element) => within(element).queryByRole('heading', { name }));
+    return within(card!);
+  }
+
+  it('M2.11.1: should show play button for each uploaded voice and none for Google voices', async () => {
     renderWithProviders(<VoiceLibrary />);
     
-    await waitFor(() => {
-      const playButtons = screen.getAllByRole('button', { name: /play/i });
-      expect(playButtons.length).toBeGreaterThan(0);
+    await screen.findByText(googleVoice.name);
+    for (const voice of fixtures.mockVoices) {
+      expect(voiceCard(voice.name).getByRole('button', { name: /play/i })).toBeInTheDocument();
+    }
+    expect(voiceCard(googleVoice.name).queryByRole('button', { name: /play/i })).not.toBeInTheDocument();
+  });
+
+  it("M2.11.2: should play the selected voice's stored sample when play button clicked", async () => {
+    const user = userEvent.setup();
+    const playedAddresses: string[] = [];
+    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockReturnValue(undefined);
+    vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLMediaElement) {
+      playedAddresses.push(this.src);
+      return Promise.resolve();
     });
+    
+    renderWithProviders(<VoiceLibrary />);
+    
+    await screen.findByText(fixtures.mockVoice1.name);
+    expect(playedAddresses).toEqual([]);
+    
+    await user.click(voiceCard(fixtures.mockVoice1.name).getByRole('button', { name: /play/i }));
+    await user.click(voiceCard(fixtures.mockVoice2.name).getByRole('button', { name: /play/i }));
+    
+    expect(playedAddresses).toEqual([
+      'http://localhost:8002/voices/voice-1/sample',
+      'http://localhost:8002/voices/voice-2/sample',
+    ]);
+  });
+
+  it('PM-6.1: should say when a sample cannot be played, until play is pressed again', async () => {
+    const user = userEvent.setup();
+    vi.spyOn(console, 'error').mockImplementation(() => {});
+    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockReturnValue(undefined);
+    vi.spyOn(HTMLMediaElement.prototype, 'play')
+      .mockRejectedValueOnce(new DOMException('No supported source was found', 'NotSupportedError'))
+      .mockResolvedValue(undefined);
+    
+    renderWithProviders(<VoiceLibrary />);
+    
+    await screen.findByText(fixtures.mockVoice1.name);
+    const card = voiceCard(fixtures.mockVoice1.name);
+    await user.click(card.getByRole('button', { name: /play/i }));
+    
+    expect(await card.findByRole('alert')).toHaveTextContent('This sample could not be played.');
+    expect(screen.getAllByRole('alert')).toHaveLength(1);
+    
+    await user.click(card.getByRole('button', { name: /play/i }));
+    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
   });
 
-  it('M2.11.2: should play audio when play button clicked', async () => {
+  it('PM-6.2: should not report a sample that was interrupted by playing another voice', async () => {
     const user = userEvent.setup();
-    const playSpy = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
+    vi.spyOn(console, 'error').mockImplementation(() => {});
+    let interruptFirst = () => {};
+    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockReturnValue(undefined);
+    vi.spyOn(HTMLMediaElement.prototype, 'play')
+      .mockImplementationOnce(() => new Promise((_resolve, reject) => {
+        // A browser rejects play() this way when another sample replaces this one
+        interruptFirst = () => reject(new DOMException('Interrupted by pause()', 'AbortError'));
+      }))
+      .mockRejectedValueOnce(new DOMException('No supported source was found', 'NotSupportedError'));
     
     renderWithProviders(<VoiceLibrary />);
     
-    const playButtons = await screen.findAllByRole('button', { name: /play/i });
-    expect(playSpy).not.toHaveBeenCalled();
+    await screen.findByText(fixtures.mockVoice1.name);
+    await user.click(voiceCard(fixtures.mockVoice1.name).getByRole('button', { name: /play/i }));
+    await user.click(voiceCard(fixtures.mockVoice2.name).getByRole('button', { name: /play/i }));
     
-    await user.click(playButtons[0]);
+    expect(await voiceCard(fixtures.mockVoice2.name).findByRole('alert')).toBeInTheDocument();
     
-    expect(playSpy).toHaveBeenCalledTimes(1);
+    // The interruption arrives last, so reporting it would move the message to the first voice
+    await act(async () => interruptFirst());
+    expect(voiceCard(fixtures.mockVoice2.name).getByRole('alert')).toBeInTheDocument();
+    expect(voiceCard(fixtures.mockVoice1.name).queryByRole('alert')).not.toBeInTheDocument();
   });
 });
 
```

### GREEN: `pm7-green.diff`

```diff
diff --git a/frontend/src/components/VoiceLibrary.tsx b/frontend/src/components/VoiceLibrary.tsx
index 2db2678..00a4857 100644
--- a/frontend/src/components/VoiceLibrary.tsx
+++ b/frontend/src/components/VoiceLibrary.tsx
@@ -6,6 +6,7 @@ import type { Voice } from '@/types/voice';
 
 export function VoiceLibrary() {
   const [isLoading, setIsLoading] = useState(false);
+  const [unplayableVoiceId, setUnplayableVoiceId] = useState<string | null>(null);
   const auth = useAuth();
   const { state: voiceState, dispatch: voiceDispatch } = useVoice();
   const playingVoiceRef = useRef<HTMLAudioElement | null>(null);
@@ -62,12 +63,16 @@ export function VoiceLibrary() {
     if (playingVoiceRef.current) {
       playingVoiceRef.current.pause();
     }
+    setUnplayableVoiceId(null);
 
-    const audio = new Audio(`data:audio/mp3;base64,SUQzBAAAAAAAI1NTVQAAAAAPAAADTmFtZQBUZXN0IEF1ZGlv`);
-    audio.play().catch(() => {
-      /* Silent fail for test environment */
-    });
+    const audio = new Audio(VoiceAPI.getSampleUrl(voiceId));
     playingVoiceRef.current = audio;
+    audio.play().catch((error) => {
+      // Starting another sample interrupts this one, which is not a failure
+      if (playingVoiceRef.current !== audio) return;
+      console.error('Failed to play voice sample:', error);
+      setUnplayableVoiceId(voiceId);
+    });
   };
 
   const sortedVoices = [...voiceState.voices].sort(
@@ -104,13 +109,21 @@ export function VoiceLibrary() {
                 </div>
               </div>
 
+              {unplayableVoiceId === voice.id && (
+                <p role="alert" className="text-sm text-red-600">
+                  This sample could not be played.
+                </p>
+              )}
+
               <div className="mt-3 flex gap-2">
-                <button
-                  onClick={() => handlePlay(voice.id)}
-                  className="flex-1 px-3 py-1 bg-blue-500 text-white text-sm rounded"
-                >
-                  Play
-                </button>
+                {!isSystemVoice && (
+                  <button
+                    onClick={() => handlePlay(voice.id)}
+                    className="flex-1 px-3 py-1 bg-blue-500 text-white text-sm rounded"
+                  >
+                    Play
+                  </button>
+                )}
                 <button
                   onClick={() => handleRename(voice)}
                   className="flex-1 px-3 py-1 bg-yellow-500 text-white text-sm rounded"
diff --git a/frontend/src/services/voiceApi.ts b/frontend/src/services/voiceApi.ts
index 4e44a87..88d779e 100644
--- a/frontend/src/services/voiceApi.ts
+++ b/frontend/src/services/voiceApi.ts
@@ -49,6 +49,10 @@ export class VoiceAPI {
     return response.json();
   }
 
+  static getSampleUrl(id: string): string {
+    return `${API_CONFIG.VOICE_SERVICE}/voices/${id}/sample`;
+  }
+
   static async deleteVoice(id: string, authToken: string): Promise<void> {
     const response = await fetch(`${API_CONFIG.VOICE_SERVICE}/voices/${id}`, {
       method: 'DELETE',
```

## Execution Steps

**RED (PM-6)**

1. Confirm that `git status --short` lists nothing outside `docs/.ai/public-readiness-fixes/`.
2. Save the RED diff to the session's temporary folder and apply it with `git apply`.
3. Run the fast check with `RUN=pm6-red`. Record the result in `Plan.md` and stop.

**GREEN (PM-7)**

1. Confirm that PM-6 is recorded as completed, and that only `voice.spec.tsx` and `docs/.ai/public-readiness-fixes/` have changed.
2. Save the GREEN diff to the same folder and apply it with `git apply`.
3. Run the fast check with `RUN=pm7-green`. Record the result, with the PM-7 row as `Waiting — real browser run from the main session`.
4. The main session, not the implementation agent, does the [real browser run](#real-browser-run-pm-7-main-session-only) and records it. Only then is PM-7 completed.

## Acceptance / Completion Criteria

### RED

1. M2.11.1, M2.11.2, PM-6.1 and PM-6.2 fail for the reasons in [Expected Evidence](#expected-evidence), not for a setup problem.
2. The other 342 frontend tests pass. None is removed or skipped.
3. Only `voice.spec.tsx` changed, apart from `docs/.ai/public-readiness-fixes/`.

### GREEN

1. The four tests pass, with `voice.spec.tsx` unchanged since RED.
2. The whole frontend suite passes: 346 passed, 0 failed. Type-check ends with exit code 0.
3. In a real browser, a WAV uploaded to the local voice service plays when Play is pressed. Google voices have no Play button.
4. In the same browser, a sample that no longer exists shows the message.
5. Beyond the RED change, only the two GREEN files changed, apart from `docs/.ai/public-readiness-fixes/`.

## Verification

### Commands

#### Fast check (RED and GREEN)

Git Bash, from the repository root. It runs the whole frontend suite and type-check at the same time, in about 30 seconds. Set `LOGS` to the session's temporary folder, and `RUN` to `pm6-red` or `pm7-green`.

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

#### Real browser run (PM-7, main session only)

Every command takes well under a minute. The three servers run as background tasks. `WORK` is the worktree and `CLONE` is a new folder `pm7-real-run` in the session's temporary folder. Set both in each command, as absolute paths. No server touches the worktree's data, port 5432 or a paid service.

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

4. Upload the WAV and note the `id` in the answer:

```bash
curl -s http://localhost:8003/inference/backends; echo
curl -s -F "name=Real Play check" -F "file=@$CLONE/tone.wav" http://localhost:8002/voice/upload
```

5. In the Claude desktop app's built-in browser, open `http://localhost:5173`, run the first script, then open `http://localhost:5173/voices` and run the second. The second one only records what the player does.

```js
localStorage.setItem('auth_token', 'local'); localStorage.setItem('refresh_token', 'local');
```

```js
window.played = []; const realPlay = HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play = function () { window.played.push(this); return realPlay.call(this); };
```

6. In the "My Voices" list, check that "Real Play check" has a Play button and that the five Google voices have none. Take a screenshot.
7. Press Play with a real click. After about 4 seconds, run:

```js
window.played.map((a) => ({ src: a.src, duration: a.duration, currentTime: a.currentTime, ended: a.ended, error: a.error && a.error.code }));
```

8. Delete the voice on the service only, with `curl -s -X DELETE http://localhost:8002/voices/<id>`. Do not reload the page. Press Play again and check the message on that card. Take a screenshot.
9. Remove both `localStorage` entries, stop the three background tasks, repeat step 1 to confirm the ports are free, and delete `CLONE`.

If the built-in browser cannot play the sound, PM-7 is not complete: stop and ask.

### Affected Tests

- `voice.spec.tsx` (72 after RED, 70 before) and `page-content.spec.tsx` (19) show the voice library.
- `tts`, `tts-provider-choice`, `auth` and `auth-api` (83, 19, 73, 80) do not use the changed files. They run because GREEN runs the full suite.

Found by searching `frontend/src` and `frontend/tests` for `VoiceLibrary` and `voiceApi`. The backend is not changed, so its suite is not run.

### Expected Evidence

Expected / Predicted — Not Yet Verified.

| Check | RED | GREEN |
| --- | --- | --- |
| `voice-a` | 43 passed | 43 passed |
| `voice-b` | 4 failed, 25 passed | 29 passed |
| Other five files | 274 passed | 274 passed |
| Total | 4 failed, 342 passed | 346 passed |
| Type-check | Exit code 0 | Exit code 0 |

| Test | Why it fails in RED |
| --- | --- |
| M2.11.1 | The Google voice has a Play button |
| M2.11.2 | The built-in `data:` clip is played instead of the two sample addresses |
| PM-6.1, PM-6.2 | No message is shown when a sample cannot be played |

Real browser run: one entry in step 7, with `src` ending in `/voices/<id>/sample`, `duration` 3, `currentTime` above 0, `ended` true and `error` null. The voice service log shows `200` for that address, and `404` after step 8.

- Preserved-behavior tests (expected to pass at RED): none

### Planning-Time Dry Run

Run on 2026-12-26 in clones outside the repository, at `21bcb4e`. This is not milestone evidence.

PM-6.2 was corrected after the first dry run. The first version still passed without the GREEN line `if (playingVoiceRef.current !== audio) return;`, as the main session measured. The rows marked "main session" are its results with the corrected test. The rows marked "before the correction" were not repeated: only PM-6.2 and one import changed since.

| Command | Result |
| --- | --- |
| RED diff only: the four M2.11 tests (main session) | 4 failed |
| RED and GREEN diffs: the four M2.11 tests and type-check (main session) | 4 passed, type-check exit code 0 |
| RED and GREEN diffs without the line above: the four M2.11 tests (main session) | PM-6.2 fails |
| RED diff only: `voice-b` (before the correction) | 4 failed, 25 passed, with the reasons above |
| RED and GREEN diffs: the fast check (before the correction) | 346 passed (43, 29, 19, 83, 19, 73, 80), type-check exit code 0, in 32 seconds |
| `python -m voice_narration.simple_voices` on a spare port, and the WAV uploaded with `curl` | `201`. The sample came back as `application/octet-stream`, byte for byte the same. |
| A small test page in headless Chrome, on another port, with `new Audio(<sample address>).play()` | The WAV started, with `duration` 3. A Google voice's address (404) failed with `NotSupportedError`. |
| `python -m voice_narration.inference` with the settings of step 3 | Started on port 8003 with the mock provider |
| `voice-a` with the RED diff only (before the correction) | 43 passed |
| `git apply --check` and `git apply` of both diffs, taken from this document, on a clean clone, repeated after the correction | Applied. The three files are the same as the ones the main session tested. Git warns about spaces on eight empty test lines, which match the style of that file. |

Deferred to execution on this machine: the run in the built-in browser, because the planner does not have that browser. No failure was found that existed before this milestone.

## Risks

| Risk | Handling |
| --- | --- |
| **No way to stop a sample.** It plays to its end, even after the user leaves the page or deletes the voice, unless Play is pressed on a voice. The code has always worked this way, but the built-in clip was not a real recording, so nobody would notice. | Not changed here: the Plan excludes pause controls. Stopping the sound on leaving the page would be a Plan change, if you want it. |
| The tests use a stand-in audio player. They prove the address, not the sound. | The real browser run. |
| Only WAV is checked in a real browser. Another format may not play in every browser. | The page then shows the message. |

No identity, role or ownership comparison is added. No new package or setting is added.

Code quality: no High finding. One Medium is kept: `VoiceLibrary` is over 40 lines (SZ2). It was before, and splitting it is not part of this milestone.

## Pre-authorized Contingencies

None.

## Rollback / Recovery

Reverse the GREEN diff with `git apply -R`, then the RED diff.

## Explicitly Out of Scope

- The voice service and its contract (PR-16).
- Pause, progress and seek controls.
- Lint (PM-8) and documents (PM-9).
- Left open for you: a new generation is listed twice; "NaN MB" and "Invalid Date" for Google voices; the home page says any voice can be deleted.

## Human Review

Status: Approved by Avinash Srivastava on 2026-12-26, with IP6-1 (a) and IP6-2 as written. RED and GREEN executed on 2026-12-26 — see `Plan.md`, PM-6 and PM-7 evidence.
