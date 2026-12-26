// ============================================================================
// M3-RED MSW HANDLERS: TTS Service Mocking (Port 8003)
// ============================================================================

import { rest } from 'msw';
import { errorResponses, mockGeneration1, mockGenerationHistory, mockRateLimit } from '../fixtures/tts';

const TTS_API_BASE_URL = 'http://localhost:8003';
const VOICE_API_BASE_URL = 'http://localhost:8002';

// ============================================================================
// TTS SERVICE HANDLERS (Port 8003)
// ============================================================================

export const ttsHandlers = [
  // ========================================================================
  // POST /generate - Submit text for TTS generation
  // ========================================================================
  rest.post(`${TTS_API_BASE_URL}/generate`, (req, res, ctx) => {
    const body = req.body as any;
    const { text, voiceId, provider } = body;

    // Validate text
    if (!text || text.trim() === '') {
      return res(ctx.status(400), ctx.json(errorResponses.emptyText));
    }

    // Validate voice
    if (!voiceId) {
      return res(ctx.status(400), ctx.json(errorResponses.invalidVoice));
    }

    // Validate provider
    if (!provider) {
      return res(ctx.status(400), ctx.json(errorResponses.invalidProvider));
    }

    // Success: Return 202 Accepted with generation ID
    return res(
      ctx.status(202),
      ctx.json({
        id: `gen-${Date.now()}`,
        text,
        voiceId,
        provider,
        status: 'processing',
        createdAt: new Date().toISOString(),
      })
    );
  }),

  // ========================================================================
  // GET /generate/:id/status - Poll for generation status
  // ========================================================================
  rest.get(`${TTS_API_BASE_URL}/generate/:id/status`, (req, res, ctx) => {
    const { id } = req.params;

    // Simulate different statuses based on ID patterns
    if (id.includes('processing')) {
      return res(
        ctx.status(200),
        ctx.json({
          id,
          status: 'processing',
          progress: 45,
          estimatedTimeRemaining: 30,
        })
      );
    }

    if (id.includes('ready')) {
      return res(
        ctx.status(200),
        ctx.json({
          id,
          status: 'ready',
          progress: 100,
          audioFormat: 'mp3',
          audioSize: 15000,
          audioDuration: 1.5,
          quality: 95,
        })
      );
    }

    if (id.includes('failed')) {
      return res(
        ctx.status(200),
        ctx.json({
          id,
          status: 'failed',
          error: 'Provider error',
          errorCode: 'PROVIDER_ERROR',
        })
      );
    }

    // Default: Ready status
    return res(
      ctx.status(200),
      ctx.json({
        id,
        status: 'ready',
        progress: 100,
        audioFormat: 'mp3',
        audioSize: 15000,
        audioDuration: 1.5,
        quality: 92,
      })
    );
  }),

  // ========================================================================
  // GET /generate/:id/audio - Stream generated audio
  // ========================================================================
  rest.get(`${TTS_API_BASE_URL}/generate/:id/audio`, (req, res, ctx) => {
    const { id } = req.params;

    // Simulate audio stream
    const audioData = new Uint8Array([
      0xff, 0xfb, 0x90, 0x00, // MP3 header
      ...Array(14996).fill(0x00),
    ]);

    return res(
      ctx.status(200),
      ctx.set('Content-Type', 'audio/mp3'),
      ctx.set('Content-Length', '15000'),
      ctx.body(audioData)
    );
  }),

  // ========================================================================
  // DELETE /generate/:id - Cancel generation
  // ========================================================================
  rest.delete(`${TTS_API_BASE_URL}/generate/:id`, (req, res, ctx) => {
    const { id } = req.params;

    if (!id) {
      return res(ctx.status(400), ctx.json({ error: 'Generation ID required' }));
    }

    return res(
      ctx.status(200),
      ctx.json({
        success: true,
        message: 'Generation cancelled',
        generationId: id,
      })
    );
  }),

  // ========================================================================
  // GET /inference/generations - Generation history
  // (API-Contract.md, Inference Generation History)
  // ========================================================================
  rest.get(`${TTS_API_BASE_URL}/inference/generations`, (req, res, ctx) => {
    const skip = Number(req.url.searchParams.get('skip')) || 0;
    const limit = Number(req.url.searchParams.get('limit')) || 20;
    const entries = mockGenerationHistory.data.map((generation) => ({
      job_id: generation.id,
      text: generation.text,
      voice_id: generation.voiceId,
      duration_seconds: generation.audioDuration,
      file_path: `./audio_storage/generations/${generation.id}.wav`,
      format: 'wav',
      status: 'complete',
      created_at: generation.createdAt,
    }));

    return res(
      ctx.status(200),
      ctx.json({ items: entries.slice(skip, skip + limit), total: entries.length, skip, limit })
    );
  }),

  // ========================================================================
  // GET /rate-limit - Get rate limit status
  // ========================================================================
  rest.get(`${TTS_API_BASE_URL}/rate-limit`, (req, res, ctx) => {
    const provider = req.url.searchParams.get('provider') || 'google';

    const rateLimitData = {
      google: mockRateLimit.google,
      elevenlabs: mockRateLimit.elevenlabs,
      azure: mockRateLimit.azure,
    };

    const limit = rateLimitData[provider as keyof typeof rateLimitData] || mockRateLimit.google;

    return res(ctx.status(200), ctx.json(limit));
  }),

  // ========================================================================
  // GET /inference/backends - Provider list
  // (API-Contract.md, Inference Provider List)
  // ========================================================================
  rest.get(`${TTS_API_BASE_URL}/inference/backends`, (_req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        backends: [
          {
            name: 'azure',
            provider_class: 'AzureSpeechProvider',
            description: 'Azure Cognitive Services Speech (requires AZURE_SPEECH_KEY + AZURE_SPEECH_REGION)',
          },
          {
            name: 'chatterbox',
            provider_class: 'ChatterboxClient',
            description: 'Chatterbox voice cloning (deployed Cloud Run service)',
          },
          {
            name: 'google',
            provider_class: 'GoogleTextToSpeechProvider',
            description: 'Google Cloud Text-to-Speech (requires GOOGLE_APPLICATION_CREDENTIALS)',
          },
          {
            name: 'mock',
            provider_class: 'MockInferenceProvider',
            description: 'Deterministic mock for testing (no external deps)',
          },
        ],
      })
    );
  }),

  // ========================================================================
  // GET /voices/approved - Voices the TTS page offers, from the voice service
  // (API-Contract.md, Approved Voice List)
  // ========================================================================
  rest.get(`${VOICE_API_BASE_URL}/voices/approved`, (_req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        data: [
          {
            id: 'voice-1',
            name: 'Alex - Male',
            provider: 'google',
            language: 'en-US',
            gender: 'Male',
            approvalScore: 100,
            status: 'approved',
          },
          {
            id: 'voice-2',
            name: 'Samantha - Female',
            provider: 'google',
            language: 'en-US',
            gender: 'Female',
            approvalScore: 100,
            status: 'approved',
          },
          {
            id: 'voice-3',
            name: 'Morgan - Neutral',
            provider: 'google',
            language: 'en-US',
            gender: 'Neutral',
            approvalScore: 100,
            status: 'approved',
          },
        ],
      })
    );
  }),
];

