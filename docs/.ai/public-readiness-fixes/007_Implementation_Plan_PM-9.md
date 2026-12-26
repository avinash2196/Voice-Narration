# Implementation Plan

## Milestone

PM-9 Documents and license (`docs/.ai/public-readiness-fixes/Plan.md`, Milestones)

## Milestone Type

OTHER

## Review Summary

- **Behavior change:** none. The app reads none of these files.
- **Requirements covered:** PR-5, PR-6, PR-12, PR-14, PR-15. PR-16 is checked again.
- **Files:** created `LICENSE`; modified `README.md`, `cloudrun/chatterbox-service/README.md`, `frontend/README.md`, `frontend/.env.example`; deleted none.
- **Tests added:** none.
- **Verification:** a scripted document check, the README commands, and both suites. Expected: no document problems; backend 105 passed, 17 skipped; frontend 351 passed; lint 0 errors.
- **Needs attention:** choices IP9-1 to IP9-3. The README says openly that 153 of the 351 frontend tests check nothing.

## Authoritative References

| Document | Status |
| --- | --- |
| `docs/.ai/public-readiness-fixes/requirements.md` | Approved by Avinash Srivastava on 2026-12-25 |
| `docs/.ai/public-readiness-fixes/Plan.md` | Approved by Avinash Srivastava on 2026-12-25 |
| Implementation Plans `001` to `006` in the same folder | Approved by Avinash Srivastava, and executed |
| `docs/.ai/chatterbox-original-app/API-Contract.md` | Approved by Avinash Srivastava on 2026-11-13. Unchanged; a constraint. |
| `docs/.ai/library-and-history-fixes/Plan.md` | Another work item. Read only, for the expected uncommitted files. |

There is no product-level `docs/requirements.md`, and PM-9 has no contract of its own.

## Carried-Forward Decisions

- The root `README.md` is updated once, here (PD-6, `Plan.md`).
- `google-cloud-texttospeech` and `pytest-asyncio` are in `requirements-dev.txt` (IP1-1 and IP1-2, `001_Implementation_Plan_PM-1.md`), so the README no longer installs them separately.

## Choices for Your Review

This section is added because the Plan leaves the exact content to this plan.

| ID | Choice | Alternative |
| --- | --- | --- |
| IP9-1 | **`frontend/.env.example` and `frontend/README.md` list only the three settings that have an effect.** The code also reads `VITE_JOBS_API_BASE_URL`, `VITE_APP_NAME` and a few more, but the app does not use their values. | List every name the code reads. |
| IP9-2 | **`frontend/README.md` becomes a short file** with commands and settings. It says that the files in `docker/` do not build, and leaves out `test:coverage`, because its package is not installed. The milestone list and folder tree go. | Correct the old file line by line. |
| IP9-3 | **Known limitations gains one line:** a voice sample has no stop button. Two smaller limits from pull request 14 stay there only: a possible double history entry if a generation ever needs polling, and repaired speech tests that check less than their titles say. | Add those two as well. |

## Preconditions / Predecessor Evidence

- PM-1 to PM-7 are completed and committed. PM-8 is completed and not committed yet (`Plan.md`, Execution Status and PM-8 evidence): lint 0 errors, 351 frontend tests passed.
- PM-9 is `Pending`, with no earlier Implementation Plan.
- The branch head is `22add6b`. Uncommitted: PM-8's 17 files under `frontend/`, `docs/guides/APPLICATION_WORKFLOW.md` (LM-3 of the other work item) and the two `docs/.ai/` folders. No backend file has changed since PM-3.

## Current Repository State

**Baseline.** The document check below, run on the files of `22add6b`, reports the wrong settings, commands and values of PF-5, PF-6 and PF-12, and the outdated README lines.

Code that the new text depends on:

