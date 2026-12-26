# Implementation Plan

## Milestone

PM-4 — Page content RED (`docs/.ai/public-readiness-fixes/Plan.md`)

## Milestone Type

RED

## Review Summary

- **Behavior change:** none, tests only.
- **Requirements verified:** PR-8, PR-9, PR-10, and decisions PD-1, PD-3, PD-5.
- **Files:** created `frontend/tests/page-content.spec.tsx`; modified `frontend/tests/voice.spec.tsx`, `frontend/tests/tts.spec.tsx`, `frontend/tests/fixtures/voices.ts`; deleted `frontend/tests/mocks/ai-evaluation-handlers.ts`.
- **Tests added:** 14 tests, which run as 19 cases. They open the real pages and prove that content that is not real is still shown, or that the evaluation is still requested.
- **Tests removed:** the 17 marked PM-4 in the Plan's Tests Removed list. None is skipped.
- **Verification:** the frontend suite. Expected: 19 failed, 325 passed (344 = 342 - 17 + 19).
- **Needs attention:** choices IP4-1 to IP4-4, and the two findings in Risks.

## Authoritative References

| Document | Status |
| --- | --- |
| `docs/.ai/public-readiness-fixes/requirements.md` | Approved by Avinash Srivastava on 2026-12-25 |
| `docs/.ai/public-readiness-fixes/Plan.md` | Approved by Avinash Srivastava on 2026-12-25, including the 48 test removals by name |
| `docs/.ai/public-readiness-fixes/001_Implementation_Plan_PM-1.md` | Approved by Avinash Srivastava and executed on 2026-12-25 |
| `docs/.ai/public-readiness-fixes/002_Implementation_Plan_PM-2_PM-3.md` | Approved by Avinash Srivastava and executed on 2026-12-25 |
| `docs/.ai/chatterbox-original-app/API-Contract.md` | Approved by Avinash Srivastava on 2026-11-13. Unchanged; the stand-in services are built from it |

There is no product-level `docs/requirements.md`.

## Carried-Forward Decisions

- Spies are restored after every test in `voice.spec.tsx` (IP1-4, `001_Implementation_Plan_PM-1.md`). That stays.

## Preconditions / Predecessor Evidence

- PM-3 is completed and committed as `bc15560`. PM-4 is `Pending`, with no earlier Implementation Plan.
- The branch head is `e40c7c6`. The only uncommitted path before this plan was `CLAUDE.md`, a new file that is expected and not part of this milestone.
- Baseline: the frontend suite has 342 tests in 5 files, all passing (PM-1 evidence).

## Current Repository State

What is still shown or requested, all under `frontend/src`:

| Content | Where |
| --- | --- |
| Home page: 5,000 characters, ElevenLabs, Azure, quality metrics, approval | `App.tsx:165-167`, `:215`, `:229`, `:233`, `:241` |
| Rate limit | `components/GenerationSubmitForm.tsx:98-134`, `pages/TextToSpeech.tsx:75`, `pages/VoiceManagement.tsx:166` |
| Quality panel after a generation | `pages/TextToSpeech.tsx:90`, `pages/VoiceManagement.tsx:178` |
| Voice length, status and score in the library | `components/VoiceLibrary.tsx:103`, `:118`, `:121` |
| Approval wording | `pages/VoiceManagement.tsx:149`, `:193`, `:195`, `components/VoiceSelector.tsx:82`, `components/GenerationErrorDisplay.tsx:24` |
| Estimated duration of a chosen file | `components/VoiceUpload.tsx:373` |
| Evaluation after an upload | `components/VoiceUpload.tsx:286`, `services/voiceApi.ts:83` |
| "evaluation service temporarily unavailable" when an upload fails | `components/VoiceUpload.tsx:308` |

- The app offers only Google and Chatterbox (`services/ttsApi.ts:8`), and the text has no length limit (contract, Inference Generation, `script`).
- `tts.spec.tsx:22-23` imports the rate limit and quality components. PM-5 deletes them, so the imports must go now.
- `mocks/ai-evaluation-handlers.ts` is imported only by `voice.spec.tsx:13`. It is the only user of `mockEvaluationProcessing` (`fixtures/voices.ts:73`).

## Files in Scope

### Files to Create

- `frontend/tests/page-content.spec.tsx`

### Files to Modify

- `frontend/tests/voice.spec.tsx`
- `frontend/tests/tts.spec.tsx`
- `frontend/tests/fixtures/voices.ts`

### Files to Delete

- `frontend/tests/mocks/ai-evaluation-handlers.ts`