// ============================================================================
// ERROR SCENARIO HANDLERS (for testing error conditions)
// ============================================================================

export const ttsErrorHandlers = {
  emptyText: rest.post(`${TTS_API_BASE_URL}/generate`, (req, res, ctx) =>
    res(ctx.status(400), ctx.json(errorResponses.emptyText))
  ),

  textTooLong: rest.post(`${TTS_API_BASE_URL}/generate`, (req, res, ctx) =>
    res(ctx.status(400), ctx.json(errorResponses.textTooLong))
  ),

  invalidVoice: rest.post(`${TTS_API_BASE_URL}/generate`, (req, res, ctx) =>
    res(ctx.status(400), ctx.json(errorResponses.invalidVoice))
  ),

  voiceNotApproved: rest.post(`${TTS_API_BASE_URL}/generate`, (req, res, ctx) =>
    res(ctx.status(400), ctx.json(errorResponses.voiceNotApproved))
  ),

  invalidProvider: rest.post(`${TTS_API_BASE_URL}/generate`, (req, res, ctx) =>
    res(ctx.status(400), ctx.json(errorResponses.invalidProvider))
  ),

  unauthorized: rest.post(`${TTS_API_BASE_URL}/generate`, (req, res, ctx) =>
    res(ctx.status(401), ctx.json(errorResponses.unauthorized))
  ),

  quotaExceeded: rest.post(`${TTS_API_BASE_URL}/generate`, (req, res, ctx) =>
    res(ctx.status(429), ctx.json(errorResponses.quotaExceeded))
  ),

  providerUnavailable: rest.post(`${TTS_API_BASE_URL}/generate`, (req, res, ctx) =>
    res(ctx.status(503), ctx.json(errorResponses.providerUnavailable))
  ),

  generationTimeout: rest.get(`${TTS_API_BASE_URL}/generate/:id/status`, (req, res, ctx) =>
    res(ctx.status(504), ctx.json(errorResponses.generationTimeout))
  ),

  rateLimitOnStatus: rest.get(`${TTS_API_BASE_URL}/generate/:id/status`, (req, res, ctx) =>
    res(ctx.status(429), ctx.json(errorResponses.quotaExceeded))
  ),

  streamingFailed: rest.get(`${TTS_API_BASE_URL}/generate/:id/audio`, (req, res, ctx) =>
    res(ctx.status(500), ctx.json({ error: 'Streaming failed' }))
  ),
};
