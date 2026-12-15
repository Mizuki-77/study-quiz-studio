(function () {
  "use strict";

  const ICONS = {
    phone: `<svg class="ic" viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`,
    camera: `<svg class="ic" viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
    image: `<svg class="ic" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
    bulb: `<svg class="ic" viewBox="0 0 24 24"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>`,
    flag: `<svg class="ic" viewBox="0 0 24 24"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`,
    trash: `<svg class="ic" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`,
    redo: `<svg class="ic" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
    download: `<svg class="ic" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    copy: `<svg class="ic" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
    sparkles: `<svg class="ic" viewBox="0 0 24 24"><path d="M12 3l1.9 5.8L20 10.7l-6.1 1.9L12 18.5l-1.9-5.9L4 10.7l6.1-1.9z"/></svg>`,
    book: `<svg class="ic" viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
    check: `<svg class="ic" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>`,
    eye: `<svg class="ic" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
    folder: `<svg class="ic" viewBox="0 0 24 24"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
    clock: `<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    play: `<svg class="ic" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
    sun: `<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
    moon: `<svg class="ic" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`
  };

  const SUBJECT_META = {
    "思政课": { accent: "#dc4c3e", sub: "史论 MARX1225", mono: "思" },
    "数学法语": { accent: "#4f46e5", sub: "FLEMATHS 数学", mono: "数" },
    "法语": { accent: "#2563eb", sub: "En route / A1", mono: "法" },
    "几何光学": { accent: "#0d9488", sub: "Optique Géométrique", mono: "光" },
    "综合英语": { accent: "#7c3aed", sub: "学术读写 / 视听说", mono: "英" }
  };
  const CORE_SUBJECTS = ["思政课", "数学法语", "法语", "几何光学", "综合英语"];

  const state = {
    view: "library",
    netInfo: { primary_ip: "127.0.0.1", candidates: [], port: 8765, upload_token: "" },
    config: null,
    quizzes: [],
    libraryMode: "index", // index | all
    activeSubject: null,
    subjectFilter: "全部",
    examTypeFilter: "全部",
    previewImport: null,
    study: null,
    runner: null,
    result: null,
    attempts: [],
    qrPollId: null,
    qrTargetQid: null,
    camStream: null,
    camTargetQid: null
  };

  // ---------------- Theme ----------------
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("quiz_studio_theme", theme); } catch (e) {}
    const btn = document.getElementById("btn-toggle-theme");
    if (btn) {
      btn.innerHTML = theme === "dark" ? ICONS.sun : ICONS.moon;
      btn.title = theme === "dark" ? "切换到暖纸浅色模式" : "切换到深夜护眼暗色模式";
    }
  }

  function initTheme() {
    let saved = "light";
    try { saved = localStorage.getItem("quiz_studio_theme") || "light"; } catch (e) {}
    applyTheme(saved);
  }

  // ---------------- Utilities ----------------
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._tid);
    el._tid = setTimeout(() => el.classList.remove("show"), 2400);
  }

  async function api(url, opts = {}) {
    const res = await fetch(url, opts);
    const ct = res.headers.get("content-type") || "";
    const data = ct.includes("application/json") ? await res.json() : await res.text();
    if (!res.ok) throw new Error((data && data.error) || `请求失败 (${res.status})`);
    return data;
  }

  function fmtSec(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function subjectAccent(subj) {
    if (SUBJECT_META[subj]) return SUBJECT_META[subj].accent;
    const palette = ["#3b5bdb", "#0d9488", "#7c3aed", "#d97706", "#e11d48"];
    let h = 0;
    for (const ch of String(subj || "")) h = (h * 31 + ch.charCodeAt(0)) % palette.length;
    return palette[Math.abs(h)];
  }

  function inferExamType(q) {
    if (q && q.exam_type) return q.exam_type;
    const s = `${(q && q.title) || ""} ${(q && q.description) || ""}`.toLowerCase();
    if (s.includes("期末")) return "期末";
    if (s.includes("月考")) return "月考";
    if (s.includes("期中")) return "期中";
    if (s.includes("随堂") || s.includes("小测") || s.includes("quiz")) return "随堂测验";
    if (s.includes("单元") || /第\s*\d+\s*[课章]/.test(s) || s.includes("ch.")) return "单元测试";
    if (s.includes("模拟")) return "模拟卷";
    return "专项练习";
  }

  function examBadgeClass(et) {
    if (et === "期末") return "exam-badge exam-final";
    if (et === "月考") return "exam-badge exam-monthly";
    if (et === "期中") return "exam-badge exam-midterm";
    if (et === "单元测试" || et === "随堂测验") return "exam-badge exam-unit";
    return "exam-badge exam-practice";
  }

  function openModal(id) { document.getElementById(id).classList.add("open"); }
  window.closeModal = function (id) { document.getElementById(id).classList.remove("open"); };
  window.openLightbox = function (src) {
    document.getElementById("lightbox-img").src = src;
    openModal("modal-lightbox");
  };

  function updateRunnerNavBadge() {
    const badge = document.getElementById("nav-runner-badge");
    if (!badge) return;
    if (!state.runner) {
      badge.style.display = "none";
      return;
    }
    const done = state.runner.questions.filter((q) => isAnswered(state.runner, q)).length;
    badge.textContent = `${done}/${state.runner.questions.length}`;
    badge.style.display = "inline-block";
  }

  function updateStudyNavBadge() {
    const badge = document.getElementById("nav-study-badge");
    if (!badge) return;
    const s = state.study;
    if (!s || !s.guide || !(s.guide.sections || []).length) {
      badge.style.display = "none";
      return;
    }
    const total = s.guide.sections.length;
    const done = s.guide.sections.filter((_, i) => s.mastered[i]).length;
    badge.textContent = `${done}/${total}`;
    badge.style.display = "inline-block";
  }

  function switchView(viewName) {
    state.view = viewName;
    document.querySelectorAll(".nav-tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.view === viewName);
    });
    document.querySelectorAll(".view-panel").forEach((p) => {
      p.classList.toggle("active", p.id === `view-${viewName}`);
    });
    if (viewName === "library") loadLibraryData();
    if (viewName === "study") renderStudy();
    if (viewName === "runner") renderRunner();
    if (viewName === "result") renderResult();
    if (viewName === "history") loadHistory();
  }

  // ---------------- Desktop Auto-Exit SSE ----------------
  function initDesktopLifecycle() {
    try {
      const es = new EventSource("/api/desktop-stream");
      es.onerror = () => {};
      window.addEventListener("pagehide", () => {
        try {
          es.close();
          navigator.sendBeacon("/api/window-closed", "{}");
        } catch (e) {}
      });
    } catch (e) {}
  }

  // ---------------- Config & Settings ----------------
  async function loadConfig() {
    state.config = await api("/api/config");
    updateAiStatusPill();
  }

  function updateAiStatusPill() {
    const dot = document.getElementById("ai-status-dot");
    const txt = document.getElementById("ai-status-text");
    if (state.config && state.config.has_api_key) {
      dot.className = "dot on";
      txt.textContent = `AI · ${state.config.model || "已就绪"}`;
    } else {
      dot.className = "dot off";
      txt.textContent = "配置 AI Key";
    }
  }

  window.openSettingsModal = function () {
    const cfg = state.config || {};
    const presets = cfg.presets || [];
    const chipBox = document.getElementById("preset-chips");
    chipBox.innerHTML = "";
    presets.forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip" + (cfg.provider === p.id ? " active" : "");
      btn.textContent = p.name;
      btn.onclick = () => {
        applyPresetToForm(p);
        chipBox.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
        btn.classList.add("active");
      };
      chipBox.appendChild(btn);
    });

    document.getElementById("cfg-protocol").value = cfg.protocol || "openai_compatible";
    document.getElementById("cfg-baseurl").value = cfg.base_url || "";
    document.getElementById("cfg-model").value = cfg.model || "";
    document.getElementById("cfg-apikey").value = "";
    document.getElementById("cfg-apikey").type = "password";
    document.getElementById("btn-toggle-key").textContent = "显示";
    document.getElementById("cfg-key-hint").textContent = cfg.has_api_key
      ? `当前已保存 Key：${cfg.api_key_masked}（留空保存将保留原 Key）`
      : "不填 Key 也能做题和选择题秒批；填入后大题敲字/拍照将自动 AI 精批。";
    document.getElementById("cfg-proxy-mode").value = cfg.proxy_mode || "direct";
    document.getElementById("cfg-proxy-url").value = cfg.proxy_url || "http://127.0.0.1:7890";
    document.getElementById("cfg-test-result").innerHTML = "";

    const curPreset = presets.find((p) => p.id === cfg.provider);
    if (curPreset) fillModelSuggestions(curPreset);
    openModal("modal-settings");
  };

  function fillModelSuggestions(p) {
    document.getElementById("preset-tip").textContent = p.tip || "";
    const dl = document.getElementById("cfg-model-list");
    dl.innerHTML = (p.suggested_models || []).map((m) => `<option value="${esc(m)}"></option>`).join("");
  }

  function applyPresetToForm(p) {
    state.selectedProvider = p.id;
    document.getElementById("cfg-protocol").value = p.protocol;
    document.getElementById("cfg-baseurl").value = p.base_url;
    document.getElementById("cfg-model").value = p.default_model;
    document.getElementById("cfg-proxy-mode").value = p.default_proxy_mode;
    if (p.default_proxy_url) document.getElementById("cfg-proxy-url").value = p.default_proxy_url;
    fillModelSuggestions(p);
  }

  function collectSettingsPayload() {
    const rawKey = document.getElementById("cfg-apikey").value.trim();
    return {
      provider: state.selectedProvider || (state.config && state.config.provider) || "dashscope",
      protocol: document.getElementById("cfg-protocol").value,
      base_url: document.getElementById("cfg-baseurl").value.trim(),
      model: document.getElementById("cfg-model").value.trim(),
      api_key: rawKey || "__KEEP__",
      proxy_mode: document.getElementById("cfg-proxy-mode").value,
      proxy_url: document.getElementById("cfg-proxy-url").value.trim()
    };
  }

  async function saveSettings() {
    const res = await api("/api/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(collectSettingsPayload())
    });
    state.config = res.config;
    updateAiStatusPill();
    toast("AI 设置已保存");
    closeModal("modal-settings");
  }

  async function testAiConnection() {
    const box = document.getElementById("cfg-test-result");
    box.innerHTML = `<span style="color:var(--ink-muted);">正在测试模型连通性，请稍候...</span>`;
    try {
      const res = await api("/api/test-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(collectSettingsPayload())
      });
      if (res.ok) {
        box.innerHTML = `<div class="explain-box ok" style="margin-top:0;">连接成功！（耗时 ${res.latency_ms} ms，回复：${esc(res.reply)}）</div>`;
      } else {
        box.innerHTML = `<div class="explain-box bad" style="margin-top:0;">连接失败：${esc(res.error)}</div>`;
      }
    } catch (err) {
      box.innerHTML = `<div class="explain-box bad" style="margin-top:0;">测试异常：${esc(err.message)}</div>`;
    }
  }

  // ---------------- Library & Collapsible Import ----------------
  async function loadLibraryData() {
    const [qData, aData] = await Promise.all([api("/api/quizzes"), api("/api/attempts")]);
    state.quizzes = qData.quizzes || [];
    state.attempts = aData.attempts || [];
    renderLibrary();
  }

  function setImportDrawerOpen(open) {
    const dz = document.getElementById("import-dropzone");
    if (dz) dz.classList.toggle("open", open);
  }

  function renderQuizCardHtml(q) {
    const st = q.stats || {};
    const accent = subjectAccent(q.subject);
    const et = inferExamType(q);
    const tot = Math.max(1, st.total_count || 1);
    const objPct = Math.round(((st.objective_count || 0) / tot) * 100);
    const subjPct = 100 - objPct;
    const last = q.last_attempt
      ? `<span class="badge badge-ok">上次 ${q.last_attempt.total_earned}/${q.last_attempt.total_max} · ${q.last_attempt.accuracy_pct}%</span>`
      : `<span class="badge badge-gray">待首刷</span>`;

    return `
      <div class="card quiz-card" style="--card-accent:${accent};">
        <div>
          <div class="quiz-card-top">
            <div class="chip-row" style="gap:6px;">
              <span class="badge" style="background:${accent}18;color:${accent};">${esc(q.subject)}</span>
              <span class="${examBadgeClass(et)}">${esc(et)}</span>
              ${q.has_knowledge_guide ? `<span class="badge badge-ok" title="内置考前知识点梳理">含知识梳理</span>` : ""}
            </div>
            ${last}
          </div>
          <div class="quiz-title">${esc(q.title)}</div>
          <p class="quiz-desc">${esc(q.description || "")}</p>
          <div class="ratio-bar" title="蓝：客观题 ${st.objective_count || 0} 道 ｜ 橙：大题 ${st.subjective_count || 0} 道">
            ${objPct > 0 ? `<div class="ratio-obj" style="width:${objPct}%"></div>` : ""}
            ${subjPct > 0 ? `<div class="ratio-subj" style="width:${subjPct}%"></div>` : ""}
          </div>
          <div class="quiz-meta">
            <span>共 <strong>${st.total_count || 0}</strong> 题</span>
            <span>选择 ${st.objective_count || 0}</span>
            <span>大题 ${st.subjective_count || 0}</span>
            <span>总分 ${st.total_score || 0} 分</span>
            ${q.duration_minutes ? `<span>限时 ${q.duration_minutes} 分钟</span>` : ""}
          </div>
        </div>
        <div class="quiz-actions">
          <button class="btn btn-sm btn-primary" onclick="openStudyGuide('${esc(q.id)}', 'full')">${ICONS.book} 梳理并开刷</button>
          ${st.objective_count ? `<button class="btn btn-sm" onclick="openStudyGuide('${esc(q.id)}', 'objective')">只刷选择</button>` : ""}
          ${st.subjective_count ? `<button class="btn btn-sm" onclick="openStudyGuide('${esc(q.id)}', 'subjective')">只刷大题</button>` : ""}
          <button class="btn btn-sm btn-ghost" style="margin-left:auto;color:var(--ink-subtle);" title="删除题包" onclick="removeQuiz('${esc(q.id)}', '${esc(q.title)}')">${ICONS.trash}</button>
        </div>
      </div>
    `;
  }

  function renderLibrary() {
    const totalQ = state.quizzes.reduce((s, q) => s + ((q.stats && q.stats.total_count) || 0), 0);
    document.getElementById("stat-quiz-count").textContent = state.quizzes.length;
    document.getElementById("stat-question-count").textContent = totalQ;
    document.getElementById("stat-attempt-count").textContent = state.attempts.length;

    const area = document.getElementById("library-main-area");
    if (!area) return;

    // Level 2: Inside a specific subject
    if (state.libraryMode === "index" && state.activeSubject) {
      const subj = state.activeSubject;
      const accent = subjectAccent(subj);
      const subQuizzes = state.quizzes.filter((q) => (q.subject || "通用") === subj);
      const examTypes = ["全部", ...Array.from(new Set(subQuizzes.map((q) => inferExamType(q))))];
      if (!examTypes.includes(state.examTypeFilter)) state.examTypeFilter = "全部";
      const filtered = subQuizzes.filter((q) => state.examTypeFilter === "全部" || inferExamType(q) === state.examTypeFilter);
      const subTotalQ = subQuizzes.reduce((s, q) => s + ((q.stats && q.stats.total_count) || 0), 0);

      const etChips = examTypes.map((et) =>
        `<button class="chip ${state.examTypeFilter === et ? "active" : ""}" onclick="setExamTypeFilter('${esc(et)}')">${esc(et)}</button>`
      ).join("");

      const gridHtml = filtered.length
        ? `<div class="quiz-grid">${filtered.map(renderQuizCardHtml).join("")}</div>`
        : `<div class="card empty-state">
             <div style="font-size:15px;font-weight:700;margin-bottom:8px;">「${esc(subj)}」暂时还没有题包</div>
             <div style="font-size:13px;margin-bottom:14px;">以后让我出${esc(subj)}的月考 / 期末习题，拖进来或点下方导入即可。</div>
             <button class="btn btn-sm btn-primary" onclick="openImportForSubject('${esc(subj)}')">导入「${esc(subj)}」题包</button>
           </div>`;

      area.innerHTML = `
        <div class="subject-detail-bar" style="border-left:4px solid ${accent};">
          <div class="chip-row" style="gap:10px;">
            <button class="btn btn-sm" onclick="backToSubjectIndex()">← 返回学科索引</button>
            <span class="badge" style="background:${accent}18;color:${accent};font-size:13.5px;padding:4px 11px;">${esc(subj)}</span>
            <span style="font-size:13px;color:var(--ink-muted);">共 ${subQuizzes.length} 套试卷 · ${subTotalQ} 题</span>
          </div>
          <div class="chip-row">
            ${etChips}
          </div>
        </div>
        ${gridHtml}
      `;
      return;
    }

    // Level 1: Home Subject Index
    if (state.libraryMode === "index") {
      const allSubjects = [...CORE_SUBJECTS];
      state.quizzes.forEach((q) => {
        const s = q.subject || "通用";
        if (!allSubjects.includes(s)) allSubjects.push(s);
      });

      const cardsData = allSubjects.map((subj) => {
        const list = state.quizzes.filter((q) => (q.subject || "通用") === subj);
        const qCount = list.reduce((s, q) => s + ((q.stats && q.stats.total_count) || 0), 0);
        const byExam = {};
        list.forEach((q) => {
          const et = inferExamType(q);
          byExam[et] = (byExam[et] || 0) + 1;
        });
        return { subj, list, qCount, byExam };
      });
      // Active subjects first, empty core subjects after
      cardsData.sort((a, b) => (b.list.length > 0 ? 1 : 0) - (a.list.length > 0 ? 1 : 0) || b.list.length - a.list.length);

      const cardsHtml = cardsData.map(({ subj, list, qCount, byExam }) => {
        const meta = SUBJECT_META[subj] || { accent: subjectAccent(subj), sub: "课程题库", mono: subj.slice(0, 1) };
        const pills = Object.entries(byExam).map(([et, cnt]) =>
          `<span class="${examBadgeClass(et)}">${esc(et)} · ${cnt}套</span>`
        ).join("");

        return `
          <div class="subject-card ${list.length === 0 ? "empty" : ""}" style="--card-accent:${meta.accent};" onclick="openSubject('${esc(subj)}')">
            <div>
              <div class="subject-card-head">
                <div class="subject-monogram" style="background:${meta.accent}18;color:${meta.accent};">${esc(meta.mono)}</div>
                <div>
                  <div class="subject-name">${esc(subj)}</div>
                  <div class="subject-sub">${esc(meta.sub)}</div>
                </div>
              </div>
              <div class="chip-row" style="margin-top:12px;">
                ${pills || `<span class="badge badge-gray">暂无题包</span>`}
              </div>
            </div>
            <div class="subject-card-foot">
              <span>${list.length ? `${list.length} 套试卷 · ${qCount} 题` : "点此进入或导入新题"}</span>
              <strong style="color:${list.length ? meta.accent : "var(--ink-subtle)"};">进入 →</strong>
            </div>
          </div>
        `;
      }).join("");

      area.innerHTML = `
        <div class="section-head">
          <h2>学科索引</h2>
          <div class="mode-switch">
            <button class="active" onclick="setLibraryMode('index')">按学科索引</button>
            <button onclick="setLibraryMode('all')">全部试卷</button>
          </div>
        </div>
        <div class="subject-grid">${cardsHtml}</div>
      `;
      return;
    }

    // Flat All Quizzes View
    const subjects = ["全部", ...Array.from(new Set(state.quizzes.map((q) => q.subject || "通用")))];
    if (!subjects.includes(state.subjectFilter)) state.subjectFilter = "全部";
    const examTypes = ["全部", ...Array.from(new Set(state.quizzes.map((q) => inferExamType(q))))];
    if (!examTypes.includes(state.examTypeFilter)) state.examTypeFilter = "全部";

    const list = state.quizzes.filter((q) =>
      (state.subjectFilter === "全部" || (q.subject || "通用") === state.subjectFilter) &&
      (state.examTypeFilter === "全部" || inferExamType(q) === state.examTypeFilter)
    );

    const subjChips = subjects.map((s) =>
      `<button class="chip ${state.subjectFilter === s ? "active" : ""}" onclick="setSubjectFilter('${esc(s)}')">${esc(s)}</button>`
    ).join("");
    const etChips = examTypes.map((et) =>
      `<button class="chip ${state.examTypeFilter === et ? "active" : ""}" onclick="setExamTypeFilter('${esc(et)}')">${esc(et)}</button>`
    ).join("");

    area.innerHTML = `
      <div class="section-head">
        <h2>全部试卷</h2>
        <div class="mode-switch">
          <button onclick="setLibraryMode('index')">按学科索引</button>
          <button class="active" onclick="setLibraryMode('all')">全部试卷</button>
        </div>
      </div>
      <div class="chip-row" style="margin-bottom:10px;">
        <span style="font-size:12.5px;color:var(--ink-subtle);">学科：</span>${subjChips}
      </div>
      <div class="chip-row" style="margin-bottom:16px;">
        <span style="font-size:12.5px;color:var(--ink-subtle);">阶段：</span>${etChips}
      </div>
      <div class="quiz-grid">
        ${list.length ? list.map(renderQuizCardHtml).join("") : `<div class="card empty-state" style="grid-column:1/-1;">当前筛选条件下暂无题包。</div>`}
      </div>
    `;
  }

  window.openSubject = function (subj) {
    state.libraryMode = "index";
    state.activeSubject = subj;
    state.examTypeFilter = "全部";
    renderLibrary();
  };

  window.backToSubjectIndex = function () {
    state.activeSubject = null;
    state.examTypeFilter = "全部";
    renderLibrary();
  };

  window.setLibraryMode = function (mode) {
    state.libraryMode = mode;
    if (mode === "all") state.activeSubject = null;
    state.examTypeFilter = "全部";
    renderLibrary();
  };

  window.setSubjectFilter = function (s) {
    state.subjectFilter = s;
    renderLibrary();
  };

  window.setExamTypeFilter = function (et) {
    state.examTypeFilter = et;
    renderLibrary();
  };

  window.openImportForSubject = function (subj) {
    state.importHintSubject = subj;
    setImportDrawerOpen(true);
    document.getElementById("import-dropzone").scrollIntoView({ behavior: "smooth", block: "start" });
  };

  async function previewImportContent(content, filename) {
    setImportDrawerOpen(true);
    const area = document.getElementById("import-preview-area");
    area.innerHTML = `<div class="preview-card">正在解析题目...</div>`;
    try {
      const res = await api("/api/import/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, filename })
      });
      state.previewImport = res.quiz;
      const st = res.stats;
      const warns = (res.warnings || []).map((w) => `<li>${esc(w)}</li>`).join("");
      area.innerHTML = `
        <div class="preview-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <strong>解析成功：</strong>
              <span>共 ${st.total_count} 题（选择 ${st.objective_count} + 大题 ${st.subjective_count}，总分 ${st.total_score} 分）</span>
            </div>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-sm btn-ghost" onclick="cancelImportPreview()">取消</button>
              <button class="btn btn-sm btn-ok" onclick="confirmImport()">确认导入题库</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 160px 140px;gap:10px;margin-top:10px;">
            <div class="field">
              <label>试卷标题</label>
              <input id="imp-title" type="text" value="${esc(res.quiz.title)}" />
            </div>
            <div class="field">
              <label>所属学科</label>
              <input id="imp-subject" type="text" list="subject-options" value="${esc((res.quiz.subject && res.quiz.subject !== "通用") ? res.quiz.subject : (state.importHintSubject || res.quiz.subject || "通用"))}" />
            </div>
            <div class="field">
              <label>考试阶段</label>
              <input id="imp-exam-type" type="text" list="exam-type-options" value="${esc(inferExamType(res.quiz))}" />
            </div>
          </div>
          ${warns ? `<ul style="margin:8px 0 0;padding-left:18px;color:var(--warn);font-size:12.5px;">${warns}</ul>` : ""}
        </div>
      `;
    } catch (err) {
      state.previewImport = null;
      area.innerHTML = `<div class="explain-box bad">${esc(err.message)}</div>`;
    }
  }

  window.cancelImportPreview = function () {
    state.previewImport = null;
    document.getElementById("import-preview-area").innerHTML = "";
  };

  window.confirmImport = async function () {
    if (!state.previewImport) return;
    const title = document.getElementById("imp-title").value.trim() || state.previewImport.title;
    const subject = document.getElementById("imp-subject").value.trim() || state.previewImport.subject;
    const exam_type = document.getElementById("imp-exam-type").value.trim() || inferExamType(state.previewImport);
    const res = await api("/api/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quiz: state.previewImport, title, subject, exam_type })
    });
    state.previewImport = null;
    state.importHintSubject = null;
    document.getElementById("import-preview-area").innerHTML = "";
    document.getElementById("import-paste-input").value = "";
    setImportDrawerOpen(false);
    toast(`已导入题包（共 ${res.stats.total_count} 题）`);
    await loadLibraryData();
  };

  window.removeQuiz = async function (qid, title) {
    if (!confirm(`确定删除题包「${title}」吗？（历史作答记录仍会保留）`)) return;
    await api(`/api/quizzes/${encodeURIComponent(qid)}`, { method: "DELETE" });
    toast("已删除题包");
    loadLibraryData();
  };

  function downloadTemplateJson() {
    const tpl = {
      schema_version: 1,
      id: "demo_course_quiz_1",
      title: "示例学科期末练习卷",
      subject: "法语",
      description: "包含单选、多选与大题的标准题包模板",
      duration_minutes: 30,
      knowledge_guide: {
        summary: "做题前先快速过一遍本卷的核心概念与易错点。",
        estimated_minutes: 3,
        sections: [
          {
            title: "1. 核心知识模块示例",
            tag: "核心考点",
            importance: "high",
            key_points: [
              { concept: "核心概念名称", detail: "这里写简洁原理与记忆锚点（不剧透选项字母）", tip: "易混辨析或避坑提示（可选）" }
            ]
          }
        ],
        pitfalls: ["审题先圈关键词与限定条件"],
        exam_tips: ["先拿稳客观题，再按采分点分条答大题"]
      },
      questions: [
        {
          id: "Q1", type: "single", section: "一、单项选择题", score: 2, tags: ["语法"],
          stem: "示例单选题题干（ ）",
          options: [{ key: "A", text: "选项 A" }, { key: "B", text: "选项 B" }],
          answer: ["B"], explanation: "这里写详细解析"
        },
        {
          id: "Q2", type: "subjective", subtype: "简答题", section: "二、大题", score: 10, tags: ["核心考点"],
          stem: "示例大题题干（支持敲字或手机扫码拍照）。",
          hints: "先给结论，再分点展开",
          rubric: [{ point: "采分点 1", score: 5 }, { point: "采分点 2", score: 5 }],
          reference_answer: "这里写标准参考答案"
        }
      ]
    };
    const blob = new Blob([JSON.stringify(tpl, null, 2)], { type: "application/json;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "标准题包模板.quiz.json";
    a.click();
  }

  // ---------------- Pre-Quiz Knowledge Study ----------------
  function loadStudyMastered(quizId) {
    try {
      const raw = JSON.parse(localStorage.getItem(`quiz_study_mastered_${quizId}`) || "{}");
      return raw && typeof raw === "object" ? raw : {};
    } catch (e) {
      return {};
    }
  }

  function saveStudyMastered(quizId, map) {
    try {
      localStorage.setItem(`quiz_study_mastered_${quizId}`, JSON.stringify(map || {}));
    } catch (e) {}
    updateStudyNavBadge();
  }

  function hasUnfinishedDraft(quizId, mode) {
    try {
      const d = JSON.parse(localStorage.getItem(`quiz_draft_${quizId}_${mode}`) || "null");
      if (!d) return false;
      const ansCnt = Object.values(d.answers || {}).filter((v) =>
        Array.isArray(v) ? v.length > 0 : Boolean(v && String(v).trim())
      ).length;
      const phCnt = Object.values(d.photos || {}).flat().length;
      return ansCnt > 0 || phCnt > 0;
    } catch (e) {
      return false;
    }
  }

  window.openStudyGuide = async function (quizId, mode = "full") {
    state.study = {
      quizId,
      mode,
      loading: true,
      aiGenerating: false,
      guide: null,
      quizMeta: null,
      weakTags: [],
      hasSavedGuide: false,
      recallMode: false,
      mastered: loadStudyMastered(quizId),
      revealed: {},
      collapsed: {}
    };
    switchView("study");
    window.scrollTo({ top: 0, behavior: "smooth" });
    try {
      const data = await api(`/api/quizzes/${encodeURIComponent(quizId)}/knowledge-guide`);
      if (!state.study || state.study.quizId !== quizId) return;
      state.study.loading = false;
      state.study.guide = data.guide;
      state.study.quizMeta = data.quiz_meta;
      state.study.weakTags = data.weak_tags || [];
      state.study.hasSavedGuide = Boolean(data.has_saved_guide);
      updateStudyNavBadge();
      renderStudy();
    } catch (err) {
      if (state.study && state.study.quizId === quizId) {
        state.study.loading = false;
        state.study.error = err.message || "加载知识点梳理失败";
        renderStudy();
      }
    }
  };

  window.toggleStudyMastered = function (idx, ev) {
    if (ev) ev.stopPropagation();
    const s = state.study;
    if (!s) return;
    s.mastered[idx] = !s.mastered[idx];
    saveStudyMastered(s.quizId, s.mastered);
    renderStudy();
  };

  window.toggleAllStudyMastered = function () {
    const s = state.study;
    if (!s || !s.guide) return;
    const secs = s.guide.sections || [];
    const allDone = secs.length > 0 && secs.every((_, i) => s.mastered[i]);
    secs.forEach((_, i) => { s.mastered[i] = !allDone; });
    saveStudyMastered(s.quizId, s.mastered);
    renderStudy();
  };

  window.toggleStudyCollapse = function (idx) {
    const s = state.study;
    if (!s) return;
    s.collapsed[idx] = !s.collapsed[idx];
    renderStudy();
  };

  window.toggleAllStudyCollapsed = function () {
    const s = state.study;
    if (!s || !s.guide) return;
    const secs = s.guide.sections || [];
    const allCol = secs.length > 0 && secs.every((_, i) => s.collapsed[i]);
    secs.forEach((_, i) => { s.collapsed[i] = !allCol; });
    renderStudy();
  };

  window.toggleStudyRecallMode = function () {
    const s = state.study;
    if (!s) return;
    s.recallMode = !s.recallMode;
    s.revealed = {};
    renderStudy();
    toast(s.recallMode ? "已开启背诵自检：先默想要点，再点击遮罩核对" : "已关闭背诵自检模式");
  };

  window.revealStudyPoint = function (key) {
    const s = state.study;
    if (!s || !s.recallMode) return;
    s.revealed[key] = !s.revealed[key];
    renderStudy();
  };

  window.setStudyTargetMode = function (mode) {
    if (!state.study) return;
    state.study.mode = mode;
    renderStudy();
  };

  window.proceedFromStudyToQuiz = function () {
    const s = state.study;
    if (!s) return;
    startQuiz(s.quizId, s.mode || "full");
  };

  window.triggerAiKnowledgeGuide = async function () {
    const s = state.study;
    if (!s || s.aiGenerating) return;
    if (!state.config || !state.config.has_api_key) {
      toast("请先配置 AI API Key，再使用 AI 深度梳理（当前可直接看本地梳理）");
      openSettingsModal();
      return;
    }
    s.aiGenerating = true;
    renderStudy();
    try {
      const res = await api(`/api/quizzes/${encodeURIComponent(s.quizId)}/knowledge-guide`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "ai" })
      });
      if (!state.study || state.study.quizId !== s.quizId) return;
      s.guide = res.guide;
      s.weakTags = res.weak_tags || s.weakTags;
      s.hasSavedGuide = true;
      s.aiGenerating = false;
      s.mastered = {};
      saveStudyMastered(s.quizId, s.mastered);
      renderStudy();
      toast("AI 深度知识点梳理已生成并保存到本题库");
    } catch (err) {
      if (state.study && state.study.quizId === s.quizId) {
        s.aiGenerating = false;
        renderStudy();
      }
      toast("AI 梳理失败：" + (err.message || err));
    }
  };

  function renderStudy() {
    const container = document.getElementById("study-container");
    if (!container) return;
    const s = state.study;
    if (!s) {
      container.innerHTML = `<div class="card empty-state">还没有选择试卷，先去「题库与导入」挑一套题，就能先梳理知识点再开刷～</div>`;
      return;
    }
    if (s.loading) {
      container.innerHTML = `<div class="card empty-state">正在整理本卷核心知识点...</div>`;
      return;
    }
    if (s.error || !s.guide) {
      container.innerHTML = `
        <div class="card empty-state">
          <div style="margin-bottom:12px;color:var(--bad);">${esc(s.error || "未能生成知识点梳理")}</div>
          <div class="chip-row" style="justify-content:center;">
            <button class="btn btn-sm" onclick="switchView('library')">← 返回题库</button>
            <button class="btn btn-sm btn-primary" onclick="proceedFromStudyToQuiz()">直接开始做题</button>
          </div>
        </div>`;
      return;
    }

    const g = s.guide;
    const meta = s.quizMeta || {};
    const st = meta.stats || {};
    const accent = subjectAccent(meta.subject || "通用");
    const et = meta.exam_type || inferExamType(meta);
    const secs = g.sections || [];
    const masteredCnt = secs.filter((_, i) => s.mastered[i]).length;
    const pct = secs.length ? Math.round((masteredCnt / secs.length) * 100) : 0;
    const allMastered = secs.length > 0 && masteredCnt === secs.length;
    const allCollapsed = secs.length > 0 && secs.every((_, i) => s.collapsed[i]);
    const weakSet = new Set(s.weakTags || []);

    const srcStr = String(g.source || "");
    const srcLabel = srcStr.startsWith("ai:")
      ? `AI 精讲 · ${srcStr.slice(3)}`
      : srcStr === "auto_local"
        ? "本地自动提炼"
        : "精编考前梳理";

    const modeName = s.mode === "objective" ? "只刷选择题" : s.mode === "subjective" ? "只刷大题" : "整卷模式";
    const draftNotice = hasUnfinishedDraft(s.quizId, s.mode)
      ? `<div class="study-draft-banner">
           <span>检测到这套题（${modeName}）有上次未交卷草稿，点「开始做题」后会自动恢复进度。</span>
           <button class="btn btn-xs btn-primary" onclick="proceedFromStudyToQuiz()">直接续做 →</button>
         </div>`
      : "";

    const modulesHtml = secs.map((sec, idx) => {
      const isMastered = Boolean(s.mastered[idx]);
      const isCol = Boolean(s.collapsed[idx]);
      const isWeak = Boolean(sec.tag && weakSet.has(sec.tag));
      const impBadge = sec.importance === "high"
        ? `<span class="badge badge-imp-high">核心必考</span>`
        : sec.importance === "medium"
          ? `<span class="badge badge-imp-med">高频考点</span>`
          : `<span class="badge badge-imp-norm">拓展巩固</span>`;
      const weakBadge = isWeak ? `<span class="badge badge-bad">上次失分 · 重点看</span>` : "";
      const qCntBadge = sec.question_count ? `<span class="badge badge-gray">约 ${sec.question_count} 题</span>` : "";

      const kpsHtml = (sec.key_points || []).map((kp, kIdx) => {
        const key = `${idx}_${kIdx}`;
        const rev = Boolean(s.revealed[key]);
        const detailCls = s.recallMode ? (rev ? "kp-detail revealed" : "kp-detail") : "kp-detail";
        return `
          <div class="kp-item">
            <div class="kp-concept">${esc(kp.concept)}</div>
            <div class="${detailCls}" ${s.recallMode ? `onclick="revealStudyPoint('${key}')" title="点击切换显示/隐藏"` : ""}>${esc(kp.detail)}</div>
            ${s.recallMode && !rev ? `<span class="kp-recall-hint" onclick="revealStudyPoint('${key}')">先在脑中回想，点此查看要点</span>` : ""}
            ${kp.tip ? `<div class="kp-tip">避坑 / 提示：${esc(kp.tip)}</div>` : ""}
          </div>
        `;
      }).join("");

      return `
        <div class="study-module ${isMastered ? "mastered" : ""} ${isWeak && !isMastered ? "weak-alert" : ""} ${isCol ? "collapsed" : ""}">
          <div class="study-module-head" onclick="toggleStudyCollapse(${idx})">
            <div class="chip-row" style="gap:8px;">
              <span class="study-module-title">${esc(sec.title)}</span>
              ${impBadge}
              ${qCntBadge}
              ${weakBadge}
            </div>
            <div class="chip-row" style="gap:8px;">
              <button class="btn btn-xs ${isMastered ? "btn-mastered" : ""}" onclick="toggleStudyMastered(${idx}, event)">
                ${ICONS.check} ${isMastered ? "已掌握" : "标记已过"}
              </button>
              <span style="font-size:12px;color:var(--ink-subtle);">${isCol ? "展开 ▾" : "收起 ▴"}</span>
            </div>
          </div>
          <div class="study-module-body">
            <div class="kp-list">${kpsHtml}</div>
          </div>
        </div>
      `;
    }).join("");

    const pitfallsHtml = (g.pitfalls || []).length
      ? `<ul>${g.pitfalls.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>`
      : `<div style="font-size:13px;color:var(--ink-subtle);">暂无特别避坑项，保持审题细致即可。</div>`;
    const tipsHtml = (g.exam_tips || []).length
      ? `<ul>${g.exam_tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`
      : `<div style="font-size:13px;color:var(--ink-subtle);">按平时节奏作答，拿不准的题先点标记再回头检查。</div>`;

    container.innerHTML = `
      <div class="${s.recallMode ? "recall-mode" : ""}">
        <div class="study-hero" style="--study-accent:${accent};">
          <div class="study-hero-top">
            <div class="chip-row" style="gap:8px;">
              <button class="btn btn-xs" onclick="switchView('library')">← 返回题库</button>
              <span class="badge" style="background:${accent}18;color:${accent};">${esc(meta.subject || "通用")}</span>
              <span class="${examBadgeClass(et)}">${esc(et)}</span>
              <span class="badge badge-ok">${esc(srcLabel)}</span>
              <span class="badge badge-gray">${ICONS.clock} 预计 ${g.estimated_minutes || 5} 分钟</span>
            </div>
            <button class="btn btn-xs btn-ghost" onclick="proceedFromStudyToQuiz()">跳过梳理直接做题 →</button>
          </div>
          <h2 class="study-title">考前知识点梳理 · ${esc(meta.title || "")}</h2>
          <p class="study-summary">${esc(g.summary || "")}</p>
          <div class="study-progress-wrap">
            <span style="font-size:12.5px;font-weight:700;color:var(--ink-muted);white-space:nowrap;">梳理进度 ${masteredCnt}/${secs.length}</span>
            <div class="study-progress-track"><div class="study-progress-fill" style="width:${pct}%"></div></div>
            <span style="font-size:12.5px;font-weight:700;color:${allMastered ? "var(--ok)" : "var(--ink-subtle)"};">${pct}%</span>
          </div>
          <div class="study-toolbar">
            <div class="chip-row" style="gap:8px;">
              <button class="btn btn-xs ${s.recallMode ? "btn-primary" : ""}" onclick="toggleStudyRecallMode()">
                ${ICONS.eye} ${s.recallMode ? "关闭背诵自检" : "背诵自检模式"}
              </button>
              <button class="btn btn-xs" onclick="toggleAllStudyMastered()">${allMastered ? "重置掌握标记" : "全部标为已掌握"}</button>
              <button class="btn btn-xs btn-ghost" onclick="toggleAllStudyCollapsed()">${allCollapsed ? "全部展开" : "全部折叠"}</button>
            </div>
            <div class="chip-row" style="gap:8px;">
              <button class="btn btn-xs btn-soft" onclick="triggerAiKnowledgeGuide()" ${s.aiGenerating ? "disabled" : ""}>
                ${ICONS.sparkles} ${s.aiGenerating ? "AI 正在提炼知识点..." : (s.hasSavedGuide ? "AI 重新深度梳理" : "AI 深度梳理并保存")}
              </button>
            </div>
          </div>
        </div>

        ${draftNotice}

        <div class="study-modules">${modulesHtml}</div>

        <div class="study-bottom-grid">
          <div class="study-callout">
            <h4 style="color:var(--warn);">考前高频避坑</h4>
            ${pitfallsHtml}
          </div>
          <div class="study-callout">
            <h4 style="color:var(--primary);">本卷答题策略</h4>
            ${tipsHtml}
          </div>
        </div>

        <div class="study-cta-bar">
          <div class="chip-row" style="gap:10px;">
            <span style="font-size:13px;font-weight:700;color:${allMastered ? "var(--ok)" : "var(--ink-muted)"};">
              ${allMastered ? "全部模块已过完，状态拉满！" : `已过 ${masteredCnt}/${secs.length} 个模块，随时可以开刷`}
            </span>
            <div class="chip-row" style="gap:6px;">
              <button class="chip ${s.mode === "full" ? "active" : ""}" onclick="setStudyTargetMode('full')">整卷 (${st.total_count || 0}题)</button>
              ${st.objective_count ? `<button class="chip ${s.mode === "objective" ? "active" : ""}" onclick="setStudyTargetMode('objective')">只刷选择 (${st.objective_count})</button>` : ""}
              ${st.subjective_count ? `<button class="chip ${s.mode === "subjective" ? "active" : ""}" onclick="setStudyTargetMode('subjective')">只刷大题 (${st.subjective_count})</button>` : ""}
            </div>
          </div>
          <button class="btn btn-primary" onclick="proceedFromStudyToQuiz()">
            ${ICONS.play} 梳理完毕，开始做题 →
          </button>
        </div>
      </div>
    `;
  }

  // ---------------- Runner ----------------
  window.startQuiz = async function (quizId, mode = "full", customQids = null) {
    const quiz = await api(`/api/quizzes/${encodeURIComponent(quizId)}`);
    let qs = quiz.questions || [];
    if (Array.isArray(customQids) && customQids.length) {
      const set = new Set(customQids);
      qs = qs.filter((q) => set.has(q.id));
    } else if (mode === "objective") {
      qs = qs.filter((q) => q.type !== "subjective");
    } else if (mode === "subjective") {
      qs = qs.filter((q) => q.type === "subjective");
    }
    if (!qs.length) { toast("该模式下没有可用题目"); return; }

    if (state.runner && state.runner.timerId) clearInterval(state.runner.timerId);
    const draftKey = `quiz_draft_${quiz.id}_${mode}`;
    let savedDraft = null;
    try { savedDraft = JSON.parse(localStorage.getItem(draftKey) || "null"); } catch (e) {}

    const r = {
      sessionId: "s" + Date.now().toString(36),
      draftKey, quiz, questions: qs, mode,
      curIdx: 0, viewMode: "single", instantCheck: false,
      answers: (savedDraft && !customQids && savedDraft.answers) || {},
      photos: (savedDraft && !customQids && savedDraft.photos) || {},
      photoUrls: {}, flags: {}, checked: {}, showHint: {},
      elapsedSec: 0, paused: false, timerId: null
    };
    Object.values(r.photos).flat().forEach((fn) => { r.photoUrls[fn] = `/uploads/${fn}`; });

    r.timerId = setInterval(() => {
      if (!r.paused && state.view === "runner") {
        r.elapsedSec += 1;
        const el = document.getElementById("runner-timer");
        if (el) el.textContent = fmtSec(r.elapsedSec);
      }
    }, 1000);

    state.runner = r;
    updateRunnerNavBadge();
    switchView("runner");
  };

  function saveDraft() {
    const r = state.runner;
    if (!r) return;
    try { localStorage.setItem(r.draftKey, JSON.stringify({ answers: r.answers, photos: r.photos })); } catch (e) {}
    updateRunnerNavBadge();
  }

  function isAnswered(r, q) {
    const ans = r.answers[q.id];
    const ph = r.photos[q.id] || [];
    if (q.type === "subjective") return (ans && String(ans).trim().length > 0) || ph.length > 0;
    if (Array.isArray(ans)) return ans.length > 0;
    return Boolean(ans && String(ans).trim());
  }

  function typeLabel(q) {
    if (q.type === "single") return "单选题";
    if (q.type === "multi") return "多选题";
    if (q.type === "true_false") return "判断题";
    if (q.type === "fill") return "填空题";
    return q.subtype || "大题";
  }

  function renderRunner() {
    const container = document.getElementById("runner-container");
    const r = state.runner;
    if (!r) {
      container.innerHTML = `<div class="card empty-state">还没有开始的试卷，去「题库与导入」挑一套题开始吧。</div>`;
      return;
    }

    const doneCount = r.questions.filter((q) => isAnswered(r, q)).length;
    const pct = Math.round((doneCount / Math.max(1, r.questions.length)) * 100);
    const modeLabel = r.mode === "objective" ? "只刷选择题" : r.mode === "subjective" ? "只刷大题" : r.mode === "wrong_retry" ? "错题专项重练" : "整卷模式";

    const barHtml = `
      <div class="runner-bar">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <strong style="font-size:15px;">${esc(r.quiz.title)}</strong>
          <span class="badge">${modeLabel}</span>
          <span style="color:var(--ink-muted);font-size:13px;">进度 ${doneCount} / ${r.questions.length}</span>
        </div>
        <div class="chip-row">
          <button class="btn btn-xs btn-ghost" onclick="openStudyGuide('${esc(r.quiz.id)}', '${esc(r.mode)}')">${ICONS.book} 知识梳理</button>
          <span class="timer-pill">${ICONS.clock} <span id="runner-timer">${fmtSec(r.elapsedSec)}</span></span>
          <button class="btn btn-xs btn-ghost" onclick="togglePause()">${r.paused ? "继续" : "暂停"}</button>
          <button class="btn btn-xs" onclick="toggleViewMode()">${r.viewMode === "single" ? "整卷浏览" : "逐题模式"}</button>
          <label style="display:inline-flex;align-items:center;gap:4px;font-size:12.5px;color:var(--ink-muted);cursor:pointer;">
            <input type="checkbox" ${r.instantCheck ? "checked" : ""} onchange="toggleInstantCheck(this.checked)" />
            即刻看解析
          </label>
          <button class="btn btn-sm btn-primary" onclick="submitAttempt()">交卷并自动批改</button>
        </div>
        <div class="runner-progress-track"><div class="runner-progress-fill" style="width:${pct}%"></div></div>
      </div>
    `;

    const dotsHtml = r.questions.map((q, idx) => {
      const cls = ["q-dot"];
      if (q.type === "subjective") cls.push("subj-dot");
      if (isAnswered(r, q)) cls.push("answered");
      if (r.viewMode === "single" && idx === r.curIdx) cls.push("current");
      if (r.flags[q.id]) cls.push("flagged");
      return `<button class="${cls.join(" ")}" title="第 ${idx + 1} 题 · ${typeLabel(q)}" onclick="jumpToQuestion(${idx})">${idx + 1}</button>`;
    }).join("");

    const flagCount = Object.values(r.flags).filter(Boolean).length;
    const sidebarHtml = `
      <div class="card runner-sidebar">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong>答题卡</strong>
          <span class="badge badge-gray">${doneCount}/${r.questions.length}</span>
        </div>
        <div class="nav-grid">${dotsHtml}</div>
        <div class="legend-row">
          <span class="legend-dot"><i style="background:var(--primary-soft);border:1px solid var(--primary-border);"></i>已答 ${doneCount}</span>
          <span class="legend-dot"><i style="background:var(--surface-soft);border:1px dashed var(--border-strong);"></i>大题</span>
          <span class="legend-dot"><i style="background:#f59e0b;"></i>标记 ${flagCount}</span>
        </div>
        <div style="font-size:11.5px;color:var(--ink-subtle);margin-top:10px;line-height:1.55;">
          快捷键：A-D / 1-4 选选项 · ← / → 切题 · 大题区支持 Ctrl+V 直接贴图
        </div>
      </div>
    `;

    const qsToRender = r.viewMode === "single"
      ? [{ q: r.questions[r.curIdx], idx: r.curIdx }]
      : r.questions.map((q, idx) => ({ q, idx }));

    const cardsHtml = qsToRender.map(({ q, idx }) => renderQuestionCard(r, q, idx)).join("");
    const curQid = (r.questions[r.curIdx] && r.questions[r.curIdx].id) || "";
    const navFooter = r.viewMode === "single"
      ? `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;">
          <button class="btn" ${r.curIdx === 0 ? "disabled" : ""} onclick="jumpToQuestion(${r.curIdx - 1})">← 上一题</button>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-ghost" onclick="toggleFlag('${esc(curQid)}')">${ICONS.flag} ${r.flags[curQid] ? "取消标记" : "标记本题"}</button>
            ${r.curIdx === r.questions.length - 1
              ? `<button class="btn btn-primary" onclick="submitAttempt()">交卷并自动批改</button>`
              : `<button class="btn btn-primary" onclick="jumpToQuestion(${r.curIdx + 1})">下一题 →</button>`
            }
          </div>
        </div>
      `
      : `<div style="text-align:center;margin:20px 0;"><button class="btn btn-primary" onclick="submitAttempt()">交卷并自动批改</button></div>`;

    container.innerHTML = `${barHtml}<div class="runner-layout"><div>${cardsHtml}${navFooter}</div>${sidebarHtml}</div>`;
  }

  function renderQuestionCard(r, q, idx) {
    const tagsHtml = (q.tags || []).slice(0, 4).map((t) => `<span class="badge badge-gray">${esc(t)}</span>`).join(" ");
    let bodyHtml = "";

    if (q.type === "single" || q.type === "multi" || q.type === "true_false") {
      const sel = r.answers[q.id] || [];
      const selSet = new Set(Array.isArray(sel) ? sel : [sel]);
      const checked = r.instantCheck && r.checked[q.id];
      const ansSet = new Set(q.answer || []);

      bodyHtml = `<div class="opt-list">` + (q.options || []).map((opt) => {
        const cls = ["opt-item"];
        if (checked) {
          if (ansSet.has(opt.key)) cls.push("correct");
          else if (selSet.has(opt.key)) cls.push("wrong");
        } else if (selSet.has(opt.key)) {
          cls.push("selected");
        }
        return `
          <div class="${cls.join(" ")}" onclick="selectOption('${esc(q.id)}', '${esc(opt.key)}', '${q.type}')">
            <span class="opt-key">${esc(opt.key)}</span>
            <div>${esc(opt.text)}</div>
          </div>
        `;
      }).join("") + `</div>`;

      if (q.type === "multi" && r.instantCheck && !checked) {
        bodyHtml += `<div style="margin-top:12px;"><button class="btn btn-sm btn-soft" onclick="checkMultiInstant('${esc(q.id)}')">确认本题答案</button></div>`;
      }
      if (checked) {
        const isOk = selSet.size === ansSet.size && [...selSet].every((x) => ansSet.has(x));
        bodyHtml += `<div class="explain-box ${isOk ? "ok" : "bad"}"><strong>${isOk ? "回答正确" : `回答有误 · 正确答案：${(q.answer || []).join("")}`}</strong>\n${esc(q.explanation || "暂无解析")}</div>`;
      }
    } else if (q.type === "fill") {
      const val = r.answers[q.id] || "";
      bodyHtml = `
        <div class="answer-sheet">
          <input type="text" class="subj-textarea" style="min-height:48px;height:48px;padding:10px 14px;" value="${esc(val)}"
            placeholder="在这里输入填空答案..." oninput="onTextAnswer('${esc(q.id)}', this.value)" />
        </div>
      `;
    } else {
      const val = r.answers[q.id] || "";
      const photos = r.photos[q.id] || [];
      const thumbs = photos.map((fn) => {
        const url = r.photoUrls[fn] || `/uploads/${fn}`;
        return `
          <div class="photo-thumb">
            <img src="${esc(url)}" alt="手写照片" onclick="openLightbox('${esc(url)}')" />
            <div class="photo-thumb-actions">
              <button class="photo-mini-btn" title="顺时针旋转 90°" onclick="rotatePhoto('${esc(q.id)}', '${esc(fn)}')">↻ 旋转</button>
              <button class="photo-mini-btn del" onclick="removePhoto('${esc(q.id)}', '${esc(fn)}')">删</button>
            </div>
          </div>
        `;
      }).join("");

      bodyHtml = `
        <div ondragover="event.preventDefault()" ondrop="onDropPhoto(event, '${esc(q.id)}')">
          <div class="answer-sheet">
            <textarea class="subj-textarea" placeholder="可以直接敲字作答；写纸上的话点下方「手机扫码拍照」、电脑摄像头、选图，或直接 Ctrl+V 贴图..."
              oninput="onTextAnswer('${esc(q.id)}', this.value)"
              onpaste="onPastePhoto(event, '${esc(q.id)}')">${esc(val)}</textarea>
            <div class="sheet-dock">
              <div class="chip-row">
                <button class="btn btn-sm btn-soft" onclick="openQrModal('${esc(q.id)}')">${ICONS.phone} 手机扫码拍照</button>
                <button class="btn btn-sm" onclick="openCamModal('${esc(q.id)}')">${ICONS.camera} 电脑拍照</button>
                <input type="file" id="file-photo-${esc(q.id)}" accept="image/*" multiple style="display:none;" onchange="onPickPhotoFiles(event, '${esc(q.id)}')" />
                <button class="btn btn-sm" onclick="document.getElementById('file-photo-${esc(q.id)}').click()">${ICONS.image} 选图 / 贴图</button>
              </div>
              <div class="chip-row">
                <span id="char-count-${esc(q.id)}" style="font-size:12px;color:var(--ink-subtle);">${val.length} 字 · ${photos.length} 图</span>
                ${q.hints ? `<button class="btn btn-xs btn-ghost" onclick="toggleHint('${esc(q.id)}')">${ICONS.bulb} ${r.showHint[q.id] ? "隐藏提示" : "审题提示"}</button>` : ""}
              </div>
            </div>
          </div>
          ${thumbs ? `<div class="photo-strip">${thumbs}</div>` : ""}
          ${r.showHint[q.id] && q.hints ? `<div class="hint-box"><strong>审题思路：</strong>${esc(q.hints)}</div>` : ""}
        </div>
      `;
    }

    const numStr = `${String(idx + 1).padStart(2, "0")} / ${String(r.questions.length).padStart(2, "0")}`;
    return `
      <div class="card q-card" id="qcard-${idx}">
        <div class="q-header">
          <div class="chip-row">
            <span class="q-num-pill">${numStr}</span>
            <span class="badge">${typeLabel(q)}</span>
            <span class="badge badge-warn">${q.score} 分</span>
            ${tagsHtml}
          </div>
          <button class="btn btn-xs btn-ghost" style="${r.flags[q.id] ? "color:var(--warn);" : ""}" onclick="toggleFlag('${esc(q.id)}')">
            ${ICONS.flag} ${r.flags[q.id] ? "已标记" : esc(q.id)}
          </button>
        </div>
        <div class="q-stem">${esc(q.stem)}</div>
        ${bodyHtml}
      </div>
    `;
  }

  window.jumpToQuestion = function (idx) {
    const r = state.runner;
    if (!r || idx < 0 || idx >= r.questions.length) return;
    r.curIdx = idx;
    if (r.viewMode === "all") {
      const el = document.getElementById(`qcard-${idx}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      renderRunner();
    }
  };
  window.togglePause = function () { if (state.runner) { state.runner.paused = !state.runner.paused; renderRunner(); } };
  window.toggleViewMode = function () { if (state.runner) { state.runner.viewMode = state.runner.viewMode === "single" ? "all" : "single"; renderRunner(); } };
  window.toggleInstantCheck = function (checked) { if (state.runner) { state.runner.instantCheck = checked; renderRunner(); } };
  window.toggleFlag = function (qid) { if (state.runner) { state.runner.flags[qid] = !state.runner.flags[qid]; renderRunner(); } };
  window.toggleHint = function (qid) { if (state.runner) { state.runner.showHint[qid] = !state.runner.showHint[qid]; renderRunner(); } };

  window.selectOption = function (qid, key, qtype) {
    const r = state.runner;
    if (!r) return;
    if (qtype === "multi") {
      const cur = new Set(Array.isArray(r.answers[qid]) ? r.answers[qid] : []);
      if (cur.has(key)) cur.delete(key);
      else cur.add(key);
      r.answers[qid] = Array.from(cur).sort();
    } else {
      r.answers[qid] = [key];
      if (r.instantCheck) r.checked[qid] = true;
    }
    saveDraft();
    renderRunner();
  };

  window.checkMultiInstant = function (qid) { if (state.runner) { state.runner.checked[qid] = true; renderRunner(); } };

  window.onTextAnswer = function (qid, val) {
    const r = state.runner;
    if (!r) return;
    r.answers[qid] = val;
    saveDraft();
    const el = document.getElementById(`char-count-${qid}`);
    if (el) el.textContent = `${val.length} 字 · ${(r.photos[qid] || []).length} 图`;
  };

  // ---------------- Photo Upload / Paste / Webcam / Mobile QR ----------------
  async function uploadDataUrlForQid(qid, dataUrl, filename = "photo.jpg") {
    const r = state.runner;
    if (!r) return;
    const res = await api("/api/upload-photo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: state.netInfo.upload_token, session_id: r.sessionId, qid, data_url: dataUrl, filename
      })
    });
    if (!r.photos[qid]) r.photos[qid] = [];
    if (!r.photos[qid].includes(res.filename)) r.photos[qid].push(res.filename);
    r.photoUrls[res.filename] = res.url;
    saveDraft();
    renderRunner();
    toast("照片已附加到本题");
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onerror = () => reject(new Error("读取图片失败"));
      fr.onload = () => resolve(fr.result);
      fr.readAsDataURL(file);
    });
  }

  window.onPickPhotoFiles = async function (evt, qid) {
    for (const f of Array.from(evt.target.files || [])) {
      if (f.type.startsWith("image/")) await uploadDataUrlForQid(qid, await readFileAsDataUrl(f), f.name);
    }
    evt.target.value = "";
  };

  window.onDropPhoto = async function (evt, qid) {
    evt.preventDefault();
    for (const f of Array.from((evt.dataTransfer && evt.dataTransfer.files) || [])) {
      if (f.type.startsWith("image/")) await uploadDataUrlForQid(qid, await readFileAsDataUrl(f), f.name);
    }
  };

  window.onPastePhoto = async function (evt, qid) {
    for (const it of Array.from((evt.clipboardData && evt.clipboardData.items) || [])) {
      if (it.type && it.type.startsWith("image/")) {
        const file = it.getAsFile();
        if (file) {
          evt.preventDefault();
          await uploadDataUrlForQid(qid, await readFileAsDataUrl(file), "paste.png");
        }
      }
    }
  };

  window.rotatePhoto = async function (qid, filename) {
    const res = await api("/api/rotate-photo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename })
    });
    if (state.runner) { state.runner.photoUrls[filename] = res.url; renderRunner(); }
    toast("已顺时针旋转 90°");
  };

  window.removePhoto = async function (qid, filename) {
    await api(`/api/photo/${encodeURIComponent(filename)}?t=${encodeURIComponent(state.netInfo.upload_token)}`, { method: "DELETE" });
    if (state.runner && state.runner.photos[qid]) {
      state.runner.photos[qid] = state.runner.photos[qid].filter((f) => f !== filename);
      saveDraft();
      renderRunner();
    }
  };

  window.openQrModal = async function (qid) {
    const r = state.runner;
    if (!r) return;
    state.qrTargetQid = qid;
    const q = r.questions.find((x) => x.id === qid) || { id: qid, stem: "" };
    document.getElementById("qr-modal-title").textContent = `手机扫码拍照 · ${q.id}`;
    await api("/api/mobile-register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: r.sessionId, qid, title: `${r.quiz.subject} · ${q.id} (${typeLabel(q)})`, stem: q.stem })
    });
    state.netInfo = await api("/api/network-info");
    const sel = document.getElementById("qr-ip-select");
    const cands = state.netInfo.candidates || [];
    sel.innerHTML = cands.length
      ? cands.map((c) => `<option value="${esc(c.ip)}">${esc(c.label)}</option>`).join("")
      : `<option value="127.0.0.1">未检测到局域网 IP (127.0.0.1)</option>`;
    sel.onchange = () => refreshQrCode();
    await refreshQrCode();
    openModal("modal-qr");
    clearInterval(state.qrPollId);
    state.qrPollId = setInterval(pollSessionPhotos, 1500);
    pollSessionPhotos();
  };

  async function refreshQrCode() {
    const r = state.runner;
    if (!r || !state.qrTargetQid) return;
    const ip = document.getElementById("qr-ip-select").value || state.netInfo.primary_ip;
    const url = `http://${ip}:${state.netInfo.port}/m?t=${encodeURIComponent(state.netInfo.upload_token)}&sid=${encodeURIComponent(r.sessionId)}&qid=${encodeURIComponent(state.qrTargetQid)}`;
    document.getElementById("qr-url-text").textContent = url;
    document.getElementById("qr-svg-box").innerHTML = await api(`/api/qr?text=${encodeURIComponent(url)}`);
  }

  async function pollSessionPhotos() {
    const r = state.runner;
    const qid = state.qrTargetQid;
    if (!r || !qid) return;
    try {
      const res = await api(`/api/session-photos?session=${encodeURIComponent(r.sessionId)}&qid=${encodeURIComponent(qid)}`);
      const cur = r.photos[qid] || [];
      let changed = false;
      (res.photos || []).forEach((p) => {
        if (!cur.includes(p.filename)) { cur.push(p.filename); r.photoUrls[p.filename] = p.url; changed = true; }
      });
      if (changed) {
        r.photos[qid] = cur;
        saveDraft();
        renderRunner();
        toast("收到手机刚拍的照片！");
      }
      document.getElementById("qr-live-photos").innerHTML = (r.photos[qid] || []).map((fn) => {
        const u = r.photoUrls[fn] || `/uploads/${fn}`;
        return `<div class="photo-thumb" style="width:88px;height:88px;"><img src="${esc(u)}" onclick="openLightbox('${esc(u)}')" /></div>`;
      }).join("");
    } catch (e) {}
  }

  window.closeQrModal = function () {
    clearInterval(state.qrPollId);
    state.qrPollId = null;
    state.qrTargetQid = null;
    closeModal("modal-qr");
  };

  window.openCamModal = async function (qid) {
    state.camTargetQid = qid;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1600 } } });
      state.camStream = stream;
      document.getElementById("cam-video").srcObject = stream;
      openModal("modal-cam");
    } catch (err) { toast("无法打开电脑摄像头：" + err.message); }
  };

  window.closeCamModal = function () {
    if (state.camStream) { state.camStream.getTracks().forEach((t) => t.stop()); state.camStream = null; }
    state.camTargetQid = null;
    closeModal("modal-cam");
  };

  async function captureWebcam() {
    const vid = document.getElementById("cam-video");
    const canvas = document.getElementById("cam-canvas");
    if (!vid.videoWidth || !state.camTargetQid) return;
    canvas.width = vid.videoWidth;
    canvas.height = vid.videoHeight;
    canvas.getContext("2d").drawImage(vid, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    const qid = state.camTargetQid;
    closeCamModal();
    await uploadDataUrlForQid(qid, dataUrl, "webcam.jpg");
  }

  // ---------------- Submit & Async Grading ----------------
  window.submitAttempt = async function () {
    const r = state.runner;
    if (!r) return;
    const unanswered = r.questions.filter((q) => !isAnswered(r, q)).length;
    if (unanswered > 0 && !confirm(`还有 ${unanswered} 题未作答，确定现在交卷并自动批改吗？`)) return;

    openModal("modal-grading");
    document.getElementById("grading-status-text").textContent = "正在自动判分选择题...";
    document.getElementById("grading-bar-fill").style.width = "18%";

    try {
      const res = await api("/api/attempts/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quiz_id: r.quiz.id,
          subset_qids: r.questions.map((q) => q.id),
          answers: r.answers,
          photos: r.photos,
          elapsed_sec: r.elapsedSec,
          mode: r.mode
        })
      });
      await pollGradeJob(res.job_id);
      try { localStorage.removeItem(r.draftKey); } catch (e) {}
    } catch (err) {
      closeModal("modal-grading");
      toast("交卷失败：" + err.message);
    }
  };

  async function pollGradeJob(jobId) {
    while (true) {
      const job = await api(`/api/jobs/${encodeURIComponent(jobId)}`);
      const statusEl = document.getElementById("grading-status-text");
      const bar = document.getElementById("grading-bar-fill");
      if (job.phase === "grading_subjective") {
        const tot = Math.max(1, job.total_subjective || 1);
        const done = job.done_subjective || 0;
        statusEl.textContent = `选择题已完成，正在批改大题（${done}/${tot}）...`;
        bar.style.width = `${Math.min(82, 25 + Math.round((done / tot) * 55))}%`;
      } else if (job.phase === "summarizing") {
        statusEl.textContent = "正在生成错题复盘四要素与考前学习总结...";
        bar.style.width = "92%";
      } else if (job.phase === "done") {
        bar.style.width = "100%";
        closeModal("modal-grading");
        await openAttemptResult(job.attempt_id);
        return;
      } else if (job.phase === "error") {
        closeModal("modal-grading");
        toast("批改出错：" + (job.error || "未知错误"));
        return;
      }
      await new Promise((res) => setTimeout(res, 700));
    }
  }

  // ---------------- Result & Summary View ----------------
  window.openAttemptResult = async function (attemptId) {
    const data = await api(`/api/attempts/${encodeURIComponent(attemptId)}`);
    state.result = { attempt: data.attempt, quiz: data.quiz, filter: "all" };
    switchView("result");
  };

  function buildScoreRingSvg(earned, max, pct) {
    const r = 64;
    const c = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    const offset = c * (1 - clamped / 100);
    const color = clamped >= 85 ? "var(--ok)" : clamped >= 65 ? "var(--primary)" : clamped >= 45 ? "var(--warn)" : "var(--bad)";
    return `
      <div class="ring-box">
        <svg class="score-ring" viewBox="0 0 156 156">
          <circle class="ring-bg" cx="78" cy="78" r="${r}" />
          <circle class="ring-fg" cx="78" cy="78" r="${r}" stroke="${color}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" />
        </svg>
        <div class="ring-center">
          <div class="ring-score" style="color:${color};">${earned}<span style="font-size:15px;color:var(--ink-subtle);font-weight:700;">/${max}</span></div>
          <div class="ring-sub">得分率 ${clamped}%</div>
        </div>
      </div>
    `;
  }

  function renderResult() {
    const container = document.getElementById("result-container");
    if (!state.result) {
      container.innerHTML = `<div class="card empty-state">还没有批改结果，交卷后或从「历史与错题」点开任意记录即可查看。</div>`;
      return;
    }

    const { attempt, quiz, filter } = state.result;
    const stats = attempt.stats || {};
    const summary = attempt.summary || {};
    const qMap = Object.fromEntries(((quiz && quiz.questions) || []).map((q) => [q.id, q]));
    const items = attempt.graded_items || [];
    const hasSubj = items.some((x) => x.kind === "subjective");
    const needAiHint = hasSubj && items.some((x) => x.graded_by === "local_fallback" || x.graded_by === "ai_error");

    const bannerHtml = needAiHint
      ? `<div class="banner-warn">
           <div><strong>提示：</strong>有大题暂未完成 AI 精批（未填 Key 或网络波动）。配置 Key 后可一键重批，文字和手写照片都完整保留。</div>
           <div style="display:flex;gap:8px;">
             <button class="btn btn-sm" onclick="openSettingsModal()">配置 AI Key</button>
             <button class="btn btn-sm btn-primary" onclick="regradeAttempt('${esc(attempt.attempt_id)}')">${ICONS.sparkles} 重新 AI 批改全部大题</button>
           </div>
         </div>`
      : "";

    const secBars = (stats.section_stats || []).map((s) => `
      <div class="bar-row">
        <span>${esc(s.section)}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${s.pct}%"></div></div>
        <span style="text-align:right;font-weight:700;font-variant-numeric:tabular-nums;">${s.earned}/${s.max}</span>
      </div>
    `).join("");

    const weakTags = (stats.weak_tags || []).length
      ? stats.weak_tags.map((w) => `<span class="badge badge-bad">${esc(w.tag)}（失 ${w.missed} 分）</span>`).join(" ")
      : `<span class="badge badge-ok">暂无明显薄弱标签</span>`;

    const wrongRows = (stats.wrong_four_elements || []).map((w) => `
      <tr>
        <td><strong>${esc(w.qid)}</strong><div style="font-size:12px;color:var(--ink-muted);margin-top:2px;">${esc(w.stem_short)}</div></td>
        <td><span class="badge badge-bad">${esc(w.score_text)}</span></td>
        <td>${esc(w.how_wrong)}</td>
        <td>${esc(w.how_to_fix)}</td>
        <td>${esc(w.reason)}</td>
      </tr>
    `).join("");

    const actionsHtml = (summary.action_items || []).map((a, i) => `
      <div class="action-row"><span class="action-num">${i + 1}</span><div>${esc(a)}</div></div>
    `).join("");
    const pitfallsHtml = (summary.pitfalls || []).map((p) => `<span class="badge badge-warn">${esc(p)}</span>`).join(" ");

    const wrongQids = items.filter((x) => Number(x.earned) < Number(x.max_score)).map((x) => x.qid);
    const filteredItems = items.filter((it) => {
      if (filter === "wrong") return Number(it.earned) < Number(it.max_score);
      if (filter === "subjective") return it.kind === "subjective";
      return true;
    });

    const detailCards = filteredItems.map((it) => renderGradedCard(attempt, qMap[it.qid] || {}, it)).join("");

    container.innerHTML = `
      ${bannerHtml}
      <div class="card" style="margin-bottom:16px;">
        <div class="section-head" style="margin-bottom:14px;">
          <div>
            <h2 style="margin:0;">${esc(attempt.quiz_title)} · 批改报告</h2>
            <div style="font-size:12.5px;color:var(--ink-subtle);margin-top:3px;">${esc(attempt.created_at)}</div>
          </div>
          <div class="chip-row">
            ${wrongQids.length ? `<button class="btn btn-sm btn-primary" onclick='retryWrongQuestions("${esc(attempt.quiz_id)}", ${JSON.stringify(wrongQids)})'>${ICONS.redo} 重做错题 (${wrongQids.length})</button>` : ""}
            <button class="btn btn-sm" onclick="downloadReviewMd('${esc(attempt.attempt_id)}')">${ICONS.download} 导出 Obsidian MD</button>
            <button class="btn btn-sm" onclick="copyReviewMd('${esc(attempt.attempt_id)}')">${ICONS.copy} 复制 MD</button>
            ${hasSubj ? `<button class="btn btn-sm btn-soft" onclick="regradeAttempt('${esc(attempt.attempt_id)}')">${ICONS.sparkles} 重批全部大题</button>` : ""}
          </div>
        </div>

        <div class="score-hero">
          ${buildScoreRingSvg(stats.total_earned, stats.total_max, stats.accuracy_pct)}
          <div>
            <div class="kpi-grid">
              <div class="kpi-tile"><div class="k-label">客观题得分</div><div class="k-val">${stats.obj_earned} / ${stats.obj_max}</div></div>
              <div class="kpi-tile"><div class="k-label">大题得分</div><div class="k-val">${stats.subj_earned} / ${stats.subj_max}</div></div>
              <div class="kpi-tile"><div class="k-label">本次用时</div><div class="k-val">${fmtSec(attempt.elapsed_sec)}</div></div>
              <div class="kpi-tile"><div class="k-label">批改引擎</div><div class="k-val" style="font-size:14px;">${esc(attempt.model || "local")}</div></div>
            </div>
            ${secBars}
            <div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
              <strong style="font-size:12.5px;color:var(--ink-muted);">薄弱考点：</strong>${weakTags}
            </div>
          </div>
        </div>
      </div>

      <div class="card briefing-card" style="margin-bottom:16px;">
        <div class="section-head" style="margin-bottom:8px;">
          <h2 style="margin:0;">复习总结与提分建议</h2>
          <span class="badge">${summary.source && summary.source.startsWith("ai:") ? "AI 深度总结" : "本地规则总结"}</span>
        </div>
        <p style="margin:4px 0 8px;font-size:16px;font-weight:800;color:var(--primary);">${esc(summary.headline || "")}</p>
        <p style="margin:0 0 12px;color:var(--ink);">${esc(summary.diagnosis || "")}</p>
        ${actionsHtml ? `<div><strong style="font-size:13px;color:var(--ink-muted);">下一步复习行动</strong><div class="action-list">${actionsHtml}</div></div>` : ""}
        ${pitfallsHtml ? `<div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;"><strong style="font-size:13px;color:var(--ink-muted);">易混避坑：</strong>${pitfallsHtml}</div>` : ""}
      </div>

      <div class="card" style="margin-bottom:18px;">
        <h2 style="margin:0 0 12px;font-size:17px;">错题复盘四要素表</h2>
        ${wrongRows
          ? `<div style="overflow-x:auto;"><table class="clean-table"><thead><tr><th>哪一题</th><th>得分</th><th>怎么错的</th><th>怎么改</th><th>原因 / 考点</th></tr></thead><tbody>${wrongRows}</tbody></table></div>`
          : `<div class="explain-box ok" style="margin-top:0;">本场全卷满分，暂无错题！</div>`
        }
      </div>

      <div class="section-head">
        <h2>逐题解析与明细</h2>
        <div class="chip-row">
          <button class="chip ${filter === "all" ? "active" : ""}" onclick="setResultFilter('all')">全部 (${items.length})</button>
          <button class="chip ${filter === "wrong" ? "active" : ""}" onclick="setResultFilter('wrong')">错题与失分 (${wrongQids.length})</button>
          <button class="chip ${filter === "subjective" ? "active" : ""}" onclick="setResultFilter('subjective')">只看大题</button>
        </div>
      </div>
      ${detailCards || `<div class="card empty-state">当前筛选条件下没有题目。</div>`}
    `;
  }

  function renderGradedCard(attempt, q, it) {
    const isFull = Number(it.earned) >= Number(it.max_score) && Number(it.max_score) > 0;
    const borderCls = isFull ? "review-card-ok" : Number(it.earned) > 0 ? "review-card-warn" : "review-card-bad";
    const scoreBadge = isFull
      ? `<span class="badge badge-ok">${it.earned} / ${it.max_score} 分</span>`
      : Number(it.earned) > 0
      ? `<span class="badge badge-warn">${it.earned} / ${it.max_score} 分</span>`
      : `<span class="badge badge-bad">${it.earned} / ${it.max_score} 分</span>`;

    if (it.kind === "objective") {
      const ua = Array.isArray(it.user_answer) ? (it.user_answer.join("") || "未作答") : (it.user_answer || "未作答");
      const ca = Array.isArray(it.correct_answer) ? it.correct_answer.join("") : String(it.correct_answer || "");
      const opts = (q.options || []).map((o) => {
        const isC = (it.correct_answer || []).includes(o.key);
        const isU = (it.user_answer || []).includes(o.key);
        const cls = isC ? "opt-item correct" : isU ? "opt-item wrong" : "opt-item";
        return `<div class="${cls}" style="cursor:default;"><span class="opt-key">${esc(o.key)}</span><div>${esc(o.text)}</div></div>`;
      }).join("");
      return `
        <div class="card q-card ${borderCls}">
          <div class="q-header">
            <div class="chip-row"><strong>${esc(it.qid)}</strong><span class="badge badge-gray">${typeLabel(q)}</span>${scoreBadge}</div>
            <span style="font-size:13px;">你的答案：<strong>${esc(ua)}</strong> ｜ 标准答案：<strong style="color:var(--ok);">${esc(ca)}</strong></span>
          </div>
          <div class="q-stem">${esc(q.stem || "")}</div>
          ${opts ? `<div class="opt-list">${opts}</div>` : ""}
          <div class="explain-box ${isFull ? "ok" : "bad"}"><strong>解析：</strong>${esc(it.explanation || q.explanation || "暂无解析")}</div>
        </div>
      `;
    }

    const photosHtml = (it.photos || []).map((fn) => {
      const url = `/uploads/${fn}`;
      return `<div class="photo-thumb"><img src="${esc(url)}" onclick="openLightbox('${esc(url)}')" /></div>`;
    }).join("");

    const rbRows = (it.rubric_breakdown || []).map((r) => `
      <tr>
        <td>${esc(r.point)}</td>
        <td style="white-space:nowrap;font-weight:700;">${r.earned} / ${r.max}</td>
        <td>${esc(r.comment || "")}</td>
      </tr>
    `).join("");

    const strengths = (it.strengths || []).map((s) => `<li>${esc(s)}</li>`).join("");
    const issues = (it.issues || []).map((s) => `<li>${esc(s)}</li>`).join("");

    return `
      <div class="card q-card ${borderCls}">
        <div class="q-header">
          <div class="chip-row">
            <strong>${esc(it.qid)}</strong>
            <span class="badge">${esc(it.subtype || "大题")}</span>
            ${scoreBadge}
            <span class="badge badge-gray">${esc(it.graded_by || "")}</span>
          </div>
          <div class="chip-row">
            <label style="font-size:12.5px;color:var(--ink-muted);">手动调分：
              <input type="number" step="0.5" min="0" max="${it.max_score}" value="${it.earned}"
                style="width:68px;padding:3px 7px;border:1px solid var(--border-strong);border-radius:7px;background:var(--surface-soft);"
                onchange="manualScore('${esc(attempt.attempt_id)}', '${esc(it.qid)}', this.value)" />
            </label>
            <button class="btn btn-xs btn-soft" onclick="regradeAttempt('${esc(attempt.attempt_id)}', '${esc(it.qid)}')">${ICONS.sparkles} 重批本题</button>
          </div>
        </div>
        <div class="q-stem">${esc(q.stem || "")}</div>
        ${it.user_text ? `<div class="hint-box"><strong>你的敲字作答：</strong>\n${esc(it.user_text)}</div>` : ""}
        ${photosHtml ? `<div style="margin-top:10px;"><strong style="font-size:13px;color:var(--ink-muted);">你的手写拍照：</strong><div class="photo-strip">${photosHtml}</div></div>` : ""}
        ${it.ocr_text ? `<div class="hint-box"><strong>AI 识别手写原文：</strong>\n${esc(it.ocr_text)}</div>` : ""}
        <div class="explain-box ${isFull ? "ok" : it.graded_by === "ai_error" ? "bad" : "warn"}"><strong>批改评语：</strong>${esc(it.detailed_feedback || "")}
${strengths ? `<div style="margin-top:6px;"><strong>亮点：</strong><ul style="margin:3px 0 0;padding-left:18px;">${strengths}</ul></div>` : ""}${issues ? `<div style="margin-top:6px;"><strong>错处与漏点：</strong><ul style="margin:3px 0 0;padding-left:18px;">${issues}</ul></div>` : ""}</div>
        ${rbRows ? `<div style="margin-top:10px;overflow-x:auto;"><table class="clean-table"><thead><tr><th>采分点</th><th>得分</th><th>评语</th></tr></thead><tbody>${rbRows}</tbody></table></div>` : ""}
        ${it.reference_answer ? `<details style="margin-top:12px;"><summary style="cursor:pointer;font-weight:700;color:var(--primary);">展开官方参考答案</summary><div class="hint-box">${esc(it.reference_answer)}</div></details>` : ""}
      </div>
    `;
  }

  window.setResultFilter = function (f) { if (state.result) { state.result.filter = f; renderResult(); } };

  window.regradeAttempt = async function (attemptId, qid = null) {
    openModal("modal-grading");
    document.getElementById("grading-status-text").textContent = qid ? `正在重新 AI 批改 ${qid}...` : "正在重新 AI 批改全部大题...";
    document.getElementById("grading-bar-fill").style.width = "25%";
    try {
      const res = await api(`/api/attempts/${encodeURIComponent(attemptId)}/regrade`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qid })
      });
      await pollGradeJob(res.job_id);
      toast("AI 重新批改完成");
    } catch (err) {
      closeModal("modal-grading");
      toast("重批失败：" + err.message);
    }
  };

  window.manualScore = async function (attemptId, qid, val) {
    try {
      const res = await api(`/api/attempts/${encodeURIComponent(attemptId)}/score`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qid, earned: Number(val) })
      });
      state.result.attempt = res.attempt;
      renderResult();
      toast("分数已更新");
    } catch (err) { toast("调分失败：" + err.message); }
  };

  window.retryWrongQuestions = function (quizId, qids) { startQuiz(quizId, "wrong_retry", qids); };
  window.downloadReviewMd = function (attemptId) { window.location.href = `/api/attempts/${encodeURIComponent(attemptId)}/export-md`; };
  window.copyReviewMd = async function (attemptId) {
    const md = await api(`/api/attempts/${encodeURIComponent(attemptId)}/export-md`);
    await navigator.clipboard.writeText(md);
    toast("已复制复盘 Markdown，可直接粘贴进 Obsidian");
  };

  // ---------------- History View ----------------
  async function loadHistory() {
    const data = await api("/api/attempts");
    state.attempts = data.attempts || [];
    renderHistory();
  }

  function renderHistory() {
    const container = document.getElementById("history-container");
    if (!state.attempts.length) {
      container.innerHTML = `<div class="card empty-state">还没有历史作答记录，先去做一套题吧。</div>`;
      return;
    }

    const rows = state.attempts.map((a) => {
      const st = a.stats || {};
      const accent = subjectAccent(a.subject);
      return `
        <tr>
          <td style="color:var(--ink-muted);white-space:nowrap;">${esc(a.created_at)}</td>
          <td><span class="badge" style="background:${accent}18;color:${accent};">${esc(a.subject)}</span></td>
          <td><strong>${esc(a.quiz_title)}</strong></td>
          <td><strong>${st.total_earned}/${st.total_max}</strong> <span style="color:var(--ink-muted);font-size:12.5px;">(${st.accuracy_pct}%)</span></td>
          <td style="font-variant-numeric:tabular-nums;">${fmtSec(a.elapsed_sec)}</td>
          <td style="white-space:nowrap;">
            <button class="btn btn-xs btn-primary" onclick="openAttemptResult('${esc(a.attempt_id)}')">查看报告</button>
            <button class="btn btn-xs" onclick="downloadReviewMd('${esc(a.attempt_id)}')">导出 MD</button>
            <button class="btn btn-xs btn-ghost" style="color:var(--bad);" onclick="deleteAttempt('${esc(a.attempt_id)}')">删除</button>
          </td>
        </tr>
      `;
    }).join("");

    container.innerHTML = `
      <div class="card">
        <div class="section-head">
          <h2>历史作答与批改记录</h2>
          <button class="btn btn-sm btn-ghost" onclick="openLocalFolder('submissions')">${ICONS.folder} 打开记录文件夹</button>
        </div>
        <div style="overflow-x:auto;">
          <table class="clean-table">
            <thead><tr><th>时间</th><th>学科</th><th>试卷</th><th>得分</th><th>用时</th><th>操作</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  window.deleteAttempt = async function (aid) {
    if (!confirm("确定删除这条历史作答记录吗？")) return;
    await api(`/api/attempts/${encodeURIComponent(aid)}`, { method: "DELETE" });
    toast("已删除记录");
    loadHistory();
  };

  window.openLocalFolder = async function (target) {
    try {
      await api("/api/open-folder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target })
      });
    } catch (err) { toast("打开文件夹失败：" + err.message); }
  };

  // ---------------- Events & Shortcuts ----------------
  function bindEvents() {
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.onclick = () => switchView(btn.dataset.view);
    });

    document.getElementById("btn-toggle-theme").onclick = () => {
      const cur = document.documentElement.getAttribute("data-theme") || "light";
      applyTheme(cur === "dark" ? "light" : "dark");
    };

    document.getElementById("btn-open-settings").onclick = openSettingsModal;
    document.getElementById("btn-save-cfg").onclick = saveSettings;
    document.getElementById("btn-test-ai").onclick = testAiConnection;
    document.getElementById("btn-open-data-dir").onclick = () => openLocalFolder("data");
    document.getElementById("btn-open-quizzes-dir").onclick = () => openLocalFolder("quizzes");
    document.getElementById("btn-reload-quizzes").onclick = async () => {
      await api("/api/quizzes/reload", { method: "POST" });
      await loadLibraryData();
      toast("已刷新本地题库");
    };
    document.getElementById("btn-download-template").onclick = downloadTemplateJson;

    document.getElementById("btn-toggle-import").onclick = () => {
      const dz = document.getElementById("import-dropzone");
      setImportDrawerOpen(!dz.classList.contains("open"));
    };
    document.getElementById("btn-close-import").onclick = () => setImportDrawerOpen(false);

    document.getElementById("btn-toggle-key").onclick = () => {
      const inp = document.getElementById("cfg-apikey");
      const show = inp.type === "password";
      inp.type = show ? "text" : "password";
      document.getElementById("btn-toggle-key").textContent = show ? "隐藏" : "显示";
    };

    document.getElementById("btn-proxy-direct").onclick = () => { document.getElementById("cfg-proxy-mode").value = "direct"; };
    document.getElementById("btn-proxy-7890").onclick = () => {
      document.getElementById("cfg-proxy-mode").value = "custom";
      document.getElementById("cfg-proxy-url").value = "http://127.0.0.1:7890";
    };
    document.getElementById("btn-proxy-10808").onclick = () => {
      document.getElementById("cfg-proxy-mode").value = "custom";
      document.getElementById("cfg-proxy-url").value = "http://127.0.0.1:10808";
    };
    document.getElementById("btn-proxy-system").onclick = () => { document.getElementById("cfg-proxy-mode").value = "system"; };

    document.getElementById("btn-pick-import").onclick = () => document.getElementById("import-file-input").click();
    document.getElementById("import-file-input").onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      await previewImportContent(await f.text(), f.name);
      e.target.value = "";
    };
    document.getElementById("btn-preview-paste").onclick = () => {
      previewImportContent(document.getElementById("import-paste-input").value, "粘贴导入");
    };
    document.getElementById("btn-clear-paste").onclick = () => {
      document.getElementById("import-paste-input").value = "";
      cancelImportPreview();
    };

    const libPanel = document.getElementById("view-library");
    const dz = document.getElementById("import-dropzone");
    libPanel.addEventListener("dragover", (e) => {
      if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes("Files")) {
        e.preventDefault();
        setImportDrawerOpen(true);
        dz.classList.add("dragover");
      }
    });
    dz.addEventListener("dragleave", () => dz.classList.remove("dragover"));
    libPanel.addEventListener("drop", async (e) => {
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (!f) return;
      e.preventDefault();
      dz.classList.remove("dragover");
      await previewImportContent(await f.text(), f.name);
    });

    document.getElementById("btn-cam-snap").onclick = captureWebcam;

    window.addEventListener("keydown", (e) => {
      if (e.ctrlKey && e.key === ",") { e.preventDefault(); openSettingsModal(); return; }
      if (e.ctrlKey && e.key.toLowerCase() === "o") {
        e.preventDefault();
        switchView("library");
        setImportDrawerOpen(true);
        document.getElementById("import-file-input").click();
        return;
      }
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT") return;
      if (state.view === "runner" && state.runner && state.runner.viewMode === "single") {
        const r = state.runner;
        const q = r.questions[r.curIdx];
        if (e.key === "ArrowLeft") { jumpToQuestion(r.curIdx - 1); return; }
        if (e.key === "ArrowRight") { jumpToQuestion(r.curIdx + 1); return; }
        if (q && (q.type === "single" || q.type === "multi")) {
          const map = { "1": "A", "2": "B", "3": "C", "4": "D", "a": "A", "b": "B", "c": "C", "d": "D" };
          const k = map[e.key.toLowerCase()];
          if (k && (q.options || []).some((o) => o.key === k)) selectOption(q.id, k, q.type);
        }
      }
    });
  }

  async function init() {
    initTheme();
    initDesktopLifecycle();
    bindEvents();
    try {
      state.netInfo = await api("/api/network-info");
      await loadConfig();
      await loadLibraryData();
    } catch (err) { toast("初始化失败：" + err.message); }
  }

  init();
})();
