# Implementation Plan

## Milestone

PM-1 — Python packages and test repair (`docs/.ai/public-readiness-fixes/Plan.md`)

## Milestone Type

OTHER

## Review Summary

- **Behavior change:** none. Only a development package list and test files change.
- **Requirements covered:** PR-4, PR-13.
- **Files:** created none; modified `requirements-dev.txt`, `tests/test_real_model_inference.py`, `frontend/tests/mocks/tts-handlers.ts`, `frontend/tests/tts.spec.tsx`, `frontend/tests/voice.spec.tsx`; deleted none.
- **Tests:** none added; 56 repaired; 31 removed (30 frontend, 1 backend), exactly the PM-1 rows of the Plan's Tests Removed list.
- **Verification:** the full Python install, `pip check`, both suites, type-check. Expected: 100 backend tests pass with 0 failures; 342 frontend tests pass with 0 failures.
- **Needs attention:** the four choices IP1-1 to IP1-4, and two findings: 17 backend tests were already skipped and stay skipped, and several repaired speech tests check less than their titles say (Risks).

## Authoritative References

| Document | Status |
| --- | --- |
| `docs/.ai/public-readiness-fixes/requirements.md` | Approved by Avinash Srivastava on 2026-12-25 |
| `docs/.ai/public-readiness-fixes/Plan.md` | Approved by Avinash Srivastava on 2026-12-25, including the 48 test removals by name |
| `docs/.ai/chatterbox-original-app/API-Contract.md` | Approved by Avinash Srivastava on 2026-11-13. Unchanged; the test mocks are built from it |

There is no product-level `docs/requirements.md`, and no earlier Implementation Plan in this work item.

## Carried-Forward Decisions

None.

## Preconditions / Predecessor Evidence

- The predecessor is Plan approval, recorded in `Plan.md` Status. PM-1 is `Pending` in Execution Status.
- The working tree was inspected at `190a9d2`. The only uncommitted path is `docs/.ai/public-readiness-fixes/`, which is expected.

**Baseline, measured on the unmodified code in a copy outside the repository:**

| Check | Result |
| --- | --- |
| Packages | `requirements-dev.txt` resolves to 129 packages. Neither `google-cloud-texttospeech` nor `pytest-asyncio` is among them. |
| Backend without `pytest-asyncio` | 5 files fail to load: `'asyncio' not found in markers`. |
| Backend with it | 1 failed, 100 passed, 17 skipped. The failure is `test_production_inference_module_missing`. |
| Frontend | 372 tests: 282 passed, 90 failed (27 in `tts.spec.tsx`, 63 in `voice.spec.tsx`). |

The Plan's baseline says 6 backend files fail to load. Hypothesis: the sixth is `tests/test_enrollment_quality.py`, which needs `webrtcvad` from `requirements-evaluator.txt`; that file was installed for this measurement. It does not affect the milestone.

## Current Repository State

- `requirements-dev.txt:4` pins `pytest==9.1.1`; every line pins an exact version.
- `pytest.ini:2` uses `--strict-markers`, so an unknown `asyncio` marker stops a file from loading.
- `voice_narration/inference/production.py` does not define the names `tests/test_real_model_inference.py:105` imports.
- The speech page reads `/inference/backends` and `/inference/generations` on port 8003 and `/voices/approved` on port 8002 (`frontend/src/services/ttsApi.ts`). The mocks answer `/providers`, `/generations` and `/voices` on port 8003 (`frontend/tests/mocks/tts-handlers.ts`).
- The page offers only `google` and `chatterbox`, and shows the description text before ` (` as the name (`frontend/src/services/ttsApi.ts`, `getAvailableProviders`).
- `ProviderSelector.tsx` reloads the list whenever the choice changes, which replaces the radio button a test clicked.
- `frontend/tests/voice.spec.tsx:913` turns on fake timers. The test times out before line 939 restores them, so later tests hang.
- `VoiceLibrary.tsx` uses `window.prompt` to rename and `window.confirm` to delete, and shows each voice name as a level-3 heading, newest first.
- `VoiceRecorder.tsx` calls `onRecordingComplete` with the voice ID after the upload, not on Stop.
- `frontend/tsconfig.json` includes only `src`, so type-check does not cover the test files.

## Files in Scope

### Files to Create

None.

### Files to Modify

- `requirements-dev.txt`
- `tests/test_real_model_inference.py`
- `frontend/tests/mocks/tts-handlers.ts`
- `frontend/tests/tts.spec.tsx`
- `frontend/tests/voice.spec.tsx`

### Files to Delete

None.

## Proposed Changes

**1. `requirements-dev.txt`** — add `pytest-asyncio==1.5.0` and `google-cloud-texttospeech==2.38.0`.

**2. `tests/test_real_model_inference.py`** — remove `test_production_inference_module_missing`, with its class `TestRealModelInferenceRED` and section heading, which hold nothing else. Remove the lines about it from the file's opening comment.

**3. `frontend/tests/mocks/tts-handlers.ts`** — replace three mocks the app never calls with the three it does, in the contract's response shapes:

| Before | After | Contract section |
| --- | --- | --- |
| `GET :8003/generations` | `GET :8003/inference/generations` | Inference Generation History |
| `GET :8003/providers` | `GET :8003/inference/backends` | Inference Provider List |
| `GET :8003/voices` | `GET :8002/voices/approved` | Approved Voice List |

This repairs 23 tests with no change to the tests themselves.

**4. `frontend/tests/tts.spec.tsx`** — 4 tests:

| Test | Change |
| --- | --- |
| M3.3.1 | Expects Google and Chatterbox, and only those two choices |
| M3.3.2 | Expects both provider names |
| M3.3.3, M3.11.2 | Choose Chatterbox, then find the button again before checking it |

**5. `frontend/tests/voice.spec.tsx`**

- Remove 30 tests: M2.3.2, M2.3.5; M2.8.2, M2.8.4, M2.8.7; M2.9.1 to M2.9.8 with their now-empty group; M2.10.3, M2.10.4, M2.10.7; M2.11.3 to M2.11.9; M2.12.9; M2.13.5, M2.13.7, M2.13.8; M2.14.2, M2.14.3, M2.14.4.
- Removing M2.8.2 takes away the leaked fake timers. That alone repairs 12 tests: M2.10.1, M2.10.2, M2.11.1, M2.12.1, M2.12.5, M2.13.2, M2.13.6, M2.14.1, M2.14.5 to M2.14.8.
- Add an `afterEach` that restores all spies, and import `useState` for M2.13.1.
- Rewrite the body of 17 tests; their titles stay:

| Test | What it checks now |
| --- | --- |
| M2.2.4 | Stop keeps the recording and does not call back. Uploading it sends a non-empty recording and the name, then calls back with the voice ID. |
| M2.6.7 | The progress bar appears, then goes away. |
| M2.10.5, M2.10.6, M2.10.8 | Every voice's date, format and size is shown. |
| M2.10.9 | The empty message, using the address the app calls. |
| M2.10.10 | The exact order of the names, newest first. |
| M2.11.2 | Pressing Play starts playback once. |
| M2.12.2, M2.12.3 | Edit opens the browser prompt, filled with the current name. |
| M2.12.4 | The new name is shown after the service accepts it. |
| M2.12.6 | Delete asks for confirmation. |
| M2.12.7 | After confirming, the right voice is deleted and leaves the list. |
| M2.12.8 | After cancelling, no delete request is sent and all voices stay. |
| M2.13.1 | The list survives leaving and reopening the library, even when reloading fails. |
| M2.13.3 | The list has one voice fewer after a delete. |
| M2.13.4 | The new name replaces the old one, and the number of voices is unchanged. |

**Choices for you to accept or change:**