## Proposed Changes

**1. `page-content.spec.tsx`, new.** It opens the real app at each address, except PM-4.11, PM-4.13 and PM-4.14, which use the upload form alone.

| Test | What it checks | For |
| --- | --- | --- |
| PM-4.1 | The home page names Google and Chatterbox, and not ElevenLabs or Azure | PR-8 |
| PM-4.2 | The home page names no text limit and no quality metrics | PR-8 |
| PM-4.3 | The home page mentions no approval | PR-10, PD-5 |
| PM-4.4 (2 cases) | No rate limit on the speech page, or on the voice page's Generate Speech tab | PR-9 |
| PM-4.5 (2 cases) | After a generation, the player is shown but no quality panel, in the same two places | PR-9 |
| PM-4.6 | With no voices, the voice list does not say "approved" | PD-5 |
| PM-4.7 | After a failed generation, the advice does not say "approved" | PD-5 |
| PM-4.8 | The library lists the voices with no length and no score | PR-9 |
| PM-4.9 | The library shows no approval status | PR-10 |
| PM-4.10 (4 cases) | No tab of the voice page mentions approval | PR-10, PD-5 |
| PM-4.11 | A chosen file shows its name and size, but no duration | PD-3 |
| PM-4.12 | An upload ends in the library, and nothing but the voice and inference services is called | PD-1 |
| PM-4.13 | After an upload the form is ready again and shows no evaluation | PD-1 |
| PM-4.14 | A failed upload does not mention an evaluation service | PD-1 |

Before checking that something is absent, each test waits for the page, voice, player or message it belongs to.

**2. `voice.spec.tsx`** — remove M2.4.6 and the M2.8 group (M2.8.1, M2.8.3, M2.8.5, M2.8.6, M2.8.8), and the import and use of the evaluation mock.

**3. `tts.spec.tsx`** — remove M3.8.1 to M3.8.4, M3.12.6 and the M3.10 group (M3.10.1 to M3.10.6), and the two component imports they used. Correct the test counts in three comments.

**4. `fixtures/voices.ts`** — remove `mockEvaluationProcessing`.

**5. `mocks/ai-evaluation-handlers.ts`** — delete the file.

**Choices for you to accept or change:**

| ID | Choice | Reason | Alternative |
| --- | --- | --- | --- |
| IP4-1 | The home page must name both Google and Chatterbox. | Its "Which providers?" answer is only right if it names both. | Only forbid the wrong names |
| IP4-2 | PM-4.14 is included: a failed upload must not blame an "evaluation service". | That service does not exist, and PD-1 removes the step. | Leave that message as it is |
| IP4-3 | The evaluation mock and the fixture only it used are deleted now. | Nothing uses them once the M2.8 tests are gone (same rule as PD-4). Fixtures that were already unused stay. | Leave them |
| IP4-4 | The tests check visible text, not exact new wording. | PM-5's plan proposes the wording, and you review it there. | Fix the wording now |

## Proposed Code / Tests

### `frontend/tests/page-content.spec.tsx` (complete file)

