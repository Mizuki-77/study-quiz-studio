# -*- coding: utf-8 -*-
"""Zero-dependency local HTTP server for 刷题复习工坊 (Study Quiz Studio)."""

from __future__ import annotations

import argparse
import base64
import concurrent.futures
import datetime as _dt
import io
import json
import mimetypes
import os
import re
import secrets
import socket
import subprocess
import sys
import threading
import time
import urllib.parse
import urllib.request
import webbrowser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any

try:
    from PIL import Image, ImageOps

    HAS_PIL = True
except ImportError:
    HAS_PIL = False

APP_DIR = os.path.dirname(os.path.abspath(__file__))
if APP_DIR not in sys.path:
    sys.path.insert(0, APP_DIR)

from ai_grader import (
    DEFAULT_CONFIG,
    PROVIDER_PRESETS,
    build_local_knowledge_guide,
    chat_with_ai,
    compute_attempt_stats,
    compute_correction_summary,
    export_review_markdown,
    generate_knowledge_guide,
    generate_overall_summary,
    grade_objective_question,
    grade_subjective_correction,
    grade_subjective_question,
    mask_api_key,
    test_ai_connection,
)
from markdown_importer import (
    _normalize_knowledge_guide,
    compute_quiz_stats,
    export_guide_markdown,
    infer_exam_type,
    parse_import_payload,
    parse_knowledge_guide_payload,
)
from qr_svg import make_qr_svg

STATIC_DIR = os.path.join(APP_DIR, "static")
DATA_DIR = os.path.join(APP_DIR, "data")
QUIZZES_DIR = os.path.join(DATA_DIR, "quizzes")
GUIDES_DIR = os.path.join(DATA_DIR, "guides")
SUBMISSIONS_DIR = os.path.join(DATA_DIR, "submissions")
UPLOADS_DIR = os.path.join(DATA_DIR, "uploads")
AUDIO_DIR = os.path.join(DATA_DIR, "audio")
CONFIG_PATH = os.path.join(DATA_DIR, "config.json")
RUNTIME_STATE_PATH = os.path.join(DATA_DIR, "runtime_state.json")

MAX_UPLOAD_BYTES = 15 * 1024 * 1024
UPLOAD_TOKEN = secrets.token_urlsafe(12)

_LOCK = threading.Lock()
JOBS: dict[str, dict[str, Any]] = {}
SESSION_PHOTOS: dict[tuple[str, str], list[str]] = {}
SESSION_CONTEXT: dict[tuple[str, str], dict[str, str]] = {}
SERVER_PORT = 8765
SERVER_INSTANCE: ThreadingHTTPServer | None = None
SERVER_STOP_EVENT = threading.Event()
AUTO_EXIT_ON_DISCONNECT = False
DESKTOP_CLIENTS = 0
EVER_HAD_DESKTOP_CLIENT = False
_EXIT_TIMER: threading.Timer | None = None


def _cancel_exit_timer() -> None:
    global _EXIT_TIMER
    if _EXIT_TIMER is not None:
        _EXIT_TIMER.cancel()
        _EXIT_TIMER = None


def _trigger_shutdown_if_idle() -> None:
    with _LOCK:
        should_stop = AUTO_EXIT_ON_DISCONNECT and DESKTOP_CLIENTS <= 0
    if should_stop and SERVER_INSTANCE is not None:
        SERVER_STOP_EVENT.set()
        threading.Thread(target=SERVER_INSTANCE.shutdown, daemon=True).start()


def _schedule_auto_exit(delay_sec: float = 3.0) -> None:
    global _EXIT_TIMER
    with _LOCK:
        if not AUTO_EXIT_ON_DISCONNECT:
            return
        _cancel_exit_timer()
        _EXIT_TIMER = threading.Timer(delay_sec, _trigger_shutdown_if_idle)
        _EXIT_TIMER.daemon = True
        _EXIT_TIMER.start()


def ensure_dirs() -> None:
    for d in (STATIC_DIR, DATA_DIR, QUIZZES_DIR, GUIDES_DIR, SUBMISSIONS_DIR, UPLOADS_DIR, AUDIO_DIR):
        os.makedirs(d, exist_ok=True)


def load_config() -> dict[str, Any]:
    cfg = dict(DEFAULT_CONFIG)
    if os.path.isfile(CONFIG_PATH):
        try:
            with open(CONFIG_PATH, encoding="utf-8") as f:
                saved = json.load(f)
            if isinstance(saved, dict):
                cfg.update(saved)
        except Exception:
            pass
    return cfg


def save_config(incoming: dict[str, Any]) -> dict[str, Any]:
    cfg = load_config()
    for field in ("provider", "protocol", "base_url", "model", "proxy_mode", "proxy_url"):
        if field in incoming and incoming[field] is not None:
            cfg[field] = str(incoming[field]).strip()
    if "api_key" in incoming:
        new_key = str(incoming["api_key"] or "").strip()
        if new_key and new_key != "__KEEP__":
            cfg["api_key"] = new_key
        elif incoming.get("clear_api_key"):
            cfg["api_key"] = ""
    with open(CONFIG_PATH, "w", encoding="utf-8") as f:
        json.dump(cfg, f, ensure_ascii=False, indent=2)
    return cfg


def public_config(cfg: dict[str, Any]) -> dict[str, Any]:
    key = (cfg.get("api_key") or "").strip()
    return {
        "provider": cfg.get("provider", "dashscope"),
        "protocol": cfg.get("protocol", "openai_compatible"),
        "base_url": cfg.get("base_url", ""),
        "model": cfg.get("model", ""),
        "proxy_mode": cfg.get("proxy_mode", "direct"),
        "proxy_url": cfg.get("proxy_url", "http://127.0.0.1:7890"),
        "has_api_key": bool(key),
        "api_key_masked": mask_api_key(key),
        "presets": list(PROVIDER_PRESETS.values()),
    }


def _safe_id(val: str, fallback: str = "x") -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9_\-]", "", str(val or ""))
    return cleaned[:48] or fallback


def _is_ignored_ip(ip: str) -> bool:
    return (
        ip.startswith("127.")
        or ip.startswith("169.254.")
        or ip.startswith("198.18.")
        or ip.startswith("198.19.")
        or ip == "0.0.0.0"
    )


def get_lan_ips() -> list[dict[str, Any]]:
    candidates: list[dict[str, Any]] = []
    seen: set[str] = set()

    def add_cand(ip: str, label: str, priority: int) -> None:
        if not re.fullmatch(r"\d{1,3}(?:\.\d{1,3}){3}", ip):
            return
        if _is_ignored_ip(ip) or ip in seen:
            return
        seen.add(ip)
        candidates.append({"ip": ip, "label": label, "priority": priority})

    # 1. Windows ipconfig parsing to distinguish WLAN/Ethernet vs WSL/Hyper-V/VMware
    if os.name == "nt":
        try:
            raw = subprocess.check_output(
                ["ipconfig"], stderr=subprocess.DEVNULL, timeout=3
            )
            text = raw.decode("mbcs", errors="replace")
            cur_adapter = "本机网卡"
            for line in text.splitlines():
                if line and not line[0].isspace() and ":" in line:
                    cur_adapter = line.split(":", 1)[0].strip()
                m = re.search(r"IPv4[^:]*:\s*(\d{1,3}(?:\.\d{1,3}){3})", line)
                if m:
                    ip = m.group(1)
                    low = cur_adapter.lower()
                    is_virtual = any(
                        kw in low
                        for kw in ("wsl", "hyper-v", "vethernet", "vmware", "virtualbox", "docker", "loopback", "meta", "clash", "tun", "tailscale")
                    )
                    is_wifi = any(kw in low for kw in ("wlan", "wi-fi", "wireless", "无线"))
                    is_eth = any(kw in low for kw in ("ethernet", "以太网"))
                    if is_virtual:
                        prio = 50
                    elif is_wifi and ip.startswith(("192.168.", "10.", "172.")):
                        prio = 1
                    elif is_eth and ip.startswith(("192.168.", "10.", "172.")):
                        prio = 5
                    elif ip.startswith("192.168."):
                        prio = 10
                    elif ip.startswith("10."):
                        prio = 15
                    else:
                        prio = 30
                    add_cand(ip, f"{cur_adapter} ({ip})", prio)
        except Exception:
            pass

    # 2. UDP route probe fallback
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("223.5.5.5", 80))
        ip = s.getsockname()[0]
        s.close()
        add_cand(ip, f"默认路由 ({ip})", 12)
    except Exception:
        pass

    # 3. Hostname addrinfo fallback
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            add_cand(info[4][0], f"本机 ({info[4][0]})", 40)
    except Exception:
        pass

    candidates.sort(key=lambda x: x["priority"])
    return [{"ip": c["ip"], "label": c["label"]} for c in candidates]


