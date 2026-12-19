# -*- coding: utf-8 -*-
"""Universal JSON & Markdown quiz importer producing schema_version=1 packs."""

from __future__ import annotations

import datetime as _dt
import hashlib
import json
import re
from typing import Any

PERIOD_MAP = {
    "p1": "新民主主义革命",
    "p2": "社会主义革命建设",
    "p3": "改革开放与理论",
    "p4": "新时代与百年总结",
}

LEGACY_SUBTYPE_MAP = {
    "judge": "辨析题",
    "essay": "论述题",
    "creative": "创意题",
    "short": "简答题",
    "calc": "计算题",
    "translate": "翻译题",
}


def _slug_id(title: str, fallback: str = "quiz") -> str:
    ascii_part = re.sub(r"[^a-zA-Z0-9]+", "_", title).strip("_").lower()
    digest = hashlib.md5(title.encode("utf-8")).hexdigest()[:8]
    if ascii_part:
        return f"{ascii_part[:28]}_{digest}"
    return f"{fallback}_{digest}"


def _clean_md_inline(text: str) -> str:
    return text.strip()


def _normalize_options(raw_opts: Any) -> list[dict[str, str]]:
    if isinstance(raw_opts, list):
        out = []
        for idx, item in enumerate(raw_opts):
            if isinstance(item, dict):
                key = str(item.get("key") or chr(65 + idx)).strip().upper()
                txt = str(item.get("text") or item.get("label") or "").strip()
                out.append({"key": key, "text": txt})
            else:
                out.append({"key": chr(65 + idx), "text": str(item).strip()})
        return out
    if isinstance(raw_opts, dict):
        return [
            {"key": str(k).strip().upper(), "text": str(v).strip()}
            for k, v in sorted(raw_opts.items(), key=lambda kv: str(kv[0]))
        ]
    return []


def _normalize_answer_list(ans: Any) -> list[str]:
    if ans is None:
        return []
    if isinstance(ans, list):
        out = []
        for a in ans:
            s = str(a).strip().upper()
            if s:
                out.append(s)
        return out
    s = str(ans).strip().upper()
    if not s:
        return []
    if re.fullmatch(r"[A-H]+", s):
        return list(s)
    parts = [p.strip().upper() for p in re.split(r"[,，、\s]+", s) if p.strip()]
    return parts


def _normalize_question(raw: dict[str, Any], index: int) -> dict[str, Any]:
    raw_type = str(raw.get("type", "single")).strip().lower()
    subtype = str(raw.get("subtype") or "").strip()

    if raw_type in ("single", "single_choice", "choice"):
        qtype = "single"
        default_score = 1
        default_section = "单项选择题"
    elif raw_type in ("multi", "multiple", "multi_choice"):
        qtype = "multi"
        default_score = 2
        default_section = "多项选择题"
    elif raw_type in ("true_false", "tf", "boolean"):
        qtype = "true_false"
        default_score = 1
        default_section = "判断题"
    elif raw_type in ("fill", "blank", "fill_blank"):
        qtype = "fill"
        default_score = 2
        default_section = "填空题"
    else:
        qtype = "subjective"
        if not subtype:
            subtype = LEGACY_SUBTYPE_MAP.get(raw_type, "大题")
        default_score = 5 if raw_type == "judge" else 15 if raw_type in ("essay", "creative") else 10
        default_section = subtype

    tags: list[str] = []
    if isinstance(raw.get("tags"), list):
        tags.extend(str(t).strip() for t in raw["tags"] if str(t).strip())
    if raw.get("period") and str(raw["period"]) in PERIOD_MAP:
        ptag = PERIOD_MAP[str(raw["period"])]
        if ptag not in tags:
            tags.append(ptag)
    if isinstance(raw.get("outline_ids"), list):
        for oid in raw["outline_ids"]:
            otag = f"提纲#{oid}"
            if otag not in tags:
                tags.append(otag)

    score = raw.get("score")
    try:
        score_val = float(score) if score is not None else float(default_score)
        if score_val.is_integer():
            score_val = int(score_val)
    except (TypeError, ValueError):
        score_val = default_score

    options = _normalize_options(raw.get("options"))
    if qtype == "true_false" and not options:
        options = [{"key": "T", "text": "正确"}, {"key": "F", "text": "错误"}]

    answer = _normalize_answer_list(raw.get("answer"))
    acceptable = raw.get("acceptable_answers")
    if qtype == "fill":
        if isinstance(acceptable, list):
            acceptable_answers = [str(x).strip() for x in acceptable if str(x).strip()]
        elif isinstance(raw.get("answer"), list):
            acceptable_answers = [str(x).strip() for x in raw["answer"] if str(x).strip()]
        elif raw.get("answer"):
            acceptable_answers = [str(raw["answer"]).strip()]
        else:
            acceptable_answers = []
    else:
        acceptable_answers = []

    rubric_out: list[dict[str, Any]] = []
    if isinstance(raw.get("rubric"), list):
        for r in raw["rubric"]:
            if isinstance(r, dict):
                pt = str(r.get("point") or "").strip()
                if not pt:
                    continue
                try:
                    sc = float(r.get("score", 0))
                    sc = int(sc) if sc.is_integer() else sc
                except (TypeError, ValueError):
                    sc = 0
                rubric_out.append({"point": pt, "score": sc})

    ref_ans = str(raw.get("reference_answer") or raw.get("reference") or "").strip()
    explanation = str(raw.get("explanation") or "").strip()
    hints = str(raw.get("hints") or "").strip()

    qid = str(raw.get("id") or f"Q{index}").strip()
    audio = str(raw.get("audio") or "").strip()
    audio_label = str(raw.get("audio_label") or "").strip()
    try:
        audio_max_plays = max(0, int(raw.get("audio_max_plays") or 0))
    except (TypeError, ValueError):
        audio_max_plays = 0
    q_obj: dict[str, Any] = {
        "id": qid,
        "type": qtype,
        "subtype": subtype if qtype == "subjective" else "",
        "section": str(raw.get("section") or default_section).strip(),
        "score": score_val,
        "tags": tags,
        "stem": str(raw.get("stem") or raw.get("question") or "").strip(),
        "options": options,
        "answer": answer,
        "acceptable_answers": acceptable_answers,
        "hints": hints,
        "rubric": rubric_out,
        "reference_answer": ref_ans,
        "explanation": explanation,
    }
    if audio:
        q_obj["audio"] = audio
        if audio_label:
            q_obj["audio_label"] = audio_label
        if audio_max_plays > 0:
            q_obj["audio_max_plays"] = audio_max_plays
    return q_obj


