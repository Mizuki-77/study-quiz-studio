# -*- coding: utf-8 -*-
"""Multimodal Vision LLM auto-grader, local fallback grader, and Obsidian review exporter."""

from __future__ import annotations

import base64
import datetime as _dt
import json
import os
import re
import ssl
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

PROVIDER_PRESETS: dict[str, dict[str, Any]] = {
    "dashscope": {
        "id": "dashscope",
        "name": "通义千问 DashScope（阿里云百炼）",
        "protocol": "openai_compatible",
        "base_url": "https://dashscope.aliyuncs.com/compatible-mode/v1",
        "default_model": "qwen-vl-max",
        "suggested_models": ["qwen-vl-max", "qwen2.5-vl-72b-instruct", "qwen-vl-plus"],
        "default_proxy_mode": "direct",
        "default_proxy_url": "",
        "tip": "国内直连免代理，中文手写识别很稳",
    },
    "gemini": {
        "id": "gemini",
        "name": "Google Gemini API（AI Studio）",
        "protocol": "gemini_native",
        "base_url": "https://generativelanguage.googleapis.com",
        "default_model": "gemini-3.5-flash-lite",
        "suggested_models": ["gemini-3.5-flash-lite", "gemini-2.5-pro", "gemini-2.5-flash"],
        "default_proxy_mode": "system",
        "default_proxy_url": "http://127.0.0.1:7890",
        "tip": "海外接口建议开启系统代理，或手动填入本机代理端口（如 127.0.0.1:7890 / 10808），多模态看图强且便宜",
    },
    "siliconflow": {
        "id": "siliconflow",
        "name": "硅基流动 SiliconFlow",
        "protocol": "openai_compatible",
        "base_url": "https://api.siliconflow.cn/v1",
        "default_model": "Qwen/Qwen2.5-VL-72B-Instruct",
        "suggested_models": ["Qwen/Qwen2.5-VL-72B-Instruct", "Qwen/Qwen2.5-VL-32B-Instruct"],
        "default_proxy_mode": "direct",
        "default_proxy_url": "",
        "tip": "国内直连免代理，支持多种开源视觉模型",
    },
    "zhipu": {
        "id": "zhipu",
        "name": "智谱 GLM（BigModel）",
        "protocol": "openai_compatible",
        "base_url": "https://open.bigmodel.cn/api/paas/v4",
        "default_model": "glm-4v-plus",
        "suggested_models": ["glm-4v-plus", "glm-4v-flash"],
        "default_proxy_mode": "direct",
        "default_proxy_url": "",
        "tip": "国内直连免代理，glm-4v-flash 性价比高",
    },
    "openai_custom": {
        "id": "openai_custom",
        "name": "OpenAI / OpenRouter / 自定义兼容",
        "protocol": "openai_compatible",
        "base_url": "https://api.openai.com/v1",
        "default_model": "gpt-4o",
        "suggested_models": ["gpt-4o", "gpt-4o-mini", "google/gemini-2.5-flash"],
        "default_proxy_mode": "system",
        "default_proxy_url": "http://127.0.0.1:7890",
        "tip": "任意支持视觉输入的 OpenAI 兼容接口或中转站",
    },
}

DEFAULT_CONFIG: dict[str, Any] = {
    "provider": "dashscope",
    "protocol": "openai_compatible",
    "base_url": "https://dashscope.aliyuncs.com/compatible-mode/v1",
    "model": "qwen-vl-max",
    "api_key": "",
    "proxy_mode": "direct",  # direct | custom | system
    "proxy_url": "http://127.0.0.1:7890",
}


def mask_api_key(key: str) -> str:
    k = (key or "").strip()
    if not k:
        return ""
    if len(k) <= 8:
        return "*" * len(k)
    return f"{k[:4]}****{k[-4:]}"


def _scrub_secret(msg: str, secret: str) -> str:
    out = str(msg or "")
    if secret and len(secret) >= 4:
        out = out.replace(secret, "***")
    out = re.sub(r"key=[^&\s\"']+", "key=***", out)
    return out


def _build_opener(config: dict[str, Any]) -> urllib.request.OpenerDirector:
    mode = (config.get("proxy_mode") or "direct").strip().lower()
    proxy_url = (config.get("proxy_url") or "").strip()
    ctx = ssl.create_default_context()
    https_handler = urllib.request.HTTPSHandler(context=ctx)
    if mode == "direct":
        return urllib.request.build_opener(urllib.request.ProxyHandler({}), https_handler)
    if mode == "custom" and proxy_url:
        if "://" not in proxy_url:
            proxy_url = "http://" + proxy_url
        return urllib.request.build_opener(
            urllib.request.ProxyHandler({"http": proxy_url, "https": proxy_url}),
            https_handler,
        )
    return urllib.request.build_opener(https_handler)


def _http_post_json(
    url: str,
    payload: dict[str, Any],
    headers: dict[str, str],
    config: dict[str, Any],
    timeout: int = 90,
) -> dict[str, Any]:
    api_key = (config.get("api_key") or "").strip()
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    req_headers = {"Content-Type": "application/json", **headers}
    opener = _build_opener(config)

    last_err = ""
    for attempt in range(2):
        req = urllib.request.Request(url, data=data, headers=req_headers, method="POST")
        try:
            with opener.open(req, timeout=timeout) as resp:
                raw = resp.read().decode("utf-8", errors="replace")
                try:
                    return json.loads(raw)
                except json.JSONDecodeError as exc:
                    raise RuntimeError(f"模型返回了非 JSON 内容：{raw[:240]}") from exc
        except urllib.error.HTTPError as exc:
            err_body = ""
            try:
                err_body = exc.read().decode("utf-8", errors="replace")[:320]
            except Exception:
                pass
            code = exc.code
            if code in (429, 503) and attempt == 0:
                time.sleep(2.0)
                continue
            if code in (401, 403):
                raise RuntimeError(f"鉴权失败 (HTTP {code})：请检查 API Key 是否正确或已过期。{_scrub_secret(err_body, api_key)}") from exc
            if code == 404:
                raise RuntimeError(f"接口或模型不存在 (HTTP 404)：请检查 Base URL 与模型名称。{_scrub_secret(err_body, api_key)}") from exc
            raise RuntimeError(f"模型接口报错 (HTTP {code})：{_scrub_secret(err_body, api_key)}") from exc
        except urllib.error.URLError as exc:
            reason = _scrub_secret(str(exc.reason), api_key)
            if (config.get("proxy_mode") or "") == "custom":
                last_err = f"无法连接代理或接口（请确认代理 {config.get('proxy_url')} 已开启）：{reason}"
            else:
                last_err = f"网络连接失败（若是海外接口请开启系统代理或本机代理，如 127.0.0.1:7890 / 10808）：{reason}"
            if attempt == 0:
                time.sleep(1.0)
                continue
            raise RuntimeError(last_err) from exc
        except TimeoutError as exc:
            raise RuntimeError(f"请求超时（>{timeout}s），请稍后重试或检查网络/代理") from exc
    raise RuntimeError(last_err or "请求失败")


def _detect_mime(path: str, raw: bytes) -> str:
    if raw.startswith(b"\x89PNG"):
        return "image/png"
    if raw.startswith(b"RIFF") and raw[8:12] == b"WEBP":
        return "image/webp"
    ext = os.path.splitext(path)[1].lower()
    if ext == ".png":
        return "image/png"
    if ext == ".webp":
        return "image/webp"
    return "image/jpeg"


