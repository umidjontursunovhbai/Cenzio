import importlib.util
import json
import queue
import socket
import subprocess
import threading
from pathlib import Path
from urllib.parse import urlsplit

import httpx
import pytest

spec = importlib.util.spec_from_file_location("account_telegram_entry", Path(__file__).parents[1] / "scripts" / "configure_account_telegram.py")
helper = importlib.util.module_from_spec(spec)
spec.loader.exec_module(helper)
SECRET = "synthetic-web-login-secret"


@pytest.fixture
def form(monkeypatch):
    lines, calls = queue.Queue(), []

    def run(args, **kwargs):
        calls.append((args, kwargs))
        return subprocess.CompletedProcess(args, 0, stdout=b"", stderr=b"")

    monkeypatch.setattr(helper.subprocess, "run", run)
    monkeypatch.setattr(helper, "print", lambda text, **_: lines.put(text), raising=False)
    thread = threading.Thread(target=helper.main, daemon=True)
    thread.start()
    yield lines.get(timeout=5).removeprefix("Open: "), calls, lines
    thread.join(5)
    assert not thread.is_alive()


def submit(url, origin):
    return httpx.post(url, data={"client_id": "123456", "client_secret": SECRET}, headers={"Origin": origin}, timeout=10, trust_env=False)


def test_form_page_lets_the_browser_send_its_origin(form):
    url, calls, lines = form
    origin = "http://" + urlsplit(url).netloc
    # With no-referrer, browsers post "Origin: null" and every submission is refused.
    assert httpx.get(url, trust_env=False).headers["referrer-policy"] == "same-origin"
    for refused in ("null", "https://evil.example"):
        # No body: the refusal does not read it, and unread data would reset the connection.
        assert httpx.post(url, headers={"Origin": refused}, trust_env=False).status_code == 403
    assert len(calls) == 1
    assert submit(url, origin).status_code == 200
    assert json.loads(calls[1][1]["input"])["telegram"]["client_secret"] == SECRET
    assert SECRET not in repr(calls[1][0]) and SECRET not in lines.get(timeout=5)


def test_idle_connection_does_not_block_the_form(form):
    url, _, _ = form
    parts = urlsplit(url)
    with socket.create_connection((parts.hostname, parts.port)):
        assert httpx.get(url, timeout=10, trust_env=False).status_code == 200
    assert submit(url, "http://" + parts.netloc).status_code == 200