```tsx
// ============================================================================
// The pages show only what is real (public-readiness-fixes PM-4;
// requirements PR-8, PR-9, PR-10; decisions PD-1, PD-3, PD-5).
//
// The voice and inference services are msw stand-ins that answer as the approved
// API contract defines. A catch-all handler answers every other request, so no
// request leaves the test process.
// ============================================================================

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { rest } from 'msw';

import App from '../src/App';
import { VoiceUpload } from '../src/components/VoiceUpload';
import { AuthContext } from '../src/context/AuthContext';
import { VoiceProvider } from '../src/context/VoiceContext';
import { STORAGE_KEY_AUTH_TOKEN, STORAGE_KEY_REFRESH_TOKEN } from '../src/utils/constants';
import { server } from './mocks/setup';

const INFERENCE = 'http://localhost:8003';
const VOICES = 'http://localhost:8002';

const GOOGLE_VOICE = {
  id: 'en-US-Neural2-A',
  name: 'Google Neural2-A (US English)',
  provider: 'google',
  language: 'en-US',
  gender: 'Female',
  approvalScore: 100,
  status: 'approved',
};
const UPLOADED_VOICE = {
  id: 'voice-5e6f7a8b',
  name: 'Uploaded WAV voice',
  format: 'WAV',
  duration: 45,
  fileSize: 96044,
  uploadedAt: '2026-11-13T10:05:00.000000',
  status: 'approved',
  approvalScore: 95,
};
const BACKENDS = [
  {
    name: 'azure',
    provider_class: 'AzureSpeechProvider',
    description: 'Azure Cognitive Services Speech',
  },
  {
    name: 'chatterbox',
    provider_class: 'ChatterboxClient',
    description: 'Chatterbox voice cloning (deployed Cloud Run service)',
  },
  {
    name: 'google',
    provider_class: 'GoogleTextToSpeechProvider',
    description: 'Google Cloud Text-to-Speech',
  },
  {
    name: 'mock',
    provider_class: 'MockInferenceProvider',
    description: 'Deterministic mock for testing',
  },
];

type StoredVoice = typeof GOOGLE_VOICE | typeof UPLOADED_VOICE;

let voices: StoredVoice[] = [];
let otherRequests: string[] = [];

beforeEach(() => {
  voices = [GOOGLE_VOICE, UPLOADED_VOICE];
  otherRequests = [];
  localStorage.setItem(STORAGE_KEY_AUTH_TOKEN, 'mock-test-token');
  localStorage.setItem(STORAGE_KEY_REFRESH_TOKEN, 'mock-refresh-token');
  server.use(
    rest.get(`${VOICES}/voices`, (_req, res, ctx) => res(ctx.json({ data: voices }))),
    rest.get(`${VOICES}/voices/approved`, (_req, res, ctx) => res(ctx.json({ data: voices }))),
    rest.post(`${VOICES}/voice/upload`, (_req, res, ctx) => {
      voices = [GOOGLE_VOICE, UPLOADED_VOICE];
      return res(ctx.status(201), ctx.json(UPLOADED_VOICE));
    }),
    rest.get(`${INFERENCE}/inference/backends`, (_req, res, ctx) =>
      res(ctx.json({ backends: BACKENDS }))
    ),
    rest.get(`${INFERENCE}/inference/generations`, (_req, res, ctx) =>
      res(ctx.json({ items: [], total: 0, skip: 0, limit: 100 }))
    ),
    rest.post(`${INFERENCE}/inference/jobs/:jobId/infer`, (req, res, ctx) =>
      res(ctx.json({ job_id: req.params.jobId, status: 'complete', duration_seconds: 2 }))
    ),
    rest.get(`${INFERENCE}/inference/jobs/:jobId/download`, (_req, res, ctx) =>
      res(ctx.set('Content-Type', 'audio/wav'), ctx.body('RIFF'))
    ),
    rest.all('*', (req, res, ctx) => {
      otherRequests.push(`${req.method} ${req.url.href}`);
      return res(ctx.status(501), ctx.json({ error: 'unexpected request in test' }));
    })
  );
});

afterEach(() => {
  localStorage.clear();
});

function openPage(path: string) {
  window.history.pushState({}, '', path);
  render(<App />);
}

async function openHomePage() {
  openPage('/');
  await screen.findByRole('heading', { name: /voice narration platform/i });
}

async function openVoiceTab(name: string) {
  openPage('/voices');
  fireEvent.click(await screen.findByRole('button', { name: new RegExp(name) }));
}

// The two places that offer speech generation.
const SPEECH_FORMS: Array<[string, () => Promise<void>]> = [
  ['the speech page', async () => openPage('/tts')],
  ['the voice page', () => openVoiceTab('Generate Speech')],
];

async function waitForSpeechForm() {
  await waitFor(() => {
    expect(screen.getByTestId('voice-select')).toHaveValue(GOOGLE_VOICE.id);
    expect(screen.getByTestId('provider-radio-google')).toBeChecked();
  });
}

async function generateSpeech() {
  fireEvent.change(screen.getByTestId('text-input'), { target: { value: 'Hello.' } });
  await waitFor(() => expect(screen.getByTestId('generate-button')).toBeEnabled());
  fireEvent.click(screen.getByTestId('generate-button'));
}

function renderUploadForm(onUploadComplete = vi.fn()) {
  const auth = {
    user: null,
    token: 'mock-test-token',
    refreshToken: 'mock-refresh-token',
    isAuthenticated: true,
    isLoading: false,
    error: null,
    dispatch: () => {},
  };
  render(
    <AuthContext.Provider value={auth}>
      <VoiceProvider>
        <VoiceUpload onUploadComplete={onUploadComplete} />
      </VoiceProvider>
    </AuthContext.Provider>
  );
  return onUploadComplete;
}

async function chooseFile() {
  const file = new File(['x'.repeat(32000)], 'sample.wav', { type: 'audio/wav' });
  await userEvent.upload(screen.getByLabelText(/select file/i), file);
}

async function uploadFile() {
  await chooseFile();
  await userEvent.click(screen.getByRole('button', { name: 'Upload' }));
}

describe('PM-4: home page (PR-8, PR-10)', () => {
  it('PM-4.1: names only the providers the app offers', async () => {
    await openHomePage();

    expect(document.body).toHaveTextContent(/Google/);
    expect(document.body).not.toHaveTextContent(/ElevenLabs|Azure/i);
    expect(document.body).toHaveTextContent(/Chatterbox/);
  });

  it('PM-4.2: names no text limit and no quality metrics', async () => {
    await openHomePage();

    expect(document.body).not.toHaveTextContent(/\d characters/i);
    expect(document.body).not.toHaveTextContent(/quality/i);
  });

  it('PM-4.3: mentions no approval', async () => {
    await openHomePage();

    expect(document.body).not.toHaveTextContent(/approv/i);
  });
});

describe('PM-4: speech generation (PR-9, PR-10)', () => {
  it.each(SPEECH_FORMS)('PM-4.4: shows no rate limit on %s', async (_place, open) => {
    await open();
    await waitForSpeechForm();

    expect(document.body).not.toHaveTextContent(/rate limit|quota/i);
  });

  it.each(SPEECH_FORMS)(
    'PM-4.5: shows the finished audio without a quality panel on %s',
    async (_place, open) => {
      await open();
      await waitForSpeechForm();
      await generateSpeech();

      expect(await screen.findByTestId('audio-player-container')).toBeInTheDocument();
      expect(document.body).not.toHaveTextContent(/quality/i);
    }
  );

  it('PM-4.6: does not call voices approved when there are none', async () => {
    voices = [];
    openPage('/tts');

    expect(await screen.findByTestId('voice-selector-empty')).not.toHaveTextContent(/approv/i);
  });

  it('PM-4.7: does not call voices approved when a generation fails', async () => {
    server.use(
      rest.post(`${INFERENCE}/inference/jobs/:jobId/infer`, (_req, res, ctx) =>
        res(ctx.status(500), ctx.json({ error: 'Inference failed: invalid voice' }))
      )
    );
    openPage('/tts');
    await waitForSpeechForm();
    await generateSpeech();

    const error = await screen.findByTestId('error-display');
    expect(error).toHaveTextContent(/select a valid voice/i);
    expect(error).not.toHaveTextContent(/approv/i);
  });
});

describe('PM-4: voice page (PR-9, PR-10)', () => {
  it('PM-4.8: the library shows no voice length and no score', async () => {
    openPage('/voices');

    expect(await screen.findByText(UPLOADED_VOICE.name)).toBeInTheDocument();
    expect(screen.getByText(GOOGLE_VOICE.name)).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent(/duration|45 seconds/i);
    expect(document.body).not.toHaveTextContent(/\/100/);
  });

  it('PM-4.9: the library shows no approval status', async () => {
    openPage('/voices');

    expect(await screen.findByText(UPLOADED_VOICE.name)).toBeInTheDocument();
    expect(screen.queryAllByText(/^(approved|pending|rejected)$/i)).toHaveLength(0);
  });

  it.each(['Record Voice', 'Upload Voice', 'Voice Library', 'Generate Speech'])(
    'PM-4.10: the %s tab mentions no approval',
    async tab => {
      await openVoiceTab(tab);

      expect(screen.getByText(/quick tips/i)).toBeInTheDocument();
      expect(document.body).not.toHaveTextContent(/approv/i);
    }
  );
});

describe('PM-4: voice upload (PD-1, PD-3)', () => {
  it('PM-4.11: a chosen file shows its name and size, but no duration', async () => {
    renderUploadForm();
    await chooseFile();

    expect(await screen.findByText('sample.wav')).toBeInTheDocument();
    expect(screen.getByText('Size: 31.25 KB')).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent(/duration|\d:\d{2}/i);
  });

  it('PM-4.12: an upload ends in the library without requesting an evaluation', async () => {
    voices = [GOOGLE_VOICE];
    await openVoiceTab('Upload Voice');
    await uploadFile();

    expect(await screen.findByText(UPLOADED_VOICE.name, {}, { timeout: 3000 })).toBeInTheDocument();
    expect(otherRequests).toEqual([]);
  });

  it('PM-4.13: after an upload the form is ready again and shows no evaluation', async () => {
    const onUploadComplete = renderUploadForm();
    await uploadFile();

    await waitFor(() => expect(onUploadComplete).toHaveBeenCalledWith(UPLOADED_VOICE.id));
    await waitFor(() => expect(screen.queryByText('sample.wav')).not.toBeInTheDocument());
    expect(document.body).not.toHaveTextContent(/evaluat/i);
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
  });

  it('PM-4.14: a failed upload does not blame an evaluation service', async () => {
    server.use(
      rest.post(`${VOICES}/voice/upload`, (_req, res, ctx) =>
        res(ctx.status(500), ctx.json({ error: 'Upload failed: disk full' }))
      )
    );
    renderUploadForm();
    await uploadFile();

    expect(await screen.findByText(/server error/i)).not.toHaveTextContent(/evaluat/i);
  });
});
```