def _call_llm(
    system_prompt: str,
    user_text: str,
    image_paths: list[str],
    config: dict[str, Any],
    expect_json: bool = False,
    timeout: int = 90,
) -> str:
    api_key = (config.get("api_key") or "").strip()
    if not api_key:
        raise RuntimeError("尚未配置 API Key")
    protocol = (config.get("protocol") or "openai_compatible").strip().lower()
    base_url = (config.get("base_url") or "").strip().rstrip("/")
    model = (config.get("model") or "").strip()
    if not base_url or not model:
        raise RuntimeError("请填写完整的 Base URL 和模型名称")

    encoded_images: list[tuple[str, str]] = []
    for p in image_paths[:6]:
        if os.path.isfile(p):
            with open(p, "rb") as f:
                raw = f.read()
            mime = _detect_mime(p, raw)
            b64 = base64.b64encode(raw).decode("ascii")
            encoded_images.append((mime, b64))

    if protocol == "gemini_native":
        model_id = model[7:] if model.startswith("models/") else model
        url = f"{base_url}/v1beta/models/{urllib.parse.quote(model_id, safe='')}:generateContent?key={urllib.parse.quote(api_key, safe='')}"
        parts: list[dict[str, Any]] = [{"text": user_text}]
        for mime, b64 in encoded_images:
            parts.append({"inline_data": {"mime_type": mime, "data": b64}})
        payload: dict[str, Any] = {
            "system_instruction": {"parts": [{"text": system_prompt}]},
            "contents": [{"role": "user", "parts": parts}],
            "generationConfig": {"temperature": 0.2},
        }
        if expect_json:
            payload["generationConfig"]["responseMimeType"] = "application/json"
        resp = _http_post_json(url, payload, {}, config, timeout=timeout)
        cands = resp.get("candidates") or []
        if not cands:
            raise RuntimeError(f"Gemini 未返回有效内容：{json.dumps(resp, ensure_ascii=False)[:240]}")
        out_parts = (cands[0].get("content") or {}).get("parts") or []
        text = "".join(str(p.get("text") or "") for p in out_parts).strip()
        if not text:
            raise RuntimeError("Gemini 返回内容为空")
        return text

    # OpenAI-compatible protocol
    if base_url.endswith("/chat/completions"):
        url = base_url
    else:
        url = f"{base_url}/chat/completions"

    if encoded_images:
        user_content: Any = [{"type": "text", "text": user_text}]
        for mime, b64 in encoded_images:
            user_content.append(
                {
                    "type": "image_url",
                    "image_url": {"url": f"data:{mime};base64,{b64}"},
                }
            )
    else:
        user_content = user_text

    payload = {
        "model": model,
        "temperature": 0.2,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_content},
        ],
    }
    headers = {"Authorization": f"Bearer {api_key}"}
    resp = _http_post_json(url, payload, headers, config, timeout=timeout)
    choices = resp.get("choices") or []
    if not choices:
        raise RuntimeError(f"模型未返回有效 choices：{json.dumps(resp, ensure_ascii=False)[:240]}")
    msg = choices[0].get("message") or {}
    content = msg.get("content")
    if isinstance(content, list):
        text = "".join(str(part.get("text") or "") for part in content if isinstance(part, dict)).strip()
    else:
        text = str(content or "").strip()
    if not text:
        raise RuntimeError("模型返回内容为空")
    return text


def _parse_data_url_image(data_url: str) -> tuple[str, str] | None:
    s = str(data_url or "").strip()
    if not s.startswith("data:image/"):
        return None
    m = re.match(r"^data:(image/[a-zA-Z0-9.+-]+);base64,(.+)$", s, flags=re.S)
    if not m:
        return None
    return m.group(1).lower(), m.group(2).strip()


def chat_with_ai(
    messages: list[dict[str, Any]],
    context_text: str,
    config: dict[str, Any],
    timeout: int = 90,
) -> dict[str, Any]:
    api_key = (config.get("api_key") or "").strip()
    if not api_key:
        raise RuntimeError("请先点击右上角「AI 设置」配置 API Key")
    protocol = (config.get("protocol") or "openai_compatible").strip().lower()
    base_url = (config.get("base_url") or "").strip().rstrip("/")
    model = (config.get("model") or "").strip()
    if not base_url or not model:
        raise RuntimeError("请填写完整的 Base URL 和模型名称")

    system_prompt = (
        "你是耐心、清晰、直奔重点的高校课程辅导助教，帮助学生理解数学（含法语数学术语）、法语、英语、物理、思政等课程的题目与知识点。\n"
        "回复规范：\n"
        "1. 先直接给核心结论或解题思路，再分步骤讲推导，不要客套寒暄。\n"
        "2. 所有数学公式必须使用标准 LaTeX 语法（行内公式用 $...$，独立公式块用 $$...$$），便于前端 KaTeX 渲染，不要写裸露的 Σ_{...} 伪公式。\n"
        "3. 如果学生上传了截图或手写草稿，先定位具体哪一步对、哪一步有误。\n"
        "4. 善用简短列表和加粗突出关键定理/易错点。"
    )
    ctx = (context_text or "").strip()
    if ctx:
        system_prompt += f"\n\n【当前题目/讲义参考上下文】\n{ctx[:6000]}"

    cleaned: list[dict[str, Any]] = []
    for raw in (messages or [])[-20:]:
        if not isinstance(raw, dict):
            continue
        role = str(raw.get("role") or "").strip().lower()
        if role not in ("user", "assistant"):
            continue
        text = str(raw.get("content") or "").strip()
        raw_imgs = raw.get("images") or []
        imgs: list[tuple[str, str]] = []
        if isinstance(raw_imgs, list):
            for u in raw_imgs[:4]:
                parsed = _parse_data_url_image(u)
                if parsed:
                    imgs.append(parsed)
        if not text and not imgs:
            continue
        cleaned.append({"role": role, "text": text, "images": imgs})

    while cleaned and cleaned[0]["role"] != "user":
        cleaned.pop(0)
    if not cleaned:
        raise RuntimeError("请输入有效问题后再发送")

    if protocol == "gemini_native":
        model_id = model[7:] if model.startswith("models/") else model
        url = f"{base_url}/v1beta/models/{urllib.parse.quote(model_id, safe='')}:generateContent?key={urllib.parse.quote(api_key, safe='')}"
        contents: list[dict[str, Any]] = []
        for m in cleaned:
            parts: list[dict[str, Any]] = []
            if m["text"]:
                parts.append({"text": m["text"]})
            for mime, b64 in m["images"]:
                parts.append({"inline_data": {"mime_type": mime, "data": b64}})
            contents.append({"role": "model" if m["role"] == "assistant" else "user", "parts": parts})
        payload: dict[str, Any] = {
            "system_instruction": {"parts": [{"text": system_prompt}]},
            "contents": contents,
            "generationConfig": {"temperature": 0.4},
        }
        resp = _http_post_json(url, payload, {}, config, timeout=timeout)
        cands = resp.get("candidates") or []
        if not cands:
            raise RuntimeError(f"Gemini 未返回有效内容：{json.dumps(resp, ensure_ascii=False)[:240]}")
        out_parts = (cands[0].get("content") or {}).get("parts") or []
        reply = "".join(str(p.get("text") or "") for p in out_parts).strip()
        if not reply:
            raise RuntimeError("Gemini 返回内容为空")
        return {"reply": reply, "model": model}

    url = base_url if base_url.endswith("/chat/completions") else f"{base_url}/chat/completions"
    api_msgs: list[dict[str, Any]] = [{"role": "system", "content": system_prompt}]
    for m in cleaned:
        if m["images"]:
            content_arr: list[dict[str, Any]] = []
            if m["text"]:
                content_arr.append({"type": "text", "text": m["text"]})
            for mime, b64 in m["images"]:
                content_arr.append({"type": "image_url", "image_url": {"url": f"data:{mime};base64,{b64}"}})
            api_msgs.append({"role": m["role"], "content": content_arr})
        else:
            api_msgs.append({"role": m["role"], "content": m["text"]})

    payload = {"model": model, "temperature": 0.4, "messages": api_msgs}
    headers = {"Authorization": f"Bearer {api_key}"}
    resp = _http_post_json(url, payload, headers, config, timeout=timeout)
    choices = resp.get("choices") or []
    if not choices:
        raise RuntimeError(f"模型未返回有效 choices：{json.dumps(resp, ensure_ascii=False)[:240]}")
    msg = choices[0].get("message") or {}
    content = msg.get("content")
    if isinstance(content, list):
        reply = "".join(str(part.get("text") or "") for part in content if isinstance(part, dict)).strip()
    else:
        reply = str(content or "").strip()
    if not reply:
        raise RuntimeError("模型返回内容为空")
    return {"reply": reply, "model": model}


