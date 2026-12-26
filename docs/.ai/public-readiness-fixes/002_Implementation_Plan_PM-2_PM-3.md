# Implementation Plan

## Milestone

RED PM-2 (Startup RED) and GREEN PM-3 (Startup GREEN), in one paired plan (`docs/.ai/public-readiness-fixes/Plan.md`, Milestones: "One pair, one plan")

## Milestone Type

RED, then GREEN

## Review Summary

- **Behavior change:** both service scripts start their service from any folder; the inference script keeps a provider already set in the terminal; the default database URL uses the installed driver.
- **Requirements covered:** PR-1, PR-2, PR-3.
- **Files:** created `tests/test_startup.py` (RED); modified `start-voice-service.bat`, `start-inference-service.bat`, `voice_narration/inference/db.py` (GREEN); deleted none.
- **Tests added:** 5. They run the real scripts and wait for the services to answer, check which provider is used, and load the default database URL with every connection refused.
- **Verification:** the backend suite. Expected: RED 5 failed, 100 passed, 17 skipped; GREEN 105 passed, 17 skipped.
- **Needs attention:** choices IP2-1 to IP2-3, and the first two risks: without a `.env`, the app will now really connect to PostgreSQL on port 5432, and the inference script still replaces your Google key path.

## Authoritative References

| Document | Status |
| --- | --- |
| `docs/.ai/public-readiness-fixes/requirements.md` | Approved by Avinash Srivastava on 2026-12-25 |
| `docs/.ai/public-readiness-fixes/Plan.md` | Approved by Avinash Srivastava on 2026-12-25 |
| `docs/.ai/public-readiness-fixes/001_Implementation_Plan_PM-1.md` | Approved by Avinash Srivastava and executed on 2026-12-25 |
| `docs/.ai/chatterbox-original-app/API-Contract.md` | Approved by Avinash Srivastava on 2026-11-13. Unchanged; the tests call its `/health` and `/inference/backends` |

There is no product-level `docs/requirements.md`.

## Carried-Forward Decisions

- `pytest-asyncio==1.5.0` and `google-cloud-texttospeech==2.38.0` are installed (IP1-1 and IP1-2, `001_Implementation_Plan_PM-1.md`). This plan adds no package.

## Preconditions / Predecessor Evidence

- PM-1 is completed and committed as `5600794`. Its evidence records 100 passed and 17 skipped in the backend suite.
- PM-1's GitHub check is still outstanding. The Plan lets it be added once the pull request exists, so it does not block PM-2.
- PM-2 and PM-3 are `Pending`, with no earlier Implementation Plan.
- The working tree was clean at `3464c15`. Ports 8002 and 8003 were free. Port 5432 is in use by the user's own PostgreSQL.
- `.env` holds the README's three lines: SQLite, `./voice_storage/audio` and the mock provider.

## Current Repository State

- `start-voice-service.bat:18` and `start-inference-service.bat:22` run `cd voice_narration`. Python then cannot find the `voice_narration` package.
- `start-inference-service.bat:11` always sets the provider to `google`. `start-all.bat:18` sets it only when none is defined, and `start-all.bat:14` uses `cd /d "%~dp0"`.
- `voice_narration/inference/db.py:28` returns a default URL without `+psycopg`, so SQLAlchemy looks for `psycopg2`, which is not installed.
- **Importing the database module also tries to connect.** The package import runs `app = create_app()` (`voice_narration/inference/application.py:668`), which calls `create_all_tables()` and ignores any error (`:128`). Once the default URL works, a plain import test would reach the real PostgreSQL on port 5432, so the test refuses every connection.
- `db.py:14` loads `.env`, so removing `DATABASE_URL` from the environment is not enough to test the default.
- `voice_narration/inference/__main__.py:37` prints the provider in use. With `google` and no key file, it falls back to the mock provider and still starts (`:49-52`).
- `voice_narration/inference/providers/google_tts.py:79` only creates a client at startup. Speech is requested only in `generate()` (`:84`).

## Files in Scope

### Files to Create

- RED: `tests/test_startup.py`

### Files to Modify

- GREEN: `start-voice-service.bat`
- GREEN: `start-inference-service.bat`
- GREEN: `voice_narration/inference/db.py`

### Files to Delete

None.

## Proposed Changes

### RED (PM-2)