def infer_exam_type(title: str, desc: str = "", filename: str = "") -> str:
    combined = f"{title} {desc} {filename}".lower()
    if "期末" in combined:
        return "期末"
    if "月考" in combined:
        return "月考"
    if "期中" in combined:
        return "期中"
    if "随堂" in combined or "小测" in combined or "quiz" in combined:
        return "随堂测验"
    if "单元" in combined or re.search(r"第\s*\d+\s*[课章]", combined) or "ch." in combined:
        return "单元测试"
    if "模拟" in combined:
        return "模拟卷"
    return "专项练习"


def _normalize_knowledge_guide(raw: Any) -> dict[str, Any] | None:
    if not isinstance(raw, dict):
        return None
    raw_secs = raw.get("sections")
    if not isinstance(raw_secs, list) or not raw_secs:
        return None

    sections: list[dict[str, Any]] = []
    for idx, sec in enumerate(raw_secs):
        if not isinstance(sec, dict):
            continue
        title = str(sec.get("title") or "").strip()
        if not title:
            continue
        imp = str(sec.get("importance") or "medium").strip().lower()
        if imp not in ("high", "medium", "normal"):
            imp = "medium"
        sec_md = str(sec.get("markdown") or "").strip()
        raw_kps = sec.get("key_points") or []
        kps: list[dict[str, Any]] = []
        if isinstance(raw_kps, list):
            for kp in raw_kps:
                if isinstance(kp, dict):
                    concept = str(kp.get("concept") or kp.get("title") or "").strip()
                    detail = str(kp.get("detail") or kp.get("content") or "").strip()
                    tip = str(kp.get("tip") or "").strip()
                    formula = str(kp.get("formula") or kp.get("template") or "").strip()
                    bullets = [str(b).strip() for b in (kp.get("bullets") or []) if str(b).strip()][:12]
                    if concept or detail or bullets or formula:
                        kps.append({
                            "concept": concept or f"核心要点 {len(kps) + 1}",
                            "detail": detail,
                            "bullets": bullets,
                            "formula": formula,
                            "tip": tip,
                        })
                elif isinstance(kp, str) and kp.strip():
                    kps.append({"concept": f"要点 {len(kps) + 1}", "detail": kp.strip(), "bullets": [], "formula": "", "tip": ""})
        if not sec_md and not kps:
            continue
        sec_obj: dict[str, Any] = {
            "id": str(sec.get("id") or f"sec_{idx + 1}").strip(),
            "title": title,
            "tag": str(sec.get("tag") or "").strip(),
            "importance": imp,
            "lead": str(sec.get("lead") or "").strip(),
            "question_count": int(sec.get("question_count") or 0) if str(sec.get("question_count") or "0").isdigit() else 0,
            "key_points": kps[:12],
        }
        if sec_md:
            sec_obj["markdown"] = sec_md
            sec_obj["char_count"] = len(sec_md)
        sections.append(sec_obj)
    if not sections:
        return None

    try:
        est = max(1, min(90, int(raw.get("estimated_minutes") or 5)))
    except (TypeError, ValueError):
        est = 5
    pitfalls = [str(x).strip() for x in (raw.get("pitfalls") or []) if str(x).strip()][:10]
    exam_tips = [str(x).strip() for x in (raw.get("exam_tips") or []) if str(x).strip()][:10]
    out: dict[str, Any] = {
        "summary": str(raw.get("summary") or "").strip(),
        "estimated_minutes": est,
        "source": str(raw.get("source") or "curated").strip(),
        "sections": sections[:30],
        "pitfalls": pitfalls,
        "exam_tips": exam_tips,
    }
    if str(raw.get("intro_markdown") or "").strip():
        out["intro_markdown"] = str(raw["intro_markdown"]).strip()
    if str(raw.get("markdown") or "").strip():
        out["markdown"] = str(raw["markdown"]).strip()
    return out