def _extract_json_object(raw_text: str) -> dict[str, Any]:
    s = raw_text.strip()
    # Strip markdown fences
    m_fence = re.search(r"```(?:json)?\s*(\{.*\})\s*```", s, flags=re.S)
    if m_fence:
        s = m_fence.group(1).strip()
    try:
        obj = json.loads(s)
        if isinstance(obj, dict):
            return obj
    except json.JSONDecodeError:
        pass
    start = s.find("{")
    end = s.rfind("}")
    if start != -1 and end > start:
        obj = json.loads(s[start : end + 1])
        if isinstance(obj, dict):
            return obj
    raise ValueError(f"无法从模型输出解析 JSON：{raw_text[:200]}")


def test_ai_connection(config: dict[str, Any]) -> dict[str, Any]:
    t0 = time.perf_counter()
    try:
        reply = _call_llm(
            system_prompt="你是一个连通性测试助手。",
            user_text="只回复 OK 两个字母，不要解释。",
            image_paths=[],
            config=config,
            expect_json=False,
            timeout=25,
        )
        ms = int((time.perf_counter() - t0) * 1000)
        return {"ok": True, "latency_ms": ms, "reply": reply[:80], "error": ""}
    except Exception as exc:
        ms = int((time.perf_counter() - t0) * 1000)
        return {"ok": False, "latency_ms": ms, "reply": "", "error": str(exc)}


# ------------------------- Objective Grading -------------------------

def _norm_fill(s: str) -> str:
    s = s.strip().lower()
    s = re.sub(r"[\s,，。.;；:：!！?？'\"“”‘’()（）\-_]+", "", s)
    return s


def grade_objective_question(q: dict[str, Any], user_answer: Any) -> dict[str, Any]:
    qtype = q.get("type", "single")
    max_score = float(q.get("score", 1))
    correct_ans = [str(x).strip().upper() for x in (q.get("answer") or [])]

    if qtype == "fill":
        ua = str(user_answer or "").strip()
        acceptable = q.get("acceptable_answers") or q.get("answer") or []
        if not ua:
            return {
                "qid": q["id"],
                "kind": "objective",
                "type": qtype,
                "earned": 0,
                "max_score": max_score,
                "correct": False,
                "status": "unanswered",
                "user_answer": "",
                "correct_answer": acceptable,
                "explanation": q.get("explanation", ""),
                "wrong_reason": "未作答",
                "how_to_fix": f"记住标准答案：{' / '.join(acceptable)}",
            }
        ok = any(_norm_fill(ua) == _norm_fill(str(a)) for a in acceptable)
        return {
            "qid": q["id"],
            "kind": "objective",
            "type": qtype,
            "earned": max_score if ok else 0,
            "max_score": max_score,
            "correct": ok,
            "status": "correct" if ok else "wrong",
            "user_answer": ua,
            "correct_answer": acceptable,
            "explanation": q.get("explanation", ""),
            "wrong_reason": "" if ok else f"填写为「{ua}」，与标准答案不符",
            "how_to_fix": "" if ok else f"改为：{' / '.join(acceptable)}",
        }

    # single / multi / true_false
    if isinstance(user_answer, list):
        ua_list = sorted({str(x).strip().upper() for x in user_answer if str(x).strip()})
    elif isinstance(user_answer, str) and user_answer.strip():
        ua_list = sorted({user_answer.strip().upper()})
    else:
        ua_list = []

    sorted_correct = sorted(set(correct_ans))
    if not ua_list:
        return {
            "qid": q["id"],
            "kind": "objective",
            "type": qtype,
            "earned": 0,
            "max_score": max_score,
            "correct": False,
            "status": "unanswered",
            "user_answer": [],
            "correct_answer": sorted_correct,
            "explanation": q.get("explanation", ""),
            "wrong_reason": "未作答",
            "how_to_fix": f"正确答案是 {''.join(sorted_correct)}",
        }

    ok = ua_list == sorted_correct
    if ok:
        wrong_reason = ""
        how_to_fix = ""
    else:
        if qtype == "multi":
            missing = [x for x in sorted_correct if x not in ua_list]
            extra = [x for x in ua_list if x not in sorted_correct]
            parts = []
            if missing:
                parts.append(f"漏选 {''.join(missing)}")
            if extra:
                parts.append(f"误选 {''.join(extra)}")
            wrong_reason = "、".join(parts) or "选项不匹配"
        else:
            wrong_reason = f"误选 {''.join(ua_list)}（应为 {''.join(sorted_correct)}）"
        exp = q.get("explanation", "")
        how_to_fix = f"改选 {''.join(sorted_correct)}" + (f"：{exp[:72]}" if exp else "")

    return {
        "qid": q["id"],
        "kind": "objective",
        "type": qtype,
        "earned": max_score if ok else 0,
        "max_score": max_score,
        "correct": ok,
        "status": "correct" if ok else "wrong",
        "user_answer": ua_list,
        "correct_answer": sorted_correct,
        "explanation": q.get("explanation", ""),
        "wrong_reason": wrong_reason,
        "how_to_fix": how_to_fix,
    }


# ------------------------- Subjective Grading -------------------------

def _extract_key_tokens(text: str) -> list[str]:
    # Extract Chinese chunks (>=2 chars), years/numbers, and English words
    tokens = re.findall(r"[\u4e00-\u9fff]{2,}|[a-zA-Z]{3,}|\d{4}", text)
    stop = {"观点", "错误", "正确", "指出", "说明", "阐明", "明确", "总结", "结合", "时期", "提出", "建立", "确立"}
    out = []
    for t in tokens:
        if t in stop:
            continue
        if len(t) > 6 and re.fullmatch(r"[\u4e00-\u9fff]+", t):
            for i in range(0, len(t) - 2, 2):
                out.append(t[i : i + 3])
        else:
            out.append(t.lower())
    return list(dict.fromkeys(out))


def local_fallback_grade_subjective(
    q: dict[str, Any],
    text_answer: str,
    photo_files: list[str],
    reason_note: str = "",
) -> dict[str, Any]:
    max_score = float(q.get("score", 10))
    rubric = q.get("rubric") or []
    clean_text = (text_answer or "").strip().lower()

    breakdown: list[dict[str, Any]] = []
    earned_sum = 0.0
    for item in rubric:
        pt = str(item.get("point") or "")
        pt_max = float(item.get("score", 0))
        if not clean_text:
            earned = 0.0
            comment = "仅上传了照片，未配置大模型 API 暂无法识别手写图" if photo_files else "未作答"
        else:
            kws = _extract_key_tokens(pt)
            hits = sum(1 for kw in kws if kw in clean_text)
            ratio = (hits / max(len(kws), 1)) if kws else 0.0
            if ratio >= 0.45:
                earned = pt_max
                comment = "本地关键词初评：命中较多核心表述（建议配 API 精批）"
            elif ratio >= 0.2:
                earned = round(pt_max * 0.5, 1)
                comment = "本地关键词初评：命中部分表述，可对照参考答案核对"
            else:
                earned = 0.0
                comment = "本地关键词初评：未检出明显关键词"
        earned_sum += earned
        breakdown.append({"point": pt, "earned": earned, "max": pt_max, "comment": comment})

    if not rubric and clean_text:
        earned_sum = round(max_score * 0.5, 1)
    earned_sum = round(min(max_score, earned_sum), 1)
    if earned_sum.is_integer():
        earned_sum = int(earned_sum)

    note = reason_note or (
        "尚未配置大模型 API Key：当前大题为本地关键词初评（无法识别手写照片）。在右上角「AI设置」填入 API Key 后，点「重新 AI 批改」即可全自动看图打分。"
    )
    status = "correct" if earned_sum >= max_score * 0.85 else "partial" if earned_sum > 0 else "wrong"
    return {
        "qid": q["id"],
        "kind": "subjective",
        "type": "subjective",
        "subtype": q.get("subtype") or "大题",
        "earned": earned_sum,
        "max_score": max_score,
        "correct": earned_sum >= max_score * 0.85,
        "status": status,
        "graded_by": "local_fallback",
        "ai_error": reason_note,
        "user_text": text_answer,
        "photos": photo_files,
        "ocr_text": "",
        "rubric_breakdown": breakdown,
        "strengths": [],
        "issues": [note],
        "detailed_feedback": note,
        "reference_answer": q.get("reference_answer", ""),
        "wrong_reason": "待配置 AI 精批或对照采分点补全漏点",
        "how_to_fix": "对照下方采分点与参考答案查漏补缺",
    }