`tests/test_startup.py`, new:

| Test | What it checks | Requirement |
| --- | --- | --- |
| `test_voice_service_script_starts_its_service_from_another_folder` | The script, run from a temporary folder, starts the voice service, and `/health` answers | PR-1 |
| `test_inference_service_script_starts_its_service_from_another_folder` (2 cases: provider set to `mock`, and not set) | The script starts the inference service, `/inference/backends` answers, and the service reports `mock` or `google` | PR-1, PR-2 |
| `test_inference_script_uses_google_only_when_no_provider_is_set` | A stand-in for Python receives `mock` when `mock` is set, and `google` when nothing is set | PR-2 |
| `test_default_database_url_loads_with_the_installed_driver` | With no `DATABASE_URL`, the module loads, uses `psycopg` and aims at `localhost:5432`, with every connection refused | PR-3 |

The stand-in test is needed for RED. The scripts cannot start a service yet, so only this test can fail because of the provider rule itself.

The tests use a temporary SQLite database and audio folder. They check that a port is free before using it, and stop only the script they started and its child processes.

### GREEN (PM-3)

1. `start-voice-service.bat`: replace `cd voice_narration` with `cd /d "%~dp0"`, and update its comment.
2. `start-inference-service.bat`: the same change, and set `INFERENCE_PROVIDER` to `google` only when it is not defined.
3. `voice_narration/inference/db.py`: the default URL starts with `postgresql+psycopg://`.

**Choices for you to accept or change:**

| ID | Choice | Reason | Alternative |
| --- | --- | --- | --- |
| IP2-1 | The 4 script tests are skipped on systems other than Windows. | Batch files cannot run there. On this machine none of them is skipped. | Let them fail on Linux and macOS |
| IP2-2 | The tests use the real ports 8002 and 8003, and fail with a clear message if one is in use. | The voice script always sets 8002, and these are the addresses a visitor uses. | A free port for the inference service only |
| IP2-3 | The "no provider set" case really starts the service with `google`. | It is what a visitor gets by default. It sends no speech request, so there is no paid call. | Check it only with the stand-in |

## Proposed Code / Tests

### RED (PM-2)

#### `tests/test_startup.py` (complete file)

