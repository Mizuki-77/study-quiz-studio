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
    moon: `<svg class="ic" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
    chat: `<svg class="ic" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
    edit: `<svg class="ic" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`
  };

  const CORRECTION_REASONS = ["审题漏看", "概念混淆", "计算/拼写失误", "记忆/公式遗忘", "步骤漏采分点"];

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
    guides: [],
    importMode: "quiz",
    previewGuide: null,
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
    qrContext: null,
    camStream: null,
    camContext: null,
    chat: {
      open: false,
      messages: [],
      sending: false,
      attachContext: true,
      customContext: null,
      pendingImages: []
    }
  };

  // ---------------- Theme & Reading Preferences ----------------
  const DEFAULT_PREFS = {
    theme: "light",
    lastLightTheme: "light",
    hwAnswerStyle: "grid",
    fontPreset: "system",
    customFont: "",
    fontSize: 14.5,
    lineHeight: 1.78,
    containerWidth: 0, // 0 = 自适应全屏宽度
    studyFirst: true,
    defaultInstantCheck: true,
    defaultExpandChapters: true,
    reduceMotion: false
  };

  const FONT_PRESETS = {
    system: '"Segoe UI", "Microsoft YaHei UI", "PingFang SC", sans-serif',
    yahei: '"Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", sans-serif',
    serif: '"Source Han Serif SC", "Noto Serif SC", "Songti SC", "SimSun", Georgia, serif',
    kaiti: '"LXGW WenKai", "KaiTi", "STKaiti", "楷体", Georgia, serif',
    mono: '"Cascadia Mono", Consolas, "Microsoft YaHei UI", monospace'
  };

  function sanitizeFontName(name) {
    return String(name || "").replace(/[;"'{}<>\\]/g, "").trim();
  }

  function loadPrefs() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem("quiz_studio_prefs_v1") || "{}") || {}; } catch (e) {}
    let legacyTheme = "";
    try { legacyTheme = localStorage.getItem("quiz_studio_theme") || ""; } catch (e) {}
    const merged = Object.assign({}, DEFAULT_PREFS, saved);
    if (!saved.theme && legacyTheme) merged.theme = legacyTheme;
    if (!["light", "pure", "sepia", "dark"].includes(merged.theme)) merged.theme = "light";
    if (!["light", "pure", "sepia"].includes(merged.lastLightTheme)) merged.lastLightTheme = "light";
    if (!["grid", "lined", "plain"].includes(merged.hwAnswerStyle)) merged.hwAnswerStyle = "grid";
    merged.fontSize = Math.max(12, Math.min(22, Number(merged.fontSize) || 14.5));
    merged.lineHeight = Number(merged.lineHeight) || 1.78;
    const cw = Number(merged.containerWidth);
    merged.containerWidth = Number.isFinite(cw) && cw >= 0 ? cw : 0;
    let migrated = false;
    if (!saved.instantCheckDefaultMigratedV1) {
      merged.defaultInstantCheck = true;
      merged.instantCheckDefaultMigratedV1 = true;
      migrated = true;
    }
    if (!saved.widthAutoMigratedV1) {
      // 旧默认「标准 1260」升级为「自适应」，用户主动选过的窄栏 / 宽屏保持不变
      if (saved.containerWidth === undefined || Number(saved.containerWidth) === 1260) merged.containerWidth = 0;
      merged.widthAutoMigratedV1 = true;
      migrated = true;
    }
    if (migrated) {
      try { localStorage.setItem("quiz_studio_prefs_v1", JSON.stringify(merged)); } catch (e) {}
    }
    return merged;
  }

  function savePrefs() {
    try {
      localStorage.setItem("quiz_studio_prefs_v1", JSON.stringify(state.prefs || DEFAULT_PREFS));
      localStorage.setItem("quiz_studio_theme", (state.prefs && state.prefs.theme) || "light");
    } catch (e) {}
  }

  function applyTheme(theme) {
    if (!state.prefs) state.prefs = loadPrefs();
    state.prefs.theme = theme;
    if (theme !== "dark") state.prefs.lastLightTheme = theme;
    applyPrefs(state.prefs);
    savePrefs();
  }

  function applyPrefs(prefs) {
    const p = prefs || DEFAULT_PREFS;
    const root = document.documentElement;
    const nextTheme = p.theme || "light";
    if (document.body && root.getAttribute("data-theme") && root.getAttribute("data-theme") !== nextTheme && !p.reduceMotion) {
      document.body.classList.add("theme-fading");
      clearTimeout(applyPrefs._fadeTid);
      applyPrefs._fadeTid = setTimeout(() => document.body.classList.remove("theme-fading"), 420);
    }
    root.setAttribute("data-theme", nextTheme);
    root.setAttribute("data-hw-style", p.hwAnswerStyle || "grid");
    if (document.body) document.body.classList.toggle("fx-reduce", Boolean(p.reduceMotion));
    const baseStack = FONT_PRESETS[p.fontPreset] || FONT_PRESETS.system;
    const custom = sanitizeFontName(p.customFont);
    const fontStack = custom ? `"${custom}", ${baseStack}` : baseStack;
    root.style.setProperty("--font-sans", fontStack);
    root.style.setProperty("--app-font-size", `${p.fontSize}px`);
    root.style.setProperty("--reading-line-height", String(p.lineHeight));
    root.style.setProperty("--app-line-height", String(Math.max(1.45, Number((p.lineHeight - 0.12).toFixed(2)))));
    root.style.setProperty("--container-max", Number(p.containerWidth) > 0 ? `${p.containerWidth}px` : "clamp(1260px, 88vw, 1720px)");

    const btn = document.getElementById("btn-toggle-theme");
    if (btn) {
      btn.innerHTML = p.theme === "dark" ? ICONS.sun : ICONS.moon;
      btn.title = p.theme === "dark" ? "切回浅色护眼模式" : "切换到深夜护眼暗色模式";
    }
  }

  function initPrefs() {
    state.prefs = loadPrefs();
    applyPrefs(state.prefs);
  }

  function syncPrefsModalUI() {
    const p = state.prefs || DEFAULT_PREFS;
    document.querySelectorAll("#prefs-font-chips .chip").forEach((b) => {
      b.classList.toggle("active", b.dataset.prefFont === p.fontPreset);
    });
    document.querySelectorAll("#prefs-lh-chips .chip").forEach((b) => {
      b.classList.toggle("active", Math.abs(Number(b.dataset.prefLh) - Number(p.lineHeight)) < 0.05);
    });
    document.querySelectorAll("#prefs-width-chips .chip").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.prefWidth) === Number(p.containerWidth));
    });
    document.querySelectorAll("#prefs-theme-chips .chip").forEach((b) => {
      b.classList.toggle("active", b.dataset.prefTheme === p.theme);
    });
    document.querySelectorAll("#prefs-hw-chips .chip").forEach((b) => {
      b.classList.toggle("active", b.dataset.prefHw === (p.hwAnswerStyle || "grid"));
    });
    document.querySelectorAll("[data-hw-opt]").forEach((b) => {
      b.classList.toggle("active", b.dataset.hwOpt === (p.hwAnswerStyle || "grid"));
    });
    const cf = document.getElementById("prefs-custom-font");
    if (cf && cf.value !== (p.customFont || "")) cf.value = p.customFont || "";
    const slider = document.getElementById("prefs-font-size");
    if (slider) slider.value = String(p.fontSize);
    const valEl = document.getElementById("prefs-font-size-val");
    if (valEl) valEl.textContent = `${p.fontSize} px`;
    const sf = document.getElementById("pref-study-first");
    if (sf) sf.checked = Boolean(p.studyFirst);
    const ic = document.getElementById("pref-instant-check");
    if (ic) ic.checked = Boolean(p.defaultInstantCheck);
    const ex = document.getElementById("pref-expand-all");
    if (ex) ex.checked = Boolean(p.defaultExpandChapters);
    const rm = document.getElementById("pref-reduce-motion");
    if (rm) rm.checked = Boolean(p.reduceMotion);
  }

  window.openPrefsModal = function () {
    syncPrefsModalUI();
    openModal("modal-prefs");
  };

  window.setPrefField = function (key, val) {
    if (!state.prefs) state.prefs = loadPrefs();
    const prevHw = state.prefs.hwAnswerStyle || "grid";
    state.prefs[key] = val;
    if (key === "theme" && val !== "dark") state.prefs.lastLightTheme = val;
    applyPrefs(state.prefs);
    savePrefs();
    syncPrefsModalUI();
    if (key === "studyFirst" && state.view === "library") renderLibrary();
    if (key === "hwAnswerStyle") {
      const toggledPlain = (prevHw === "plain") !== (val === "plain");
      if (toggledPlain && (state.view === "runner" || state.view === "result")) {
        const sy = window.scrollY;
        if (state.view === "runner") renderRunner();
        else renderResult();
        window.scrollTo(0, sy);
      }
    }
  };

  window.resetPrefs = function () {
    state.prefs = Object.assign({}, DEFAULT_PREFS, { instantCheckDefaultMigratedV1: true, widthAutoMigratedV1: true });
    applyPrefs(state.prefs);
    savePrefs();
    syncPrefsModalUI();
    if (state.view === "library") renderLibrary();
    toast("已恢复默认外观与阅读设置");
  };

  window.handleQuizLaunch = function (quizId, mode = "full") {
    if (state.prefs && state.prefs.studyFirst === false) {
      startQuiz(quizId, mode);
    } else {
      openStudyGuide(quizId, mode);
    }
  };

  // ---------------- Utilities ----------------
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function beautifyMath(expr) {
    let s = String(expr || "").trim();
    s = s.replace(/\\(?:text|mathrm|mathbf|operatorname)\{([^{}]*)\}/g, "$1");
    s = s.replace(/\\mathbb\{R\}/g, "ℝ").replace(/\\mathbb\{N\}/g, "ℕ").replace(/\\mathbb\{Z\}/g, "ℤ").replace(/\\mathbb\{Q\}/g, "ℚ").replace(/\\mathbb\{C\}/g, "ℂ");
    s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)");
    s = s.replace(/\\sqrt\{([^{}]*)\}/g, "√($1)");
    const rep = [
      [/\\Longleftrightarrow|\\iff/g, " ⟺ "],
      [/\\Longrightarrow|\\implies/g, " ⟹ "],
      [/\\Longleftarrow/g, " ⟸ "],
      [/\\Leftrightarrow/g, " ⇔ "],
      [/\\Rightarrow/g, " ⇒ "],
      [/\\Leftarrow/g, " ⇐ "],
      [/\\forall/g, "∀"],
      [/\\exists/g, "∃"],
      [/\\notin/g, "∉"],
      [/\\in(?![a-zA-Z])/g, "∈"],
      [/\\subset/g, "⊂"],
      [/\\subseteq/g, "⊆"],
      [/\\cup/g, "∪"],
      [/\\cap/g, "∩"],
      [/\\emptyset|\\varnothing/g, "∅"],
      [/\\infty/g, "∞"],
      [/\\le(?![a-zA-Z])|\\leq|\\leqslant/g, "≤"],
      [/\\ge(?![a-zA-Z])|\\geq|\\geqslant/g, "≥"],
      [/\\ne(?![a-zA-Z])|\\neq/g, "≠"],
      [/\\approx/g, "≈"],
      [/\\pm/g, "±"],
      [/\\times/g, "×"],
      [/\\cdot/g, "·"],
      [/\\circ/g, "∘"],
      [/\\sum/g, "Σ"],
      [/\\prod/g, "Π"],
      [/\\to(?![a-zA-Z])|\\rightarrow/g, "→"],
      [/\\mapsto/g, "↦"],
      [/\\alpha/g, "α"], [/\\beta/g, "β"], [/\\gamma/g, "γ"], [/\\delta/g, "δ"],
      [/\\Delta/g, "Δ"], [/\\theta/g, "θ"], [/\\lambda/g, "λ"], [/\\pi/g, "π"], [/\\sigma/g, "σ"],
      [/\\,/g, " "], [/\\;/g, " "], [/\\ /g, " "], [/\\quad/g, "  "],
      [/\\left|\\right/g, ""]
    ];
    for (const [re, to] of rep) s = s.replace(re, to);
    s = s.replace(/\^\{([^{}]+)\}/g, "<sup>$1</sup>").replace(/\^([a-zA-Z0-9*+\-])/g, "<sup>$1</sup>");
    s = s.replace(/_\{([^{}]+)\}/g, "<sub>$1</sub>").replace(/_([a-zA-Z0-9*+\-])/g, "<sub>$1</sub>");
    s = s.replace(/[{}]/g, "");
    return s;
  }

  function normalizeUnicodeToTeX(expr) {
    let s = String(expr || "").trim();
    s = s.replace(/−/g, "-");
    const supMap = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "ⁿ": "n", "⁺": "+", "⁻": "-" };
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁺⁻]+/g, (m) => `^{${Array.from(m).map((c) => supMap[c] || c).join("")}}`);
    const symMap = [
      [/Σ|∑/g, "\\sum "],
      [/Π|∏/g, "\\prod "],
      [/∫/g, "\\int "],
      [/≤/g, "\\le "],
      [/≥/g, "\\ge "],
      [/≠/g, "\\ne "],
      [/≈/g, "\\approx "],
      [/±/g, "\\pm "],
      [/×/g, "\\times "],
      [/·/g, " \\cdot "],
      [/∘/g, "\\circ "],
      [/∞/g, "\\infty "],
      [/∉/g, "\\notin "],
      [/∈/g, "\\in "],
      [/⊆/g, "\\subseteq "],
      [/⊂/g, "\\subset "],
      [/∪/g, "\\cup "],
      [/∩/g, "\\cap "],
      [/∅/g, "\\emptyset "],
      [/∀/g, "\\forall "],
      [/∃/g, "\\exists "],
      [/ℕ/g, "\\mathbb{N}"],
      [/ℤ/g, "\\mathbb{Z}"],
      [/ℚ/g, "\\mathbb{Q}"],
      [/ℝ/g, "\\mathbb{R}"],
      [/ℂ/g, "\\mathbb{C}"],
      [/⟺/g, "\\Longleftrightarrow "],
      [/⟹/g, "\\Longrightarrow "],
      [/⇔/g, "\\Leftrightarrow "],
      [/⇒/g, "\\Rightarrow "],
      [/⇐/g, "\\Leftarrow "],
      [/→/g, "\\to "],
      [/↦/g, "\\mapsto "],
      [/√\(([^()]+)\)/g, "\\sqrt{$1}"],
      [/√([a-zA-Z0-9]+)/g, "\\sqrt{$1}"],
      [/∛([a-zA-Z0-9]+)/g, "\\sqrt[3]{$1}"],
      [/α/g, "\\alpha "], [/β/g, "\\beta "], [/γ/g, "\\gamma "], [/δ/g, "\\delta "],
      [/Δ/g, "\\Delta "], [/θ/g, "\\theta "], [/λ/g, "\\lambda "], [/π/g, "\\pi "], [/σ/g, "\\sigma "]
    ];
    for (const [re, to] of symMap) s = s.replace(re, to);
    s = s.replace(/\\(sum|prod|int)\s+_/g, "\\$1_");
    return s;
  }

  function upgradeSlashFractionsInTeX(tex) {
    let s = String(tex || "");
    if (/\\frac\b/.test(s)) return s;
    s = s.replace(/\[([^\[\]]+)\]\s*\/\s*([A-Za-z0-9]+(?:\^(?:\{[^{}]+\}|[A-Za-z0-9]))?)/g, "\\frac{$1}{$2}");
    s = s.replace(/([A-Za-z0-9]+(?:\([^()]+\))+(?:\^(?:\{[^{}]+\}|[A-Za-z0-9]))?)\s*\/\s*([A-Za-z0-9]+(?:\^(?:\{[^{}]+\}|[A-Za-z0-9]))?)/g, "\\frac{$1}{$2}");
    s = s.replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)/g, "\\frac{$1}{$2}");
    s = s.replace(/\(([^()]+)\)\s*\/\s*([A-Za-z0-9]+(?:\^(?:\{[^{}]+\}|[A-Za-z0-9]))?)/g, "\\frac{$1}{$2}");
    return s;
  }

  function renderKaTeX(expr, displayMode = false) {
    const raw = String(expr || "").trim();
    if (!raw) return "";
    if (window.katex && typeof window.katex.renderToString === "function") {
      try {
        let tex = normalizeUnicodeToTeX(raw);
        if (!/\\frac\b/.test(tex) && (tex.includes("\\sum") || tex.includes("\\prod") || tex.includes("\\int") || /\([^()]+\)\s*\//.test(tex) || /\[[^\[\]]+\]\s*\//.test(tex))) {
          tex = upgradeSlashFractionsInTeX(tex);
        }
        return window.katex.renderToString(tex, {
          displayMode: Boolean(displayMode),
          throwOnError: false,
          strict: "ignore",
          trust: false
        });
      } catch (e) {}
    }
    return beautifyMath(esc(raw));
  }

  function isStandalonePseudoEquationLine(line) {
    const t = String(line || "").trim();
    if (!t || /[\u4e00-\u9fff]/.test(t)) return false;
    if (!/[ΣΠ∫∑∏]\s*(?:_\{[^{}]+\}|_[A-Za-z0-9]+)/.test(t)) return false;
    if (/^(?:Soit|Étape|Etape|Posons|Par|Or|Donc|Les|D['’]après|Conclusion|Calculons|On|Pour|Montrer|Démontrer|Vérifier|Résoudre|Calculer|Exemple|Note|Remarque|Where|Let|Since|Thus|Step)\b/i.test(t)) {
      return false;
    }
    if (/\b(?:sont|est|en bijection|jouent|valant|vaut|pour tout|allant de|avec|où)\b/i.test(t)) return false;
    return true;
  }

  function tokenizePseudoMathRaw(rawLine, tokens) {
    let s = String(rawLine || "");
    s = s.replace(/(?:(?:[A-Za-z]\s*=\s*(?:2\s*)?)?[ΣΠ∫∑∏]\s*(?:_\{[^{}]+\}|_[A-Za-z0-9]+)(?:\s*\^(?:\{[^{}]+\}|[A-Za-z0-9]+))?(?:\s*(?:[A-Za-z0-9(){}\[\]+\-−·/\\^⁰¹²³⁴⁵⁶⁷⁸⁹_≤≥=,\s]*[A-Za-z0-9)}\]⁰¹²³⁴⁵⁶⁷⁸⁹]))?)/g, (m) => {
      let clean = m.trim();
      if (!clean) return m;
      const trail = clean.match(/(\s*[.,;:]+)$/);
      let suffix = "";
      if (trail) {
        suffix = trail[1];
        clean = clean.slice(0, -suffix.length).trim();
      }
      if (!clean) return m;
      tokens.push(`<span class="md-math">${renderKaTeX(clean, false)}</span>`);
      return `\u0000MATH${tokens.length - 1}\u0000${suffix}`;
    });
    s = s.replace(/[A-Za-z0-9)\]]+(?:_\{[^{}]+\}|\^\{[^{}]+\})+/g, (m) => {
      tokens.push(`<span class="md-math">${renderKaTeX(m, false)}</span>`);
      return `\u0000MATH${tokens.length - 1}\u0000`;
    });
    return s;
  }

  function renderInlineMathPlain(rawLine) {
    let s = String(rawLine || "");
    const tokens = [];
    s = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, inner) => {
      tokens.push(`<span class="md-math">${renderKaTeX(inner, false)}</span>`);
      return `\u0000MATH${tokens.length - 1}\u0000`;
    });
    s = s.replace(/\\\[([\s\S]+?)\\\]/g, (_, inner) => {
      tokens.push(`<span class="md-math">${renderKaTeX(inner, false)}</span>`);
      return `\u0000MATH${tokens.length - 1}\u0000`;
    });
    s = s.replace(/\\\((.+?)\\\)/g, (_, inner) => {
      tokens.push(`<span class="md-math">${renderKaTeX(inner, false)}</span>`);
      return `\u0000MATH${tokens.length - 1}\u0000`;
    });
    s = s.replace(/\$([^$\n]+?)\$/g, (_, inner) => {
      tokens.push(`<span class="md-math">${renderKaTeX(inner, false)}</span>`);
      return `\u0000MATH${tokens.length - 1}\u0000`;
    });
    if (/[ΣΠ∫∑∏]\s*_|_\{|\^\{/.test(s)) {
      s = tokenizePseudoMathRaw(s, tokens);
    }
    s = esc(s);
    s = s.replace(/\u0000MATH(\d+)\u0000/g, (_, i) => tokens[Number(i)] || "");
    return s;
  }

  function renderRichText(raw) {
    const text = String(raw == null ? "" : raw).replace(/\r\n/g, "\n");
    if (!text) return "";
    if (!/[\n$\\]|[ΣΠ∫∑∏]\s*_|_\{|\^\{/.test(text)) {
      return esc(text);
    }
    const blocks = [];
    let pre = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, inner) => {
      blocks.push(`<div class="math-block-line">${renderKaTeX(inner, true)}</div>`);
      return `\n\u0000BLOCK${blocks.length - 1}\u0000\n`;
    });
    pre = pre.replace(/\\\[([\s\S]+?)\\\]/g, (_, inner) => {
      blocks.push(`<div class="math-block-line">${renderKaTeX(inner, true)}</div>`);
      return `\n\u0000BLOCK${blocks.length - 1}\u0000\n`;
    });
    const lines = pre.split("\n");
    const out = [];
    for (const line of lines) {
      const t = line.trim();
      if (!t) {
        out.push(`<div class="rich-line-gap"></div>`);
        continue;
      }
      const bm = t.match(/^\u0000BLOCK(\d+)\u0000$/);
      if (bm) {
        out.push(blocks[Number(bm[1])] || "");
        continue;
      }
      if (isStandalonePseudoEquationLine(t)) {
        out.push(`<div class="math-block-line">${renderKaTeX(t, true)}</div>`);
        continue;
      }
      const indented = /^\s{2,}/.test(line);
      out.push(`<div class="rich-line${indented ? " rich-indent" : ""}">${renderInlineMathPlain(t)}</div>`);
    }
    return `<div class="rich-text">${out.join("")}</div>`;
  }

  /* ---------------- Handwritten Subjective Answer Engine ---------------- */
  function escapeLiteralBracesForTeX(tex) {
    let out = "";
    let i = 0;
    const len = tex.length;
    while (i < len) {
      const ch = tex[i];
      if (ch === "{") {
        const prev = i > 0 ? tex[i - 1] : "";
        const prev2 = i > 1 ? tex[i - 2] : "";
        const isArg = prev === "_" || prev === "^" || prev === "\\";
        let isCmdArg = false;
        if (!isArg && prev !== " " && /[a-zA-Z]/.test(prev)) {
          const back = tex.slice(Math.max(0, i - 18), i);
          if (/\\[a-zA-Z]+$/.test(back)) isCmdArg = true;
        }
        if (isArg || isCmdArg || (prev2 === "\\" && prev === " ")) {
          let depth = 1;
          let j = i + 1;
          while (j < len && depth > 0) {
            if (tex[j] === "{") depth++;
            else if (tex[j] === "}") depth--;
            j++;
          }
          out += tex.slice(i, j);
          i = j;
          continue;
        }
        let depth = 1;
        let j = i + 1;
        while (j < len && depth > 0) {
          if (tex[j] === "{") depth++;
          else if (tex[j] === "}") depth--;
          j++;
        }
        const inner = tex.slice(i + 1, j - 1).replace(/;/g, "\\,;\\,");
        out += `\\{${inner}\\}`;
        i = j;
        continue;
      }
      out += ch;
      i++;
    }
    return out;
  }

  function hwExprToTeX(rawExpr) {
    let s = String(rawExpr || "").trim();
    s = s.replace(/\^(\((?:[^()]+|\([^()]*\))+\))/g, (_, grp) => `^{${grp.slice(1, -1)}}`);
    let tex = normalizeUnicodeToTeX(s);
    tex = tex.replace(/(\\mathbb\{[NZQRC]\})\*/g, "$1^*");
    tex = tex.replace(/(?<![\\a-zA-Z])\b(ou|et)\b(?![a-zA-Z])/g, "\\text{ $1 }");
    tex = tex.replace(/\]\s*(?=-|\\infty|[0-9a-zA-Z])/g, "\\mathopen{]}");
    tex = tex.replace(/([0-9a-zA-Z]|\\infty)\s*\[/g, "$1\\mathclose{[}");
    tex = tex.replace(/\\(cup|cap)\b/g, "\\,\\$1\\,");
    tex = escapeLiteralBracesForTeX(tex);
    if (!/\\frac\b/.test(tex) && (tex.includes("\\sum") || tex.includes("\\prod") || tex.includes("\\int") || /\([^()]+\)\s*\//.test(tex) || /\[[^\[\]]+\]\s*\//.test(tex))) {
      tex = upgradeSlashFractionsInTeX(tex);
    }
    return tex.trim();
  }

  function renderHwKaTeX(expr, displayMode = false, preConverted = false) {
    let raw = String(expr || "").trim();
    if (!raw) return "";
    let trail = "";
    if (!preConverted && !displayMode) {
      const tm = raw.match(/([.,;]+)$/);
      if (tm && !/\]$/.test(raw)) {
        trail = tm[1];
        raw = raw.slice(0, -trail.length).trim();
      }
    }
    const tex = preConverted ? raw : hwExprToTeX(raw);
    if (window.katex && typeof window.katex.renderToString === "function") {
      try {
        return window.katex.renderToString(tex, {
          displayMode: Boolean(displayMode),
          throwOnError: false,
          strict: "ignore",
          trust: false
        }) + esc(trail);
      } catch (e) {}
    }
    return beautifyMath(esc(raw)) + esc(trail);
  }

  function splitTopLevelEquals(rawExpr) {
    const s = String(rawExpr || "").trim();
    const parts = [];
    let cur = "";
    let depthBrace = 0;
    let depthParen = 0;
    let depthBracket = 0;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === "{") depthBrace++;
      else if (ch === "}" && depthBrace > 0) depthBrace--;
      else if (ch === "(") depthParen++;
      else if (ch === ")" && depthParen > 0) depthParen--;
      else if (ch === "[") depthBracket++;
      else if (ch === "]" && depthBracket > 0) depthBracket--;
      const prev = i > 0 ? s[i - 1] : "";
      const next = i + 1 < s.length ? s[i + 1] : "";
      const isRelEq = ch === "=" && depthBrace === 0 && depthParen === 0 && depthBracket === 0 &&
        prev !== "<" && prev !== ">" && prev !== "!" && prev !== "=" && next !== "=" && next !== ">";
      if (isRelEq) {
        parts.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    parts.push(cur.trim());
    return parts;
  }

  function renderHwStandaloneEquation(rawLine, isBoxed = false) {
    let clean = String(rawLine || "").trim();
    let trail = "";
    const tm = clean.match(/(\s*[.])$/);
    if (tm) {
      trail = tm[1].trim();
      clean = clean.slice(0, -tm[1].length).trim();
    }
    const eqParts = splitTopLevelEquals(clean);
    const shouldAlign = !isBoxed && (eqParts.length >= 4 || (eqParts.length === 3 && clean.length > 52));
    if (shouldAlign) {
      const texRows = eqParts.map((p, idx) => {
        const t = hwExprToTeX(p);
        return idx === 0 ? `${t} ` : `&= ${t}`;
      });
      const aligned = `\\begin{aligned}\n${texRows[0]}${texRows[1]}\\\\\n${texRows.slice(2).join("\\\\\n")}${trail ? "\\text{ " + trail + "}" : ""}\n\\end{aligned}`;
      return `<div class="hw-eq-block">${renderHwKaTeX(aligned, true, true)}</div>`;
    }
    const tex = hwExprToTeX(clean) + (trail ? `\\text{ ${trail}}` : "");
    return `<div class="hw-eq-block">${renderHwKaTeX(tex, true, true)}</div>`;
  }

  function renderHwInline(rawLine) {
    let s = String(rawLine || "");
    const tokens = [];
    const stash = (expr) => {
      const clean = String(expr || "").trim();
      if (!clean) return expr;
      tokens.push(renderHwKaTeX(clean, false));
      return `\u0000M${tokens.length - 1}\u0000`;
    };
    s = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, inner) => stash(inner));
    s = s.replace(/\\\[([\s\S]+?)\\\]/g, (_, inner) => stash(inner));
    s = s.replace(/\\\((.+?)\\\)/g, (_, inner) => stash(inner));
    s = s.replace(/\$([^$\n]+?)\$/g, (_, inner) => stash(inner));
    s = s.replace(/\bS\s*=\s*(?:\{[^}]+\}|[\]\[]−?∞[^.\n;]*[\]\[]|∅)/g, (m) => stash(m));
    s = s.replace(/[ΣΠ∫∑∏]\s*(?:_\{[^{}]+\}|_[A-Za-z0-9]+)(?:\s*\^(?:\{[^{}]+\}|[A-Za-z0-9]+))?(?:\s*\([^()]+\))?(?:\s*=\s*(?:\([^()]+\)|\[[^\[\]]+\]|[A-Za-z0-9²³⁴ⁿ+\-−·*/()\[\]^_{}]+))*/g, (m) => {
      const trail = m.match(/(\s*[.,;:]+)$/);
      if (trail) return stash(m.slice(0, -trail[1].length)) + trail[1];
      return stash(m);
    });
    s = s.replace(/∀\s*(?:\([^()]+\)|[A-Za-z])\s*∈\s*(?:ℕ\*?|ℤ\*?|ℚ\*?|ℝ\*?|ℂ\*?)[²³]?(?=\s|[.,;:)]|$)/g, (m) => stash(m));
    s = s.replace(/(?<![A-Za-z0-9\u0000])(?:\([^()]+\)|[A-Za-z])\s*∈\s*(?:ℕ\*?|ℤ\*?|ℚ\*?|ℝ\*?|ℂ\*?)[²³]?(?=\s|[.,;:)]|$)/g, (m) => stash(m));
    s = s.replace(/\{[ijknxy]\s*[<>≤≥=]\s*[ijknxy0-9]+\}/g, (m) => stash(m));
    s = s.replace(/n!\s*[≥≤=]\s*2\^\(?[n0-9+\-−()]+\)?/g, (m) => stash(m));
    s = s.replace(/(?:[0-9A-Za-z²³()]+(?:\s*[+−\-·×]\s*[0-9A-Za-z²³()]+)*)\s*=\s*(?:[0-9A-Za-z²³()]+(?:\s*[+−\-·×]\s*[0-9A-Za-z²³()]+)*)\s*⇔\s*[A-Za-z]\s*=\s*[−\-]?[0-9A-Za-z]+/g, (m) => stash(m));
    s = s.replace(/[a-zA-Z][²³⁴]\s*[−\-+]\s*[a-zA-Z]\s*=\s*[a-zA-Z](?:\([^()]+\))+/g, (m) => stash(m));
    s = s.replace(/(^|\s)([0-9]+\s*[−\-+]\s*[a-zA-Z])(?=[,.;:])/g, (_, pre, expr) => pre + stash(expr));
    s = s.replace(/(?<![A-Za-z0-9\u0000])([A-Za-z]\s*=\s*(?:[−\-]?[0-9]+|[A-Za-z0-9²³()]+\s*[−\-+]\s*[A-Za-z0-9²³()]+))(?=\s|[.,;:)]|$)/g, (m) => stash(m));
    s = esc(s).replace(/\u0000M(\d+)\u0000/g, (_, i) => tokens[Number(i)] || "");
    return s;
  }

  function isHwDerivLine(line) {
    const t = String(line || "").trim();
    return /^(?:⇔|⟺|⟹|⇒|⟸|=|≥|≤)\s+/.test(t);
  }

  function parseHwDerivRow(line) {
    const t = String(line || "").trim();
    const opMatch = t.match(/^(⇔|⟺|⟹|⇒|⟸|=|≥|≤)\s+(.*)$/);
    let op = "";
    let body = t;
    if (opMatch) {
      op = opMatch[1];
      body = opMatch[2].trim();
    }
    let note = "";
    const noteSplit = body.split(/\s{3,}/);
    if (noteSplit.length >= 2) {
      body = noteSplit[0].trim();
      note = noteSplit.slice(1).join("  ").trim();
    }
    return { op, body, note };
  }

  function renderHwDerivGroup(rows) {
    const items = rows.map((r) => {
      const opHtml = r.op ? renderHwKaTeX(r.op, false) : "";
      const mathHtml = renderHwKaTeX(r.body, false);
      const noteHtml = r.note
        ? `<div class="hw-deriv-note">${esc(r.note)}</div>`
        : `<div class="hw-deriv-note" style="visibility:hidden;"></div>`;
      return `<div class="hw-deriv-op">${opHtml}</div><div class="hw-deriv-math">${mathHtml}</div>${noteHtml}`;
    }).join("");
    return `<div class="hw-deriv">${items}</div>`;
  }

  function isHwPureEquationLine(line) {
    const t = String(line || "").trim();
    if (!t || /[\u4e00-\u9fff]/.test(t)) return false;
    if (/^(?:Soit|Étape|Etape|Posons|Par|Or|Donc|Les|D['’]après|Conclusion|Calculons|On|Pour|Ainsi|En|Alors|Tableau|Valeur|Numérateur|Dénominateur|Cas|Initialisation|Hérédité|•|-)/i.test(t)) return false;
    if (/\b(?:sont|est|en bijection|jouent|valant|vaut|de racine|de racines|valeur interdite|l'ensemble|si x|quand|par changement|par linéarité|somme géométrique|télescopage)\b/i.test(t)) return false;
    return /[ΣΠ∫∑∏]\s*_/.test(t) || (/=/.test(t) && /[+\-−·×/²³^()]/.test(t) && !/^[A-Za-z]\s*=\s*\{/.test(t));
  }

  function parseAndRenderSignTable(tableLines) {
    if (tableLines.length < 2) return "";
    const headerTokens = tableLines[0].trim().split(/\s+/).filter(Boolean);
    const xVar = headerTokens[0] || "x";
    const vals = headerTokens.slice(1);
    const intervalsCount = Math.max(1, vals.length - 1);
    const expectedCells = intervalsCount + Math.max(0, vals.length - 2);
    let headHtml = `<th class="hw-st-label">${renderHwKaTeX(xVar, false)}</th>`;
    for (let i = 0; i < intervalsCount; i++) {
      if (i === 0) {
        headHtml += `<th class="hw-st-edge-l">${renderHwKaTeX(vals[0] || "", false)}</th>`;
      } else if (i === intervalsCount - 1) {
        headHtml += `<th class="hw-st-edge-r">${renderHwKaTeX(vals[vals.length - 1], false)}</th>`;
      } else {
        headHtml += `<th></th>`;
      }
      if (i < vals.length - 2) {
        headHtml += `<th class="hw-st-bound-h">${renderHwKaTeX(vals[i + 1], false)}</th>`;
      }
    }
    const bodyRowsHtml = tableLines.slice(1).map((raw, rIdx) => {
      const parts = raw.trim().split(/\s{2,}/);
      const label = parts[0] || "";
      const restTokens = parts.slice(1).join(" ").trim().split(/\s+/).filter(Boolean);
      const isFinal = /quotient|f\s*\(/i.test(label) || rIdx === tableLines.length - 2;
      const labelHtml = /^[a-zA-Z]+$/.test(label)
        ? `<span style="font-style:italic;">${esc(label)}</span>`
        : renderHwKaTeX(label, false);
      let rowHtml = `<td class="hw-st-label">${labelHtml}</td>`;
      for (let c = 0; c < Math.max(expectedCells, restTokens.length); c++) {
        const tok = restTokens[c] || "";
        const isBound = c % 2 === 1;
        if (!isBound) {
          const sym = tok === "-" || tok === "−" ? "−" : tok === "+" ? "+" : tok;
          rowHtml += `<td class="hw-st-sign">${esc(sym)}</td>`;
        } else if (tok === "0" || tok === "|0") {
          rowHtml += `<td class="hw-st-bound"><span class="hw-bar-single"><span class="hw-zero-chip">0</span></span></td>`;
        } else if (tok === "||") {
          rowHtml += `<td class="hw-st-bound"><span class="hw-bar-double"></span></td>`;
        } else if (tok === "+" || tok === "-" || tok === "−") {
          const sym = tok === "-" ? "−" : tok;
          rowHtml += `<td class="hw-st-bound"><span class="hw-bar-single"><span class="hw-pass-sign">${esc(sym)}</span></span></td>`;
        } else {
          rowHtml += `<td class="hw-st-bound"><span class="hw-bar-single"></span></td>`;
        }
      }
      return `<tr class="${isFinal ? "hw-st-row-final" : ""}">${rowHtml}</tr>`;
    }).join("");
    return `<div class="hw-sign-wrap"><table class="hw-sign-table" aria-label="Tableau de signes"><thead><tr>${headHtml}</tr></thead><tbody>${bodyRowsHtml}</tbody></table></div>`;
  }

  function renderHandwrittenAnswer(raw) {
    const lines = String(raw == null ? "" : raw).replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      const t = line.trim();
      if (!t) {
        out.push(`<div class="hw-gap"></div>`);
        i++;
        continue;
      }
      if (/^Tableau de signes\s*:?\s*$/i.test(t)) {
        out.push(`<div class="hw-sec-wrap"><span class="hw-sec-head">${esc(t.replace(/:$/, ""))} :</span></div>`);
        i++;
        const tblLines = [];
        while (i < lines.length && lines[i].trim() && /^\s{2,}/.test(lines[i])) {
          tblLines.push(lines[i]);
          i++;
        }
        if (tblLines.length >= 2) out.push(parseAndRenderSignTable(tblLines));
        continue;
      }
      if (i + 1 < lines.length && isHwDerivLine(lines[i + 1]) && /^\s{2,}/.test(line) && !isHwDerivLine(line)) {
        const rows = [parseHwDerivRow(line)];
        i++;
        while (i < lines.length && isHwDerivLine(lines[i])) {
          rows.push(parseHwDerivRow(lines[i]));
          i++;
        }
        out.push(renderHwDerivGroup(rows));
        continue;
      }
      if (isHwDerivLine(line)) {
        const rows = [];
        while (i < lines.length && isHwDerivLine(lines[i])) {
          rows.push(parseHwDerivRow(lines[i]));
          i++;
        }
        out.push(renderHwDerivGroup(rows));
        continue;
      }
      if (/^Conclusion\s*:?\s*$/i.test(t)) {
        const inner = [];
        i++;
        while (i < lines.length && lines[i].trim() && /^\s{2,}/.test(lines[i])) {
          const ct = lines[i].trim();
          inner.push(isHwPureEquationLine(ct) ? renderHwStandaloneEquation(ct, true) : `<div class="hw-para">${renderHwInline(ct)}</div>`);
          i++;
        }
        out.push(`<div class="hw-conclusion-box"><div class="hw-conclusion-title">Conclusion :</div>${inner.join("")}</div>`);
        continue;
      }
      const concInlineMatch = t.match(/^Conclusion\s*:\s+(.+)$/i);
      if (concInlineMatch) {
        out.push(`<div class="hw-conclusion-box"><span class="hw-conclusion-title">Conclusion :</span>${renderHwInline(concInlineMatch[1])}</div>`);
        i++;
        continue;
      }
      if (/^Ainsi\s+[^:\n]+:\s*$/i.test(t)) {
        const inner = [];
        i++;
        while (i < lines.length && lines[i].trim() && /^\s{2,}/.test(lines[i])) {
          const ct = lines[i].trim();
          const bm = ct.match(/^•\s+(.*)$/);
          inner.push(bm ? `<div class="hw-point"><span class="hw-point-num">•</span><div class="hw-point-body">${renderHwInline(bm[1])}</div></div>` : `<div class="hw-para">${renderHwInline(ct)}</div>`);
          i++;
        }
        out.push(`<div class="hw-conclusion-box"><div class="hw-conclusion-title">${renderHwInline(t)}</div>${inner.join("")}</div>`);
        continue;
      }
      if (/^(?:Donc\s*:|Ainsi\s+|Par disjonction de cas\s*,)/i.test(t)) {
        out.push(`<div class="hw-conclusion-box">${renderHwInline(t)}</div>`);
        i++;
        continue;
      }
      const cnSummaryMatch = t.match(/^【(总结|结语升华|结论)】\s*(.*)$/);
      if (cnSummaryMatch) {
        out.push(`<div class="hw-conclusion-box"><span class="hw-conclusion-title">【${esc(cnSummaryMatch[1])}】</span>${renderHwInline(cnSummaryMatch[2])}</div>`);
        i++;
        continue;
      }
      const cnTagMatch = t.match(/^【([^】]+)】\s*(.*)$/);
      if (cnTagMatch) {
        const tag = cnTagMatch[1];
        const rest = cnTagMatch[2].trim();
        if (!rest) {
          out.push(`<div class="hw-sec-wrap"><span class="hw-sec-head">【${esc(tag)}】</span></div>`);
        } else if (tag === "判断") {
          out.push(`<div class="hw-para"><span class="hw-cn-tag">【${esc(tag)}】</span><span class="hw-cn-verdict">${renderHwInline(rest)}</span></div>`);
        } else {
          out.push(`<div class="hw-para"><span class="hw-cn-tag">【${esc(tag)}】</span>${renderHwInline(rest)}</div>`);
        }
        i++;
        continue;
      }
      const numberedHeadMatch = t.match(/^(\d+\.\s+[^。；\n]{2,42}:)\s*$/);
      if (numberedHeadMatch) {
        out.push(`<div class="hw-sec-wrap"><span class="hw-sec-head">${esc(numberedHeadMatch[1])}</span></div>`);
        i++;
        continue;
      }
      const secMatch = t.match(/^(Étape\s+\d+\s*:|Valeur interdite\s*:|Numérateur\s*:|Dénominateur\s*:|Initialisation|Hérédité|Cas\s+[^:\n]+:?)\s*(.*)$/i);
      if (secMatch) {
        const head = secMatch[1].trim();
        const rest = secMatch[2].trim();
        out.push(`<div class="hw-sec-wrap"><span class="hw-sec-head">${esc(head)}</span>${rest ? `<span class="hw-sec-inline-rest">${renderHwInline(rest)}</span>` : ""}</div>`);
        i++;
        continue;
      }
      const bulletMatch = t.match(/^•\s+(.*)$/);
      if (bulletMatch) {
        out.push(`<div class="hw-point"><span class="hw-point-num">•</span><div class="hw-point-body">${renderHwInline(bulletMatch[1])}</div></div>`);
        i++;
        continue;
      }
      const numMatch = t.match(/^(\d+[.、])\s+(.*)$/);
      if (numMatch) {
        out.push(`<div class="hw-point"><span class="hw-point-num">${esc(numMatch[1])}</span><div class="hw-point-body">${renderHwInline(numMatch[2])}</div></div>`);
        i++;
        continue;
      }
      if (isHwPureEquationLine(t)) {
        out.push(renderHwStandaloneEquation(t, false));
        i++;
        continue;
      }
      const indented = /^\s{2,}/.test(line);
      const isLead = /^(?:Soit|On utilise|On rappelle|On procède|Montrons)\b/i.test(t);
      out.push(`<div class="hw-para${indented ? " hw-indent" : ""}${isLead ? " hw-lead" : ""}">${renderHwInline(t)}</div>`);
      i++;
    }
    return `<div class="hw-sheet"><span class="hw-hole h1" aria-hidden="true"></span><span class="hw-hole h2" aria-hidden="true"></span><span class="hw-stamp">参考答卷 · 手写示范</span>${out.join("")}</div>`;
  }

  function renderSubjectiveRefAnswer(raw, opts = {}) {
    const mode = (state.prefs && state.prefs.hwAnswerStyle) || "grid";
    const title = opts.title || "";
    const extraExp = opts.extraExp || "";
    const rubricItems = opts.rubricItems || "";
    const toolbar = `
      <div class="hw-bar-row">
        <span class="hw-bar-title">${esc(title || (mode === "plain" ? "参考答案 · 标准印刷" : "参考答案 · 手写答卷"))}</span>
        <div class="hw-style-pills" role="group" aria-label="切换参考答案排版">
          <button type="button" class="hw-style-btn${mode === "grid" ? " active" : ""}" data-hw-opt="grid" onclick="setPrefField('hwAnswerStyle','grid')">方格</button>
          <button type="button" class="hw-style-btn${mode === "lined" ? " active" : ""}" data-hw-opt="lined" onclick="setPrefField('hwAnswerStyle','lined')">横线</button>
          <button type="button" class="hw-style-btn${mode === "plain" ? " active" : ""}" data-hw-opt="plain" onclick="setPrefField('hwAnswerStyle','plain')">印刷</button>
        </div>
      </div>
    `;
    if (mode === "plain") {
      return `
        <div class="subj-ref-wrap">
          ${toolbar}
          <div class="explain-box ok" style="margin-top:0;">
            <div>${renderRichText(raw)}</div>
            ${extraExp}
            ${rubricItems ? `<div class="answer-rubric"><strong>采分点：</strong><ul>${rubricItems}</ul></div>` : ""}
          </div>
        </div>
      `;
    }
    const metaHtml = (extraExp || rubricItems)
      ? `<div class="subj-ref-meta">${extraExp}${rubricItems ? `<div class="answer-rubric" style="margin-top:${extraExp ? "8px" : "0"};"><strong>采分点：</strong><ul>${rubricItems}</ul></div>` : ""}</div>`
      : "";
    return `<div class="subj-ref-wrap">${toolbar}${renderHandwrittenAnswer(raw)}${metaHtml}</div>`;
  }

  function renderInlineMd(raw) {
    let s = String(raw || "");
    const codeTokens = [];
    const mathTokens = [];
    s = s.replace(/`([^`]+)`/g, (_, inner) => {
      if (/[ΣΠ∫∑∏]\s*_|\\(?:frac|sum|prod|int|forall|exists|mathbb|le|ge|to|Rightarrow|Longrightarrow|Longleftrightarrow)\b/.test(inner)) {
        mathTokens.push(`<code class="md-code-math">${renderKaTeX(inner, false)}</code>`);
        return `\u0000MATH${mathTokens.length - 1}\u0000`;
      }
      codeTokens.push(`<code>${esc(inner)}</code>`);
      return `\u0000CODE${codeTokens.length - 1}\u0000`;
    });
    s = s.replace(/\$\$([^$]+)\$\$/g, (_, inner) => {
      mathTokens.push(`<span class="md-math">${renderKaTeX(inner, false)}</span>`);
      return `\u0000MATH${mathTokens.length - 1}\u0000`;
    });
    s = s.replace(/\\\((.+?)\\\)/g, (_, inner) => {
      mathTokens.push(`<span class="md-math">${renderKaTeX(inner, false)}</span>`);
      return `\u0000MATH${mathTokens.length - 1}\u0000`;
    });
    s = s.replace(/\$([^$\n]+?)\$/g, (_, inner) => {
      mathTokens.push(`<span class="md-math">${renderKaTeX(inner, false)}</span>`);
      return `\u0000MATH${mathTokens.length - 1}\u0000`;
    });
    if (/[ΣΠ∫∑∏]\s*_|_\{|\^\{/.test(s)) {
      s = tokenizePseudoMathRaw(s, mathTokens);
    }
    s = esc(s);
    s = s.replace(/\*\*([^*\n]+?)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/__([^_\n]+?)__/g, "<strong>$1</strong>");
    s = s.replace(/~~([^~\n]+?)~~/g, "<del>$1</del>");
    s = s.replace(/(^|[^*])\*([^*\n]+?)\*(?!\*)/g, "$1<em>$2</em>");
    s = s.replace(/\u0000MATH(\d+)\u0000/g, (_, i) => mathTokens[Number(i)] || "");
    s = s.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codeTokens[Number(i)] || "");
    return s;
  }

  function renderMarkdownRich(mdText) {
    const lines = String(mdText || "").replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let i = 0;

    function isTableSep(line) {
      return /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(line || "");
    }
    function splitTableRow(line) {
      let t = line.trim();
      if (t.startsWith("|")) t = t.slice(1);
      if (t.endsWith("|")) t = t.slice(0, -1);
      const cells = [];
      let cur = "";
      let inMath = false;
      let inCode = false;
      for (let k = 0; k < t.length; k++) {
        const ch = t[k];
        const prev = k > 0 ? t[k - 1] : "";
        if (ch === "\\" && k + 1 < t.length && t[k + 1] === "|") {
          cur += "|";
          k++;
          continue;
        }
        if (ch === "`" && !inMath) inCode = !inCode;
        else if (ch === "$" && !inCode && prev !== "\\") inMath = !inMath;
        if (ch === "|" && !inMath && !inCode) {
          cells.push(cur.trim());
          cur = "";
        } else {
          cur += ch;
        }
      }
      cells.push(cur.trim());
      return cells;
    }

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();
      if (!trimmed) { i++; continue; }

      // Fenced code block
      if (trimmed.startsWith("```")) {
        const lang = trimmed.slice(3).trim().toLowerCase();
        const codeLines = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) i++;
        const blockRaw = codeLines.join("\n");
        if ((!lang || lang === "text" || lang === "math") && /[ΣΠ∫∑∏]\s*_/.test(blockRaw) && !/\b(?:def |function |const |let |var |import |return |class )\b/.test(blockRaw)) {
          out.push(`<div class="kp-formula has-math">${renderRichText(blockRaw)}</div>`);
        } else {
          out.push(`<pre class="md-code"><code>${esc(blockRaw)}</code></pre>`);
        }
        continue;
      }

      // Block math $$ ... $$ or \[ ... \]
      if (trimmed.startsWith("$$")) {
        if (trimmed.endsWith("$$") && trimmed.length > 4) {
          out.push(`<div class="md-math-block">${renderKaTeX(trimmed.slice(2, -2), true)}</div>`);
          i++;
          continue;
        }
        const mLines = [trimmed.slice(2)];
        i++;
        while (i < lines.length && !lines[i].trim().endsWith("$$")) {
          mLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) {
          mLines.push(lines[i].trim().slice(0, -2));
          i++;
        }
        out.push(`<div class="md-math-block">${renderKaTeX(mLines.join(" "), true)}</div>`);
        continue;
      }
      if (trimmed.startsWith("\\[")) {
        if (trimmed.endsWith("\\]") && trimmed.length > 4) {
          out.push(`<div class="md-math-block">${renderKaTeX(trimmed.slice(2, -2), true)}</div>`);
          i++;
          continue;
        }
        const mLines = [trimmed.slice(2)];
        i++;
        while (i < lines.length && !lines[i].trim().endsWith("\\]")) {
          mLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) {
          mLines.push(lines[i].trim().slice(0, -2));
          i++;
        }
        out.push(`<div class="md-math-block">${renderKaTeX(mLines.join(" "), true)}</div>`);
        continue;
      }
      if (isStandalonePseudoEquationLine(trimmed)) {
        out.push(`<div class="md-math-block">${renderKaTeX(trimmed, true)}</div>`);
        i++;
        continue;
      }

      // Horizontal rule
      if (/^[-*_]{3,}$/.test(trimmed)) {
        out.push("<hr />");
        i++;
        continue;
      }

      // Headings
      const hm = line.match(/^(#{2,6})\s+(.+)$/);
      if (hm) {
        const lvl = Math.min(5, Math.max(3, hm[1].length));
        out.push(`<h${lvl}>${renderInlineMd(hm[2].trim())}</h${lvl}>`);
        i++;
        continue;
      }

      // Blockquote
      if (trimmed.startsWith(">")) {
        const qLines = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) {
          qLines.push(lines[i].trim().replace(/^>\s?/, ""));
          i++;
        }
        out.push(`<blockquote>${qLines.map((l) => renderInlineMd(l)).join("<br />")}</blockquote>`);
        continue;
      }

      // GFM Table
      if (trimmed.includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1])) {
        const headers = splitTableRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].trim().includes("|") && !lines[i].trim().startsWith("#")) {
          rows.push(splitTableRow(lines[i]));
          i++;
        }
        const thead = `<thead><tr>${headers.map((h) => `<th>${renderInlineMd(h)}</th>`).join("")}</tr></thead>`;
        const tbody = `<tbody>${rows.map((r) => `<tr>${headers.map((_, ci) => `<td>${renderInlineMd(r[ci] || "")}</td>`).join("")}</tr>`).join("")}</tbody>`;
        out.push(`<div class="md-table-wrap"><table>${thead}${tbody}</table></div>`);
        continue;
      }

      // Lists (ul / ol with simple 2-level nesting)
      const lm = line.match(/^(\s*)([-*+]|\d+[.)])\s+(.+)$/);
      if (lm) {
        const isOrd = /^\d/.test(lm[2]);
        const tag = isOrd ? "ol" : "ul";
        const itemsHtml = [];
        const baseIndent = lm[1].length;
        while (i < lines.length) {
          const cur = lines[i];
          const m = cur.match(/^(\s*)([-*+]|\d+[.)])\s+(.+)$/);
          if (!m) break;
          const ind = m[1].length;
          if (ind > baseIndent + 1 && itemsHtml.length > 0) {
            const subItems = [];
            const subOrd = /^\d/.test(m[2]);
            while (i < lines.length) {
              const sm = lines[i].match(/^(\s*)([-*+]|\d+[.)])\s+(.+)$/);
              if (!sm || sm[1].length <= baseIndent + 1) break;
              subItems.push(`<li>${renderInlineMd(sm[3])}</li>`);
              i++;
            }
            const subTag = subOrd ? "ol" : "ul";
            itemsHtml[itemsHtml.length - 1] = itemsHtml[itemsHtml.length - 1].replace(
              /<\/li>$/,
              `<${subTag}>${subItems.join("")}</${subTag}></li>`
            );
          } else {
            itemsHtml.push(`<li>${renderInlineMd(m[3])}</li>`);
            i++;
          }
        }
        out.push(`<${tag}>${itemsHtml.join("")}</${tag}>`);
        continue;
      }

      // Paragraph
      const pLines = [trimmed];
      i++;
      while (
        i < lines.length &&
        lines[i].trim() &&
        !lines[i].trim().startsWith("#") &&
        !lines[i].trim().startsWith(">") &&
        !lines[i].trim().startsWith("```") &&
        !lines[i].trim().startsWith("$$") &&
        !/^[-*_]{3,}$/.test(lines[i].trim()) &&
        !/^(\s*)([-*+]|\d+[.)])\s+/.test(lines[i]) &&
        !(lines[i].trim().includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1]))
      ) {
        pLines.push(lines[i].trim());
        i++;
      }
      out.push(`<p>${pLines.map((l) => renderInlineMd(l)).join("<br />")}</p>`);
    }
    return out.join("\n");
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
    if (typeof stopAllAudio === "function") stopAllAudio();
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
    const badge = document.getElementById("chat-model-badge");
    if (state.config && state.config.has_api_key) {
      dot.className = "dot on";
      txt.textContent = `AI · ${state.config.model || "已就绪"}`;
      if (badge) {
        badge.className = "badge badge-ok";
        badge.textContent = state.config.model || "已就绪";
      }
    } else {
      dot.className = "dot off";
      txt.textContent = "配置 AI Key";
      if (badge) {
        badge.className = "badge badge-warn";
        badge.textContent = "未配置 Key";
      }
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
    const [qData, aData, gData] = await Promise.all([
      api("/api/quizzes"),
      api("/api/attempts"),
      api("/api/guides").catch(() => ({ guides: [] }))
    ]);
    state.quizzes = qData.quizzes || [];
    state.attempts = aData.attempts || [];
    state.guides = gData.guides || [];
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
          <button class="btn btn-sm btn-primary" onclick="handleQuizLaunch('${esc(q.id)}', 'full')">${(state.prefs && state.prefs.studyFirst === false) ? `${ICONS.play} 开始整卷` : `${ICONS.book} 梳理并开刷`}</button>
          ${st.objective_count ? `<button class="btn btn-sm" onclick="handleQuizLaunch('${esc(q.id)}', 'objective')">只刷选择</button>` : ""}
          ${st.subjective_count ? `<button class="btn btn-sm" onclick="handleQuizLaunch('${esc(q.id)}', 'subjective')">只刷大题</button>` : ""}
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
      const subGuides = state.guides.filter((g) => (g.subject || "通用") === subj);
      const examTypes = ["全部", ...Array.from(new Set(subQuizzes.map((q) => inferExamType(q))))];
      if (!examTypes.includes(state.examTypeFilter)) state.examTypeFilter = "全部";
      const filtered = subQuizzes.filter((q) => state.examTypeFilter === "全部" || inferExamType(q) === state.examTypeFilter);
      const subTotalQ = subQuizzes.reduce((s, q) => s + ((q.stats && q.stats.total_count) || 0), 0);

      const etChips = examTypes.map((et) =>
        `<button class="chip ${state.examTypeFilter === et ? "active" : ""}" onclick="setExamTypeFilter('${esc(et)}')">${esc(et)}</button>`
      ).join("");

      const guidesHtml = `
        <div class="subject-guides-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div class="chip-row" style="gap:8px;">
              <strong style="font-size:1rem;">${ICONS.book} 本科详细复习梳理</strong>
              <span class="badge badge-ok">${subGuides.length} 份已导入</span>
            </div>
            <button class="btn btn-xs btn-soft" onclick="openImportGuideForSubject('${esc(subj)}')">+ 导入本科详细梳理 (.md)</button>
          </div>
          ${subGuides.length
            ? `<div class="guide-row-list">
                ${subGuides.map((g) => `
                  <div class="guide-row-card">
                    <div>
                      <div class="chip-row" style="gap:6px;margin-bottom:6px;">
                        <span class="${examBadgeClass(g.exam_type || "专项练习")}">${esc(g.exam_type || "复习梳理")}</span>
                        <span class="badge badge-gray">${g.section_count || 0} 章节 · 约 ${Math.max(1, Math.round((g.char_count || 0) / 100) / 10)}k 字</span>
                        <span class="badge badge-gray">${ICONS.clock} ${g.estimated_minutes || 5} 分钟</span>
                      </div>
                      <div style="font-size:1rem;font-weight:800;margin-bottom:4px;">${esc(g.title)}</div>
                      <div style="font-size:0.86rem;color:var(--ink-muted);line-height:1.55;">${esc(g.summary || "")}</div>
                    </div>
                    <div class="chip-row" style="gap:8px;justify-content:space-between;">
                      <div class="chip-row" style="gap:6px;">
                        <button class="btn btn-xs btn-primary" onclick="openStandaloneGuide('${esc(g.id)}')">${ICONS.book} 开始梳理</button>
                        <a class="btn btn-xs btn-ghost" href="/api/guides/${encodeURIComponent(g.id)}/export-md" download>${ICONS.download} 导出 .md</a>
                      </div>
                      <button class="btn btn-xs btn-ghost" style="color:var(--ink-subtle);" title="删除此梳理" onclick="removeGuide('${esc(g.id)}', '${esc(g.title)}')">${ICONS.trash}</button>
                    </div>
                  </div>
                `).join("")}
              </div>`
            : `<div style="font-size:0.86rem;color:var(--ink-subtle);margin-top:8px;">暂未导入「${esc(subj)}」的详细复习讲义，可直接拖入或点右上角导入 <code>.md</code> 讲义，梳理完就能直接刷本科试卷。</div>`
          }
        </div>
      `;

      const gridHtml = filtered.length
        ? `<div class="quiz-grid">${filtered.map(renderQuizCardHtml).join("")}</div>`
        : `<div class="card empty-state">
             <div style="font-size:1.04rem;font-weight:700;margin-bottom:8px;">「${esc(subj)}」暂时还没有题包</div>
             <div style="font-size:0.9rem;margin-bottom:14px;">以后让我出${esc(subj)}的月考 / 期末习题，拖进来或点下方导入即可。</div>
             <button class="btn btn-sm btn-primary" onclick="openImportForSubject('${esc(subj)}')">导入「${esc(subj)}」题包</button>
           </div>`;

      area.innerHTML = `
        <div class="subject-detail-bar" style="border-left:4px solid ${accent};">
          <div class="chip-row" style="gap:10px;">
            <button class="btn btn-sm" onclick="backToSubjectIndex()">← 返回学科索引</button>
            <span class="badge" style="background:${accent}18;color:${accent};font-size:0.93rem;padding:4px 11px;">${esc(subj)}</span>
            <span style="font-size:0.9rem;color:var(--ink-muted);">${subGuides.length} 份梳理 · ${subQuizzes.length} 套试卷 · ${subTotalQ} 题</span>
          </div>
          <div class="chip-row">
            ${etChips}
          </div>
        </div>
        ${guidesHtml}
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
      state.guides.forEach((g) => {
        const s = g.subject || "通用";
        if (!allSubjects.includes(s)) allSubjects.push(s);
      });

      const cardsData = allSubjects.map((subj) => {
        const list = state.quizzes.filter((q) => (q.subject || "通用") === subj);
        const glist = state.guides.filter((g) => (g.subject || "通用") === subj);
        const qCount = list.reduce((s, q) => s + ((q.stats && q.stats.total_count) || 0), 0);
        const byExam = {};
        list.forEach((q) => {
          const et = inferExamType(q);
          byExam[et] = (byExam[et] || 0) + 1;
        });
        return { subj, list, glist, qCount, byExam };
      });
      // Active subjects first, empty core subjects after
      cardsData.sort((a, b) => ((b.list.length + b.glist.length) > 0 ? 1 : 0) - ((a.list.length + a.glist.length) > 0 ? 1 : 0) || b.list.length - a.list.length);

      const cardsHtml = cardsData.map(({ subj, list, glist, qCount, byExam }) => {
        const meta = SUBJECT_META[subj] || { accent: subjectAccent(subj), sub: "课程题库", mono: subj.slice(0, 1) };
        const pills = Object.entries(byExam).map(([et, cnt]) =>
          `<span class="${examBadgeClass(et)}">${esc(et)} · ${cnt}套</span>`
        ).join("");
        const gPill = glist.length ? `<span class="badge badge-ok">梳理 · ${glist.length}份</span>` : "";
        const hasAny = list.length > 0 || glist.length > 0;

        return `
          <div class="subject-card ${!hasAny ? "empty" : ""}" style="--card-accent:${meta.accent};" onclick="openSubject('${esc(subj)}')">
            <div>
              <div class="subject-card-head">
                <div class="subject-monogram" style="background:${meta.accent}18;color:${meta.accent};">${esc(meta.mono)}</div>
                <div>
                  <div class="subject-name">${esc(subj)}</div>
                  <div class="subject-sub">${esc(meta.sub)}</div>
                </div>
              </div>
              <div class="chip-row" style="margin-top:12px;">
                ${gPill}${pills || (!gPill ? `<span class="badge badge-gray">暂无题包</span>` : "")}
              </div>
            </div>
            <div class="subject-card-foot">
              <span>${hasAny ? `${glist.length ? `${glist.length} 份梳理 · ` : ""}${list.length} 套试卷 · ${qCount} 题` : "点此进入或导入新题"}</span>
              <strong style="color:${hasAny ? meta.accent : "var(--ink-subtle)"};">进入 →</strong>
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
        <span style="font-size:0.86rem;color:var(--ink-subtle);">学科：</span>${subjChips}
      </div>
      <div class="chip-row" style="margin-bottom:16px;">
        <span style="font-size:0.86rem;color:var(--ink-subtle);">阶段：</span>${etChips}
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
    setImportMode("quiz");
    setImportDrawerOpen(true);
    document.getElementById("import-dropzone").scrollIntoView({ behavior: "smooth", block: "start" });
  };

  window.openImportGuideForSubject = function (subj) {
    state.importHintSubject = subj;
    setImportMode("guide");
    setImportDrawerOpen(true);
    document.getElementById("import-dropzone").scrollIntoView({ behavior: "smooth", block: "start" });
  };

  function setImportMode(mode) {
    state.importMode = mode === "guide" ? "guide" : "quiz";
    const bq = document.getElementById("btn-import-mode-quiz");
    const bg = document.getElementById("btn-import-mode-guide");
    const hint = document.getElementById("import-drop-hint");
    if (bq) bq.classList.toggle("active", state.importMode === "quiz");
    if (bg) bg.classList.toggle("active", state.importMode === "guide");
    if (hint) {
      hint.innerHTML = state.importMode === "guide"
        ? "拖入或粘贴详细复习讲义 <code>.md</code> / <code>.guide.json</code>（完整保留章节、表格、加粗重点与公式，导入后即可考前背诵并关联试卷）"
        : "直接拖入 <code>.json</code> 题包或 <code>.md</code> 试卷/复习梳理讲义（支持自动识别）";
    }
  }

  function renderGuideImportPreview(guide, warnings, area) {
    state.previewImport = null;
    state.previewGuide = guide;
    const subjVal = (guide.subject && guide.subject !== "通用") ? guide.subject : (state.importHintSubject || guide.subject || "通用");
    const warns = (warnings || []).map((w) => `<li>${esc(w)}</li>`).join("");
    const candidateQuizzes = state.quizzes.filter((q) => subjVal === "通用" || (q.subject || "通用") === subjVal);
    const linkChecks = candidateQuizzes.map((q) => `
      <label style="display:inline-flex;align-items:center;gap:5px;font-size:0.86rem;background:var(--surface);border:1px solid var(--border);padding:4px 9px;border-radius:8px;cursor:pointer;">
        <input type="checkbox" class="imp-guide-link-cb" value="${esc(q.id)}" checked />
        ${esc(q.title)}
      </label>
    `).join("");
    const charCnt = (guide.markdown || "").length || (guide.sections || []).reduce((s, x) => s + (x.char_count || 0), 0);

    area.innerHTML = `
      <div class="preview-card" style="border-color:var(--ok-border);">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <span class="badge badge-ok" style="margin-right:6px;">详细知识梳理</span>
            <strong>解析成功：</strong>
            <span>共 ${(guide.sections || []).length} 个章节 · 约 ${Math.max(1, Math.round(charCnt / 100) / 10)}k 字 · 预计 ${guide.estimated_minutes || 5} 分钟</span>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-sm btn-ghost" onclick="cancelImportPreview()">取消</button>
            <button class="btn btn-sm btn-ok" onclick="confirmGuideImport()">确认导入知识梳理</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 160px 140px;gap:10px;margin-top:10px;">
          <div class="field">
            <label>梳理标题</label>
            <input id="imp-guide-title" type="text" value="${esc(guide.title || "")}" />
          </div>
          <div class="field">
            <label>所属学科</label>
            <input id="imp-guide-subject" type="text" list="subject-options" value="${esc(subjVal)}" />
          </div>
          <div class="field">
            <label>考试阶段</label>
            <input id="imp-guide-exam-type" type="text" list="exam-type-options" value="${esc(guide.exam_type || "期末")}" />
          </div>
        </div>
        ${candidateQuizzes.length ? `
          <div class="field" style="margin-top:10px;">
            <label>关联到对应试卷（做题前自动展示本份详细梳理）</label>
            <div class="chip-row" style="gap:6px;">${linkChecks}</div>
          </div>
        ` : ""}
        ${warns ? `<ul style="margin:8px 0 0;padding-left:18px;color:var(--warn);font-size:0.86rem;">${warns}</ul>` : ""}
      </div>
    `;
  }

  async function previewImportContent(content, filename) {
    setImportDrawerOpen(true);
    const area = document.getElementById("import-preview-area");
    area.innerHTML = `<div class="preview-card">正在解析内容...</div>`;

    const looksGuideJson = content.trim().startsWith("{") && (content.includes('"knowledge_guide"') && !content.includes('"questions"'));
    if (state.importMode === "guide" || looksGuideJson) {
      try {
        const res = await api("/api/guides/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content, filename })
        });
        renderGuideImportPreview(res.guide, res.warnings, area);
        return;
      } catch (err) {
        state.previewGuide = null;
        area.innerHTML = `<div class="explain-box bad">${esc(err.message)}</div>`;
        return;
      }
    }

    try {
      const res = await api("/api/import/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, filename })
      });
      state.previewGuide = null;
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
          ${warns ? `<ul style="margin:8px 0 0;padding-left:18px;color:var(--warn);font-size:0.86rem;">${warns}</ul>` : ""}
        </div>
      `;
    } catch (err) {
      // Auto-fallback: if a Markdown/JSON file has no quiz questions, try parsing as detailed knowledge guide!
      try {
        const gres = await api("/api/guides/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content, filename })
        });
        setImportMode("guide");
        renderGuideImportPreview(gres.guide, gres.warnings, area);
        toast("已自动识别为「详细复习知识梳理」");
      } catch (err2) {
        state.previewImport = null;
        state.previewGuide = null;
        area.innerHTML = `<div class="explain-box bad">${esc(err.message)}</div>`;
      }
    }
  }

  window.cancelImportPreview = function () {
    state.previewImport = null;
    state.previewGuide = null;
    document.getElementById("import-preview-area").innerHTML = "";
  };

  window.confirmGuideImport = async function () {
    if (!state.previewGuide) return;
    const title = document.getElementById("imp-guide-title").value.trim() || state.previewGuide.title;
    const subject = document.getElementById("imp-guide-subject").value.trim() || state.previewGuide.subject;
    const exam_type = document.getElementById("imp-guide-exam-type").value.trim() || state.previewGuide.exam_type || "期末";
    const linked = Array.from(document.querySelectorAll(".imp-guide-link-cb:checked")).map((el) => el.value);
    const res = await api("/api/guides/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guide: state.previewGuide, title, subject, exam_type, linked_quiz_ids: linked })
    });
    state.previewGuide = null;
    state.importHintSubject = null;
    document.getElementById("import-preview-area").innerHTML = "";
    document.getElementById("import-paste-input").value = "";
    setImportDrawerOpen(false);
    toast(`已导入详细复习梳理（共 ${(res.guide.sections || []).length} 章）`);
    await loadLibraryData();
  };

  window.removeGuide = async function (gid, title) {
    if (!confirm(`确定删除知识梳理「${title}」吗？`)) return;
    await api(`/api/guides/${encodeURIComponent(gid)}`, { method: "DELETE" });
    toast("已删除知识梳理");
    await loadLibraryData();
  };

  function downloadGuideTemplateMd() {
    const md = [
      "---",
      "course: 思政课",
      "exam_type: 期末",
      "---",
      "",
      "# 课程名 · 期末详细复习知识点梳理",
      "",
      "> **考情与主线**：这里写考试范围、题型分布和核心复习思路。",
      "",
      "## 一、核心模块一",
      "",
      "### 1. 重要概念与时间线",
      "- **关键词 1**：详细解释（开启「背诵自检模式」时，所有 **加粗重点** 会自动模糊，点击即可翻开自测）。",
      "- **关键词 2**：原理拆解与易混对比。",
      "",
      "| 概念/术语 | 核心含义 | 易错辨析 |",
      "|---|---|---|",
      "| 示例术语 A | 精准定义 | 不要与 B 混淆 |",
      "",
      "## 二、大题答题模板",
      "",
      "```text",
      "1. 结论先行：明确亮明观点 / 列出假设条件",
      "2. 分点论证：结合核心原理与具体论据展开",
      "3. 总结升华：回扣题干要求",
      "```",
      ""
    ].join("\n");
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "详细复习知识点梳理模板.md";
    a.click();
  }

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
      guideId: "",
      standalone: false,
      mode,
      loading: true,
      aiGenerating: false,
      guide: null,
      quizMeta: null,
      weakTags: [],
      availableGuides: state.guides || [],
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
      state.study.guideId = data.guide_id || "";
      state.study.quizMeta = data.quiz_meta;
      state.study.weakTags = data.weak_tags || [];
      state.study.availableGuides = data.available_guides || state.guides || [];
      state.study.hasSavedGuide = Boolean(data.has_saved_guide);
      if (state.prefs && state.prefs.defaultExpandChapters === false) {
        (data.guide.sections || []).forEach((_, idx) => { if (idx > 0) state.study.collapsed[idx] = true; });
      }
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

  window.openStandaloneGuide = async function (guideId) {
    state.study = {
      quizId: "",
      guideId,
      standalone: true,
      mode: "full",
      loading: true,
      aiGenerating: false,
      guide: null,
      quizMeta: null,
      weakTags: [],
      availableGuides: state.guides || [],
      hasSavedGuide: true,
      recallMode: false,
      mastered: loadStudyMastered(`g_${guideId}`),
      revealed: {},
      collapsed: {}
    };
    switchView("study");
    window.scrollTo({ top: 0, behavior: "smooth" });
    try {
      const data = await api(`/api/guides/${encodeURIComponent(guideId)}`);
      if (!state.study || state.study.guideId !== guideId) return;
      const g = data.guide;
      state.study.loading = false;
      state.study.guide = g;
      state.study.availableGuides = data.available_guides || state.guides || [];
      state.study.quizMeta = {
        id: "",
        title: g.title || "复习知识点梳理",
        subject: g.subject || "通用",
        exam_type: g.exam_type || "期末",
        duration_minutes: 0,
        stats: {}
      };
      if (state.prefs && state.prefs.defaultExpandChapters === false) {
        (g.sections || []).forEach((_, idx) => { if (idx > 0) state.study.collapsed[idx] = true; });
      }
      updateStudyNavBadge();
      renderStudy();
    } catch (err) {
      if (state.study && state.study.guideId === guideId) {
        state.study.loading = false;
        state.study.error = err.message || "加载复习梳理失败";
        renderStudy();
      }
    }
  };

  window.scrollToStudyModule = function (idx) {
    const s = state.study;
    if (s && s.collapsed[idx]) {
      s.collapsed[idx] = false;
      renderStudy();
    }
    const el = document.getElementById(`study-mod-${idx}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  window.toggleAllStudyRevealed = function () {
    const s = state.study;
    if (!s || !s.recallMode) return;
    const container = document.getElementById("study-container");
    if (!container) return;
    const nodes = container.querySelectorAll(".md-rich strong, .kp-answer-body");
    const allOpen = nodes.length > 0 && Array.from(nodes).every((n) => n.classList.contains("revealed"));
    nodes.forEach((n) => n.classList.toggle("revealed", !allOpen));
    s.allRevealed = !allOpen;
    const btn = document.getElementById("btn-study-reveal-all");
    if (btn) btn.textContent = s.allRevealed ? "全部重新遮住" : "全部翻开核对";
  };

  window.openGuideImportModal = function () {
    document.getElementById("guide-modal-title").value = "";
    document.getElementById("guide-modal-paste").value = "";
    document.getElementById("guide-modal-filename").textContent = "未选择文件（也可直接在下方粘贴全文）";
    state.guideModalFilename = "";
    openModal("modal-import-guide");
  };

  async function submitGuideModalImport() {
    const s = state.study;
    const content = (document.getElementById("guide-modal-paste").value || "").trim();
    const title = (document.getElementById("guide-modal-title").value || "").trim();
    const filename = state.guideModalFilename || "导入梳理.md";
    if (!content) {
      toast("请先选择 .md/.json 文件或粘贴梳理内容");
      return;
    }
    const btn = document.getElementById("btn-guide-modal-submit");
    btn.disabled = true;
    btn.textContent = "正在导入...";
    try {
      if (s && s.quizId) {
        const res = await api(`/api/quizzes/${encodeURIComponent(s.quizId)}/knowledge-guide`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "import", content, filename, title })
        });
        s.guide = res.guide;
        s.guideId = res.guide_id || "";
        s.hasSavedGuide = true;
        s.availableGuides = res.available_guides || s.availableGuides;
        s.mastered = {};
        saveStudyMastered(s.quizId, s.mastered);
        closeModal("modal-import-guide");
        renderStudy();
        toast(`已导入详细梳理（共 ${(res.guide.sections || []).length} 章）并关联本卷`);
      } else {
        const res = await api("/api/guides/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content, filename, title })
        });
        closeModal("modal-import-guide");
        await openStandaloneGuide(res.id);
        toast(`已导入详细梳理（共 ${(res.guide.sections || []).length} 章）`);
      }
      loadLibraryData();
    } catch (err) {
      toast("导入失败：" + (err.message || err));
    } finally {
      btn.disabled = false;
      btn.textContent = "导入并设为当前梳理";
    }
  }

  window.switchQuizGuide = async function (newGuideId) {
    const s = state.study;
    if (!s || !s.quizId) return;
    await api(`/api/quizzes/${encodeURIComponent(s.quizId)}/bind-guide`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guide_id: newGuideId || "" })
    });
    await openStudyGuide(s.quizId, s.mode);
    toast(newGuideId ? "已切换并绑定该详细复习梳理" : "已切换回默认梳理");
  };

  window.exportCurrentGuideMd = function () {
    const s = state.study;
    if (!s || !s.guide) return;
    if (s.guideId) {
      window.location.href = `/api/guides/${encodeURIComponent(s.guideId)}/export-md`;
      return;
    }
    const g = s.guide;
    const lines = [`# ${g.title || (s.quizMeta && s.quizMeta.title) || "复习知识点梳理"}`, ""];
    if (g.summary) lines.push(`> ${g.summary}`, "");
    (g.sections || []).forEach((sec) => {
      lines.push(`## ${sec.title}`, "");
      if (sec.markdown) {
        lines.push(sec.markdown, "");
      } else {
        (sec.key_points || []).forEach((kp) => {
          lines.push(`### ${kp.concept}`, kp.detail || "");
          (kp.bullets || []).forEach((b) => lines.push(`- ${b}`));
          if (kp.formula) lines.push("```text", kp.formula, "```");
          if (kp.tip) lines.push(`> 提示：${kp.tip}`);
          lines.push("");
        });
      }
    });
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${(g.title || "复习知识点梳理").replace(/[\\/:*?"<>|]/g, "_")}.md`;
    a.click();
  };

  window.toggleStudyMastered = function (idx, ev) {
    if (ev) ev.stopPropagation();
    const s = state.study;
    if (!s) return;
    s.mastered[idx] = !s.mastered[idx];
    saveStudyMastered(s.standalone ? `g_${s.guideId}` : s.quizId, s.mastered);
    renderStudy();
  };

  window.toggleAllStudyMastered = function () {
    const s = state.study;
    if (!s || !s.guide) return;
    const secs = s.guide.sections || [];
    const allDone = secs.length > 0 && secs.every((_, i) => s.mastered[i]);
    secs.forEach((_, i) => { s.mastered[i] = !allDone; });
    saveStudyMastered(s.standalone ? `g_${s.guideId}` : s.quizId, s.mastered);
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
    s.allRevealed = false;
    renderStudy();
    toast(s.recallMode ? "已开启背诵自检：先默想要点，点击遮罩/加粗词即可翻开核对" : "已关闭背诵自检模式");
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
      : srcStr === "imported_md" || srcStr === "imported_json"
        ? "已导入详细讲义"
        : srcStr === "auto_local"
          ? "本地自动提炼"
          : "精编详细梳理";

    const modeName = s.mode === "objective" ? "只刷选择题" : s.mode === "subjective" ? "只刷大题" : "整卷模式";
    const draftNotice = (!s.standalone && s.quizId && hasUnfinishedDraft(s.quizId, s.mode))
      ? `<div class="study-draft-banner">
           <span>检测到这套题（${modeName}）有上次未交卷草稿，点「开始做题」后会自动恢复进度。</span>
           <button class="btn btn-xs btn-primary" onclick="proceedFromStudyToQuiz()">直接续做 →</button>
         </div>`
      : "";

    const tocHtml = secs.map((sec, idx) => {
      const isMastered = Boolean(s.mastered[idx]);
      const isWeak = Boolean(sec.tag && weakSet.has(sec.tag));
      return `
        <button type="button" class="study-toc-item ${isMastered ? "done" : ""} ${isWeak && !isMastered ? "weak" : ""}" onclick="scrollToStudyModule(${idx})">
          <span class="study-toc-dot">${isMastered ? "✓" : idx + 1}</span>
          <span>${esc(sec.title)}</span>
        </button>
      `;
    }).join("");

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
      const charBadge = sec.markdown ? `<span class="badge badge-gray">${Math.max(1, Math.round(sec.markdown.length / 100) / 10)}k 字</span>` : "";

      let bodyInner = "";
      if (sec.markdown) {
        bodyInner = `<div class="md-rich">${renderMarkdownRich(sec.markdown)}</div>`;
      } else {
        const kpsHtml = (sec.key_points || []).map((kp, kIdx) => {
          const key = `${idx}_${kIdx}`;
          const rev = Boolean(s.revealed[key]);
          const bodyCls = s.recallMode ? (rev ? "kp-answer-body revealed" : "kp-answer-body") : "kp-answer-body";
          const bulHtml = (kp.bullets || []).length
            ? `<ul class="kp-bullets">${kp.bullets.map((b) => `<li>${renderInlineMd(b)}</li>`).join("")}</ul>`
            : "";
          const formHtml = kp.formula
            ? (/[\$\\]|[ΣΠ∫∑∏]\s*_|_\{|\^\{/.test(kp.formula)
                ? `<div class="kp-formula has-math">${renderRichText(kp.formula)}</div>`
                : `<pre class="kp-formula">${esc(kp.formula)}</pre>`)
            : "";
          return `
            <div class="kp-item">
              <div class="kp-concept"><span class="kp-num">${kIdx + 1}</span><span>${renderInlineMd(kp.concept)}</span></div>
              <div class="${bodyCls}" ${s.recallMode ? `onclick="this.classList.toggle('revealed')" title="点击切换显示/隐藏"` : ""}>
                ${kp.detail ? `<div class="kp-detail">${renderInlineMd(kp.detail)}</div>` : ""}
                ${bulHtml}
                ${formHtml}
              </div>
              ${kp.tip ? `<div class="kp-tip">避坑 / 提示：${renderInlineMd(kp.tip)}</div>` : ""}
            </div>
          `;
        }).join("");
        bodyInner = `
          ${sec.lead ? `<div class="study-module-lead">${renderInlineMd(sec.lead)}</div>` : ""}
          <div class="kp-list">${kpsHtml}</div>
        `;
      }

      return `
        <div id="study-mod-${idx}" class="study-module ${isMastered ? "mastered" : ""} ${isWeak && !isMastered ? "weak-alert" : ""} ${isCol ? "collapsed" : ""}">
          <div class="study-module-head" onclick="toggleStudyCollapse(${idx})">
            <div class="chip-row" style="gap:8px;">
              <span class="study-module-title">${esc(sec.title)}</span>
              ${impBadge}
              ${charBadge || qCntBadge}
              ${weakBadge}
            </div>
            <div class="chip-row" style="gap:8px;">
              <button class="btn btn-xs ${isMastered ? "btn-mastered" : ""}" onclick="toggleStudyMastered(${idx}, event)">
                ${ICONS.check} ${isMastered ? "已掌握" : "标记已过"}
              </button>
              <span style="font-size:0.83rem;color:var(--ink-subtle);">${isCol ? "展开 ▾" : "收起 ▴"}</span>
            </div>
          </div>
          <div class="study-module-body">${bodyInner}</div>
        </div>
      `;
    }).join("");

    const hasPitfallsOrTips = (g.pitfalls || []).length > 0 || (g.exam_tips || []).length > 0;
    const bottomCalloutsHtml = hasPitfallsOrTips ? `
      <div class="study-bottom-grid">
        <div class="study-callout">
          <h4 style="color:var(--warn);">考前高频避坑</h4>
          ${(g.pitfalls || []).length ? `<ul>${g.pitfalls.map((p) => `<li>${renderInlineMd(p)}</li>`).join("")}</ul>` : `<div style="font-size:0.9rem;color:var(--ink-subtle);">保持审题细致即可。</div>`}
        </div>
        <div class="study-callout">
          <h4 style="color:var(--primary);">本卷答题策略</h4>
          ${(g.exam_tips || []).length ? `<ul>${g.exam_tips.map((t) => `<li>${renderInlineMd(t)}</li>`).join("")}</ul>` : `<div style="font-size:0.9rem;color:var(--ink-subtle);">按平时节奏作答即可。</div>`}
        </div>
      </div>
    ` : `<div style="height:76px;"></div>`;

    const availGuides = s.availableGuides || state.guides || [];
    const guideSwitchHtml = (!s.standalone && s.quizId && availGuides.length)
      ? `<select class="btn btn-xs" style="max-width:220px;font-weight:600;" onchange="switchQuizGuide(this.value)" title="切换关联的详细复习梳理">
           <option value="">切换已导入梳理...</option>
           ${availGuides.map((ag) => `<option value="${esc(ag.id)}" ${ag.id === s.guideId ? "selected" : ""}>[${esc(ag.subject)}] ${esc(ag.title)}</option>`).join("")}
         </select>`
      : "";

    const introBoxHtml = g.intro_markdown
      ? `<div class="card" style="padding:14px 18px;margin-bottom:14px;"><div class="md-rich" style="padding-top:0;">${renderMarkdownRich(g.intro_markdown)}</div></div>`
      : "";

    // Bottom CTA bar: quiz-bound launch vs standalone subject quiz picker
    let ctaRightHtml = "";
    let ctaLeftExtra = "";
    if (!s.standalone && s.quizId) {
      ctaLeftExtra = `
        <div class="chip-row" style="gap:6px;">
          <button class="chip ${s.mode === "full" ? "active" : ""}" onclick="setStudyTargetMode('full')">整卷 (${st.total_count || 0}题)</button>
          ${st.objective_count ? `<button class="chip ${s.mode === "objective" ? "active" : ""}" onclick="setStudyTargetMode('objective')">只刷选择 (${st.objective_count})</button>` : ""}
          ${st.subjective_count ? `<button class="chip ${s.mode === "subjective" ? "active" : ""}" onclick="setStudyTargetMode('subjective')">只刷大题 (${st.subjective_count})</button>` : ""}
        </div>`;
      ctaRightHtml = `<button class="btn btn-primary" onclick="proceedFromStudyToQuiz()">${ICONS.play} 梳理完毕，开始做题 →</button>`;
    } else {
      const relatedQuizzes = state.quizzes.filter((q) =>
        (g.linked_quiz_ids || []).includes(q.id) || (meta.subject && meta.subject !== "通用" && (q.subject || "通用") === meta.subject)
      );
      ctaRightHtml = relatedQuizzes.length
        ? `<div class="chip-row" style="gap:8px;">
             ${relatedQuizzes.slice(0, 3).map((rq) => `<button class="btn btn-sm btn-primary" onclick="startQuiz('${esc(rq.id)}', 'full')">${ICONS.play} 刷：${esc(rq.title.slice(0, 16))}${rq.title.length > 16 ? "…" : ""}</button>`).join("")}
           </div>`
        : `<button class="btn btn-sm btn-primary" onclick="switchView('library')">梳理完毕，去选择题库 →</button>`;
    }

    container.innerHTML = `
      <div class="${s.recallMode ? "recall-mode" : ""}">
        <div class="study-hero" style="--study-accent:${accent};">
          <div class="study-hero-top">
            <div class="chip-row" style="gap:8px;">
              <button class="btn btn-xs" onclick="switchView('library')">← 返回题库</button>
              <span class="badge" style="background:${accent}18;color:${accent};">${esc(meta.subject || "通用")}</span>
              <span class="${examBadgeClass(et)}">${esc(et)}</span>
              <span class="badge badge-ok">${esc(srcLabel)}</span>
              <span class="badge badge-gray">${secs.length} 章 · 预计 ${g.estimated_minutes || 5} 分钟</span>
            </div>
            ${(!s.standalone && s.quizId) ? `<button class="btn btn-xs btn-ghost" onclick="proceedFromStudyToQuiz()">跳过梳理直接做题 →</button>` : ""}
          </div>
          <h2 class="study-title">${esc(g.title || meta.title || "考前知识点梳理")}</h2>
          ${g.summary ? `<p class="study-summary">${esc(g.summary)}</p>` : ""}
          <div class="study-progress-wrap">
            <span style="font-size:0.86rem;font-weight:700;color:var(--ink-muted);white-space:nowrap;">梳理进度 ${masteredCnt}/${secs.length}</span>
            <div class="study-progress-track"><div class="study-progress-fill" style="width:${pct}%"></div></div>
            <span style="font-size:0.86rem;font-weight:700;color:${allMastered ? "var(--ok)" : "var(--ink-subtle)"};">${pct}%</span>
          </div>
          <div class="study-toolbar">
            <div class="chip-row" style="gap:8px;">
              <button class="btn btn-xs ${s.recallMode ? "btn-primary" : ""}" onclick="toggleStudyRecallMode()">
                ${ICONS.eye} ${s.recallMode ? "关闭背诵自检" : "背诵自检（遮住重点）"}
              </button>
              ${s.recallMode ? `<button id="btn-study-reveal-all" class="btn btn-xs" onclick="toggleAllStudyRevealed()">${s.allRevealed ? "全部重新遮住" : "全部翻开核对"}</button>` : ""}
              <button class="btn btn-xs" onclick="toggleAllStudyMastered()">${allMastered ? "重置掌握标记" : "全部标为已掌握"}</button>
              <button class="btn btn-xs btn-ghost" onclick="toggleAllStudyCollapsed()">${allCollapsed ? "全部展开" : "全部折叠"}</button>
            </div>
            <div class="chip-row" style="gap:8px;">
              ${guideSwitchHtml}
              <button class="btn btn-xs btn-soft" onclick="openAiChat()">${ICONS.chat} 问 AI 答疑</button>
              <button class="btn btn-xs btn-soft" onclick="openGuideImportModal()">导入/替换详细梳理 (.md)</button>
              <button class="btn btn-xs btn-ghost" onclick="exportCurrentGuideMd()">${ICONS.download} 导出 .md</button>
              ${(!s.standalone && s.quizId) ? `<button class="btn btn-xs btn-ghost" onclick="triggerAiKnowledgeGuide()" ${s.aiGenerating ? "disabled" : ""}>${ICONS.sparkles} ${s.aiGenerating ? "AI 生成中..." : "AI 深度梳理"}</button>` : ""}
            </div>
          </div>
        </div>

        ${draftNotice}
        ${introBoxHtml}

        <div class="study-layout">
          <aside class="study-toc">
            <div class="study-toc-head">
              <span>章节目录 (${secs.length})</span>
              <span style="font-size:0.8rem;color:var(--ok);">${masteredCnt}/${secs.length}</span>
            </div>
            ${tocHtml}
          </aside>
          <div>
            <div class="study-modules">${modulesHtml}</div>
            ${bottomCalloutsHtml}
          </div>
        </div>

        <div class="study-cta-bar">
          <div class="chip-row" style="gap:10px;">
            <span style="font-size:0.9rem;font-weight:700;color:${allMastered ? "var(--ok)" : "var(--ink-muted)"};">
              ${allMastered ? "全部章节已梳理完成，状态拉满！" : `已过 ${masteredCnt}/${secs.length} 个章节，随时可以开刷`}
            </span>
            ${ctaLeftExtra}
          </div>
          ${ctaRightHtml}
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
    stopAllAudio();
    const draftKey = `quiz_draft_${quiz.id}_${mode}`;
    let savedDraft = null;
    try { savedDraft = JSON.parse(localStorage.getItem(draftKey) || "null"); } catch (e) {}

    const r = {
      sessionId: "s" + Date.now().toString(36),
      draftKey, quiz, questions: qs, mode,
      curIdx: 0, viewMode: "single", instantCheck: Boolean(state.prefs && state.prefs.defaultInstantCheck),
      answers: (savedDraft && !customQids && savedDraft.answers) || {},
      photos: (savedDraft && !customQids && savedDraft.photos) || {},
      photoUrls: {}, flags: {},
      checked: (savedDraft && !customQids && savedDraft.checked) || {},
      showHint: {}, revealed: {},
      liveGrades: (savedDraft && !customQids && savedDraft.liveGrades) || {},
      liveGrading: {},
      corrections: (savedDraft && !customQids && savedDraft.corrections) || {},
      corrOpen: {}, corrDrafts: {}, corrGrading: {}, corrPhotoUrls: {},
      audioExamMode: false, audioPlays: {}, audioRate: 1.0, audioCountdownId: null,
      elapsedSec: 0, paused: false, timerId: null
    };
    Object.values(r.photos).flat().forEach((fn) => { r.photoUrls[fn] = `/uploads/${fn}`; });
    Object.values(r.corrections).forEach((c) => {
      if (c && Array.isArray(c.photos)) c.photos.forEach((fn) => { r.corrPhotoUrls[fn] = `/uploads/${fn}`; });
    });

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
    try {
      localStorage.setItem(r.draftKey, JSON.stringify({
        answers: r.answers,
        photos: r.photos,
        checked: r.checked || {},
        liveGrades: r.liveGrades || {},
        corrections: r.corrections || {}
      }));
    } catch (e) {}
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

  function normFill(s) {
    return String(s || "").trim().toLowerCase().replace(/[\s,，。.;；:：!！?？'"“”‘’()（）\-_]+/g, "");
  }

  function getFillAcceptable(q) {
    if (q.acceptable_answers && q.acceptable_answers.length) return q.acceptable_answers;
    return Array.isArray(q.answer) ? q.answer : (q.answer ? [q.answer] : []);
  }

  function evaluateLocalQuestion(r, q) {
    if (!r || !q || !r.checked || !r.checked[q.id]) return null;
    if (q.type === "single" || q.type === "multi" || q.type === "true_false") {
      const sel = r.answers[q.id] || [];
      const selSet = new Set(Array.isArray(sel) ? sel : [sel]);
      if (selSet.size === 0) return null;
      const ansArr = Array.isArray(q.answer) ? q.answer : (q.answer ? [q.answer] : []);
      const ansSet = new Set(ansArr);
      const isOk = selSet.size === ansSet.size && [...selSet].every((x) => ansSet.has(x));
      return isOk ? "ok" : "bad";
    }
    if (q.type === "fill") {
      const ua = String(r.answers[q.id] || "").trim();
      if (!ua) return null;
      const acc = getFillAcceptable(q);
      const isOk = acc.some((a) => normFill(ua) === normFill(a));
      return isOk ? "ok" : "bad";
    }
    const lg = r.liveGrades && r.liveGrades[q.id];
    if (!lg) return null;
    if (Number(lg.max_score) > 0 && Number(lg.earned) >= Number(lg.max_score)) return "ok";
    return Number(lg.earned) > 0 ? "partial" : "bad";
  }

  function buildFillFeedbackHtml(r, q) {
    const val = String((r && r.answers && r.answers[q.id]) || "").trim();
    const acc = getFillAcceptable(q);
    const ansText = acc.length ? acc.join(" / ") : (q.reference_answer || "暂无标准答案");
    if (r && r.checked && r.checked[q.id] && val) {
      const isOk = acc.some((a) => normFill(val) === normFill(a));
      if (isOk) {
        const extraCorr = (r.corrections && r.corrections[q.id]) ? renderRunnerCorrectionPanel(r, q) : "";
        return `<div class="explain-box ok"><strong>✓ 回答正确</strong> · 标准答案：${renderRichText(ansText)}${q.explanation ? `<div style="margin-top:6px;">${renderRichText(q.explanation)}</div>` : ""}</div>${extraCorr}`;
      }
      return `<div class="explain-box bad"><strong>✗ 回答有误</strong> · 你的填写：${esc(val)} ｜ 正确答案：${renderRichText(ansText)}${q.explanation ? `<div style="margin-top:6px;">${renderRichText(q.explanation)}</div>` : ""}</div>${renderRunnerCorrectionPanel(r, q)}`;
    }
    if (r && r.revealed && r.revealed[q.id]) {
      return `<div class="explain-box ok"><strong>参考答案：</strong>${renderRichText(ansText)}${q.explanation ? `<div style="margin-top:6px;"><strong>解析：</strong>${renderRichText(q.explanation)}</div>` : ""}</div>`;
    }
    return "";
  }

  function fmtNowStr() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  }

  function getRunnerCorrDraft(r, q) {
    if (!r || !q) return null;
    if (!r.corrDrafts) r.corrDrafts = {};
    if (!r.corrDrafts[q.id]) {
      const c = (r.corrections && r.corrections[q.id]) || {};
      const isFill = q.type === "fill";
      let ans = isFill ? "" : [];
      if (c.answer !== undefined && c.answer !== null) {
        ans = isFill
          ? (Array.isArray(c.answer) ? c.answer.join(" / ") : String(c.answer))
          : (Array.isArray(c.answer) ? c.answer.slice() : (c.answer ? [String(c.answer)] : []));
      }
      r.corrDrafts[q.id] = {
        answer: ans,
        text: String(c.text || ""),
        photos: Array.isArray(c.photos) ? c.photos.slice() : [],
        note: String(c.note || ""),
        reason_tags: Array.isArray(c.reason_tags) ? c.reason_tags.slice() : []
      };
    }
    return r.corrDrafts[q.id];
  }

  function renderRunnerKeepScroll() {
    const y = window.scrollY;
    renderRunner();
    window.scrollTo({ top: y, behavior: "instant" });
  }

  function isRunnerCorrOpen(r, q) {
    if (!r || !q) return false;
    if (r.corrOpen && typeof r.corrOpen[q.id] === "boolean") return r.corrOpen[q.id];
    const c = r.corrections && r.corrections[q.id];
    if (c && c.status === "corrected") return false;
    return r.viewMode === "single";
  }

  function syncRunnerCorrInputsFromDom(qid) {
    const r = state.runner;
    if (!r) return null;
    const q = r.questions.find((x) => x.id === qid);
    if (!q) return null;
    const draft = getRunnerCorrDraft(r, q);
    const fillEl = document.getElementById(`rcorr-fill-${qid}`);
    if (fillEl) draft.answer = fillEl.value;
    const txtEl = document.getElementById(`rcorr-text-${qid}`);
    if (txtEl) draft.text = txtEl.value;
    const noteEl = document.getElementById(`rcorr-note-${qid}`);
    if (noteEl) draft.note = noteEl.value;
    return draft;
  }

  function renderRunnerCorrectionPanel(r, q) {
    const qid = q.id;
    const c = (r.corrections && r.corrections[qid]) || null;
    const open = isRunnerCorrOpen(r, q);
    const isSubj = q.type === "subjective";

    if (!open && c) {
      const isDone = c.status === "corrected";
      const statusBadge = isDone
        ? `<span class="badge badge-ok">${ICONS.check} 已订正</span>`
        : `<span class="badge badge-warn">${ICONS.edit} 订正中</span>`;
      const rTags = (c.reason_tags || []).map((t) => `<span class="badge badge-gray">${esc(t)}</span>`).join(" ");
      let bodyHtml = "";
      if (!isSubj) {
        const ansStr = formatCorrAnswer(q, c.answer);
        if (ansStr) {
          bodyHtml += `<div class="corr-summary-body"><strong>订正答案：</strong>${esc(ansStr)} ${c.correct ? `<span class="badge badge-ok">订正正确</span>` : `<span class="badge badge-bad">仍需订正</span>`}${!c.correct && c.wrong_reason ? `<div style="margin-top:4px;font-size:0.88rem;color:var(--bad);">${esc(c.wrong_reason)}</div>` : ""}</div>`;
        } else if (c.graded_by === "self") {
          bodyHtml += `<div class="corr-summary-body"><strong>订正状态：</strong>自查已掌握</div>`;
        }
      } else {
        if (c.text) {
          bodyHtml += `<div class="corr-summary-body"><strong>订正作答：</strong>\n${esc(c.text)}</div>`;
        }
        const pHtml = (c.photos || []).map((fn) => {
          const url = (r.corrPhotoUrls && r.corrPhotoUrls[fn]) || `/uploads/${fn}`;
          return `<div class="photo-thumb"><img src="${esc(url)}" onclick="openLightbox('${esc(url)}')" /></div>`;
        }).join("");
        if (pHtml) {
          bodyHtml += `<div style="margin-top:8px;"><strong style="font-size:0.86rem;color:var(--ink-muted);">订正手写照片：</strong><div class="photo-strip">${pHtml}</div></div>`;
        }
        if (c.graded_by && c.graded_by !== "self") {
          const fbTone = c.correct ? "ok" : c.graded_by === "ai_error" ? "bad" : "warn";
          const strengths = (c.strengths || []).map((s) => `<li>${renderRichText(s)}</li>`).join("");
          const issues = (c.issues || []).map((s) => `<li>${renderRichText(s)}</li>`).join("");
          const rbRows = (c.rubric_breakdown || []).map((rb) => `<tr><td>${renderRichText(rb.point)}</td><td style="white-space:nowrap;font-weight:700;">${rb.earned} / ${rb.max}</td><td>${renderRichText(rb.comment || "")}</td></tr>`).join("");
          bodyHtml += `
            ${c.ocr_text ? `<div class="hint-box"><strong>订正手写识别：</strong>\n${esc(c.ocr_text)}</div>` : ""}
            <div class="explain-box ${fbTone}"><strong>订正批改（${esc(c.earned)} / ${esc(c.max_score)} 分 · ${esc(c.graded_by)}）：</strong><div style="margin-top:4px;">${renderRichText(c.detailed_feedback || "")}</div>${strengths ? `<div class="answer-rubric"><strong>已改对/亮点：</strong><ul>${strengths}</ul></div>` : ""}${issues ? `<div class="answer-rubric"><strong>仍待补齐：</strong><ul>${issues}</ul></div>` : ""}</div>
            ${rbRows ? `<div style="margin-top:8px;overflow-x:auto;"><table class="clean-table"><thead><tr><th>采分点</th><th>得分</th><th>评语</th></tr></thead><tbody>${rbRows}</tbody></table></div>` : ""}
          `;
        } else if (isDone && !c.text && !pHtml) {
          bodyHtml += `<div class="corr-summary-body"><strong>订正状态：</strong>自查已掌握</div>`;
        }
      }
      return `
        <div class="correction-panel runner-corr-panel" id="runner-corr-${esc(qid)}">
          <div class="correction-summary ${isDone ? "is-done" : "is-retrying"}">
            <div class="corr-summary-meta">
              <div class="chip-row">${statusBadge}${c.updated_at ? `<span style="font-size:0.8rem;color:var(--ink-subtle);">${esc(c.updated_at)}</span>` : ""}${rTags}</div>
              <div class="chip-row">
                <button type="button" class="btn btn-xs btn-soft" onclick="runnerToggleCorr('${esc(qid)}')">${ICONS.edit} 编辑订正</button>
                <button type="button" class="btn btn-xs btn-ghost" style="color:var(--bad);" onclick="runnerResetCorr('${esc(qid)}')">重置</button>
              </div>
            </div>
            ${bodyHtml}
            ${c.note ? `<div class="corr-note-display"><strong>订正笔记：</strong>\n${renderRichText(c.note)}</div>` : ""}
          </div>
        </div>
      `;
    }

    if (!open) {
      return `
        <div class="runner-corr-bar" id="runner-corr-${esc(qid)}">
          <span style="font-size:0.86rem;color:var(--ink-muted);">写错了？可原地订正并记录错因（交卷后自动带入批改报告）</span>
          <button type="button" class="btn btn-xs btn-primary" onclick="runnerToggleCorr('${esc(qid)}')">${ICONS.edit} 订正本题</button>
        </div>
      `;
    }

    const draft = getRunnerCorrDraft(r, q);
    const isGrading = Boolean(r.corrGrading && r.corrGrading[qid]);
    let inputHtml = "";
    let extraFeedbackHtml = "";
    let primaryBtns = "";

    if (!isSubj) {
      if (q.type === "fill") {
        const fillVal = Array.isArray(draft.answer) ? draft.answer.join(" / ") : String(draft.answer || "");
        inputHtml = `
          <div class="answer-sheet">
            <input id="rcorr-fill-${esc(qid)}" type="text" class="corr-fill-input" aria-label="输入订正答案"
              value="${esc(fillVal)}"
              placeholder="输入订正后的答案，按 Enter 或点「验证订正」..."
              oninput="onRunnerCorrFillInput('${esc(qid)}', this.value)"
              onkeydown="if(event.key==='Enter'){event.preventDefault();if(event.isComposing||event.keyCode===229)return;runnerSubmitObjCorr('${esc(qid)}');}" />
          </div>
        `;
      } else {
        const selSet = new Set(Array.isArray(draft.answer) ? draft.answer : (draft.answer ? [String(draft.answer)] : []));
        const optHtml = (q.options || []).map((o) => {
          const isSel = selSet.has(o.key);
          return `<div class="opt-item ${isSel ? "selected" : ""}" onclick="runnerSelectCorrOpt('${esc(qid)}', '${esc(o.key)}', '${esc(q.type || "single")}')"><span class="opt-key">${esc(o.key)}</span><div class="opt-text-rich">${renderRichText(o.text)}</div></div>`;
        }).join("");
        inputHtml = optHtml ? `<div class="opt-list corr-opt-list">${optHtml}</div>` : "";
      }
      if (c && c.graded_by === "auto") {
        extraFeedbackHtml = c.correct
          ? `<div class="explain-box ok"><strong>✓ 订正正确！</strong>${c.answer ? `（订正为：${esc(formatCorrAnswer(q, c.answer))}）` : ""}</div>`
          : `<div class="explain-box bad"><strong>✗ 仍需订正：</strong>${esc(c.wrong_reason || "答案与标准答案不符")}</div>`;
      }
      primaryBtns = `
        <button type="button" class="btn btn-sm btn-primary" onclick="runnerSubmitObjCorr('${esc(qid)}')">${ICONS.check} 验证订正</button>
        <button type="button" class="btn btn-sm btn-soft" onclick="runnerMarkCorrDone('${esc(qid)}')">标记已订正</button>
      `;
    } else {
      const photos = draft.photos || [];
      const thumbs = photos.map((fn) => {
        const url = (r.corrPhotoUrls && r.corrPhotoUrls[fn]) || `/uploads/${fn}`;
        return `
          <div class="photo-thumb">
            <img src="${esc(url)}" alt="订正手写照片" onclick="openLightbox('${esc(url)}')" />
            <div class="photo-thumb-actions">
              <button type="button" class="photo-mini-btn" title="顺时针旋转 90°" onclick="rotateRunnerCorrPhoto('${esc(qid)}', '${esc(fn)}')">↻ 旋转</button>
              <button type="button" class="photo-mini-btn del" onclick="removeRunnerCorrPhoto('${esc(qid)}', '${esc(fn)}')">删</button>
            </div>
          </div>
        `;
      }).join("");
      const canCopyOrig = Boolean(String(r.answers[qid] || "").trim() && !String(draft.text || "").trim());
      inputHtml = `
        <div ondragover="event.preventDefault()" ondrop="onDropRunnerCorrPhoto(event, '${esc(qid)}')">
          <div class="answer-sheet">
            <textarea id="rcorr-text-${esc(qid)}" class="subj-textarea runner-corr-textarea" aria-label="输入订正作答"
              placeholder="在这里重写订正后的答案；写纸上的话支持扫码拍照、电脑拍照、选图或 Ctrl+V 贴图..."
              oninput="onRunnerCorrTextInput('${esc(qid)}', this.value)"
              onpaste="onPasteRunnerCorrPhoto(event, '${esc(qid)}')">${esc(draft.text || "")}</textarea>
            <div class="sheet-dock">
              <div class="chip-row">
                <button type="button" class="btn btn-xs btn-soft" onclick="openRunnerCorrQrModal('${esc(qid)}')">${ICONS.phone} 手机扫码拍照</button>
                <button type="button" class="btn btn-xs" onclick="openRunnerCorrCamModal('${esc(qid)}')">${ICONS.camera} 电脑拍照</button>
                <input type="file" id="rcorr-file-${esc(qid)}" accept="image/*" multiple style="display:none;" onchange="onPickRunnerCorrPhoto(event, '${esc(qid)}')" />
                <button type="button" class="btn btn-xs" onclick="document.getElementById('rcorr-file-${esc(qid)}').click()">${ICONS.image} 选图 / 贴图</button>
              </div>
              <div class="chip-row">
                ${canCopyOrig ? `<button type="button" class="btn btn-xs btn-ghost" onclick="runnerCopyOrigText('${esc(qid)}')">带入原答案修改</button>` : ""}
                <span id="rcorr-char-${esc(qid)}" style="font-size:0.8rem;color:var(--ink-subtle);">${(draft.text || "").length} 字 · ${photos.length} 图</span>
              </div>
            </div>
          </div>
          ${thumbs ? `<div class="photo-strip">${thumbs}</div>` : ""}
        </div>
      `;
      if (c && c.graded_by && c.graded_by !== "self") {
        const fbTone = c.correct ? "ok" : c.graded_by === "ai_error" ? "bad" : "warn";
        const strengths = (c.strengths || []).map((s) => `<li>${renderRichText(s)}</li>`).join("");
        const issues = (c.issues || []).map((s) => `<li>${renderRichText(s)}</li>`).join("");
        extraFeedbackHtml = `
          ${c.ocr_text ? `<div class="hint-box"><strong>订正手写识别：</strong>\n${esc(c.ocr_text)}</div>` : ""}
          <div class="explain-box ${fbTone}"><strong>上次订正批改（${esc(c.earned)} / ${esc(c.max_score)} 分 · ${esc(c.graded_by)}）：</strong><div style="margin-top:4px;">${renderRichText(c.detailed_feedback || "")}</div>${strengths ? `<div class="answer-rubric"><strong>已改对/亮点：</strong><ul>${strengths}</ul></div>` : ""}${issues ? `<div class="answer-rubric"><strong>仍待补齐：</strong><ul>${issues}</ul></div>` : ""}</div>
        `;
      }
      primaryBtns = `
        <button type="button" class="btn btn-sm btn-primary" ${isGrading ? "disabled" : ""} onclick="runnerSubmitSubjCorrAi('${esc(qid)}')">${ICONS.sparkles} ${isGrading ? "AI 批改中..." : "AI 批改订正"}</button>
        <button type="button" class="btn btn-sm btn-soft" ${isGrading ? "disabled" : ""} onclick="runnerMarkCorrDone('${esc(qid)}')">${ICONS.check} 标记已订正（自查掌握）</button>
        <button type="button" class="btn btn-sm" ${isGrading ? "disabled" : ""} onclick="runnerSaveCorrDraft('${esc(qid)}')">保存草稿</button>
      `;
    }

    const reasonSet = new Set(draft.reason_tags || []);
    const reasonChips = CORRECTION_REASONS.map((tag) => `
      <button type="button" class="reason-chip ${reasonSet.has(tag) ? "active" : ""}" onclick="runnerToggleCorrReason('${esc(qid)}', '${esc(tag)}')">${esc(tag)}</button>
    `).join("");

    return `
      <div class="correction-panel runner-corr-panel" id="runner-corr-${esc(qid)}">
        <div class="correction-editor">
          <div class="corr-editor-head">
            <div class="chip-row">
              <strong>${ICONS.edit} 订正本题</strong>
              <span style="font-size:0.82rem;color:var(--ink-subtle);">保留首次作答与得分，交卷后自动带入批改报告</span>
            </div>
            <button type="button" class="btn btn-xs btn-ghost" onclick="runnerToggleCorr('${esc(qid)}')">收起</button>
          </div>
          ${inputHtml}
          ${extraFeedbackHtml}
          <div class="corr-meta-block">
            <div style="font-size:0.86rem;font-weight:700;color:var(--ink-muted);">错因归类（可多选）</div>
            <div class="reason-chip-row">${reasonChips}</div>
            <label for="rcorr-note-${esc(qid)}" style="display:block;font-size:0.86rem;font-weight:700;color:var(--ink-muted);margin-bottom:5px;">订正笔记 / 错因反思</label>
            <textarea id="rcorr-note-${esc(qid)}" class="corr-note-input" rows="2"
              placeholder="记一下这次为什么错、下次怎么避坑..."
              oninput="onRunnerCorrNoteInput('${esc(qid)}', this.value)">${esc(draft.note || "")}</textarea>
          </div>
          <div class="corr-actions">
            ${primaryBtns}
            ${c ? `<button type="button" class="btn btn-sm btn-ghost corr-reset-btn" style="color:var(--bad);" onclick="runnerResetCorr('${esc(qid)}')">重置</button>` : ""}
          </div>
        </div>
      </div>
    `;
  }

  function isAnswerShown(r, q) {
    return Boolean(r && q && ((r.revealed && r.revealed[q.id]) || (r.checked && r.checked[q.id])));
  }

  function stopAllAudio() {
    if (state.runner && state.runner.audioCountdownId) {
      clearInterval(state.runner.audioCountdownId);
      state.runner.audioCountdownId = null;
    }
    document.querySelectorAll("audio").forEach((a) => {
      try { if (!a.paused) a.pause(); } catch (e) {}
    });
  }

  function updateAudioUi(qid, elId, inReview) {
    const r = state.runner;
    const q = (!inReview && r) ? r.questions.find((x) => x.id === qid) : null;
    const maxPlays = (q && Number(q.audio_max_plays)) || 1;
    const played = (!inReview && r && r.audioPlays && r.audioPlays[qid]) || 0;
    const locked = Boolean(!inReview && r && r.audioExamMode && played >= maxPlays);
    const meta = document.getElementById(`audio-meta-${elId}`);
    if (meta) meta.textContent = inReview ? "解析复听" : (r && r.audioExamMode ? `机考限播 ${played}/${maxPlays}` : `已听 ${played} 次`);
    const playBtn = document.getElementById(`audio-playbtn-${elId}`);
    const replayBtn = document.getElementById(`audio-replaybtn-${elId}`);
    const el = document.getElementById(elId);
    if (playBtn) {
      playBtn.disabled = locked;
      playBtn.textContent = (el && !el.paused && !el.ended) ? "⏸ 暂停" : "▶ 播放录音";
    }
    if (replayBtn) replayBtn.disabled = locked;
  }

  function renderAudioBox(q, r, opts = {}) {
    if (!q || !q.audio) return "";
    const inReview = Boolean(opts.inReview);
    const isFirst = Boolean(opts.isFirst);
    const maxPlays = Number(q.audio_max_plays) || 1;
    const played = (!inReview && r && r.audioPlays && r.audioPlays[q.id]) || 0;
    const rate = (!inReview && r && r.audioRate) || 1.0;
    const locked = Boolean(!inReview && r && r.audioExamMode && played >= maxPlays);
    const elId = (inReview ? "review-audio-" : "runner-audio-") + q.id;
    const rates = [0.8, 1.0, 1.15];
    const rateBtns = rates.map((v) =>
      `<button type="button" class="btn btn-xs audio-rate-btn ${Math.abs(rate - v) < 0.01 ? "active" : ""}" data-rate="${v}" onclick="setAudioRate(${v})" aria-label="倍速 ${v} 倍">${v}×</button>`
    ).join("");
    const metaTxt = inReview ? "解析复听" : (r && r.audioExamMode ? `机考限播 ${played}/${maxPlays}` : `已听 ${played} 次`);
    return `
      <div class="audio-box" role="region" aria-label="题目听力音频">
        <div class="audio-toolbar">
          <span class="badge audio-src-badge">${esc(q.audio_label || "听力原声")}</span>
          <button type="button" class="btn btn-xs btn-primary" id="audio-playbtn-${esc(elId)}" onclick="toggleQuestionAudio('${esc(q.id)}', '${esc(elId)}', ${inReview ? "true" : "false"})" ${locked ? "disabled" : ""}>▶ 播放录音</button>
          <button type="button" class="btn btn-xs" id="audio-replaybtn-${esc(elId)}" onclick="replayQuestionAudio('${esc(q.id)}', '${esc(elId)}', ${inReview ? "true" : "false"})" ${locked ? "disabled" : ""}>↻ 重听</button>
          <span class="audio-rate-group" role="group" aria-label="播放倍速">${rateBtns}</span>
          <span class="audio-meta" id="audio-meta-${esc(elId)}">${esc(metaTxt)}</span>
        </div>
        <audio id="${esc(elId)}" class="audio-native" controls preload="metadata" ${!isFirst ? 'loading="lazy"' : ''} src="${esc(q.audio)}" aria-label="${esc(q.audio_label || q.id)}"
          onplay="onQuestionAudioPlay('${esc(q.id)}', '${esc(elId)}', ${inReview ? "true" : "false"})"
          onpause="onQuestionAudioPause('${esc(q.id)}', '${esc(elId)}', ${inReview ? "true" : "false"})"
          onended="onQuestionAudioEnded('${esc(q.id)}', '${esc(elId)}', ${inReview ? "true" : "false"})"></audio>
        ${inReview ? "" : `<div class="audio-countdown" id="audio-cd-${esc(elId)}" aria-live="polite"></div>`}
      </div>
    `;
  }

  window.toggleAudioExamMode = function (checked) {
    const r = state.runner;
    if (!r) return;
    r.audioExamMode = Boolean(checked);
    if (!r.audioExamMode && r.audioCountdownId) {
      clearInterval(r.audioCountdownId);
      r.audioCountdownId = null;
      document.querySelectorAll(".audio-countdown").forEach((el) => { el.textContent = ""; });
    }
    r.questions.forEach((q) => { if (q.audio) updateAudioUi(q.id, "runner-audio-" + q.id, false); });
  };

  window.setAudioRate = function (rate) {
    const val = Number(rate) || 1.0;
    if (state.runner) state.runner.audioRate = val;
    document.querySelectorAll("audio").forEach((a) => { a.playbackRate = val; });
    document.querySelectorAll(".audio-rate-btn").forEach((b) => {
      b.classList.toggle("active", Math.abs(Number(b.dataset.rate) - val) < 0.01);
    });
  };

  window.toggleQuestionAudio = function (qid, elId, inReview) {
    const el = document.getElementById(elId);
    if (!el) return;
    if (!el.paused && !el.ended) { el.pause(); return; }
    if (!inReview && state.runner && state.runner.audioExamMode) {
      const q = state.runner.questions.find((x) => x.id === qid);
      const maxPlays = (q && Number(q.audio_max_plays)) || 1;
      if ((state.runner.audioPlays[qid] || 0) >= maxPlays) {
        toast("模拟机考模式每题仅限播放 1 遍（取消勾选可无限重听）");
        return;
      }
    }
    el.playbackRate = (state.runner && state.runner.audioRate) || 1.0;
    el.play().catch((err) => toast("音频播放失败：" + err.message));
  };

  window.replayQuestionAudio = function (qid, elId, inReview) {
    const el = document.getElementById(elId);
    if (!el) return;
    if (!inReview && state.runner && state.runner.audioExamMode) {
      const q = state.runner.questions.find((x) => x.id === qid);
      const maxPlays = (q && Number(q.audio_max_plays)) || 1;
      if ((state.runner.audioPlays[qid] || 0) >= maxPlays) {
        toast("模拟机考模式每题仅限播放 1 遍（取消勾选可无限重听）");
        return;
      }
    }
    el.currentTime = 0;
    el.playbackRate = (state.runner && state.runner.audioRate) || 1.0;
    el.play().catch((err) => toast("音频播放失败：" + err.message));
  };

  window.onQuestionAudioPlay = function (qid, elId, inReview) {
    const el = document.getElementById(elId);
    if (!el) return;
    const r = state.runner;
    if (!inReview && r && r.audioExamMode) {
      const q = r.questions.find((x) => x.id === qid);
      const maxPlays = (q && Number(q.audio_max_plays)) || 1;
      if ((r.audioPlays[qid] || 0) >= maxPlays) {
        el.pause();
        el.currentTime = 0;
        toast("模拟机考模式每题仅限播放 1 遍（取消勾选可无限重听）");
        updateAudioUi(qid, elId, false);
        return;
      }
    }
    document.querySelectorAll("audio").forEach((other) => {
      if (other !== el && !other.paused) {
        try { other.pause(); } catch (e) {}
      }
    });
    if (r && r.audioRate) el.playbackRate = r.audioRate;
    updateAudioUi(qid, elId, inReview);
  };

  window.onQuestionAudioPause = function (qid, elId, inReview) {
    updateAudioUi(qid, elId, inReview);
  };

  window.onQuestionAudioEnded = function (qid, elId, inReview) {
    const r = state.runner;
    if (!inReview && r) {
      r.audioPlays[qid] = (r.audioPlays[qid] || 0) + 1;
      if (r.audioExamMode) {
        if (r.audioCountdownId) clearInterval(r.audioCountdownId);
        const cdEl = document.getElementById(`audio-cd-${elId}`);
        let left = 15;
        if (cdEl) cdEl.textContent = `停顿作答倒计时：${left}s`;
        r.audioCountdownId = setInterval(() => {
          left -= 1;
          const node = document.getElementById(`audio-cd-${elId}`);
          if (!node) {
            clearInterval(r.audioCountdownId);
            r.audioCountdownId = null;
            return;
          }
          if (left > 0) {
            node.textContent = `停顿作答倒计时：${left}s`;
          } else {
            node.textContent = "停顿结束，可切下一题";
            clearInterval(r.audioCountdownId);
            r.audioCountdownId = null;
          }
        }, 1000);
      }
    }
    updateAudioUi(qid, elId, inReview);
  };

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
    const allRevealed = r.questions.length > 0 && r.questions.every((q) => isAnswerShown(r, q));
    const hasAudio = r.questions.some((q) => Boolean(q.audio));

    const barHtml = `
      <div class="runner-bar">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <strong style="font-size:1.04rem;">${esc(r.quiz.title)}</strong>
          <span class="badge">${modeLabel}</span>
          <span id="runner-progress-text" style="color:var(--ink-muted);font-size:0.9rem;">进度 ${doneCount} / ${r.questions.length}</span>
        </div>
        <div class="chip-row">
          <button class="btn btn-xs btn-ghost" onclick="openStudyGuide('${esc(r.quiz.id)}', '${esc(r.mode)}')">${ICONS.book} 知识梳理</button>
          <span class="timer-pill">${ICONS.clock} <span id="runner-timer">${fmtSec(r.elapsedSec)}</span></span>
          <button class="btn btn-xs btn-ghost" onclick="togglePause()">${r.paused ? "继续" : "暂停"}</button>
          <button class="btn btn-xs" onclick="toggleViewMode()">${r.viewMode === "single" ? "整卷浏览" : "逐题模式"}</button>
          ${hasAudio ? `<label style="display:inline-flex;align-items:center;gap:4px;font-size:0.86rem;color:var(--ink-muted);cursor:pointer;" title="开启后每题录音限放 1 遍，播完自动启动 15 秒停顿作答倒计时"><input type="checkbox" ${r.audioExamMode ? "checked" : ""} onchange="toggleAudioExamMode(this.checked)" />模拟机考（限听1遍）</label>` : ""}
          <label style="display:inline-flex;align-items:center;gap:4px;font-size:0.86rem;color:var(--ink-muted);cursor:pointer;">
            <input type="checkbox" ${r.instantCheck ? "checked" : ""} onchange="toggleInstantCheck(this.checked)" />
            写完即判对错
          </label>
          <button class="btn btn-xs ${allRevealed ? "btn-mastered" : "btn-ghost"}" onclick="toggleRevealAllAnswers()" title="一键显示或隐藏本卷所有题目的参考答案">${ICONS.eye} ${allRevealed ? "隐藏全部答案" : "全部显答"}</button>
          <button class="btn btn-sm btn-primary" onclick="submitAttempt()">交卷并自动批改</button>
        </div>
        <div class="runner-progress-track"><div id="runner-progress-fill" class="runner-progress-fill" style="width:${pct}%"></div></div>
      </div>
    `;

    let okCount = 0;
    let badCount = 0;
    let corrCount = 0;
    const dotsHtml = r.questions.map((q, idx) => {
      const cls = ["q-dot"];
      if (q.type === "subjective") cls.push("subj-dot");
      if (isAnswered(r, q)) cls.push("answered");
      const st = evaluateLocalQuestion(r, q);
      if (st === "ok") { cls.push("dot-ok"); okCount += 1; }
      else if (st === "partial") { cls.push("dot-partial"); }
      else if (st === "bad") { cls.push("dot-bad"); badCount += 1; }
      if (r.corrections && r.corrections[q.id] && r.corrections[q.id].status === "corrected") {
        cls.push("dot-corrected");
        corrCount += 1;
      }
      if (r.viewMode === "single" && idx === r.curIdx) cls.push("current");
      if (r.flags[q.id]) cls.push("flagged");
      return `<button id="qdot-${esc(q.id)}" class="${cls.join(" ")}" title="第 ${idx + 1} 题 · ${typeLabel(q)}" onclick="jumpToQuestion(${idx})">${idx + 1}</button>`;
    }).join("");

    const flagCount = Object.values(r.flags).filter(Boolean).length;
    const sidebarHtml = `
      <div class="card runner-sidebar">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong>答题卡</strong>
          <span id="runner-card-count" class="badge badge-gray">${doneCount}/${r.questions.length}</span>
        </div>
        <div class="nav-grid">${dotsHtml}</div>
        <div id="runner-legend-row" class="legend-row">
          ${buildRunnerLegendHtml(doneCount, okCount, badCount, flagCount, corrCount)}
        </div>
        <div style="font-size:0.8rem;color:var(--ink-subtle);margin-top:10px;line-height:1.55;">
          快捷键：A-D / 1-4 选选项 · ← / → 切题${hasAudio ? " · R 重听录音" : ""} · 大题区支持 Ctrl+V 直接贴图
        </div>
      </div>
    `;

    const qsToRender = r.viewMode === "single"
      ? [{ q: r.questions[r.curIdx], idx: r.curIdx }]
      : r.questions.map((q, idx) => ({ q, idx }));

    const cardsHtml = qsToRender.map(({ q, idx }, renderIdx) => renderQuestionCard(r, q, idx, renderIdx === 0)).join("");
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

  function renderQuestionCard(r, q, idx, isFirst = false) {
    const tagsHtml = (q.tags || []).slice(0, 4).map((t) => `<span class="badge badge-gray">${esc(t)}</span>`).join(" ");
    const revealed = Boolean(r.revealed && r.revealed[q.id]);
    const answerShown = isAnswerShown(r, q);
    let bodyHtml = "";

    if (q.type === "single" || q.type === "multi" || q.type === "true_false") {
      const sel = r.answers[q.id] || [];
      const selSet = new Set(Array.isArray(sel) ? sel : [sel]);
      const checked = Boolean(r.checked && r.checked[q.id]);
      const showAns = Boolean(checked || revealed);
      const ansArr = Array.isArray(q.answer) ? q.answer : (q.answer ? [q.answer] : []);
      const ansSet = new Set(ansArr);

      bodyHtml = `<div class="opt-list">` + (q.options || []).map((opt) => {
        const cls = ["opt-item"];
        if (showAns) {
          if (ansSet.has(opt.key)) cls.push("correct");
          else if (selSet.has(opt.key)) cls.push("wrong");
        } else if (selSet.has(opt.key)) {
          cls.push("selected");
        }
        return `
          <div class="${cls.join(" ")}" onclick="selectOption('${esc(q.id)}', '${esc(opt.key)}', '${q.type}')">
            <span class="opt-key">${esc(opt.key)}</span>
            <div class="opt-text-rich">${renderRichText(opt.text)}</div>
          </div>
        `;
      }).join("") + `</div>`;

      if (q.type === "multi" && !showAns) {
        bodyHtml += `<div style="margin-top:12px;"><button class="btn btn-sm btn-primary" onclick="checkMultiInstant('${esc(q.id)}')">${ICONS.check} 核对本题</button></div>`;
      }
      if (showAns) {
        if (checked || (revealed && selSet.size > 0)) {
          const isOk = selSet.size === ansSet.size && [...selSet].every((x) => ansSet.has(x));
          const title = isOk ? "✓ 回答正确" : `✗ ${checked ? "回答有误 · " : ""}正确答案：${ansArr.join("") || "暂无"}`;
          bodyHtml += `<div class="explain-box ${isOk ? "ok" : "bad"}"><strong>${esc(title)}</strong><div style="margin-top:6px;">${renderRichText(q.explanation || "暂无解析")}</div></div>`;
          if ((checked && !isOk) || (r.corrections && r.corrections[q.id])) {
            bodyHtml += renderRunnerCorrectionPanel(r, q);
          }
        } else {
          bodyHtml += `<div class="explain-box ok"><strong>参考答案：${esc(ansArr.join("") || "暂无")}</strong><div style="margin-top:6px;">${renderRichText(q.explanation || "暂无解析")}</div></div>`;
        }
      }
    } else if (q.type === "fill") {
      const val = r.answers[q.id] || "";
      const fillStatus = evaluateLocalQuestion(r, q);
      const fillCls = fillStatus === "ok" ? "fill-ok" : fillStatus === "bad" ? "fill-bad" : "";
      bodyHtml = `
        <div id="fill-sheet-${esc(q.id)}" class="answer-sheet ${fillCls}">
          <input id="fill-input-${esc(q.id)}" type="text" class="subj-textarea" style="min-height:48px;height:auto;padding:10px 14px;" value="${esc(val)}"
            placeholder="输入答案后按 Enter 或点下方「核对本题」立即看对错..."
            oninput="onTextAnswer('${esc(q.id)}', this.value)"
            onchange="onFillChange('${esc(q.id)}', this.value)"
            onkeydown="if(event.key==='Enter'){event.preventDefault();checkFillInstant('${esc(q.id)}');}" />
          <div class="sheet-dock">
            <span style="font-size:0.83rem;color:var(--ink-subtle);">写完按 Enter 或离开输入框自动判对错</span>
            <div class="chip-row">
              ${q.hints ? `<button type="button" class="btn btn-xs btn-ghost" onclick="toggleHint('${esc(q.id)}')">${ICONS.bulb} ${r.showHint[q.id] ? "隐藏提示" : "审题提示"}</button>` : ""}
              <button type="button" class="btn btn-xs btn-primary" onclick="checkFillInstant('${esc(q.id)}')">${ICONS.check} 核对本题</button>
            </div>
          </div>
        </div>
        ${r.showHint[q.id] && q.hints ? `<div class="hint-box"><strong>审题思路：</strong><div style="margin-top:4px;">${renderRichText(q.hints)}</div></div>` : ""}
        <div id="fill-feedback-${esc(q.id)}">${buildFillFeedbackHtml(r, q)}</div>
      `;
    } else {
      const val = r.answers[q.id] || "";
      const photos = r.photos[q.id] || [];
      const refAns = q.reference_answer || (Array.isArray(q.answer) ? q.answer.join(" / ") : q.answer) || q.explanation || "暂无参考答案";
      const rubricItems = (q.rubric || []).map((rb) => `<li>${renderRichText(rb.point)}（${rb.score} 分）</li>`).join("");
      const extraExp = (q.explanation && q.explanation.trim() !== String(refAns).trim() && q.explanation.trim() !== String(q.hints || "").trim())
        ? `<div style="margin-top:10px;"><strong>解析思路：</strong>${renderRichText(q.explanation)}</div>`
        : "";
      const lg = r.liveGrades && r.liveGrades[q.id];
      const isGradingNow = Boolean(r.liveGrading && r.liveGrading[q.id]);
      const showLiveGrade = Boolean(lg && r.checked && r.checked[q.id]);
      let liveGradeHtml = "";
      if (showLiveGrade) {
        const isFull = Number(lg.max_score) > 0 && Number(lg.earned) >= Number(lg.max_score);
        const clsTone = isFull ? "ok" : Number(lg.earned) > 0 ? "warn" : "bad";
        const verdictLabel = isFull ? "✓ 回答正确" : Number(lg.earned) > 0 ? "◐ 部分得分" : "✗ 回答有误";
        const isCorrDone = Boolean(r.corrections && r.corrections[q.id] && r.corrections[q.id].status === "corrected");
        const corrHeaderAction = isCorrDone
          ? `<span class="badge badge-ok" style="margin-left:auto;">${ICONS.check} 已订正</span>`
          : (!isFull ? `<button type="button" class="btn btn-xs btn-soft" style="margin-left:auto;" onclick="focusRunnerCorrection('${esc(q.id)}')">${ICONS.edit} 订正本题</button>` : "");
        const rbList = (lg.rubric_breakdown || []).map((rb) => `<li>${renderRichText(rb.point)}：<strong>${rb.earned}/${rb.max} 分</strong>${rb.comment ? ` · ${renderRichText(rb.comment)}` : ""}</li>`).join("");
        const strengthsList = (lg.strengths || []).map((s) => `<li>${renderRichText(s)}</li>`).join("");
        const issuesList = (lg.issues || []).map((s) => `<li>${renderRichText(s)}</li>`).join("");
        liveGradeHtml = `
          <div class="explain-box ${clsTone}">
            <div class="live-grade-head">
              <strong>${verdictLabel} · ${lg.earned} / ${lg.max_score} 分</strong>
              <span class="badge badge-gray">${esc(lg.graded_by || "local")}</span>
              ${corrHeaderAction}
            </div>
            ${lg.detailed_feedback ? `<div style="margin-top:6px;">${renderRichText(lg.detailed_feedback)}</div>` : ""}
            ${lg.ocr_text ? `<div style="margin-top:8px;"><strong>手写识别：</strong>${esc(lg.ocr_text)}</div>` : ""}
            ${strengthsList ? `<div class="answer-rubric"><strong>亮点：</strong><ul>${strengthsList}</ul></div>` : ""}
            ${issuesList ? `<div class="answer-rubric"><strong>错处与漏点：</strong><ul>${issuesList}</ul></div>` : ""}
            ${rbList ? `<div class="answer-rubric"><strong>采分点得分：</strong><ul>${rbList}</ul></div>` : ""}
            <details ${revealed ? "open" : ""} style="margin-top:10px;white-space:normal;"><summary style="cursor:pointer;font-weight:700;">查看完整参考答案</summary>${renderSubjectiveRefAnswer(refAns)}</details>
          </div>
          ${(!isFull || (r.corrections && r.corrections[q.id])) ? renderRunnerCorrectionPanel(r, q) : ""}
        `;
      }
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
                <span id="char-count-${esc(q.id)}" style="font-size:0.83rem;color:var(--ink-subtle);">${val.length} 字 · ${photos.length} 图</span>
                ${q.hints ? `<button class="btn btn-xs btn-ghost" onclick="toggleHint('${esc(q.id)}')">${ICONS.bulb} ${r.showHint[q.id] ? "隐藏提示" : "审题提示"}</button>` : ""}
                <button type="button" class="btn btn-xs btn-primary" ${isGradingNow ? "disabled" : ""} onclick="checkSubjectiveInstant('${esc(q.id)}')">${ICONS.check} ${isGradingNow ? "批改中..." : (showLiveGrade ? "重新核对" : "核对本题")}</button>
              </div>
            </div>
          </div>
          ${thumbs ? `<div class="photo-strip">${thumbs}</div>` : ""}
          ${r.showHint[q.id] && q.hints ? `<div class="hint-box"><strong>审题思路：</strong><div style="margin-top:4px;">${renderRichText(q.hints)}</div></div>` : ""}
          ${liveGradeHtml}
          ${(revealed && !showLiveGrade) ? renderSubjectiveRefAnswer(refAns, { title: "参考答案", extraExp, rubricItems }) : ""}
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
          <div class="chip-row" style="gap:6px;">
            <button type="button" class="btn btn-xs btn-ghost" onclick="askAiAboutQuestion('${esc(q.id)}', 'runner')" title="带着本题上下文问 AI 助教">
              ${ICONS.chat} 问 AI
            </button>
            <button id="reveal-btn-${esc(q.id)}" class="btn btn-xs ${answerShown ? "btn-mastered" : "btn-soft"}" onclick="toggleRevealAnswer('${esc(q.id)}')" title="直接显示或隐藏本题参考答案与解析">
              ${ICONS.eye} ${answerShown ? "隐藏答案" : "显示答案"}
            </button>
            <button class="btn btn-xs btn-ghost" style="${r.flags[q.id] ? "color:var(--warn);" : ""}" onclick="toggleFlag('${esc(q.id)}')">
              ${ICONS.flag} ${r.flags[q.id] ? "已标记" : esc(q.id)}
            </button>
          </div>
        </div>
        ${renderAudioBox(q, r, { isFirst, inReview: false })}
        <div class="q-stem">${renderRichText(q.stem)}</div>
        ${bodyHtml}
      </div>
    `;
  }

  window.jumpToQuestion = function (idx) {
    const r = state.runner;
    if (!r || idx < 0 || idx >= r.questions.length) return;
    stopAllAudio();
    r.curIdx = idx;
    if (r.viewMode === "all") {
      const el = document.getElementById(`qcard-${idx}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      renderRunner();
    }
  };
  window.togglePause = function () { if (state.runner) { state.runner.paused = !state.runner.paused; renderRunner(); } };
  window.toggleViewMode = function () { if (state.runner) { stopAllAudio(); state.runner.viewMode = state.runner.viewMode === "single" ? "all" : "single"; renderRunner(); } };
  window.toggleInstantCheck = function (checked) { if (state.runner) { state.runner.instantCheck = checked; renderRunner(); } };
  window.toggleFlag = function (qid) { if (state.runner) { state.runner.flags[qid] = !state.runner.flags[qid]; renderRunner(); } };
  window.toggleHint = function (qid) { if (state.runner) { state.runner.showHint[qid] = !state.runner.showHint[qid]; renderRunner(); } };

  window.toggleRevealAnswer = function (qid) {
    const r = state.runner;
    if (!r) return;
    if (!r.revealed) r.revealed = {};
    const q = r.questions.find((x) => x.id === qid);
    if (isAnswerShown(r, q)) {
      r.revealed[qid] = false;
      r.checked[qid] = false;
    } else {
      r.revealed[qid] = true;
    }
    renderRunner();
  };

  window.toggleRevealAllAnswers = function () {
    const r = state.runner;
    if (!r) return;
    if (!r.revealed) r.revealed = {};
    const allShown = r.questions.length > 0 && r.questions.every((q) => isAnswerShown(r, q));
    r.questions.forEach((q) => {
      r.revealed[q.id] = !allShown;
      if (allShown) r.checked[q.id] = false;
    });
    renderRunner();
  };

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

  let lastPointerDownInteractive = false;
  document.addEventListener("pointerdown", (e) => {
    lastPointerDownInteractive = Boolean(e.target && e.target.closest && e.target.closest("button, a, label, .q-dot, .opt-item"));
  }, true);

  function buildRunnerLegendHtml(doneCount, okCount, badCount, flagCount, corrCount = 0) {
    return [
      `<span class="legend-dot"><i style="background:var(--primary-soft);border:1px solid var(--primary-border);"></i>已答 ${doneCount}</span>`,
      (okCount + badCount > 0) ? `<span class="legend-dot"><i style="background:var(--ok);"></i>对 ${okCount}</span><span class="legend-dot"><i style="background:var(--bad);"></i>错 ${badCount}</span>` : "",
      corrCount > 0 ? `<span class="legend-dot"><i style="background:var(--ok-soft);border:1px solid var(--ok);box-shadow:inset 0 -2px 0 var(--ok);"></i>已订正 ${corrCount}</span>` : "",
      `<span class="legend-dot"><i style="background:var(--surface-soft);border:1px dashed var(--border-strong);"></i>大题</span>`,
      `<span class="legend-dot"><i style="background:#f59e0b;"></i>标记 ${flagCount}</span>`
    ].join("");
  }

  function syncRunnerCounters(r) {
    if (!r) return;
    const total = r.questions.length;
    const doneCount = r.questions.filter((x) => isAnswered(r, x)).length;
    const pct = Math.round((doneCount / Math.max(1, total)) * 100);
    let okCount = 0;
    let badCount = 0;
    let corrCount = 0;
    r.questions.forEach((x) => {
      const s = evaluateLocalQuestion(r, x);
      if (s === "ok") okCount += 1;
      else if (s === "bad") badCount += 1;
      if (r.corrections && r.corrections[x.id] && r.corrections[x.id].status === "corrected") corrCount += 1;
    });
    const flagCount = Object.values(r.flags || {}).filter(Boolean).length;
    const progText = document.getElementById("runner-progress-text");
    if (progText) progText.textContent = `进度 ${doneCount} / ${total}`;
    const progFill = document.getElementById("runner-progress-fill");
    if (progFill) progFill.style.width = `${pct}%`;
    const cardCnt = document.getElementById("runner-card-count");
    if (cardCnt) cardCnt.textContent = `${doneCount}/${total}`;
    const legend = document.getElementById("runner-legend-row");
    if (legend) legend.innerHTML = buildRunnerLegendHtml(doneCount, okCount, badCount, flagCount, corrCount);
  }

  function syncFillDomInPlace(r, q, skipFeedbackShift = false) {
    if (!r || !q) return;
    const sheet = document.getElementById(`fill-sheet-${q.id}`);
    const fb = document.getElementById(`fill-feedback-${q.id}`);
    const dot = document.getElementById(`qdot-${q.id}`);
    const revBtn = document.getElementById(`reveal-btn-${q.id}`);
    const st = evaluateLocalQuestion(r, q);
    if (sheet) {
      sheet.classList.toggle("fill-ok", st === "ok");
      sheet.classList.toggle("fill-bad", st === "bad");
    }
    if (fb && !skipFeedbackShift) fb.innerHTML = buildFillFeedbackHtml(r, q);
    if (dot) {
      dot.classList.toggle("answered", isAnswered(r, q));
      dot.classList.toggle("dot-ok", st === "ok");
      dot.classList.toggle("dot-bad", st === "bad");
      dot.classList.toggle("dot-partial", st === "partial");
      dot.classList.toggle("dot-corrected", Boolean(r.corrections && r.corrections[q.id] && r.corrections[q.id].status === "corrected"));
    }
    if (revBtn) {
      const shown = isAnswerShown(r, q);
      revBtn.classList.toggle("btn-mastered", shown);
      revBtn.classList.toggle("btn-soft", !shown);
      revBtn.innerHTML = `${ICONS.eye} ${shown ? "隐藏答案" : "显示答案"}`;
    }
    syncRunnerCounters(r);
  }

  window.checkMultiInstant = function (qid) {
    const r = state.runner;
    if (!r) return;
    const sel = r.answers[qid] || [];
    if (!(Array.isArray(sel) ? sel.length : String(sel).trim())) {
      toast("请先选择选项再核对");
      return;
    }
    r.checked[qid] = true;
    renderRunner();
  };

  window.checkFillInstant = function (qid) {
    const r = state.runner;
    if (!r) return;
    const val = String(r.answers[qid] || "").trim();
    if (!val) {
      toast("请先填写答案再核对");
      const inp = document.getElementById(`fill-input-${qid}`);
      if (inp) inp.focus();
      return;
    }
    r.checked[qid] = true;
    renderRunner();
  };

  window.onFillChange = function (qid, val) {
    const r = state.runner;
    if (!r) return;
    r.answers[qid] = val;
    saveDraft();
    const q = r.questions.find((x) => x.id === qid);
    if (q && r.instantCheck && String(val || "").trim()) {
      r.checked[qid] = true;
      const deferShift = lastPointerDownInteractive;
      syncFillDomInPlace(r, q, deferShift);
      if (deferShift) {
        const savedIdx = r.curIdx;
        setTimeout(() => {
          if (state.runner === r && r.curIdx === savedIdx && r.checked && r.checked[qid]) {
            const fb = document.getElementById(`fill-feedback-${qid}`);
            if (fb) fb.innerHTML = buildFillFeedbackHtml(r, q);
          }
        }, 300);
      }
    } else {
      syncRunnerCounters(r);
    }
  };

  window.checkSubjectiveInstant = async function (qid) {
    const r = state.runner;
    if (!r) return;
    const q = r.questions.find((x) => x.id === qid);
    if (!q) return;
    if (!isAnswered(r, q)) {
      toast("请先敲字或拍照作答后再核对");
      return;
    }
    if (!r.liveGrading) r.liveGrading = {};
    if (!r.liveGrades) r.liveGrades = {};
    r.liveGrading[qid] = true;
    renderRunner();
    try {
      const res = await api("/api/grade-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quiz_id: r.quiz.id,
          qid,
          answer: String(r.answers[qid] || ""),
          photos: r.photos[qid] || []
        })
      });
      r.liveGrades[qid] = res.item;
      r.checked[qid] = true;
      saveDraft();
    } catch (err) {
      toast("核对失败：" + err.message);
    } finally {
      r.liveGrading[qid] = false;
      renderRunner();
    }
  };

  window.runnerToggleCorr = function (qid) {
    const r = state.runner;
    if (!r) return;
    const q = r.questions.find((x) => x.id === qid);
    if (!q) return;
    if (!r.corrOpen) r.corrOpen = {};
    const next = !isRunnerCorrOpen(r, q);
    r.corrOpen[qid] = next;
    if (next) getRunnerCorrDraft(r, q);
    renderRunnerKeepScroll();
  };

  window.focusRunnerCorrection = function (qid) {
    const r = state.runner;
    if (!r) return;
    const q = r.questions.find((x) => x.id === qid);
    if (!q) return;
    if (!r.corrOpen) r.corrOpen = {};
    r.corrOpen[qid] = true;
    getRunnerCorrDraft(r, q);
    renderRunnerKeepScroll();
    requestAnimationFrame(() => {
      const box = document.getElementById(`runner-corr-${qid}`);
      if (box) box.scrollIntoView({ behavior: "smooth", block: "nearest" });
      const inp = document.getElementById(`rcorr-text-${qid}`) || document.getElementById(`rcorr-fill-${qid}`);
      if (inp) inp.focus({ preventScroll: true });
    });
  };

  window.runnerCopyOrigText = function (qid) {
    const r = state.runner;
    if (!r) return;
    const q = r.questions.find((x) => x.id === qid);
    if (!q) return;
    const draft = getRunnerCorrDraft(r, q);
    draft.text = String(r.answers[qid] || "");
    renderRunnerKeepScroll();
  };

  window.runnerSelectCorrOpt = function (qid, key, qtype) {
    const r = state.runner;
    if (!r) return;
    const q = r.questions.find((x) => x.id === qid);
    if (!q) return;
    const draft = getRunnerCorrDraft(r, q);
    if (qtype === "multi") {
      const set = new Set(Array.isArray(draft.answer) ? draft.answer : []);
      if (set.has(key)) set.delete(key);
      else set.add(key);
      draft.answer = Array.from(set).sort();
    } else {
      draft.answer = [key];
    }
    renderRunnerKeepScroll();
  };

  window.onRunnerCorrFillInput = function (qid, val) {
    const r = state.runner;
    if (!r) return;
    const q = r.questions.find((x) => x.id === qid);
    if (q) getRunnerCorrDraft(r, q).answer = val;
  };

  window.onRunnerCorrTextInput = function (qid, val) {
    const r = state.runner;
    if (!r) return;
    const q = r.questions.find((x) => x.id === qid);
    if (!q) return;
    const draft = getRunnerCorrDraft(r, q);
    draft.text = val;
    const el = document.getElementById(`rcorr-char-${qid}`);
    if (el) el.textContent = `${val.length} 字 · ${(draft.photos || []).length} 图`;
  };

  window.onRunnerCorrNoteInput = function (qid, val) {
    const r = state.runner;
    if (!r) return;
    const q = r.questions.find((x) => x.id === qid);
    if (q) getRunnerCorrDraft(r, q).note = val;
  };

  window.runnerToggleCorrReason = function (qid, tag) {
    const r = state.runner;
    if (!r) return;
    const draft = syncRunnerCorrInputsFromDom(qid);
    if (!draft) return;
    const idx = draft.reason_tags.indexOf(tag);
    if (idx >= 0) draft.reason_tags.splice(idx, 1);
    else draft.reason_tags.push(tag);
    renderRunnerKeepScroll();
  };

  window.runnerSubmitObjCorr = function (qid) {
    const r = state.runner;
    if (!r) return;
    const q = r.questions.find((x) => x.id === qid);
    if (!q) return;
    const draft = syncRunnerCorrInputsFromDom(qid);
    if (!draft) return;
    const prev = (r.corrections && r.corrections[qid]) || {};
    const maxScore = Number(q.score || 1);
    let ok = false;
    let storedAns = draft.answer;
    let wrongReason = "";

    if (q.type === "fill") {
      const ua = String(draft.answer || "").trim();
      if (!ua) { toast("请先填写订正答案"); return; }
      const acc = getFillAcceptable(q);
      ok = acc.some((a) => normFill(ua) === normFill(a));
      storedAns = ua;
      if (!ok) wrongReason = `填写为「${ua}」，与标准答案不符`;
    } else {
      const sel = Array.isArray(draft.answer) ? draft.answer : (draft.answer ? [String(draft.answer)] : []);
      const uaList = Array.from(new Set(sel.map((x) => String(x).trim().toUpperCase()).filter(Boolean))).sort();
      if (!uaList.length) { toast("请先选择订正选项"); return; }
      const correctArr = Array.from(new Set((Array.isArray(q.answer) ? q.answer : (q.answer ? [q.answer] : [])).map((x) => String(x).trim().toUpperCase()).filter(Boolean))).sort();
      ok = uaList.length === correctArr.length && uaList.every((v, i) => v === correctArr[i]);
      storedAns = uaList;
      if (!ok) {
        if (q.type === "multi") {
          const missing = correctArr.filter((x) => !uaList.includes(x));
          const extra = uaList.filter((x) => !correctArr.includes(x));
          const parts = [];
          if (missing.length) parts.push(`漏选 ${missing.join("")}`);
          if (extra.length) parts.push(`误选 ${extra.join("")}`);
          wrongReason = parts.join("、") || "选项不匹配";
        } else {
          wrongReason = `误选 ${uaList.join("")}（应为 ${correctArr.join("")}）`;
        }
      }
    }

    if (!r.corrections) r.corrections = {};
    r.corrections[qid] = {
      status: ok ? "corrected" : "retrying",
      answer: storedAns,
      correct: ok,
      earned: ok ? maxScore : 0,
      max_score: maxScore,
      wrong_reason: wrongReason,
      graded_by: "auto",
      note: String(draft.note || "").trim(),
      reason_tags: draft.reason_tags.slice(),
      attempts_count: Number(prev.attempts_count || 0) + 1,
      updated_at: fmtNowStr()
    };
    if (!r.corrOpen) r.corrOpen = {};
    if (ok) r.corrOpen[qid] = false;
    saveDraft();
    renderRunnerKeepScroll();
    toast(ok ? "订正正确！交卷后将自动带入批改报告" : "还有点偏差，再检查一下哦");
  };

  window.runnerSubmitSubjCorrAi = async function (qid) {
    const r = state.runner;
    if (!r) return;
    const q = r.questions.find((x) => x.id === qid);
    if (!q) return;
    const draft = syncRunnerCorrInputsFromDom(qid);
    if (!draft) return;
    if (!String(draft.text || "").trim() && !(draft.photos || []).length) {
      toast("请先敲字或上传订正照片后再提交 AI 批改");
      return;
    }
    if (!r.corrGrading) r.corrGrading = {};
    r.corrGrading[qid] = true;
    renderRunnerKeepScroll();
    try {
      const res = await api("/api/grade-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quiz_id: r.quiz.id,
          qid,
          answer: String(draft.text || ""),
          photos: draft.photos || [],
          is_correction: true,
          prev_item: (r.liveGrades && r.liveGrades[qid]) || {}
        })
      });
      const it = res.item || {};
      const prev = (r.corrections && r.corrections[qid]) || {};
      const isOk = Boolean(it.correct);
      if (!r.corrections) r.corrections = {};
      r.corrections[qid] = {
        status: isOk ? "corrected" : "retrying",
        text: String(draft.text || ""),
        photos: (draft.photos || []).slice(),
        earned: it.earned,
        max_score: it.max_score,
        correct: isOk,
        graded_by: it.graded_by || "",
        ai_error: it.ai_error || "",
        ocr_text: it.ocr_text || "",
        detailed_feedback: it.detailed_feedback || "",
        rubric_breakdown: it.rubric_breakdown || [],
        strengths: it.strengths || [],
        issues: it.issues || [],
        note: String(draft.note || "").trim(),
        reason_tags: draft.reason_tags.slice(),
        attempts_count: Number(prev.attempts_count || 0) + 1,
        updated_at: fmtNowStr()
      };
      if (!r.corrOpen) r.corrOpen = {};
      if (isOk) r.corrOpen[qid] = false;
      saveDraft();
      toast(isOk ? "AI 判定订正达标！交卷后自动带入批改报告" : "AI 已返回订正评语，可对照继续完善");
    } catch (err) {
      toast("AI 批改订正失败：" + err.message);
    } finally {
      if (r.corrGrading) r.corrGrading[qid] = false;
      renderRunnerKeepScroll();
    }
  };

  window.runnerMarkCorrDone = function (qid) {
    const r = state.runner;
    if (!r) return;
    const q = r.questions.find((x) => x.id === qid);
    if (!q) return;
    const draft = syncRunnerCorrInputsFromDom(qid);
    if (!draft) return;
    const prev = Object.assign({}, (r.corrections && r.corrections[qid]) || {});
    prev.status = "corrected";
    prev.correct = true;
    prev.graded_by = prev.graded_by || "self";
    prev.note = String(draft.note || "").trim();
    prev.reason_tags = draft.reason_tags.slice();
    prev.updated_at = fmtNowStr();
    if (q.type === "subjective") {
      prev.text = String(draft.text || "");
      prev.photos = (draft.photos || []).slice();
    } else {
      prev.answer = Array.isArray(draft.answer) ? draft.answer.slice() : draft.answer;
    }
    if (!r.corrections) r.corrections = {};
    r.corrections[qid] = prev;
    if (!r.corrOpen) r.corrOpen = {};
    r.corrOpen[qid] = false;
    saveDraft();
    renderRunnerKeepScroll();
    toast("已标记本题订正完成");
  };

  window.runnerSaveCorrDraft = function (qid, silent = false) {
    const r = state.runner;
    if (!r) return;
    const q = r.questions.find((x) => x.id === qid);
    if (!q) return;
    const draft = syncRunnerCorrInputsFromDom(qid);
    if (!draft) return;
    const prev = Object.assign({}, (r.corrections && r.corrections[qid]) || {});
    prev.status = prev.status === "corrected" ? "corrected" : "retrying";
    prev.note = String(draft.note || "").trim();
    prev.reason_tags = draft.reason_tags.slice();
    prev.updated_at = fmtNowStr();
    if (q.type === "subjective") {
      prev.text = String(draft.text || "");
      prev.photos = (draft.photos || []).slice();
    } else {
      prev.answer = Array.isArray(draft.answer) ? draft.answer.slice() : draft.answer;
    }
    if (!r.corrections) r.corrections = {};
    r.corrections[qid] = prev;
    saveDraft();
    if (!silent) {
      renderRunnerKeepScroll();
      toast("订正草稿与笔记已保存");
    }
  };

  window.runnerResetCorr = function (qid) {
    const r = state.runner;
    if (!r) return;
    if (!confirm("确定清空本题的订正记录吗？（首次作答与得分不受影响）")) return;
    if (r.corrections) delete r.corrections[qid];
    if (r.corrDrafts) delete r.corrDrafts[qid];
    if (r.corrOpen) r.corrOpen[qid] = r.viewMode === "single";
    saveDraft();
    renderRunnerKeepScroll();
    toast("已重置本题订正记录");
  };

  async function uploadRunnerCorrPhoto(qid, dataUrl, filename = "photo.jpg") {
    const r = state.runner;
    if (!r) return;
    const draft = syncRunnerCorrInputsFromDom(qid);
    if (!draft) return;
    const sid = `${r.sessionId}_corr`;
    try {
      const res = await api("/api/upload-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: state.netInfo.upload_token, session_id: sid, qid, data_url: dataUrl, filename
        })
      });
      if (!draft.photos.includes(res.filename)) draft.photos.push(res.filename);
      if (!r.corrPhotoUrls) r.corrPhotoUrls = {};
      r.corrPhotoUrls[res.filename] = res.url;
      runnerSaveCorrDraft(qid, true);
      renderRunnerKeepScroll();
      toast("订正照片已附加到本题");
    } catch (err) {
      toast("上传订正照片失败：" + err.message);
    }
  }

  window.onPickRunnerCorrPhoto = async function (evt, qid) {
    for (const f of Array.from(evt.target.files || [])) {
      if (f.type.startsWith("image/")) await uploadRunnerCorrPhoto(qid, await readFileAsDataUrl(f), f.name);
    }
    evt.target.value = "";
  };

  window.onDropRunnerCorrPhoto = async function (evt, qid) {
    evt.preventDefault();
    for (const f of Array.from((evt.dataTransfer && evt.dataTransfer.files) || [])) {
      if (f.type.startsWith("image/")) await uploadRunnerCorrPhoto(qid, await readFileAsDataUrl(f), f.name);
    }
  };

  window.onPasteRunnerCorrPhoto = async function (evt, qid) {
    for (const it of Array.from((evt.clipboardData && evt.clipboardData.items) || [])) {
      if (it.type && it.type.startsWith("image/")) {
        const file = it.getAsFile();
        if (file) {
          evt.preventDefault();
          await uploadRunnerCorrPhoto(qid, await readFileAsDataUrl(file), "paste.png");
        }
      }
    }
  };

  window.rotateRunnerCorrPhoto = async function (qid, filename) {
    try {
      const res = await api("/api/rotate-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename })
      });
      if (state.runner) {
        if (!state.runner.corrPhotoUrls) state.runner.corrPhotoUrls = {};
        state.runner.corrPhotoUrls[filename] = res.url;
        renderRunnerKeepScroll();
      }
      toast("已顺时针旋转 90°");
    } catch (err) {
      toast("旋转失败：" + err.message);
    }
  };

  window.removeRunnerCorrPhoto = async function (qid, filename) {
    const r = state.runner;
    if (!r) return;
    const q = r.questions.find((x) => x.id === qid);
    if (!q) return;
    try {
      await api(`/api/photo/${encodeURIComponent(filename)}?t=${encodeURIComponent(state.netInfo.upload_token)}`, { method: "DELETE" });
      const draft = getRunnerCorrDraft(r, q);
      draft.photos = (draft.photos || []).filter((f) => f !== filename);
      runnerSaveCorrDraft(qid, true);
      renderRunnerKeepScroll();
    } catch (err) {
      toast("删除照片失败：" + err.message);
    }
  };

  window.openRunnerCorrQrModal = async function (qid) {
    const r = state.runner;
    if (!r) return;
    const q = r.questions.find((x) => x.id === qid) || { id: qid, stem: "" };
    await openQrModal(qid, {
      mode: "runner_corr",
      sessionId: `${r.sessionId}_corr`,
      qid,
      title: `${r.quiz.subject} · ${qid} 订正`,
      stem: q.stem || ""
    });
  };

  window.openRunnerCorrCamModal = async function (qid) {
    await openCamModal(qid, { mode: "runner_corr", qid });
  };

  window.onTextAnswer = function (qid, val) {
    const r = state.runner;
    if (!r) return;
    r.answers[qid] = val;
    saveDraft();
    const el = document.getElementById(`char-count-${qid}`);
    if (el) el.textContent = `${val.length} 字 · ${(r.photos[qid] || []).length} 图`;
    const q = r.questions.find((x) => x.id === qid);
    if (q) {
      if (q.type === "fill" && r.checked && r.checked[qid]) {
        r.checked[qid] = false;
        syncFillDomInPlace(r, q);
      } else {
        const dot = document.getElementById(`qdot-${qid}`);
        if (dot) dot.classList.toggle("answered", isAnswered(r, q));
        syncRunnerCounters(r);
      }
    }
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

  window.openQrModal = async function (qid, ctxOverride = null) {
    let ctx = ctxOverride;
    if (!ctx) {
      const r = state.runner;
      if (!r) return;
      const q = r.questions.find((x) => x.id === qid) || { id: qid, stem: "" };
      ctx = {
        mode: "runner",
        sessionId: r.sessionId,
        qid,
        title: `${r.quiz.subject} · ${q.id} (${typeLabel(q)})`,
        stem: q.stem || ""
      };
    }
    state.qrContext = ctx;
    document.getElementById("qr-modal-title").textContent = `手机扫码拍照 · ${ctx.qid}${ctx.mode === "correction" ? "（订正）" : ""}`;
    await api("/api/mobile-register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: ctx.sessionId, qid: ctx.qid, title: ctx.title, stem: ctx.stem })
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
    const ctx = state.qrContext;
    if (!ctx) return;
    const ip = document.getElementById("qr-ip-select").value || state.netInfo.primary_ip;
    const url = `http://${ip}:${state.netInfo.port}/m?t=${encodeURIComponent(state.netInfo.upload_token)}&sid=${encodeURIComponent(ctx.sessionId)}&qid=${encodeURIComponent(ctx.qid)}`;
    document.getElementById("qr-url-text").textContent = url;
    document.getElementById("qr-svg-box").innerHTML = await api(`/api/qr?text=${encodeURIComponent(url)}`);
  }

  async function pollSessionPhotos() {
    const ctx = state.qrContext;
    if (!ctx) return;
    try {
      const res = await api(`/api/session-photos?session=${encodeURIComponent(ctx.sessionId)}&qid=${encodeURIComponent(ctx.qid)}`);
      if (ctx.mode === "runner_corr") {
        const r = state.runner;
        if (!r) return;
        const q = r.questions.find((x) => x.id === ctx.qid);
        if (!q) return;
        const draft = getRunnerCorrDraft(r, q);
        if (!draft) return;
        if (!r.corrPhotoUrls) r.corrPhotoUrls = {};
        let changed = false;
        (res.photos || []).forEach((p) => {
          if (!draft.photos.includes(p.filename)) {
            draft.photos.push(p.filename);
            r.corrPhotoUrls[p.filename] = p.url;
            changed = true;
          }
        });
        if (changed) {
          runnerSaveCorrDraft(ctx.qid, true);
          renderRunnerKeepScroll();
          toast("收到手机刚拍的订正照片！");
        }
        document.getElementById("qr-live-photos").innerHTML = draft.photos.map((fn) => {
          const u = r.corrPhotoUrls[fn] || `/uploads/${fn}`;
          return `<div class="photo-thumb" style="width:88px;height:88px;"><img src="${esc(u)}" onclick="openLightbox('${esc(u)}')" /></div>`;
        }).join("");
        return;
      }
      if (ctx.mode === "correction") {
        if (!state.result) return;
        const draft = getCorrectionDraft(ctx.qid);
        if (!draft) return;
        let changed = false;
        (res.photos || []).forEach((p) => {
          if (!draft.photos.includes(p.filename)) {
            draft.photos.push(p.filename);
            state.result.corrPhotoUrls[p.filename] = p.url;
            changed = true;
          }
        });
        if (changed) {
          saveCorrectionDraft(ctx.qid, true);
          renderResultKeepScroll();
          toast("收到手机刚拍的订正照片！");
        }
        document.getElementById("qr-live-photos").innerHTML = draft.photos.map((fn) => {
          const u = state.result.corrPhotoUrls[fn] || `/uploads/${fn}`;
          return `<div class="photo-thumb" style="width:88px;height:88px;"><img src="${esc(u)}" onclick="openLightbox('${esc(u)}')" /></div>`;
        }).join("");
        return;
      }
      const r = state.runner;
      if (!r) return;
      const cur = r.photos[ctx.qid] || [];
      let changed = false;
      (res.photos || []).forEach((p) => {
        if (!cur.includes(p.filename)) { cur.push(p.filename); r.photoUrls[p.filename] = p.url; changed = true; }
      });
      if (changed) {
        r.photos[ctx.qid] = cur;
        saveDraft();
        renderRunner();
        toast("收到手机刚拍的照片！");
      }
      document.getElementById("qr-live-photos").innerHTML = (r.photos[ctx.qid] || []).map((fn) => {
        const u = r.photoUrls[fn] || `/uploads/${fn}`;
        return `<div class="photo-thumb" style="width:88px;height:88px;"><img src="${esc(u)}" onclick="openLightbox('${esc(u)}')" /></div>`;
      }).join("");
    } catch (e) {}
  }

  window.closeQrModal = function () {
    clearInterval(state.qrPollId);
    state.qrPollId = null;
    state.qrContext = null;
    closeModal("modal-qr");
  };

  window.openCamModal = async function (qid, ctxOverride = null) {
    state.camContext = ctxOverride || { mode: "runner", qid };
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1600 } } });
      state.camStream = stream;
      document.getElementById("cam-video").srcObject = stream;
      openModal("modal-cam");
    } catch (err) {
      state.camContext = null;
      toast("无法打开电脑摄像头：" + err.message);
    }
  };

  window.closeCamModal = function () {
    if (state.camStream) { state.camStream.getTracks().forEach((t) => t.stop()); state.camStream = null; }
    state.camContext = null;
    closeModal("modal-cam");
  };

  async function captureWebcam() {
    const vid = document.getElementById("cam-video");
    const canvas = document.getElementById("cam-canvas");
    const ctx = state.camContext;
    if (!vid.videoWidth || !ctx) return;
    canvas.width = vid.videoWidth;
    canvas.height = vid.videoHeight;
    canvas.getContext("2d").drawImage(vid, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    closeCamModal();
    if (ctx.mode === "runner_corr") {
      await uploadRunnerCorrPhoto(ctx.qid, dataUrl, "webcam.jpg");
    } else if (ctx.mode === "correction") {
      await uploadCorrectionPhoto(ctx.qid, dataUrl, "webcam.jpg");
    } else {
      await uploadDataUrlForQid(ctx.qid, dataUrl, "webcam.jpg");
    }
  }

  // ---------------- Submit & Async Grading ----------------
  window.submitAttempt = async function () {
    const r = state.runner;
    if (!r) return;
    stopAllAudio();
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
          mode: r.mode,
          live_grades: r.liveGrades || {},
          corrections: r.corrections || {}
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
  function getCorrectionSummary(attempt) {
    if (attempt && attempt.correction_summary && typeof attempt.correction_summary.need_count === "number") {
      return attempt.correction_summary;
    }
    const items = (attempt && attempt.graded_items) || [];
    let need = 0;
    let done = 0;
    let retrying = 0;
    items.forEach((it) => {
      if (Number(it.earned) < Number(it.max_score)) {
        need += 1;
        const st = (it.correction && it.correction.status) || "";
        if (st === "corrected") done += 1;
        else if (st === "retrying") retrying += 1;
      }
    });
    const pending = Math.max(0, need - done);
    return {
      need_count: need,
      done_count: done,
      retrying_count: retrying,
      pending_count: pending,
      pct: need > 0 ? Math.round((done / need) * 1000) / 10 : 100,
      all_done: need > 0 && done === need
    };
  }

  function seedCorrectionDraftFromItem(q, it) {
    const c = (it && it.correction) || {};
    const isFill = q && q.type === "fill";
    let ans = isFill ? "" : [];
    if (c.answer !== undefined && c.answer !== null) {
      ans = isFill
        ? (Array.isArray(c.answer) ? c.answer.join(" / ") : String(c.answer))
        : (Array.isArray(c.answer) ? c.answer.slice() : (c.answer ? [String(c.answer)] : []));
    }
    return {
      answer: ans,
      text: String(c.text || ""),
      photos: Array.isArray(c.photos) ? c.photos.slice() : [],
      note: String(c.note || ""),
      reason_tags: Array.isArray(c.reason_tags) ? c.reason_tags.slice() : []
    };
  }

  function getCorrectionDraft(qid) {
    if (!state.result) return null;
    if (!state.result.corrDrafts[qid]) {
      const items = (state.result.attempt && state.result.attempt.graded_items) || [];
      const it = items.find((x) => x.qid === qid) || {};
      const qs = (state.result.quiz && state.result.quiz.questions) || [];
      const q = qs.find((x) => x.id === qid) || {};
      state.result.corrDrafts[qid] = seedCorrectionDraftFromItem(q, it);
    }
    return state.result.corrDrafts[qid];
  }

  function renderResultKeepScroll() {
    const y = window.scrollY;
    renderResult();
    window.scrollTo({ top: y, behavior: "instant" });
  }

  function formatCorrAnswer(q, ans) {
    if (Array.isArray(ans)) {
      return (q && q.type === "fill") ? ans.join(" / ") : ans.join("");
    }
    return String(ans || "");
  }

  window.openAttemptResult = async function (attemptId) {
    const data = await api(`/api/attempts/${encodeURIComponent(attemptId)}`);
    state.result = {
      attempt: data.attempt,
      quiz: data.quiz,
      filter: "all",
      blindCorrect: false,
      blindRevealed: {},
      corrOpen: {},
      corrDrafts: {},
      corrPhotoUrls: {},
      corrGrading: {}
    };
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
          <div class="ring-score" style="color:${color};">${earned}<span style="font-size:0.5em;color:var(--ink-subtle);font-weight:700;">/${max}</span></div>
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
    const itemMap = Object.fromEntries(items.map((x) => [x.qid, x]));
    const cs = getCorrectionSummary(attempt);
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

    const wrongItems = items.filter((x) => Number(x.earned) < Number(x.max_score));
    const wrongQids = wrongItems.map((x) => x.qid);

    const corrNavPills = wrongItems.map((it) => {
      const st = (it.correction && it.correction.status) || "";
      const cls = st === "corrected" ? "done" : st === "retrying" ? "retrying" : "pending";
      const tag = st === "corrected" ? "✓" : st === "retrying" ? "订正中" : "待订正";
      return `<button type="button" class="corr-nav-pill ${cls}" onclick="jumpToCorrection('${esc(it.qid)}')">${esc(it.qid)} ${tag}</button>`;
    }).join("");

    const corrDashHtml = cs.need_count > 0
      ? `<div class="correction-dashboard">
           <div class="correction-dash-head">
             <div class="correction-dash-meta">
               <strong>错题订正进度</strong>
               <span class="badge ${cs.all_done ? "badge-ok" : cs.done_count > 0 ? "badge-warn" : "badge-bad"}">已订正 ${cs.done_count} / ${cs.need_count} 题（${cs.pct}%）</span>
               ${cs.retrying_count > 0 ? `<span class="badge badge-gray">订正中 ${cs.retrying_count}</span>` : ""}
             </div>
             <div class="chip-row">
               <button type="button" class="btn btn-xs ${state.result.blindCorrect ? "btn-primary" : "btn-soft"}" onclick="toggleBlindCorrect()">${ICONS.eye} ${state.result.blindCorrect ? "已开启遮住标答自测" : "遮住标答自测"}</button>
             </div>
           </div>
           <div class="bar-track"><div class="bar-fill corr-fill" style="width:${cs.pct}%"></div></div>
           <div class="correction-pill-nav">${corrNavPills}</div>
         </div>`
      : "";

    const wrongRows = (stats.wrong_four_elements || []).map((w) => {
      const it = itemMap[w.qid] || {};
      const st = (it.correction && it.correction.status) || "";
      const statusBadge = st === "corrected"
        ? `<span class="badge badge-ok">已订正</span>`
        : st === "retrying"
        ? `<span class="badge badge-warn">订正中</span>`
        : `<span class="badge badge-bad">待订正</span>`;
      const actionLabel = st === "corrected" ? "查看" : "去订正";
      return `
        <tr>
          <td><strong>${esc(w.qid)}</strong><div style="font-size:0.83rem;color:var(--ink-muted);margin-top:2px;">${renderRichText(w.stem_short)}</div></td>
          <td><span class="badge badge-bad">${esc(w.score_text)}</span></td>
          <td>${esc(w.how_wrong)}</td>
          <td>${esc(w.how_to_fix)}</td>
          <td>${esc(w.reason)}</td>
          <td style="white-space:nowrap;">
            <div style="display:flex;align-items:center;gap:6px;">
              ${statusBadge}
              <button type="button" class="btn btn-xs btn-ghost" onclick="jumpToCorrection('${esc(w.qid)}')">${actionLabel}</button>
            </div>
          </td>
        </tr>
      `;
    }).join("");

    const actionsHtml = (summary.action_items || []).map((a, i) => `
      <div class="action-row"><span class="action-num">${i + 1}</span><div>${esc(a)}</div></div>
    `).join("");
    const pitfallsHtml = (summary.pitfalls || []).map((p) => `<span class="badge badge-warn">${esc(p)}</span>`).join(" ");

    const filteredItems = items.filter((it) => {
      if (filter === "pending") return Number(it.earned) < Number(it.max_score) && !(it.correction && it.correction.status === "corrected");
      if (filter === "corrected") return Boolean(it.correction && it.correction.status === "corrected");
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
            <div style="font-size:0.86rem;color:var(--ink-subtle);margin-top:3px;">${esc(attempt.created_at)}</div>
          </div>
          <div class="chip-row">
            ${cs.pending_count > 0 ? `<button class="btn btn-sm btn-primary" onclick="startCorrectionFlow()">${ICONS.edit} 开始订正 (${cs.pending_count})</button>` : ""}
            ${cs.all_done ? `<span class="badge badge-ok" style="padding:5px 10px;">${ICONS.check} 全部错题已订正</span>` : ""}
            ${wrongQids.length ? `<button class="btn btn-sm btn-soft" onclick='retryWrongQuestions("${esc(attempt.quiz_id)}", ${JSON.stringify(wrongQids)})'>${ICONS.redo} 重做错题 (${wrongQids.length})</button>` : ""}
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
              <div class="kpi-tile"><div class="k-label">批改引擎</div><div class="k-val" style="font-size:0.97rem;">${esc(attempt.model || "local")}</div></div>
            </div>
            ${secBars}
            <div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
              <strong style="font-size:0.86rem;color:var(--ink-muted);">薄弱考点：</strong>${weakTags}
            </div>
          </div>
        </div>
        ${corrDashHtml}
      </div>

      <div class="card briefing-card" style="margin-bottom:16px;">
        <div class="section-head" style="margin-bottom:8px;">
          <h2 style="margin:0;">复习总结与提分建议</h2>
          <span class="badge">${summary.source && summary.source.startsWith("ai:") ? "AI 深度总结" : "本地规则总结"}</span>
        </div>
        <p style="margin:4px 0 8px;font-size:1.1rem;font-weight:800;color:var(--primary);">${esc(summary.headline || "")}</p>
        <p style="margin:0 0 12px;color:var(--ink);">${esc(summary.diagnosis || "")}</p>
        ${actionsHtml ? `<div><strong style="font-size:0.9rem;color:var(--ink-muted);">下一步复习行动</strong><div class="action-list">${actionsHtml}</div></div>` : ""}
        ${pitfallsHtml ? `<div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;"><strong style="font-size:0.9rem;color:var(--ink-muted);">易混避坑：</strong>${pitfallsHtml}</div>` : ""}
      </div>

      <div class="card" style="margin-bottom:18px;">
        <h2 style="margin:0 0 12px;font-size:1.17rem;">错题复盘四要素表</h2>
        ${wrongRows
          ? `<div style="overflow-x:auto;"><table class="clean-table"><thead><tr><th>哪一题</th><th>得分</th><th>怎么错的</th><th>怎么改</th><th>原因 / 考点</th><th>订正</th></tr></thead><tbody>${wrongRows}</tbody></table></div>`
          : `<div class="explain-box ok" style="margin-top:0;">本场全卷满分，暂无错题！</div>`
        }
      </div>

      <div class="section-head">
        <h2>逐题解析与明细</h2>
        <div class="chip-row">
          <button class="chip ${filter === "all" ? "active" : ""}" onclick="setResultFilter('all')">全部 (${items.length})</button>
          ${cs.need_count > 0 ? `<button class="chip ${filter === "pending" ? "active" : ""}" onclick="setResultFilter('pending')">待订正 (${cs.pending_count})</button>` : ""}
          ${cs.need_count > 0 ? `<button class="chip ${filter === "corrected" ? "active" : ""}" onclick="setResultFilter('corrected')">已订正 (${cs.done_count})</button>` : ""}
          <button class="chip ${filter === "wrong" ? "active" : ""}" onclick="setResultFilter('wrong')">错题与失分 (${wrongQids.length})</button>
          <button class="chip ${filter === "subjective" ? "active" : ""}" onclick="setResultFilter('subjective')">只看大题</button>
        </div>
      </div>
      ${detailCards || `<div class="card empty-state">当前筛选条件下没有题目。</div>`}
    `;
  }

  function renderCorrectionSummary(attempt, q, it) {
    const c = it.correction;
    if (!c) return "";
    const isDone = c.status === "corrected";
    const statusBadge = isDone
      ? `<span class="badge badge-ok">${ICONS.check} 已订正</span>`
      : `<span class="badge badge-warn">${ICONS.edit} 订正中</span>`;
    const rTags = (c.reason_tags || []).map((t) => `<span class="badge badge-gray">${esc(t)}</span>`).join(" ");
    let bodyHtml = "";
    if (it.kind === "objective") {
      const ansStr = formatCorrAnswer(q, c.answer);
      if (ansStr) {
        bodyHtml += `<div class="corr-summary-body"><strong>订正答案：</strong>${esc(ansStr)} ${c.correct ? `<span class="badge badge-ok">订正正确</span>` : `<span class="badge badge-bad">仍需订正</span>`}${!c.correct && c.wrong_reason ? `<div style="margin-top:4px;font-size:0.88rem;color:var(--bad);">${esc(c.wrong_reason)}</div>` : ""}</div>`;
      } else if (c.graded_by === "self") {
        bodyHtml += `<div class="corr-summary-body"><strong>订正状态：</strong>自查已掌握</div>`;
      }
    } else {
      if (c.text) {
        bodyHtml += `<div class="corr-summary-body"><strong>订正作答：</strong>\n${esc(c.text)}</div>`;
      }
      const pHtml = (c.photos || []).map((fn) => {
        const url = (state.result && state.result.corrPhotoUrls[fn]) || `/uploads/${fn}`;
        return `<div class="photo-thumb"><img src="${esc(url)}" onclick="openLightbox('${esc(url)}')" /></div>`;
      }).join("");
      if (pHtml) {
        bodyHtml += `<div style="margin-top:8px;"><strong style="font-size:0.86rem;color:var(--ink-muted);">订正手写照片：</strong><div class="photo-strip">${pHtml}</div></div>`;
      }
      if (c.graded_by && c.graded_by !== "self") {
        const fbTone = c.correct ? "ok" : c.graded_by === "ai_error" ? "bad" : "warn";
        const strengths = (c.strengths || []).map((s) => `<li>${renderRichText(s)}</li>`).join("");
        const issues = (c.issues || []).map((s) => `<li>${renderRichText(s)}</li>`).join("");
        const rbRows = (c.rubric_breakdown || []).map((r) => `<tr><td>${renderRichText(r.point)}</td><td style="white-space:nowrap;font-weight:700;">${r.earned} / ${r.max}</td><td>${renderRichText(r.comment || "")}</td></tr>`).join("");
        bodyHtml += `
          ${c.ocr_text ? `<div class="hint-box"><strong>订正手写识别：</strong>\n${esc(c.ocr_text)}</div>` : ""}
          <div class="explain-box ${fbTone}"><strong>订正批改（${esc(c.earned)} / ${esc(c.max_score)} 分 · ${esc(c.graded_by)}）：</strong><div style="margin-top:4px;">${renderRichText(c.detailed_feedback || "")}</div>${strengths ? `<div class="answer-rubric"><strong>已改对/亮点：</strong><ul>${strengths}</ul></div>` : ""}${issues ? `<div class="answer-rubric"><strong>仍待补齐：</strong><ul>${issues}</ul></div>` : ""}</div>
          ${rbRows ? `<div style="margin-top:8px;overflow-x:auto;"><table class="clean-table"><thead><tr><th>采分点</th><th>得分</th><th>评语</th></tr></thead><tbody>${rbRows}</tbody></table></div>` : ""}
        `;
      } else if (isDone && !c.text && !pHtml) {
        bodyHtml += `<div class="corr-summary-body"><strong>订正状态：</strong>自查已掌握</div>`;
      }
    }

    return `
      <div class="correction-panel">
        <div class="correction-summary ${isDone ? "is-done" : "is-retrying"}">
          <div class="corr-summary-meta">
            <div class="chip-row">${statusBadge}${c.updated_at ? `<span style="font-size:0.8rem;color:var(--ink-subtle);">${esc(c.updated_at)}</span>` : ""}${rTags}</div>
            <div class="chip-row">
              <button type="button" class="btn btn-xs btn-soft" onclick="toggleCorrectionEditor('${esc(it.qid)}')">${ICONS.edit} 编辑订正</button>
              <button type="button" class="btn btn-xs btn-ghost" style="color:var(--bad);" onclick="resetCorrection('${esc(it.qid)}')">重置</button>
            </div>
          </div>
          ${bodyHtml}
          ${c.note ? `<div class="corr-note-display"><strong>订正笔记：</strong>\n${renderRichText(c.note)}</div>` : ""}
        </div>
      </div>
    `;
  }

  function renderCorrectionEditor(attempt, q, it) {
    const qid = it.qid;
    const draft = getCorrectionDraft(qid);
    const c = it.correction || null;
    const isGrading = Boolean(state.result && state.result.corrGrading[qid]);
    let inputHtml = "";
    let extraFeedbackHtml = "";
    let primaryBtns = "";

    if (it.kind === "objective") {
      if (q.type === "fill") {
        const fillVal = Array.isArray(draft.answer) ? draft.answer.join(" / ") : String(draft.answer || "");
        inputHtml = `
          <div class="answer-sheet">
            <input id="corr-fill-${esc(qid)}" type="text" class="corr-fill-input" aria-label="输入订正答案"
              value="${esc(fillVal)}"
              placeholder="输入订正后的答案，按 Enter 或点「验证并完成订正」..."
              oninput="onCorrectionFillInput('${esc(qid)}', this.value)"
              onkeydown="if(event.key==='Enter'){event.preventDefault();if(event.isComposing||event.keyCode===229)return;submitObjectiveCorrection('${esc(qid)}');}" />
          </div>
        `;
      } else {
        const selSet = new Set(Array.isArray(draft.answer) ? draft.answer : (draft.answer ? [String(draft.answer)] : []));
        const optHtml = (q.options || []).map((o) => {
          const isSel = selSet.has(o.key);
          return `<div class="opt-item ${isSel ? "selected" : ""}" onclick="selectCorrectionOption('${esc(qid)}', '${esc(o.key)}', '${esc(q.type || "single")}')"><span class="opt-key">${esc(o.key)}</span><div class="opt-text-rich">${renderRichText(o.text)}</div></div>`;
        }).join("");
        inputHtml = optHtml ? `<div class="opt-list corr-opt-list">${optHtml}</div>` : "";
      }
      if (c && c.graded_by === "auto") {
        extraFeedbackHtml = c.correct
          ? `<div class="explain-box ok"><strong>✓ 上次验证已答对！</strong>${c.answer ? `（订正为：${esc(formatCorrAnswer(q, c.answer))}）` : ""}</div>`
          : `<div class="explain-box bad"><strong>✗ 仍需订正：</strong>${esc(c.wrong_reason || "答案与标准答案不符")}</div>`;
      }
      primaryBtns = `
        <button type="button" class="btn btn-sm btn-primary" onclick="submitObjectiveCorrection('${esc(qid)}')">${ICONS.check} 验证并完成订正</button>
        <button type="button" class="btn btn-sm btn-soft" onclick="markCorrectionDone('${esc(qid)}')">标记已订正</button>
        <button type="button" class="btn btn-sm" onclick="saveCorrectionDraft('${esc(qid)}')">保存笔记</button>
      `;
    } else {
      const photos = draft.photos || [];
      const thumbs = photos.map((fn) => {
        const url = (state.result && state.result.corrPhotoUrls[fn]) || `/uploads/${fn}`;
        return `
          <div class="photo-thumb">
            <img src="${esc(url)}" alt="订正手写照片" onclick="openLightbox('${esc(url)}')" />
            <div class="photo-thumb-actions">
              <button type="button" class="photo-mini-btn" title="顺时针旋转 90°" onclick="rotateCorrectionPhoto('${esc(qid)}', '${esc(fn)}')">↻ 旋转</button>
              <button type="button" class="photo-mini-btn del" onclick="removeCorrectionPhoto('${esc(qid)}', '${esc(fn)}')">删</button>
            </div>
          </div>
        `;
      }).join("");
      const canCopyOrig = Boolean((it.user_text || "").trim() && !(draft.text || "").trim());
      inputHtml = `
        <div ondragover="event.preventDefault()" ondrop="onDropCorrectionPhoto(event, '${esc(qid)}')">
          <div class="answer-sheet">
            <textarea id="corr-text-${esc(qid)}" class="subj-textarea" aria-label="输入订正作答"
              placeholder="在这里重写订正步骤；写纸上的话可以手机扫码拍照、电脑拍照、选图或 Ctrl+V 贴图..."
              oninput="onCorrectionTextInput('${esc(qid)}', this.value)"
              onpaste="onPasteCorrectionPhoto(event, '${esc(qid)}')">${esc(draft.text || "")}</textarea>
            <div class="sheet-dock">
              <div class="chip-row">
                <button type="button" class="btn btn-xs btn-soft" onclick="openCorrectionQrModal('${esc(qid)}')">${ICONS.phone} 手机扫码拍照</button>
                <button type="button" class="btn btn-xs" onclick="openCorrectionCamModal('${esc(qid)}')">${ICONS.camera} 电脑拍照</button>
                <input type="file" id="corr-file-${esc(qid)}" accept="image/*" multiple style="display:none;" onchange="onPickCorrectionPhoto(event, '${esc(qid)}')" />
                <button type="button" class="btn btn-xs" onclick="document.getElementById('corr-file-${esc(qid)}').click()">${ICONS.image} 选图 / 贴图</button>
              </div>
              <div class="chip-row">
                ${canCopyOrig ? `<button type="button" class="btn btn-xs btn-ghost" onclick="copyOriginalTextToCorrection('${esc(qid)}')">带入原文字</button>` : ""}
                <span id="corr-char-${esc(qid)}" style="font-size:0.8rem;color:var(--ink-subtle);">${(draft.text || "").length} 字 · ${photos.length} 图</span>
              </div>
            </div>
          </div>
          ${thumbs ? `<div class="photo-strip">${thumbs}</div>` : ""}
        </div>
      `;
      if (c && c.graded_by && c.graded_by !== "self") {
        const fbTone = c.correct ? "ok" : c.graded_by === "ai_error" ? "bad" : "warn";
        const strengths = (c.strengths || []).map((s) => `<li>${renderRichText(s)}</li>`).join("");
        const issues = (c.issues || []).map((s) => `<li>${renderRichText(s)}</li>`).join("");
        extraFeedbackHtml = `
          ${c.ocr_text ? `<div class="hint-box"><strong>订正手写识别：</strong>\n${esc(c.ocr_text)}</div>` : ""}
          <div class="explain-box ${fbTone}"><strong>上次订正批改（${esc(c.earned)} / ${esc(c.max_score)} 分 · ${esc(c.graded_by)}）：</strong><div style="margin-top:4px;">${renderRichText(c.detailed_feedback || "")}</div>${strengths ? `<div class="answer-rubric"><strong>已改对/亮点：</strong><ul>${strengths}</ul></div>` : ""}${issues ? `<div class="answer-rubric"><strong>仍待补齐：</strong><ul>${issues}</ul></div>` : ""}</div>
        `;
      }
      primaryBtns = `
        <button type="button" class="btn btn-sm btn-primary" ${isGrading ? "disabled" : ""} onclick="submitSubjectiveCorrectionAi('${esc(qid)}')">${ICONS.sparkles} ${isGrading ? "AI 批改中..." : "AI 批改订正"}</button>
        <button type="button" class="btn btn-sm btn-soft" ${isGrading ? "disabled" : ""} onclick="markCorrectionDone('${esc(qid)}')">${ICONS.check} 标记已订正（自查掌握）</button>
        <button type="button" class="btn btn-sm" ${isGrading ? "disabled" : ""} onclick="saveCorrectionDraft('${esc(qid)}')">保存草稿</button>
      `;
    }

    const reasonSet = new Set(draft.reason_tags || []);
    const reasonChips = CORRECTION_REASONS.map((tag) => `
      <button type="button" class="reason-chip ${reasonSet.has(tag) ? "active" : ""}" onclick="toggleCorrectionReason('${esc(qid)}', '${esc(tag)}')">${esc(tag)}</button>
    `).join("");

    return `
      <div class="correction-panel">
        <div class="correction-editor">
          <div class="corr-editor-head">
            <div class="chip-row">
              <strong>${ICONS.edit} 订正本题</strong>
              <span style="font-size:0.82rem;color:var(--ink-subtle);">原卷得分保留不变，订正记录独立保存</span>
            </div>
            <button type="button" class="btn btn-xs btn-ghost" onclick="toggleCorrectionEditor('${esc(qid)}')">收起</button>
          </div>
          ${inputHtml}
          ${extraFeedbackHtml}
          <div class="corr-meta-block">
            <div style="font-size:0.86rem;font-weight:700;color:var(--ink-muted);">错因归类（可多选）</div>
            <div class="reason-chip-row">${reasonChips}</div>
            <label for="corr-note-${esc(qid)}" style="display:block;font-size:0.86rem;font-weight:700;color:var(--ink-muted);margin-bottom:5px;">订正笔记 / 错因反思</label>
            <textarea id="corr-note-${esc(qid)}" class="corr-note-input" rows="2"
              placeholder="记一下这次为什么错、下次怎么避坑..."
              oninput="onCorrectionNoteInput('${esc(qid)}', this.value)">${esc(draft.note || "")}</textarea>
          </div>
          <div class="corr-actions">
            ${primaryBtns}
            ${c ? `<button type="button" class="btn btn-sm btn-ghost corr-reset-btn" style="color:var(--bad);" onclick="resetCorrection('${esc(qid)}')">重置</button>` : ""}
          </div>
        </div>
      </div>
    `;
  }

  function renderGradedCard(attempt, q, it) {
    const isFull = Number(it.earned) >= Number(it.max_score) && Number(it.max_score) > 0;
    const isCorrected = Boolean(it.correction && it.correction.status === "corrected");
    const isRetrying = Boolean(it.correction && it.correction.status === "retrying");
    const isOpen = Boolean(state.result && state.result.corrOpen[it.qid]);
    const masked = Boolean(state.result && state.result.blindCorrect && !isFull && !isCorrected && !state.result.blindRevealed[it.qid]);

    const borderCls = isFull ? "review-card-ok" : isCorrected ? "review-card-corrected" : Number(it.earned) > 0 ? "review-card-warn" : "review-card-bad";
    const scoreBadge = isFull
      ? `<span class="badge badge-ok">${it.earned} / ${it.max_score} 分</span>`
      : Number(it.earned) > 0
      ? `<span class="badge badge-warn">${it.earned} / ${it.max_score} 分</span>`
      : `<span class="badge badge-bad">${it.earned} / ${it.max_score} 分</span>`;
    const corrBadge = isCorrected
      ? `<span class="badge badge-ok">${ICONS.check} 已订正</span>`
      : isRetrying
      ? `<span class="badge badge-warn">${ICONS.edit} 订正中</span>`
      : "";
    const corrBtn = (!isFull || it.correction)
      ? `<button type="button" class="btn btn-xs ${isOpen ? "btn-primary" : "btn-soft"}" onclick="toggleCorrectionEditor('${esc(it.qid)}')">${ICONS.edit} ${isOpen ? "收起订正" : (it.correction ? "编辑订正" : "订正本题")}</button>`
      : "";
    const corrSectionHtml = isOpen
      ? renderCorrectionEditor(attempt, q, it)
      : (it.correction ? renderCorrectionSummary(attempt, q, it) : "");

    if (it.kind === "objective") {
      const ua = Array.isArray(it.user_answer) ? (it.user_answer.join("") || "未作答") : (it.user_answer || "未作答");
      const ca = Array.isArray(it.correct_answer)
        ? (q.type === "fill" ? it.correct_answer.join(" / ") : it.correct_answer.join(""))
        : String(it.correct_answer || "");
      const opts = (q.options || []).map((o) => {
        const isC = (it.correct_answer || []).includes(o.key);
        const isU = (it.user_answer || []).includes(o.key);
        const cls = (!masked && isC) ? "opt-item correct" : isU ? "opt-item wrong" : "opt-item";
        return `<div class="${cls}" style="cursor:default;"><span class="opt-key">${esc(o.key)}</span><div class="opt-text-rich">${renderRichText(o.text)}</div></div>`;
      }).join("");
      const expBlock = masked
        ? `<div class="blind-mask-box"><span>已开启遮罩自测模式，先在下方订正再核对标答与解析。</span><button type="button" class="btn btn-xs btn-soft" onclick="revealBlindCard('${esc(it.qid)}')">${ICONS.eye} 偷看答案与解析</button></div>`
        : `<div class="explain-box ${isFull ? "ok" : "bad"}"><strong>解析：</strong><div style="margin-top:4px;">${renderRichText(it.explanation || q.explanation || "暂无解析")}</div></div>`;
      return `
        <div class="card q-card ${borderCls}" id="graded-card-${esc(it.qid)}">
          <div class="q-header">
            <div class="chip-row"><strong>${esc(it.qid)}</strong><span class="badge badge-gray">${typeLabel(q)}</span>${scoreBadge}${corrBadge}</div>
            <div class="chip-row" style="gap:6px;">
              <span style="font-size:0.9rem;">你的答案：<strong>${esc(ua)}</strong> ｜ 标准答案：${masked ? `<strong style="color:var(--ink-subtle);">已遮罩</strong>` : `<strong style="color:var(--ok);">${esc(ca)}</strong>`}</span>
              ${corrBtn}
              <button type="button" class="btn btn-xs btn-ghost" onclick="askAiAboutQuestion('${esc(it.qid)}', 'result')">${ICONS.chat} 问 AI</button>
            </div>
          </div>
          ${renderAudioBox(q, null, { isFirst: false, inReview: true })}
          <div class="q-stem">${renderRichText(q.stem || "")}</div>
          ${opts ? `<div class="opt-list">${opts}</div>` : ""}
          ${expBlock}
          ${corrSectionHtml}
        </div>
      `;
    }

    const photosHtml = (it.photos || []).map((fn) => {
      const url = `/uploads/${fn}`;
      return `<div class="photo-thumb"><img src="${esc(url)}" onclick="openLightbox('${esc(url)}')" /></div>`;
    }).join("");

    const rbRows = (it.rubric_breakdown || []).map((r) => `
      <tr>
        <td>${renderRichText(r.point)}</td>
        <td style="white-space:nowrap;font-weight:700;">${r.earned} / ${r.max}</td>
        <td>${renderRichText(r.comment || "")}</td>
      </tr>
    `).join("");

    const strengths = (it.strengths || []).map((s) => `<li>${renderRichText(s)}</li>`).join("");
    const issues = (it.issues || []).map((s) => `<li>${renderRichText(s)}</li>`).join("");

    const subjFeedbackHtml = masked
      ? `<div class="blind-mask-box"><span>已开启遮罩自测模式，先在下方重写订正后再查看评语与参考答案。</span><button type="button" class="btn btn-xs btn-soft" onclick="revealBlindCard('${esc(it.qid)}')">${ICONS.eye} 偷看评语与标答</button></div>`
      : `
        ${it.ocr_text ? `<div class="hint-box"><strong>AI 识别手写原文：</strong>\n${esc(it.ocr_text)}</div>` : ""}
        <div class="explain-box ${isFull ? "ok" : it.graded_by === "ai_error" ? "bad" : "warn"}"><strong>批改评语：</strong><div style="margin-top:4px;">${renderRichText(it.detailed_feedback || "")}</div>
${strengths ? `<div class="answer-rubric"><strong>亮点：</strong><ul>${strengths}</ul></div>` : ""}${issues ? `<div class="answer-rubric"><strong>错处与漏点：</strong><ul>${issues}</ul></div>` : ""}</div>
        ${rbRows ? `<div style="margin-top:10px;overflow-x:auto;"><table class="clean-table"><thead><tr><th>采分点</th><th>得分</th><th>评语</th></tr></thead><tbody>${rbRows}</tbody></table></div>` : ""}
        ${it.reference_answer ? `<details style="margin-top:12px;"><summary style="cursor:pointer;font-weight:700;color:var(--primary);">展开官方参考答案</summary>${renderSubjectiveRefAnswer(it.reference_answer)}</details>` : ""}
      `;

    return `
      <div class="card q-card ${borderCls}" id="graded-card-${esc(it.qid)}">
        <div class="q-header">
          <div class="chip-row">
            <strong>${esc(it.qid)}</strong>
            <span class="badge">${esc(it.subtype || "大题")}</span>
            ${scoreBadge}
            ${corrBadge}
            <span class="badge badge-gray">${esc(it.graded_by || "")}</span>
          </div>
          <div class="chip-row">
            <label style="font-size:0.86rem;color:var(--ink-muted);">手动调分：
              <input type="number" step="0.5" min="0" max="${it.max_score}" value="${it.earned}"
                style="width:68px;padding:3px 7px;border:1px solid var(--border-strong);border-radius:7px;background:var(--surface-soft);"
                onchange="manualScore('${esc(attempt.attempt_id)}', '${esc(it.qid)}', this.value)" />
            </label>
            ${corrBtn}
            <button type="button" class="btn btn-xs btn-ghost" onclick="askAiAboutQuestion('${esc(it.qid)}', 'result')">${ICONS.chat} 问 AI</button>
            <button class="btn btn-xs btn-soft" onclick="regradeAttempt('${esc(attempt.attempt_id)}', '${esc(it.qid)}')">${ICONS.sparkles} 重批本题</button>
          </div>
        </div>
        <div class="q-stem">${renderRichText(q.stem || "")}</div>
        ${it.user_text ? `<div class="hint-box"><strong>你的敲字作答：</strong>\n${esc(it.user_text)}</div>` : ""}
        ${photosHtml ? `<div style="margin-top:10px;"><strong style="font-size:0.9rem;color:var(--ink-muted);">你的手写拍照：</strong><div class="photo-strip">${photosHtml}</div></div>` : ""}
        ${subjFeedbackHtml}
        ${corrSectionHtml}
      </div>
    `;
  }

  window.setResultFilter = function (f) { if (state.result) { state.result.filter = f; renderResult(); } };

  window.toggleBlindCorrect = function () {
    if (!state.result) return;
    state.result.blindCorrect = !state.result.blindCorrect;
    if (state.result.blindCorrect) state.result.blindRevealed = {};
    renderResultKeepScroll();
  };

  window.revealBlindCard = function (qid) {
    if (!state.result) return;
    state.result.blindRevealed[qid] = true;
    renderResultKeepScroll();
  };

  window.toggleCorrectionEditor = function (qid) {
    if (!state.result) return;
    const next = !state.result.corrOpen[qid];
    state.result.corrOpen[qid] = next;
    if (next) getCorrectionDraft(qid);
    renderResultKeepScroll();
  };

  window.jumpToCorrection = function (qid) {
    if (!state.result) return;
    const items = (state.result.attempt && state.result.attempt.graded_items) || [];
    const it = items.find((x) => x.qid === qid);
    if (!it) return;
    if (state.result.filter === "subjective" && it.kind !== "subjective") state.result.filter = "all";
    if (state.result.filter === "pending" && it.correction && it.correction.status === "corrected") state.result.filter = "all";
    if (state.result.filter === "corrected" && !(it.correction && it.correction.status === "corrected")) state.result.filter = "all";
    state.result.corrOpen[qid] = true;
    getCorrectionDraft(qid);
    renderResult();
    requestAnimationFrame(() => {
      const el = document.getElementById(`graded-card-${qid}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  window.startCorrectionFlow = function () {
    if (!state.result) return;
    const items = (state.result.attempt && state.result.attempt.graded_items) || [];
    const firstPending = items.find((it) => Number(it.earned) < Number(it.max_score) && !(it.correction && it.correction.status === "corrected"));
    if (!firstPending) { toast("所有错题都已订正完成啦！"); return; }
    jumpToCorrection(firstPending.qid);
  };

  window.selectCorrectionOption = function (qid, key, qtype) {
    const draft = getCorrectionDraft(qid);
    if (!draft) return;
    if (qtype === "multi") {
      const set = new Set(Array.isArray(draft.answer) ? draft.answer : []);
      if (set.has(key)) set.delete(key);
      else set.add(key);
      draft.answer = Array.from(set).sort();
    } else {
      draft.answer = [key];
    }
    renderResultKeepScroll();
  };

  window.onCorrectionFillInput = function (qid, val) {
    const draft = getCorrectionDraft(qid);
    if (draft) draft.answer = val;
  };

  window.onCorrectionTextInput = function (qid, val) {
    const draft = getCorrectionDraft(qid);
    if (!draft) return;
    draft.text = val;
    const el = document.getElementById(`corr-char-${qid}`);
    if (el) el.textContent = `${val.length} 字 · ${(draft.photos || []).length} 图`;
  };

  window.onCorrectionNoteInput = function (qid, val) {
    const draft = getCorrectionDraft(qid);
    if (draft) draft.note = val;
  };

  window.copyOriginalTextToCorrection = function (qid) {
    if (!state.result) return;
    const it = ((state.result.attempt && state.result.attempt.graded_items) || []).find((x) => x.qid === qid);
    const draft = getCorrectionDraft(qid);
    if (!it || !draft) return;
    draft.text = String(it.user_text || "");
    renderResultKeepScroll();
  };

  window.toggleCorrectionReason = function (qid, tag) {
    const draft = getCorrectionDraft(qid);
    if (!draft) return;
    const noteEl = document.getElementById(`corr-note-${qid}`);
    if (noteEl) draft.note = noteEl.value;
    const idx = draft.reason_tags.indexOf(tag);
    if (idx >= 0) draft.reason_tags.splice(idx, 1);
    else draft.reason_tags.push(tag);
    renderResultKeepScroll();
  };

  function syncDraftInputsFromDom(qid) {
    const draft = getCorrectionDraft(qid);
    if (!draft) return null;
    const fillEl = document.getElementById(`corr-fill-${qid}`);
    if (fillEl) draft.answer = fillEl.value;
    const txtEl = document.getElementById(`corr-text-${qid}`);
    if (txtEl) draft.text = txtEl.value;
    const noteEl = document.getElementById(`corr-note-${qid}`);
    if (noteEl) draft.note = noteEl.value;
    return draft;
  }

  async function postCorrection(qid, payload) {
    const attemptId = state.result && state.result.attempt && state.result.attempt.attempt_id;
    if (!attemptId) throw new Error("未找到当前作答记录");
    const draft = syncDraftInputsFromDom(qid);
    const body = Object.assign({ qid }, payload);
    if (payload.action !== "reset" && draft) {
      if (!("note" in body)) body.note = draft.note;
      if (!("reason_tags" in body)) body.reason_tags = draft.reason_tags;
    }
    return api(`/api/attempts/${encodeURIComponent(attemptId)}/correct`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
  }

  function syncAttemptAfterCorrection(res, qid, options = {}) {
    if (!state.result || !res || !res.attempt) return;
    state.result.attempt = res.attempt;
    if (options.reset) {
      delete state.result.corrDrafts[qid];
      state.result.corrOpen[qid] = false;
    } else if (res.item) {
      const q = ((state.result.quiz && state.result.quiz.questions) || []).find((x) => x.id === qid) || {};
      state.result.corrDrafts[qid] = seedCorrectionDraftFromItem(q, res.item);
      if (options.closeOnDone && res.item.correction && res.item.correction.status === "corrected") {
        state.result.corrOpen[qid] = false;
      }
    }
    if (!options.silent) renderResultKeepScroll();
  }

  window.submitObjectiveCorrection = async function (qid) {
    const draft = syncDraftInputsFromDom(qid);
    if (!draft) return;
    const ans = draft.answer;
    const hasAns = Array.isArray(ans) ? ans.length > 0 : Boolean(String(ans || "").trim());
    if (!hasAns) { toast("请先选择或填写订正答案"); return; }
    try {
      const res = await postCorrection(qid, { action: "check", answer: ans });
      syncAttemptAfterCorrection(res, qid, { closeOnDone: true });
      const ok = Boolean(res.item && res.item.correction && res.item.correction.correct);
      toast(ok ? "订正正确！已标记为已订正" : "还有点偏差，再检查一下哦");
    } catch (err) {
      toast("订正校验失败：" + err.message);
    }
  };

  window.submitSubjectiveCorrectionAi = async function (qid) {
    const draft = syncDraftInputsFromDom(qid);
    if (!draft) return;
    if (!String(draft.text || "").trim() && !(draft.photos || []).length) {
      toast("请先敲字或上传订正照片后再提交 AI 批改");
      return;
    }
    state.result.corrGrading[qid] = true;
    renderResultKeepScroll();
    try {
      const res = await postCorrection(qid, {
        action: "ai_grade",
        text: draft.text,
        photos: draft.photos
      });
      syncAttemptAfterCorrection(res, qid, { closeOnDone: true });
      const ok = Boolean(res.item && res.item.correction && res.item.correction.status === "corrected");
      toast(ok ? "AI 判定订正达标，已标记为已订正！" : "AI 已返回订正评语，可对照继续完善");
    } catch (err) {
      toast("AI 批改订正失败：" + err.message);
    } finally {
      if (state.result) state.result.corrGrading[qid] = false;
      renderResultKeepScroll();
    }
  };

  window.markCorrectionDone = async function (qid) {
    const draft = syncDraftInputsFromDom(qid);
    if (!draft || !state.result) return;
    const it = ((state.result.attempt && state.result.attempt.graded_items) || []).find((x) => x.qid === qid) || {};
    const payload = { action: "mark_done" };
    if (it.kind === "subjective") {
      payload.text = draft.text;
      payload.photos = draft.photos;
    } else {
      payload.answer = draft.answer;
    }
    try {
      const res = await postCorrection(qid, payload);
      syncAttemptAfterCorrection(res, qid, { closeOnDone: true });
      toast("已标记本题订正完成");
    } catch (err) {
      toast("保存失败：" + err.message);
    }
  };

  window.saveCorrectionDraft = async function (qid, silent = false) {
    const draft = syncDraftInputsFromDom(qid);
    if (!draft || !state.result) return;
    const it = ((state.result.attempt && state.result.attempt.graded_items) || []).find((x) => x.qid === qid) || {};
    const payload = { action: "save" };
    if (it.kind === "subjective") {
      payload.text = draft.text;
      payload.photos = draft.photos;
    } else {
      payload.answer = draft.answer;
    }
    try {
      const res = await postCorrection(qid, payload);
      if (silent) {
        state.result.attempt = res.attempt;
      } else {
        syncAttemptAfterCorrection(res, qid);
        toast("订正草稿与笔记已保存");
      }
    } catch (err) {
      if (!silent) toast("保存失败：" + err.message);
    }
  };

  window.resetCorrection = async function (qid) {
    if (!confirm("确定清空本题的订正记录吗？（原卷得分不会受影响）")) return;
    try {
      const res = await postCorrection(qid, { action: "reset" });
      syncAttemptAfterCorrection(res, qid, { reset: true });
      toast("已重置本题订正记录");
    } catch (err) {
      toast("重置失败：" + err.message);
    }
  };

  async function uploadCorrectionPhoto(qid, dataUrl, filename = "photo.jpg") {
    if (!state.result || !state.result.attempt) return;
    const draft = syncDraftInputsFromDom(qid);
    if (!draft) return;
    const sid = `corr_${state.result.attempt.attempt_id}`;
    try {
      const res = await api("/api/upload-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: state.netInfo.upload_token, session_id: sid, qid, data_url: dataUrl, filename
        })
      });
      if (!draft.photos.includes(res.filename)) draft.photos.push(res.filename);
      state.result.corrPhotoUrls[res.filename] = res.url;
      await saveCorrectionDraft(qid, true);
      renderResultKeepScroll();
      toast("订正照片已附加到本题");
    } catch (err) {
      toast("上传订正照片失败：" + err.message);
    }
  }

  window.onPickCorrectionPhoto = async function (evt, qid) {
    for (const f of Array.from(evt.target.files || [])) {
      if (f.type.startsWith("image/")) await uploadCorrectionPhoto(qid, await readFileAsDataUrl(f), f.name);
    }
    evt.target.value = "";
  };

  window.onDropCorrectionPhoto = async function (evt, qid) {
    evt.preventDefault();
    for (const f of Array.from((evt.dataTransfer && evt.dataTransfer.files) || [])) {
      if (f.type.startsWith("image/")) await uploadCorrectionPhoto(qid, await readFileAsDataUrl(f), f.name);
    }
  };

  window.onPasteCorrectionPhoto = async function (evt, qid) {
    for (const it of Array.from((evt.clipboardData && evt.clipboardData.items) || [])) {
      if (it.type && it.type.startsWith("image/")) {
        const file = it.getAsFile();
        if (file) {
          evt.preventDefault();
          await uploadCorrectionPhoto(qid, await readFileAsDataUrl(file), "paste.png");
        }
      }
    }
  };

  window.rotateCorrectionPhoto = async function (qid, filename) {
    try {
      const res = await api("/api/rotate-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename })
      });
      if (state.result) {
        state.result.corrPhotoUrls[filename] = res.url;
        renderResultKeepScroll();
      }
      toast("已顺时针旋转 90°");
    } catch (err) {
      toast("旋转失败：" + err.message);
    }
  };

  window.removeCorrectionPhoto = async function (qid, filename) {
    try {
      await api(`/api/photo/${encodeURIComponent(filename)}?t=${encodeURIComponent(state.netInfo.upload_token)}`, { method: "DELETE" });
      const draft = getCorrectionDraft(qid);
      if (draft) {
        draft.photos = draft.photos.filter((f) => f !== filename);
        await saveCorrectionDraft(qid, true);
        renderResultKeepScroll();
      }
    } catch (err) {
      toast("删除照片失败：" + err.message);
    }
  };

  window.openCorrectionQrModal = async function (qid) {
    if (!state.result || !state.result.attempt) return;
    const quiz = state.result.quiz || {};
    const q = (quiz.questions || []).find((x) => x.id === qid) || { id: qid, stem: "" };
    const sid = `corr_${state.result.attempt.attempt_id}`;
    await openQrModal(qid, {
      mode: "correction",
      sessionId: sid,
      qid,
      title: `${quiz.subject || state.result.attempt.subject || ""} · ${qid} 订正`,
      stem: q.stem || ""
    });
  };

  window.openCorrectionCamModal = async function (qid) {
    await openCamModal(qid, { mode: "correction", qid });
  };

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
      const cs = getCorrectionSummary(a);
      const accent = subjectAccent(a.subject);
      const corrCell = cs.need_count === 0
        ? `<span class="badge badge-ok">全满分</span>`
        : cs.all_done
        ? `<span class="badge badge-ok">${ICONS.check} ${cs.done_count}/${cs.need_count}</span>`
        : cs.done_count > 0
        ? `<span class="badge badge-warn">已订正 ${cs.done_count}/${cs.need_count}</span>`
        : `<span class="badge badge-bad">待订正 ${cs.pending_count}</span>`;
      return `
        <tr>
          <td style="color:var(--ink-muted);white-space:nowrap;">${esc(a.created_at)}</td>
          <td><span class="badge" style="background:${accent}18;color:${accent};">${esc(a.subject)}</span></td>
          <td><strong>${esc(a.quiz_title)}</strong></td>
          <td><strong>${st.total_earned}/${st.total_max}</strong> <span style="color:var(--ink-muted);font-size:0.86rem;">(${st.accuracy_pct}%)</span></td>
          <td style="white-space:nowrap;">${corrCell}</td>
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
            <thead><tr><th>时间</th><th>学科</th><th>试卷</th><th>得分</th><th>订正</th><th>用时</th><th>操作</th></tr></thead>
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
  // ---------------- AI Tutor Chat Drawer ----------------
  function loadChatHistory() {
    try {
      const arr = JSON.parse(localStorage.getItem("quiz_studio_chat_v1") || "[]");
      if (Array.isArray(arr)) {
        state.chat.messages = arr
          .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
          .slice(-40);
      }
    } catch (e) {}
  }

  function saveChatHistory() {
    try {
      const trimmed = (state.chat.messages || [])
        .filter((m) => !m.error && (m.role === "user" || m.role === "assistant"))
        .slice(-40)
        .map((m) => ({ role: m.role, content: m.content, model: m.model || "" }));
      localStorage.setItem("quiz_studio_chat_v1", JSON.stringify(trimmed));
    } catch (e) {}
  }

  function buildQuestionContext(quiz, q, extra = {}) {
    if (!q) return null;
    const parts = [
      `试卷：${(quiz && quiz.title) || ""}（${(quiz && quiz.subject) || ""}）`,
      `题号：${q.id}（${typeLabel(q)}，${q.score || 0} 分）`,
      `题干：\n${q.stem || ""}`
    ];
    if ((q.options || []).length) {
      parts.push("选项：\n" + q.options.map((o) => `${o.key}. ${o.text}`).join("\n"));
    }
    if (extra.userAnswer != null && String(extra.userAnswer).trim()) {
      parts.push(`我的作答：${Array.isArray(extra.userAnswer) ? extra.userAnswer.join("") : extra.userAnswer}`);
    }
    const refAns = q.reference_answer || (Array.isArray(q.answer) ? q.answer.join(" / ") : q.answer) || "";
    if (refAns) parts.push(`参考答案：\n${refAns}`);
    if (q.explanation) parts.push(`解析：\n${q.explanation}`);
    if ((q.rubric || []).length) {
      parts.push("采分点：\n" + q.rubric.map((rb) => `- ${rb.point}（${rb.score}分）`).join("\n"));
    }
    if (extra.correction) {
      const c = extra.correction;
      const clines = [`状态：${c.status === "corrected" ? "已订正" : "订正中"}`];
      if (c.answer != null && formatCorrAnswer(q, c.answer)) clines.push(`订正答案：${formatCorrAnswer(q, c.answer)}`);
      if (c.text) clines.push(`订正作答：\n${c.text}`);
      if (Array.isArray(c.reason_tags) && c.reason_tags.length) clines.push(`错因标签：${c.reason_tags.join("、")}`);
      if (c.note) clines.push(`订正笔记：${c.note}`);
      if (c.detailed_feedback) clines.push(`订正评语：${c.detailed_feedback}`);
      parts.push("我的订正记录：\n" + clines.join("\n"));
    }
    return {
      label: `本题：${q.id} · ${typeLabel(q)}`,
      text: parts.join("\n\n")
    };
  }

  function getAutoChatContext() {
    if (state.chat.customContext) return state.chat.customContext;
    if (state.view === "runner" && state.runner && state.runner.questions.length) {
      const r = state.runner;
      const q = r.questions[r.curIdx] || r.questions[0];
      return buildQuestionContext(r.quiz, q, {
        userAnswer: r.answers[q.id],
        correction: (r.corrections && r.corrections[q.id]) || null
      });
    }
    if (state.view === "study" && state.study && state.study.guide) {
      const g = state.study.guide;
      const meta = state.study.quizMeta || {};
      const secs = (g.sections || []).slice(0, 12).map((s) => `- ${s.title}`).join("\n");
      return {
        label: `梳理：${g.title || meta.title || "复习讲义"}`,
        text: `学科：${meta.subject || ""}\n标题：${g.title || meta.title || ""}\n简介：${g.summary || ""}\n主要章节：\n${secs}`
      };
    }
    if (state.view === "result" && state.result && state.result.attempt) {
      const att = state.result.attempt;
      const st = att.stats || {};
      const wrongs = (st.wrong_four_elements || []).slice(0, 8).map((w) => `- ${w.qid} (${w.score_text}): ${w.how_wrong || w.reason || ""}`).join("\n");
      return {
        label: `报告：${att.quiz_title || "批改报告"}`,
        text: `试卷：${att.quiz_title || ""}\n得分：${st.total_earned || 0}/${st.total_max || 0}（正确率 ${st.accuracy_pct || 0}%）\n错题概览：\n${wrongs || "暂无错题"}`
      };
    }
    return null;
  }

  function renderChatContextBar() {
    const bar = document.getElementById("chat-context-bar");
    if (!bar) return;
    const ctx = getAutoChatContext();
    const quickChips = ctx
      ? (ctx.label.startsWith("本题")
          ? ["讲讲这题思路", "用公式详细推导", "我有哪里容易错？", "出 1 道同类练习"]
          : ["梳理核心考点", "总结易错陷阱", "考前怎么快速背？"])
      : ["帮我列个复习计划", "解释双重求和对称性", "法语否定与量词规则"];
    const topHtml = ctx
      ? `<div class="chat-ctx-top">
           <label class="chat-ctx-label" title="勾选后提问会自动带上当前题目或讲义内容">
             <input type="checkbox" ${state.chat.attachContext ? "checked" : ""} onchange="toggleChatContext(this.checked)" />
             <span>附带上下文：<strong>${esc(ctx.label)}</strong></span>
           </label>
           ${state.chat.customContext ? `<button type="button" class="btn btn-xs btn-ghost" onclick="clearCustomChatContext()">切换自动</button>` : ""}
         </div>`
      : `<div class="chat-ctx-top"><span>自由问答模式（在做题或看梳理时打开会自动附带当前题目/讲义）</span></div>`;
    bar.innerHTML = `${topHtml}<div class="chat-quick-row">${quickChips.map((p) => `<button type="button" class="chip" onclick="askAiQuick('${esc(p)}')">${esc(p)}</button>`).join("")}</div>`;
  }

  function renderChatPendingImgs() {
    const strip = document.getElementById("chat-img-strip");
    if (!strip) return;
    const imgs = state.chat.pendingImages || [];
    if (!imgs.length) { strip.style.display = "none"; strip.innerHTML = ""; return; }
    strip.style.display = "flex";
    strip.innerHTML = imgs.map((u, idx) => `
      <div class="chat-img-thumb">
        <img src="${esc(u)}" alt="附图" onclick="openLightbox('${esc(u)}')" />
        <button type="button" onclick="removeChatPendingImg(${idx})" title="移除">×</button>
      </div>
    `).join("");
  }

  function renderChatMessages() {
    const box = document.getElementById("chat-messages");
    if (!box) return;
    const msgs = state.chat.messages || [];
    if (!msgs.length && !state.chat.sending) {
      box.innerHTML = `<div class="chat-empty">直接向 AI 助教提问，公式会用 KaTeX 排版显示～<br/>支持点题卡右上角「问 AI」带着整道题来聊，也可以直接 Ctrl+V 粘贴截图或草稿照片。</div>`;
      return;
    }
    const html = msgs.map((m, i) => {
      const cls = `chat-msg ${m.role}${m.error ? " error" : ""}`;
      const body = m.role === "assistant"
        ? `<div class="md-rich">${renderMarkdownRich(m.content)}</div>`
        : `<div class="rich-text">${renderRichText(m.content)}</div>`;
      const imgsHtml = (m.images && m.images.length)
        ? `<div class="chat-msg-imgs">${m.images.map((u) => `<img src="${esc(u)}" alt="附图" onclick="openLightbox('${esc(u)}')" />`).join("")}</div>`
        : "";
      const footHtml = m.role === "assistant" && !m.error
        ? `<div class="chat-msg-foot">${m.model ? `<span>${esc(m.model)}</span>` : ""}<button type="button" class="btn btn-xs btn-ghost" onclick="copyChatReply(${i})">${ICONS.copy} 复制</button></div>`
        : "";
      return `<div class="${cls}"><div class="chat-bubble">${body}${imgsHtml}</div>${footHtml}</div>`;
    }).join("");
    const typingHtml = state.chat.sending
      ? `<div class="chat-msg assistant"><div class="chat-bubble"><div class="chat-typing"><span class="chat-typing-dot"></span><span class="chat-typing-dot"></span><span class="chat-typing-dot"></span><span>AI 思考中...</span></div></div></div>`
      : "";
    box.innerHTML = html + typingHtml;
    box.scrollTop = box.scrollHeight;
  }

  window.openAiChat = function (customCtx = null) {
    if (customCtx) {
      state.chat.customContext = customCtx;
      state.chat.attachContext = true;
    }
    state.chat.open = true;
    updateAiStatusPill();
    renderChatContextBar();
    renderChatPendingImgs();
    renderChatMessages();
    const bd = document.getElementById("ai-chat-backdrop");
    const dr = document.getElementById("ai-chat-drawer");
    if (bd) bd.classList.add("open");
    if (dr) dr.classList.add("open");
    document.body.classList.add("chat-open");
    setTimeout(() => {
      const inp = document.getElementById("chat-input");
      if (inp) inp.focus();
    }, 180);
  };

  window.closeAiChat = function () {
    state.chat.open = false;
    const bd = document.getElementById("ai-chat-backdrop");
    const dr = document.getElementById("ai-chat-drawer");
    if (bd) bd.classList.remove("open");
    if (dr) dr.classList.remove("open");
    document.body.classList.remove("chat-open");
  };

  window.clearAiChat = function () {
    state.chat.messages = [];
    state.chat.pendingImages = [];
    saveChatHistory();
    renderChatPendingImgs();
    renderChatMessages();
  };

  window.toggleChatContext = function (checked) {
    state.chat.attachContext = Boolean(checked);
  };

  window.clearCustomChatContext = function () {
    state.chat.customContext = null;
    renderChatContextBar();
  };

  window.removeChatPendingImg = function (idx) {
    state.chat.pendingImages.splice(idx, 1);
    renderChatPendingImgs();
  };

  window.copyChatReply = async function (idx) {
    const m = state.chat.messages[idx];
    if (!m) return;
    try {
      await navigator.clipboard.writeText(m.content || "");
      toast("已复制 AI 回复");
    } catch (e) {
      toast("复制失败，请手动选中复制");
    }
  };

  window.askAiAboutQuestion = function (qid, source = "runner") {
    let ctx = null;
    if (source === "runner" && state.runner) {
      const q = state.runner.questions.find((x) => x.id === qid);
      ctx = buildQuestionContext(state.runner.quiz, q, {
        userAnswer: state.runner.answers[qid],
        correction: (state.runner.corrections && state.runner.corrections[qid]) || null
      });
    } else if (source === "result" && state.result) {
      const quiz = state.result.quiz || {};
      const q = (quiz.questions || []).find((x) => x.id === qid);
      const it = ((state.result.attempt && state.result.attempt.graded_items) || []).find((x) => x.qid === qid);
      ctx = buildQuestionContext(quiz, q, {
        userAnswer: it ? (it.user_text || it.user_answer) : "",
        correction: it ? it.correction : null
      });
    }
    openAiChat(ctx);
  };

  window.askAiQuick = function (promptText) {
    const inp = document.getElementById("chat-input");
    if (inp) inp.value = promptText;
    sendAiChat();
  };

  window.sendAiChat = async function () {
    if (state.chat.sending) return;
    const inp = document.getElementById("chat-input");
    const text = inp ? inp.value.trim() : "";
    const imgs = (state.chat.pendingImages || []).slice(0, 4);
    if (!text && !imgs.length) return;
    if (!state.config || !state.config.has_api_key) {
      toast("请先点击右上角配置 AI API Key");
      openSettingsModal();
      return;
    }
    const userMsg = { role: "user", content: text || "请帮我看看这张图。", images: imgs };
    state.chat.messages.push(userMsg);
    state.chat.pendingImages = [];
    if (inp) { inp.value = ""; inp.style.height = ""; }
    renderChatPendingImgs();
    state.chat.sending = true;
    const sendBtn = document.getElementById("btn-chat-send");
    if (sendBtn) sendBtn.disabled = true;
    renderChatMessages();

    const ctxObj = state.chat.attachContext ? getAutoChatContext() : null;
    const payloadMsgs = state.chat.messages
      .filter((m) => !m.error && (m.role === "user" || m.role === "assistant"))
      .slice(-20)
      .map((m) => ({ role: m.role, content: m.content, images: m.images || [] }));

    try {
      const res = await api("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: payloadMsgs, context: ctxObj ? ctxObj.text : "" })
      });
      state.chat.messages.push({ role: "assistant", content: res.reply || "", model: res.model || "" });
      saveChatHistory();
    } catch (err) {
      state.chat.messages.push({ role: "assistant", content: `回复失败：${err.message || err}`, error: true });
    } finally {
      state.chat.sending = false;
      if (sendBtn) sendBtn.disabled = false;
      renderChatMessages();
    }
  };

  function bindEvents() {
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.onclick = () => switchView(btn.dataset.view);
    });

    document.getElementById("btn-toggle-theme").onclick = () => {
      const cur = (state.prefs && state.prefs.theme) || "light";
      const lightTarget = (state.prefs && state.prefs.lastLightTheme) || "light";
      applyTheme(cur === "dark" ? lightTarget : "dark");
    };

    document.getElementById("btn-open-prefs").onclick = openPrefsModal;
    document.getElementById("prefs-custom-font").oninput = (e) => setPrefField("customFont", e.target.value);
    document.getElementById("prefs-font-size").oninput = (e) => setPrefField("fontSize", Number(e.target.value));
    document.getElementById("pref-study-first").onchange = (e) => setPrefField("studyFirst", e.target.checked);
    document.getElementById("pref-instant-check").onchange = (e) => setPrefField("defaultInstantCheck", e.target.checked);
    document.getElementById("pref-expand-all").onchange = (e) => setPrefField("defaultExpandChapters", e.target.checked);
    document.getElementById("pref-reduce-motion").onchange = (e) => setPrefField("reduceMotion", e.target.checked);
    document.getElementById("btn-reset-prefs").onclick = resetPrefs;
    document.getElementById("btn-prefs-to-ai").onclick = () => {
      closeModal("modal-prefs");
      openSettingsModal();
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
    document.getElementById("btn-download-guide-template").onclick = downloadGuideTemplateMd;
    document.getElementById("btn-import-mode-quiz").onclick = () => setImportMode("quiz");
    document.getElementById("btn-import-mode-guide").onclick = () => setImportMode("guide");

    document.getElementById("btn-guide-modal-pick").onclick = () => document.getElementById("guide-modal-file-input").click();
    document.getElementById("guide-modal-file-input").onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      state.guideModalFilename = f.name;
      document.getElementById("guide-modal-filename").textContent = `已选择：${f.name}`;
      document.getElementById("guide-modal-paste").value = await f.text();
      e.target.value = "";
    };
    document.getElementById("btn-guide-modal-submit").onclick = submitGuideModalImport;

    // Delegated in-place cloze reveal for Markdown <strong> keywords (zero scroll jump!)
    const studyEl = document.getElementById("study-container");
    if (studyEl) {
      studyEl.addEventListener("click", (e) => {
        if (!state.study || !state.study.recallMode) return;
        const target = e.target && e.target.closest ? e.target.closest(".md-rich strong") : null;
        if (target) {
          target.classList.toggle("revealed");
        }
      });
    }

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

    const btnOpenChat = document.getElementById("btn-open-chat");
    if (btnOpenChat) btnOpenChat.onclick = () => (state.chat.open ? closeAiChat() : openAiChat());
    const btnSendChat = document.getElementById("btn-chat-send");
    if (btnSendChat) btnSendChat.onclick = () => sendAiChat();
    const btnPickChatImg = document.getElementById("btn-chat-pick-img");
    const chatImgFile = document.getElementById("chat-img-file");
    if (btnPickChatImg && chatImgFile) {
      btnPickChatImg.onclick = () => chatImgFile.click();
      chatImgFile.onchange = async (e) => {
        for (const f of Array.from(e.target.files || [])) {
          if (f.type.startsWith("image/") && state.chat.pendingImages.length < 4) {
            state.chat.pendingImages.push(await readFileAsDataUrl(f));
          }
        }
        e.target.value = "";
        renderChatPendingImgs();
      };
    }
    const chatInp = document.getElementById("chat-input");
    if (chatInp) {
      chatInp.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          sendAiChat();
        }
      });
      chatInp.addEventListener("paste", async (e) => {
        for (const it of Array.from((e.clipboardData && e.clipboardData.items) || [])) {
          if (it.type && it.type.startsWith("image/") && state.chat.pendingImages.length < 4) {
            const file = it.getAsFile();
            if (file) {
              e.preventDefault();
              state.chat.pendingImages.push(await readFileAsDataUrl(file));
              renderChatPendingImgs();
            }
          }
        }
      });
    }

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.chat.open) { closeAiChat(); return; }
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
        if (e.key.toLowerCase() === "r" && q && q.audio) { e.preventDefault(); replayQuestionAudio(q.id, "runner-audio-" + q.id, false); return; }
        if (q && (q.type === "single" || q.type === "multi")) {
          const map = { "1": "A", "2": "B", "3": "C", "4": "D", "a": "A", "b": "B", "c": "C", "d": "D" };
          const k = map[e.key.toLowerCase()];
          if (k && (q.options || []).some((o) => o.key === k)) selectOption(q.id, k, q.type);
        }
      }
    });
  }

  async function init() {
    initPrefs();
    loadChatHistory();
    initDesktopLifecycle();
    bindEvents();
    const prevMath = document.querySelector("#prefs-live-preview .md-math");
    if (prevMath) prevMath.innerHTML = renderKaTeX("\\forall x \\in \\mathbb{R},\\ \\sum_{k=1}^{n} k = \\frac{n(n+1)}{2}", false);
    try {
      state.netInfo = await api("/api/network-info");
      await loadConfig();
      await loadLibraryData();
    } catch (err) { toast("初始化失败：" + err.message); }
  }

  init();
})();