### `fixtures/voices.ts`, `tts.spec.tsx` and `voice.spec.tsx` in `frontend/tests` (complete diff)

```diff
diff --git a/frontend/tests/fixtures/voices.ts b/frontend/tests/fixtures/voices.ts
index 36d2483..31d4d96 100644
--- a/frontend/tests/fixtures/voices.ts
+++ b/frontend/tests/fixtures/voices.ts
@@ -70,12 +70,6 @@ export const mockEvaluationResponse = {
   feedback: 'Excellent voice sample with clear audio quality',
 };
 
-export const mockEvaluationProcessing = {
-  status: 'processing',
-  score: null,
-  feedback: null,
-};
-
 export const mockEvaluationError = {
   status: 'error',
   score: null,
diff --git a/frontend/tests/tts.spec.tsx b/frontend/tests/tts.spec.tsx
index 4b14cc3..45eb1b5 100644
--- a/frontend/tests/tts.spec.tsx
+++ b/frontend/tests/tts.spec.tsx
@@ -1,5 +1,5 @@
 // ============================================================================
-// M3-GREEN TESTS: TTS Generation & Voice Synthesis (94 tests)
+// M3-GREEN TESTS: TTS Generation & Voice Synthesis (83 tests)
 // ============================================================================
 
 import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
@@ -19,8 +19,6 @@ import { ProviderSelector } from '../src/components/ProviderSelector';
 import { GenerationSubmitForm } from '../src/components/GenerationSubmitForm';
 import { AudioPlayer } from '../src/components/AudioPlayer';
 import { GenerationHistory } from '../src/components/GenerationHistory';
-import { RateLimitDisplay } from '../src/components/RateLimitDisplay';
-import { QualityMetrics } from '../src/components/QualityMetrics';
 import { TTSProvider } from '../src/context/TTSContext';
 import { AuthProvider, AuthContext } from '../src/context/AuthContext';
 
@@ -629,49 +627,10 @@ describe('M3.7: Generation History', () => {
 });
 
 // ============================================================================
-// M3.8: RATE LIMITING (6 tests)
+// M3.8: RATE LIMITING (2 tests)
 // ============================================================================
 
 describe('M3.8: Rate Limiting', () => {
-  it('M3.8.1: should fetch rate limit status for provider', async () => {
-    renderWithProvider(<RateLimitDisplay provider="google" />);
-    
-    await waitFor(() => {
-      expect(screen.getByTestId('rate-limit-container')).toBeInTheDocument();
-    });
-  });
-
-  it('M3.8.2: should display quota usage (X/Y)', async () => {
-    renderWithProvider(<RateLimitDisplay provider="google" />);
-    
-    await waitFor(() => {
-      const usageText = screen.getByTestId('rate-limit-usage');
-      expect(usageText).toBeInTheDocument();
-    });
-  });
-
-  it('M3.8.3: should display quota reset time', async () => {
-    renderWithProvider(<RateLimitDisplay provider="google" />);
-    
-    await waitFor(() => {
-      const resetText = screen.queryByTestId('rate-limit-reset');
-      if (resetText) {
-        expect(resetText).toBeInTheDocument();
-      }
-    });
-  });
-
-  it('M3.8.4: should warn user when quota is low (>90%)', async () => {
-    renderWithProvider(<RateLimitDisplay provider="elevenlabs" />);
-    
-    await waitFor(() => {
-      const warning = screen.queryByTestId('rate-limit-warning');
-      if (warning) {
-        expect(warning).toBeInTheDocument();
-      }
-    });
-  });
-
   it('M3.8.5: should prevent submission when quota exceeded (429)', async () => {
     server.use(ttsErrorHandlers.quotaExceeded);
     renderWithProvider(<GenerationSubmitForm />);
@@ -767,108 +726,6 @@ describe('M3.9: Error Handling', () => {
   });
 });
 
-// ============================================================================
-// M3.10: QUALITY METRICS (6 tests)
-// ============================================================================
-
-describe('M3.10: Quality Metrics', () => {
-  it('M3.10.1: should verify audio format of generated file', async () => {
-    const mockMetrics = {
-      audioFormat: 'mp3',
-      audioSize: 15000,
-      audioDuration: 1.5,
-      quality: 95,
-    };
-    
-    renderWithProvider(<QualityMetrics metrics={mockMetrics} />);
-    
-    await waitFor(() => {
-      expect(screen.getByTestId('quality-metrics-container')).toBeInTheDocument();
-    });
-  });
-
-  it('M3.10.2: should verify audio duration matches text length estimate', async () => {
-    const mockMetrics = {
-      audioFormat: 'mp3',
-      audioSize: 15000,
-      audioDuration: 1.5,
-      quality: 95,
-    };
-    
-    renderWithProvider(<QualityMetrics metrics={mockMetrics} />);
-    
-    await waitFor(() => {
-      expect(screen.getByTestId('quality-metrics-container')).toBeInTheDocument();
-    });
-  });
-
-  it('M3.10.3: should verify audio bitrate is within provider specs', async () => {
-    const mockMetrics = {
-      audioFormat: 'mp3',
-      audioSize: 15000,
-      audioDuration: 1.5,
-      quality: 95,
-    };
-    
-    renderWithProvider(<QualityMetrics metrics={mockMetrics} />);
-    
-    await waitFor(() => {
-      expect(screen.getByTestId('quality-metrics-container')).toBeInTheDocument();
-    });
-  });
-
-  it('M3.10.4: should display audio file size', async () => {
-    const mockMetrics = {
-      audioFormat: 'mp3',
-      audioSize: 15000,
-      audioDuration: 1.5,
-      quality: 95,
-    };
-    
-    renderWithProvider(<QualityMetrics metrics={mockMetrics} />);
-    
-    await waitFor(() => {
-      expect(screen.getByTestId('quality-metrics-container')).toBeInTheDocument();
-    });
-  });
-
-  it('M3.10.5: should calculate and display quality score', async () => {
-    const mockMetrics = {
-      audioFormat: 'mp3',
-      audioSize: 15000,
-      audioDuration: 1.5,
-      quality: 95,
-    };
-    
-    renderWithProvider(<QualityMetrics metrics={mockMetrics} />);
-    
-    await waitFor(() => {
-      const qualityScore = screen.queryByTestId('quality-score');
-      if (qualityScore) {
-        expect(qualityScore).toBeInTheDocument();
-      }
-    });
-  });
-
-  it('M3.10.6: should detect and warn about low-quality audio', async () => {
-    const mockMetrics = {
-      audioFormat: 'mp3',
-      audioSize: 8000,
-      audioDuration: 1.5,
-      quality: 50,
-    };
-    
-    renderWithProvider(<QualityMetrics metrics={mockMetrics} />);
-    
-    await waitFor(() => {
-      const warning = screen.queryByTestId('quality-warning');
-      if (warning) {
-        expect(warning).toBeInTheDocument();
-      }
-    });
-  });
-});
-
 // ============================================================================
 // M3.11: STATE MANAGEMENT (7 tests)
 // ============================================================================
@@ -946,7 +803,7 @@ describe('M3.11: State Management', () => {
 });
 
 // ============================================================================
-// M3.12: COMPONENT INTEGRATION (8 tests)
+// M3.12: COMPONENT INTEGRATION (7 tests)
 // ============================================================================
 
 describe('M3.12: Component Integration', () => {
@@ -993,17 +850,6 @@ describe('M3.12: Component Integration', () => {
     });
   });
 
-  it('M3.12.6: should show rate limit info alongside generation form', async () => {
-    renderWithProvider(<GenerationSubmitForm />);
-    
-    await waitFor(() => {
-      const rateLimitInfo = screen.queryByTestId('rate-limit-info');
-      if (rateLimitInfo) {
-        expect(rateLimitInfo).toBeInTheDocument();
-      }
-    }, { timeout: 3000 });
-  });
-
   it('M3.12.7: should handle full workflow: input → submit → poll → play → history', async () => {
     const user = userEvent.setup();
     renderWithProvider(<GenerationSubmitForm />);
diff --git a/frontend/tests/voice.spec.tsx b/frontend/tests/voice.spec.tsx
index 3bdbab1..ec476d7 100644
--- a/frontend/tests/voice.spec.tsx
+++ b/frontend/tests/voice.spec.tsx
@@ -10,7 +10,6 @@ import { rest } from 'msw';
 
 // Import handlers
 import { voicesHandlers } from './mocks/voices-handlers';
-import { aiEvaluationHandlers } from './mocks/ai-evaluation-handlers';
 import { server } from './mocks/setup';
 import * as fixtures from './fixtures/voices';
 
@@ -25,7 +24,7 @@ import { VoiceProvider } from '@/context/VoiceContext';
 
 // Add voice handlers to server for these tests
 beforeEach(() => {
-  server.use(...voicesHandlers, ...aiEvaluationHandlers);
+  server.use(...voicesHandlers);
   // Mock localStorage for tests
   Object.defineProperty(window, 'localStorage', {
     value: {
@@ -407,20 +406,6 @@ describe('M2.4: File Selection & Preview', () => {
     });
   });
 
-  it('M2.4.6: should display audio duration estimate', async () => {
-    const user = userEvent.setup();
-    renderWithProviders(<VoiceUpload />);
-    
-    const fileInput = screen.getByLabelText(/upload|select file/i) as HTMLInputElement;
-    const file = new File(['audio'], 'test.mp3', { type: 'audio/mpeg' });
-    
-    await user.upload(fileInput, file);
-    
-    await waitFor(() => {
-      expect(screen.queryByText(/\d+:\d{2}|duration/i)).toBeInTheDocument();
-    });
-  });
-
   it('M2.4.7: should allow clearing selected file', async () => {
     const user = userEvent.setup();
     renderWithProviders(<VoiceUpload />);
@@ -866,127 +851,6 @@ describe('M2.7: Upload Errors', () => {
   });
 });
 
-describe('M2.8: Quality Evaluation Polling', () => {
-  it('M2.8.1: should poll /evaluate/voice/:id/poll immediately after upload', async () => {
-    const user = userEvent.setup();
-    const pollSpy = vi.fn();
-    
-    server.use(
-      rest.get('*/evaluate/voice/:id/poll', (req, res, ctx) => {
-        pollSpy();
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
-      expect(pollSpy).toHaveBeenCalled();
-    });
-  });
-
-  it('M2.8.3: should stop polling when status is ready', async () => {
-    const user = userEvent.setup();
-    const pollSpy = vi.fn();
-    
-    server.use(
-      rest.get('*/evaluate/voice/:id/poll', (req, res, ctx) => {
-        pollSpy();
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
-      expect(pollSpy).toHaveBeenCalled();
-    });
-    
-    const initialCallCount = pollSpy.mock.calls.length;
-    
-    await new Promise(r => setTimeout(r, 100));
-    
-    expect(pollSpy.mock.calls.length).toBe(initialCallCount);
-  });
-
-  it('M2.8.5: should show "Evaluating..." status during polling', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/evaluate/voice/:id/poll', (_req, res, ctx) => res(ctx.json({ status: 'evaluating' })))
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
-      expect(screen.getByText(/evaluating|checking quality/i)).toBeInTheDocument();
-    });
-  });
-
-  it('M2.8.6: should show progress indicator during polling', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/evaluate/voice/:id/poll', (_req, res, ctx) => res(ctx.json({ status: 'evaluating', progress: 65 })))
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
-      expect(screen.getByRole('progressbar')).toBeInTheDocument();
-    });
-  });
-
-  it('M2.8.8: should allow user to cancel polling', async () => {
-    const user = userEvent.setup();
-    server.use(
-      rest.get('*/evaluate/voice/:id/poll', (_req, res, ctx) => res(ctx.json({ status: 'evaluating' })))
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
-    const cancelButton = await screen.findByRole('button', { name: /cancel/i });
-    await user.click(cancelButton);
-    
-    await waitFor(() => {
-      expect(screen.queryByText(/evaluating/i)).not.toBeInTheDocument();
-    });
-  });
-});
-
 describe('M2.10: Voice Library Display', () => {
   it('M2.10.1: should fetch and display all user voices', async () => {
     server.use(
```

