# Implementation Plan

## Milestone

PM-8 — Lint

## Milestone Type

OTHER

`Plan.md` records why: the errors are unused names, text escaping, one type and `const` use. Fixing them does not change what the app does.

## Review Summary

- **Behavior change:** none. The built app is byte for byte the same before and after (dry run).
- **Requirements covered:** PR-7.
- **Files:** created none; modified 17 under `frontend/` (`package.json`, `package-lock.json`, 7 in `src`, 8 in `tests`); deleted none.
- **Tests added:** none. No test title and no `expect` line changes.
- **Verification:** lint, the whole frontend suite and type-check. Expected: 0 lint errors (50 today) and 34 warnings; 351 tests pass; type-check exit code 0.
- **Needs attention:** the plugin versions (IP8-1), and the finding in [Risks](#risks) that 153 of the 351 tests check nothing.

## Authoritative References

| Document | Status |
| --- | --- |
| `docs/.ai/public-readiness-fixes/requirements.md` | Approved by Avinash Srivastava on 2026-12-25 |
| `docs/.ai/public-readiness-fixes/Plan.md` | Approved by Avinash Srivastava on 2026-12-25 |
| `001` to `005` Implementation Plans of this work item | Approved and executed (PM-1 to PM-7) |
| `docs/.ai/library-and-history-fixes/Plan.md` | Approved by Avinash Srivastava on 2026-12-26. Read only to explain the changes since PM-7. |
| `docs/requirements.md` | Does not exist |

## Carried-Forward Decisions

- Spies are restored after every test in `voice.spec.tsx` (IP1-4, `001_Implementation_Plan_PM-1.md`). Not touched here.
- `VoicePlayback.tsx` stays, although nothing uses it (PD-4, `Plan.md`). It is only corrected.

## Choices for Your Review

This section is added because the Plan does not name the plugin versions.

| ID | Choice | Alternatives |
| --- | --- | --- |
| IP8-1 | **`eslint-plugin-react-hooks` `^5.2.0` and `eslint-plugin-react-refresh` `^0.4.26`.** Both accept ESLint 8 and read the present `.eslintrc.json`. Neither is marked deprecated on npm. They are the newest of their lines (5.x, 0.4.x), but not the newest releases. | (b) `react-hooks` 7.1.1, the newest. It also accepts ESLint 8, but its recommended set has more rules. It reports 5 more errors, in `AudioPlayer.tsx`, `GenerationProgress.tsx` and `VoiceUpload.tsx`. Fixing those means changing how the components work, which PM-8 excludes. (c) `react-hooks` 4.6.2, used for the earlier count. It gives the same result as 5.2.0 but is older. |

`react-refresh` 0.5 and later is not possible: it needs ESLint 9 and the new configuration format.

Sources: the `peerDependencies` of each version on the npm registry; the changelogs of [eslint-plugin-react-hooks](https://github.com/facebook/react/blob/main/packages/eslint-plugin-react-hooks/CHANGELOG.md) and [eslint-plugin-react-refresh](https://github.com/ArnaudBarre/eslint-plugin-react-refresh/blob/main/CHANGELOG.md). Neither changelog says how long an older line is supported. Neither plugin depends on `@typescript-eslint`, so version 6 is not affected.

## Preconditions / Predecessor Evidence

- PM-1 to PM-7 are completed and committed (`Plan.md`, Execution Status). PM-7 is `2be0593`.
- After PM-7, `f814bcf` changed five frontend files. It belongs to the approved work item `library-and-history-fixes`, which records it.
- This plan is based on `22add6b`. The only uncommitted file was `docs/.ai/library-and-history-fixes/002_Implementation_Plan_LM-3.md`. It is expected and not part of PM-8.

**Baseline**, measured on 2026-12-26 in a clean copy of `22add6b`:

| Check | Result |
| --- | --- |
| Lint as it is | Stops with exit code 2: `ESLint couldn't find the plugin "eslint-plugin-react-hooks"` |
| Lint with both plugins | 50 errors (7 in `src`, 43 in `tests`) and 34 warnings (20 in `src`, 14 in `tests`) |
| Frontend suite | 351 passed: page-content 24, voice 72, tts 83, tts-provider-choice 19, auth 73, auth-api 80 |
| Type-check | Exit code 0 |

The 50 errors: 46 unused names, 2 unescaped apostrophes, 1 `Function` type, 1 `let` that should be `const`. The count was 68 before this work item. The 34 warnings: 28 `any` types, 3 `console` calls, 3 `only-export-components`.

## Current Repository State

- `frontend/.eslintrc.json:9` and `:14` use the two plugins. `frontend/package.json` does not list them.
- Nothing calls `createMockFile` (`frontend/tests/fixtures/voices.ts:122`), uses `mockStreamingEventSource` (`frontend/tests/fixtures/tts.ts:399`), or uses `VoicePlayback` (`frontend/src/components/VoicePlayback.tsx:5`). Their unused parameters can go.

## Files in Scope

### Files to Create

None.

### Files to Modify

The 17 files in the table below, all under `frontend/`.

### Files to Delete

None.

## Proposed Changes

| File | Change |
| --- | --- |
| `package.json`, `package-lock.json` | The two plugins are added as development packages (PR-7, IP8-1). No other package changes. |
| `src/App.tsx`, `src/pages/Auth/Login.tsx` | One apostrophe each is written as `&apos;`. The page shows the same text. |
| `src/components/VoicePlayback.tsx` | The unused `voiceUrl` property and its type are removed |
| `src/context/TTSContext.tsx` | Unused import `Voice` removed |
| `src/context/VoiceContext.tsx` | Unused import `useCallback` removed |
| `src/services/api/httpClient.ts` | Unused import `ApiResponse` removed |
| `src/services/voiceApi.ts` | Unused import `UploadProgress` removed |
| `tests/auth-api.spec.tsx`, `tests/auth.spec.tsx` | Unused imports removed: 11 names and 10 names |
| `tests/fixtures/tts.ts` | The two unused parameters of an empty function are removed, and the `Function` type with them |
| `tests/fixtures/voices.ts` | Unused parameter `size` of `createMockFile` removed |
| `tests/mocks/tts-handlers.ts` | Unused import `mockGeneration1` and unused `id` removed |
| `tests/mocks/voices-handlers.ts` | Unused `id` in the delete handler removed |
| `tests/tts.spec.tsx` | 8 unused imports removed: `vi`, `within`, `mockVoice1` to `mockVoice3`, `mockGenerationHistory`, `mockRateLimit`, `AuthProvider`. Unused `user` removed in M3.2.4 and M3.6.2. |
| `tests/voice.spec.tsx` | Unused imports `fireEvent` and `AuthProvider`, unused `ctx` in M2.7.6 and unused `user` in M2.13.6 removed. `let` becomes `const` in `renderWithProviders`. |

No lint rule, `.eslintrc.json` or script changes, and no `eslint-disable` comment is added.

**The lock file.** Its change was generated in a clean copy, after `npm ci`, with `npm install --save-dev eslint-plugin-react-hooks@^5.2.0 eslint-plugin-react-refresh@^0.4.26`. It is applied from this plan, not generated again. `npm ci` then checks it: it stops if the lock file does not match `package.json`, or if a downloaded package does not match its checksum.

## Proposed Code / Tests

One complete diff for all 17 files.

```diff
diff --git a/frontend/package-lock.json b/frontend/package-lock.json
index 34b04de..ad89a6c 100644
--- a/frontend/package-lock.json
+++ b/frontend/package-lock.json
@@ -28,6 +28,8 @@
         "autoprefixer": "^10.4.16",
         "eslint": "^8.55.0",
         "eslint-plugin-react": "^7.33.2",
+        "eslint-plugin-react-hooks": "^5.2.0",
+        "eslint-plugin-react-refresh": "^0.4.26",
         "jsdom": "^23.0.1",
         "msw": "^1.3.2",
         "postcss": "^8.4.32",
@@ -3947,6 +3949,29 @@
         "eslint": "^3 || ^4 || ^5 || ^6 || ^7 || ^8 || ^9.7"
       }
     },
+    "node_modules/eslint-plugin-react-hooks": {
+      "version": "5.2.0",
+      "resolved": "https://registry.npmjs.org/eslint-plugin-react-hooks/-/eslint-plugin-react-hooks-5.2.0.tgz",
+      "integrity": "sha512-+f15FfK64YQwZdJNELETdn5ibXEUQmW1DZL6KXhNnc2heoy/sg9VJJeT7n8TlMWouzWqSWavFkIhHyIbIAEapg==",
+      "dev": true,
+      "license": "MIT",
+      "engines": {
+        "node": ">=10"
+      },
+      "peerDependencies": {
+        "eslint": "^3.0.0 || ^4.0.0 || ^5.0.0 || ^6.0.0 || ^7.0.0 || ^8.0.0-0 || ^9.0.0"
+      }
+    },
+    "node_modules/eslint-plugin-react-refresh": {
+      "version": "0.4.26",
+      "resolved": "https://registry.npmjs.org/eslint-plugin-react-refresh/-/eslint-plugin-react-refresh-0.4.26.tgz",
+      "integrity": "sha512-1RETEylht2O6FM/MvgnyvT+8K21wLqDNg4qD51Zj3guhjt433XbnnkVttHMyaVyAFD03QSV4LPS5iE3VQmO7XQ==",
+      "dev": true,
+      "license": "MIT",
+      "peerDependencies": {
+        "eslint": ">=8.40"
+      }
+    },
     "node_modules/eslint-plugin-react/node_modules/brace-expansion": {
       "version": "1.1.21",
       "resolved": "https://registry.npmjs.org/brace-expansion/-/brace-expansion-1.1.21.tgz",
diff --git a/frontend/package.json b/frontend/package.json
index ab40cbf..990c9b6 100644
--- a/frontend/package.json
+++ b/frontend/package.json
@@ -35,6 +35,8 @@
     "autoprefixer": "^10.4.16",
     "eslint": "^8.55.0",
     "eslint-plugin-react": "^7.33.2",
+    "eslint-plugin-react-hooks": "^5.2.0",
+    "eslint-plugin-react-refresh": "^0.4.26",
     "jsdom": "^23.0.1",
     "msw": "^1.3.2",
     "postcss": "^8.4.32",
diff --git a/frontend/src/App.tsx b/frontend/src/App.tsx
index 7e852b7..7557b81 100644
--- a/frontend/src/App.tsx
+++ b/frontend/src/App.tsx
@@ -219,7 +219,7 @@ function HomePageContent({ onLogout }: { onLogout: () => void }) {
           </h2>
           <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
             <div>
-              <h3 style={{ fontWeight: 'bold', color: '#1f2937', marginBottom: '8px' }}>What's the workflow?</h3>
+              <h3 style={{ fontWeight: 'bold', color: '#1f2937', marginBottom: '8px' }}>What&apos;s the workflow?</h3>
               <p style={{ fontSize: '14px', color: '#6b7280' }}>
                 1️⃣ Record or upload voice → 2️⃣ Choose Chatterbox and your voice → 3️⃣ Generate speech
               </p>
diff --git a/frontend/src/components/VoicePlayback.tsx b/frontend/src/components/VoicePlayback.tsx
index 31e77e6..600ca39 100644
--- a/frontend/src/components/VoicePlayback.tsx
+++ b/frontend/src/components/VoicePlayback.tsx
@@ -1,8 +1,4 @@
-interface VoicePlaybackProps {
-  voiceUrl?: string;
-}
-
-export function VoicePlayback({ voiceUrl }: VoicePlaybackProps) {
+export function VoicePlayback() {
   return (
     <div className="voice-playback p-4 border rounded">
       <div className="flex gap-2 mb-4">
diff --git a/frontend/src/context/TTSContext.tsx b/frontend/src/context/TTSContext.tsx
index 6a3a2e0..cab5b23 100644
--- a/frontend/src/context/TTSContext.tsx
+++ b/frontend/src/context/TTSContext.tsx
@@ -1,6 +1,5 @@
 import React, { createContext, useReducer, ReactNode } from 'react';
 import { TTSState, TTSAction } from '@/types/tts';
-import { Voice } from '@/types/voice';
 
 export const TTSContext = createContext<{
   state: TTSState;
diff --git a/frontend/src/context/VoiceContext.tsx b/frontend/src/context/VoiceContext.tsx
index d08752f..0c7269f 100644
--- a/frontend/src/context/VoiceContext.tsx
+++ b/frontend/src/context/VoiceContext.tsx
@@ -1,4 +1,4 @@
-import React, { createContext, useReducer, useCallback, ReactNode } from 'react';
+import React, { createContext, useReducer, ReactNode } from 'react';
 import type { Voice, VoiceContextType, VoiceAction } from '@/types/voice';
 
 export const VoiceContext = createContext<VoiceContextType | undefined>(undefined);
diff --git a/frontend/src/pages/Auth/Login.tsx b/frontend/src/pages/Auth/Login.tsx
index fcbdc17..1723e85 100644
--- a/frontend/src/pages/Auth/Login.tsx
+++ b/frontend/src/pages/Auth/Login.tsx
@@ -140,7 +140,7 @@ export function Login() {
 
         <div className="text-center mt-6">
           <p className="text-gray-600 text-sm">
-            Don't have an account?{' '}
+            Don&apos;t have an account?{' '}
             <Link to="/auth/signup" className="text-indigo-600 hover:text-indigo-700 font-medium">
               Sign up
             </Link>
diff --git a/frontend/src/services/api/httpClient.ts b/frontend/src/services/api/httpClient.ts
index e3c3d4f..b613db2 100644
--- a/frontend/src/services/api/httpClient.ts
+++ b/frontend/src/services/api/httpClient.ts
@@ -1,4 +1,4 @@
-import type { ApiResponse, ApiError } from '../../types/api';
+import type { ApiError } from '../../types/api';
 import type { RequestOptions } from '../../types/common';
 import { ApiErrorHandler } from './errorHandler';
 
diff --git a/frontend/src/services/voiceApi.ts b/frontend/src/services/voiceApi.ts
index 88d779e..e71a4b0 100644
--- a/frontend/src/services/voiceApi.ts
+++ b/frontend/src/services/voiceApi.ts
@@ -1,5 +1,5 @@
 import { API_CONFIG } from '@/utils/api-config';
-import type { Voice, UploadProgress } from '@/types/voice';
+import type { Voice } from '@/types/voice';
 import type { ApiError } from '@/types/api';
 
 export class VoiceAPI {
diff --git a/frontend/tests/auth-api.spec.tsx b/frontend/tests/auth-api.spec.tsx
index 34ac4c3..06477a6 100644
--- a/frontend/tests/auth-api.spec.tsx
+++ b/frontend/tests/auth-api.spec.tsx
@@ -1,19 +1,5 @@
 import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
 import { server } from './mocks/setup';
-import { http, HttpResponse } from 'msw';
-import {
-  AUTH_API_BASE_URL,
-  STORAGE_KEY_AUTH_TOKEN,
-  STORAGE_KEY_REFRESH_TOKEN,
-  RATE_LIMIT_PER_HOUR,
-} from '../src/utils/constants';
-import {
-  validSignupRequest,
-  validLoginRequest,
-  mockAuthResponse,
-  mockAuthErrors,
-  testUser,
-} from './fixtures/users';
 
 describe('Authentication API Integration (M2-RED)', () => {
   beforeEach(() => {
diff --git a/frontend/tests/auth.spec.tsx b/frontend/tests/auth.spec.tsx
index b58d9d5..be58e43 100644
--- a/frontend/tests/auth.spec.tsx
+++ b/frontend/tests/auth.spec.tsx
@@ -1,16 +1,5 @@
 import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
 import { server } from './mocks/setup';
-import { http, HttpResponse } from 'msw';
-import { AUTH_API_BASE_URL } from '../src/utils/constants';
-import {
-  validSignupRequest,
-  invalidSignupRequests,
-  validLoginRequest,
-  invalidLoginRequests,
-  mockAuthResponse,
-  mockAuthErrors,
-  testUser,
-} from './fixtures/users';
 
 describe('Authentication Module (M1-RED)', () => {
   beforeEach(() => {
diff --git a/frontend/tests/fixtures/tts.ts b/frontend/tests/fixtures/tts.ts
index 252846a..ac0bcf5 100644
--- a/frontend/tests/fixtures/tts.ts
+++ b/frontend/tests/fixtures/tts.ts
@@ -397,6 +397,6 @@ export function createMockStreamingResponse(chunkCount: number = 5) {
 }
 
 export const mockStreamingEventSource = {
-  addEventListener: (event: string, callback: Function) => {},
+  addEventListener: () => {},
   close: () => {},
 };
diff --git a/frontend/tests/fixtures/voices.ts b/frontend/tests/fixtures/voices.ts
index 31d4d96..814f1db 100644
--- a/frontend/tests/fixtures/voices.ts
+++ b/frontend/tests/fixtures/voices.ts
@@ -121,7 +121,6 @@ export function createMockVoiceList(count: number = 3) {
 
 export function createMockFile(
   name = 'voice-sample.mp3',
-  size = 5000000,
   type = 'audio/mpeg'
 ): File {
   const blob = new Blob(['mock audio content'], { type });
diff --git a/frontend/tests/mocks/tts-handlers.ts b/frontend/tests/mocks/tts-handlers.ts
index aa7e39d..b0a4d29 100644
--- a/frontend/tests/mocks/tts-handlers.ts
+++ b/frontend/tests/mocks/tts-handlers.ts
@@ -3,7 +3,7 @@
 // ============================================================================
 
 import { rest } from 'msw';
-import { errorResponses, mockGeneration1, mockGenerationHistory, mockRateLimit } from '../fixtures/tts';
+import { errorResponses, mockGenerationHistory, mockRateLimit } from '../fixtures/tts';
 
 const TTS_API_BASE_URL = 'http://localhost:8003';
 const VOICE_API_BASE_URL = 'http://localhost:8002';
@@ -114,8 +114,6 @@ export const ttsHandlers = [
   // GET /generate/:id/audio - Stream generated audio
   // ========================================================================
   rest.get(`${TTS_API_BASE_URL}/generate/:id/audio`, (req, res, ctx) => {
-    const { id } = req.params;
-
     // Simulate audio stream
     const audioData = new Uint8Array([
       0xff, 0xfb, 0x90, 0x00, // MP3 header
diff --git a/frontend/tests/mocks/voices-handlers.ts b/frontend/tests/mocks/voices-handlers.ts
index 04a00c8..32f4a24 100644
--- a/frontend/tests/mocks/voices-handlers.ts
+++ b/frontend/tests/mocks/voices-handlers.ts
@@ -77,8 +77,6 @@ export const voicesHandlers = [
 
   // DELETE /voices/:id - Delete voice
   rest.delete(`${VOICES_API_BASE}/voices/:id`, (req, res, ctx) => {
-    const { id } = req.params;
-
     // Check auth header
     const authHeader = req.headers.get('Authorization');
     if (!authHeader) {
diff --git a/frontend/tests/tts.spec.tsx b/frontend/tests/tts.spec.tsx
index 45eb1b5..bd3eed9 100644
--- a/frontend/tests/tts.spec.tsx
+++ b/frontend/tests/tts.spec.tsx
@@ -2,15 +2,15 @@
 // M3-GREEN TESTS: TTS Generation & Voice Synthesis (83 tests)
 // ============================================================================
 
-import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
-import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
+import { describe, it, expect, beforeEach, afterEach } from 'vitest';
+import { render, screen, fireEvent, waitFor } from '@testing-library/react';
 import userEvent from '@testing-library/user-event';
 import React from 'react';
 
 // Import handlers and fixtures
 import { ttsHandlers, ttsErrorHandlers } from './mocks/tts-handlers';
 import { server } from './mocks/setup';
-import { textSamples, mockVoice1, mockVoice2, mockVoice3, mockGenerationHistory, mockRateLimit } from './fixtures/tts';
+import { textSamples } from './fixtures/tts';
 
 // Import components
 import { TextToSpeechInput } from '../src/components/TextToSpeechInput';
@@ -20,7 +20,7 @@ import { GenerationSubmitForm } from '../src/components/GenerationSubmitForm';
 import { AudioPlayer } from '../src/components/AudioPlayer';
 import { GenerationHistory } from '../src/components/GenerationHistory';
 import { TTSProvider } from '../src/context/TTSContext';
-import { AuthProvider, AuthContext } from '../src/context/AuthContext';
+import { AuthContext } from '../src/context/AuthContext';
 
 // Helper component to provide authenticated auth context
 function AuthenticatedWrapper({ children }: { children: React.ReactNode }) {
@@ -187,7 +187,6 @@ describe('M3.2: Voice Selection', () => {
   });
 
   it('M3.2.4: should allow selecting a voice', async () => {
-    const user = userEvent.setup();
     renderWithProvider(<VoiceSelector />);
     
     // Wait for voice select to load
@@ -473,7 +472,6 @@ describe('M3.6: Audio Playback', () => {
   });
 
   it('M3.6.2: should play audio when play button clicked', async () => {
-    const user = userEvent.setup();
     const mockAudioUrl = 'http://localhost:8003/generate/gen-1/audio';
     renderWithProvider(<AudioPlayer generationId="gen-ready" audioUrl={mockAudioUrl} />);
     
diff --git a/frontend/tests/voice.spec.tsx b/frontend/tests/voice.spec.tsx
index 358cb7d..e483ec7 100644
--- a/frontend/tests/voice.spec.tsx
+++ b/frontend/tests/voice.spec.tsx
@@ -3,7 +3,7 @@
 // ============================================================================
 
 import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
-import { act, render, screen, fireEvent, waitFor, within } from '@testing-library/react';
+import { act, render, screen, waitFor, within } from '@testing-library/react';
 import userEvent from '@testing-library/user-event';
 import { useState } from 'react';
 import { rest } from 'msw';
@@ -19,7 +19,7 @@ import { VoiceUpload } from '@/components/VoiceUpload';
 import { VoiceLibrary } from '@/components/VoiceLibrary';
 
 // Import providers and context
-import { AuthProvider, AuthContext } from '@/context/AuthContext';
+import { AuthContext } from '@/context/AuthContext';
 import { VoiceProvider } from '@/context/VoiceContext';
 
 // Add voice handlers to server for these tests
@@ -44,7 +44,7 @@ afterEach(() => {
 
 // Helper function to render components with required providers
 function renderWithProviders(component: React.ReactElement, { initialAuthState = null } = {}) {
-  let authContextValue = {
+  const authContextValue = {
     user: null,
     token: 'mock-jwt-token',
     refreshToken: 'mock-refresh-token',
@@ -773,7 +773,7 @@ describe('M2.7: Upload Errors', () => {
   it('M2.7.6: should show error when network unavailable', async () => {
     const user = userEvent.setup();
     server.use(
-      rest.post('*/voice/upload', (_req, res, ctx) => res.networkError('Failed to connect'))
+      rest.post('*/voice/upload', (_req, res) => res.networkError('Failed to connect'))
     );
     
     renderWithProviders(<VoiceUpload />);
@@ -1265,7 +1265,6 @@ describe('M2.13: State Management', () => {
   });
 
   it('M2.13.6: should track loading state during async operations', async () => {
-    const user = userEvent.setup();
     server.use(
       rest.get('*/voice/list', (_req, res, ctx) => res(ctx.json({ voices: fixtures.mockVoices })))
     );
```

## Execution Steps

Git Bash, from the repository root. `LOGS` is the session's temporary folder.

1. Confirm that `git status --short` lists nothing outside `docs/`.
2. Take the diff from this plan, check it and apply it:

```bash
sed -n '/^```diff$/,/^```$/p' docs/.ai/public-readiness-fixes/006_Implementation_Plan_PM-8.md | sed '1d;$d' > "$LOGS/pm8.diff"
git apply --check "$LOGS/pm8.diff" && git apply "$LOGS/pm8.diff"
```

3. Install with `npm --prefix frontend ci`.
4. Run the [commands](#commands). Record the result in `Plan.md` and stop.

## Acceptance / Completion Criteria

1. `npm run lint` ends with exit code 0 and 0 errors. The number of warnings is recorded.
2. The whole frontend suite passes: 351 passed, 0 failed, the same number as before. Type-check ends with exit code 0.
3. No test title or `expect` line changed. No `eslint-disable` comment was added, and `.eslintrc.json` is unchanged.
4. Only the 17 files changed, apart from `docs/`.

## Verification

### Commands

Git Bash, from the repository root. It runs lint, the whole suite and type-check at the same time, in about 40 seconds.

```bash
cd frontend
run() { name="$1"; shift; npx vitest --run "$@" > "$LOGS/pm8-$name.log" 2>&1; echo "$name exit $?"; }
run voice-a tests/voice.spec.tsx -t "M2\.[1-7]:" &
run voice-b tests/voice.spec.tsx -t "M2\.(9|1[0-9]):" &
for t in page-content tts tts-provider-choice auth auth-api; do run "$t" "tests/$t.spec.tsx" & done
(npm run type-check > "$LOGS/pm8-types.log" 2>&1; echo "type-check exit $?") &
(npm run lint > "$LOGS/pm8-lint.log" 2>&1; echo "lint exit $?") &
wait
cd ..
grep -aE "Tests |FAIL|problems" "$LOGS"/pm8-{voice-a,voice-b,page-content,tts,tts-provider-choice,auth,auth-api,lint}.log
ls frontend/tests/*.spec.tsx
```

The two `voice` parts report each other's tests as skipped, because of the `-t` filter. Together they run all 72.

Then the checks on the change itself. The first two print nothing:

```bash
git diff -U0 -- frontend/tests | grep -E '^[-+].*(\b(it|test|describe)(\.[a-z]+)*\(|expect\()'
git diff -U0 -- frontend | grep -E '^\+.*eslint-disable'; git diff --stat -- frontend/.eslintrc.json
git status --short
```

### Affected Tests

All six frontend test files. Four of them change, and the other two (`page-content`, `tts-provider-choice`) render changed components or use the changed mocks. The backend is not changed, so its suite is not run.

### Expected Evidence

Expected / Predicted — Not Yet Verified.

| Check | Expected |
| --- | --- |
| Lint | Exit code 0, `34 problems (0 errors, 34 warnings)` |
| `voice-a`, `voice-b` | 43 and 29 passed |
| `page-content`, `tts`, `tts-provider-choice`, `auth`, `auth-api` | 24, 83, 19, 73 and 80 passed |
| Total | 351 passed, 0 failed |
| Type-check | Exit code 0 |

- Preserved-behavior tests (expected to pass at RED): none. This is not a RED milestone.

### Planning-Time Dry Run

Run on 2026-12-26 in clean copies of `22add6b` outside the repository, each with its own `npm ci`. This is not milestone evidence. Nothing was installed or changed in the repository.

| Command | Result |
| --- | --- |
| `npm run lint` without the plugins, then with them | Exit code 2, then 50 errors and 34 warnings |
| The [commands](#commands) on the unmodified code | 351 passed, type-check exit code 0 |
| Step 2: the diff taken from this document, `git apply --check`, `git apply` | Applied. The result is the same as the tested change. |
| `npm --prefix frontend ci` after the diff | Exit code 0, in 28 seconds. Installs 5.2.0 and 0.4.26. |
| `npm install --package-lock-only` after the diff | `package-lock.json` does not change, so the lock change is complete |
| `npm run lint` | Exit code 0, `34 problems (0 errors, 34 warnings)` |
| The six test files, run as in the commands | 351 passed (43 + 29, 24, 83, 19, 73, 80), 0 failed |
| `npm run type-check` | Exit code 0 |
| The two `git diff` checks | No output. The number of `expect(` lines per file is the same: 80, 73, 43, 58, 115, 108. |
| `npx vite build` before and after, then `diff -r` of the two results | No difference: the built app is identical |
| Lint with `react-hooks` 4.6.2 and 7.1.1 instead, after the code changes | 0 errors and 5 errors, both with 34 warnings |

No failing test was found on the unmodified code.

## Risks

| Risk | Handling |
| --- | --- |
| **153 of the 351 frontend tests check nothing.** Every test in `auth.spec.tsx` (73) and `auth-api.spec.tsx` (80) only says `expect(true).toBe(true)`. This was so before PM-8. | Not changed here: PM-8 only fixes lint. PM-9 writes the test counts into the README, so you may want it to say this. |
| M3.6.2 is called "should play audio when play button clicked" but never clicks. Removing its unused `user` makes that visible. | Not changed here. The test checks the same as before. |

No High or Medium code-quality finding is added. No identity, role or ownership comparison is touched.

## Pre-authorized Contingencies

None.

## Rollback / Recovery

`git apply -R "$LOGS/pm8.diff"`, then `npm --prefix frontend ci`.

## Explicitly Out of Scope

- The 34 warnings.
- Any other package, a newer ESLint, or the new ESLint configuration format.
- Other code cleanup, and changes to what any test checks.
- Documents (PM-9), and LM-3 of `library-and-history-fixes`.

## Human Review

Status: Executed on 2026-12-26 — see [PM-8 evidence](Plan.md#pm-8-evidence). Approved by Avinash Srivastava on 2026-12-26, as written, including choice IP8-1.