def grade_subjective_question(
    q: dict[str, Any],
    text_answer: str,
    photo_files: list[str],
    uploads_dir: str,
    config: dict[str, Any],
) -> dict[str, Any]:
    max_score = float(q.get("score", 10))
    rubric = q.get("rubric") or []

    # Blank submission
    if not (text_answer or "").strip() and not photo_files:
        breakdown = [
            {"point": str(r.get("point") or ""), "earned": 0, "max": r.get("score", 0), "comment": "未作答"}
            for r in rubric
        ]
        return {
            "qid": q["id"],
            "kind": "subjective",
            "type": "subjective",
            "subtype": q.get("subtype") or "大题",
            "earned": 0,
            "max_score": max_score,
            "correct": False,
            "status": "unanswered",
            "graded_by": "auto_blank",
            "ai_error": "",
            "user_text": "",
            "photos": [],
            "ocr_text": "",
            "rubric_breakdown": breakdown,
            "strengths": [],
            "issues": ["本题未作答"],
            "detailed_feedback": "本题留空未作答，建议对照参考答案与采分点先理清答题框架。",
            "reference_answer": q.get("reference_answer", ""),
            "wrong_reason": "未作答",
            "how_to_fix": "先背熟该题核心采分点与三段式答题骨架",
        }

    api_key = (config.get("api_key") or "").strip()
    if not api_key:
        return local_fallback_grade_subjective(q, text_answer, photo_files)

    image_paths = [os.path.join(uploads_dir, os.path.basename(fn)) for fn in photo_files if fn]
    rubric_lines = "\n".join(
        f"- [{r.get('score', 0)}分] {r.get('point', '')}" for r in rubric
    ) or f"（无细分采分点，按满分 {max_score} 分结合参考答案综合给分）"

    grading_mode = str(q.get("grading_mode") or "").strip().lower()
    meta_text = " ".join(
        [
            str(q.get("subtype") or ""),
            str(q.get("section") or ""),
            " ".join(str(t) for t in (q.get("tags") or [])),
        ]
    ).lower()
    is_open_translation = grading_mode == "open_translation" or any(
        kw in meta_text
        for kw in ("汉译法", "中译法", "法译汉", "汉译英", "英译汉", "翻译", "thème", "theme")
    )

    if is_open_translation:
        system_prompt = (
            "你是严谨、灵活、直爽的高校外语翻译阅卷老师。\n"
            "最高优先级规则：\n"
            "1. 本题为开放式翻译题，绝没有唯一标准答案！参考译文仅作教材原句示例，不是唯一得分模板。\n"
            "2. 只要学生译文完整准确传达中文原意，且目标语言的语法、时态、动词变位、助动词、冠词、阴阳性与单复数配合、介词搭配、省音缩合及重音拼写正确自然，无论是否使用教材原词或同义句式，一律给满分，绝不因与参考译文措辞不同而扣分。\n"
            "3. 仅对真实语言错误或漏译按轻重扣分，并在 issues / detailed_feedback 中标明具体错误类型（拼写 / 变位 / 性数配合 / 冠词 / 介词 / 时态 / 语序 / 漏译）。\n"
            "4. 若学生上传了手写照片，先逐字忠实转写到 ocr_text 字段；遇到确实模糊或潦草辨认不出的字词，必须标为 [看不清] 并如实提示，绝不因看不清乱扣分或胡乱脑补。\n"
            "5. 逐条对照采分点打分，每条 earned 不得超过 max，总分 score 必须在 [0, max_score] 之间，保留 0.5 分粒度。\n"
            "6. 只输出严格合法的 JSON 对象，不要输出任何额外解释文字。"
        )
        ref_label = "【参考译文示例（非唯一答案，等价正确即满分）】"
    else:
        system_prompt = (
            "你是严谨、直爽、不啰嗦的高校课程阅卷老师。请严格依据题目、采分点与参考答案批改学生作答（含敲字和/或手写照片）。\n"
            "硬性规则：\n"
            "1. 若学生上传了手写照片，先逐字忠实转写到 ocr_text 字段；遇到确实模糊或潦草辨认不出的字词，必须标为 [看不清] 并如实提示，绝不因为看不清就直接乱扣分或胡乱脑补。\n"
            "2. 逐条对照采分点打分，每条 earned 不得超过 max，总分 score 必须在 [0, max_score] 之间，保留 0.5 分粒度。\n"
            "3. 指出错处必须定位到具体表述或漏掉的硬史实/公式/论点，不要说空话套话。\n"
            "4. 只输出严格合法的 JSON 对象，不要输出任何额外解释文字。"
        )
        ref_label = "【参考答案】"

    extra_grading = str(q.get("grading_instruction") or "").strip()
    extra_block = f"【特别批改要求】\n{extra_grading}\n\n" if extra_grading else ""

    user_prompt = (
        f"【题型】{q.get('subtype') or '大题'}（满分 {max_score} 分）\n"
        f"【题干】\n{q.get('stem', '')}\n\n"
        f"{extra_block}"
        f"【采分点】\n{rubric_lines}\n\n"
        f"{ref_label}\n{q.get('reference_answer', '（无）')}\n\n"
        f"【学生敲字作答】\n{(text_answer or '').strip() or '（无文字输入，请查看附图）'}\n"
        f"【学生附带手写照片数】{len(image_paths)} 张\n\n"
        "请返回严格 JSON：\n"
        "{\n"
        '  "ocr_text": "手写图识别原文（无图片时为空字符串）",\n'
        f'  "score": 0.0,\n'
        '  "verdict": "correct | partial | wrong | unreadable",\n'
        '  "rubric_breakdown": [{"point": "采分点内容", "earned": 0.0, "max": 0.0, "comment": "简短评语"}],\n'
        '  "strengths": ["答对的亮点1"],\n'
        '  "issues": ["具体漏点或错处1"],\n'
        '  "detailed_feedback": "2-4句精炼批改与提分建议",\n'
        '  "wrong_reason": "一句话概括失分原因（满分则留空）",\n'
        '  "how_to_fix": "一句话说明怎么改能拿满分（满分则留空）"\n'
        "}"
    )

    try:
        raw = _call_llm(
            system_prompt=system_prompt,
            user_text=user_prompt,
            image_paths=image_paths,
            config=config,
            expect_json=True,
            timeout=95,
        )
        parsed = _extract_json_object(raw)

        score_val = float(parsed.get("score", 0))
        score_val = max(0.0, min(max_score, round(score_val * 2) / 2))
        if score_val.is_integer():
            score_val = int(score_val)

        rb_raw = parsed.get("rubric_breakdown")
        breakdown: list[dict[str, Any]] = []
        if isinstance(rb_raw, list) and rb_raw:
            for item in rb_raw:
                if not isinstance(item, dict):
                    continue
                pt_max = float(item.get("max", 0))
                pt_earned = max(0.0, min(pt_max if pt_max > 0 else max_score, float(item.get("earned", 0))))
                breakdown.append(
                    {
                        "point": str(item.get("point") or ""),
                        "earned": int(pt_earned) if pt_earned.is_integer() else round(pt_earned, 1),
                        "max": int(pt_max) if pt_max.is_integer() else round(pt_max, 1),
                        "comment": str(item.get("comment") or ""),
                    }
                )

        verdict = str(parsed.get("verdict") or "").strip().lower()
        if verdict not in ("correct", "partial", "wrong", "unreadable"):
            verdict = "correct" if score_val >= max_score * 0.85 else "partial" if score_val > 0 else "wrong"

        return {
            "qid": q["id"],
            "kind": "subjective",
            "type": "subjective",
            "subtype": q.get("subtype") or "大题",
            "earned": score_val,
            "max_score": max_score,
            "correct": score_val >= max_score * 0.85,
            "status": verdict,
            "graded_by": f"ai:{config.get('model', '')}",
            "ai_error": "",
            "user_text": text_answer,
            "photos": photo_files,
            "ocr_text": str(parsed.get("ocr_text") or "").strip(),
            "rubric_breakdown": breakdown,
            "strengths": [str(x) for x in (parsed.get("strengths") or []) if str(x).strip()],
            "issues": [str(x) for x in (parsed.get("issues") or []) if str(x).strip()],
            "detailed_feedback": str(parsed.get("detailed_feedback") or "").strip(),
            "reference_answer": q.get("reference_answer", ""),
            "wrong_reason": str(parsed.get("wrong_reason") or "").strip(),
            "how_to_fix": str(parsed.get("how_to_fix") or "").strip(),
        }
    except Exception as exc:
        fb = local_fallback_grade_subjective(q, text_answer, photo_files, reason_note=f"AI 批改失败：{exc}")
        fb["graded_by"] = "ai_error"
        return fb