```python
"""Startup: the service start scripts and the default database URL (PR-1, PR-2, PR-3)."""

from contextlib import contextmanager
import os
from pathlib import Path
import socket
import subprocess
import sys
import time

import httpx
import pytest

REPOSITORY_ROOT = Path(__file__).resolve().parents[1]
VOICE_PORT = 8002
INFERENCE_PORT = 8003
START_SECONDS = 90
STOP_SECONDS = 15

windows_only = pytest.mark.skipif(sys.platform != "win32", reason="the start scripts are Windows batch files")

# Loads the module as if neither the terminal nor a .env file set DATABASE_URL.
# Importing the package also tries to create the tables, so every connection is
# refused here: a PostgreSQL server that happens to run on this machine is never reached.
LOAD_DEFAULT_DATABASE = """
import dotenv
import psycopg

dotenv.load_dotenv = lambda *args, **kwargs: False
refused = []

def refuse_connection(*args, **kwargs):
    refused.append((kwargs.get("host"), kwargs.get("port")))
    raise psycopg.OperationalError("refused by the test")

psycopg.connect = refuse_connection

from voice_narration.inference import db

assert db.ping_database() is False
print(db.engine.driver, *refused[-1])
"""


def is_listening(port):
    try:
        with socket.create_connection(("127.0.0.1", port), timeout=1):
            return True
    except OSError:
        return False


def terminal_environment(folder, **settings):
    """This terminal's environment with the virtual environment's Python first on PATH,
    storage under ``folder``, and no provider unless ``settings`` names one."""
    environment = dict(os.environ)
    environment.pop("INFERENCE_PROVIDER", None)
    environment.pop("PYTHONPATH", None)
    environment.update(
        PATH=os.pathsep.join([str(Path(sys.executable).parent), environment["PATH"]]),
        DATABASE_URL=f"sqlite:///{(folder / 'generations.db').as_posix()}",
        AUDIO_STORAGE_PATH=str(folder / "audio"),
        INFERENCE_PORT=str(INFERENCE_PORT),
    )
    environment.update(settings)
    return environment


def wait_for_answer(url, process, log_path):
    deadline = time.monotonic() + START_SECONDS
    while True:
        output = log_path.read_text(encoding="utf-8", errors="replace")
        assert process.poll() is None, f"the script ended without starting its service:\n{output}"
        assert time.monotonic() < deadline, f"no answer within {START_SECONDS} s:\n{output}"
        try:
            response = httpx.get(url, timeout=5, trust_env=False)
            if response.status_code == 200:
                return response.json()
        except httpx.TransportError:
            pass
        time.sleep(0.2)


def stop_script(process, port):
    """Stop the script and the service it started, and nothing else."""
    if process.poll() is None:
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(process.pid)], capture_output=True, check=False)
    process.wait(timeout=STOP_SECONDS)
    deadline = time.monotonic() + STOP_SECONDS
    while is_listening(port):
        assert time.monotonic() < deadline, f"port {port} is still in use after the script was stopped"
        time.sleep(0.2)


@contextmanager
def service_from_script(script, url, folder, environment):
    """Run ``script`` from ``folder``; yields the service's answer at ``url`` and the log path."""
    port = httpx.URL(url).port
    assert not is_listening(port), f"port {port} is in use; stop that program before running this test"
    log_path = folder / "script.log"
    with open(log_path, "wb") as log:
        process = subprocess.Popen(
            [str(REPOSITORY_ROOT / script)],
            cwd=folder,
            env=environment,
            stdin=subprocess.DEVNULL,
            stdout=log,
            stderr=subprocess.STDOUT,
        )
    try:
        yield wait_for_answer(url, process, log_path), log_path
    finally:
        stop_script(process, port)


@windows_only
def test_voice_service_script_starts_its_service_from_another_folder(tmp_path):
    url = f"http://127.0.0.1:{VOICE_PORT}/health"
    environment = terminal_environment(tmp_path)

    with service_from_script("start-voice-service.bat", url, tmp_path, environment) as (answer, _):
        assert answer == {"status": "ok", "service": "voice-management"}


@windows_only
@pytest.mark.parametrize(
    "settings, provider",
    [({"INFERENCE_PROVIDER": "mock"}, "mock"), ({}, "google")],
    ids=["provider-set", "provider-not-set"],
)
def test_inference_service_script_starts_its_service_from_another_folder(tmp_path, settings, provider):
    # Listing the providers sends no speech request, so Google is never called.
    url = f"http://127.0.0.1:{INFERENCE_PORT}/inference/backends"
    environment = terminal_environment(tmp_path, **settings)

    with service_from_script("start-inference-service.bat", url, tmp_path, environment) as (answer, log_path):
        assert "google" in [backend["name"] for backend in answer["backends"]]
        assert f"[Inference] Using provider: {provider}" in log_path.read_text(encoding="utf-8", errors="replace")
        assert (tmp_path / "generations.db").is_file(), "the service did not use the test's own database"


@windows_only
def test_inference_script_uses_google_only_when_no_provider_is_set(tmp_path):
    # A stand-in for Python reports the provider it is given, so this does not depend on the service starting.
    (tmp_path / "python.bat").write_text("@echo provider given: [%INFERENCE_PROVIDER%]\n")

    def provider_given(**settings):
        environment = terminal_environment(tmp_path, **settings)
        environment["PATH"] = os.pathsep.join([str(tmp_path), environment["PATH"]])
        result = subprocess.run(
            [str(REPOSITORY_ROOT / "start-inference-service.bat")],
            cwd=tmp_path,
            env=environment,
            stdin=subprocess.DEVNULL,
            capture_output=True,
            text=True,
            timeout=START_SECONDS,
        )
        return result.stdout.partition("provider given: [")[2].partition("]")[0]

    assert provider_given(INFERENCE_PROVIDER="mock") == "mock"
    assert provider_given() == "google"


def test_default_database_url_loads_with_the_installed_driver():
    environment = dict(os.environ)
    environment.pop("DATABASE_URL", None)

    result = subprocess.run(
        [sys.executable, "-c", LOAD_DEFAULT_DATABASE],
        cwd=REPOSITORY_ROOT,
        env=environment,
        capture_output=True,
        text=True,
        timeout=START_SECONDS,
    )

    assert result.returncode == 0, result.stderr
    assert result.stdout.split() == ["psycopg", "localhost", "5432"]
```

### GREEN (PM-3)