| Statement | Code |
| --- | --- |
| `.env` in the repository root is loaded, and an environment variable wins | `voice_narration/inference/db.py:14` (`load_dotenv` does not override by default) |
| Cloning settings and defaults | `voice_narration/inference/chatterbox.py:36`, `:37`, `:69` to `:72` |
| No URL: cloning is off | `voice_narration/inference/chatterbox.py:131` |
| The sample comes from the voice service | `voice_narration/inference/chatterbox.py:145` |
| The time limit starts when the request is sent | `voice_narration/inference/chatterbox.py:178` |
| Error texts | `voice_narration/inference/chatterbox.py:28`, `:30`, `:31`; `voice_narration/inference/application.py:517` |
| `provider` and `language` choose cloning; one generation at a time | `voice_narration/inference/application.py:40`, `:470`, `:510`, `:511` |
| The inference script's provider and key | `start-inference-service.bat:11`, `:12` |
| Azure is listed by the API only | `voice_narration/inference/registry.py:77`; `frontend/src/services/ttsApi.ts:8` |
| Frontend settings in use | `frontend/src/utils/api-config.ts:8` to `:10` |
| Docker files need `pnpm-lock.yaml`, which does not exist | `frontend/docker/Dockerfile:5`, `frontend/docker/Dockerfile.dev:5` |
| Placeholder tests | `auth.spec.tsx` has 73 tests and `auth-api.spec.tsx` 80. Each has one `expect` line, `expect(true).toBe(true)`. |

## Files in Scope

### Files to Create

- `LICENSE`

### Files to Modify

- `README.md`
- `cloudrun/chatterbox-service/README.md`
- `frontend/README.md` (replaced)
- `frontend/.env.example` (replaced)

### Files to Delete

None.

## Proposed Changes

| File | Change |
| --- | --- |
| `LICENSE` | The standard MIT text, with "Copyright (c) 2026 Avinash Srivastava" (PR-12) |
| `README.md` | **Quick start:** one install command without the extra package. **Chatterbox:** the sentence about old names in step 5 goes. **Start with a script** (renamed): the two service scripts are added. **Settings:** what happens without `DATABASE_URL`. **Tests:** no separate `pytest-asyncio` install, the current results, the lint command, and the 153 placeholder tests. **Known limitations:** the placeholder values and broken scripts go, the Azure line is made exact, the sample line is new. **License:** MIT, with a link (PR-15). The step that opens the app without login is unchanged. |
| `cloudrun/chatterbox-service/README.md` | **Step 2:** 1,200 seconds. **Step 5:** current settings, `.env`, how cloning is requested and how it fails. **Later sections:** waiting in the inference service, error texts and the setting name (PR-5, PR-6). |
| `frontend/README.md` | `npm` commands that exist, the three settings and how to change them, and the license (PR-14, PR-12) |
| `frontend/.env.example` | The three settings with their defaults (PR-14) |

## Proposed Code / Tests

#### `pm9.diff`

`README.md` and `cloudrun/chatterbox-service/README.md`.

````diff
diff --git a/README.md b/README.md
index 48a141f..6c1626e 100644
--- a/README.md
+++ b/README.md
@@ -46,7 +46,7 @@ You need Python 3.13 and Node.js with npm. The commands are for PowerShell on Wi
 ```powershell
 py -3.13 -m venv .venv
 .\.venv\Scripts\Activate.ps1
-python -m pip install -r requirements-dev.txt google-cloud-texttospeech
+python -m pip install -r requirements-dev.txt
 npm --prefix frontend ci
 ```
 
@@ -116,12 +116,14 @@ If Google cannot be set up at startup, the inference service falls back to the m
 
 3. Restart the inference service.
 
-Step 5 of that guide names settings from an earlier version. This app reads `CHATTERBOX_URL` and `CHATTERBOX_TIMEOUT_SECONDS`. The first request after an idle period is slow, because the model has to load.
+Step 5 of that guide explains each setting. The first request after an idle period is slow, because the model has to load.
 
-### Start everything with one script
+### Start with a script
 
 On Windows, `start-all.bat` opens all three parts in separate windows. Run it from a terminal where the virtual environment is active. It uses the `google` provider unless `INFERENCE_PROVIDER` is set in that terminal, whatever `.env` says.
 
+`start-voice-service.bat` and `start-inference-service.bat` start one service each, also with the virtual environment active. The inference script chooses its provider in the same way. It always uses `service-account-key.json` in the repository root as the Google key.
+
 ## Settings
 
 The inference service reads these from the environment or from `.env`:
@@ -137,7 +139,7 @@ The inference service reads these from the environment or from `.env`:
 | `VOICE_SERVICE_URL` | `http://localhost:8002` | Where to fetch voice samples |
 | `INFERENCE_HOST`, `INFERENCE_PORT` | `0.0.0.0`, `8003` | Address to listen on |
 
-Set `DATABASE_URL` yourself. The default needs a local PostgreSQL server and the `psycopg2` package, which the requirements do not include. For PostgreSQL, use `postgresql://user:password@localhost:5432/name`.
+Set `DATABASE_URL` yourself, as in the quick start. Without it, the inference service tries a PostgreSQL server on `localhost:5432` and creates its tables there if the default login works. For your own PostgreSQL server, use `postgresql://user:password@localhost:5432/name`.
 
 The voice service reads only `VOICE_SERVICE_PORT` (default `8002`), from the environment. The frontend's service URLs are in `frontend/.env.development`.
 
@@ -159,24 +161,26 @@ The [API contract](docs/.ai/chatterbox-original-app/API-Contract.md) has the det
 
 ## Tests
 
+Stop the app first, because the backend tests use ports 8002 and 8003.
+
 Backend, with the virtual environment active and the `.env` from the quick start:
 
 ```powershell
-python -m pip install pytest-asyncio
 python -m pip install --no-deps --only-binary=:all: --require-hashes -r requirements-evaluator.txt
 python -m pytest --ignore tests/test_persistence.py --ignore tests/test_authentication_consent.py --ignore tests/test_voice_enrollment.py
 ```
 
-The three ignored files need Docker. One other test is known to fail: `test_production_inference_module_missing`.
+On Windows, 105 tests pass and 17 are skipped. The skipped tests wait for features or test setup that were never finished. The three ignored files need Docker.
 
-Frontend, with the app stopped:
+Frontend:
 
 ```powershell
 npm --prefix frontend test -- --run
 npm --prefix frontend run type-check
+npm --prefix frontend run lint
 ```
 
-The frontend suite has 90 known failures out of 372 tests, all in `tts.spec.tsx` and `voice.spec.tsx`. `npm run lint` does not run yet, because its configuration names a plugin that is not installed.
+All 351 tests pass, but 153 of them are placeholders that check nothing: every test in `auth.spec.tsx` and `auth-api.spec.tsx` only says `expect(true).toBe(true)`, because login has no backend yet. The other 198 test the pages. Lint reports 0 errors and 34 warnings.
 
 The automated tests never call Chatterbox. Cloning is checked by hand against a deployed service.
 