# ------------------------- Quiz & Attempt Storage -------------------------

def list_guides() -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    if not os.path.isdir(GUIDES_DIR):
        return out
    for fn in sorted(os.listdir(GUIDES_DIR)):
        if not fn.endswith(".json"):
            continue
        p = os.path.join(GUIDES_DIR, fn)
        try:
            with open(p, encoding="utf-8") as f:
                g = json.load(f)
            secs = g.get("sections") or []
            char_cnt = len(str(g.get("markdown") or "")) or sum(
                len(str(s.get("markdown") or "")) for s in secs
            )
            out.append({
                "id": g.get("id") or os.path.splitext(fn)[0],
                "title": g.get("title", fn),
                "subject": g.get("subject", "通用"),
                "exam_type": g.get("exam_type") or infer_exam_type(g.get("title", ""), g.get("summary", ""), fn),
                "summary": g.get("summary", ""),
                "estimated_minutes": g.get("estimated_minutes", 5),
                "section_count": len(secs),
                "char_count": char_cnt,
                "source": g.get("source", "imported_md"),
                "linked_quiz_ids": list(g.get("linked_quiz_ids") or []),
                "created_at": g.get("created_at", ""),
            })
        except Exception:
            continue
    return out


def load_guide(guide_id: str) -> dict[str, Any] | None:
    safe = _safe_id(guide_id, "")
    if not safe:
        return None
    direct = os.path.join(GUIDES_DIR, f"{safe}.json")
    if os.path.isfile(direct):
        with open(direct, encoding="utf-8") as f:
            return json.load(f)
    if os.path.isdir(GUIDES_DIR):
        for fn in os.listdir(GUIDES_DIR):
            if fn.endswith(".json"):
                p = os.path.join(GUIDES_DIR, fn)
                try:
                    with open(p, encoding="utf-8") as f:
                        g = json.load(f)
                    if g.get("id") == guide_id:
                        return g
                except Exception:
                    continue
    return None