### `frontend/tests/mocks/ai-evaluation-handlers.ts`

Delete the file.

## Execution Steps

1. Confirm that `git status --short` lists only `CLAUDE.md` and `docs/.ai/public-readiness-fixes/`.
2. Create `page-content.spec.tsx`, apply the diff with `git apply` from the repository root, and delete `ai-evaluation-handlers.ts`.
3. Run the commands below, and record the result in `Plan.md` Execution Status.

## Acceptance / Completion Criteria

1. All 19 new cases fail because the content is still shown or the evaluation is still requested, not because of setup. The failing line is each test's check that something is absent.
2. Every other frontend test passes: 325 passed, 0 skipped.
3. The removed tests are exactly the 17 marked PM-4 in the Plan's Tests Removed list.
4. Only the five files in scope changed, apart from `docs/.ai/public-readiness-fixes/` and the expected `CLAUDE.md`.

## Verification

### Commands

PowerShell, from the repository root. Logs go to the temporary folder; only summaries are recorded.

```powershell
npm --prefix frontend test -- --run *> $env:TEMP\pm4-frontend.log
git diff --patience -U0 -- frontend/tests | Select-String "^-\s+it\('"
git status --short
```

The first command ends with an exit code other than 0, because RED tests fail. The whole suite runs because the Plan's success criteria include the other frontend tests. No type-check is needed: it covers only `src`, which does not change.

