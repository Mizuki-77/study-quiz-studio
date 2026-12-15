# -*- coding: utf-8 -*-
"""Silent Windows desktop controller for 刷题复习工坊 (runs via pythonw.exe)."""

from __future__ import annotations

import json
import os
import subprocess
import sys
import threading
import webbrowser

APP_DIR = os.path.dirname(os.path.abspath(__file__))
if APP_DIR not in sys.path:
    sys.path.insert(0, APP_DIR)

import server


def find_app_browser() -> str | None:
    candidates = [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    ]
    for path in candidates:
        if os.path.isfile(path):
            return path
    return None


def launch_desktop_window(port: int) -> None:
    url = f"http://127.0.0.1:{port}/?desktop=1"
    browser = find_app_browser()
    profile_dir = os.path.join(server.DATA_DIR, "edge_app_profile")
    os.makedirs(profile_dir, exist_ok=True)
    if browser:
        args = [
            browser,
            f"--app={url}",
            f"--user-data-dir={profile_dir}",
            "--window-size=1280,860",
            "--no-first-run",
            "--no-default-browser-check",
            "--disable-sync",
            "--disable-features=msEdgeSidebarV2",
        ]
        creationflags = 0x08000000 if os.name == "nt" else 0  # CREATE_NO_WINDOW
        subprocess.Popen(args, creationflags=creationflags)
    else:
        webbrowser.open(url)


def check_existing_instance() -> int | None:
    if os.path.isfile(server.RUNTIME_STATE_PATH):
        try:
            with open(server.RUNTIME_STATE_PATH, encoding="utf-8") as f:
                st = json.load(f)
            p = int(st.get("port") or 0)
            if p and server._check_existing_self(p):
                return p
        except Exception:
            pass
    if server._check_existing_self(8765):
        return 8765
    return None


def main() -> None:
    server.ensure_dirs()
    existing_port = check_existing_instance()
    if existing_port is not None:
        launch_desktop_window(existing_port)
        return

    httpd, port = server.start_embedded_server(host="0.0.0.0", port=8765, auto_exit=True)

    # Safety watchdog: exit if desktop window failed to connect within 25 seconds
    def _startup_watchdog() -> None:
        if not server.EVER_HAD_DESKTOP_CLIENT and not server.SERVER_STOP_EVENT.is_set():
            server.SERVER_STOP_EVENT.set()
            httpd.shutdown()

    wd = threading.Timer(25.0, _startup_watchdog)
    wd.daemon = True
    wd.start()

    threading.Timer(0.25, lambda: launch_desktop_window(port)).start()

    try:
        httpd.serve_forever()
    finally:
        wd.cancel()
        server.SERVER_STOP_EVENT.set()
        server.clear_runtime_state()
        httpd.server_close()


if __name__ == "__main__":
    main()