| ID | Choice | Reason | Alternative |
| --- | --- | --- | --- |
| IP1-1 | `google-cloud-texttospeech==2.38.0` | Newest release; marked Production/Stable and supports Python 3.13 ([PyPI](https://pypi.org/project/google-cloud-texttospeech/)). | An older 2.x release |
| IP1-2 | `pytest-asyncio==1.5.0` | Newest stable release; supports Python 3.13 and needs pytest 8.4 or later ([PyPI](https://pypi.org/project/pytest-asyncio/), [changelog](https://pytest-asyncio.readthedocs.io/en/stable/reference/changelog.html)). 2.0.0a1 is a pre-release. | 1.4.1.post1 |
| IP1-3 | All three voices in the speech mock are Google voices | With Google selected, the app lists only Google voices, and the tests expect all three. | Change the tests to expect one voice |
| IP1-4 | Spies are restored after every test in `voice.spec.tsx` | A failing test can no longer affect later ones, which is how M2.8.2 broke 12 others. | Restore inside each test, which is skipped when the test fails |

## Proposed Code / Tests

Each block is the complete diff for its file. Apply it with `git apply` from the repository root.

### `requirements-dev.txt`

```diff
diff --git a/requirements-dev.txt b/requirements-dev.txt
index abeac07..026fd09 100644
--- a/requirements-dev.txt
+++ b/requirements-dev.txt
@@ -2,6 +2,7 @@ fastapi==0.162.0
 uvicorn==0.54.0
 python-multipart==0.0.32
 pytest==9.1.1
+pytest-asyncio==1.5.0
 httpx==0.28.1
 psycopg[binary]==3.3.6
 SQLAlchemy==2.0.41
@@ -11,4 +12,5 @@ numpy==2.5.4
 av==19.0.2
 playwright==1.64.1
 chatterbox-tts==0.1.7
+google-cloud-texttospeech==2.38.0
 setuptools==80.10.2
```

### `tests/test_real_model_inference.py`

```diff
diff --git a/tests/test_real_model_inference.py b/tests/test_real_model_inference.py
index e2e9788..2089656 100644
--- a/tests/test_real_model_inference.py
+++ b/tests/test_real_model_inference.py
@@ -2,10 +2,9 @@
 M023 RED: Real-Model Inference Integration Test-First Structure
 
 This module establishes the test interface for production inference with real TTS models.
-- 1 RED test: Verifies production module exists (expected to FAIL until M024)
-- 7 GREEN stubs: Production implementation requirements (M024)
+- GREEN stubs: Production implementation requirements (M024)
 
-RED tests fail initially (no production code), GREEN tests skip (waiting for M024).
+GREEN tests skip (waiting for M024).
 M024 will implement voice_narration/inference/production.py to make tests pass.
 """
 
@@ -92,50 +91,6 @@ async def real_model_provider(model_config):
         pytest.skip("Production inference module not yet implemented (M024)")
 
 
-# ============================================================================
-# RED TEST: Module Verification
-# ============================================================================
-
-class TestRealModelInferenceRED:
-    """RED: Verify production inference module exists and has required interface.
-    
-    This test FAILS until M024 creates voice_narration/inference/production.py
-    """
-
-    def test_production_inference_module_missing(self):
-        """RED: Production inference module must exist with required exports.
-        
-        Expected: FAILS initially (ImportError)
-        Expected after M024: PASSES (module created)
-        """
-        try:
-            from voice_narration.inference.production import (
-                ProductionInferenceProvider,
-                pause_strength_to_duration,
-                safe_pace_range,
-                chunk_linguistically,
-                join_audio_chunks,
-            )
-
-            # Verify exports are callable
-            assert callable(ProductionInferenceProvider), \
-                "ProductionInferenceProvider must be a class"
-            assert callable(pause_strength_to_duration), \
-                "pause_strength_to_duration must be callable"
-            assert callable(safe_pace_range), \
-                "safe_pace_range must be callable"
-            assert callable(chunk_linguistically), \
-                "chunk_linguistically must be callable"
-            assert callable(join_audio_chunks), \
-                "join_audio_chunks must be callable"
-
-        except ImportError as e:
-            pytest.fail(
-                f"Production inference module missing. "
-                f"M024 must create voice_narration/inference/production.py: {e}"
-            )
-
-
 # ============================================================================
 # GREEN TEST STUBS: Pause & Pace Controls (R-EXP-001, FR-027)
 # ============================================================================
```

### `frontend/tests/mocks/tts-handlers.ts`

```diff
diff --git a/frontend/tests/mocks/tts-handlers.ts b/frontend/tests/mocks/tts-handlers.ts
index a253748..aa7e39d 100644
--- a/frontend/tests/mocks/tts-handlers.ts
+++ b/frontend/tests/mocks/tts-handlers.ts
@@ -6,6 +6,7 @@ import { rest } from 'msw';
 import { errorResponses, mockGeneration1, mockGenerationHistory, mockRateLimit } from '../fixtures/tts';
 
 const TTS_API_BASE_URL = 'http://localhost:8003';
+const VOICE_API_BASE_URL = 'http://localhost:8002';
 
 // ============================================================================
 // TTS SERVICE HANDLERS (Port 8003)
@@ -150,13 +151,27 @@ export const ttsHandlers = [
   }),
 
   // ========================================================================
-  // GET /generations - Get generation history
+  // GET /inference/generations - Generation history
+  // (API-Contract.md, Inference Generation History)
   // ========================================================================
-  rest.get(`${TTS_API_BASE_URL}/generations`, (req, res, ctx) => {
-    const page = Number(req.url.searchParams.get('page')) || 1;
-    const limit = Number(req.url.searchParams.get('limit')) || 10;
+  rest.get(`${TTS_API_BASE_URL}/inference/generations`, (req, res, ctx) => {
+    const skip = Number(req.url.searchParams.get('skip')) || 0;
+    const limit = Number(req.url.searchParams.get('limit')) || 20;
+    const entries = mockGenerationHistory.data.map((generation) => ({
+      job_id: generation.id,
+      text: generation.text,
+      voice_id: generation.voiceId,
+      duration_seconds: generation.audioDuration,
+      file_path: `./audio_storage/generations/${generation.id}.wav`,
+      format: 'wav',
+      status: 'complete',
+      created_at: generation.createdAt,
+    }));
 
-    return res(ctx.status(200), ctx.json(mockGenerationHistory));
+    return res(
+      ctx.status(200),
+      ctx.json({ items: entries.slice(skip, skip + limit), total: entries.length, skip, limit })
+    );
   }),
 
   // ========================================================================
@@ -177,63 +192,77 @@ export const ttsHandlers = [
   }),
 
   // ========================================================================
-  // GET /providers - Get available providers
+  // GET /inference/backends - Provider list
+  // (API-Contract.md, Inference Provider List)
   // ========================================================================
-  rest.get(`${TTS_API_BASE_URL}/providers`, (req, res, ctx) => {
+  rest.get(`${TTS_API_BASE_URL}/inference/backends`, (_req, res, ctx) => {
     return res(
       ctx.status(200),
-      ctx.json([
-        {
-          id: 'google',
-          name: 'Google Text-to-Speech',
-          available: true,
-          maxCharsPerRequest: 5000,
-        },
-        {
-          id: 'elevenlabs',
-          name: 'ElevenLabs',
-          available: true,
-          maxCharsPerRequest: 3000,
-        },
-        {
-          id: 'azure',
-          name: 'Azure Speech Services',
-          available: true,
-          maxCharsPerRequest: 5000,
-        },
-      ])
+      ctx.json({
+        backends: [
+          {
+            name: 'azure',
+            provider_class: 'AzureSpeechProvider',
+            description: 'Azure Cognitive Services Speech (requires AZURE_SPEECH_KEY + AZURE_SPEECH_REGION)',
+          },
+          {
+            name: 'chatterbox',
+            provider_class: 'ChatterboxClient',
+            description: 'Chatterbox voice cloning (deployed Cloud Run service)',
+          },
+          {
+            name: 'google',
+            provider_class: 'GoogleTextToSpeechProvider',
+            description: 'Google Cloud Text-to-Speech (requires GOOGLE_APPLICATION_CREDENTIALS)',
+          },
+          {
+            name: 'mock',
+            provider_class: 'MockInferenceProvider',
+            description: 'Deterministic mock for testing (no external deps)',
+          },
+        ],
+      })
     );
   }),
 
   // ========================================================================
-  // GET /voices - Get voices approved for TTS
+  // GET /voices/approved - Voices the TTS page offers, from the voice service
+  // (API-Contract.md, Approved Voice List)
   // ========================================================================
-  rest.get(`${TTS_API_BASE_URL}/voices`, (req, res, ctx) => {
+  rest.get(`${VOICE_API_BASE_URL}/voices/approved`, (_req, res, ctx) => {
     return res(
       ctx.status(200),
-      ctx.json([
-        {
-          id: 'voice-1',
-          name: 'Alex - Male',
-          language: 'en-US',
-          provider: 'google',
-          status: 'approved',
-        },
-        {
-          id: 'voice-2',
-          name: 'Samantha - Female',
-          language: 'en-US',
-          provider: 'elevenlabs',
-          status: 'approved',
-        },
-        {
-          id: 'voice-3',
-          name: 'Morgan - Neutral',
-          language: 'en-US',
-          provider: 'azure',
-          status: 'approved',
-        },
-      ])
+      ctx.json({
+        data: [
+          {
+            id: 'voice-1',
+            name: 'Alex - Male',
+            provider: 'google',
+            language: 'en-US',
+            gender: 'Male',
+            approvalScore: 100,
+            status: 'approved',
+          },
+          {
+            id: 'voice-2',
+            name: 'Samantha - Female',
+            provider: 'google',
+            language: 'en-US',
+            gender: 'Female',
+            approvalScore: 100,
+            status: 'approved',
+          },
+          {
+            id: 'voice-3',
+            name: 'Morgan - Neutral',
+            provider: 'google',
+            language: 'en-US',
+            gender: 'Neutral',
+            approvalScore: 100,
+            status: 'approved',
+          },
+        ],
+      })
     );
   }),
 ];
```

### `frontend/tests/tts.spec.tsx`

```diff
diff --git a/frontend/tests/tts.spec.tsx b/frontend/tests/tts.spec.tsx
index 13dbec6..4b14cc3 100644
--- a/frontend/tests/tts.spec.tsx
+++ b/frontend/tests/tts.spec.tsx
@@ -246,15 +246,17 @@ describe('M3.3: Provider Selection', () => {
     await waitFor(() => {
       expect(screen.getByTestId('provider-selector-container')).toBeInTheDocument();
     });
-    expect(screen.getByText('Google Text-to-Speech')).toBeInTheDocument();
-    expect(screen.getByText('ElevenLabs')).toBeInTheDocument();
-    expect(screen.getByText('Azure Speech Services')).toBeInTheDocument();
+    expect(screen.getByText('Google Cloud Text-to-Speech')).toBeInTheDocument();
+    expect(screen.getByText('Chatterbox voice cloning')).toBeInTheDocument();
+    // The service also lists azure and mock, which a generation cannot name
+    expect(screen.getAllByRole('radio')).toHaveLength(2);
   });
 
   it('M3.3.2: should show provider name for each option', async () => {
     renderWithProvider(<ProviderSelector />);
     await waitFor(() => {
-      expect(screen.getByText('Google Text-to-Speech')).toBeInTheDocument();
+      expect(screen.getByText('Google Cloud Text-to-Speech')).toBeInTheDocument();
+      expect(screen.getByText('Chatterbox voice cloning')).toBeInTheDocument();
     });
     // No provider shows a "Max 5000 chars/request" label (COA-17)
     expect(screen.queryAllByText(/Max \d+ chars\/request/)).toHaveLength(0);
@@ -269,9 +271,11 @@ describe('M3.3: Provider Selection', () => {
       expect(googleRadio).toBeInTheDocument();
     });
     
-    const elevenlabsRadio = screen.getByTestId('provider-radio-elevenlabs');
-    await user.click(elevenlabsRadio);
-    expect(elevenlabsRadio).toBeChecked();
+    await user.click(screen.getByTestId('provider-radio-chatterbox'));
+    // The selector reloads the provider list after a choice, so look the option up again
+    await waitFor(() => {
+      expect(screen.getByTestId('provider-radio-chatterbox')).toBeChecked();
+    });
   });
 
   it('M3.3.4: should disable unavailable providers', async () => {
@@ -895,9 +899,11 @@ describe('M3.11: State Management', () => {
     });
     
     // Select provider
-    const elevenlabsRadio = screen.getByTestId('provider-radio-elevenlabs');
-    await user.click(elevenlabsRadio);
-    expect(elevenlabsRadio).toBeChecked();
+    await user.click(screen.getByTestId('provider-radio-chatterbox'));
+    // The selector reloads the provider list after a choice, so look the option up again
+    await waitFor(() => {
+      expect(screen.getByTestId('provider-radio-chatterbox')).toBeChecked();
+    });
   });
 
   it('M3.11.3: should persist generation history in context', async () => {
```

### `frontend/tests/voice.spec.tsx`

```diff
diff --git a/frontend/tests/voice.spec.tsx b/frontend/tests/voice.spec.tsx
index 7542fdd..3bdbab1 100644
--- a/frontend/tests/voice.spec.tsx
+++ b/frontend/tests/voice.spec.tsx
@@ -5,6 +5,7 @@
 import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
 import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
 import userEvent from '@testing-library/user-event';
+import { useState } from 'react';
 import { rest } from 'msw';
 
 // Import handlers
@@ -37,6 +38,11 @@ beforeEach(() => {
   });
 });
 
+// Restore spies here, so that a failing test cannot leave one on for the tests after it
+afterEach(() => {
+  vi.restoreAllMocks();
+});
+
 // Helper function to render components with required providers
 function renderWithProviders(component: React.ReactElement, { initialAuthState = null } = {}) {
   let authContextValue = {
@@ -216,8 +222,12 @@ describe('M2.2: Recording Controls', () => {
   it('M2.2.4: should stop recording and save blob on Stop button click', async () => {
     const user = userEvent.setup();
     const onComplete = vi.fn();
+    const fetchSpy = vi.spyOn(globalThis, 'fetch');
     const mockGetUserMedia = vi.spyOn(navigator.mediaDevices, 'getUserMedia');
     mockGetUserMedia.mockResolvedValueOnce(fixtures.mockMediaStream);
+    server.use(
+      rest.post('*/voice/upload', (_req, res, ctx) => res(ctx.status(201), ctx.json({ id: 'voice-recorded' })))
+    );
     
     renderWithProviders(<VoiceRecorder onRecordingComplete={onComplete} />);
     
@@ -227,11 +237,22 @@ describe('M2.2: Recording Controls', () => {
     const stopButton = await screen.findByRole('button', { name: /stop/i });
     await user.click(stopButton);
     
+    // Stop keeps the recording; the callback waits for its upload
+    expect(await screen.findByRole('heading', { name: /recording ready/i })).toBeInTheDocument();
+    expect(onComplete).not.toHaveBeenCalled();
+    
+    await user.type(screen.getByPlaceholderText(/enter voice name/i), 'My recording');
+    await user.click(screen.getByRole('button', { name: /upload recording/i }));
+    
     await waitFor(() => {
-      expect(onComplete).toHaveBeenCalledWith(expect.any(Blob));
+      expect(onComplete).toHaveBeenCalledWith('voice-recorded');
     });
     
-    mockGetUserMedia.mockRestore();
+    const uploadedForm = fetchSpy.mock.calls[0][1]?.body as FormData;
+    const savedBlob = uploadedForm.get('file');
+    expect(savedBlob).toBeInstanceOf(Blob);
+    expect((savedBlob as Blob).size).toBeGreaterThan(0);
+    expect(uploadedForm.get('name')).toBe('My recording');
   });
 
   it('M2.2.5: should disable controls during permission request', async () => {
@@ -286,27 +307,6 @@ describe('M2.3: Waveform Visualization', () => {
     mockGetUserMedia.mockRestore();
   });
 
-  it('M2.3.2: should animate waveform during recording', async () => {
-    const user = userEvent.setup();
-    const mockGetUserMedia = vi.spyOn(navigator.mediaDevices, 'getUserMedia');
-    mockGetUserMedia.mockResolvedValueOnce(fixtures.mockMediaStream);
-    
-    const { rerender } = renderWithProviders(<VoiceRecorder onRecordingComplete={vi.fn()} />);
-    
-    const startButton = screen.getByRole('button', { name: /start|record/i });
-    await user.click(startButton);
-    
-    const canvas = await screen.findByTestId('waveform-canvas');
-    const ctx = canvas.getContext('2d');
-    const drawSpy = vi.spyOn(ctx!, 'fillRect');
-    
-    // Canvas should be actively drawing
-    expect(canvas.width).toBeGreaterThan(0);
-    expect(canvas.height).toBeGreaterThan(0);
-    
-    mockGetUserMedia.mockRestore();
-  });
-
   it('M2.3.3: should show frequency data accurately', async () => {
     const user = userEvent.setup();
     const mockGetUserMedia = vi.spyOn(navigator.mediaDevices, 'getUserMedia');
@@ -340,25 +340,6 @@ describe('M2.3: Waveform Visualization', () => {
     
     mockGetUserMedia.mockRestore();
   });
-
-  it('M2.3.5: should freeze waveform after stop', async () => {
-    const user = userEvent.setup();
-    const mockGetUserMedia = vi.spyOn(navigator.mediaDevices, 'getUserMedia');
-    mockGetUserMedia.mockResolvedValueOnce(fixtures.mockMediaStream);
-    
-    renderWithProviders(<VoiceRecorder onRecordingComplete={vi.fn()} />);
-    
-    const startButton = screen.getByRole('button', { name: /start|record/i });
-    await user.click(startButton);
-    
-    const stopButton = await screen.findByRole('button', { name: /stop/i });
-    await user.click(stopButton);
-    
-    const canvas = screen.getByTestId('waveform-canvas');
-    expect(canvas).toHaveClass('frozen');
-    
-    mockGetUserMedia.mockRestore();
-  });
 });
 
 describe('M2.4: File Selection & Preview', () => {
@@ -695,9 +676,11 @@ describe('M2.6: Upload Progress Tracking', () => {
     const uploadButton = screen.getByRole('button', { name: /upload|save/i });
     await user.click(uploadButton);
     
+    expect(await screen.findByRole('progressbar')).toBeInTheDocument();
+    
     await waitFor(() => {
-      expect(screen.getByRole('progressbar')).not.toBeInTheDocument();
-    }, { timeout: 5000 });
+      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
+    }, { timeout: 3000 });
   });
 });
 
@@ -909,36 +892,6 @@ describe('M2.8: Quality Evaluation Polling', () => {
     });
   });
 
-  it('M2.8.2: should poll every 2 seconds during evaluation', async () => {
-    vi.useFakeTimers();
-    const user = userEvent.setup();
-    const pollSpy = vi.fn();
-    
-    server.use(
-      rest.get('*/evaluate/voice/:id/poll', (req, res, ctx) => {
-        pollSpy();
-        return res(ctx.json({ status: 'evaluating', progress: 50 }));
-      })
-    );
-    
-    renderWithProviders(<VoiceUpload />);
-    
-    const fileInput = screen.getByLabelText(/upload|select file/i) as HTMLInputElement;
-    const file = new File(['audio'], 'test.mp3', { type: 'audio/mpeg' });
-    
-    await user.upload(fileInput, file);
-    const uploadButton = screen.getByRole('button', { name: /upload|save/i });
-    await user.click(uploadButton);
-    
-    vi.advanceTimersByTime(2000);
-    expect(pollSpy).toHaveBeenCalledTimes(2);
-    
-    vi.advanceTimersByTime(2000);
-    expect(pollSpy).toHaveBeenCalledTimes(3);
-    
-    vi.useRealTimers();
-  });
-
   it('M2.8.3: should stop polling when status is ready', async () => {
     const user = userEvent.setup();
     const pollSpy = vi.fn();
@@ -970,31 +923,6 @@ describe('M2.8: Quality Evaluation Polling', () => {
     expect(pollSpy.mock.calls.length).toBe(initialCallCount);
   });
 
-  it('M2.8.4: should timeout after 300 poll attempts', async () => {
-    const user = userEvent.setup();
-    const pollSpy = vi.fn();
-    
-    server.use(
-      rest.get('*/evaluate/voice/:id/poll', (req, res, ctx) => {
-        pollSpy();
-        return res(ctx.json({ status: 'evaluating', progress: 50 }));
-      })
-    );
-    
-    renderWithProviders(<VoiceUpload />);
-    
-    const fileInput = screen.getByLabelText(/upload|select file/i) as HTMLInputElement;
-    const file = new File(['audio'], 'test.mp3', { type: 'audio/mpeg' });
-    
-    await user.upload(fileInput, file);
-    const uploadButton = screen.getByRole('button', { name: /upload|save/i });
-    await user.click(uploadButton);
-    
-    await waitFor(() => {
-      expect(screen.getByText(/timeout|took too long|evaluation timeout/i)).toBeInTheDocument();
-    }, { timeout: 3000 });
-  });
-
   it('M2.8.5: should show "Evaluating..." status during polling', async () => {
     const user = userEvent.setup();
     server.use(
@@ -1035,26 +963,6 @@ describe('M2.8: Quality Evaluation Polling', () => {
     });
   });
 
-  it('M2.8.7: should handle polling error gracefully', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/evaluate/voice/:id/poll', (_req, res, ctx) => res(ctx.status(500), ctx.json({ error: 'Evaluation failed' })))
-    );
-    
-    renderWithProviders(<VoiceUpload />);
-    
-    const fileInput = screen.getByLabelText(/upload|select file/i) as HTMLInputElement;
-    const file = new File(['audio'], 'test.mp3', { type: 'audio/mpeg' });
-    
-    await user.upload(fileInput, file);
-    const uploadButton = screen.getByRole('button', { name: /upload|save/i });
-    await user.click(uploadButton);
-    
-    await waitFor(() => {
-      expect(screen.getByText(/evaluation failed|error|500/i)).toBeInTheDocument();
-    });
-  });
-
   it('M2.8.8: should allow user to cancel polling', async () => {
     const user = userEvent.setup();
     server.use(
@@ -1079,177 +987,6 @@ describe('M2.8: Quality Evaluation Polling', () => {
   });
 });
 
-describe('M2.9: Voice Approval Workflow', () => {
-  it('M2.9.1: should show score after evaluation complete', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/evaluate/voice/:id/poll', (_req, res, ctx) => res(ctx.json({ status: 'ready', score: 85 })))
-    );
-    
-    renderWithProviders(<VoiceUpload />);
-    
-    const fileInput = screen.getByLabelText(/upload|select file/i) as HTMLInputElement;
-    const file = new File(['audio'], 'test.mp3', { type: 'audio/mpeg' });
-    
-    await user.upload(fileInput, file);
-    const uploadButton = screen.getByRole('button', { name: /upload|save/i });
-    await user.click(uploadButton);
-    
-    await waitFor(() => {
-      expect(screen.getByText(/85|score.*85/i)).toBeInTheDocument();
-    });
-  });
-
-  it('M2.9.2: should show feedback message with score', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/evaluate/voice/:id/poll', (_req, res, ctx) => res(ctx.json({ status: 'ready', score: 75 })))
-    );
-    
-    renderWithProviders(<VoiceUpload />);
-    
-    const fileInput = screen.getByLabelText(/upload|select file/i) as HTMLInputElement;
-    const file = new File(['audio'], 'test.mp3', { type: 'audio/mpeg' });
-    
-    await user.upload(fileInput, file);
-    const uploadButton = screen.getByRole('button', { name: /upload|save/i });
-    await user.click(uploadButton);
-    
-    await waitFor(() => {
-      expect(screen.getByText(/good|excellent|feedback/i)).toBeInTheDocument();
-    });
-  });
-
-  it('M2.9.3: should auto-approve when score >= 60', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/evaluate/voice/:id/poll', (_req, res, ctx) => res(ctx.json({ status: 'ready', score: 70 })))
-    );
-    
-    renderWithProviders(<VoiceUpload />);
-    
-    const fileInput = screen.getByLabelText(/upload|select file/i) as HTMLInputElement;
-    const file = new File(['audio'], 'test.mp3', { type: 'audio/mpeg' });
-    
-    await user.upload(fileInput, file);
-    const uploadButton = screen.getByRole('button', { name: /upload|save/i });
-    await user.click(uploadButton);
-    
-    await waitFor(() => {
-      expect(screen.getByText(/approved|accepted|added to library/i)).toBeInTheDocument();
-    });
-  });
-
-  it('M2.9.4: should auto-reject when score < 60', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/evaluate/voice/:id/poll', (_req, res, ctx) => res(ctx.json({ status: 'ready', score: 45 })))
-    );
-    
-    renderWithProviders(<VoiceUpload />);
-    
-    const fileInput = screen.getByLabelText(/upload|select file/i) as HTMLInputElement;
-    const file = new File(['audio'], 'test.mp3', { type: 'audio/mpeg' });
-    
-    await user.upload(fileInput, file);
-    const uploadButton = screen.getByRole('button', { name: /upload|save/i });
-    await user.click(uploadButton);
-    
-    await waitFor(() => {
-      expect(screen.getByText(/rejected|not approved|quality too low/i)).toBeInTheDocument();
-    });
-  });
-
-  it('M2.9.5: should show approval status badge', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/evaluate/voice/:id/poll', (_req, res, ctx) => res(ctx.json({ status: 'ready', score: 75 })))
-    );
-    
-    renderWithProviders(<VoiceUpload />);
-    
-    const fileInput = screen.getByLabelText(/upload|select file/i) as HTMLInputElement;
-    const file = new File(['audio'], 'test.mp3', { type: 'audio/mpeg' });
-    
-    await user.upload(fileInput, file);
-    const uploadButton = screen.getByRole('button', { name: /upload|save/i });
-    await user.click(uploadButton);
-    
-    await waitFor(() => {
-      expect(screen.getByTestId('approval-badge')).toBeInTheDocument();
-    });
-  });
-
-  it('M2.9.6: should allow user to manually approve voice', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/evaluate/voice/:id/poll', (_req, res, ctx) => res(ctx.json({ status: 'ready', score: 50 })))
-    );
-    
-    renderWithProviders(<VoiceUpload />);
-    
-    const fileInput = screen.getByLabelText(/upload|select file/i) as HTMLInputElement;
-    const file = new File(['audio'], 'test.mp3', { type: 'audio/mpeg' });
-    
-    await user.upload(fileInput, file);
-    const uploadButton = screen.getByRole('button', { name: /upload|save/i });
-    await user.click(uploadButton);
-    
-    const approveButton = await screen.findByRole('button', { name: /approve|accept|confirm/i });
-    await user.click(approveButton);
-    
-    await waitFor(() => {
-      expect(screen.getByText(/approved|accepted/i)).toBeInTheDocument();
-    });
-  });
-
-  it('M2.9.7: should allow user to manually reject voice', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/evaluate/voice/:id/poll', (_req, res, ctx) => res(ctx.json({ status: 'ready', score: 50 })))
-    );
-    
-    renderWithProviders(<VoiceUpload />);
-    
-    const fileInput = screen.getByLabelText(/upload|select file/i) as HTMLInputElement;
-    const file = new File(['audio'], 'test.mp3', { type: 'audio/mpeg' });
-    
-    await user.upload(fileInput, file);
-    const uploadButton = screen.getByRole('button', { name: /upload|save/i });
-    await user.click(uploadButton);
-    
-    const rejectButton = await screen.findByRole('button', { name: /reject|decline|discard/i });
-    await user.click(rejectButton);
-    
-    await waitFor(() => {
-      expect(screen.getByText(/rejected|discarded/i)).toBeInTheDocument();
-    });
-  });
-
-  it('M2.9.8: should show rejection reason field when rejecting', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/evaluate/voice/:id/poll', (_req, res, ctx) => res(ctx.json({ status: 'ready', score: 50 })))
-    );
-    
-    renderWithProviders(<VoiceUpload />);
-    
-    const fileInput = screen.getByLabelText(/upload|select file/i) as HTMLInputElement;
-    const file = new File(['audio'], 'test.mp3', { type: 'audio/mpeg' });
-    
-    await user.upload(fileInput, file);
-    const uploadButton = screen.getByRole('button', { name: /upload|save/i });
-    await user.click(uploadButton);
-    
-    const rejectButton = await screen.findByRole('button', { name: /reject|decline|discard/i });
-    await user.click(rejectButton);
-    
-    await waitFor(() => {
-      expect(screen.getByText(/reason|feedback|notes/i)).toBeInTheDocument();
-    });
-  });
-});
-
 describe('M2.10: Voice Library Display', () => {
   it('M2.10.1: should fetch and display all user voices', async () => {
     server.use(
@@ -1277,101 +1014,64 @@ describe('M2.10: Voice Library Display', () => {
     });
   });
 
-  it('M2.10.3: should display voice status (approved/pending/rejected)', async () => {
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
-    );
-    
-    renderWithProviders(<VoiceLibrary />);
-    
-    await waitFor(() => {
-      expect(screen.getByText(/approved|pending|rejected/i)).toBeInTheDocument();
-    });
-  });
-
-  it('M2.10.4: should display approval score when available', async () => {
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
-    );
-    
-    renderWithProviders(<VoiceLibrary />);
-    
-    await waitFor(() => {
-      expect(screen.queryByText(/\d{1,3}\/100|score/i)).toBeInTheDocument();
-    });
-  });
-
   it('M2.10.5: should display upload date for each voice', async () => {
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
-    );
-    
     renderWithProviders(<VoiceLibrary />);
     
+    // One date per voice, in the order shown
+    const expectedDates = [fixtures.mockVoice3, fixtures.mockVoice1, fixtures.mockVoice2].map(
+      (voice) => `Uploaded: ${new Date(voice.uploadedAt).toLocaleDateString()}`
+    );
+    
     await waitFor(() => {
-      expect(screen.queryByText(/\d{1,2}\/\d{1,2}\/\d{4}|jan|feb|mar/i)).toBeInTheDocument();
+      const shownDates = screen.getAllByText(/^Uploaded: /).map((element) => element.textContent);
+      expect(shownDates).toEqual(expectedDates);
     });
   });
 
   it('M2.10.6: should display audio format (MP3/WAV/OGG)', async () => {
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
-    );
-    
-    renderWithProviders(<VoiceLibrary />);
-    
-    await waitFor(() => {
-      expect(screen.queryByText(/MP3|WAV|OGG/i)).toBeInTheDocument();
-    });
-  });
-
-  it('M2.10.7: should display audio duration', async () => {
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
-    );
-    
     renderWithProviders(<VoiceLibrary />);
     
     await waitFor(() => {
-      expect(screen.queryByText(/\d+:\d{2}/)).toBeInTheDocument();
+      expect(screen.getByText('Format: MP3')).toBeInTheDocument();
+      expect(screen.getByText('Format: WAV')).toBeInTheDocument();
+      expect(screen.getByText('Format: OGG')).toBeInTheDocument();
     });
   });
 
   it('M2.10.8: should display file size', async () => {
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
-    );
-    
     renderWithProviders(<VoiceLibrary />);
     
+    // 7200000, 14400000 and 3600000 bytes
     await waitFor(() => {
-      expect(screen.queryByText(/MB|KB|bytes/i)).toBeInTheDocument();
+      expect(screen.getByText('Size: 6.9 MB')).toBeInTheDocument();
+      expect(screen.getByText('Size: 13.7 MB')).toBeInTheDocument();
+      expect(screen.getByText('Size: 3.4 MB')).toBeInTheDocument();
     });
   });
 
   it('M2.10.9: should show empty state when no voices exist', async () => {
     server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: [] })))
+      rest.get('*/voices', (_req, res, ctx) => res(ctx.json({ data: [] })))
     );
     
     renderWithProviders(<VoiceLibrary />);
     
     await waitFor(() => {
-      expect(screen.getByText(/no voices|empty|get started/i)).toBeInTheDocument();
+      expect(screen.getByText(/no voices yet.*get started/i)).toBeInTheDocument();
     });
   });
 
   it('M2.10.10: should sort voices by upload date (newest first)', async () => {
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
-    );
-    
     renderWithProviders(<VoiceLibrary />);
     
+    // Uploaded at 11:00, 10:00 and 09:00; the service lists them in another order
     await waitFor(() => {
-      const voiceElements = screen.getAllByTestId(/voice-item-/);
-      // Verify newest voice appears first
-      expect(voiceElements[0]).toHaveTextContent(fixtures.mockVoices[fixtures.mockVoices.length - 1].name);
+      const names = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
+      expect(names).toEqual([
+        fixtures.mockVoice3.name,
+        fixtures.mockVoice1.name,
+        fixtures.mockVoice2.name,
+      ]);
     });
   });
 });
@@ -1392,142 +1092,16 @@ describe('M2.11: Voice Playback', () => {
 
   it('M2.11.2: should play audio when play button clicked', async () => {
     const user = userEvent.setup();
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
-    );
+    const playSpy = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
     
     renderWithProviders(<VoiceLibrary />);
     
     const playButtons = await screen.findAllByRole('button', { name: /play/i });
-    await user.click(playButtons[0]);
-    
-    await waitFor(() => {
-      expect(screen.getByTestId('audio-player')).toHaveProperty('playing', true);
-    });
-  });
-
-  it('M2.11.3: should show pause button during playback', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
-    );
-    
-    renderWithProviders(<VoiceLibrary />);
-    
-    const playButtons = await screen.findAllByRole('button', { name: /play/i });
-    await user.click(playButtons[0]);
-    
-    await waitFor(() => {
-      expect(screen.getByRole('button', { name: /pause/i })).toBeInTheDocument();
-    });
-  });
-
-  it('M2.11.4: should pause audio when pause button clicked', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
-    );
-    
-    renderWithProviders(<VoiceLibrary />);
-    
-    const playButtons = await screen.findAllByRole('button', { name: /play/i });
-    await user.click(playButtons[0]);
-    
-    const pauseButton = await screen.findByRole('button', { name: /pause/i });
-    await user.click(pauseButton);
-    
-    expect(pauseButton).not.toBeInTheDocument();
-  });
-
-  it('M2.11.5: should resume audio when play clicked after pause', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
-    );
+    expect(playSpy).not.toHaveBeenCalled();
     
-    renderWithProviders(<VoiceLibrary />);
-    
-    const playButtons = await screen.findAllByRole('button', { name: /play/i });
     await user.click(playButtons[0]);
     
-    const pauseButton = await screen.findByRole('button', { name: /pause/i });
-    await user.click(pauseButton);
-    
-    const resumeButton = screen.getByRole('button', { name: /play|resume/i });
-    await user.click(resumeButton);
-    
-    expect(screen.getByRole('button', { name: /pause/i })).toBeInTheDocument();
-  });
-
-  it('M2.11.6: should show playback progress bar', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
-    );
-    
-    renderWithProviders(<VoiceLibrary />);
-    
-    const playButtons = await screen.findAllByRole('button', { name: /play/i });
-    await user.click(playButtons[0]);
-    
-    await waitFor(() => {
-      expect(screen.getByTestId('playback-progress')).toBeInTheDocument();
-    });
-  });
-
-  it('M2.11.7: should show current time / total duration', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
-    );
-    
-    renderWithProviders(<VoiceLibrary />);
-    
-    const playButtons = await screen.findAllByRole('button', { name: /play/i });
-    await user.click(playButtons[0]);
-    
-    await waitFor(() => {
-      expect(screen.queryByText(/\d+:\d{2}\s*\/\s*\d+:\d{2}/)).toBeInTheDocument();
-    });
-  });
-
-  it('M2.11.8: should allow seeking via progress bar click', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
-    );
-    
-    renderWithProviders(<VoiceLibrary />);
-    
-    const playButtons = await screen.findAllByRole('button', { name: /play/i });
-    await user.click(playButtons[0]);
-    
-    const progressBar = await screen.findByTestId('playback-progress');
-    await user.click(progressBar, { x: 50, y: 10 });
-    
-    expect(progressBar).toBeInTheDocument();
-  });
-
-  it('M2.11.9: should stop playback when voice is deleted', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
-    );
-    
-    renderWithProviders(<VoiceLibrary />);
-    
-    const playButtons = await screen.findAllByRole('button', { name: /play/i });
-    await user.click(playButtons[0]);
-    
-    const deleteButton = screen.getByRole('button', { name: /delete|remove/i });
-    await user.click(deleteButton);
-    
-    const confirmButton = screen.getByRole('button', { name: /confirm|yes/i });
-    await user.click(confirmButton);
-    
-    await waitFor(() => {
-      expect(screen.queryByRole('button', { name: /pause/i })).not.toBeInTheDocument();
-    });
+    expect(playSpy).toHaveBeenCalledTimes(1);
   });
 });
 
@@ -1547,56 +1121,42 @@ describe('M2.12: Voice Operations (Edit/Delete)', () => {
 
   it('M2.12.2: should show rename dialog when edit clicked', async () => {
     const user = userEvent.setup();
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
-    );
+    const promptSpy = vi.spyOn(window, 'prompt').mockReturnValue(null);
     
     renderWithProviders(<VoiceLibrary />);
     
     const editButtons = await screen.findAllByRole('button', { name: /edit|rename/i });
     await user.click(editButtons[0]);
     
-    await waitFor(() => {
-      expect(screen.getByText(/rename|edit name|new name/i)).toBeInTheDocument();
-    });
+    expect(promptSpy).toHaveBeenCalledTimes(1);
+    expect(promptSpy.mock.calls[0][0]).toMatch(/new voice name/i);
   });
 
   it('M2.12.3: should prefill current name in rename dialog', async () => {
     const user = userEvent.setup();
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
-    );
+    const promptSpy = vi.spyOn(window, 'prompt').mockReturnValue(null);
     
     renderWithProviders(<VoiceLibrary />);
     
+    // The newest voice is listed first
     const editButtons = await screen.findAllByRole('button', { name: /edit|rename/i });
     await user.click(editButtons[0]);
     
-    const nameInput = screen.getByDisplayValue(fixtures.mockVoices[0].name) as HTMLInputElement;
-    expect(nameInput.value).toBe(fixtures.mockVoices[0].name);
+    expect(promptSpy).toHaveBeenCalledWith(expect.any(String), fixtures.mockVoice3.name);
   });
 
   it('M2.12.4: should update voice name on rename confirm', async () => {
     const user = userEvent.setup();
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices }))),
-      rest.patch('*/voice/:id', (_req, res, ctx) => res(ctx.json({ success: true })))
-    );
+    vi.spyOn(window, 'prompt').mockReturnValue('New Voice Name');
     
     renderWithProviders(<VoiceLibrary />);
     
     const editButtons = await screen.findAllByRole('button', { name: /edit|rename/i });
     await user.click(editButtons[0]);
     
-    const nameInput = screen.getByDisplayValue(fixtures.mockVoices[0].name) as HTMLInputElement;
-    await user.clear(nameInput);
-    await user.type(nameInput, 'New Voice Name');
-    
-    const confirmButton = screen.getByRole('button', { name: /confirm|save|ok/i });
-    await user.click(confirmButton);
-    
+    // The stand-in service answers with the name it was sent
     await waitFor(() => {
-      expect(screen.getByText(/New Voice Name/)).toBeInTheDocument();
+      expect(screen.getByText('New Voice Name')).toBeInTheDocument();
     });
   });
 
@@ -1615,105 +1175,92 @@ describe('M2.12: Voice Operations (Edit/Delete)', () => {
 
   it('M2.12.6: should show confirmation dialog before delete', async () => {
     const user = userEvent.setup();
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
-    );
+    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
     
     renderWithProviders(<VoiceLibrary />);
     
     const deleteButtons = await screen.findAllByRole('button', { name: /delete|remove/i });
     await user.click(deleteButtons[0]);
     
-    await waitFor(() => {
-      expect(screen.getByText(/are you sure|confirm delete|permanently/i)).toBeInTheDocument();
-    });
+    expect(confirmSpy).toHaveBeenCalledTimes(1);
+    expect(confirmSpy.mock.calls[0][0]).toMatch(/are you sure.*delete/i);
   });
 
   it('M2.12.7: should delete voice when confirmed', async () => {
     const user = userEvent.setup();
+    const deletedIds: string[] = [];
+    vi.spyOn(window, 'confirm').mockReturnValue(true);
     server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices }))),
-      rest.delete('*/voice/:id', (_req, res, ctx) => res(ctx.json({ success: true })))
+      rest.delete('*/voices/:id', (req, res, ctx) => {
+        deletedIds.push(req.params.id as string);
+        return res(ctx.json({ success: true }));
+      })
     );
     
     renderWithProviders(<VoiceLibrary />);
     
+    // The newest voice is listed first
     const deleteButtons = await screen.findAllByRole('button', { name: /delete|remove/i });
     await user.click(deleteButtons[0]);
     
-    const confirmButton = await screen.findByRole('button', { name: /confirm|yes|delete/i });
-    await user.click(confirmButton);
-    
     await waitFor(() => {
-      expect(screen.getByText(/deleted|removed/i)).toBeInTheDocument();
+      expect(screen.queryByText(fixtures.mockVoice3.name)).not.toBeInTheDocument();
     });
+    expect(deletedIds).toEqual([fixtures.mockVoice3.id]);
   });
 
   it('M2.12.8: should not delete voice when cancelled', async () => {
     const user = userEvent.setup();
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
-    );
+    const fetchSpy = vi.spyOn(globalThis, 'fetch');
+    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
     
     renderWithProviders(<VoiceLibrary />);
     
-    const initialCount = fixtures.mockVoices.length;
     const deleteButtons = await screen.findAllByRole('button', { name: /delete|remove/i });
     await user.click(deleteButtons[0]);
     
-    const cancelButton = screen.getByRole('button', { name: /cancel|no/i });
-    await user.click(cancelButton);
-    
-    await waitFor(() => {
-      const voiceElements = screen.getAllByTestId(/voice-item-/);
-      expect(voiceElements.length).toBe(initialCount);
-    });
-  });
-
-  it('M2.12.9: should disable edit/delete during network request', async () => {
-    const user = userEvent.setup();
-    let resolveRequest: () => void;
-    const requestPromise = new Promise<void>(resolve => {
-      resolveRequest = resolve;
-    });
-    
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices }))),
-      rest.delete('*/voice/:id', async (_req, res, ctx) => {
-        await requestPromise;
-        return res(ctx.json({ success: true }));
-      })
-    );
-    
-    renderWithProviders(<VoiceLibrary />);
-    
-    const deleteButtons = await screen.findAllByRole('button', { name: /delete|remove/i });
-    await user.click(deleteButtons[0]);
-    
-    const confirmButton = await screen.findByRole('button', { name: /confirm|yes|delete/i });
-    await user.click(confirmButton);
-    
-    expect(confirmButton).toBeDisabled();
-    
-    resolveRequest!();
+    expect(confirmSpy).toHaveBeenCalledTimes(1);
+    expect(fetchSpy.mock.calls.filter(([, init]) => init?.method === 'DELETE')).toHaveLength(0);
+    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(fixtures.mockVoices.length);
   });
 });
 
 describe('M2.13: State Management', () => {
   it('M2.13.1: should persist voice list in context across navigation', async () => {
     const user = userEvent.setup();
+    function LibraryPage() {
+      const [isOpen, setIsOpen] = useState(true);
+      return (
+        <>
+          <button onClick={() => setIsOpen(!isOpen)}>Switch page</button>
+          {isOpen && <VoiceLibrary />}
+        </>
+      );
+    }
+    
+    renderWithProviders(<LibraryPage />);
+    
+    await waitFor(() => {
+      expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(fixtures.mockVoices.length);
+    });
+    
+    // From here the service fails, so a list shown after coming back can only come from the context
+    let failedLoads = 0;
     server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
+      rest.get('*/voices', (_req, res, ctx) => {
+        failedLoads++;
+        return res(ctx.status(500), ctx.json({ error: 'Server error' }));
+      })
     );
     
-    const { rerender } = renderWithProviders(<VoiceLibrary />);
+    await user.click(screen.getByRole('button', { name: /switch page/i }));
+    expect(screen.queryByText(fixtures.mockVoice1.name)).not.toBeInTheDocument();
     
+    await user.click(screen.getByRole('button', { name: /switch page/i }));
     await waitFor(() => {
-      expect(screen.getByText(fixtures.mockVoices[0].name)).toBeInTheDocument();
+      expect(failedLoads).toBe(1);
+      expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(fixtures.mockVoices.length);
     });
-    
-    const voicesBefore = [...screen.getAllByTestId(/voice-item-/)];
-    expect(voicesBefore.length).toBeGreaterThan(0);
   });
 
   it('M2.13.2: should update voice list when voice added', async () => {
@@ -1744,63 +1291,35 @@ describe('M2.13: State Management', () => {
 
   it('M2.13.3: should update voice list when voice deleted', async () => {
     const user = userEvent.setup();
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices }))),
-      rest.delete('*/voice/:id', (_req, res, ctx) => res(ctx.json({ success: true })))
-    );
+    vi.spyOn(window, 'confirm').mockReturnValue(true);
     
     renderWithProviders(<VoiceLibrary />);
     
-    const initialCount = (await screen.findAllByTestId(/voice-item-/)).length;
+    const initialCount = (await screen.findAllByRole('heading', { level: 3 })).length;
     
     const deleteButtons = screen.getAllByRole('button', { name: /delete|remove/i });
     await user.click(deleteButtons[0]);
     
-    const confirmButton = screen.getByRole('button', { name: /confirm|yes|delete/i });
-    await user.click(confirmButton);
-    
     await waitFor(() => {
-      const updatedVoices = screen.queryAllByTestId(/voice-item-/);
-      expect(updatedVoices.length).toBeLessThan(initialCount);
+      expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(initialCount - 1);
     });
   });
 
   it('M2.13.4: should update voice when renamed', async () => {
     const user = userEvent.setup();
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices }))),
-      rest.patch('*/voice/:id', (_req, res, ctx) => res(ctx.json({ success: true })))
-    );
+    vi.spyOn(window, 'prompt').mockReturnValue('Updated Name');
     
     renderWithProviders(<VoiceLibrary />);
     
+    // The newest voice is listed first
     const editButtons = await screen.findAllByRole('button', { name: /edit|rename/i });
     await user.click(editButtons[0]);
     
-    const nameInput = screen.getByDisplayValue(fixtures.mockVoices[0].name) as HTMLInputElement;
-    await user.clear(nameInput);
-    await user.type(nameInput, 'Updated Name');
-    
-    const confirmButton = screen.getByRole('button', { name: /confirm|save|ok/i });
-    await user.click(confirmButton);
-    
     await waitFor(() => {
-      expect(screen.getByText(/Updated Name/)).toBeInTheDocument();
-    });
-  });
-
-  it('M2.13.5: should update voice status when approval changes', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices }))),
-      rest.get('*/evaluate/voice/:id/poll', (_req, res, ctx) => res(ctx.json({ status: 'ready', score: 75 })))
-    );
-    
-    renderWithProviders(<VoiceLibrary />);
-    
-    await waitFor(() => {
-      expect(screen.getByText(/pending|approved/i)).toBeInTheDocument();
+      expect(screen.getByText('Updated Name')).toBeInTheDocument();
     });
+    expect(screen.queryByText(fixtures.mockVoice3.name)).not.toBeInTheDocument();
+    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(fixtures.mockVoices.length);
   });
 
   it('M2.13.6: should track loading state during async operations', async () => {
@@ -1815,37 +1334,6 @@ describe('M2.13: State Management', () => {
       expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
     });
   });
-
-  it('M2.13.7: should track errors in context state', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.status(500), ctx.json({ error: 'Server error' })))
-    );
-    
-    renderWithProviders(<VoiceLibrary />);
-    
-    await waitFor(() => {
-      expect(screen.getByText(/error|failed to load/i)).toBeInTheDocument();
-    });
-  });
-
-  it('M2.13.8: should clear errors when user dismisses', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.status(500), ctx.json({ error: 'Server error' })))
-    );
-    
-    renderWithProviders(<VoiceLibrary />);
-    
-    await waitFor(() => {
-      expect(screen.getByText(/error|failed to load/i)).toBeInTheDocument();
-    });
-    
-    const closeButton = screen.getByRole('button', { name: /close|dismiss|�/i });
-    await user.click(closeButton);
-    
-    expect(screen.queryByText(/error|failed to load/i)).not.toBeInTheDocument();
-  });
 });
 
 describe('M2.14: Error Recovery', () => {
@@ -1884,115 +1372,6 @@ describe('M2.14: Error Recovery', () => {
     });
   });
 
-  it('M2.14.2: should retry failed delete', async () => {
-    const user = userEvent.setup();
-    let callCount = 0;
-    
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices }))),
-      rest.delete('*/voice/:id', (_req, res, ctx) => {
-        callCount++;
-        if (callCount === 1) {
-          return res(ctx.status(500), ctx.json({ error: 'Server error' }));
-        }
-        return res(ctx.json({ success: true }));
-      })
-    );
-    
-    renderWithProviders(<VoiceLibrary />);
-    
-    const deleteButtons = await screen.findAllByRole('button', { name: /delete|remove/i });
-    await user.click(deleteButtons[0]);
-    
-    let confirmButton = screen.getByRole('button', { name: /confirm|yes|delete/i });
-    await user.click(confirmButton);
-    
-    await waitFor(() => {
-      expect(screen.getByText(/error|failed/i)).toBeInTheDocument();
-    });
-    
-    const retryButton = screen.getByRole('button', { name: /retry/i });
-    await user.click(retryButton);
-    
-    await waitFor(() => {
-      expect(screen.getByText(/deleted|success/i)).toBeInTheDocument();
-    });
-  });
-
-  it('M2.14.3: should retry failed rename', async () => {
-    const user = userEvent.setup();
-    let callCount = 0;
-    
-    server.use(
-      rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices }))),
-      rest.patch('*/voice/:id', (_req, res, ctx) => {
-        callCount++;
-        if (callCount === 1) {
-          return res(ctx.status(500), ctx.json({ error: 'Server error' }));
-        }
-        return res(ctx.json({ success: true }));
-      })
-    );
-    
-    renderWithProviders(<VoiceLibrary />);
-    
-    const editButtons = await screen.findAllByRole('button', { name: /edit|rename/i });
-    await user.click(editButtons[0]);
-    
-    const nameInput = screen.getByDisplayValue(fixtures.mockVoices[0].name) as HTMLInputElement;
-    await user.clear(nameInput);
-    await user.type(nameInput, 'New Name');
-    
-    let confirmButton = screen.getByRole('button', { name: /confirm|save|ok/i });
-    await user.click(confirmButton);
-    
-    await waitFor(() => {
-      expect(screen.getByText(/error|failed/i)).toBeInTheDocument();
-    });
-    
-    const retryButton = screen.getByRole('button', { name: /retry/i });
-    await user.click(retryButton);
-    
-    await waitFor(() => {
-      expect(screen.getByText(/success|New Name/i)).toBeInTheDocument();
-    });
-  });
-
-  it('M2.14.4: should retry failed evaluation polling', async () => {
-    const user = userEvent.setup();
-    let callCount = 0;
-    
-    server.use(
-      rest.get('*/evaluate/voice/:id/poll', (_req, res, ctx) => {
-        callCount++;
-        if (callCount === 1) {
-          return res(ctx.status(500), ctx.json({ error: 'Evaluation service error' }));
-        }
-        return res(ctx.json({ status: 'ready', score: 85 }));
-      })
-    );
-    
-    renderWithProviders(<VoiceUpload />);
-    
-    const fileInput = screen.getByLabelText(/upload|select file/i) as HTMLInputElement;
-    const file = new File(['audio'], 'test.mp3', { type: 'audio/mpeg' });
-    
-    await user.upload(fileInput, file);
-    const uploadButton = screen.getByRole('button', { name: /upload|save/i });
-    await user.click(uploadButton);
-    
-    await waitFor(() => {
-      expect(screen.getByText(/evaluation failed|error/i)).toBeInTheDocument();
-    });
-    
-    const retryButton = await screen.findByRole('button', { name: /retry/i });
-    await user.click(retryButton);
-    
-    await waitFor(() => {
-      expect(screen.getByText(/85|score/i)).toBeInTheDocument();
-    }, { timeout: 5000 });
-  });
-
   it('M2.14.5: should recover from network timeout', async () => {
     const user = userEvent.setup();
     let callCount = 0;
```

## Execution Steps

1. Confirm that `git status --short` lists only `docs/.ai/public-readiness-fixes/`, and that ports 8002 and 8003 are free.
2. Apply the five diffs.
3. Create `.venv` with Python 3.13 and run the full install. If the install or `pip check` reports a conflict, stop (`Plan.md` Risks).
4. If the repository root has no `.env`, create it with the three lines from the README's Quick start. Git ignores `.venv`, `.env` and `voice_storage/`.
5. Run the remaining commands below, each once.
6. Record the results in `Plan.md` Execution Status.
7. When the pull request exists, add the result of its "Developer prerequisites" check to the evidence.

## Acceptance / Completion Criteria

1. `requirements-dev.txt` installs in full on Python 3.13, and `pip check` finds no conflict.
2. `google-cloud-texttospeech` 2.38.0 and `pytest-asyncio` 1.5.0 are installed, and the Google package can be imported.
3. The backend suite, without the three files that need Docker, has 0 failures and 0 load errors. The skipped count stays 17.
4. The frontend suite has 342 tests, 0 failures and 0 skipped.
5. Type-check passes.
6. The removed tests are exactly the 31 PM-1 tests in the Plan's Tests Removed list.
7. Only the five files in Files in Scope changed, apart from `docs/.ai/public-readiness-fixes/`.

The GitHub check on the pull request must pass and list both packages. As the Plan says, that evidence is added once the pull request exists.

## Verification

### Commands

PowerShell, from the repository root. Logs go to the temporary folder; only summaries are recorded.

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt *> $env:TEMP\pm1-install.log
python -m pip install --no-deps --only-binary=:all: --require-hashes -r requirements-evaluator.txt *> $env:TEMP\pm1-evaluator.log
python -m pip check
python -m pip show google-cloud-texttospeech pytest-asyncio | Select-String "^(Name|Version)"
python -c "from google.cloud import texttospeech; print('google import ok')"
python -m pytest --ignore tests/test_persistence.py --ignore tests/test_authentication_consent.py --ignore tests/test_voice_enrollment.py *> $env:TEMP\pm1-backend.log
npm --prefix frontend ci *> $env:TEMP\pm1-npm.log
npm --prefix frontend test -- --run *> $env:TEMP\pm1-frontend.log
npm --prefix frontend run type-check *> $env:TEMP\pm1-types.log
git diff --patience -U0 -- frontend/tests tests | Select-String "^-\s+(it\('|def test_)"
git status --short
```

No second run is needed: none of the changed tests writes files or a database, or overrides configuration.

### Affected Tests

- `frontend/tests/tts.spec.tsx` (94 tests) and `frontend/tests/voice.spec.tsx` (76 after the removals): changed directly. `tts.spec.tsx` is the only file that imports `tts-handlers.ts`, found by searching `frontend/tests` for the import.
- `tests/test_real_model_inference.py`: changed directly.
- The five backend files that use the `asyncio` marker, found by searching `tests` for it: `test_generation_persistence_red.py`, `test_inference.py`, `test_linguistic_chunking_and_controls.py`, `test_provider_registry.py`, `test_real_model_inference.py`.
- Preserved: every test that passes today. Both full suites are run.

### Expected Evidence

Expected / Predicted — Not Yet Verified.

| Check | Expected |
| --- | --- |
| Install and `pip check` | Success; `No broken requirements found.` |
| Package versions | 2.38.0 and 1.5.0; `google import ok` |
| Backend suite | 100 passed, 17 skipped, 0 failed |
| Frontend suite | 342 passed, 0 failed |
| Type-check | Exit code 0 |
| Removed test names | 31 lines |

- Preserved-behavior tests (expected to pass at RED): none. This is not a RED milestone.

### Planning-Time Dry Run

Run on 2026-12-25 in a clone outside the repository, on this machine. This is not milestone evidence.

| Command | Result |
| --- | --- |
| `python -m pip install --dry-run -r requirements-dev.txt` (Python 3.13.17) | Resolves with no conflict: 140 packages. The 11 added are the two new ones and 9 they need; no existing version changes. |
| Install without `chatterbox-tts` and `playwright`, then `python -m pip check` | `No broken requirements found.` The Google package imports. |
| Backend suite command above | 100 passed, 17 skipped |
| `npx vitest --run tests/tts.spec.tsx tests/voice.spec.tsx tests/tts-provider-choice.spec.tsx` | 189 passed, 0 failed |
| `npx vitest --run tests/tts.spec.tsx tests/voice.spec.tsx`, after simplifying M2.10.5 | 170 passed, 0 failed |
| `npm run type-check` | Exit code 0 |
| Removed titles compared with the baseline run | The 30 frontend tests listed above; none added |
| `git apply` of the five diffs, taken from this document, on a clean clone | Applied; all five files match the tested ones |

342 is the 170 tests above, plus 153 in the two sign-in test files and 19 in `tts-provider-choice.spec.tsx`. This milestone does not touch those three files.

Deferred to execution on this machine: the full install with `chatterbox-tts` and PyTorch, because of its download size, and the full frontend suite in one run.

## Risks

| Risk | Handling |
| --- | --- |
| The full install, with PyTorch, has only been resolved, not installed. | It runs first at execution. A conflict stops the milestone. |
| Several repaired speech tests check less than their titles say. For example, M3.7.2 to M3.7.7 only check that the history panel appears. | They pass for a real reason again, but do not prove their titles. Strengthening them is outside the Plan. |
| 17 backend tests carry skip marks from before this work (10 in `test_real_model_inference.py`, 7 in `test_job_orchestration.py`). | Unchanged here. Criterion 3 keeps the count at 17, so no new skip can hide a failure. |
| The mocks for `/generate` and its error answers still use addresses the app does not call. | They serve tests that already pass, so this milestone leaves them. |
| Type-check does not cover test files. | The Vitest run is what checks them. |

## Pre-authorized Contingencies

None.

## Rollback / Recovery

Reverse the five diffs with `git apply -R`. Delete `.venv`, and `.env` if this milestone created it.

## Explicitly Out of Scope

- Production code, page behaviour and lint.
- The 17 tests marked PM-4 in the Plan's Tests Removed list.
- The README's install and test commands, which PM-9 updates.
- Building the Chatterbox image, deployment and paid cloud calls.

## Human Review

Status: Executed on 2026-12-25 (approved by Avinash Srivastava on 2026-12-25) — see [PM-1 evidence](Plan.md#pm-1-evidence) in `Plan.md`