### Affected Tests

- `voice.spec.tsx` (76 tests, 70 after the removals) and `tts.spec.tsx` (94, 83 after): changed directly.
- They are the only files that import the changed fixture, the deleted mock or the two components, found by searching `frontend/tests`.
- `auth.spec.tsx`, `auth-api.spec.tsx` and `tts-provider-choice.spec.tsx`: not affected.

### Expected Evidence

Expected / Predicted — Not Yet Verified.

| Check | Expected |
| --- | --- |
| Frontend suite | 1 file failed, 5 passed; 19 tests failed, 325 passed, 0 skipped |
| Failing tests | Only PM-4.1 to PM-4.14 |
| Removed test names | 17 lines |
| `git status --short` | The five files, `CLAUDE.md` and `docs/.ai/public-readiness-fixes/` |

- Preserved-behavior tests (expected to pass at RED): none

### Planning-Time Dry Run

Run on 2026-12-25 in a clone outside the repository, on this machine. This is not milestone evidence.

| Command | Result |
| --- | --- |
| The new file and the diff taken from this document, on a clean clone at `e40c7c6`, with the mock deleted | Applied; exactly the five files changed |
| `npx vitest --run tests/page-content.spec.tsx tests/voice.spec.tsx tests/tts.spec.tsx tests/tts-provider-choice.spec.tsx` | 19 failed, 172 passed. Every failure is at a check that something is absent. PM-4.12 found one request outside the voice and inference services. |
| The same command, with a trial version of the PM-5 change that also deletes the rate limit, quality and evaluation code | 191 passed, 0 failed. Only the title of PM-4.12 changed after this run. |
| `npm run type-check`, with the trial change | Exit code 0 |
| `git diff --patience -U0`, filtered to removed test names | 17 lines, the tests marked PM-4 |
| `npx prettier --check --end-of-line auto tests/page-content.spec.tsx` | Passed |

