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