def compute_quiz_stats(quiz: dict[str, Any]) -> dict[str, Any]:
    qs = quiz.get("questions", [])
    obj = [q for q in qs if q.get("type") != "subjective"]
    subj = [q for q in qs if q.get("type") == "subjective"]
    total_score = sum(float(q.get("score", 0)) for q in qs)
    if total_score.is_integer():
        total_score = int(total_score)
    by_type: dict[str, int] = {}
    for q in qs:
        label = q.get("subtype") if q.get("type") == "subjective" and q.get("subtype") else q.get("type", "other")
        by_type[label] = by_type.get(label, 0) + 1
    return {
        "total_count": len(qs),
        "objective_count": len(obj),
        "subjective_count": len(subj),
        "total_score": total_score,
        "by_type": by_type,
    }


def normalize_quiz_json(data: Any, filename_hint: str = "") -> tuple[dict[str, Any], list[str]]:
    """Normalize standard v1 JSON or legacy quiz bank JSON into schema_version=1."""
    warnings: list[str] = []
    base_name = re.sub(r"\.(quiz\.)?json$", "", filename_hint or "导入题包", flags=re.I).strip()

    if isinstance(data, list):
        questions = [_normalize_question(item, i + 1) for i, item in enumerate(data) if isinstance(item, dict)]
        title = base_name or "导入题库"
        quiz = {
            "schema_version": 1,
            "id": _slug_id(title),
            "title": title,
            "subject": "通用",
            "exam_type": infer_exam_type(title, "", filename_hint),
            "description": f"由 JSON 数组导入（共 {len(questions)} 题）",
            "duration_minutes": 0,
            "created_at": _dt.date.today().isoformat(),
            "source": filename_hint,
            "questions": questions,
        }
        return quiz, warnings

    if not isinstance(data, dict):
        raise ValueError("JSON 根节点必须是对象或题目数组")

    raw_questions: list[dict[str, Any]] = []
    if isinstance(data.get("questions"), list):
        raw_questions = [q for q in data["questions"] if isinstance(q, dict)]
    elif isinstance(data.get("objective"), list) or isinstance(data.get("subjective"), list):
        raw_questions.extend(q for q in (data.get("objective") or []) if isinstance(q, dict))
        raw_questions.extend(q for q in (data.get("subjective") or []) if isinstance(q, dict))
    else:
        raise ValueError("JSON 中未找到 questions 或 objective/subjective 题目列表")

    questions = [_normalize_question(q, i + 1) for i, q in enumerate(raw_questions)]
    if not questions:
        raise ValueError("题包中没有解析到任何题目")

    title = str(data.get("title") or base_name or "导入试卷").strip()
    qid = str(data.get("id") or _slug_id(title)).strip()
    qid = re.sub(r"[^a-zA-Z0-9_\-]", "_", qid) or _slug_id(title)
    subject = str(data.get("subject") or data.get("course") or "通用").strip()
    desc = str(data.get("description") or "").strip()
    exam_type = str(data.get("exam_type") or "").strip() or infer_exam_type(title, desc, filename_hint)
    try:
        duration = int(data.get("duration_minutes") or 0)
    except (TypeError, ValueError):
        duration = 0

    for q in questions:
        if not q["stem"]:
            warnings.append(f"题目 {q['id']} 缺少题干")
        if q["type"] in ("single", "multi", "true_false") and not q["answer"]:
            warnings.append(f"选择题 {q['id']} 缺少标准答案")

    quiz = {
        "schema_version": 1,
        "id": qid,
        "title": title,
        "subject": subject,
        "exam_type": exam_type,
        "description": desc or f"共 {len(questions)} 题",
        "duration_minutes": duration,
        "created_at": str(data.get("created_at") or _dt.date.today().isoformat()),
        "source": str(data.get("source") or filename_hint),
        "questions": questions,
    }
    kg = _normalize_knowledge_guide(data.get("knowledge_guide"))
    if kg:
        quiz["knowledge_guide"] = kg
    return quiz, warnings


# ------------------------- Markdown Exam Parser -------------------------

def _parse_frontmatter(md_text: str) -> tuple[dict[str, str], str]:
    m = re.match(r"^\s*---\s*\r?\n(.*?)\r?\n---\s*\r?\n", md_text, flags=re.S)
    if not m:
        return {}, md_text
    meta: dict[str, str] = {}
    for line in m.group(1).splitlines():
        kv = re.match(r"^\s*([a-zA-Z0-9_\-]+)\s*:\s*(.+?)\s*$", line)
        if kv:
            meta[kv.group(1).strip().lower()] = kv.group(2).strip().strip('"').strip("'")
    return meta, md_text[m.end() :]


def _infer_section_meta(heading: str) -> tuple[str, str, float]:
    h = heading.strip()
    per_score: float = 0.0
    m_per = re.search(r"每题\s*(\d+(?:\.\d+)?)\s*分", h)
    m_total = re.search(r"共\s*(\d+(?:\.\d+)?)\s*分", h)
    m_cnt = re.search(r"共\s*(\d+)\s*题", h)
    if m_per:
        per_score = float(m_per.group(1))
    elif m_total and m_cnt and int(m_cnt.group(1)) > 0:
        per_score = float(m_total.group(1)) / int(m_cnt.group(1))
    elif m_total:
        per_score = float(m_total.group(1))

    if "多选" in h or "多项选择" in h:
        return "multi", "", per_score or 2.0
    if "单选" in h or "单项选择" in h or "选择题" in h:
        return "single", "", per_score or 1.0
    if "判断" in h:
        return "true_false", "", per_score or 1.0
    if "填空" in h:
        return "fill", "", per_score or 2.0

    # Subjective subtypes
    for kw, sub in (
        ("辨析", "辨析题"),
        ("论述", "论述题"),
        ("创意", "创意题"),
        ("计算", "计算题"),
        ("证明", "证明题"),
        ("翻译", "翻译题"),
        ("简答", "简答题"),
        ("材料", "材料分析题"),
        ("大题", "大题"),
    ):
        if kw in h:
            default_s = 5.0 if kw == "辨析" else 15.0 if kw in ("论述", "创意") else 10.0
            return "subjective", sub, per_score or default_s
    return "subjective", "大题", per_score or 10.0