def grade_subjective_correction(
    q: dict[str, Any],
    prev_item: dict[str, Any],
    revised_text: str,
    revised_photos: list[str],
    uploads_dir: str,
    config: dict[str, Any],
) -> dict[str, Any]:
    """Re-grade a student's post-grading correction submission against original mistakes."""
    q_aug = dict(q)
    prev_earned = prev_item.get("earned", 0)
    prev_max = prev_item.get("max_score", q.get("score", 0))
    prev_notes: list[str] = [f"上次得分：{prev_earned}/{prev_max} 分"]
    wr = str(prev_item.get("wrong_reason") or "").strip()
    if wr:
        prev_notes.append(f"原失分原因：{wr}")
    issues = [str(x).strip() for x in (prev_item.get("issues") or []) if str(x).strip()]
    if issues:
        prev_notes.append("原错处与漏点：" + "；".join(issues[:6]))
    df = str(prev_item.get("detailed_feedback") or "").strip()
    if df:
        prev_notes.append(f"原评语：{df[:240]}")

    corr_inst = (
        "本次提交为学生在批改后的【订正作答】。\n"
        + "\n".join(prev_notes)
        + "\n请重点核查学生是否已修正上述原错处、补齐遗漏的采分点："
        "在 strengths 中明确指出已经改对/补齐的地方，在 issues 中明确列出仍未补齐或新出现的错误，"
        "在 detailed_feedback 中先肯定已修正项，再简明说明剩余差距（若已达标请直接肯定订正完成）。"
    )
    base_inst = str(q.get("grading_instruction") or "").strip()
    q_aug["grading_instruction"] = f"{base_inst}\n\n{corr_inst}".strip() if base_inst else corr_inst
    return grade_subjective_question(q_aug, revised_text, revised_photos, uploads_dir, config)


# ------------------------- Summary & Obsidian Export -------------------------

def compute_attempt_stats(quiz: dict[str, Any], graded_items: list[dict[str, Any]]) -> dict[str, Any]:
    q_map = {q["id"]: q for q in quiz.get("questions", [])}
    total_earned = 0.0
    total_max = 0.0
    obj_earned = 0.0
    obj_max = 0.0
    subj_earned = 0.0
    subj_max = 0.0

    sec_acc: dict[str, dict[str, float]] = {}
    tag_acc: dict[str, dict[str, float]] = {}
    wrong_four: list[dict[str, Any]] = []

    for item in graded_items:
        q = q_map.get(item["qid"], {})
        e = float(item.get("earned", 0))
        m = float(item.get("max_score", q.get("score", 0)))
        total_earned += e
        total_max += m
        if item.get("kind") == "objective":
            obj_earned += e
            obj_max += m
        else:
            subj_earned += e
            subj_max += m

        sec = q.get("section") or ("选择题" if item.get("kind") == "objective" else "大题")
        if sec not in sec_acc:
            sec_acc[sec] = {"earned": 0.0, "max": 0.0, "count": 0, "full": 0}
        sec_acc[sec]["earned"] += e
        sec_acc[sec]["max"] += m
        sec_acc[sec]["count"] += 1
        if e >= m and m > 0:
            sec_acc[sec]["full"] += 1

        for tag in q.get("tags") or []:
            if tag not in tag_acc:
                tag_acc[tag] = {"earned": 0.0, "max": 0.0, "missed": 0.0, "count": 0}
            tag_acc[tag]["earned"] += e
            tag_acc[tag]["max"] += m
            tag_acc[tag]["missed"] += max(0.0, m - e)
            tag_acc[tag]["count"] += 1

        if e < m:
            stem_short = re.sub(r"\s+", " ", q.get("stem", "")).strip()
            if len(stem_short) > 46:
                stem_short = stem_short[:46] + "…"
            wrong_four.append(
                {
                    "qid": item["qid"],
                    "section": sec,
                    "stem_short": stem_short,
                    "score_text": f"{_fmt_num(e)}/{_fmt_num(m)}",
                    "how_wrong": item.get("wrong_reason") or ("未作答" if item.get("status") == "unanswered" else "要点不全或答错"),
                    "how_to_fix": item.get("how_to_fix") or (item.get("explanation", "")[:68] if item.get("kind") == "objective" else "补全漏掉的采分点"),
                    "reason": "、".join(q.get("tags") or [sec]),
                }
            )

    section_stats = [
        {
            "section": sec,
            "earned": _fmt_num(v["earned"]),
            "max": _fmt_num(v["max"]),
            "count": int(v["count"]),
            "full": int(v["full"]),
            "pct": round(v["earned"] / v["max"] * 100, 1) if v["max"] > 0 else 0.0,
        }
        for sec, v in sec_acc.items()
    ]

    weak_tags = [
        {
            "tag": t,
            "earned": _fmt_num(v["earned"]),
            "max": _fmt_num(v["max"]),
            "missed": _fmt_num(v["missed"]),
            "pct": round(v["earned"] / v["max"] * 100, 1) if v["max"] > 0 else 0.0,
        }
        for t, v in tag_acc.items()
        if v["missed"] > 0
    ]
    weak_tags.sort(key=lambda x: (-float(x["missed"]), float(x["pct"])))

    return {
        "total_earned": _fmt_num(total_earned),
        "total_max": _fmt_num(total_max),
        "accuracy_pct": round(total_earned / total_max * 100, 1) if total_max > 0 else 0.0,
        "obj_earned": _fmt_num(obj_earned),
        "obj_max": _fmt_num(obj_max),
        "subj_earned": _fmt_num(subj_earned),
        "subj_max": _fmt_num(subj_max),
        "section_stats": section_stats,
        "weak_tags": weak_tags[:10],
        "wrong_four_elements": wrong_four,
    }


def compute_correction_summary(graded_items: list[dict[str, Any]]) -> dict[str, Any]:
    need_count = 0
    done_count = 0
    retrying_count = 0
    for it in graded_items or []:
        e = float(it.get("earned", 0))
        m = float(it.get("max_score", 0))
        if e < m:
            need_count += 1
            corr = it.get("correction") or {}
            st = str(corr.get("status") or "").strip().lower()
            if st == "corrected":
                done_count += 1
            elif st == "retrying":
                retrying_count += 1
    pending_count = max(0, need_count - done_count)
    pct = round(done_count / need_count * 100, 1) if need_count > 0 else 100.0
    return {
        "need_count": need_count,
        "done_count": done_count,
        "retrying_count": retrying_count,
        "pending_count": pending_count,
        "pct": pct,
        "all_done": need_count > 0 and done_count == need_count,
    }


def _fmt_num(v: float) -> int | float:
    r = round(float(v), 1)
    return int(r) if r.is_integer() else r


def _local_rule_summary(quiz: dict[str, Any], stats: dict[str, Any]) -> dict[str, Any]:
    pct = stats["accuracy_pct"]
    weak = [w["tag"] for w in stats["weak_tags"][:4]]
    wrong_cnt = len(stats["wrong_four_elements"])
    if pct >= 85:
        headline = f"整体掌握扎实（得分率 {pct}%），只需收口少数易混细节"
    elif pct >= 65:
        headline = f"基础框架已成型（得分率 {pct}%），重点补齐失分板块即可冲高分"
    else:
        headline = f"核心考点还有明显缺口（得分率 {pct}%），建议先过错题再刷第二轮"

    diag = (
        f"本次《{quiz.get('title', '')}》得分 {stats['total_earned']}/{stats['total_max']}（客观题 {stats['obj_earned']}/{stats['obj_max']}，大题 {stats['subj_earned']}/{stats['subj_max']}），共 {wrong_cnt} 题未拿满分。"
    )
    if weak:
        diag += f" 主要失分集中在：{'、'.join(weak)}。"

    actions = [
        f"立刻点「重做错题与失分题」，把这 {wrong_cnt} 道题再过一遍直到全对" if wrong_cnt else "本次已全满分，可切更高难度新题包继续巩固",
        f"针对薄弱标签（{'、'.join(weak[:3])}）回看对应速背讲义或课件原页" if weak else "考前快速翻一遍易混会议/概念对照表保持手感",
        "大题按「先给判断/破题 → 分点写硬史实或公式 → 一句话收束」默写骨架，避免漏采分点",
    ]
    pitfalls = [
        f"{w['qid']}：{w['how_wrong']}" for w in stats["wrong_four_elements"][:4]
    ]
    return {
        "source": "local",
        "headline": headline,
        "diagnosis": diag,
        "action_items": actions,
        "pitfalls": pitfalls,
    }


