import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useVoice } from '@/hooks/useVoice';
import { VoiceAPI } from '@/services/voiceApi';

interface VoiceUploadProps {
  onUploadStart?: () => void;
  onUploadComplete?: (voiceId: string) => void;
}

export function VoiceUpload({ onUploadStart, onUploadComplete }: VoiceUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadSpeed, setUploadSpeed] = useState('');
  const [timeRemaining, setTimeRemaining] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const auth = useAuth();
  const { dispatch: voiceDispatch } = useVoice();

  // Create preview URL when file is selected, cleanup on unmount or file change
  useEffect(() => {
    if (selectedFile) {
      const url = URL.createObjectURL(selectedFile);
      setPreviewUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    }
    setPreviewUrl(null);
  }, [selectedFile]);

  // Calculate upload speed and time remaining
  useEffect(() => {
    if (!isUploading || !startTime || uploadProgress === 0 || !selectedFile) return;

    const elapsedMs = Date.now() - startTime;
    const bytesUploaded = (selectedFile.size * uploadProgress) / 100;
    const speedBytesPerMs = bytesUploaded / elapsedMs;

    if (speedBytesPerMs > 0) {
      const speedMBps = speedBytesPerMs * 1000 / (1024 * 1024);
      const speedText = speedMBps > 1 
        ? `${speedMBps.toFixed(2)} MB/s` 
        : `${(speedMBps * 1024).toFixed(0)} KB/s`;
      setUploadSpeed(speedText);

      const remainingBytes = selectedFile.size * (100 - uploadProgress) / 100;
      const remainingMs = speedBytesPerMs > 0 ? remainingBytes / speedBytesPerMs : 0;
      const remainingSeconds = Math.ceil(remainingMs / 1000);

      if (remainingSeconds > 0 && uploadProgress < 100) {
        const mins = Math.floor(remainingSeconds / 60);
        const secs = remainingSeconds % 60;
        setTimeRemaining(`${mins}m ${secs}s remaining`);
      }
    }
  }, [uploadProgress, isUploading, startTime, selectedFile]);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    // Validate file type (check both MIME type and extension)
    const validTypes = ['audio/mpeg', 'audio/wav', 'audio/ogg'];
    const validExtensions = ['.mp3', '.wav', '.ogg'];
    const fileExtension = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
    const hasValidType = validTypes.includes(file.type) || validExtensions.includes(fileExtension);
    
    if (!hasValidType) {
      setError('Invalid file type: audio files only (MP3, WAV, OGG)');
      return;
    }

    // Validate file size (100 MB)
    if (file.size > 100 * 1024 * 1024) {
      setError('File too large: maximum 100 MB allowed');
      return;
    }

    // Validate not empty
    if (file.size === 0) {
      setError('Empty file: no content (0 bytes)');
      return;
    }

    setSelectedFile(file);
    setError(null);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setUploadProgress(0);
    setUploadSpeed('');
    setTimeRemaining('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file');
      return;
    }
    if (!auth.token) {
      setError('Authentication required');
      return;
    }

    try {
      setIsUploading(true);
      setUploadProgress(0);
      setUploadSpeed('');
      setTimeRemaining('');
      setStartTime(Date.now());
      abortControllerRef.current = new AbortController();
      onUploadStart?.();

      const formData = new FormData();
      formData.append('file', selectedFile);

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => (prev < 90 ? prev + Math.random() * 30 : prev));
      }, 200);

      const voice = await VoiceAPI.uploadVoice(formData, auth.token);

      clearInterval(progressInterval);
      
      // Force progress to 100% and flush that render before clearing upload state
      setUploadProgress(100);
      
      // Small delay to allow progress update to render before clearing isUploading
      await new Promise(resolve => setTimeout(resolve, 50));
      
      voiceDispatch({ type: 'ADD_VOICE', payload: voice });
      onUploadComplete?.(voice.id);

      // Now reset upload state
      setIsUploading(false);
      setStartTime(null);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Upload failed';
      setError(mapErrorToUserMessage(errorMsg));
      setIsUploading(false);
      setStartTime(null);
    }
  };

  const mapErrorToUserMessage = (error: string): string => {
    if (error.includes('400')) return 'Invalid format: file format not supported';
    if (error.includes('401')) return 'Unauthorized: please log in again';
    if (error.includes('413')) return 'File too large: maximum 100 MB allowed';
    if (error.includes('429')) return 'Rate limit: too many requests, please try later';
    if (error.includes('500')) return 'Server error: the voice could not be uploaded, please try again';
    if (error.includes('Network') || error.includes('offline') || error.includes('Failed to fetch')) return 'Network error: connection failed';
    return error;
  };

  const handleCancel = () => {
    abortControllerRef.current?.abort();
    setIsUploading(false);
    setUploadProgress(0);
    setUploadSpeed('');
    setTimeRemaining('');
    setStartTime(null);
  };

  const handleRetry = async () => {
    setError(null);
    await handleUpload();
  };

  const handleDismissError = () => {
    setError(null);
  };

  return (
    <div className="voice-upload p-4 border rounded">
      <h3 className="text-lg font-semibold mb-4">Upload Voice</h3>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 rounded">
          <p className="text-red-700 mb-2">{error}</p>
          <div className="flex gap-2">
            <button
              onClick={handleRetry}
              className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
            >
              Retry
            </button>
            <button
              onClick={handleDismissError}
              className="px-3 py-1 bg-gray-500 text-white rounded text-sm hover:bg-gray-600"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="mb-4">
        <label htmlFor="voice-file" className="block text-sm font-medium mb-1">
          Select File
        </label>
        <input
          id="voice-file"
          name="voice-file"
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          disabled={isUploading}
          className="w-full mb-2"
        />

        {selectedFile && (
          <div className="mb-4 p-3 bg-gray-100 rounded">
            <p className="font-semibold">{selectedFile.name}</p>
            <p className="text-sm text-gray-600">Size: {formatFileSize(selectedFile.size)}</p>
            <div className="mt-2">
              <audio 
                data-testid="audio-preview"
                controls 
                className="w-full"
              >
                <source src={previewUrl || ''} type={selectedFile.type} />
                Your browser does not support the audio element.
              </audio>
            </div>
          </div>
        )}

        {isUploading && (
          <div className="mb-4">
            <div 
              className="w-full bg-gray-200 rounded h-2"
              role="progressbar"
              aria-valuenow={uploadProgress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="bg-blue-500 h-2 rounded transition-all"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <div className="flex justify-between text-sm text-gray-600 mt-1 mb-1">
              <span>{Math.round(uploadProgress)}% uploaded</span>
              <span>{uploadSpeed}</span>
            </div>
            {timeRemaining && <p className="text-sm text-gray-600 mb-1">{timeRemaining}</p>}
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={handleUpload}
            disabled={!selectedFile || isUploading}
            className="flex-1 px-4 py-2 bg-green-500 text-white rounded disabled:bg-gray-300"
          >
            {isUploading ? 'In Progress...' : 'Upload'}
          </button>
          {isUploading && (
            <button
              onClick={handleCancel}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Cancel
            </button>
          )}
          {!isUploading && (
            <button
              onClick={handleClearFile}
              disabled={!selectedFile}
              className="px-4 py-2 bg-gray-500 text-white rounded disabled:bg-gray-300"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