def _extract_tags_from_bracket(text: str) -> list[str]:
    tags: list[str] = []
    for m in re.finditer(r"`?\[([^\]]+)\]`?", text):
        inner = m.group(1)
        for num in re.findall(r"#(\d+)", inner):
            t = f"提纲#{num}"
            if t not in tags:
                tags.append(t)
    return tags


def _parse_answer_tables(ans_text: str) -> dict[int, list[str]]:
    """Parse markdown tables like | 题号 | 1 | 2 | ... and | 答案 | **B** | ..."""
    answers: dict[int, list[str]] = {}
    lines = ans_text.splitlines()
    i = 0
    while i < len(lines):
        if lines[i].strip().startswith("|"):
            tbl = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                tbl.append(cells)
                i += 1
            # Drop separator row
            tbl = [r for r in tbl if not all(re.match(r"^:?-{2,}:?$", c) for c in r)]
            if len(tbl) >= 2 and ("题号" in tbl[0][0] or re.fullmatch(r"\d+", tbl[0][1] if len(tbl[0]) > 1 else "")):
                nums = tbl[0][1:]
                vals = tbl[1][1:]
                for n_str, v_str in zip(nums, vals):
                    nm = re.search(r"\d+", n_str)
                    if not nm:
                        continue
                    qnum = int(nm.group(0))
                    clean_v = re.sub(r"[*`_\s]", "", v_str).upper()
                    if clean_v:
                        answers[qnum] = list(clean_v) if re.fullmatch(r"[A-H]+", clean_v) else [clean_v]
            continue
        i += 1
    return answers


def _extract_rubric_from_block(block_text: str) -> list[dict[str, Any]]:
    rubric: list[dict[str, Any]] = []
    # Pattern 1: "- **判断（1 分）**：..." or "- **核心纠偏（3 分）**：..."
    for line in block_text.splitlines():
        s = line.strip()
        if not s.startswith("- "):
            continue
        m = re.match(r"^-\s+\*{0,2}([^*（(]+?)[（(]\s*(\d+(?:\.\d+)?)\s*分\s*[）)]\*{0,2}\s*[：:]\s*(.*)$", s)
        if m:
            label = m.group(1).strip()
            sc = float(m.group(2))
            sc = int(sc) if sc.is_integer() else sc
            detail = m.group(3).strip()
            pt = f"{label}：{detail}" if detail else label
            rubric.append({"point": pt, "score": sc})
    if rubric:
        return rubric

    # Pattern 2: "- **采分结构**：破题定调（2 分）＋ 四个历史时期史论结合（9 分，...）＋ 现实联系（4 分）"
    m_struct = re.search(r"采分结构\*{0,2}\s*[：:]\s*(.+)", block_text)
    if m_struct:
        parts = re.split(r"[＋+]", m_struct.group(1))
        for p in parts:
            pm = re.search(r"(.+?)[（(]\s*(\d+(?:\.\d+)?)\s*分", p)
            if pm:
                sc = float(pm.group(2))
                sc = int(sc) if sc.is_integer() else sc
                rubric.append({"point": pm.group(1).strip(" 。，；"), "score": sc})
    return rubric