def generate_overall_summary(
    quiz: dict[str, Any],
    graded_items: list[dict[str, Any]],
    stats: dict[str, Any],
    config: dict[str, Any],
) -> dict[str, Any]:
    api_key = (config.get("api_key") or "").strip()
    if not api_key:
        return _local_rule_summary(quiz, stats)

    wrong_brief = "\n".join(
        f"- {w['qid']}（{w['section']}，得分 {w['score_text']}）：{w['how_wrong']} | 考点：{w['reason']}"
        for w in stats["wrong_four_elements"][:15]
    ) or "（全部满分，无错题）"
    weak_brief = "、".join(f"{w['tag']}(失{w['missed']}分)" for w in stats["weak_tags"][:6]) or "无明显薄弱点"

    system_prompt = (
        "你是直爽高效的高校备考教练。根据学生本次做题成绩与错题，给出一份简短、直击要害的考前复盘总结。\n"
        "要求：不说废话、不客套、不喊口号，只输出严格 JSON。"
    )
    user_prompt = (
        f"【试卷】{quiz.get('title')}（学科：{quiz.get('subject')}）\n"
        f"【总分】{stats['total_earned']}/{stats['total_max']}（得分率 {stats['accuracy_pct']}%）\n"
        f"【分项】客观题 {stats['obj_earned']}/{stats['obj_max']}；大题 {stats['subj_earned']}/{stats['subj_max']}\n"
        f"【薄弱标签】{weak_brief}\n"
        f"【错题与失分明细】\n{wrong_brief}\n\n"
        "请返回严格 JSON：\n"
        "{\n"
        '  "headline": "一句话定性本次表现（25字以内）",\n'
        '  "diagnosis": "2-3句直指核心失分规律的诊断",\n'
        '  "action_items": ["下一步立即能做的具体复习动作1", "动作2", "动作3"],\n'
        '  "pitfalls": ["易混避坑提醒1", "易混避坑提醒2"]\n'
        "}"
    )

    try:
        raw = _call_llm(
            system_prompt=system_prompt,
            user_text=user_prompt,
            image_paths=[],
            config=config,
            expect_json=True,
            timeout=40,
        )
        parsed = _extract_json_object(raw)
        return {
            "source": f"ai:{config.get('model', '')}",
            "headline": str(parsed.get("headline") or "").strip() or f"本次得分 {stats['total_earned']}/{stats['total_max']}",
            "diagnosis": str(parsed.get("diagnosis") or "").strip(),
            "action_items": [str(x).strip() for x in (parsed.get("action_items") or []) if str(x).strip()][:5],
            "pitfalls": [str(x).strip() for x in (parsed.get("pitfalls") or []) if str(x).strip()][:5],
        }
    except Exception:
        return _local_rule_summary(quiz, stats)


def export_review_markdown(quiz: dict[str, Any], attempt: dict[str, Any]) -> str:
    stats = attempt.get("stats") or {}
    summary = attempt.get("summary") or {}
    graded_items = attempt.get("graded_items") or []
    corr_summary = attempt.get("correction_summary") or compute_correction_summary(graded_items)
    created = attempt.get("created_at") or _dt.datetime.now().strftime("%Y-%m-%d %H:%M")
    subject = quiz.get("subject") or "通用"
    title = quiz.get("title") or "做题复盘"

    meta_line = (
        f"> **作答时间**：{created}｜**总分**：{stats.get('total_earned', 0)} / {stats.get('total_max', 0)}"
        f"（{stats.get('accuracy_pct', 0)}%）｜**客观题**：{stats.get('obj_earned', 0)}/{stats.get('obj_max', 0)}"
        f"｜**大题**：{stats.get('subj_earned', 0)}/{stats.get('subj_max', 0)}"
    )
    if corr_summary["need_count"] > 0:
        meta_line += f"｜**订正进度**：已订正 {corr_summary['done_count']}/{corr_summary['need_count']} 题"

    lines = [
        "---",
        "category: 刷题复盘",
        f"course: {subject}",
        f"created: {created[:10]}",
        "tags:",
        f"  - 学科/{subject}",
        "  - 错题复盘",
        "---",
        "",
        f"# 刷题复盘：{title}",
        "",
        meta_line,
        "",
        "## 一、总体诊断与行动项",
        "",
        f"- **结论**：{summary.get('headline', '')}",
        f"- **诊断**：{summary.get('diagnosis', '')}",
    ]
    for act in summary.get("action_items") or []:
        lines.append(f"- **行动**：{act}")
    if summary.get("pitfalls"):
        lines.append("")
        lines.append("### 考前易混避坑")
        for p in summary["pitfalls"]:
            lines.append(f"- {p}")

    corr_status_map: dict[str, str] = {}
    for it in graded_items:
        corr = it.get("correction") or {}
        st = str(corr.get("status") or "").strip().lower()
        if st == "corrected":
            corr_status_map[it["qid"]] = "已订正"
        elif st == "retrying":
            corr_status_map[it["qid"]] = "订正中"
        else:
            corr_status_map[it["qid"]] = "待订正"

    lines.extend(["", "## 二、错题复盘四要素表", ""])
    wrong_list = stats.get("wrong_four_elements") or []
    if wrong_list:
        lines.append("| 哪一题 | 得分 | 怎么错的 | 怎么改 | 原因/考点 | 订正状态 |")
        lines.append("|---|---|---|---|---|---|")
        for w in wrong_list:
            def _esc_cell(v: str) -> str:
                return str(v or "").replace("|", "\\|").replace("\n", " ")

            lines.append(
                f"| {_esc_cell(w['qid'])} {_esc_cell(w['stem_short'])} | {_esc_cell(w['score_text'])} | {_esc_cell(w['how_wrong'])} | {_esc_cell(w['how_to_fix'])} | {_esc_cell(w['reason'])} | {_esc_cell(corr_status_map.get(w['qid'], '待订正'))} |"
            )
    else:
        lines.append("本次全卷满分，暂无错题。")

    subj_items = [x for x in graded_items if x.get("kind") == "subjective"]
    if subj_items:
        lines.extend(["", "## 三、大题批改明细", ""])
        q_map = {q["id"]: q for q in quiz.get("questions", [])}
        for it in subj_items:
            q = q_map.get(it["qid"], {})
            lines.append(f"### {it['qid']}（{it.get('subtype', '大题')} · {it.get('earned', 0)}/{it.get('max_score', 0)} 分）")
            lines.append("")
            lines.append(f"- **题干**：{q.get('stem', '')}")
            if it.get("ocr_text"):
                lines.append(f"- **手写识别**：{it['ocr_text']}")
            if it.get("detailed_feedback"):
                lines.append(f"- **批改反馈**：{it['detailed_feedback']}")
            for rb in it.get("rubric_breakdown") or []:
                lines.append(f"  - [{rb.get('earned', 0)}/{rb.get('max', 0)}] {rb.get('point', '')}（{rb.get('comment', '')}）")
            lines.append("")

    corr_items = [x for x in graded_items if isinstance(x.get("correction"), dict) and x.get("correction")]
    if corr_items:
        sec_num = "四" if subj_items else "三"
        lines.extend(["", f"## {sec_num}、错题订正与反思记录", ""])
        for it in corr_items:
            corr = it["correction"]
            st_raw = str(corr.get("status") or "").strip().lower()
            st_label = "已订正" if st_raw == "corrected" else "订正中"
            updated_at = str(corr.get("updated_at") or "").strip()
            meta_head = f"{st_label} · {updated_at}" if updated_at else st_label
            lines.append(f"### {it['qid']}（{meta_head}）")
            lines.append("")
            r_tags = [str(t).strip() for t in (corr.get("reason_tags") or []) if str(t).strip()]
            if r_tags:
                lines.append(f"- **错因标签**：{'、'.join(r_tags)}")
            if it.get("kind") == "objective":
                ans = corr.get("answer")
                if isinstance(ans, list):
                    ans_text = "".join(str(x) for x in ans) if it.get("type") != "fill" else " / ".join(str(x) for x in ans)
                else:
                    ans_text = str(ans or "")
                if ans_text:
                    res_tag = "（正确）" if corr.get("correct") else "（仍需订正）"
                    lines.append(f"- **订正答案**：{ans_text} {res_tag}")
            else:
                parts: list[str] = []
                txt = str(corr.get("text") or "").strip()
                if txt:
                    parts.append(txt)
                p_list = corr.get("photos") or []
                if p_list:
                    parts.append(f"附订正照片 {len(p_list)} 张")
                if parts:
                    lines.append(f"- **订正答案**：{'；'.join(parts)}")
                if corr.get("graded_by"):
                    fb_parts: list[str] = []
                    if corr.get("graded_by") != "self" and corr.get("earned") is not None:
                        fb_parts.append(f"{corr.get('earned', 0)}/{corr.get('max_score', it.get('max_score', 0))} 分（{corr.get('graded_by')}）")
                    if corr.get("ocr_text"):
                        fb_parts.append(f"手写识别：{corr['ocr_text']}")
                    if corr.get("detailed_feedback"):
                        fb_parts.append(str(corr["detailed_feedback"]))
                    if fb_parts:
                        lines.append(f"- **订正评分与反馈**：{'｜'.join(fb_parts)}")
            note = str(corr.get("note") or "").strip()
            if note:
                lines.append(f"- **订正笔记**：{note}")
            lines.append("")

    return "\n".join(lines).strip() + "\n"


