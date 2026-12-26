import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useVoice } from '@/hooks/useVoice';
import { VoiceAPI } from '@/services/voiceApi';
import type { Voice } from '@/types/voice';

export function VoiceLibrary() {
  const [isLoading, setIsLoading] = useState(false);
  const [unplayableVoiceId, setUnplayableVoiceId] = useState<string | null>(null);
  const auth = useAuth();
  const { state: voiceState, dispatch: voiceDispatch } = useVoice();
  const playingVoiceRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!auth.token) return;

    const fetchVoices = async () => {
      if (!auth.token) return;
      try {
        setIsLoading(true);
        const voices = await VoiceAPI.listVoices(auth.token);
        voiceDispatch({ type: 'SET_VOICES', payload: voices });
      } catch (error) {
        console.error('Failed to fetch voices:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchVoices();
  }, [auth.token, voiceDispatch]);

  const handleDelete = async (voiceId: string) => {
    if (!auth.token) return;

    const voice = voiceState.voices.find((entry) => entry.id === voiceId);
    const isSystemVoice = voice?.provider === 'google' || (voiceId.startsWith('en-') || voiceId.startsWith('hi-'));
    if (isSystemVoice) return;

    if (!window.confirm('Are you sure you want to delete this voice?')) return;

    try {
      await VoiceAPI.deleteVoice(voiceId, auth.token);
      voiceDispatch({ type: 'DELETE_VOICE', payload: voiceId });
    } catch (error) {
      console.error('Failed to delete voice:', error);
    }
  };

  const handleRename = async (voice: Voice) => {
    const newName = window.prompt('Enter new voice name:', voice.name);
    if (!newName || newName === voice.name || !auth.token) return;

    try {
      const updatedVoice = await VoiceAPI.renameVoice(voice.id, newName, auth.token);
      voiceDispatch({ type: 'UPDATE_VOICE', payload: updatedVoice });
    } catch (error) {
      console.error('Failed to rename voice:', error);
    }
  };

  const handlePlay = (voiceId: string) => {
    if (playingVoiceRef.current) {
      playingVoiceRef.current.pause();
    }
    setUnplayableVoiceId(null);

    const audio = new Audio(VoiceAPI.getSampleUrl(voiceId));
    playingVoiceRef.current = audio;
    audio.play().catch((error) => {
      // Starting another sample interrupts this one, which is not a failure
      if (playingVoiceRef.current !== audio) return;
      console.error('Failed to play voice sample:', error);
      setUnplayableVoiceId(voiceId);
    });
  };

  // Google voices have no upload date. Counting them as the newest puts them first.
  const uploadTime = (voice: Voice) =>
    voice.uploadedAt ? new Date(voice.uploadedAt).getTime() : Number.MAX_SAFE_INTEGER;
  const sortedVoices = [...voiceState.voices].sort((a, b) => uploadTime(b) - uploadTime(a));

  if (isLoading) {
    return <div className="p-4">Loading voices...</div>;
  }

  if (sortedVoices.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500">
        No voices yet. Upload your first voice to get started!
      </div>
    );
  }

  return (
    <div className="voice-library p-4">
      <h2 className="text-2xl font-bold mb-4">My Voices</h2>
      <div className="space-y-3">
        {sortedVoices.map((voice) => {
          const isSystemVoice = voice.provider === 'google' || voice.id.startsWith('en-') || voice.id.startsWith('hi-');

          return (
            <div key={voice.id} className="p-4 border rounded bg-gray-50">
              <div className="mb-2">
                <h3 className="font-semibold">{voice.name}</h3>
                <div className="text-sm text-gray-600 space-y-1 mt-2">
                  {voice.format && <p>Format: {voice.format}</p>}
                  {voice.fileSize !== undefined && (
                    <p>Size: {(voice.fileSize / 1024 / 1024).toFixed(1)} MB</p>
                  )}
                  {voice.uploadedAt && (
                    <p>Uploaded: {new Date(voice.uploadedAt).toLocaleDateString()}</p>
                  )}
                </div>
              </div>

              {unplayableVoiceId === voice.id && (
                <p role="alert" className="text-sm text-red-600">
                  This sample could not be played.
                </p>
              )}

              <div className="mt-3 flex gap-2">
                {!isSystemVoice && (
                  <button
                    onClick={() => handlePlay(voice.id)}
                    className="flex-1 px-3 py-1 bg-blue-500 text-white text-sm rounded"
                  >
                    Play
                  </button>
                )}
                <button
                  onClick={() => handleRename(voice)}
                  className="flex-1 px-3 py-1 bg-yellow-500 text-white text-sm rounded"
                >
                  Edit
                </button>
                {!isSystemVoice && (
                  <button
                    onClick={() => handleDelete(voice.id)}
                    className="flex-1 px-3 py-1 bg-red-500 text-white text-sm rounded"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
