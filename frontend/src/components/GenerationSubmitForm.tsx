import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTTS } from '@/hooks/useTTS';
import { ttsApi } from '@/services/ttsApi';
import { TTSPollingService } from '@/services/ttsPollingService';
import { TextToSpeechInput } from './TextToSpeechInput';
import { VoiceSelector } from './VoiceSelector';
import { ProviderSelector } from './ProviderSelector';
import { LanguageSelector } from './LanguageSelector';

export function GenerationSubmitForm() {
  const auth = useAuth();
  const {
    generationText,
    selectedVoice,
    selectedProvider,
    selectedLanguage,
    dispatch,
  } = useTTS();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit =
    generationText.trim().length > 0 &&
    selectedVoice &&
    selectedProvider;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!canSubmit || !auth.token) return;

    setIsSubmitting(true);

    try {
      // Submit generation
      const generation = await ttsApi.submitGeneration(
        generationText,
        selectedVoice.id,
        selectedProvider,
        selectedLanguage,
        auth.token
      );

      dispatch({ type: 'START_GENERATION' });
      dispatch({ type: 'UPDATE_GENERATION', payload: generation });

      if (generation.status === 'ready') {
        dispatch({ type: 'GENERATION_COMPLETE', payload: generation });
        dispatch({ type: 'ADD_TO_HISTORY', payload: generation });
        return;
      }

      // Start polling for completion
      TTSPollingService.startPolling(generation.id, auth.token, {
        onProgress: (gen) => {
          dispatch({ type: 'UPDATE_GENERATION', payload: gen });
        },
        onComplete: (gen) => {
          dispatch({ type: 'GENERATION_COMPLETE', payload: gen });
          dispatch({ type: 'ADD_TO_HISTORY', payload: gen });
        },
        onError: (error) => {
          dispatch({ type: 'GENERATION_FAILED', payload: error });
        },
      }).catch((error) => {
        dispatch({
          type: 'GENERATION_FAILED',
          payload: error instanceof Error ? error.message : 'Generation failed',
        });
      });
    } catch (error) {
      dispatch({
        type: 'GENERATION_FAILED',
        payload: error instanceof Error ? error.message : 'Failed to submit generation',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" data-testid="generation-form">
      <TextToSpeechInput />

      <VoiceSelector />

      <ProviderSelector />

      {selectedProvider === 'chatterbox' && <LanguageSelector />}

      <button
        type="submit"
        disabled={!canSubmit || isSubmitting}
        className={`w-full py-2 px-4 rounded-lg font-medium transition ${
          canSubmit && !isSubmitting
            ? 'bg-blue-600 text-white hover:bg-blue-700'
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
        data-testid="generate-button"
      >
        {isSubmitting ? 'Generating...' : 'Generate Speech'}
      </button>
    </form>
  );
}