@@ -184,10 +188,9 @@ The automated tests never call Chatterbox. Cloning is checked by hand against a
 
 - **No real login.** The login and sign-up pages call a service on port 9000 that does not exist in this repository. Work on accounts, private voices and consent is in [PR 11](https://github.com/avinash2196/Voice-Narration/pull/11).
 - **Voices are shared.** Everyone who can reach the app sees every voice and can clone it. Only use a voice if its owner has agreed.
-- **Azure is listed but not available.** Choosing it at startup uses the mock provider.
+- **Azure is not available.** `GET /inference/backends` lists it, but choosing it at startup uses the mock provider.
 - **Generated audio is not deleted automatically.** A 30-day expiry date is recorded, but nothing removes the files.
-- **Some values on the pages are placeholders.** These include the rate limit, the approval score, the length of uploaded voices and the audio quality score. The home page still mentions ElevenLabs, Azure and a 5,000-character limit.
-- **`start-voice-service.bat` and `start-inference-service.bat` do not work** in a normal setup. Use the commands in [Quick start](#quick-start) or `start-all.bat`.
+- **A voice sample has no stop button.** It plays to its end, even after you leave the page. Only pressing Play on another voice stops it.
 
 ## Documentation
 
@@ -203,4 +206,4 @@ The voice-cloning feature was built with Prompt-Driven Development: approved req
 
 ## License
 
-This repository has no license file yet.
+[MIT](LICENSE)
diff --git a/cloudrun/chatterbox-service/README.md b/cloudrun/chatterbox-service/README.md
index f1cdc8f..6652761 100644
--- a/cloudrun/chatterbox-service/README.md
+++ b/cloudrun/chatterbox-service/README.md
@@ -118,7 +118,7 @@ gcloud run deploy chatterbox-model-api `
   --min-instances 0 `
   --max-instances 1 `
   --concurrency 80 `
-  --timeout 600 `
+  --timeout 1200 `
   --port 8080 `
   --set-env-vars CHATTERBOX_DEVICE=cuda,CHATTERBOX_MODEL_VARIANT=v3
 ```
@@ -136,7 +136,7 @@ What each setting does:
 | `--min-instances 0` | Scales to zero when idle. |
 | `--max-instances 1` | At most one instance runs. |
 | `--concurrency 80` | Lets up to 80 requests reach the one instance at once. Chatterbox itself generates one clip at a time; the other requests wait inside Chatterbox for their turn (see "One request at a time"). |
-| `--timeout 600` | Cloud Run allows each request up to 600 seconds (10 minutes), the same as the local inference service's default time limit. |
+| `--timeout 1200` | Cloud Run allows each request up to 1,200 seconds (20 minutes), the same as the local inference service's default time limit. |
 | `--port 8080` | The port the image serves on. |
 | `CHATTERBOX_DEVICE=cuda` | Chatterbox runs the model on the GPU. The image's own default is `cpu`. |
 | `CHATTERBOX_MODEL_VARIANT=v3` | The model variant that `GET /health` and `GET /v1/metadata` report, as before. It does not select the model weights. |
@@ -193,48 +193,55 @@ token whose audience differs from its URL, for example by a trailing `/`.
 
 ## 5. Configure and start the local inference service
 
-The inference service reads these settings from its process environment once,
-when it starts. A `.env` file does not set them. After a change, restart the
-inference service.
+The inference service reads these settings once, when it starts. Set them in the
+`.env` file in the repository root, or as environment variables. An environment
+variable wins over `.env`. After a change, restart the inference service.
 
 | Setting | Value |
 | --- | --- |
-| `VOICE_CLONING_API_BASE_URL` | The service URL from step 4. When it is not set, `CHATTERBOX_API_BASE_URL` is used. |
-| `VOICE_CLONING_TIMEOUT_SECONDS` | Optional. The time limit for one voice cloning request, a positive whole number of seconds. Default `600` (10 minutes). |
-| `GOOGLE_APPLICATION_CREDENTIALS` | Optional. The path to the key file of `SERVICE_ACCOUNT@PROJECT_ID.iam.gserviceaccount.com`. When it is not set in the process environment, the inference service takes it from the repository-root `.env` file, and otherwise uses `service-account-key.json` at the repository root. |
+| `CHATTERBOX_URL` | The service URL from step 4. Voice cloning is off without it. |
+| `CHATTERBOX_TIMEOUT_SECONDS` | Optional. The time limit for one voice cloning request, a positive whole number of seconds. Default `1200` (20 minutes). |
+| `GOOGLE_APPLICATION_CREDENTIALS` | The path to the key file of `SERVICE_ACCOUNT@PROJECT_ID.iam.gserviceaccount.com`. It has no default. A relative path starts from the folder where you start the service. |
+| `VOICE_SERVICE_URL` | Optional. Where the inference service fetches the voice sample. Default `http://localhost:8002`. |
 
 ```powershell
-$env:VOICE_CLONING_API_BASE_URL = $CHATTERBOX_URL
-$env:VOICE_CLONING_TIMEOUT_SECONDS = "600"
+$env:CHATTERBOX_URL = $CHATTERBOX_URL
+$env:CHATTERBOX_TIMEOUT_SECONDS = "1200"
+$env:GOOGLE_APPLICATION_CREDENTIALS = ".\service-account-key.json"
 .\.venv\Scripts\python.exe -m voice_narration.inference
 ```
 
-For every voice cloning request, the inference service sends the voice
-sample audio with the request and attaches a Google identity token for the
-service account, with the service URL as its audience. The generated audio is
-saved by the local inference service; Chatterbox keeps neither the voice
-sample nor the generated audio after it answers.
+For every voice cloning request, the inference service fetches the voice sample
+from the voice service, which must be running. It sends the sample with the
+request and attaches a Google identity token for the service account, with the
+service URL as its audience. The generated audio is saved by the local inference
+service; Chatterbox keeps neither the voice sample nor the generated audio after
+it answers.
 
-Voice cloning is used for a job created through `POST /inference/jobs` with
-`"mode": "voice_cloning"` in its JSON body. The frontend sends no mode, so it
-always uses Google TTS narration.
+Voice cloning is used when `POST /inference/jobs/{job_id}/infer` has
+`"provider": "chatterbox"` in its JSON body, together with `script`, `voice_id`
+and a `language` of `"en"` or `"hi"`. The frontend sends this when you choose
+**Chatterbox voice cloning** as the provider.
 
-When cloning fails, the inference service answers `503` with a message that
-starts with `Voice cloning failed:` and says why, for example that access was
-denied (HTTP 401 or 403) or that the service did not respond within the time
-limit.
+When cloning fails, the inference service answers `503` with a message that says
+why, for example `Access to Chatterbox was denied (HTTP 403).` or
+`Chatterbox did not respond within 1200 seconds.`
 
 ## One request at a time
 
+The local inference service generates one clip at a time, for every provider. A
+request that arrives during another one waits there before it is sent.
+
 With `--max-instances 1` there is at most one Chatterbox instance. Chatterbox
 generates one clip at a time; a request that arrives while another is being
 generated waits inside Chatterbox and is then served. With `--concurrency 80`,
 Cloud Run passes up to 80 requests to the instance at once. If more requests
 are open at the same time, Cloud Run holds the extra ones briefly and then
-answers `429`, which the inference service reports as an error of the voice
-cloning service (HTTP 429). Waiting time counts toward the local inference
-service's time limit. A retried request produces a new clip; there is no
-duplicate detection.
+answers `429`, which the inference service reports as
+`Chatterbox returned an error (HTTP 429).` Waiting in Cloud Run or Chatterbox
+counts toward the local time limit. Waiting in the inference service does not,
+because the limit starts when the request is sent. A retried request produces a
+new clip; there is no duplicate detection.
 
 ## Cold start and the time limit
 
@@ -245,14 +252,14 @@ the request's time limit. The weights are written to the instance's in-memory
 file system and use part of its 16 GiB memory.
 
 If that first request does not finish within the time limit, the inference
-service answers that the voice cloning service did not respond in time. The
+service answers that Chatterbox did not respond within the time limit. The
 instance keeps loading the model, so a retry a little later is served by the
 loaded model while the instance is still running. Cloud Run may shut down an
 idle instance at any time and keeps it idle for at most 15 minutes; the next
 request after that starts cold again.
 
 The Cloud Run request timeout (`--timeout`, at most 3600 seconds) must be at
-least `VOICE_CLONING_TIMEOUT_SECONDS`. If you raise the local time limit, run
+least `CHATTERBOX_TIMEOUT_SECONDS`. If you raise the local time limit, run
 step 2 again with `--timeout` set to the same value.
 
 ## Runtime endpoints
````

#### `LICENSE`

```text
MIT License

Copyright (c) 2026 Avinash Srivastava

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

#### `frontend/README.md`

```markdown
# Voice Narration frontend

The React pages of Voice Narration, built with TypeScript, Vite and Tailwind CSS. To set up and start the whole app, see the [main README](../README.md).

## Commands

Run these in the `frontend` folder:

| Command | What it does |
| --- | --- |
| `npm ci` | Install the packages |
| `npm run dev` | Start the app at <http://localhost:5173> |
| `npm test -- --run` | Run the tests once |
| `npm run test:ui` | Run the tests in a browser page |
| `npm run type-check` | Check the types |
| `npm run lint` | Check the code with ESLint |
| `npm run format` | Rewrite `src` and `tests` with Prettier |
| `npm run build` | Build into `dist/` |
| `npm run preview` | Serve the build on this machine |

The tests use Vitest and MSW, so no service has to run. The main README lists the [test results](../README.md#tests).

The files in `docker/` do not build, because they need a `pnpm-lock.yaml` that is not in the repository.

## Settings

| Setting | Default | Service |
| --- | --- | --- |
| `VITE_AUTH_API_BASE_URL` | `http://localhost:9000` | Login and sign-up, which have no backend yet |
| `VITE_VOICE_API_BASE_URL` | `http://localhost:8002` | Voice service |
| `VITE_TTS_API_BASE_URL` | `http://localhost:8003` | Inference service |

To change one on your machine, copy `.env.example` to `.env.development.local`, edit it and restart `npm run dev`. For a build, use `.env.production.local`. Git ignores both files.

`.env.development` holds the values for `npm run dev`. The other names in it have no effect.

## License

[MIT](../LICENSE)
```

#### `frontend/.env.example`

```ini
# Where the frontend finds each service. These are the defaults.
# To change one, see "Settings" in README.md.

# Login and sign-up. No service in this repository answers here.
VITE_AUTH_API_BASE_URL=http://localhost:9000

# Voice service
VITE_VOICE_API_BASE_URL=http://localhost:8002

# Inference service
VITE_TTS_API_BASE_URL=http://localhost:8003
```

## Execution Steps

Git Bash, from the repository root, with `.venv` active (`source .venv/Scripts/activate`). `LOGS` is the session's temporary folder, exported as a `C:/` path. Never print the values in `.env`.

1. Confirm that `git status --short` lists only the files named in Preconditions and this plan.
2. Write the files and scripts from this plan, then apply the diff:

```bash
python - "$LOGS" <<'PY'
import re, sys
from pathlib import Path

plan = Path("docs/.ai/public-readiness-fixes/007_Implementation_Plan_PM-9.md").read_text(encoding="utf-8")
in_repository = {"LICENSE", "frontend/README.md", "frontend/.env.example"}
for name, _, body in re.findall(r"^#### `([^`]+)`\n.*?^(`{3,4})\w+\n(.*?)^\2$", plan, re.S | re.M):
    target = Path(name) if name in in_repository else Path(sys.argv[1]) / name
    target.write_bytes(body.encode("utf-8"))
    print("wrote", name)
PY
git apply --check "$LOGS/pm9.diff" && git apply "$LOGS/pm9.diff"
```

3. Run the commands under [Verification](#verification).
4. Record the evidence in `Plan.md`, Execution Status.

## Acceptance / Completion Criteria

1. The Chatterbox guide names only settings, calls and values the code has, says that `.env` is read, and uses 1,200 seconds (PC-4).
2. `LICENSE` holds the MIT text with the confirmed copyright line, and both READMEs link to it (PC-8).
3. Every command and setting in `frontend/README.md` and `frontend/.env.example` exists in the code (PC-10).
4. The root README lists no fixed problem, its commands work, and its test counts match the results (PC-11).
5. Both suites have no failures (PC-9). The voice service's tests pass, and their file is unchanged (PC-12).
6. Only the five files in scope change.

## Verification

### Commands

```bash
# Documents
python "$LOGS/doccheck.py"
git apply --check -R "$LOGS/pm9.diff" && echo "diff applied in full"

# README commands. Ports 8002, 8003 and 5173 must be free.
python -m pip install -r requirements-dev.txt > "$LOGS/pm9-pip.log" 2>&1; echo "pip $?"
python -m pip install --no-deps --only-binary=:all: --require-hashes -r requirements-evaluator.txt > "$LOGS/pm9-pip2.log" 2>&1; echo "evaluator $?"
python "$LOGS/smoke.py"
python -m pytest --ignore tests/test_persistence.py --ignore tests/test_authentication_consent.py --ignore tests/test_voice_enrollment.py > "$LOGS/pm9-backend.log" 2>&1; tail -1 "$LOGS/pm9-backend.log"
npm --prefix frontend test -- --run > "$LOGS/pm9-frontend.log" 2>&1; grep -aE "Tests |FAIL" "$LOGS/pm9-frontend.log"
npm --prefix frontend run type-check > "$LOGS/pm9-types.log" 2>&1; echo "type-check $?"
npm --prefix frontend run lint > "$LOGS/pm9-lint.log" 2>&1; grep "problems" "$LOGS/pm9-lint.log"

# Scope
git diff --stat 190a9d2 -- tests/test_voice_sample_persistence_red.py
git status --short
```

`npm ci` ran in PM-8 on the same lock file, so it is not repeated.

#### `doccheck.py`

Checks each setting, command, file, API call and relative link in the four documents against the repository.

```python
import json
import re
import subprocess
from pathlib import Path

DOCS = ["README.md", "cloudrun/chatterbox-service/README.md", "frontend/README.md", "frontend/.env.example"]
read = lambda path: Path(path).read_text(encoding="utf-8")
tracked = subprocess.run(["git", "ls-files", "voice_narration", "frontend/src"], capture_output=True, text=True).stdout.split()
code = "\n".join(read(path) for path in tracked if path.endswith((".py", ".ts", ".tsx")))
scripts = json.loads(read("frontend/package.json"))["scripts"]
PLACEHOLDERS = {"PROJECT_ID", "SERVICE_ACCOUNT"}
OLD = r"VOICE_CLONING_|CHATTERBOX_API_BASE|\"mode\"|\b600\b|psycopg2|pnpm (?:install|dev|test)|_API_URL|FEATURE_|ElevenLabs|\b372\b|no license"
slug = lambda title: re.sub(r"[^\w\- ]", "", title.strip().lower()).replace(" ", "-")
problems, counts = [], {}


def check(kind, doc, names, exists):
    names = set(names)
    counts[kind] = counts.get(kind, 0) + len(names)
    problems.extend(f"{doc}: {kind} {name}" for name in sorted(names) if not exists(name))


def link_opens(doc, link):
    path, _, anchor = link.partition("#")
    target = Path(doc).parent / path if path else Path(doc)
    if not target.exists():
        return False
    return not anchor or anchor in [slug(title) for title in re.findall(r"^#+ (.+)$", read(target), re.M)]


for doc in DOCS:
    text = read(doc)
    settings = set(re.findall(r"\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\b", text)) - PLACEHOLDERS
    check("setting", doc, settings, lambda n: f'getenv("{n}"' in code or f"import.meta.env.{n} " in code)
    npm = re.findall(r"npm (?:--prefix frontend )?(?:run )?([a-z][\w:-]*)", text)
    check("npm command", doc, npm, lambda n: n in scripts or n == "ci")
    modules = re.findall(r"-m (voice_narration[\w.]*)", text)
    check("module", doc, modules, lambda n: Path(n.replace(".", "/"), "__main__.py").is_file())
    files = re.findall(r"(?:-r|--ignore|--config) (\S+)", text) + re.findall(r"`([\w-]+\.bat)`", text)
    check("file", doc, files, lambda n: Path(n).is_file())
    calls = re.findall(r"`(GET|POST|DELETE) (/[^`]*)`", text)
    check("call", doc, calls, lambda c: f'@app.{c[0].lower()}("{c[1]}")' in code)
    links = [link for link in re.findall(r"\]\(([^)]+)\)", text) if "://" not in link]
    check("link", doc, links, lambda link: link_opens(doc, link))
    problems.extend(f"{doc}: old text {found}" for found in re.findall(OLD, text))

license_text = read("LICENSE")
if not license_text.startswith("MIT License\n\nCopyright (c) 2026 Avinash Srivastava\n"):
    problems.append("LICENSE: wrong heading or copyright line")
print("checked:", counts)
print("problems:", problems)
```

#### `smoke.py`

Starts the three parts with the README commands, makes and removes one generation with the mock provider, and stops only what it started.

```python
import json
import subprocess
import time
import urllib.request

COMMANDS = [
    ("python -m voice_narration.simple_voices", "http://localhost:8002/voices"),
    ("python -m voice_narration.inference", "http://localhost:8003/inference/backends"),
    ("npm --prefix frontend run dev", "http://localhost:5173"),
]


def answer(url, body=None):
    data = json.dumps(body).encode() if body else None
    request = urllib.request.Request(url, data, {"Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=10) as response:
        return response.status, response.read()


def wait_for(url):
    for _ in range(60):
        try:
            return answer(url)[0]
        except OSError:
            time.sleep(1)
    return "no answer"


started = []
try:
    for command, url in COMMANDS:
        quiet = {"stdout": subprocess.DEVNULL, "stderr": subprocess.DEVNULL}
        started.append(subprocess.Popen(command, shell=True, **quiet))
        print(command, "->", wait_for(url))
    job = "http://localhost:8003/inference/jobs/readme-check/infer"
    print("generation ->", answer(job, {"script": "Hello", "voice_id": "en-US-Neural2-A", "provider": "google"})[0])
    print("audio starts with", answer("http://localhost:8003/inference/jobs/readme-check/download")[1][:4])
    remove = urllib.request.Request("http://localhost:8003/inference/generations/readme-check", method="DELETE")
    print("removed ->", urllib.request.urlopen(remove, timeout=10).status)
finally:
    for process in started:
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(process.pid)], capture_output=True)
```

### Affected Tests

None. No test reads these files (searched for `README`, `LICENSE` and `env.example` in `tests`, `frontend/tests`, `frontend/src` and `tools`). Both suites run because the Plan asks for their final results.

### Expected Evidence

Expected / Predicted — Not Yet Verified.

| Check | Expected |
| --- | --- |
| `doccheck.py` | `problems: []` |
| Both `pip` commands | Exit code 0 |
| `smoke.py` | `200` five times, and audio that starts with `b'RIFF'` |
| Backend suite | 105 passed, 17 skipped |
| Frontend suite, type-check, lint | 351 passed; exit code 0; 0 errors, 34 warnings |
| `git diff --stat` of the voice service test file | No output |
| `git status --short` | The files of step 1 and the five files in scope |

- Preserved-behavior tests (expected to pass at RED): none, because this is not a RED milestone.

### Planning-Time Dry Run

Run on 2026-12-26 in a clone outside the repository, at `22add6b` plus the uncommitted changes, with a new `.env` holding the README's three lines. This is not milestone evidence.

| Command | Result |
| --- | --- |
| Step 2, taken from this document, in a second clean clone | The six blocks were written and the diff applied. The five files are the same as the ones checked here. |
| `doccheck.py` with the new documents | `problems: []` |
| `doccheck.py` with the old documents | Reports the old settings, `pnpm`, 600 seconds, the missing license and the outdated README lines |
| `LICENSE` compared with GitHub's MIT template | Same text |
| `npm --prefix frontend ci` | Installed |
| `smoke.py` | `200` five times, audio starts with `b'RIFF'`. Nothing was left listening. |
| Backend suite, in three parts at the same time | 105 passed, 17 skipped (5; 57 and 10 skipped; 43 and 7 skipped) |
| `npm --prefix frontend test -- --run` | 351 passed, in 25 seconds |
| Type-check, lint, build | Exit code 0; 0 errors and 34 warnings; built |
| `npm run test:ui`, `npm run preview` | Both start |
| A changed address in `.env.development.local`, then in `.env.local` | The first is used by the development server, the second is not |
| Both `pip install` commands with `--dry-run`, in this worktree's `.venv` | Nothing to install, no error |

Not run: `npm run format`, because it rewrites files (`prettier` is installed), and the `gcloud` commands, because nothing is deployed.

## Risks

- The new Cloud Run limit is not tried on a real deployment. The gap is accepted in the requirements (Q8, Q10).
- The test counts in the README go out of date when tests change. The Plan asks for them.
- No identity, role or ownership comparison is involved. No package or app setting is added.

## Pre-authorized Contingencies

None.

## Rollback / Recovery

`git apply -R "$LOGS/pm9.diff"`, delete `LICENSE`, and restore `frontend/README.md` and `frontend/.env.example` from `22add6b`. PM-8 did not change these files.

## Explicitly Out of Scope

- Any code, test, script or package change, and any deployment or cloud call.
- Other documents, including `docs/guides/APPLICATION_WORKFLOW.md` and `frontend/.env.development`.
- Real login tests in place of the 153 placeholders.
- Possible follow-up: `npm` reports 21 package warnings, the same as before PM-8. All but one moderate warning (`terser`) are in development tools.

## Human Review

Status: Executed on 2026-12-26 — see PM-9 evidence in `Plan.md`. Approved by Avinash Srivastava on 2026-12-26, as written, including choices IP9-1 to IP9-3.