# ------------------------- Pre-Quiz Knowledge Guide -------------------------

def _strip_answer_spoilers(text: str) -> str:
    """Strip direct answer-letter/verdict prefixes so pre-quiz review teaches without spoiling."""
    s = str(text or "").strip()
    if not s:
        return ""
    s = re.sub(
        r"^(?:【解析】|解析[：:]\s*|答案[：:]\s*|参考答案[：:]\s*)?",
        "",
        s,
    ).strip()
    s = re.sub(
        r"^(?:本题|该题)?(?:正确)?答案(?:为|是|选)?\s*[A-H]+(?:[、,，\s]+[A-H]+)*[。，,、；;：:\s]*",
        "",
        s,
        flags=re.I,
    ).strip()
    s = re.sub(r"^选\s*[A-H]+[。，,、；;：:\s]*", "", s, flags=re.I).strip()
    s = re.sub(
        r"^(?:该说法|该观点|此说法|此观点|本题|判断)?(?:完全)?(?:正确|错误|不准确|片面)[。！!，,；;：:\s]*",
        "",
        s,
    ).strip()
    s = re.sub(r"[（(]\s*(?:选|答案)\s*[A-H]+\s*[）)]", "", s, flags=re.I)
    return s.strip()


def _pick_primary_group(q: dict[str, Any]) -> str:
    tags = [str(t).strip() for t in (q.get("tags") or []) if str(t).strip()]
    broad = [t for t in tags if not re.match(r"^提纲#\d+$", t)]
    if broad:
        return broad[0]
    if tags:
        return tags[0]
    sec = str(q.get("section") or "核心考点").strip()
    sec = re.sub(r"^[一二三四五六七八九十]+[、.．]\s*", "", sec)
    sec = re.sub(r"[（(].*?[）)]$", "", sec).strip()
    return sec or "核心考点"


def build_local_knowledge_guide(
    quiz: dict[str, Any],
    weak_tags: list[str] | None = None,
) -> dict[str, Any]:
    """Synthesize a structured, spoiler-free pre-quiz knowledge review with zero external dependencies."""
    qs = quiz.get("questions") or []
    weak_set = {str(t).strip() for t in (weak_tags or []) if str(t).strip()}
    total_score = sum(float(q.get("score") or 0) for q in qs) or 1.0
    obj_cnt = sum(1 for q in qs if q.get("type") != "subjective")
    subj_cnt = len(qs) - obj_cnt

    groups: dict[str, list[dict[str, Any]]] = {}
    for q in qs:
        g = _pick_primary_group(q)
        groups.setdefault(g, []).append(q)

    ordered = sorted(
        groups.items(),
        key=lambda kv: (
            -sum(float(x.get("score") or 0) for x in kv[1]),
            -len(kv[1]),
        ),
    )
    if len(ordered) > 8:
        top_groups = ordered[:7]
        rest_items: list[dict[str, Any]] = []
        for _, items in ordered[7:]:
            rest_items.extend(items)
        top_groups.append(("其他高频考点与综合应用", rest_items))
    else:
        top_groups = ordered

    sections: list[dict[str, Any]] = []
    pitfalls: list[str] = []
    seen_pitfalls: set[str] = set()

    for idx, (gname, items) in enumerate(top_groups, start=1):
        g_score = sum(float(x.get("score") or 0) for x in items)
        share = g_score / total_score
        all_g_tags = {str(t).strip() for x in items for t in (x.get("tags") or []) if str(t).strip()}
        is_weak = bool(all_g_tags & weak_set) or gname in weak_set
        importance = "high" if (share >= 0.25 or is_weak) else ("medium" if share >= 0.12 else "normal")

        kps: list[dict[str, Any]] = []
        seen_concepts: set[str] = set()
        for q in items:
            if len(kps) >= 10:
                break
            q_tags = [str(t).strip() for t in (q.get("tags") or []) if str(t).strip() and t != gname]
            concept = q_tags[0] if q_tags else (q.get("subtype") or q.get("section") or f"{gname}要点 {len(kps) + 1}")
            concept = re.sub(r"^[一二三四五六七八九十]+[、.．]\s*", "", str(concept)).strip()

            detail = ""
            bullets: list[str] = []
            tip = ""
            if q.get("type") == "subjective":
                rubric_pts = [str(r.get("point") or "").strip() for r in (q.get("rubric") or []) if isinstance(r, dict) and r.get("point")]
                if rubric_pts:
                    detail = f"主观大题（{q.get('subtype') or '综合题'}）核心采分维度："
                    bullets = rubric_pts[:6]
                elif q.get("hints"):
                    detail = str(q.get("hints")).strip()
                if q.get("hints") and rubric_pts:
                    tip = str(q.get("hints")).strip()
            else:
                exp = _strip_answer_spoilers(q.get("explanation") or "")
                if exp:
                    clean_exp = exp[:320] + ("…" if len(exp) > 320 else "")
                    parts = [p.strip() for p in re.split(r"[；;\n]+", clean_exp) if p.strip()]
                    if len(parts) >= 2:
                        detail = parts[0]
                        bullets = parts[1:5]
                    else:
                        detail = clean_exp
                elif q.get("hints"):
                    detail = str(q.get("hints")).strip()

            if not detail and not bullets:
                continue
            key_norm = f"{concept}|{detail[:24]}"
            if key_norm in seen_concepts:
                continue
            seen_concepts.add(key_norm)
            kps.append({"concept": concept, "detail": detail, "bullets": bullets, "formula": "", "tip": tip})

            if tip and tip not in seen_pitfalls and len(pitfalls) < 6:
                seen_pitfalls.add(tip)
                pitfalls.append(tip)

        if not kps:
            sub_tags = sorted(t for t in all_g_tags if t != gname)[:6]
            kps.append({
                "concept": f"{gname}核心范围",
                "detail": f"本模块共涉及 {len(items)} 道题" + (f"，重点涵盖：{'、'.join(sub_tags)}" if sub_tags else "，建议先回顾对应讲义的核心定义与常见表述。"),
                "bullets": [],
                "formula": "",
                "tip": "上次在此模块有失分，建议做题前重点过一遍。" if is_weak else "",
            })

        sub_preview = "、".join(sorted(t for t in all_g_tags if t != gname)[:5])
        sections.append({
            "id": f"sec_{idx}",
            "title": f"{idx}. {gname}",
            "tag": gname,
            "importance": importance,
            "lead": f"覆盖 {len(items)} 题（分值占比约 {round(share * 100)}%）" + (f" · 关联标签：{sub_preview}" if sub_preview else ""),
            "question_count": len(items),
            "key_points": kps,
        })

    if not pitfalls:
        pitfalls = [
            "审题时先圈出限定词（时间范围、正误要求、单选/多选），避免看错题干直接失分。",
            "概念辨析类题目注意区分易混定义、适用条件与因果顺序，不要只凭直觉秒选。",
        ]
    if weak_tags:
        pitfalls.insert(0, f"历史薄弱点预警：上次在「{'、'.join(weak_tags[:3])}」有失分，本轮先重点巩固这些模块。")

    exam_tips = []
    if obj_cnt:
        exam_tips.append(f"客观题共 {obj_cnt} 道：先快速拿下确定题，拿不准的先点「标记」最后回头核对。")
    if subj_cnt:
        exam_tips.append(f"主观大题共 {subj_cnt} 道：按采分点分条作答（结论/框架先行），支持敲字或手机扫码拍手写卷。")
    dur = int(quiz.get("duration_minutes") or 0)
    if dur > 0:
        exam_tips.append(f"本卷建议限时 {dur} 分钟，可在做题页顶部随时观察计时器控制节奏。")
    if not exam_tips:
        exam_tips.append("可打开「背诵自检模式」先默想要点再点开核对，状态就绪后即可开始刷题。")

    est_min = max(3, min(12, round(len(qs) / 6) + 2))
    title = quiz.get("title") or "本套试卷"
    return {
        "summary": f"本卷《{title}》共 {len(qs)} 题（客观 {obj_cnt} / 大题 {subj_cnt}），已自动按知识模块提炼出 {len(sections)} 组核心考点；点击「AI 深度梳理」可进一步升级为精讲版并永久保存。",
        "estimated_minutes": est_min,
        "source": "auto_local",
        "sections": sections,
        "pitfalls": pitfalls[:6],
        "exam_tips": exam_tips[:5],
    }


