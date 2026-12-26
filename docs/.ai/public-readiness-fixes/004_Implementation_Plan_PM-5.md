# Implementation Plan

## Milestone

PM-5 — Page content GREEN (`docs/.ai/public-readiness-fixes/Plan.md`)

## Milestone Type

GREEN

## Review Summary

- **Behavior change:** the pages stop showing things that are not real, and an upload no longer asks for an evaluation. The new wording is in [Page wording](#page-wording).
- **Requirements covered:** PR-8, PR-9, PR-10, and decisions PD-1, PD-3, PD-4, PD-5.
- **Files:** 16 modified and 4 deleted, all under `frontend/`. None created. About 800 lines go and 29 come in.
- **Tests added:** none. The 19 failing PM-4 cases must pass.
- **Verification:** the six frontend test files and type-check. Expected: 344 passed, 0 failed, 0 skipped; type-check exit code 0.
- **Needs attention:** the new wording, and choices IP5-1 to IP5-5.

## Authoritative References

| Document | Status |
| --- | --- |
| `docs/.ai/public-readiness-fixes/requirements.md` | Approved by Avinash Srivastava on 2026-12-25 |
| `docs/.ai/public-readiness-fixes/Plan.md` | Approved by Avinash Srivastava on 2026-12-25 |
| `docs/.ai/public-readiness-fixes/001_Implementation_Plan_PM-1.md` | Approved by Avinash Srivastava and executed on 2026-12-25 |
| `docs/.ai/public-readiness-fixes/002_Implementation_Plan_PM-2_PM-3.md` | Approved by Avinash Srivastava and executed on 2026-12-25 |
| `docs/.ai/public-readiness-fixes/003_Implementation_Plan_PM-4.md` | Approved by Avinash Srivastava and executed on 2026-12-25 |
| `docs/.ai/chatterbox-original-app/API-Contract.md` | Approved by Avinash Srivastava on 2026-11-13. Unchanged |

There is no product-level `docs/requirements.md` and no `docs/code-standards.md`.

## Carried-Forward Decisions

From `003_Implementation_Plan_PM-4.md`:

- The home page names both Google and Chatterbox (IP4-1).
- A failed upload does not blame an evaluation service (IP4-2).
- The tests check visible text, and this plan proposes the exact wording (IP4-4).

## Preconditions / Predecessor Evidence

- PM-4 is completed with valid RED evidence: 19 failed for the approved reasons, 325 passed (`Plan.md`, PM-4 evidence).
- Its changes are uncommitted on purpose, on top of `e40c7c6`. `prepare-pr` commits PM-4 and PM-5 together. `CLAUDE.md` is an expected new file and is not part of this milestone.
- PM-5 is `Pending`, with no earlier Implementation Plan.

## Current Repository State

All under `frontend/`:

- The rate limit is a fixed value made up in `src/services/ttsApi.ts:177`. Both pages fetch it, and two places show it: `RateLimitDisplay.tsx` and `src/components/GenerationSubmitForm.tsx:98`.
- `QualityMetrics.tsx` is used only by the two pages. It is the only reader of `quality`, `audioFormat` and `audioDuration` (`src/types/tts.ts:9-12`). `AudioPlayer.tsx:112` still reads `audioSize`.
- `VoiceApproval.tsx` is used by no page. It is the only user of `voiceEvaluationPoller.ts`.
- `VoiceUpload.tsx:286` starts the evaluation after an upload.
- The evaluation address is set in `src/utils/api-config.ts:11`, `src/utils/constants.ts:39` and `.env.development:5`.
- When Google is selected, the voice list shows Google voices. When Chatterbox is selected, it shows only recorded and uploaded voices (`VoiceSelector.tsx:22-46`). The new wording relies on this.
- A test file imports `RATE_LIMIT_PER_HOUR` (`tests/auth-api.spec.tsx:8`).

## Files in Scope

### Files to Create

None.

### Files to Modify

All under `frontend/`:

- `.env.development`
- `src/App.tsx`
- `src/components/GenerationErrorDisplay.tsx`
- `src/components/GenerationSubmitForm.tsx`
- `src/components/VoiceLibrary.tsx`
- `src/components/VoiceSelector.tsx`
- `src/components/VoiceUpload.tsx`
- `src/context/TTSContext.tsx`
- `src/pages/TextToSpeech.tsx`
- `src/pages/VoiceManagement.tsx`
- `src/services/ttsApi.ts`
- `src/services/voiceApi.ts`
- `src/types/tts.ts`
- `src/types/voice.ts`
- `src/utils/api-config.ts`
- `src/utils/constants.ts`

### Files to Delete

- `frontend/src/components/QualityMetrics.tsx`
- `frontend/src/components/RateLimitDisplay.tsx`
- `frontend/src/components/VoiceApproval.tsx`
- `frontend/src/services/voiceEvaluationPoller.ts`

## Proposed Changes

### Page wording

| Where | Before | After |
| --- | --- | --- |
| Home, Step 2, Enter text | Up to 5,000 characters | Type or paste your text |
| Home, Step 2, Select a voice | Choose from approved voices | Choose from your voice list |
| Home, Step 2, Pick a provider | Google, ElevenLabs, or Azure | Google or Chatterbox |
| Home, Features | Quality Metrics: Monitor audio quality | Removed. The other three stay, in three columns. |
| Home, What's the workflow? | Record or upload voice → Wait for approval → Use to generate speech | Record or upload voice → Choose Chatterbox and your voice → Generate speech |
| Home, fourth question | How long is approval? Typically within minutes. Check your library for updates. | When can I use my voice? As soon as it is in your library. |
| Home, Which providers? | Google TTS, ElevenLabs, and Azure Text-to-Speech | Google for its built-in voices, and Chatterbox for your own voices |
| Voice page, library text | Approved voices can be used for TTS generation. | You can use them as soon as they are listed here. |
| Voice page, Quick Tips | Wait for admin approval before using voices for TTS generation | Removed |
| Voice page, Quick Tips | Use approved voices in the TTS generation page to create audio | Choose Chatterbox as the provider to generate speech with your own voices |
| Speech form, no voices | No approved voices available | No voices available |
| Speech form, wrong voice | Please select a valid voice from the approved list. | Please select a valid voice from the list. |
| Upload form, server error | Server error: evaluation service temporarily unavailable | Server error: the voice could not be uploaded, please try again |

### Removed from the pages

| Where | What goes |
| --- | --- |
| Speech page, and Generate Speech tab | Both rate limit boxes and the quality panel |
| Voice library | The "Duration" line, the approval status and the score. Format, size and upload date stay. |
| Upload form | The estimated duration, and the evaluation with its progress, errors and Cancel. Cancel during the upload itself stays. |

### Code changes by file

1. **`App.tsx`**: the home page wording above; the feature grid has 3 columns instead of 4.
2. **`TextToSpeech.tsx`, `VoiceManagement.tsx`**: remove the rate limit request, both panels and their imports. `VoiceManagement.tsx` also gets its new wording.
3. **`GenerationSubmitForm.tsx`**: remove the rate limit box and its part in enabling the Generate button. The invented limit always had 10,000 left, so the button works as before.
4. **`VoiceLibrary.tsx`**: remove the length, status and score, and the column layout only they needed.
5. **`VoiceUpload.tsx`**: remove the evaluation and the estimated duration; new server error text. After an upload the form still tells the page and then clears.
6. **`VoiceSelector.tsx`, `GenerationErrorDisplay.tsx`**: wording only.
7. **`ttsApi.ts`, `TTSContext.tsx`, `types/tts.ts`**: remove `getRateLimit`, the `RateLimit` type, its state and two actions, and the three fields only the quality panel read.
8. **`voiceApi.ts`, `types/voice.ts`**: remove `pollEvaluation`, `getEvaluationScore` and `EvaluationResult`.
9. **`api-config.ts`, `constants.ts`, `.env.development`**: remove the evaluation address.
10. **Delete** the four files listed above.

### Choices for you to accept or change

| ID | Choice | Reason | Alternative |
| --- | --- | --- | --- |
| IP5-1 | The Quality Metrics feature is removed, not replaced. | Nothing new needs to be claimed. | Put another real feature there, such as generation history |
| IP5-2 | The approval question becomes "When can I use my voice?" | It answers the same visitor question truthfully, and the four-box layout stays. | Remove the question |
| IP5-3 | The new text says to choose Chatterbox for your own voices. | With Google selected, your own voices are not in the list. | Say only "choose your voice" |
| IP5-4 | The unused evaluation address in `constants.ts` is removed too. | It is part of the evaluation setting named in PD-4. | Leave it |
| IP5-5 | Three unused rate limit constants in `constants.ts` stay. | They were already unused by the app, and a test file imports one of them. | Remove them later, with that test import |

## Proposed Code / Tests

### The 16 modified files (complete diff)

```diff
diff --git a/frontend/.env.development b/frontend/.env.development
index 259c538..d534056 100644
--- a/frontend/.env.development
+++ b/frontend/.env.development
@@ -2,7 +2,6 @@
 VITE_AUTH_API_BASE_URL=http://localhost:9000
 VITE_VOICE_API_BASE_URL=http://localhost:8002
 VITE_TTS_API_BASE_URL=http://localhost:8003
-VITE_EVALUATION_API_BASE_URL=http://localhost:9000
 VITE_JOBS_API_BASE_URL=http://localhost:9000
 
 # Frontend Config
diff --git a/frontend/src/App.tsx b/frontend/src/App.tsx
index 8d44c6d..32c28bb 100644
--- a/frontend/src/App.tsx
+++ b/frontend/src/App.tsx
@@ -162,9 +162,9 @@ function HomePageContent({ onLogout }: { onLogout: () => void }) {
                 Convert text to speech:
               </p>
               <ol style={{ listStyle: 'decimal', paddingLeft: '20px', marginBottom: '24px', color: '#6b7280' }}>
-                <li><strong>Enter text</strong> - Up to 5,000 characters</li>
-                <li><strong>Select a voice</strong> - Choose from approved voices</li>
-                <li><strong>Pick a provider</strong> - Google, ElevenLabs, or Azure</li>
+                <li><strong>Enter text</strong> - Type or paste your text</li>
+                <li><strong>Select a voice</strong> - Choose from your voice list</li>
+                <li><strong>Pick a provider</strong> - Google or Chatterbox</li>
                 <li><strong>Generate</strong> - Watch progress and play audio</li>
               </ol>
               <button
@@ -194,7 +194,7 @@ function HomePageContent({ onLogout }: { onLogout: () => void }) {
           <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937', marginBottom: '32px', textAlign: 'center' }}>
             ✨ Features
           </h2>
-          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
+          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
             <div style={{ textAlign: 'center' }}>
               <div style={{ fontSize: '36px', marginBottom: '12px' }}>🎤</div>
               <h3 style={{ fontWeight: 'bold', color: '#1f2937', marginBottom: '8px' }}>Voice Recording</h3>
@@ -210,11 +210,6 @@ function HomePageContent({ onLogout }: { onLogout: () => void }) {
               <h3 style={{ fontWeight: 'bold', color: '#1f2937', marginBottom: '8px' }}>TTS Generation</h3>
               <p style={{ fontSize: '14px', color: '#6b7280' }}>Convert text to speech</p>
             </div>
-            <div style={{ textAlign: 'center' }}>
-              <div style={{ fontSize: '36px', marginBottom: '12px' }}>📊</div>
-              <h3 style={{ fontWeight: 'bold', color: '#1f2937', marginBottom: '8px' }}>Quality Metrics</h3>
-              <p style={{ fontSize: '14px', color: '#6b7280' }}>Monitor audio quality</p>
-            </div>
           </div>
         </div>
 
@@ -226,19 +221,19 @@ function HomePageContent({ onLogout }: { onLogout: () => void }) {
             <div>
               <h3 style={{ fontWeight: 'bold', color: '#1f2937', marginBottom: '8px' }}>What's the workflow?</h3>
               <p style={{ fontSize: '14px', color: '#6b7280' }}>
-                1️⃣ Record or upload voice → 2️⃣ Wait for approval → 3️⃣ Use to generate speech
+                1️⃣ Record or upload voice → 2️⃣ Choose Chatterbox and your voice → 3️⃣ Generate speech
               </p>
             </div>
             <div>
-              <h3 style={{ fontWeight: 'bold', color: '#1f2937', marginBottom: '8px' }}>How long is approval?</h3>
+              <h3 style={{ fontWeight: 'bold', color: '#1f2937', marginBottom: '8px' }}>When can I use my voice?</h3>
               <p style={{ fontSize: '14px', color: '#6b7280' }}>
-                Typically within minutes. Check your library for updates.
+                As soon as it is in your library.
               </p>
             </div>
             <div>
               <h3 style={{ fontWeight: 'bold', color: '#1f2937', marginBottom: '8px' }}>Which providers?</h3>
               <p style={{ fontSize: '14px', color: '#6b7280' }}>
-                Google TTS, ElevenLabs, and Azure Text-to-Speech
+                Google for its built-in voices, and Chatterbox for your own voices
               </p>
             </div>
             <div>
diff --git a/frontend/src/components/GenerationErrorDisplay.tsx b/frontend/src/components/GenerationErrorDisplay.tsx
index 1b187d4..5749c64 100644
--- a/frontend/src/components/GenerationErrorDisplay.tsx
+++ b/frontend/src/components/GenerationErrorDisplay.tsx
@@ -21,7 +21,7 @@ export function GenerationErrorDisplay() {
       return 'Try a different provider or wait for quota reset.';
     }
     if (error.includes('not approved') || error.includes('invalid voice')) {
-      return 'Please select a valid voice from the approved list.';
+      return 'Please select a valid voice from the list.';
     }
     if (error.includes('provider')) {
       return 'The selected provider is unavailable. Try another one.';
diff --git a/frontend/src/components/GenerationSubmitForm.tsx b/frontend/src/components/GenerationSubmitForm.tsx
index 8c790fb..c5a9526 100644
--- a/frontend/src/components/GenerationSubmitForm.tsx
+++ b/frontend/src/components/GenerationSubmitForm.tsx
@@ -15,7 +15,6 @@ export function GenerationSubmitForm() {
     selectedVoice,
     selectedProvider,
     selectedLanguage,
-    rateLimit,
     dispatch,
   } = useTTS();
   const [isSubmitting, setIsSubmitting] = useState(false);
@@ -23,8 +22,7 @@ export function GenerationSubmitForm() {
   const canSubmit =
     generationText.trim().length > 0 &&
     selectedVoice &&
-    selectedProvider &&
-    (!rateLimit || rateLimit.remaining > 0);
+    selectedProvider;
 
   const handleSubmit = async (e: React.FormEvent) => {
     e.preventDefault();
@@ -80,11 +78,6 @@ export function GenerationSubmitForm() {
     }
   };
 
-  const rateLimitPercentage = rateLimit
-    ? Math.round((rateLimit.used / rateLimit.totalLimit) * 100)
-    : 0;
-  const rateLimitExceeded = rateLimit && rateLimit.remaining <= 0;
-
   return (
     <form onSubmit={handleSubmit} className="space-y-4" data-testid="generation-form">
       <TextToSpeechInput />
@@ -95,44 +88,6 @@ export function GenerationSubmitForm() {
 
       {selectedProvider === 'chatterbox' && <LanguageSelector />}
 
-      {/* Rate Limit Display */}
-      {rateLimit && (
-        <div
-          className={`p-3 rounded-lg ${
-            rateLimitExceeded
-              ? 'bg-red-50 border border-red-200'
-              : rateLimitPercentage > 90
-              ? 'bg-yellow-50 border border-yellow-200'
-              : 'bg-blue-50 border border-blue-200'
-          }`}
-          data-testid="rate-limit-info"
-        >
-          <div className="flex justify-between items-center mb-1">
-            <span className="text-sm font-medium text-gray-900">Rate Limit</span>
-            <span className="text-sm font-semibold text-gray-900">
-              {rateLimit.used} / {rateLimit.totalLimit}
-            </span>
-          </div>
-          <div className="w-full bg-gray-200 rounded-full h-2">
-            <div
-              className={`h-2 rounded-full transition-all ${
-                rateLimitExceeded
-                  ? 'bg-red-600'
-                  : rateLimitPercentage > 90
-                  ? 'bg-yellow-600'
-                  : 'bg-green-600'
-              }`}
-              style={{ width: `${Math.min(rateLimitPercentage, 100)}%` }}
-            />
-          </div>
-          {rateLimitPercentage > 90 && (
-            <p className="text-xs text-red-600 mt-1">
-              {rateLimitExceeded ? '❌ Quota exceeded' : '⚠️ Approaching quota limit'}
-            </p>
-          )}
-        </div>
-      )}
-
       <button
         type="submit"
         disabled={!canSubmit || isSubmitting}
diff --git a/frontend/src/components/VoiceLibrary.tsx b/frontend/src/components/VoiceLibrary.tsx
index cd43d80..2db2678 100644
--- a/frontend/src/components/VoiceLibrary.tsx
+++ b/frontend/src/components/VoiceLibrary.tsx
@@ -95,31 +95,12 @@ export function VoiceLibrary() {
 
           return (
             <div key={voice.id} className="p-4 border rounded bg-gray-50">
-              <div className="flex items-start justify-between mb-2">
-                <div className="flex-1">
-                  <h3 className="font-semibold">{voice.name}</h3>
-                  <div className="text-sm text-gray-600 space-y-1 mt-2">
-                    <p>Format: {voice.format}</p>
-                    <p>Duration: {voice.duration} seconds</p>
-                    <p>Size: {(voice.fileSize / 1024 / 1024).toFixed(1)} MB</p>
-                    <p>Uploaded: {new Date(voice.uploadedAt).toLocaleDateString()}</p>
-                  </div>
-                </div>
-                <div className="flex flex-col gap-2">
-                  <span
-                    className={`px-2 py-1 rounded text-xs font-semibold text-white ${
-                      voice.status === 'approved'
-                        ? 'bg-green-500'
-                        : voice.status === 'rejected'
-                          ? 'bg-red-500'
-                          : 'bg-yellow-500'
-                    }`}
-                  >
-                    {voice.status.charAt(0).toUpperCase() + voice.status.slice(1)}
-                  </span>
-                  {voice.approvalScore !== null && (
-                    <span className="text-sm font-semibold">{voice.approvalScore}/100</span>
-                  )}
+              <div className="mb-2">
+                <h3 className="font-semibold">{voice.name}</h3>
+                <div className="text-sm text-gray-600 space-y-1 mt-2">
+                  <p>Format: {voice.format}</p>
+                  <p>Size: {(voice.fileSize / 1024 / 1024).toFixed(1)} MB</p>
+                  <p>Uploaded: {new Date(voice.uploadedAt).toLocaleDateString()}</p>
                 </div>
               </div>
 
diff --git a/frontend/src/components/VoiceSelector.tsx b/frontend/src/components/VoiceSelector.tsx
index 7b3064d..26550d9 100644
--- a/frontend/src/components/VoiceSelector.tsx
+++ b/frontend/src/components/VoiceSelector.tsx
@@ -79,7 +79,7 @@ export function VoiceSelector() {
   if (voices.length === 0) {
     return (
       <div className="text-sm text-gray-500" data-testid="voice-selector-empty">
-        No approved voices available
+        No voices available
       </div>
     );
   }
diff --git a/frontend/src/components/VoiceUpload.tsx b/frontend/src/components/VoiceUpload.tsx
index 5d5df89..cea1d84 100644
--- a/frontend/src/components/VoiceUpload.tsx
+++ b/frontend/src/components/VoiceUpload.tsx
@@ -18,17 +18,8 @@ export function VoiceUpload({ onUploadStart, onUploadComplete }: VoiceUploadProp
   const [startTime, setStartTime] = useState<number | null>(null);
   const [previewUrl, setPreviewUrl] = useState<string | null>(null);
   
-  // M2.8: Polling state
-  const [isPolling, setIsPolling] = useState(false);
-  const [evaluationStatus, setEvaluationStatus] = useState<string | null>(null);
-  const [evaluationProgress, setEvaluationProgress] = useState(0);
-  const [pollError, setPollError] = useState<string | null>(null);
-  const [pollAttemptCount, setPollAttemptCount] = useState(0);
-  const [pollingVoiceId, setPollingVoiceId] = useState<string | null>(null);
-  
   const fileInputRef = useRef<HTMLInputElement>(null);
   const abortControllerRef = useRef<AbortController | null>(null);
-  const pollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
   const auth = useAuth();
   const { dispatch: voiceDispatch } = useVoice();
 
@@ -71,15 +62,6 @@ export function VoiceUpload({ onUploadStart, onUploadComplete }: VoiceUploadProp
     }
   }, [uploadProgress, isUploading, startTime, selectedFile]);
 
-  // Cleanup polling interval on unmount
-  useEffect(() => {
-    return () => {
-      if (pollingIntervalRef.current) {
-        clearInterval(pollingIntervalRef.current);
-      }
-    };
-  }, []);
-
   const formatFileSize = (bytes: number) => {
     if (bytes === 0) return '0 Bytes';
     const k = 1024;
@@ -88,14 +70,6 @@ export function VoiceUpload({ onUploadStart, onUploadComplete }: VoiceUploadProp
     return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
   };
 
-  const estimateDuration = (bytes: number) => {
-    // Rough estimate: 128 kbps MP3 = 128,000 bits per second = 16,000 bytes per second
-    const estimatedSeconds = Math.round(bytes / 16000);
-    const minutes = Math.floor(estimatedSeconds / 60);
-    const seconds = estimatedSeconds % 60;
-    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
-  };
-
   const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
     const file = event.currentTarget.files?.[0];
     if (!file) return;
@@ -137,111 +111,6 @@ export function VoiceUpload({ onUploadStart, onUploadComplete }: VoiceUploadProp
     }
   };
 
-  // M2.8: Start evaluation polling after upload
-  const startEvaluationPolling = (voiceId: string | null) => {
-    if (!voiceId) {
-      setPollError('Voice id is required for evaluation polling');
-      setError('Voice id is required for evaluation polling');
-      return;
-    }
-
-    const authToken = auth.token;
-    if (!authToken) {
-      setPollError('Authentication required to poll evaluation');
-      setError('Authentication required to poll evaluation');
-      return;
-    }
-
-    setIsPolling(true);
-    setPollingVoiceId(voiceId);
-    setPollAttemptCount(0);
-    setPollError(null);
-
-    let attemptCount = 0;
-
-    // Immediate poll - start it but don't block on it
-    VoiceAPI.pollEvaluation(voiceId, authToken)
-      .then((result) => {
-        // M2.8.5: Show evaluating status
-        setEvaluationStatus(result.status);
-        
-        // M2.8.6: Show progress indicator
-        if (result.progress !== undefined) {
-          setEvaluationProgress(result.progress);
-        }
-
-        // M2.8.3: Stop polling when status is ready
-        if (result.status !== 'ready') {
-          // Only start interval if not ready after first poll
-          // M2.8.2: Setup polling interval (async to ensure it fires after microtasks)
-          Promise.resolve().then(() => {
-            const pollInterval = setInterval(async () => {
-              try {
-                attemptCount++;
-                setPollAttemptCount(attemptCount);
-                
-                // M2.8.4: Timeout after 300 attempts
-                if (attemptCount > 300) {
-                  setError('Evaluation timeout: took too long to evaluate voice quality');
-                  setIsPolling(false);
-                  clearInterval(pollInterval);
-                  pollingIntervalRef.current = null;
-                  return;
-                }
-
-                const result = await VoiceAPI.pollEvaluation(voiceId, authToken);
-                
-                setEvaluationStatus(result.status);
-                if (result.progress !== undefined) {
-                  setEvaluationProgress(result.progress);
-                }
-
-                // M2.8.3: Stop polling when status is ready
-                if (result.status === 'ready') {
-                  setIsPolling(false);
-                  clearInterval(pollInterval);
-                  pollingIntervalRef.current = null;
-                }
-              } catch (err) {
-                // M2.8.7: Handle polling errors
-                const errorMsg = err instanceof Error ? err.message : 'Evaluation failed';
-                setPollError(errorMsg);
-                setError(errorMsg);
-                setIsPolling(false);
-                clearInterval(pollInterval);
-                pollingIntervalRef.current = null;
-              }
-            }, 2000);
-            
-            pollingIntervalRef.current = pollInterval;
-          });
-        } else {
-          setIsPolling(false);
-        }
-      })
-      .catch((err) => {
-        // M2.8.7: Handle polling errors
-        const errorMsg = err instanceof Error ? err.message : 'Evaluation failed';
-        setPollError(errorMsg);
-        setError(errorMsg);
-        setIsPolling(false);
-      });
-  };
-
-  // M2.8.8: Cancel polling
-  const handleCancelPolling = () => {
-    if (pollingIntervalRef.current) {
-      clearInterval(pollingIntervalRef.current);
-      pollingIntervalRef.current = null;
-    }
-    setIsPolling(false);
-    setEvaluationStatus(null);
-    setEvaluationProgress(0);
-    setPollError(null);
-    setPollAttemptCount(0);
-    setPollingVoiceId(null);
-  };
-
   const handleUpload = async () => {
     if (!selectedFile) {
       setError('Please select a file');
@@ -282,9 +151,6 @@ export function VoiceUpload({ onUploadStart, onUploadComplete }: VoiceUploadProp
       voiceDispatch({ type: 'ADD_VOICE', payload: voice });
       onUploadComplete?.(voice.id);
 
-      // M2.8: Start polling evaluation after successful upload
-      startEvaluationPolling(voice.id);
-
       // Now reset upload state
       setIsUploading(false);
       setStartTime(null);
@@ -305,7 +171,7 @@ export function VoiceUpload({ onUploadStart, onUploadComplete }: VoiceUploadProp
     if (error.includes('401')) return 'Unauthorized: please log in again';
     if (error.includes('413')) return 'File too large: maximum 100 MB allowed';
     if (error.includes('429')) return 'Rate limit: too many requests, please try later';
-    if (error.includes('500')) return 'Server error: evaluation service temporarily unavailable';
+    if (error.includes('500')) return 'Server error: the voice could not be uploaded, please try again';
     if (error.includes('Network') || error.includes('offline') || error.includes('Failed to fetch')) return 'Network error: connection failed';
     return error;
   };
@@ -370,7 +236,6 @@ export function VoiceUpload({ onUploadStart, onUploadComplete }: VoiceUploadProp
           <div className="mb-4 p-3 bg-gray-100 rounded">
             <p className="font-semibold">{selectedFile.name}</p>
             <p className="text-sm text-gray-600">Size: {formatFileSize(selectedFile.size)}</p>
-            <p className="text-sm text-gray-600">Duration: {estimateDuration(selectedFile.size)}</p>
             <div className="mt-2">
               <audio 
                 data-testid="audio-preview"
@@ -406,49 +271,23 @@ export function VoiceUpload({ onUploadStart, onUploadComplete }: VoiceUploadProp
           </div>
         )}
 
-        {isPolling && (
-          <div className="mb-4">
-            <p className="text-sm font-semibold text-blue-600 mb-2">Evaluating...</p>
-            {evaluationProgress > 0 && (
-              <div 
-                className="w-full bg-gray-200 rounded h-2"
-                role="progressbar"
-                aria-valuenow={evaluationProgress}
-                aria-valuemin={0}
-                aria-valuemax={100}
-              >
-                <div
-                  className="bg-blue-500 h-2 rounded transition-all"
-                  style={{ width: `${evaluationProgress}%` }}
-                />
-              </div>
-            )}
-          </div>
-        )}
-
-        {pollError && (
-          <div className="mb-4 p-3 bg-red-100 border border-red-400 rounded">
-            <p className="text-red-700">{pollError}</p>
-          </div>
-        )}
-
         <div className="flex gap-2">
           <button
             onClick={handleUpload}
-            disabled={!selectedFile || isUploading || isPolling}
+            disabled={!selectedFile || isUploading}
             className="flex-1 px-4 py-2 bg-green-500 text-white rounded disabled:bg-gray-300"
           >
             {isUploading ? 'In Progress...' : 'Upload'}
           </button>
-          {(isUploading || isPolling) && (
+          {isUploading && (
             <button
-              onClick={isPolling ? handleCancelPolling : handleCancel}
+              onClick={handleCancel}
               className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
             >
               Cancel
             </button>
           )}
-          {!isUploading && !isPolling && (
+          {!isUploading && (
             <button
               onClick={handleClearFile}
               disabled={!selectedFile}
diff --git a/frontend/src/context/TTSContext.tsx b/frontend/src/context/TTSContext.tsx
index 3375c45..6ba9b87 100644
--- a/frontend/src/context/TTSContext.tsx
+++ b/frontend/src/context/TTSContext.tsx
@@ -16,7 +16,6 @@ const initialState: TTSState = {
   currentGeneration: null,
   generationHistory: [],
   error: null,
-  rateLimit: null,
   isLoadingHistory: false,
 };
 
@@ -83,12 +82,6 @@ function ttsReducer(state: TTSState, action: TTSAction): TTSState {
     case 'CLEAR_ERROR':
       return { ...state, error: null };
 
-    case 'SET_RATE_LIMIT':
-      return { ...state, rateLimit: action.payload };
-
-    case 'UPDATE_RATE_LIMIT':
-      return { ...state, rateLimit: action.payload };
-
     default:
       return state;
   }
diff --git a/frontend/src/pages/TextToSpeech.tsx b/frontend/src/pages/TextToSpeech.tsx
index 2e25aaf..59ab910 100644
--- a/frontend/src/pages/TextToSpeech.tsx
+++ b/frontend/src/pages/TextToSpeech.tsx
@@ -7,30 +7,12 @@ import { GenerationProgress } from '@/components/GenerationProgress';
 import { GenerationErrorDisplay } from '@/components/GenerationErrorDisplay';
 import { AudioPlayer } from '@/components/AudioPlayer';
 import { GenerationHistory } from '@/components/GenerationHistory';
-import { RateLimitDisplay } from '@/components/RateLimitDisplay';
-import { QualityMetrics } from '@/components/QualityMetrics';
 
 export function TextToSpeech() {
   const auth = useAuth();
-  const { selectedProvider, currentGeneration, dispatch } = useTTS();
+  const { currentGeneration } = useTTS();
   const [audioUrl, setAudioUrl] = React.useState<string>();
 
-  // Fetch rate limit on mount and when provider changes
-  useEffect(() => {
-    const fetchRateLimit = async () => {
-      if (!auth.token || !selectedProvider) return;
-
-      try {
-        const limit = await ttsApi.getRateLimit(selectedProvider, auth.token);
-        dispatch({ type: 'SET_RATE_LIMIT', payload: limit });
-      } catch (error) {
-        console.error('Failed to fetch rate limit:', error);
-      }
-    };
-
-    fetchRateLimit();
-  }, [auth.token, selectedProvider, dispatch]);
-
   // Load audio when generation is ready
   useEffect(() => {
     const loadAudio = async () => {
@@ -70,11 +52,6 @@ export function TextToSpeech() {
             <GenerationSubmitForm />
           </div>
 
-          {/* Rate Limit Display */}
-          {selectedProvider && (
-            <RateLimitDisplay provider={selectedProvider} />
-          )}
-
           {/* Generation Progress */}
           {currentGeneration && (
             <GenerationProgress />
@@ -85,11 +62,6 @@ export function TextToSpeech() {
             <AudioPlayer generation={currentGeneration} audioUrl={audioUrl} />
           )}
 
-          {/* Quality Metrics */}
-          {currentGeneration && (
-            <QualityMetrics generation={currentGeneration} />
-          )}
-
           {/* Generation History */}
           <div className="bg-white rounded-lg shadow p-6">
             <GenerationHistory />
diff --git a/frontend/src/pages/VoiceManagement.tsx b/frontend/src/pages/VoiceManagement.tsx
index 85227e6..0148d0a 100644
--- a/frontend/src/pages/VoiceManagement.tsx
+++ b/frontend/src/pages/VoiceManagement.tsx
@@ -7,8 +7,6 @@ import { GenerationProgress } from '@/components/GenerationProgress';
 import { GenerationErrorDisplay } from '@/components/GenerationErrorDisplay';
 import { AudioPlayer } from '@/components/AudioPlayer';
 import { GenerationHistory } from '@/components/GenerationHistory';
-import { RateLimitDisplay } from '@/components/RateLimitDisplay';
-import { QualityMetrics } from '@/components/QualityMetrics';
 import { useAuth } from '@/hooks/useAuth';
 import { useTTS } from '@/hooks/useTTS';
 import { ttsApi } from '@/services/ttsApi';
@@ -19,7 +17,7 @@ export function VoiceManagement() {
   const [activeTab, setActiveTab] = useState<TabType>('library');
   const [refreshTrigger, setRefreshTrigger] = useState(0);
   const auth = useAuth();
-  const { selectedProvider, currentGeneration, dispatch } = useTTS();
+  const { currentGeneration } = useTTS();
   const [audioUrl, setAudioUrl] = React.useState<string>();
 
   const handleVoiceCreated = () => {
@@ -27,22 +25,6 @@ export function VoiceManagement() {
     setActiveTab('library');
   };
 
-  // Fetch rate limit on mount and when provider changes
-  React.useEffect(() => {
-    const fetchRateLimit = async () => {
-      if (!auth.token || !selectedProvider) return;
-
-      try {
-        const limit = await ttsApi.getRateLimit(selectedProvider, auth.token);
-        dispatch({ type: 'SET_RATE_LIMIT', payload: limit });
-      } catch (error) {
-        console.error('Failed to fetch rate limit:', error);
-      }
-    };
-
-    fetchRateLimit();
-  }, [auth.token, selectedProvider, dispatch]);
-
   // Load audio when generation is ready
   React.useEffect(() => {
     const loadAudio = async () => {
@@ -146,7 +128,7 @@ export function VoiceManagement() {
             <div className="bg-white rounded-lg shadow p-8">
               <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Voice Library</h2>
               <p className="text-gray-600 mb-6">
-                Browse all your recorded and uploaded voices. Approved voices can be used for TTS generation.
+                Browse all your recorded and uploaded voices. You can use them as soon as they are listed here.
               </p>
               <VoiceLibrary key={refreshTrigger} />
             </div>
@@ -162,10 +144,6 @@ export function VoiceManagement() {
                 <GenerationSubmitForm />
               </div>
 
-              {selectedProvider && (
-                <RateLimitDisplay provider={selectedProvider} />
-              )}
-
               {currentGeneration && (
                 <GenerationProgress />
               )}
@@ -174,10 +152,6 @@ export function VoiceManagement() {
                 <AudioPlayer generation={currentGeneration} audioUrl={audioUrl} />
               )}
 
-              {currentGeneration && (
-                <QualityMetrics generation={currentGeneration} />
-              )}
-
               <div className="bg-white rounded-lg shadow p-8">
                 <GenerationHistory />
               </div>
@@ -190,9 +164,8 @@ export function VoiceManagement() {
           <h3 className="font-bold text-blue-900 mb-2">💡 Quick Tips</h3>
           <ul className="text-blue-800 space-y-1 text-sm">
             <li>• Record or upload voices to create your personal voice library</li>
-            <li>• Wait for admin approval before using voices for TTS generation</li>
             <li>• Each voice file can be up to 100 MB</li>
-            <li>• Use approved voices in the TTS generation page to create audio</li>
+            <li>• Choose Chatterbox as the provider to generate speech with your own voices</li>
             <li>• You can have multiple voices for different use cases</li>
           </ul>
         </div>
diff --git a/frontend/src/services/ttsApi.ts b/frontend/src/services/ttsApi.ts
index a56ef42..4d694af 100644
--- a/frontend/src/services/ttsApi.ts
+++ b/frontend/src/services/ttsApi.ts
@@ -1,5 +1,5 @@
 import { API_CONFIG } from '@/utils/api-config';
-import { TTSGeneration, TTSProvider, RateLimit, ChatterboxLanguage } from '@/types/tts';
+import { TTSGeneration, TTSProvider, ChatterboxLanguage } from '@/types/tts';
 import { Voice } from '@/types/voice';
 
 const VALID_GOOGLE_VOICE_PATTERN = /^[a-z]{2,3}-[A-Z]{2,}[-A-Za-z0-9]+$/;
@@ -174,17 +174,6 @@ export class TTSApiClient {
     };
   }
 
-  static async getRateLimit(provider: string, token: string): Promise<RateLimit> {
-    return {
-      provider,
-      totalLimit: 10000,
-      used: 0,
-      remaining: 10000,
-      resetAt: new Date(Date.now() + 86400000).toISOString(),
-      percentageUsed: 0,
-    };
-  }
-
   static async getAvailableProviders(token: string): Promise<TTSProvider[]> {
     const response = await fetch(`${API_CONFIG.TTS_SERVICE}/inference/backends`, {
       headers: {
diff --git a/frontend/src/services/voiceApi.ts b/frontend/src/services/voiceApi.ts
index 02ff3a7..4e44a87 100644
--- a/frontend/src/services/voiceApi.ts
+++ b/frontend/src/services/voiceApi.ts
@@ -1,5 +1,5 @@
 import { API_CONFIG } from '@/utils/api-config';
-import type { Voice, UploadProgress, EvaluationResult } from '@/types/voice';
+import type { Voice, UploadProgress } from '@/types/voice';
 import type { ApiError } from '@/types/api';
 
 export class VoiceAPI {
@@ -78,32 +78,4 @@ export class VoiceAPI {
 
     return response.json();
   }
-
-  static async pollEvaluation(id: string, authToken: string): Promise<EvaluationResult> {
-    const response = await fetch(`${API_CONFIG.EVALUATION_SERVICE}/evaluate/voice/${id}/poll`, {
-      headers: {
-        'Authorization': `Bearer ${authToken}`,
-      },
-    });
-
-    if (!response.ok) {
-      throw new Error('Failed to poll evaluation');
-    }
-
-    return response.json();
-  }
-
-  static async getEvaluationScore(id: string, authToken: string): Promise<EvaluationResult> {
-    const response = await fetch(`${API_CONFIG.EVALUATION_SERVICE}/evaluate/voice/${id}/score`, {
-      headers: {
-        'Authorization': `Bearer ${authToken}`,
-      },
-    });
-
-    if (!response.ok) {
-      throw new Error('Failed to get evaluation score');
-    }
-
-    return response.json();
-  }
 }
diff --git a/frontend/src/types/tts.ts b/frontend/src/types/tts.ts
index 3878609..041029b 100644
--- a/frontend/src/types/tts.ts
+++ b/frontend/src/types/tts.ts
@@ -6,10 +6,7 @@ export interface TTSGeneration {
   voiceId: string;
   provider: 'google' | 'elevenlabs' | 'azure' | 'chatterbox';
   status: 'processing' | 'ready' | 'failed';
-  audioFormat?: string;
   audioSize?: number;
-  audioDuration?: number;
-  quality?: number;
   createdAt: string;
   completedAt?: string | null;
   duration?: number;
@@ -26,15 +23,6 @@ export interface TTSProvider {
 // The languages a Chatterbox generation accepts (API-Contract.md, Inference Generation, `language`).
 export type ChatterboxLanguage = 'en' | 'hi';
 
-export interface RateLimit {
-  provider: string;
-  totalLimit: number;
-  used: number;
-  remaining: number;
-  resetAt: string;
-  percentageUsed: number;
-}
-
 export interface TTSState {
   selectedVoice: Voice | null;
   selectedProvider: string;
@@ -44,7 +32,6 @@ export interface TTSState {
   currentGeneration: TTSGeneration | null;
   generationHistory: TTSGeneration[];
   error: string | null;
-  rateLimit: RateLimit | null;
   isLoadingHistory?: boolean;
 }
 
@@ -61,6 +48,4 @@ export type TTSAction =
   | { type: 'DELETE_FROM_HISTORY'; payload: string }
   | { type: 'SET_HISTORY'; payload: TTSGeneration[] }
   | { type: 'SET_LOADING_HISTORY'; payload: boolean }
-  | { type: 'CLEAR_ERROR' }
-  | { type: 'SET_RATE_LIMIT'; payload: RateLimit }
-  | { type: 'UPDATE_RATE_LIMIT'; payload: RateLimit };
+  | { type: 'CLEAR_ERROR' };
diff --git a/frontend/src/types/voice.ts b/frontend/src/types/voice.ts
index c9c7e53..4bd59f4 100644
--- a/frontend/src/types/voice.ts
+++ b/frontend/src/types/voice.ts
@@ -38,10 +38,3 @@ export interface UploadProgress {
   speed: number;
   timeRemaining: number;
 }
-
-export interface EvaluationResult {
-  status: 'processing' | 'ready' | 'error';
-  score: number | null;
-  feedback: string | null;
-  progress?: number;
-}
diff --git a/frontend/src/utils/api-config.ts b/frontend/src/utils/api-config.ts
index 27afbc0..9d99638 100644
--- a/frontend/src/utils/api-config.ts
+++ b/frontend/src/utils/api-config.ts
@@ -8,7 +8,6 @@ export const API_CONFIG = {
   AUTH_SERVICE: import.meta.env.VITE_AUTH_API_BASE_URL || 'http://localhost:9000',
   VOICE_SERVICE: import.meta.env.VITE_VOICE_API_BASE_URL || 'http://localhost:8002',
   TTS_SERVICE: import.meta.env.VITE_TTS_API_BASE_URL || 'http://localhost:8003',
-  EVALUATION_SERVICE: import.meta.env.VITE_EVALUATION_API_BASE_URL || 'http://localhost:9000',
   JOBS_SERVICE: import.meta.env.VITE_JOBS_API_BASE_URL || 'http://localhost:9000',
 };
 
diff --git a/frontend/src/utils/constants.ts b/frontend/src/utils/constants.ts
index 0c8c1fe..903946e 100644
--- a/frontend/src/utils/constants.ts
+++ b/frontend/src/utils/constants.ts
@@ -36,8 +36,6 @@ export const JOBS_API_BASE_URL =
   import.meta.env.VITE_JOBS_API_URL || 'http://localhost:9000';
 export const INFERENCE_API_BASE_URL =
   import.meta.env.VITE_INFERENCE_API_URL || 'http://localhost:9000';
-export const EVALUATION_API_BASE_URL =
-  import.meta.env.VITE_EVALUATION_API_URL || 'http://localhost:9000';
 
 // Storage Keys
 export const STORAGE_KEY_AUTH_TOKEN = 'auth_token';
```

### The four deleted files

Delete `QualityMetrics.tsx`, `RateLimitDisplay.tsx`, `VoiceApproval.tsx` and `voiceEvaluationPoller.ts`. Nothing replaces them.

## Execution Steps

1. Confirm that `git status --short` lists only the five PM-4 files, `CLAUDE.md` and `docs/.ai/public-readiness-fixes/`.
2. From the repository root, save the diff above to a file in the temporary folder and apply it with `git apply`. Delete the four files.
3. Run the commands below, and record the result in `Plan.md` Execution Status.

## Acceptance / Completion Criteria

1. All 19 PM-4 cases pass. This includes the later checks of PM-4.1, PM-4.2, PM-4.8 and PM-4.13, which did not run in RED.
2. The whole frontend suite passes: 344 passed, 0 failed, 0 skipped. No test file is changed by this milestone.
3. Type-check ends with exit code 0.
4. The tests in `voice.spec.tsx` and `page-content.spec.tsx` send no request to `localhost:9000`.
5. Beyond the PM-4 changes, only the 20 files in scope changed, apart from `docs/.ai/public-readiness-fixes/` and the expected `CLAUDE.md`.

## Verification

### Commands

Git Bash, from the repository root. The six test files run as separate processes at the same time, with type-check, to save time. Together they are the full suite.

```bash
LOGS="$(mktemp -d)"; echo "$LOGS"
cd frontend
for t in page-content voice tts tts-provider-choice auth auth-api; do
  (npx vitest --run "tests/$t.spec.tsx" > "$LOGS/pm5-green-$t.log" 2>&1; echo "$t exit $?") &
done
(npm run type-check > "$LOGS/pm5-green-types.log" 2>&1; echo "type-check exit $?") &
wait
cd ..
grep -aE "Tests |Test Files " "$LOGS"/pm5-green-*.log
grep -ac "localhost:9000" "$LOGS/pm5-green-voice.log" "$LOGS/pm5-green-page-content.log"
ls frontend/tests/*.spec.tsx
git status --short
```

### Affected Tests

- `page-content.spec.tsx` (19), `voice.spec.tsx` (70), `tts.spec.tsx` (83) and `tts-provider-choice.spec.tsx` (19) render the changed pages and components.
- `auth.spec.tsx` (73) and `auth-api.spec.tsx` (80) import `constants.ts`, but not the removed name.

Found by searching the imports in `frontend/tests`. No test imports a deleted file or a removed name.

### Expected Evidence

Expected / Predicted — Not Yet Verified.

| Check | Expected |
| --- | --- |
| Test files | 6 files, each exit code 0: 19, 70, 83, 19, 73 and 80 passed, 344 in total |
| Type-check | Exit code 0 |
| `localhost:9000` in the two logs | 0 and 0 |
| `git status --short` | 16 modified and 4 deleted files from this plan, the five PM-4 files, `CLAUDE.md` and `docs/.ai/public-readiness-fixes/` |

### Planning-Time Dry Run

Run on 2026-12-26 in a clone outside the repository, at `e40c7c6` plus the uncommitted PM-4 changes, using the installed `frontend/node_modules`. This is not milestone evidence.

| Command | Result |
| --- | --- |
| `npx vitest --run tests/<file>.spec.tsx`, six files at the same time | 19, 70, 83, 19, 73 and 80 passed: 344 passed, 0 failed, 0 skipped. The slowest file took 47 seconds. |
| `npm run type-check` | Exit code 0 |
| Search of all six test logs for `:9000` | None. The PM-4 log of `voice.spec.tsx` had these requests. |
| `git apply --check`, then `git apply`, with the diff taken from this document, on a second clean clone at `e40c7c6`; the four files deleted | Applied; exactly the 20 files changed, with the same content as the tested copy |

No failure was found that existed before this milestone.

## Risks

| Risk | Handling |
| --- | --- |
| Tests check text and requests, not how the page looks. The home page grid and the library card change shape. | You can look at both pages after execution. |
| `frontend/README.md`, `frontend/.env.example` and the root `README.md` still name removed things until PM-9. | Planned in PM-9 (PR-14, PR-15). |

No identity, role or ownership comparison is changed. No new dependency or setting is added.

Code quality: no High finding. One Medium is kept: `App.tsx`, the page components and `VoiceUpload` have functions over 40 lines (SZ2). They were longer before, and splitting them is not part of this milestone.

## Pre-authorized Contingencies

None.

## Rollback / Recovery

Reverse the diff with `git apply -R`, and restore only the four deleted files from `e40c7c6`. The PM-4 changes stay.

## Explicitly Out of Scope

- The voice service and its responses (PR-16). The `Voice` type keeps `duration`, `status` and `approvalScore`, because the service still sends them.
- Play in the library (PM-6 and PM-7), lint (PM-8) and documents (PM-9).
- `VoiceOperations.tsx`, `VoicePlayback.tsx` and `VoiceWaveform.tsx`, which stay (PD-4).
- "NaN MB" and "Invalid Date" for Google voices in the library.
- The advice shown when a service really answers 429, and the length and position shown while playing generated audio.

## Human Review

Status: Approved by Avinash Srivastava on 2026-12-26, including choices IP5-1 to IP5-5. Executed on 2026-12-26 — see `Plan.md`, PM-5 evidence.