def parse_quiz_markdown(md_text: str, filename_hint: str = "") -> tuple[dict[str, Any], list[str]]:
    """Parse structured Markdown exam/practice paper into schema_version=1 quiz pack."""
    warnings: list[str] = []
    meta, body = _parse_frontmatter(md_text)

    # Extract title
    m_title = re.search(r"^#\s+(.+)$", body, flags=re.M)
    base_name = re.sub(r"\.md$", "", filename_hint or "Markdown 导入试卷", flags=re.I).strip()
    title = m_title.group(1).strip() if m_title else (meta.get("title") or base_name)
    subject = meta.get("course") or meta.get("subject") or ("思政课" if "史论" in title or "思政" in title else "通用")

    duration = 0
    m_dur = re.search(r"考试时间\*{0,2}\s*[：:]\s*(\d+)\s*分钟", body)
    if m_dur:
        duration = int(m_dur.group(1))

    # Split question section and answer section
    ans_split = re.search(r"^#{1,2}\s*(?:参考答案|答案与解析|参考答案与详细解析).*$", body, flags=re.M)
    if ans_split:
        q_part = body[: ans_split.start()]
        a_part = body[ans_split.start() :]
    else:
        q_part = body
        a_part = ""

    # Parse questions from q_part
    questions_by_num: dict[int, dict[str, Any]] = {}
    ordered_nums: list[int] = []
    cur_section = "题目"
    cur_type = "single"
    cur_subtype = ""
    cur_score: float = 1.0
    cur_qnum: int | None = None

    for raw_line in q_part.splitlines():
        line = raw_line.rstrip()
        s = line.strip()

        # Section heading
        m_sec = re.match(r"^##\s+(.+)$", s)
        if m_sec:
            cur_section = re.sub(r"[（(].*?[）)]$", "", m_sec.group(1)).strip()
            cur_type, cur_subtype, cur_score = _infer_section_meta(m_sec.group(1))
            cur_qnum = None
            continue

        # Ignore top-level H1, tables, hr, answer blanks, quote hints before questions
        if s.startswith("# ") or s == "---" or s.startswith("|"):
            continue
        if re.match(r"^答\s*[：:]\s*[_＿\s]*$", s):
            continue
        if s.startswith(">") and ("手写答题区" in s or "作答提示" in s or "考试时间" in s or "题型分布" in s or "每题至少" in s or "要求：先明确" in s):
            continue

        # New question start: "**1.** ..." or "1. ..." or "### 1. ..."
        m_q = re.match(r"^(?:###\s+)?\*{0,2}(\d+)\s*[.、]\*{0,2}\s+(.+)$", s)
        if m_q and not re.match(r"^[-*]\s+", s):
            qnum = int(m_q.group(1))
            stem = m_q.group(2).strip()
            sc = int(cur_score) if float(cur_score).is_integer() else cur_score
            questions_by_num[qnum] = {
                "id": f"Q{qnum}",
                "type": cur_type,
                "subtype": cur_subtype if cur_type == "subjective" else "",
                "section": cur_section,
                "score": sc,
                "tags": [],
                "stem": stem,
                "options": [],
                "answer": [],
                "acceptable_answers": [],
                "hints": "",
                "rubric": [],
                "reference_answer": "",
                "explanation": "",
            }
            ordered_nums.append(qnum)
            cur_qnum = qnum
            continue

        if cur_qnum is None:
            continue

        qobj = questions_by_num[cur_qnum]

        # Option line: "- A. ..." or "A. ..." or "A、..."
        m_opt = re.match(r"^(?:[-*]\s+)?([A-H])\s*[.、:：]\s*(.+)$", s)
        if m_opt and qobj["type"] in ("single", "multi", "true_false"):
            qobj["options"].append({"key": m_opt.group(1).upper(), "text": m_opt.group(2).strip()})
            continue

        # Inline answer / explanation (for simple markdown quizzes without separate answer section)
        m_in_ans = re.match(r"^(?:>\s*)?\*{0,2}(?:参考)?答案\*{0,2}\s*[：:]\s*(.+)$", s)
        if m_in_ans:
            val = m_in_ans.group(1).strip()
            if qobj["type"] in ("single", "multi", "true_false"):
                qobj["answer"] = _normalize_answer_list(re.sub(r"[*`]", "", val))
            elif qobj["type"] == "fill":
                qobj["acceptable_answers"] = [v.strip() for v in re.split(r"[；;|/]", val) if v.strip()]
            else:
                qobj["reference_answer"] = val
            continue

        m_in_exp = re.match(r"^(?:>\s*)?\*{0,2}解析\*{0,2}\s*[：:]\s*(.+)$", s)
        if m_in_exp:
            qobj["explanation"] = m_in_exp.group(1).strip()
            continue

        # Additional stem paragraph (e.g. "要求：包含...")
        if s and not s.startswith(">"):
            qobj["stem"] = (qobj["stem"] + "\n" + s).strip()

    # Parse answer section if present
    if a_part:
        table_ans = _parse_answer_tables(a_part)
        for qnum, ans_list in table_ans.items():
            if qnum in questions_by_num and not questions_by_num[qnum]["answer"]:
                questions_by_num[qnum]["answer"] = ans_list

        # Split answer section into blocks by section or numbered items
        lines_a = a_part.splitlines()
        cur_subj_num: int | None = None
        subj_buffers: dict[int, list[str]] = {}

        for raw_line in lines_a:
            s = raw_line.strip()
            if s.startswith("## 关联导航") or s == "---":
                cur_subj_num = None
                continue
            if s.startswith("#") or s.startswith("|"):
                cur_subj_num = None
                continue

            # Objective explanation line: "1. **B** `[提纲 #8]`：..."
            m_obj_exp = re.match(r"^(\d+)\s*[.、]\s*\*{0,2}([A-H]{1,6})\*{0,2}\s*(.*)$", s)
            if m_obj_exp:
                qnum = int(m_obj_exp.group(1))
                if qnum in questions_by_num and questions_by_num[qnum]["type"] in ("single", "multi", "true_false"):
                    cur_subj_num = None
                    ans_letters = list(m_obj_exp.group(2).upper())
                    rest = m_obj_exp.group(3).strip()
                    qobj = questions_by_num[qnum]
                    qobj["answer"] = ans_letters
                    for t in _extract_tags_from_bracket(rest):
                        if t not in qobj["tags"]:
                            qobj["tags"].append(t)
                    rest_clean = re.sub(r"^`?\[[^\]]+\]`?\s*[：:]?\s*", "", rest).strip()
                    qobj["explanation"] = rest_clean
                    continue

            # Subjective answer header: "**16. 参考答案与采分点** `[提纲 #31/#40]`" or "**16.** ..."
            m_subj_hdr = re.match(r"^\*{0,2}(\d+)\s*[.、]\s*([^\n]+)$", s)
            if m_subj_hdr:
                qnum = int(m_subj_hdr.group(1))
                if qnum in questions_by_num and questions_by_num[qnum]["type"] == "subjective":
                    cur_subj_num = qnum
                    subj_buffers[qnum] = []
                    for t in _extract_tags_from_bracket(m_subj_hdr.group(2)):
                        if t not in questions_by_num[qnum]["tags"]:
                            questions_by_num[qnum]["tags"].append(t)
                    continue

            if cur_subj_num is not None:
                subj_buffers[cur_subj_num].append(raw_line.rstrip())

        for qnum, buf in subj_buffers.items():
            full_ref = "\n".join(buf).strip()
            qobj = questions_by_num[qnum]
            qobj["reference_answer"] = full_ref
            rubric = _extract_rubric_from_block(full_ref)
            if rubric:
                qobj["rubric"] = rubric

    questions = [questions_by_num[n] for n in ordered_nums]
    if not questions:
        raise ValueError("未能从 Markdown 中识别出题目，请检查是否包含编号题干（如 1. 或 **1.**）")

    for q in questions:
        if q["type"] in ("single", "multi", "true_false") and not q["answer"]:
            warnings.append(f"题 {q['id']} 未识别到标准答案")
        if q["type"] == "subjective" and not q["reference_answer"]:
            warnings.append(f"大题 {q['id']} 未识别到参考答案（AI 仍可根据题干批改）")

    exam_type = meta.get("exam_type") or infer_exam_type(title, "", filename_hint)
    stats = compute_quiz_stats({"questions": questions})
    quiz = {
        "schema_version": 1,
        "id": _slug_id(title, fallback="md_quiz"),
        "title": title,
        "subject": subject,
        "exam_type": exam_type,
        "description": f"由 Markdown 导入：共 {stats['total_count']} 题（客观 {stats['objective_count']} + 大题 {stats['subjective_count']}，总分 {stats['total_score']} 分）",
        "duration_minutes": duration,
        "created_at": _dt.date.today().isoformat(),
        "source": filename_hint,
        "questions": questions,
    }
    return quiz, warnings