def save_guide(guide: dict[str, Any]) -> str:
    os.makedirs(GUIDES_DIR, exist_ok=True)
    gid = _safe_id(guide.get("id", "guide"), "guide")
    guide["id"] = gid
    path = os.path.join(GUIDES_DIR, f"{gid}.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(guide, f, ensure_ascii=False, indent=2)
    return gid


def delete_guide(guide_id: str) -> bool:
    safe = _safe_id(guide_id, "")
    if not safe:
        return False
    direct = os.path.join(GUIDES_DIR, f"{safe}.json")
    if os.path.isfile(direct):
        os.remove(direct)
        return True
    return False


def _resolve_guide_for_quiz(quiz: dict[str, Any], weak_tags: list[str]) -> tuple[dict[str, Any], str, bool]:
    qid = str(quiz.get("id") or "")
    subj = str(quiz.get("subject") or "通用")
    all_guides = list_guides()

    # Priority 1: explicitly linked guide in data/guides/
    for gb in all_guides:
        if qid and qid in (gb.get("linked_quiz_ids") or []):
            full = load_guide(gb["id"])
            if full:
                return full, gb["id"], True

    # Priority 2: quiz's own embedded knowledge_guide (if non-empty)
    saved_kg = _normalize_knowledge_guide(quiz.get("knowledge_guide"))
    if saved_kg:
        return saved_kg, "", True

    # Priority 3: same-subject guide in data/guides/
    if subj and subj != "通用":
        for gb in all_guides:
            if gb.get("subject") == subj:
                full = load_guide(gb["id"])
                if full:
                    return full, gb["id"], True

    # Priority 4: zero-dependency local auto-synthesizer
    return build_local_knowledge_guide(quiz, weak_tags=weak_tags), "", False


def list_quizzes() -> list[dict[str, Any]]:
    attempts = list_attempts()
    latest_by_quiz: dict[str, dict[str, Any]] = {}
    for att in attempts:
        qid = att.get("quiz_id")
        if qid and qid not in latest_by_quiz:
            latest_by_quiz[qid] = att
    guides_brief = list_guides()

    out: list[dict[str, Any]] = []
    if not os.path.isdir(QUIZZES_DIR):
        return out
    for fn in sorted(os.listdir(QUIZZES_DIR)):
        if not fn.endswith(".json"):
            continue
        path = os.path.join(QUIZZES_DIR, fn)
        try:
            with open(path, encoding="utf-8") as f:
                quiz = json.load(f)
            stats = compute_quiz_stats(quiz)
            qid = quiz.get("id") or os.path.splitext(fn)[0]
            subj = quiz.get("subject", "通用")
            last = latest_by_quiz.get(qid)
            linked = next((g for g in guides_brief if qid in (g.get("linked_quiz_ids") or [])), None)
            if not linked and subj != "通用":
                linked = next((g for g in guides_brief if g.get("subject") == subj), None)
            has_kg = bool(
                linked
                or (isinstance(quiz.get("knowledge_guide"), dict) and quiz["knowledge_guide"].get("sections"))
            )
            out.append(
                {
                    "id": qid,
                    "title": quiz.get("title", fn),
                    "subject": subj,
                    "exam_type": quiz.get("exam_type") or infer_exam_type(quiz.get("title", ""), quiz.get("description", ""), fn),
                    "description": quiz.get("description", ""),
                    "duration_minutes": quiz.get("duration_minutes", 0),
                    "created_at": quiz.get("created_at", ""),
                    "has_knowledge_guide": has_kg,
                    "linked_guide_id": linked["id"] if linked else "",
                    "linked_guide_title": linked["title"] if linked else "",
                    "stats": stats,
                    "last_attempt": (
                        {
                            "attempt_id": last["attempt_id"],
                            "created_at": last["created_at"],
                            "total_earned": last["stats"]["total_earned"],
                            "total_max": last["stats"]["total_max"],
                            "accuracy_pct": last["stats"]["accuracy_pct"],
                        }
                        if last
                        else None
                    ),
                }
            )
        except Exception:
            continue
    return out


def load_quiz(quiz_id: str) -> dict[str, Any] | None:
    safe = _safe_id(quiz_id, "")
    if not safe:
        return None
    direct = os.path.join(QUIZZES_DIR, f"{safe}.json")
    if os.path.isfile(direct):
        with open(direct, encoding="utf-8") as f:
            return json.load(f)
    for fn in os.listdir(QUIZZES_DIR):
        if fn.endswith(".json"):
            p = os.path.join(QUIZZES_DIR, fn)
            try:
                with open(p, encoding="utf-8") as f:
                    q = json.load(f)
                if q.get("id") == quiz_id:
                    return q
            except Exception:
                continue
    return None


def save_quiz(quiz: dict[str, Any]) -> str:
    qid = _safe_id(quiz.get("id", "quiz"), "quiz")
    quiz["id"] = qid
    path = os.path.join(QUIZZES_DIR, f"{qid}.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(quiz, f, ensure_ascii=False, indent=2)
    return qid


def delete_quiz(quiz_id: str) -> bool:
    safe = _safe_id(quiz_id, "")
    if not safe:
        return False
    direct = os.path.join(QUIZZES_DIR, f"{safe}.json")
    if os.path.isfile(direct):
        os.remove(direct)
        return True
    return False


def list_attempts() -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    if not os.path.isdir(SUBMISSIONS_DIR):
        return out
    for fn in sorted(os.listdir(SUBMISSIONS_DIR), reverse=True):
        if not fn.endswith(".json"):
            continue
        p = os.path.join(SUBMISSIONS_DIR, fn)
        try:
            with open(p, encoding="utf-8") as f:
                att = json.load(f)
            out.append(att)
        except Exception:
            continue
    return out


def load_attempt(attempt_id: str) -> dict[str, Any] | None:
    safe = _safe_id(attempt_id, "")
    if not safe:
        return None
    p = os.path.join(SUBMISSIONS_DIR, f"{safe}.json")
    if os.path.isfile(p):
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    return None


def save_attempt(attempt: dict[str, Any]) -> None:
    safe = _safe_id(attempt["attempt_id"])
    p = os.path.join(SUBMISSIONS_DIR, f"{safe}.json")
    with open(p, "w", encoding="utf-8") as f:
        json.dump(attempt, f, ensure_ascii=False, indent=2)


def _get_quiz_weak_tags(quiz_id: str) -> list[str]:
    for att in list_attempts():
        if att.get("quiz_id") == quiz_id:
            wlist = (att.get("stats") or {}).get("weak_tags") or []
            return [str(w.get("tag") or "").strip() for w in wlist[:8] if str(w.get("tag") or "").strip()]
    return []


# ------------------------- Image Processing -------------------------

def process_and_save_photo(raw_bytes: bytes, session_id: str, qid: str) -> str:
    if len(raw_bytes) > MAX_UPLOAD_BYTES:
        raise ValueError("单张图片不能超过 15 MB")
    if not raw_bytes:
        raise ValueError("图片数据为空")

    sid = _safe_id(session_id, "sess")
    qsafe = _safe_id(qid, "Q")
    ts = int(time.time() * 1000)
    rand = secrets.token_hex(3)
    filename = f"{sid}_{qsafe}_{ts}_{rand}.jpg"
    out_path = os.path.join(UPLOADS_DIR, filename)

    if HAS_PIL:
        try:
            img = Image.open(io.BytesIO(raw_bytes))
            img = ImageOps.exif_transpose(img)
            if img.mode not in ("RGB", "L"):
                img = img.convert("RGB")
            elif img.mode == "L":
                img = img.convert("RGB")
            img.thumbnail((1800, 1800), Image.Resampling.LANCZOS)
            img.save(out_path, format="JPEG", quality=88, optimize=True)
        except Exception as exc:
            raise ValueError(f"无法解析图片文件：{exc}") from exc
    else:
        with open(out_path, "wb") as f:
            f.write(raw_bytes)

    with _LOCK:
        SESSION_PHOTOS.setdefault((sid, qsafe), []).append(filename)
    return filename


def rotate_saved_photo(filename: str) -> str:
    base = os.path.basename(filename)
    path = os.path.join(UPLOADS_DIR, base)
    if not os.path.isfile(path):
        raise FileNotFoundError("图片不存在")
    if not HAS_PIL:
        raise RuntimeError("未安装 Pillow，无法旋转图片")
    with Image.open(path) as img:
        rotated = img.rotate(-90, expand=True)
        if rotated.mode != "RGB":
            rotated = rotated.convert("RGB")
        rotated.save(path, format="JPEG", quality=88, optimize=True)
    return f"/uploads/{base}?v={int(time.time() * 1000)}"


# ------------------------- Async Grading Worker -------------------------

def _run_grade_job(
    job_id: str,
    quiz: dict[str, Any],
    questions_to_grade: list[dict[str, Any]],
    answers: dict[str, Any],
    photos: dict[str, list[str]],
    elapsed_sec: int,
    mode: str,
    live_grades: dict[str, Any] | None = None,
    corrections: dict[str, Any] | None = None,
) -> None:
    cfg = load_config()
    q_order = {q["id"]: idx for idx, q in enumerate(questions_to_grade)}
    obj_qs = [q for q in questions_to_grade if q.get("type") != "subjective"]
    subj_qs = [q for q in questions_to_grade if q.get("type") == "subjective"]

    graded_map: dict[str, dict[str, Any]] = {}
    for q in obj_qs:
        graded_map[q["id"]] = grade_objective_question(q, answers.get(q["id"]))

    with _LOCK:
        JOBS[job_id]["obj_done"] = len(obj_qs)
        JOBS[job_id]["total_subjective"] = len(subj_qs)
        JOBS[job_id]["phase"] = "grading_subjective" if subj_qs else "summarizing"

    if subj_qs:
        def _grade_one(q: dict[str, Any]) -> dict[str, Any]:
            qid = q["id"]
            text_ans = str(answers.get(qid) or "")
            pfiles = [os.path.basename(x) for x in (photos.get(qid) or []) if x]
            lg = (live_grades or {}).get(qid)
            if (
                isinstance(lg, dict)
                and lg.get("qid") == qid
                and lg.get("kind") == "subjective"
                and str(lg.get("graded_by") or "").startswith("ai:")
                and str(lg.get("user_text") or "") == text_ans
                and [os.path.basename(x) for x in (lg.get("photos") or []) if x] == pfiles
            ):
                res = dict(lg)
            else:
                res = grade_subjective_question(q, text_ans, pfiles, UPLOADS_DIR, cfg)
            with _LOCK:
                JOBS[job_id]["done_subjective"] += 1
            return res

        with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
            futs = [pool.submit(_grade_one, q) for q in subj_qs]
            for fut in futs:
                res = fut.result()
                graded_map[res["qid"]] = res

    for qid, raw_corr in (corrections or {}).items():
        if qid in graded_map and isinstance(raw_corr, dict) and raw_corr:
            corr = dict(raw_corr)
            if isinstance(corr.get("photos"), list):
                corr["photos"] = [os.path.basename(x) for x in corr["photos"] if x]
            corr["status"] = "corrected" if corr.get("status") == "corrected" else "retrying"
            graded_map[qid]["correction"] = corr

    graded_items = sorted(graded_map.values(), key=lambda x: q_order.get(x["qid"], 9999))

    with _LOCK:
        JOBS[job_id]["phase"] = "summarizing"

    sub_quiz = dict(quiz)
    sub_quiz["questions"] = questions_to_grade
    stats = compute_attempt_stats(sub_quiz, graded_items)
    summary = generate_overall_summary(sub_quiz, graded_items, stats, cfg)

    attempt_id = f"att_{_dt.datetime.now().strftime('%Y%m%d_%H%M%S')}_{secrets.token_hex(2)}"
    attempt = {
        "attempt_id": attempt_id,
        "quiz_id": quiz["id"],
        "quiz_title": quiz.get("title", ""),
        "subject": quiz.get("subject", "通用"),
        "mode": mode,
        "created_at": _dt.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "elapsed_sec": int(elapsed_sec or 0),
        "subset_qids": [q["id"] for q in questions_to_grade],
        "used_ai": bool((cfg.get("api_key") or "").strip()),
        "model": cfg.get("model", "") if (cfg.get("api_key") or "").strip() else "local",
        "stats": stats,
        "summary": summary,
        "correction_summary": compute_correction_summary(graded_items),
        "graded_items": graded_items,
    }
    save_attempt(attempt)

    with _LOCK:
        JOBS[job_id]["phase"] = "done"
        JOBS[job_id]["attempt_id"] = attempt_id


def _run_regrade_job(job_id: str, attempt: dict[str, Any], quiz: dict[str, Any], target_qid: str | None) -> None:
    cfg = load_config()
    q_map = {q["id"]: q for q in quiz.get("questions", [])}
    items = attempt.get("graded_items") or []
    targets = [
        it for it in items
        if it.get("kind") == "subjective" and (not target_qid or it["qid"] == target_qid)
    ]

    with _LOCK:
        JOBS[job_id]["total_subjective"] = len(targets)
        JOBS[job_id]["phase"] = "grading_subjective" if targets else "summarizing"

    if targets:
        def _regrade_one(it: dict[str, Any]) -> tuple[str, dict[str, Any]]:
            q = q_map[it["qid"]]
            res = grade_subjective_question(
                q,
                str(it.get("user_text") or ""),
                list(it.get("photos") or []),
                UPLOADS_DIR,
                cfg,
            )
            with _LOCK:
                JOBS[job_id]["done_subjective"] += 1
            return it["qid"], res

        with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
            updated = dict(pool.map(_regrade_one, targets))
        for idx, it in enumerate(items):
            if it["qid"] in updated:
                new_item = updated[it["qid"]]
                if it.get("correction"):
                    new_item["correction"] = it["correction"]
                items[idx] = new_item

    with _LOCK:
        JOBS[job_id]["phase"] = "summarizing"

    subset = [q_map[it["qid"]] for it in items if it["qid"] in q_map]
    sub_quiz = dict(quiz)
    sub_quiz["questions"] = subset
    attempt["stats"] = compute_attempt_stats(sub_quiz, items)
    attempt["summary"] = generate_overall_summary(sub_quiz, items, attempt["stats"], cfg)
    attempt["correction_summary"] = compute_correction_summary(items)
    attempt["used_ai"] = bool((cfg.get("api_key") or "").strip())
    attempt["model"] = cfg.get("model", "") if attempt["used_ai"] else "local"
    save_attempt(attempt)

    with _LOCK:
        JOBS[job_id]["phase"] = "done"
        JOBS[job_id]["attempt_id"] = attempt["attempt_id"]


# ------------------------- HTTP Request Handler -------------------------

class QuizRequestHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, format: str, *args: Any) -> None:
        # Quiet console except errors
        pass

    def _send_bytes(self, status: int, content_type: str, data: bytes, extra_headers: dict[str, str] | None = None) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(data)

    def _send_json(self, status: int, obj: Any) -> None:
        raw = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self._send_bytes(status, "application/json; charset=utf-8", raw)

    def _read_json(self) -> dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length > 25 * 1024 * 1024:
            raise ValueError("请求体过大")
        raw = self.rfile.read(length) if length > 0 else b"{}"
        self._body_consumed = True
        return json.loads(raw.decode("utf-8"))

    def _drain_body(self) -> None:
        """Discard an unread request body so it can't corrupt the next keep-alive request (e.g. sendBeacon '{}')."""
        if getattr(self, "_body_consumed", False):
            return
        self._body_consumed = True
        try:
            length = int(self.headers.get("Content-Length", "0") or "0")
        except ValueError:
            length = 0
        if 0 < length <= 25 * 1024 * 1024:
            try:
                self.rfile.read(length)
            except Exception:
                self.close_connection = True
        elif length > 0:
            self.close_connection = True

    def _serve_file(self, base_dir: str, rel_name: str) -> None:
        clean = os.path.basename(rel_name)
        path = os.path.join(base_dir, clean)
        if not os.path.isfile(path):
            self._send_json(HTTPStatus.NOT_FOUND, {"error": "文件不存在"})
            return
        ctype, _ = mimetypes.guess_type(path)
        if not ctype:
            ctype = "application/octet-stream"
        if ctype.startswith("text/") or ctype in ("application/javascript", "application/json"):
            ctype = f"{ctype}; charset=utf-8"
        with open(path, "rb") as f:
            data = f.read()
        self._send_bytes(HTTPStatus.OK, ctype, data)

    def _serve_static_file(self, base_dir: str, rel_path: str) -> None:
        rel_norm = rel_path.replace("\\", "/").lstrip("/")
        if not rel_norm or "\x00" in rel_norm or re.match(r"^[a-zA-Z]:", rel_norm):
            self._send_json(HTTPStatus.FORBIDDEN, {"error": "非法静态资源路径"})
            return
        real_base = os.path.realpath(base_dir)
        real_target = os.path.realpath(os.path.join(real_base, rel_norm.replace("/", os.sep)))
        if real_target != real_base and not real_target.startswith(real_base + os.sep):
            self._send_json(HTTPStatus.FORBIDDEN, {"error": "禁止越界访问"})
            return
        if not os.path.isfile(real_target):
            self._send_json(HTTPStatus.NOT_FOUND, {"error": "文件不存在"})
            return
        ext = os.path.splitext(real_target)[1].lower()
        mime_map = {
            ".css": "text/css; charset=utf-8",
            ".js": "application/javascript; charset=utf-8",
            ".html": "text/html; charset=utf-8",
            ".json": "application/json; charset=utf-8",
            ".woff2": "font/woff2",
            ".woff": "font/woff",
            ".ttf": "font/ttf",
            ".svg": "image/svg+xml",
            ".png": "image/png",
            ".ico": "image/x-icon",
        }
        ctype = mime_map.get(ext) or mimetypes.guess_type(real_target)[0] or "application/octet-stream"
        if ctype.startswith("text/") and "charset=" not in ctype:
            ctype = f"{ctype}; charset=utf-8"
        with open(real_target, "rb") as f:
            data = f.read()
        self._send_bytes(HTTPStatus.OK, ctype, data)

    def _serve_media_file(self, base_dir: str, rel_path: str, head_only: bool = False) -> None:
        rel_norm = rel_path.replace("\\", "/").lstrip("/")
        if not rel_norm or "\x00" in rel_norm or re.match(r"^[a-zA-Z]:", rel_norm):
            self._send_json(HTTPStatus.FORBIDDEN, {"error": "非法音频路径"})
            return
        real_base = os.path.realpath(base_dir)
        real_target = os.path.realpath(os.path.join(real_base, rel_norm.replace("/", os.sep)))
        if real_target != real_base and not real_target.startswith(real_base + os.sep):
            self._send_json(HTTPStatus.FORBIDDEN, {"error": "禁止越界访问"})
            return
        if not os.path.isfile(real_target):
            self._send_json(HTTPStatus.NOT_FOUND, {"error": "音频文件不存在"})
            return
        ext = os.path.splitext(real_target)[1].lower()
        mime_map = {".mp3": "audio/mpeg", ".wav": "audio/wav", ".m4a": "audio/mp4", ".ogg": "audio/ogg"}
        ctype = mime_map.get(ext) or mimetypes.guess_type(real_target)[0] or "application/octet-stream"
        total = os.path.getsize(real_target)
        range_hdr = (self.headers.get("Range") or "").strip()
        if range_hdr:
            m = re.match(r"^bytes=(\d*)-(\d*)$", range_hdr)
            if not m or (m.group(1) == "" and m.group(2) == ""):
                self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
                self.send_header("Accept-Ranges", "bytes")
                self.send_header("Content-Range", f"bytes */{total}")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            s_str, e_str = m.group(1), m.group(2)
            if s_str == "":
                suffix = int(e_str)
                start = max(0, total - suffix)
                end = total - 1
            else:
                start = int(s_str)
                end = int(e_str) if e_str != "" else total - 1
                end = min(end, total - 1)
            if start < 0 or start >= total or start > end:
                self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
                self.send_header("Accept-Ranges", "bytes")
                self.send_header("Content-Range", f"bytes */{total}")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            chunk_len = end - start + 1
            self.send_response(HTTPStatus.PARTIAL_CONTENT)
            self.send_header("Content-Type", ctype)
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Range", f"bytes {start}-{end}/{total}")
            self.send_header("Content-Length", str(chunk_len))
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            if not head_only:
                with open(real_target, "rb") as f:
                    f.seek(start)
                    self.wfile.write(f.read(chunk_len))
            return
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", ctype)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(total))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        if not head_only:
            with open(real_target, "rb") as f:
                self.wfile.write(f.read())

    def do_HEAD(self) -> None:
        parsed = urllib.parse.urlsplit(self.path)
        if parsed.path.startswith("/audio/"):
            return self._serve_media_file(AUDIO_DIR, urllib.parse.unquote(parsed.path[len("/audio/") :]), head_only=True)
        self.send_response(HTTPStatus.NOT_FOUND)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self) -> None:
        parsed = urllib.parse.urlsplit(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)

        try:
            if path == "/" or path == "/index.html":
                return self._serve_file(STATIC_DIR, "index.html")
            if path == "/m" or path == "/mobile.html":
                return self._serve_file(STATIC_DIR, "mobile.html")
            if path.startswith("/static/"):
                return self._serve_static_file(STATIC_DIR, urllib.parse.unquote(path[len("/static/") :]))
            if path.startswith("/uploads/"):
                return self._serve_file(UPLOADS_DIR, path[len("/uploads/") :])
            if path.startswith("/audio/"):
                return self._serve_media_file(AUDIO_DIR, urllib.parse.unquote(path[len("/audio/") :]))

            if path == "/api/health":
                return self._send_json(HTTPStatus.OK, {"ok": True, "app": "study-quiz-studio", "port": SERVER_PORT})

            if path == "/api/desktop-stream":
                global DESKTOP_CLIENTS, EVER_HAD_DESKTOP_CLIENT
                self.send_response(HTTPStatus.OK)
                self.send_header("Content-Type", "text/event-stream; charset=utf-8")
                self.send_header("Cache-Control", "no-cache")
                self.send_header("Connection", "keep-alive")
                self.end_headers()
                with _LOCK:
                    DESKTOP_CLIENTS += 1
                    EVER_HAD_DESKTOP_CLIENT = True
                    _cancel_exit_timer()
                try:
                    self.wfile.write(b"event: ready\ndata: ok\n\n")
                    self.wfile.flush()
                    while not SERVER_STOP_EVENT.is_set():
                        time.sleep(2.0)
                        if SERVER_STOP_EVENT.is_set():
                            break
                        self.wfile.write(b": ping\n\n")
                        self.wfile.flush()
                except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError, OSError):
                    pass
                finally:
                    with _LOCK:
                        DESKTOP_CLIENTS = max(0, DESKTOP_CLIENTS - 1)
                        idle = AUTO_EXIT_ON_DISCONNECT and DESKTOP_CLIENTS <= 0
                    if idle:
                        _schedule_auto_exit(3.0)
                return

            if path == "/api/network-info":
                cands = get_lan_ips()
                primary = cands[0]["ip"] if cands else "127.0.0.1"
                return self._send_json(
                    HTTPStatus.OK,
                    {
                        "primary_ip": primary,
                        "candidates": cands,
                        "port": SERVER_PORT,
                        "upload_token": UPLOAD_TOKEN,
                        "has_pil": HAS_PIL,
                    },
                )

            if path == "/api/qr":
                text = (qs.get("text") or [""])[0]
                if not text:
                    return self._send_json(HTTPStatus.BAD_REQUEST, {"error": "缺少 text 参数"})
                svg = make_qr_svg(text, box_size=6, border=3)
                return self._send_bytes(HTTPStatus.OK, "image/svg+xml; charset=utf-8", svg.encode("utf-8"))

            if path == "/api/config":
                return self._send_json(HTTPStatus.OK, public_config(load_config()))

            if path == "/api/guides":
                return self._send_json(HTTPStatus.OK, {"guides": list_guides()})

            if path.startswith("/api/guides/") and path.endswith("/export-md"):
                gid = urllib.parse.unquote(path[len("/api/guides/") : -len("/export-md")])
                guide = load_guide(gid)
                if not guide:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "未找到该复习梳理"})
                md = export_guide_markdown(guide)
                return self._send_bytes(
                    HTTPStatus.OK,
                    "text/markdown; charset=utf-8",
                    md.encode("utf-8"),
                    {"Content-Disposition": f'attachment; filename="guide_{_safe_id(gid)}.md"'},
                )

            if path.startswith("/api/guides/"):
                gid = urllib.parse.unquote(path[len("/api/guides/") :])
                guide = load_guide(gid)
                if not guide:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "未找到该复习梳理"})
                return self._send_json(HTTPStatus.OK, {"guide": guide, "available_guides": list_guides()})

            if path == "/api/quizzes":
                return self._send_json(HTTPStatus.OK, {"quizzes": list_quizzes()})

            if path.startswith("/api/quizzes/") and path.endswith("/knowledge-guide"):
                qid = urllib.parse.unquote(path[len("/api/quizzes/") : -len("/knowledge-guide")])
                quiz = load_quiz(qid)
                if not quiz:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "未找到该题包"})
                weak_tags = _get_quiz_weak_tags(quiz.get("id") or qid)
                guide, matched_gid, has_saved = _resolve_guide_for_quiz(quiz, weak_tags)
                quiz_meta = {
                    "id": quiz.get("id") or qid,
                    "title": quiz.get("title", qid),
                    "subject": quiz.get("subject", "通用"),
                    "exam_type": quiz.get("exam_type") or infer_exam_type(quiz.get("title", ""), quiz.get("description", "")),
                    "duration_minutes": quiz.get("duration_minutes", 0),
                    "stats": compute_quiz_stats(quiz),
                }
                return self._send_json(
                    HTTPStatus.OK,
                    {
                        "guide": guide,
                        "guide_id": matched_gid,
                        "has_saved_guide": has_saved,
                        "weak_tags": weak_tags,
                        "quiz_meta": quiz_meta,
                        "available_guides": list_guides(),
                    },
                )

            if path.startswith("/api/quizzes/"):
                qid = urllib.parse.unquote(path[len("/api/quizzes/") :])
                quiz = load_quiz(qid)
                if not quiz:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "未找到该题包"})
                return self._send_json(HTTPStatus.OK, quiz)

            if path == "/api/session-photos":
                sid = _safe_id((qs.get("session") or [""])[0], "")
                qid = _safe_id((qs.get("qid") or [""])[0], "")
                with _LOCK:
                    files = list(SESSION_PHOTOS.get((sid, qid), []))
                files = [fn for fn in files if os.path.isfile(os.path.join(UPLOADS_DIR, fn))]
                return self._send_json(
                    HTTPStatus.OK,
                    {"photos": [{"filename": fn, "url": f"/uploads/{fn}"} for fn in files]},
                )

            if path == "/api/mobile-context":
                tok = (qs.get("t") or [""])[0]
                if tok != UPLOAD_TOKEN:
                    return self._send_json(HTTPStatus.FORBIDDEN, {"error": "上传口令无效或服务已重启，请重新扫码"})
                sid = _safe_id((qs.get("sid") or [""])[0], "")
                qid = _safe_id((qs.get("qid") or [""])[0], "")
                with _LOCK:
                    ctx = dict(SESSION_CONTEXT.get((sid, qid), {}))
                    files = list(SESSION_PHOTOS.get((sid, qid), []))
                files = [fn for fn in files if os.path.isfile(os.path.join(UPLOADS_DIR, fn))]
                return self._send_json(
                    HTTPStatus.OK,
                    {
                        "qid": qid,
                        "title": ctx.get("title", f"题目 {qid}"),
                        "stem": ctx.get("stem", ""),
                        "photos": [{"filename": fn, "url": f"/uploads/{fn}"} for fn in files],
                    },
                )

            if path.startswith("/api/jobs/"):
                jid = path[len("/api/jobs/") :]
                with _LOCK:
                    job = dict(JOBS.get(jid) or {})
                if not job:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "任务不存在"})
                return self._send_json(HTTPStatus.OK, job)

            if path == "/api/attempts":
                atts = list_attempts()
                brief = [
                    {
                        "attempt_id": a["attempt_id"],
                        "quiz_id": a["quiz_id"],
                        "quiz_title": a.get("quiz_title", ""),
                        "subject": a.get("subject", "通用"),
                        "mode": a.get("mode", "full"),
                        "created_at": a.get("created_at", ""),
                        "elapsed_sec": a.get("elapsed_sec", 0),
                        "used_ai": a.get("used_ai", False),
                        "model": a.get("model", ""),
                        "stats": a.get("stats", {}),
                        "correction_summary": a.get("correction_summary")
                        or compute_correction_summary(a.get("graded_items") or []),
                    }
                    for a in atts
                ]
                return self._send_json(HTTPStatus.OK, {"attempts": brief})

            if path.startswith("/api/attempts/") and path.endswith("/export-md"):
                aid = path[len("/api/attempts/") : -len("/export-md")]
                att = load_attempt(aid)
                if not att:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "记录不存在"})
                quiz = load_quiz(att["quiz_id"]) or {"title": att.get("quiz_title", ""), "subject": att.get("subject", "通用"), "questions": []}
                md = export_review_markdown(quiz, att)
                return self._send_bytes(
                    HTTPStatus.OK,
                    "text/markdown; charset=utf-8",
                    md.encode("utf-8"),
                    {"Content-Disposition": f'attachment; filename="review_{_safe_id(aid)}.md"'},
                )

            if path.startswith("/api/attempts/"):
                aid = path[len("/api/attempts/") :]
                att = load_attempt(aid)
                if not att:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "记录不存在"})
                att.setdefault(
                    "correction_summary",
                    compute_correction_summary(att.get("graded_items") or []),
                )
                quiz = load_quiz(att["quiz_id"])
                return self._send_json(HTTPStatus.OK, {"attempt": att, "quiz": quiz})

            self._send_json(HTTPStatus.NOT_FOUND, {"error": f"未知接口：{path}"})
        except Exception as exc:
            self._send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": str(exc)})

    def do_POST(self) -> None:
        self._body_consumed = False
        try:
            self._handle_post()
        finally:
            self._drain_body()

    def _handle_post(self) -> None:
        parsed = urllib.parse.urlsplit(self.path)
        path = parsed.path

        try:
            if path == "/api/config":
                body = self._read_json()
                cfg = save_config(body)
                return self._send_json(HTTPStatus.OK, {"ok": True, "config": public_config(cfg)})

            if path == "/api/guides/preview":
                body = self._read_json()
                guide, warnings = parse_knowledge_guide_payload(
                    str(body.get("content") or ""),
                    filename_hint=str(body.get("filename") or ""),
                )
                return self._send_json(HTTPStatus.OK, {"ok": True, "guide": guide, "warnings": warnings})

            if path == "/api/guides/import":
                body = self._read_json()
                if isinstance(body.get("guide"), dict) and body["guide"].get("sections"):
                    guide = dict(body["guide"])
                else:
                    guide, _ = parse_knowledge_guide_payload(
                        str(body.get("content") or ""),
                        filename_hint=str(body.get("filename") or ""),
                    )
                if body.get("title"):
                    guide["title"] = str(body["title"]).strip()
                if body.get("subject"):
                    guide["subject"] = str(body["subject"]).strip()
                if body.get("exam_type"):
                    guide["exam_type"] = str(body["exam_type"]).strip()
                if isinstance(body.get("linked_quiz_ids"), list):
                    guide["linked_quiz_ids"] = [str(x).strip() for x in body["linked_quiz_ids"] if str(x).strip()]
                gid = save_guide(guide)
                return self._send_json(HTTPStatus.OK, {"ok": True, "id": gid, "guide": guide, "available_guides": list_guides()})

            if path.startswith("/api/quizzes/") and path.endswith("/bind-guide"):
                qid = urllib.parse.unquote(path[len("/api/quizzes/") : -len("/bind-guide")])
                quiz = load_quiz(qid)
                if not quiz:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "未找到该题包"})
                body = self._read_json()
                target_gid = str(body.get("guide_id") or "").strip()
                real_qid = quiz.get("id") or qid
                for gb in list_guides():
                    gfull = load_guide(gb["id"])
                    if not gfull:
                        continue
                    lids = [x for x in (gfull.get("linked_quiz_ids") or []) if x != real_qid]
                    if gb["id"] == target_gid:
                        lids.append(real_qid)
                    if lids != list(gfull.get("linked_quiz_ids") or []):
                        gfull["linked_quiz_ids"] = lids
                        save_guide(gfull)
                return self._send_json(HTTPStatus.OK, {"ok": True, "guide_id": target_gid})

            if path.startswith("/api/quizzes/") and path.endswith("/knowledge-guide"):
                qid = urllib.parse.unquote(path[len("/api/quizzes/") : -len("/knowledge-guide")])
                quiz = load_quiz(qid)
                if not quiz:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "未找到该题包"})
                body = self._read_json()
                mode = str(body.get("mode") or "ai").strip().lower()
                real_qid = quiz.get("id") or qid
                weak_tags = _get_quiz_weak_tags(real_qid)
                if mode == "import":
                    guide, warnings = parse_knowledge_guide_payload(
                        str(body.get("content") or ""),
                        filename_hint=str(body.get("filename") or ""),
                    )
                    if body.get("title"):
                        guide["title"] = str(body["title"]).strip()
                    if guide.get("subject") == "通用" and quiz.get("subject"):
                        guide["subject"] = quiz["subject"]
                    if quiz.get("exam_type"):
                        guide["exam_type"] = quiz["exam_type"]
                    guide["linked_quiz_ids"] = [real_qid]
                    gid = save_guide(guide)
                    for gb in list_guides():
                        if gb["id"] != gid and real_qid in (gb.get("linked_quiz_ids") or []):
                            other = load_guide(gb["id"])
                            if other:
                                other["linked_quiz_ids"] = [x for x in (other.get("linked_quiz_ids") or []) if x != real_qid]
                                save_guide(other)
                    return self._send_json(
                        HTTPStatus.OK,
                        {
                            "ok": True,
                            "guide": guide,
                            "guide_id": gid,
                            "has_saved_guide": True,
                            "weak_tags": weak_tags,
                            "warnings": warnings,
                            "available_guides": list_guides(),
                        },
                    )
                if mode == "local":
                    guide = build_local_knowledge_guide(quiz, weak_tags=weak_tags)
                    return self._send_json(
                        HTTPStatus.OK,
                        {"ok": True, "guide": guide, "guide_id": "", "has_saved_guide": False, "weak_tags": weak_tags},
                    )
                cfg = load_config()
                if not (cfg.get("api_key") or "").strip():
                    return self._send_json(
                        HTTPStatus.BAD_REQUEST,
                        {"error": "尚未配置 AI API Key，请先点右上角「配置 AI Key」后再使用 AI 深度梳理（本地梳理或直接导入 .md 梳理无需 Key）"},
                    )
                try:
                    guide = generate_knowledge_guide(quiz, cfg, weak_tags=weak_tags)
                except RuntimeError as exc:
                    return self._send_json(HTTPStatus.BAD_GATEWAY, {"error": str(exc)})
                normalized = _normalize_knowledge_guide(guide) or guide
                quiz["knowledge_guide"] = normalized
                save_quiz(quiz)
                return self._send_json(
                    HTTPStatus.OK,
                    {"ok": True, "guide": normalized, "guide_id": "", "has_saved_guide": True, "weak_tags": weak_tags},
                )

            if path == "/api/test-ai":
                body = self._read_json()
                cfg = load_config()
                test_cfg = dict(cfg)
                for k in ("provider", "protocol", "base_url", "model", "proxy_mode", "proxy_url"):
                    if k in body and body[k] is not None:
                        test_cfg[k] = str(body[k]).strip()
                incoming_key = str(body.get("api_key") or "").strip()
                if incoming_key and incoming_key != "__KEEP__":
                    test_cfg["api_key"] = incoming_key
                res = test_ai_connection(test_cfg)
                return self._send_json(HTTPStatus.OK, res)

            if path == "/api/import/preview":
                body = self._read_json()
                quiz, warnings = parse_import_payload(
                    str(body.get("content") or ""),
                    filename_hint=str(body.get("filename") or ""),
                )
                return self._send_json(
                    HTTPStatus.OK,
                    {"ok": True, "quiz": quiz, "stats": compute_quiz_stats(quiz), "warnings": warnings},
                )

            if path == "/api/import":
                body = self._read_json()
                if isinstance(body.get("quiz"), dict) and body["quiz"].get("questions"):
                    quiz = body["quiz"]
                    warnings = []
                else:
                    quiz, warnings = parse_import_payload(
                        str(body.get("content") or ""),
                        filename_hint=str(body.get("filename") or ""),
                    )
                if body.get("title"):
                    quiz["title"] = str(body["title"]).strip()
                if body.get("subject"):
                    quiz["subject"] = str(body["subject"]).strip()
                if body.get("exam_type"):
                    quiz["exam_type"] = str(body["exam_type"]).strip()
                elif not quiz.get("exam_type"):
                    quiz["exam_type"] = infer_exam_type(quiz.get("title", ""), quiz.get("description", ""))
                qid = save_quiz(quiz)
                return self._send_json(
                    HTTPStatus.OK,
                    {"ok": True, "id": qid, "stats": compute_quiz_stats(quiz), "warnings": warnings},
                )

            if path == "/api/quizzes/reload":
                return self._send_json(HTTPStatus.OK, {"ok": True, "quizzes": list_quizzes()})

            if path == "/api/mobile-register":
                body = self._read_json()
                sid = _safe_id(body.get("session_id", ""), "sess")
                qid = _safe_id(body.get("qid", ""), "Q")
                with _LOCK:
                    SESSION_CONTEXT[(sid, qid)] = {
                        "title": str(body.get("title") or qid)[:80],
                        "stem": str(body.get("stem") or "")[:300],
                    }
                return self._send_json(HTTPStatus.OK, {"ok": True})

            if path == "/api/upload-photo":
                body = self._read_json()
                tok = str(body.get("token") or "")
                if tok != UPLOAD_TOKEN:
                    return self._send_json(HTTPStatus.FORBIDDEN, {"error": "上传口令无效，请刷新页面或重新扫码"})
                sid = str(body.get("session_id") or "sess")
                qid = str(body.get("qid") or "Q")
                data_url = str(body.get("data_url") or "")
                if "," in data_url and data_url.startswith("data:"):
                    b64_part = data_url.split(",", 1)[1]
                else:
                    b64_part = data_url
                raw = base64.b64decode(b64_part)
                fn = process_and_save_photo(raw, sid, qid)
                return self._send_json(
                    HTTPStatus.OK,
                    {"ok": True, "filename": fn, "url": f"/uploads/{fn}"},
                )

            if path == "/api/rotate-photo":
                body = self._read_json()
                fn = str(body.get("filename") or "")
                new_url = rotate_saved_photo(fn)
                return self._send_json(HTTPStatus.OK, {"ok": True, "filename": os.path.basename(fn), "url": new_url})

            if path == "/api/attempts/grade":
                body = self._read_json()
                quiz = load_quiz(str(body.get("quiz_id") or ""))
                if not quiz:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "未找到对应题包"})
                subset_qids = body.get("subset_qids")
                if isinstance(subset_qids, list) and subset_qids:
                    allowed = set(subset_qids)
                    qs_to_grade = [q for q in quiz["questions"] if q["id"] in allowed]
                else:
                    qs_to_grade = list(quiz["questions"])
                if not qs_to_grade:
                    return self._send_json(HTTPStatus.BAD_REQUEST, {"error": "无可批改题目"})

                job_id = f"job_{secrets.token_hex(6)}"
                with _LOCK:
                    JOBS[job_id] = {
                        "job_id": job_id,
                        "phase": "starting",
                        "obj_done": 0,
                        "done_subjective": 0,
                        "total_subjective": sum(1 for q in qs_to_grade if q.get("type") == "subjective"),
                        "attempt_id": None,
                        "error": "",
                    }
                t = threading.Thread(
                    target=_run_grade_job,
                    args=(
                        job_id,
                        quiz,
                        qs_to_grade,
                        body.get("answers") or {},
                        body.get("photos") or {},
                        int(body.get("elapsed_sec") or 0),
                        str(body.get("mode") or "full"),
                        body.get("live_grades") or {},
                        body.get("corrections") or {},
                    ),
                    daemon=True,
                )
                t.start()
                return self._send_json(HTTPStatus.OK, {"ok": True, "job_id": job_id})

            if path.startswith("/api/attempts/") and path.endswith("/regrade"):
                aid = path[len("/api/attempts/") : -len("/regrade")]
                att = load_attempt(aid)
                if not att:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "作答记录不存在"})
                quiz = load_quiz(att["quiz_id"])
                if not quiz:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "对应题包已被删除"})
                body = self._read_json()
                target_qid = body.get("qid") or None
                job_id = f"job_{secrets.token_hex(6)}"
                with _LOCK:
                    JOBS[job_id] = {
                        "job_id": job_id,
                        "phase": "starting",
                        "obj_done": 0,
                        "done_subjective": 0,
                        "total_subjective": 1 if target_qid else sum(1 for x in att.get("graded_items", []) if x.get("kind") == "subjective"),
                        "attempt_id": aid,
                        "error": "",
                    }
                t = threading.Thread(target=_run_regrade_job, args=(job_id, att, quiz, target_qid), daemon=True)
                t.start()
                return self._send_json(HTTPStatus.OK, {"ok": True, "job_id": job_id})

            if path.startswith("/api/attempts/") and path.endswith("/correct"):
                aid = path[len("/api/attempts/") : -len("/correct")]
                att = load_attempt(aid)
                if not att:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "作答记录不存在"})
                quiz = load_quiz(att["quiz_id"])
                if not quiz:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "对应题包已被删除"})
                body = self._read_json()
                qid = str(body.get("qid") or "")
                it = next((x for x in (att.get("graded_items") or []) if x.get("qid") == qid), None)
                if it is None:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "未找到该题作答记录"})
                q = next((x for x in (quiz.get("questions") or []) if x.get("id") == qid), None)
                if q is None:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "未找到对应题目"})

                action = str(body.get("action") or "save").strip().lower()
                prev_corr = dict(it.get("correction") or {})
                now_str = _dt.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

                if "note" in body:
                    note = str(body.get("note") or "").strip()
                else:
                    note = str(prev_corr.get("note") or "")

                if "reason_tags" in body and isinstance(body.get("reason_tags"), list):
                    reason_tags: list[str] = []
                    seen_tags: set[str] = set()
                    for raw_tag in body["reason_tags"]:
                        tag = str(raw_tag or "").strip()
                        if tag and tag not in seen_tags:
                            seen_tags.add(tag)
                            reason_tags.append(tag)
                        if len(reason_tags) >= 8:
                            break
                else:
                    reason_tags = list(prev_corr.get("reason_tags") or [])

                if action == "reset":
                    it.pop("correction", None)
                elif action == "check":
                    if it.get("kind") != "objective":
                        return self._send_json(HTTPStatus.BAD_REQUEST, {"error": "仅客观题支持本地核对订正"})
                    graded = grade_objective_question(q, body.get("answer"))
                    it["correction"] = {
                        "status": "corrected" if graded["correct"] else "retrying",
                        "answer": graded["user_answer"],
                        "correct": bool(graded["correct"]),
                        "earned": graded["earned"],
                        "max_score": graded["max_score"],
                        "wrong_reason": graded.get("wrong_reason", ""),
                        "how_to_fix": graded.get("how_to_fix", ""),
                        "graded_by": "auto",
                        "note": note,
                        "reason_tags": reason_tags,
                        "attempts_count": int(prev_corr.get("attempts_count") or 0) + 1,
                        "updated_at": now_str,
                    }
                elif action == "ai_grade":
                    if it.get("kind") != "subjective":
                        return self._send_json(HTTPStatus.BAD_REQUEST, {"error": "仅主观大题支持 AI 批改订正"})
                    revised_text = str(body.get("text") if "text" in body else (prev_corr.get("text") or ""))
                    raw_photos = body.get("photos") if "photos" in body else (prev_corr.get("photos") or [])
                    revised_photos = [os.path.basename(x) for x in raw_photos if x]
                    if not revised_text.strip() and not revised_photos:
                        return self._send_json(HTTPStatus.BAD_REQUEST, {"error": "请先敲字或上传订正照片后再提交 AI 批改"})
                    cfg = load_config()
                    res = grade_subjective_correction(q, it, revised_text, revised_photos, UPLOADS_DIR, cfg)
                    is_ok = bool(res.get("correct"))
                    it["correction"] = {
                        "status": "corrected" if is_ok else "retrying",
                        "text": revised_text,
                        "photos": revised_photos,
                        "earned": res["earned"],
                        "max_score": res["max_score"],
                        "correct": is_ok,
                        "graded_by": res.get("graded_by", ""),
                        "ai_error": res.get("ai_error", ""),
                        "ocr_text": res.get("ocr_text", ""),
                        "detailed_feedback": res.get("detailed_feedback", ""),
                        "rubric_breakdown": res.get("rubric_breakdown", []),
                        "strengths": res.get("strengths", []),
                        "issues": res.get("issues", []),
                        "note": note,
                        "reason_tags": reason_tags,
                        "attempts_count": int(prev_corr.get("attempts_count") or 0) + 1,
                        "updated_at": now_str,
                    }
                elif action == "mark_done":
                    corr = dict(prev_corr)
                    corr["note"] = note
                    corr["reason_tags"] = reason_tags
                    corr["updated_at"] = now_str
                    corr["status"] = "corrected"
                    corr["correct"] = True
                    corr["graded_by"] = corr.get("graded_by") or "self"
                    if it.get("kind") == "subjective":
                        if "text" in body:
                            corr["text"] = str(body.get("text") or "")
                        if "photos" in body and isinstance(body.get("photos"), list):
                            corr["photos"] = [os.path.basename(x) for x in body["photos"] if x]
                    else:
                        if "answer" in body:
                            corr["answer"] = body.get("answer")
                    it["correction"] = corr
                elif action == "save":
                    corr = dict(prev_corr)
                    if corr.get("status") == "corrected" and body.get("status") != "retrying":
                        corr["status"] = "corrected"
                    else:
                        corr["status"] = "retrying"
                    corr["note"] = note
                    corr["reason_tags"] = reason_tags
                    corr["updated_at"] = now_str
                    if it.get("kind") == "subjective":
                        if "text" in body:
                            corr["text"] = str(body.get("text") or "")
                        if "photos" in body and isinstance(body.get("photos"), list):
                            corr["photos"] = [os.path.basename(x) for x in body["photos"] if x]
                    else:
                        if "answer" in body:
                            corr["answer"] = body.get("answer")
                    it["correction"] = corr
                else:
                    return self._send_json(HTTPStatus.BAD_REQUEST, {"error": f"不支持的订正操作：{action}"})

                att["correction_summary"] = compute_correction_summary(att.get("graded_items") or [])
                save_attempt(att)
                return self._send_json(HTTPStatus.OK, {"ok": True, "attempt": att, "item": it})

            if path == "/api/grade-question":
                body = self._read_json()
                quiz_id = str(body.get("quiz_id") or "")
                qid = str(body.get("qid") or "")
                quiz = load_quiz(quiz_id)
                if not quiz:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "未找到对应题包"})
                q = next((x for x in quiz.get("questions", []) if x.get("id") == qid), None)
                if not q:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "未找到对应题目"})
                if q.get("type") == "subjective":
                    cfg = load_config()
                    pfiles = [os.path.basename(x) for x in (body.get("photos") or []) if x]
                    if bool(body.get("is_correction")):
                        prev_item = body.get("prev_item") if isinstance(body.get("prev_item"), dict) else {}
                        item = grade_subjective_correction(
                            q, prev_item, str(body.get("answer") or ""), pfiles, UPLOADS_DIR, cfg
                        )
                    else:
                        item = grade_subjective_question(q, str(body.get("answer") or ""), pfiles, UPLOADS_DIR, cfg)
                else:
                    item = grade_objective_question(q, body.get("answer"))
                return self._send_json(HTTPStatus.OK, {"ok": True, "item": item})

            if path == "/api/chat":
                body = self._read_json()
                messages = body.get("messages")
                if not isinstance(messages, list) or not messages:
                    return self._send_json(HTTPStatus.BAD_REQUEST, {"error": "消息列表不能为空"})
                cfg = load_config()
                if not (cfg.get("api_key") or "").strip():
                    return self._send_json(HTTPStatus.BAD_REQUEST, {"error": "请先点击右上角「AI 设置」配置 API Key"})
                res = chat_with_ai(messages, str(body.get("context") or ""), cfg)
                return self._send_json(HTTPStatus.OK, {"ok": True, "reply": res["reply"], "model": res["model"]})

            if path == "/api/window-closed":
                self._send_json(HTTPStatus.OK, {"ok": True})
                with _LOCK:
                    near_idle = AUTO_EXIT_ON_DISCONNECT and DESKTOP_CLIENTS <= 1
                if near_idle:
                    _schedule_auto_exit(2.5)
                return

            if path == "/api/open-folder":
                body = self._read_json()
                target = str(body.get("target") or "quizzes").strip().lower()
                folder_map = {
                    "quizzes": QUIZZES_DIR,
                    "guides": GUIDES_DIR,
                    "data": DATA_DIR,
                    "submissions": SUBMISSIONS_DIR,
                    "uploads": UPLOADS_DIR,
                }
                folder = folder_map.get(target, QUIZZES_DIR)
                os.makedirs(folder, exist_ok=True)
                if os.name == "nt":
                    os.startfile(folder)
                return self._send_json(HTTPStatus.OK, {"ok": True, "path": folder})

            if path == "/api/shutdown":
                self._send_json(HTTPStatus.OK, {"ok": True, "message": "本地服务正在关闭"})
                SERVER_STOP_EVENT.set()
                if SERVER_INSTANCE is not None:
                    threading.Timer(0.25, SERVER_INSTANCE.shutdown).start()
                return

            self._send_json(HTTPStatus.NOT_FOUND, {"error": f"未知接口：{path}"})
        except ValueError as exc:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": str(exc)})
        except Exception as exc:
            self._send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": str(exc)})

    def do_PATCH(self) -> None:
        parsed = urllib.parse.urlsplit(self.path)
        path = parsed.path
        try:
            if path.startswith("/api/attempts/") and path.endswith("/score"):
                aid = path[len("/api/attempts/") : -len("/score")]
                att = load_attempt(aid)
                if not att:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "作答记录不存在"})
                quiz = load_quiz(att["quiz_id"])
                if not quiz:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "对应题包不存在"})
                body = self._read_json()
                qid = str(body.get("qid") or "")
                new_score = float(body.get("earned", 0))
                found = False
                for it in att.get("graded_items", []):
                    if it["qid"] == qid:
                        mx = float(it.get("max_score", 0))
                        clamped = max(0.0, min(mx, round(new_score * 2) / 2))
                        it["earned"] = int(clamped) if clamped.is_integer() else clamped
                        it["correct"] = clamped >= mx * 0.85
                        it["status"] = "correct" if clamped >= mx * 0.85 else "partial" if clamped > 0 else "wrong"
                        found = True
                        break
                if not found:
                    return self._send_json(HTTPStatus.NOT_FOUND, {"error": "未找到该题"})
                q_map = {q["id"]: q for q in quiz["questions"]}
                sub_quiz = dict(quiz)
                sub_quiz["questions"] = [q_map[it["qid"]] for it in att["graded_items"] if it["qid"] in q_map]
                att["stats"] = compute_attempt_stats(sub_quiz, att["graded_items"])
                att["correction_summary"] = compute_correction_summary(att["graded_items"])
                save_attempt(att)
                return self._send_json(HTTPStatus.OK, {"ok": True, "attempt": att})
            self._send_json(HTTPStatus.NOT_FOUND, {"error": f"未知接口：{path}"})
        except Exception as exc:
            self._send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": str(exc)})

    def do_DELETE(self) -> None:
        parsed = urllib.parse.urlsplit(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)
        try:
            if path.startswith("/api/guides/"):
                gid = urllib.parse.unquote(path[len("/api/guides/") :])
                ok = delete_guide(gid)
                return self._send_json(HTTPStatus.OK if ok else HTTPStatus.NOT_FOUND, {"ok": ok})

            if path.startswith("/api/quizzes/"):
                qid = urllib.parse.unquote(path[len("/api/quizzes/") :])
                ok = delete_quiz(qid)
                return self._send_json(HTTPStatus.OK if ok else HTTPStatus.NOT_FOUND, {"ok": ok})

            if path.startswith("/api/attempts/"):
                aid = _safe_id(path[len("/api/attempts/") :], "")
                p = os.path.join(SUBMISSIONS_DIR, f"{aid}.json")
                if os.path.isfile(p):
                    os.remove(p)
                    return self._send_json(HTTPStatus.OK, {"ok": True})
                return self._send_json(HTTPStatus.NOT_FOUND, {"ok": False})

            if path.startswith("/api/photo/"):
                tok = (qs.get("t") or [""])[0] or self.headers.get("X-Upload-Token", "")
                if tok != UPLOAD_TOKEN:
                    return self._send_json(HTTPStatus.FORBIDDEN, {"error": "口令无效"})
                base = os.path.basename(urllib.parse.unquote(path[len("/api/photo/") :]))
                p = os.path.join(UPLOADS_DIR, base)
                if os.path.isfile(p):
                    os.remove(p)
                with _LOCK:
                    for key in list(SESSION_PHOTOS.keys()):
                        if base in SESSION_PHOTOS[key]:
                            SESSION_PHOTOS[key] = [f for f in SESSION_PHOTOS[key] if f != base]
                return self._send_json(HTTPStatus.OK, {"ok": True})

            self._send_json(HTTPStatus.NOT_FOUND, {"error": f"未知接口：{path}"})
        except Exception as exc:
            self._send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": str(exc)})


