# Voice Narration

Voice Narration turns text into speech. Use a Google Cloud voice, or record or upload a voice and use it to narrate in English or Hindi.

The app runs on your machine: a React frontend and two small Python services. Voice cloning uses [Chatterbox](cloudrun/chatterbox-service/README.md), which you deploy separately on Google Cloud Run.

> **Status: work in progress, for local use only.** Sign-up and login have no backend yet, and the services do not check who is calling them. Do not expose them to a network you do not trust. See [Known limitations](#known-limitations).

## What it does

- **Voices:** record in the browser, or upload an MP3, WAV or OGG file. Recorded and uploaded voices are deleted 5 days after upload.
- **Google narration:** generate speech with Google Cloud Text-to-Speech voices in English or Hindi.
- **Voice cloning:** generate English or Hindi speech in a recorded or uploaded voice, using Chatterbox.
- **History:** play, download and delete earlier generations.

Voices recorded in Chrome and voices uploaded as WAV are the supported inputs for cloning.

## How it fits together

```mermaid
flowchart LR
    UI["Frontend<br/>React, port 5173"] --> V["Voice service<br/>FastAPI, port 8002"]
    UI --> I["Inference service<br/>FastAPI, port 8003"]
    I -->|voice sample| V
    I --> G["Google Cloud<br/>Text-to-Speech"]
    I --> C["Chatterbox<br/>Cloud Run, GPU"]
```

| Part | Code | Job |
| --- | --- | --- |
| Frontend | `frontend/` | Voice and text-to-speech pages |
| Voice service | `voice_narration/simple_voices/` | Stores voices and their samples |
| Inference service | `voice_narration/inference/` | Generates speech and keeps the history |
| Chatterbox API | `voice_narration/chatterbox_api/`, `cloudrun/chatterbox-service/` | The voice-cloning model, deployed separately |

The other packages in `voice_narration/` (`auth`, `consent`, `jobs`, `voices` and so on) come from an earlier multi-service design. The running app does not use them.

## Quick start

This setup needs no database server and no cloud account. It uses the mock provider, which returns silent audio, so you can try the app before adding Google or Chatterbox.

You need Python 3.13 and Node.js with npm. The commands are for PowerShell on Windows, run from the repository root.

**1. Install**

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
npm --prefix frontend ci
```

`requirements-dev.txt` includes the Chatterbox model package and PyTorch, so the first install is a large download.

**2. Create `.env` in the repository root**

```ini
DATABASE_URL=sqlite:///./voice_storage/generations.db
AUDIO_STORAGE_PATH=./voice_storage/audio
INFERENCE_PROVIDER=mock
```

`.env` and `voice_storage/` are ignored by Git.

**3. Start each part in its own terminal**, with the virtual environment active in the first two:

```powershell
python -m voice_narration.simple_voices
```

```powershell
python -m voice_narration.inference
```

```powershell
npm --prefix frontend run dev
```

**4. Open the app without a login backend**

Open <http://localhost:5173>. The login page cannot work yet, so create a local session in the browser console (F12):

```js
localStorage.setItem('auth_token', 'local');
localStorage.setItem('refresh_token', 'local');
location.href = '/voices';
```

This is a workaround for local development, not a login.

To try a generation, go to `/tts`, keep **Google Cloud Text-to-Speech** selected and enter some text. With the mock provider the result is a short silent clip.

## Use real speech

### Google Cloud Text-to-Speech

1. In a Google Cloud project, enable the Text-to-Speech API and create a service-account key.
2. Save the key as `service-account-key.json` in the repository root. Git ignores this file. Never commit it.
3. Update `.env`, then restart the inference service:

```ini
INFERENCE_PROVIDER=google
GOOGLE_APPLICATION_CREDENTIALS=./service-account-key.json
```

If Google cannot be set up at startup, the inference service falls back to the mock provider and your audio is silent. Its terminal output says so.

### Chatterbox voice cloning

1. Deploy the service with steps 1 to 4 of the [Chatterbox deployment guide](cloudrun/chatterbox-service/README.md). It runs on a GPU, which Google Cloud bills for.
2. Add its URL to `.env`. `GOOGLE_APPLICATION_CREDENTIALS` must point to the key of the service account that may call it.

   ```ini
   CHATTERBOX_URL=https://your-chatterbox-service.run.app
   ```

3. Restart the inference service.

Step 5 of that guide explains each setting. The first request after an idle period is slow, because the model has to load.

### Start with a script

On Windows, `start-all.bat` opens all three parts in separate windows. Run it from a terminal where the virtual environment is active. It uses the `google` provider unless `INFERENCE_PROVIDER` is set in that terminal, whatever `.env` says.

`start-voice-service.bat` and `start-inference-service.bat` start one service each, also with the virtual environment active. The inference script chooses its provider in the same way. It always uses `service-account-key.json` in the repository root as the Google key.

## Settings

The inference service reads these from the environment or from `.env`:

| Setting | Default | Purpose |
| --- | --- | --- |
| `INFERENCE_PROVIDER` | `mock` | `google` or `mock` |
| `GOOGLE_APPLICATION_CREDENTIALS` | none | Path to the service-account key |
| `CHATTERBOX_URL` | none | Deployed Chatterbox URL. Cloning is off without it |
| `CHATTERBOX_TIMEOUT_SECONDS` | `1200` | Time limit for one cloning request |
| `DATABASE_URL` | local PostgreSQL | Database for generation records |
| `AUDIO_STORAGE_PATH` | `./audio_storage` | Folder for generated audio |
| `VOICE_SERVICE_URL` | `http://localhost:8002` | Where to fetch voice samples |
| `INFERENCE_HOST`, `INFERENCE_PORT` | `0.0.0.0`, `8003` | Address to listen on |

Set `DATABASE_URL` yourself, as in the quick start. Without it, the inference service tries a PostgreSQL server on `localhost:5432` and creates its tables there if the default login works. For your own PostgreSQL server, use `postgresql://user:password@localhost:5432/name`.

The voice service reads only `VOICE_SERVICE_PORT` (default `8002`), from the environment. The frontend's service URLs are in `frontend/.env.development`.

## API

While the services run, their interactive API pages are at <http://localhost:8002/docs> and <http://localhost:8003/docs>. The main calls are:

| Service | Call | Purpose |
| --- | --- | --- |
| Voice | `POST /voice/upload` | Add a voice |
| Voice | `GET /voices` | List voices |
| Voice | `DELETE /voices/{voice_id}` | Delete a voice |
| Inference | `POST /inference/jobs/{job_id}/infer` | Generate speech |
| Inference | `GET /inference/jobs/{job_id}/download` | Download the audio |
| Inference | `GET /inference/generations` | List the history |
| Inference | `GET /inference/backends` | List providers |

The [API contract](docs/.ai/chatterbox-original-app/API-Contract.md) has the details.

## Tests

Stop the app first, because the backend tests use ports 8002 and 8003.

Backend, with the virtual environment active and the `.env` from the quick start:

```powershell
python -m pip install --no-deps --only-binary=:all: --require-hashes -r requirements-evaluator.txt
python -m pytest --ignore tests/test_persistence.py --ignore tests/test_authentication_consent.py --ignore tests/test_voice_enrollment.py
```

On Windows, 105 tests pass and 17 are skipped. The skipped tests wait for features or test setup that were never finished. The three ignored files need Docker.

Frontend:

```powershell
npm --prefix frontend test -- --run
npm --prefix frontend run type-check
npm --prefix frontend run lint
```

All 351 tests pass, but 153 of them are placeholders that check nothing: every test in `auth.spec.tsx` and `auth-api.spec.tsx` only says `expect(true).toBe(true)`, because login has no backend yet. The other 198 test the pages. Lint reports 0 errors and 34 warnings.

The automated tests never call Chatterbox. Cloning is checked by hand against a deployed service.

## Known limitations

- **No real login.** The login and sign-up pages call a service on port 9000 that does not exist in this repository. Work on accounts, private voices and consent is in [PR 11](https://github.com/avinash2196/Voice-Narration/pull/11).
- **Voices are shared.** Everyone who can reach the app sees every voice and can clone it. Only use a voice if its owner has agreed.
- **Azure is not available.** `GET /inference/backends` lists it, but choosing it at startup uses the mock provider.
- **Generated audio is not deleted automatically.** A 30-day expiry date is recorded, but nothing removes the files.
- **A voice sample has no stop button.** It plays to its end, even after you leave the page. Only pressing Play on another voice stops it.

## Documentation

- [Documentation index](docs/INDEX.md)
- [Voice-cloning feature: requirements, plans and test evidence](docs/.ai/chatterbox-original-app/)
- [Chatterbox deployment guide](cloudrun/chatterbox-service/README.md)

The reports in `docs/status/` and `docs/milestones/` describe the project when they were written. Some call it production ready or describe services that no longer run. Where they disagree with this file, trust this file.

## How it was built

The voice-cloning feature was built with Prompt-Driven Development: approved requirements, a plan, and a reviewed implementation plan before each code change. The [Production Engineering Standards](https://github.com/avinash2196/production-engineering-standards) plugin runs that workflow.

## License

[MIT](LICENSE)