def parse_import_payload(content: str, filename_hint: str = "") -> tuple[dict[str, Any], list[str]]:
    """Auto-detect JSON vs Markdown and parse into schema_version=1 quiz pack."""
    stripped = content.strip()
    if not stripped:
        raise ValueError("导入内容为空")
    looks_json = stripped.startswith("{") or stripped.startswith("[") or filename_hint.lower().endswith(".json")
    if looks_json:
        try:
            obj = json.loads(stripped)
            return normalize_quiz_json(obj, filename_hint=filename_hint)
        except json.JSONDecodeError as exc:
            if filename_hint.lower().endswith(".json"):
                raise ValueError(f"JSON 格式有误：{exc}") from exc
    return parse_quiz_markdown(stripped, filename_hint=filename_hint)


# ------------------------- Knowledge Guide Importer -------------------------

def _infer_subject_from_text(title: str, meta: dict[str, str], filename_hint: str = "") -> str:
    explicit = str(meta.get("course") or meta.get("subject") or "").strip()
    if explicit:
        return explicit
    comb = f"{title} {filename_hint}".lower()
    if "思政" in comb or "史论" in comb or "marx" in comb or "党史" in comb:
        return "思政课"
    if "数学法语" in comb or "flemaths" in comb or "chap" in comb or "实函数" in comb or "量词" in comb:
        return "数学法语"
    if "几何光学" in comb or "optique" in comb or "透镜" in comb:
        return "几何光学"
    if "英语" in comb or "english" in comb or "ted" in comb or "banked cloze" in comb:
        return "综合英语"
    if "法语" in comb or "en route" in comb or "français" in comb:
        return "法语"
    return "通用"


def _strip_obsidian_nav_footer(body: str) -> str:
    # Remove trailing Obsidian "## 关联导航" / wiki-link footer if present
    cleaned = re.sub(r"\n+---\s*\n+##\s*关联导航[\s\S]*$", "", body).strip()
    cleaned = re.sub(r"\n+##\s*关联导航[\s\S]*$", "", cleaned).strip()
    return cleaned


def _split_md_by_level(text: str, hashes: str) -> tuple[str, list[tuple[str, str]]]:
    """Split Markdown by heading prefix (e.g. '##' or '###'), respecting fenced code blocks."""
    prefix = hashes + " "
    preamble_lines: list[str] = []
    blocks: list[tuple[str, list[str]]] = []
    in_code = False
    cur_title: str | None = None
    cur_lines: list[str] = []

    for line in text.splitlines():
        s = line.strip()
        if s.startswith("```"):
            in_code = not in_code
        if not in_code and line.startswith(prefix) and not line.startswith(hashes + "#"):
            if cur_title is not None:
                blocks.append((cur_title, cur_lines))
            cur_title = line[len(prefix) :].strip()
            cur_lines = []
        else:
            if cur_title is None:
                preamble_lines.append(line)
            else:
                cur_lines.append(line)
    if cur_title is not None:
        blocks.append((cur_title, cur_lines))

    return "\n".join(preamble_lines).strip(), [(t, "\n".join(ls).strip()) for t, ls in blocks]


def _infer_section_tag(sec_title: str) -> str:
    t = sec_title
    for kw, tag in (
        ("新民主主义革命", "新民主主义革命"),
        ("社会主义革命", "社会主义革命建设"),
        ("改革开放", "改革开放与理论"),
        ("新时代", "新时代与百年总结"),
        ("Ch.6", "Ch.6"),
        ("Ch.7", "Ch.7"),
        ("第 7 课", "Ch.7"),
        ("逻辑", "Ch.7"),
        ("Ch.8", "Ch.8"),
        ("第 8 课", "Ch.8"),
        ("实函数", "Ch.8"),
        ("术语", "术语"),
        ("读法", "读法"),
        ("模板", "格式骨架"),
        ("TED", "TED"),
        ("词形变化", "词形变化"),
    ):
        if kw in t:
            return tag
    clean = re.sub(r"^[一二三四五六七八九十0-9]+[.、．\s]+", "", t)
    clean = re.sub(r"[（(].*?[）)]", "", clean).strip()
    return clean[:16]