def _check_existing_self(port: int) -> bool:
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/health", timeout=1.2) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return data.get("app") == "study-quiz-studio"
    except Exception:
        return False


def write_runtime_state(port: int) -> None:
    try:
        with open(RUNTIME_STATE_PATH, "w", encoding="utf-8") as f:
            json.dump({"port": port, "pid": os.getpid()}, f)
    except Exception:
        pass


def clear_runtime_state() -> None:
    try:
        if os.path.isfile(RUNTIME_STATE_PATH):
            os.remove(RUNTIME_STATE_PATH)
    except Exception:
        pass


def start_embedded_server(
    host: str = "0.0.0.0",
    port: int = 8765,
    auto_exit: bool = True,
) -> tuple[ThreadingHTTPServer, int]:
    global SERVER_PORT, SERVER_INSTANCE, AUTO_EXIT_ON_DISCONNECT, DESKTOP_CLIENTS, EVER_HAD_DESKTOP_CLIENT
    ensure_dirs()
    SERVER_STOP_EVENT.clear()
    AUTO_EXIT_ON_DISCONNECT = auto_exit
    DESKTOP_CLIENTS = 0
    EVER_HAD_DESKTOP_CLIENT = False
    _cancel_exit_timer()

    httpd = None
    chosen_port = port
    for p in range(port, port + 16):
        try:
            httpd = ThreadingHTTPServer((host, p), QuizRequestHandler)
            httpd.daemon_threads = True
            chosen_port = p
            break
        except OSError:
            continue
    if httpd is None:
        raise RuntimeError(f"端口 {port}-{port + 15} 均被占用，请释放后重试。")

    SERVER_PORT = chosen_port
    SERVER_INSTANCE = httpd
    write_runtime_state(chosen_port)
    return httpd, chosen_port


