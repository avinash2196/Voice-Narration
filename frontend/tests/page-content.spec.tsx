// ============================================================================
// The pages show only what is real (public-readiness-fixes PM-4;
// requirements PR-8, PR-9, PR-10; decisions PD-1, PD-3, PD-5), and the library,
// history and home page fixes (library-and-history-fixes LM-1; LR-1 to LR-4).
//
// The voice and inference services are msw stand-ins that answer as the approved
// API contract defines. A catch-all handler answers every other request, so no
// request leaves the test process.
// ============================================================================

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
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

describe('LM-1: generation history (LR-1)', () => {
  // The history list the service returns stays empty, so every entry shown comes from the page
  async function generateOnSpeechPage() {
    openPage('/tts');
    await waitForSpeechForm();
    await generateSpeech();
    await screen.findByTestId('audio-player-container');
  }

  it('LM-1.1: lists a generation once when its result is ready at once', async () => {
    await generateOnSpeechPage();

    expect(screen.getAllByTestId(/^history-item-/)).toHaveLength(1);
  });

  it('LM-1.2: lists a generation once when its result arrives after polling', async () => {
    let statusChecks = 0;
    server.use(
      rest.post(`${INFERENCE}/inference/jobs/:jobId/infer`, (req, res, ctx) =>
        res(ctx.json({ job_id: req.params.jobId, status: 'processing' }))
      ),
      rest.get(`${INFERENCE}/inference/jobs/:jobId/output`, (_req, res, ctx) => {
        statusChecks += 1;
        return res(ctx.json({ audio_bytes: 'UklGRg==', duration_seconds: 2 }));
      })
    );
    await generateOnSpeechPage();

    expect(statusChecks).toBe(1);
    expect(screen.getAllByTestId(/^history-item-/)).toHaveLength(1);
  });
});

describe('LM-1: voice library (LR-2, LR-3)', () => {
  function detailLines(name: string) {
    const details = screen.getByRole('heading', { name }).nextElementSibling;
    return Array.from(details!.children).map(({ textContent }) => textContent);
  }

  it('LM-1.3: shows format, size and upload date only for a voice that has them', async () => {
    openPage('/voices');
    await screen.findByText(UPLOADED_VOICE.name);

    const uploadDate = new Date(UPLOADED_VOICE.uploadedAt).toLocaleDateString();
    expect(detailLines(UPLOADED_VOICE.name)).toEqual([
      'Format: WAV',
      'Size: 0.1 MB',
      `Uploaded: ${uploadDate}`,
    ]);
    expect(detailLines(GOOGLE_VOICE.name)).toEqual([]);
    expect(document.body).not.toHaveTextContent(/NaN|Invalid Date/);
  });

  it('LM-1.4: lists Google voices first, then uploads with the newest first', async () => {
    const hindiVoice = { ...GOOGLE_VOICE, id: 'hi-IN-Neural2-A', name: 'Google Neural2-A (Hindi)' };
    const oldest = { ...UPLOADED_VOICE, id: 'voice-1', name: 'Oldest', uploadedAt: '2026-11-11T10:00:00' };
    const middle = { ...UPLOADED_VOICE, id: 'voice-2', name: 'Middle', uploadedAt: '2026-11-12T10:00:00' };
    const newest = { ...UPLOADED_VOICE, id: 'voice-3', name: 'Newest', uploadedAt: '2026-11-13T10:00:00' };
    voices = [middle, GOOGLE_VOICE, oldest, newest, hindiVoice];
    openPage('/voices');

    const heading = await screen.findByRole('heading', { name: 'My Voices' });
    const names = within(heading.parentElement!)
      .getAllByRole('heading', { level: 3 })
      .map(({ textContent }) => textContent);
    expect(names).toEqual([GOOGLE_VOICE.name, hindiVoice.name, 'Newest', 'Middle', 'Oldest']);
  });
});

describe('LM-1: home page (LR-4)', () => {
  it('LM-1.5: says which voices can be deleted and which cannot', async () => {
    await openHomePage();

    const answer = screen.getByRole('heading', { name: 'Delete voice?' }).nextElementSibling;
    expect(answer).toHaveTextContent(/record.*upload/i);
    expect(answer).toHaveTextContent(/Google voices cannot/i);
    expect(answer).not.toHaveTextContent(/any voice/i);
  });
});