def _plain_summary_excerpt(md_text: str, max_len: int = 180) -> str:
    s = re.sub(r"```[\s\S]*?```", " ", md_text)
    s = re.sub(r"^#{1,6}\s+", "", s, flags=re.M)
    s = re.sub(r"^>\s*", "", s, flags=re.M)
    s = re.sub(r"[*_`~|]+", "", s)
    s = re.sub(r"\s+", " ", s).strip()
    return (s[:max_len] + "…") if len(s) > max_len else s


def parse_knowledge_guide_payload(
    raw_text: str,
    filename_hint: str = "",
) -> tuple[dict[str, Any], list[str]]:
    """Parse detailed Markdown (.md/.txt) or JSON (.guide.json) into a structured knowledge guide."""
    warnings: list[str] = []
    stripped = (raw_text or "").lstrip("\ufeff").strip()
    if not stripped:
        raise ValueError("导入内容为空")

    base_name = re.sub(r"\.(guide\.)?(json|md|txt)$", "", filename_hint or "详细复习梳理", flags=re.I).strip()

    # 1. JSON format
    if stripped.startswith("{") or filename_hint.lower().endswith(".json"):
        try:
            obj = json.loads(stripped)
        except json.JSONDecodeError as exc:
            if filename_hint.lower().endswith(".json"):
                raise ValueError(f"JSON 格式有误：{exc}") from exc
            obj = None
        if isinstance(obj, dict):
            if isinstance(obj.get("questions"), list) and obj["questions"] and obj.get("type") != "knowledge_guide":
                # If user passed a quiz JSON that has an embedded knowledge_guide, extract it
                embedded = _normalize_knowledge_guide(obj.get("knowledge_guide"))
                if not embedded:
                    raise ValueError("这是一个试卷 JSON，请切换到「导入试卷」模式导入")
                title = str(obj.get("title") or base_name).strip()
                guide = {
                    "schema_version": 1,
                    "type": "knowledge_guide",
                    "id": _slug_id(title, fallback="guide"),
                    "title": f"{title} · 知识点梳理",
                    "subject": str(obj.get("subject") or "通用").strip(),
                    "exam_type": str(obj.get("exam_type") or infer_exam_type(title)).strip(),
                    "created_at": _dt.date.today().isoformat(),
                    "linked_quiz_ids": [str(obj["id"])] if obj.get("id") else [],
                    **embedded,
                }
                return guide, warnings

            # Standalone guide JSON (either with markdown or sections)
            if str(obj.get("markdown") or "").strip() and not obj.get("sections"):
                md_guide, w2 = parse_knowledge_guide_payload(str(obj["markdown"]), filename_hint=filename_hint)
                md_guide["id"] = str(obj.get("id") or md_guide["id"]).strip()
                md_guide["title"] = str(obj.get("title") or md_guide["title"]).strip()
                md_guide["subject"] = str(obj.get("subject") or md_guide["subject"]).strip()
                md_guide["exam_type"] = str(obj.get("exam_type") or md_guide["exam_type"]).strip()
                md_guide["linked_quiz_ids"] = [str(x) for x in (obj.get("linked_quiz_ids") or []) if str(x).strip()]
                md_guide["source"] = str(obj.get("source") or "imported_json").strip()
                return md_guide, w2

            norm = _normalize_knowledge_guide(obj)
            if not norm:
                raise ValueError("JSON 中未找到有效的 sections 或 markdown 字段")
            title = str(obj.get("title") or base_name or "详细复习知识点梳理").strip()
            guide = {
                "schema_version": 1,
                "type": "knowledge_guide",
                "id": re.sub(r"[^a-zA-Z0-9_\-]", "_", str(obj.get("id") or _slug_id(title, fallback="guide"))),
                "title": title,
                "subject": str(obj.get("subject") or "通用").strip(),
                "exam_type": str(obj.get("exam_type") or infer_exam_type(title, norm.get("summary", ""))).strip(),
                "created_at": str(obj.get("created_at") or _dt.date.today().isoformat()),
                "linked_quiz_ids": [str(x) for x in (obj.get("linked_quiz_ids") or []) if str(x).strip()],
                **norm,
                "source": str(obj.get("source") or "imported_json").strip(),
            }
            return guide, warnings

    # 2. Markdown format
    meta, body = _parse_frontmatter(stripped)
    body = _strip_obsidian_nav_footer(body)

    # Extract first H1 title and remove it from body
    m_h1 = re.search(r"^#\s+(.+)$", body, flags=re.M)
    if m_h1:
        title = m_h1.group(1).strip()
        body_no_h1 = (body[: m_h1.start()] + body[m_h1.end() :]).strip()
    else:
        title = meta.get("title") or base_name or "详细复习知识点梳理"
        body_no_h1 = body

    subject = _infer_subject_from_text(title, meta, filename_hint)
    exam_type = meta.get("exam_type") or infer_exam_type(title, meta.get("category", ""), filename_hint)

    intro_md, h2_blocks = _split_md_by_level(body_no_h1, "##")
    intro_md = re.sub(r"^\s*---\s*$", "", intro_md, flags=re.M).strip()

    sections: list[dict[str, Any]] = []
    if h2_blocks:
        for h2_title, h2_content in h2_blocks:
            h2_clean = re.sub(r"^\s*---\s*$", "", h2_content, flags=re.M).strip()
            if not h2_clean:
                continue
            # If a large H2 container wraps multiple H3 chapters (e.g. "第一部分：60条提纲"), split at H3 for better chapter cards
            h3_pre, h3_blocks = _split_md_by_level(h2_clean, "###")
            if len(h3_blocks) >= 2 and len(h2_clean) > 2200:
                for idx3, (h3_title, h3_content) in enumerate(h3_blocks):
                    sec_body = h3_content
                    if idx3 == 0 and h3_pre:
                        sec_body = f"{h3_pre}\n\n{h3_content}".strip()
                    sec_body = re.sub(r"^\s*---\s*$", "", sec_body, flags=re.M).strip()
                    if not sec_body:
                        continue
                    sections.append({
                        "id": f"sec_{len(sections) + 1}",
                        "title": h3_title,
                        "tag": _infer_section_tag(h3_title),
                        "importance": "high" if len(sec_body) > 1500 else "medium",
                        "lead": "",
                        "markdown": sec_body,
                        "char_count": len(sec_body),
                        "key_points": [],
                    })
            else:
                sections.append({
                    "id": f"sec_{len(sections) + 1}",
                    "title": h2_title,
                    "tag": _infer_section_tag(h2_title),
                    "importance": "high" if len(h2_clean) > 1500 else "medium",
                    "lead": "",
                    "markdown": h2_clean,
                    "char_count": len(h2_clean),
                    "key_points": [],
                })
    else:
        intro3, h3_blocks = _split_md_by_level(body_no_h1, "###")
        if h3_blocks:
            intro_md = re.sub(r"^\s*---\s*$", "", intro3, flags=re.M).strip()
            for h3_title, h3_content in h3_blocks:
                sec_body = re.sub(r"^\s*---\s*$", "", h3_content, flags=re.M).strip()
                if not sec_body:
                    continue
                sections.append({
                    "id": f"sec_{len(sections) + 1}",
                    "title": h3_title,
                    "tag": _infer_section_tag(h3_title),
                    "importance": "high",
                    "lead": "",
                    "markdown": sec_body,
                    "char_count": len(sec_body),
                    "key_points": [],
                })
        else:
            sections.append({
                "id": "sec_1",
                "title": "完整知识点梳理",
                "tag": subject,
                "importance": "high",
                "lead": "",
                "markdown": body_no_h1,
                "char_count": len(body_no_h1),
                "key_points": [],
            })

    total_chars = sum(s.get("char_count", 0) for s in sections) + len(intro_md)
    est_min = max(3, min(45, round(total_chars / 600)))
    summary = _plain_summary_excerpt(intro_md or (sections[0]["markdown"] if sections else title), max_len=160)

    guide = {
        "schema_version": 1,
        "type": "knowledge_guide",
        "id": _slug_id(title, fallback="guide"),
        "title": title,
        "subject": subject,
        "exam_type": exam_type,
        "summary": summary,
        "estimated_minutes": est_min,
        "source": "imported_md",
        "created_at": _dt.date.today().isoformat(),
        "linked_quiz_ids": [],
        "intro_markdown": intro_md,
        "markdown": body,
        "sections": sections[:30],
        "pitfalls": [],
        "exam_tips": [],
    }
    if len(sections) > 30:
        warnings.append(f"原文档共 {len(sections)} 个章节，已保留前 30 章")
    return guide, warnings