def main() -> None:
    parser = argparse.ArgumentParser(description="刷题复习工坊本地服务")
    parser.add_argument("--host", default="0.0.0.0")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--no-browser", action="store_true")
    parser.add_argument("--auto-exit", action="store_true")
    args = parser.parse_args()

    ensure_dirs()

    if not args.no_browser and _check_existing_self(args.port):
        url = f"http://127.0.0.1:{args.port}"
        print(f"服务已在运行：{url}，正在直接打开浏览器...")
        webbrowser.open(url)
        return

    try:
        httpd, chosen_port = start_embedded_server(
            host=args.host, port=args.port, auto_exit=args.auto_exit
        )
    except RuntimeError as exc:
        print(str(exc), file=sys.stderr)
        sys.exit(1)

    local_url = f"http://127.0.0.1:{chosen_port}"
    lans = get_lan_ips()
    lan_str = f"http://{lans[0]['ip']}:{chosen_port}" if lans else "(未检测到局域网 IP)"

    print("=" * 52)
    print("  刷题复习工坊 · 本地服务已启动")
    print(f"  电脑访问：{local_url}")
    print(f"  局域网地址：{lan_str}")
    print("  关闭服务：关闭窗口自动退出，或按 Ctrl+C")
    print("=" * 52, flush=True)

    if not args.no_browser:
        threading.Timer(0.5, lambda: webbrowser.open(local_url)).start()

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        SERVER_STOP_EVENT.set()
        clear_runtime_state()
        httpd.server_close()


if __name__ == "__main__":
    main()