def generate_knowledge_guide(
    quiz: dict[str, Any],
    config: dict[str, Any],
    weak_tags: list[str] | None = None,
) -> dict[str, Any]:
    """Use configured LLM to generate a rich, textbook-grade, spoiler-free pre-quiz knowledge guide."""
    qs = quiz.get("questions") or []
    sections_seen: list[str] = []
    tag_counts: dict[str, int] = {}
    digest_lines: list[str] = []

    for q in qs[:80]:
        sec = str(q.get("section") or "").strip()
        if sec and sec not in sections_seen:
            sections_seen.append(sec)
        for t in (q.get("tags") or []):
            ts = str(t).strip()
            if ts:
                tag_counts[ts] = tag_counts.get(ts, 0) + 1
        rubric_str = "；".join(
            str(r.get("point") or "") for r in (q.get("rubric") or [])[:4] if isinstance(r, dict)
        )
        exp_clean = _strip_answer_spoilers(q.get("explanation") or "")[:180]
        stem_short = str(q.get("stem") or "").replace("\n", " ")[:110]
        tag_str = ",".join((q.get("tags") or [])[:3])
        piece = f"- [{q.get('type')}|{tag_str}] 考点片段：{stem_short}"
        if rubric_str:
            piece += f"｜采分维度：{rubric_str[:140]}"
        elif exp_clean:
            piece += f"｜原理：{exp_clean}"
        digest_lines.append(piece)

    top_tags = [k for k, _ in sorted(tag_counts.items(), key=lambda kv: -kv[1])[:20]]
    digest_text = "\n".join(digest_lines)
    if len(digest_text) > 11000:
        digest_text = digest_text[:11000] + "\n...（其余题目已省略）"

    system_prompt = (
        "你是一位擅长考前系统串讲的大学名师。请根据试卷涉及的知识点范围，"
        "为学生生成一份**详尽、系统、讲义级**的「考前知识点梳理」。\n"
        "硬性要求：\n"
        "1. 严禁剧透原题！绝对不要出现题号（如 Q1、第3题）或选项字母（如 选A、答案BD），只讲概念、原理、时间线、公式、术语对照、易混辨析和答题模板。\n"
        "2. 内容要充实详细、不能敷衍简略：分成 4-7 个逻辑清晰的知识模块，每个模块有导语 lead 和 4-7 条详尽要点（每条含原理说明 detail、3-6 条细化 bullets、必要的公式/模板 formula、避坑提示 tip）。\n"
        "3. 输出严格 JSON，不要包含 Markdown 代码块之外的多余解释。"
    )
    weak_note = f"\n【历史薄弱标签】{'、'.join(weak_tags[:6])}" if weak_tags else ""
    user_prompt = (
        f"【试卷标题】{quiz.get('title', '')}\n"
        f"【学科】{quiz.get('subject', '通用')}｜【阶段】{quiz.get('exam_type', '练习')}\n"
        f"【试卷说明】{quiz.get('description', '')}\n"
        f"【大题结构】{' / '.join(sections_seen[:8])}\n"
        f"【高频标签】{'、'.join(top_tags)}{weak_note}\n"
        f"【考点素材摘要】\n{digest_text}\n\n"
        "请返回严格 JSON：\n"
        "{\n"
        '  "summary": "2-3句概括本卷核心复习主线与高频命题思路",\n'
        '  "estimated_minutes": 10,\n'
        '  "sections": [\n'
        "    {\n"
        '      "title": "1. 模块标题",\n'
        '      "tag": "对应主标签（用于薄弱点匹配）",\n'
        '      "importance": "high 或 medium 或 normal",\n'
        '      "lead": "1-2句串联本模块脉络的导语",\n'
        '      "key_points": [\n'
        '        {"concept": "核心概念/公式/事件", "detail": "2-3句讲透原理与来龙去脉（不剧透选项）", "bullets": ["具体事实/术语/步骤1", "要点2", "要点3"], "formula": "公式/法语模板/对照表（可选）", "tip": "易混点或记忆口诀（可选）"}\n'
        "      ]\n"
        "    }\n"
        "  ],\n"
        '  "pitfalls": ["考前高频避坑提醒1", "避坑2", "避坑3", "避坑4"],\n'
        '  "exam_tips": ["本卷答题策略/大题得分框架1", "策略2", "策略3"]\n'
        "}"
    )

    raw = _call_llm(
        system_prompt=system_prompt,
        user_text=user_prompt,
        image_paths=[],
        config=config,
        expect_json=True,
        timeout=90,
    )
    parsed = _extract_json_object(raw)
    raw_secs = parsed.get("sections") or []
    sections: list[dict[str, Any]] = []
    for idx_s, sec in enumerate(raw_secs, start=1):
        if not isinstance(sec, dict):
            continue
        title = str(sec.get("title") or "").strip()
        imp = str(sec.get("importance") or "medium").strip().lower()
        if imp not in ("high", "medium", "normal"):
            imp = "medium"
        kps = []
        for kp in (sec.get("key_points") or []):
            if isinstance(kp, dict):
                c = str(kp.get("concept") or "").strip()
                d = str(kp.get("detail") or "").strip()
                t = str(kp.get("tip") or "").strip()
                f_str = str(kp.get("formula") or kp.get("template") or "").strip()
                buls = [str(b).strip() for b in (kp.get("bullets") or []) if str(b).strip()][:10]
                if c or d or buls:
                    kps.append({"concept": c or "核心要点", "detail": d or c, "bullets": buls, "formula": f_str, "tip": t})
        if title and kps:
            sections.append({
                "id": f"sec_{idx_s}",
                "title": title,
                "tag": str(sec.get("tag") or "").strip(),
                "importance": imp,
                "lead": str(sec.get("lead") or "").strip(),
                "key_points": kps[:10],
            })
    if not sections:
        raise RuntimeError("AI 返回的知识点结构不完整，请重试")

    try:
        est = max(2, min(30, int(parsed.get("estimated_minutes") or 5)))
    except (TypeError, ValueError):
        est = 5
    return {
        "summary": str(parsed.get("summary") or "").strip() or f"已由 AI 提炼《{quiz.get('title', '')}》的核心知识框架。",
        "estimated_minutes": est,
        "source": f"ai:{config.get('model', '')}",
        "sections": sections[:8],
        "pitfalls": [str(x).strip() for x in (parsed.get("pitfalls") or []) if str(x).strip()][:6],
        "exam_tips": [str(x).strip() for x in (parsed.get("exam_tips") or []) if str(x).strip()][:6],
    }