325 is the 172 tests above plus 153 in the two sign-in test files, which this milestone does not touch. The trial change is not part of this plan.

Deferred to execution on this machine: the frontend suite in one run, with the two sign-in test files.

## Risks

| Risk | Handling |
| --- | --- |
| A test that checks two things stops at the first. In RED, PM-4.1, PM-4.2, PM-4.8 and PM-4.13 do not reach their last checks. | The trial change showed that all of them can pass. PM-5 must satisfy every check. |
| **Finding: the library shows broken values for Google voices.** They have no format, size or upload date, so the page prints an empty format, "NaN MB" and "Invalid Date". | Outside the approved scope, so not tested here. PM-5 removes only the length line. Tell me if you want the rest fixed. |
| **Finding: some error advice still mentions a rate limit or quota**, but only when a service answers 429 (`GenerationErrorDisplay.tsx:21`, `:82`; `VoiceUpload.tsx:307`). | Left as it is: it explains a real refusal, not the invented 10,000 limit. M2.7.4 checks the upload message. |

No identity, role or ownership comparison is involved.

## Pre-authorized Contingencies

None.

## Rollback / Recovery

Reverse the diff with `git apply -R`, delete `page-content.spec.tsx`, and restore only `ai-evaluation-handlers.ts` from `e40c7c6`.

## Explicitly Out of Scope

- Production code. PM-5 changes it, with its own plan.
- Play in the library (PM-6 and PM-7), and lint (PM-8).
- The length and position shown while playing generated audio, which are real.
- M3.8.5, M3.8.6 and M3.9.6, which stay (PD-7).

## Human Review

Status: Executed on 2026-12-25 — see PM-4 evidence in `Plan.md`. Approved by Avinash Srivastava on 2026-12-25.