Complete diff for the three files. Apply it with `git apply` from the repository root.

```diff
diff --git a/start-inference-service.bat b/start-inference-service.bat
index c17d94f..1c778c0 100644
--- a/start-inference-service.bat
+++ b/start-inference-service.bat
@@ -8,7 +8,7 @@ echo ============================================
 echo.
 
 REM Set environment variables
-set INFERENCE_PROVIDER=google
+if not defined INFERENCE_PROVIDER set "INFERENCE_PROVIDER=google"
 set GOOGLE_APPLICATION_CREDENTIALS=.\service-account-key.json
 set VOICE_SERVICE_PORT=8002
 
@@ -18,8 +18,8 @@ echo  GOOGLE_APPLICATION_CREDENTIALS=%GOOGLE_APPLICATION_CREDENTIALS%
 echo  VOICE_SERVICE_PORT=%VOICE_SERVICE_PORT%
 echo.
 
-REM Change to voice_narration directory
-cd voice_narration
+REM Run from the repository root, where Python finds the voice_narration package
+cd /d "%~dp0"
 
 echo ============================================
 echo Starting Inference Service (TTS) on port 8003
diff --git a/start-voice-service.bat b/start-voice-service.bat
index fd85685..27bde88 100644
--- a/start-voice-service.bat
+++ b/start-voice-service.bat
@@ -14,8 +14,8 @@ echo Environment Variables:
 echo  VOICE_SERVICE_PORT=%VOICE_SERVICE_PORT%
 echo.
 
-REM Change to voice_narration directory
-cd voice_narration
+REM Run from the repository root, where Python finds the voice_narration package
+cd /d "%~dp0"
 
 echo ============================================
 echo Starting Voice Service on port 8002
diff --git a/voice_narration/inference/db.py b/voice_narration/inference/db.py
index b8cc238..a95cf8c 100644
--- a/voice_narration/inference/db.py
+++ b/voice_narration/inference/db.py
@@ -25,7 +25,7 @@ def get_database_url() -> str:
         return normalized
 
     # Default local development value for the local PostgreSQL instance.
-    return "postgresql://voice_narration:voice123@localhost:5432/voice_narration"
+    return "postgresql+psycopg://voice_narration:voice123@localhost:5432/voice_narration"
 
 
 engine = create_engine(get_database_url(), pool_pre_ping=True, future=True)
```

## Execution Steps

### RED (PM-2)

1. Confirm that `git status --short` lists only `docs/.ai/public-readiness-fixes/`.
2. Run the safety checks below. Stop if one does not give the expected result.
3. Create `tests/test_startup.py`.
4. Run the RED commands, and record the result in `Plan.md` Execution Status.

### GREEN (PM-3)

1. Confirm that PM-2's RED evidence is recorded, and run the safety checks again.
2. Apply the diff.
3. Run the GREEN commands, and record the result in `Plan.md` Execution Status.

## Acceptance / Completion Criteria

### RED (PM-2)

1. All 5 new tests fail for these reasons, not because of setup:
   - the 3 service tests: the script ends with `No module named 'voice_narration'`;
   - the stand-in test: `google` is received where `mock` was set;
   - the database test: `No module named 'psycopg2'`.
2. Every other backend test gives the same result as in PM-1: 100 passed, 17 skipped.
3. Only `tests/test_startup.py` changed, apart from `docs/.ai/public-readiness-fixes/`.

### GREEN (PM-3)

1. All 5 new tests pass, and pass again in a second run without cleaning up.
2. The backend suite has 0 failures, and the skipped count stays 17.
3. Nothing listens on ports 8002 and 8003 afterwards.
4. Only the three GREEN files changed, apart from `docs/.ai/public-readiness-fixes/` and the RED test file.

## Verification

### Commands

PowerShell, from the repository root, with `.venv` active. Logs go to the temporary folder; only summaries are recorded.

Safety checks, before RED and before GREEN:

```powershell
Select-String "^DATABASE_URL=sqlite" .env
Test-Path env:DATABASE_URL
Get-NetTCPConnection -State Listen -LocalPort 8002,8003 -ErrorAction SilentlyContinue
```

Expected: one matching line, `False`, and no output. The first two keep the existing tests away from the real PostgreSQL.

RED:

```powershell
python -m pytest --ignore tests/test_persistence.py --ignore tests/test_authentication_consent.py --ignore tests/test_voice_enrollment.py *> $env:TEMP\pm2-backend.log
git status --short
```

GREEN:

```powershell
python -m pytest --ignore tests/test_persistence.py --ignore tests/test_authentication_consent.py --ignore tests/test_voice_enrollment.py *> $env:TEMP\pm3-backend.log
python -m pytest tests/test_startup.py *> $env:TEMP\pm3-startup-second.log
Get-NetTCPConnection -State Listen -LocalPort 8002,8003 -ErrorAction SilentlyContinue
git status --short
```

RED runs the whole backend suite because the Plan's PM-2 success criteria include the other backend tests.

### Affected Tests

- `tests/test_startup.py`: new.
- The 8 files that import `voice_narration.inference`, and so `db.py`, found by searching `tests`: `test_generation_delete_search_red.py`, `test_generation_history_download.py`, `test_generation_persistence_red.py`, `test_inference.py`, `test_inference_provider_choice_red.py`, `test_linguistic_chunking_and_controls.py`, `test_provider_registry.py`, `test_real_model_inference.py`.
- No existing test covers the scripts.

### Expected Evidence

Expected / Predicted — Not Yet Verified.

| Step | Expected |
| --- | --- |
| RED, backend suite | 5 failed, 100 passed, 17 skipped |
| GREEN, backend suite | 105 passed, 17 skipped, 0 failed |
| GREEN, second run of the new tests | 5 passed |
| Ports 8002 and 8003 after GREEN | Nothing listening |

- Preserved-behavior tests (expected to pass at RED): none

### Planning-Time Dry Run

Run on 2026-12-25 in a clone outside the repository, on this machine, with the existing `.venv` and a copy of `.env`. This is not milestone evidence.

| Command | Result |
| --- | --- |
| A script that refuses connections the same way, with a URL on the closed port 1 | Every attempt was refused by the script, including the one made during import. Port 5432 was not used. |
| `python -m pytest tests/test_startup.py -q`, RED part only | 5 failed, for the reasons in the RED criteria |
| `python -m pytest tests/test_startup.py -v --durations=5`, with the GREEN diff | 5 passed in 21 s. The slowest took 8 s. |
| `python -m pytest tests/test_startup.py -q`, second run | 5 passed |
| `python -m pytest <the 8 affected files> -q`, with the GREEN diff | 82 passed, 10 skipped |
| Ports 8002 and 8003 afterwards | Nothing listening |
| The test file and diff taken from this document, on a clean clone | Applied; all four files match the tested ones |

Deferred to execution on this machine: the whole backend suite, which runs once in each step.

## Risks

| Risk | Handling |
| --- | --- |
| **With no `.env` and no `DATABASE_URL`, starting the inference service or importing it in a test now really connects to PostgreSQL on `localhost:5432`.** If the default login exists there, it creates its tables. Until now this case failed on import. | This follows from PR-3. The new tests refuse or replace that connection, and the safety checks protect the existing tests. PM-9 updates the README's text about the default. |
| **`start-inference-service.bat` still replaces a `GOOGLE_APPLICATION_CREDENTIALS` set in the terminal** with `.\service-account-key.json`. `start-all.bat` keeps it. | PR-2 covers only the provider, so this is unchanged. With the `cd` fix, the path now points at the repository root, as in `start-all.bat`. |
| Starting the voice service removes expired voices and leftover samples from `voice_storage/`, as every normal start does. | Git ignores that folder. The test uploads nothing. |
| If a service account key is in the repository root, the "no provider set" case creates a Google client with it. | The test sends no speech request. No key was in this working tree. |

No identity, role or ownership comparison is involved.

## Pre-authorized Contingencies

None.

## Rollback / Recovery

GREEN: reverse the diff with `git apply -R`. RED: delete `tests/test_startup.py`.

## Explicitly Out of Scope

- `start-all.bat`, `start-frontend.bat`, ports and service behaviour.
- The Google key path in `start-inference-service.bat`.
- The connection made when the inference package is imported.
- A real PostgreSQL connection, and any call to Google.
- The README, which PM-9 updates.

## Human Review

Status: Executed (RED and GREEN) — see the PM-2 and PM-3 evidence in Plan.md. Approved by Avinash Srivastava on 2026-12-25, including choices IP2-1 to IP2-3