def export_guide_markdown(guide: dict[str, Any]) -> str:
    """Export a knowledge guide back to clean standalone Markdown."""
    raw_md = str(guide.get("markdown") or "").strip()
    if raw_md:
        return raw_md + "\n"
    lines = [f"# {guide.get('title') or '复习知识点梳理'}", ""]
    if guide.get("summary"):
        lines.append(f"> {guide['summary']}")
        lines.append("")
    if guide.get("intro_markdown"):
        lines.append(str(guide["intro_markdown"]).strip())
        lines.append("")
    for sec in guide.get("sections") or []:
        lines.append(f"## {sec.get('title', '核心模块')}")
        lines.append("")
        if sec.get("lead"):
            lines.append(f"> {sec['lead']}")
            lines.append("")
        if sec.get("markdown"):
            lines.append(str(sec["markdown"]).strip())
            lines.append("")
        else:
            for kp in sec.get("key_points") or []:
                lines.append(f"### {kp.get('concept', '要点')}")
                if kp.get("detail"):
                    lines.append(str(kp["detail"]))
                for b in kp.get("bullets") or []:
                    lines.append(f"- {b}")
                if kp.get("formula"):
                    lines.append("```text")
                    lines.append(str(kp["formula"]))
                    lines.append("```")
                if kp.get("tip"):
                    lines.append(f"> 避坑/提示：{kp['tip']}")
                lines.append("")
    if guide.get("pitfalls"):
        lines.append("## 考前高频避坑")
        lines.append("")
        for p in guide["pitfalls"]:
            lines.append(f"- {p}")
        lines.append("")
    if guide.get("exam_tips"):
        lines.append("## 答题策略")
        lines.append("")
        for t in guide["exam_tips"]:
            lines.append(f"- {t}")
        lines.append("")
    return "\n".join(lines).strip() + "\n"
