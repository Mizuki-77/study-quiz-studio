/* 刷题复习工坊 · UI 交互动效层 (v1.3.0)
   纯增强：涟漪点击、导航滑块、卡片聚光、入场错峰、分数滚动、进度条生长、提示类型着色、回到顶部。
   不依赖 app.js 内部状态，只观察 DOM 变化。 */
(function () {
  "use strict";

  const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const reduced = () => (mq && mq.matches) || document.body.classList.contains("fx-reduce");

  // ---------- Ripple ----------
  const RIPPLE_SEL = ".btn, .chip, .nav-tab, .q-dot, .opt-item, .mode-switch button";
  document.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || reduced()) return;
    const el = e.target.closest(RIPPLE_SEL);
    if (!el || el.disabled) return;
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const span = document.createElement("span");
    span.className = "fx-ripple";
    span.style.width = span.style.height = `${size}px`;
    span.style.left = `${e.clientX - rect.left - size / 2}px`;
    span.style.top = `${e.clientY - rect.top - size / 2}px`;
    el.appendChild(span);
    setTimeout(() => span.remove(), 650);
  }, { passive: true });

  // ---------- Card spotlight ----------
  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest && e.target.closest(".subject-card, .quiz-card");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  }, { passive: true });

  // ---------- Sliding nav indicator ----------
  const navTabs = document.querySelector(".nav-tabs");
  let indicator = null;
  function moveIndicator() {
    if (!navTabs || !indicator) return;
    const active = navTabs.querySelector(".nav-tab.active");
    if (!active || active.offsetParent === null) { indicator.style.opacity = "0"; return; }
    indicator.style.width = `${active.offsetWidth}px`;
    indicator.style.transform = `translateX(${active.offsetLeft}px)`;
    indicator.style.opacity = "1";
  }
  if (navTabs) {
    indicator = document.createElement("span");
    indicator.className = "nav-indicator";
    navTabs.prepend(indicator);
    navTabs.classList.add("has-indicator");
    new MutationObserver(() => requestAnimationFrame(moveIndicator))
      .observe(navTabs, { subtree: true, attributes: true, attributeFilter: ["class", "style"], childList: true, characterData: true });
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => requestAnimationFrame(moveIndicator));
      ro.observe(navTabs);
      navTabs.querySelectorAll(".nav-tab").forEach((t) => ro.observe(t));
    }
    window.addEventListener("resize", moveIndicator);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveIndicator);
    setTimeout(moveIndicator, 60);
  }

  // ---------- Topbar shadow + back to top ----------
  const topbar = document.querySelector(".topbar");
  const backTop = document.createElement("button");
  backTop.type = "button";
  backTop.className = "fx-backtop";
  backTop.title = "回到顶部";
  backTop.setAttribute("aria-label", "回到顶部");
  backTop.innerHTML = '<svg class="ic ic-lg" viewBox="0 0 24 24"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>';
  backTop.onclick = () => window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
  document.body.appendChild(backTop);
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || 0;
      if (topbar) topbar.classList.toggle("scrolled", y > 6);
      backTop.classList.toggle("show", y > 520);
      ticking = false;
    });
  }, { passive: true });

  // ---------- Count-up ----------
  function countUp(node, to, opts = {}) {
    const dur = opts.dur || 900;
    const decimals = opts.decimals || 0;
    const suffix = opts.suffix || "";
    const prefix = opts.prefix || "";
    if (reduced() || !isFinite(to)) return;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      node.nodeValue = `${prefix}${(to * eased).toFixed(decimals)}${suffix}`;
      if (k < 1) requestAnimationFrame(step);
    };
    node.nodeValue = `${prefix}${(0).toFixed(decimals)}${suffix}`;
    requestAnimationFrame(step);
  }
  function firstTextNode(el) {
    for (const n of el.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) return n;
    return null;
  }
  function animateNumberText(el) {
    const tn = firstTextNode(el);
    if (!tn) return;
    const m = tn.nodeValue.match(/^(\D*?)(-?\d+(?:\.\d+)?)(\D*)$/);
    if (!m) return;
    const decimals = (m[2].split(".")[1] || "").length;
    countUp(tn, parseFloat(m[2]), { prefix: m[1], suffix: m[3], decimals });
  }

  // ---------- Enhance freshly rendered nodes ----------
  const STAGGER_SEL = ".subject-grid, .quiz-grid, .kpi-grid, .action-list";
  function enhance(root) {
    if (!(root instanceof Element)) return;
    const pick = (sel) => (root.matches(sel) ? [root] : []).concat(Array.from(root.querySelectorAll(sel)));

    pick(STAGGER_SEL).forEach((grid) => {
      Array.from(grid.children).forEach((c, i) => c.style.setProperty("--i", String(Math.min(i, 14))));
      grid.classList.remove("fx-stagger");
      void grid.offsetWidth;
      grid.classList.add("fx-stagger");
    });

    pick(".ring-fg").forEach((ring) => {
      if (ring.dataset.fx) return;
      ring.dataset.fx = "1";
      if (reduced()) return;
      const target = ring.getAttribute("stroke-dashoffset");
      const full = ring.getAttribute("stroke-dasharray");
      ring.style.transition = "none";
      ring.style.strokeDashoffset = full;
      void ring.getBoundingClientRect();
      requestAnimationFrame(() => {
        ring.style.transition = "";
        ring.style.strokeDashoffset = target;
      });
    });

    pick(".ring-score, .metric-val, .ring-sub").forEach((el) => {
      if (el.dataset.fx) return;
      el.dataset.fx = "1";
      animateNumberText(el);
    });

    pick(".bar-fill").forEach((bar) => {
      if (bar.dataset.fx || reduced()) return;
      bar.dataset.fx = "1";
      const w = bar.style.width;
      if (!w) return;
      bar.style.transition = "none";
      bar.style.width = "0";
      void bar.offsetWidth;
      requestAnimationFrame(() => { bar.style.transition = ""; bar.style.width = w; });
    });
  }

  new MutationObserver((muts) => {
    const roots = new Set();
    for (const m of muts) {
      for (const n of m.addedNodes) {
        if (n.nodeType === 1 && !n.classList.contains("fx-ripple")) roots.add(n);
      }
    }
    roots.forEach(enhance);
  }).observe(document.getElementById("app") || document.body, { childList: true, subtree: true });

  // ---------- Badge bump ----------
  document.querySelectorAll(".nav-badge").forEach((b) => {
    let last = b.textContent;
    new MutationObserver(() => {
      if (b.textContent === last) return;
      last = b.textContent;
      b.classList.remove("bump");
      void b.offsetWidth;
      b.classList.add("bump");
    }).observe(b, { childList: true, characterData: true, subtree: true });
  });

  // ---------- Toast tone ----------
  const toastEl = document.getElementById("toast");
  if (toastEl) {
    new MutationObserver(() => {
      const t = toastEl.textContent || "";
      const bad = /失败|错误|无法|不能|未能|出错|异常|请先|不支持|超时/.test(t);
      const ok = !bad && /成功|已|完成|保存|导入|删除|复制|恢复|绑定|交卷/.test(t);
      toastEl.classList.toggle("toast-bad", bad);
      toastEl.classList.toggle("toast-ok", ok);
      if (toastEl.classList.contains("show")) {
        toastEl.classList.remove("show");
        void toastEl.offsetWidth;
        toastEl.classList.add("show");
      }
    }).observe(toastEl, { childList: true, characterData: true, subtree: true });
  }

  // ---------- Live layout metrics (sticky offsets + brand fit, v1.4.2) ----------
  const rootStyle = document.documentElement.style;
  const brand = document.querySelector(".brand");
  const brandSub = document.querySelector(".brand-sub");
  let lastMetrics = "";
  function syncLayoutMetrics() {
    const tb = topbar ? Math.round(topbar.getBoundingClientRect().height) : 58;
    const rb = document.querySelector(".view-panel.active .runner-bar");
    const rbh = rb && rb.offsetParent !== null ? Math.round(rb.getBoundingClientRect().height) : 92;
    const cta = document.querySelector(".view-panel.active .study-cta-bar");
    const ctah = cta && cta.offsetParent !== null ? Math.round(cta.getBoundingClientRect().height) + 28 : 0;
    const key = `${tb}|${rbh}|${ctah}`;
    if (key !== lastMetrics) {
      lastMetrics = key;
      rootStyle.setProperty("--topbar-h", `${tb}px`);
      rootStyle.setProperty("--runner-bar-h", `${rbh}px`);
      rootStyle.setProperty("--study-cta-h", `${ctah}px`);
    }
    if (brand && brandSub) {
      brand.classList.remove("sub-hidden");
      if (brandSub.scrollWidth > brandSub.clientWidth + 1) brand.classList.add("sub-hidden");
    }
  }
  let metricsQueued = false;
  const queueMetrics = () => {
    if (metricsQueued) return;
    metricsQueued = true;
    requestAnimationFrame(() => { metricsQueued = false; syncLayoutMetrics(); });
  };
  window.addEventListener("resize", queueMetrics);
  if (window.ResizeObserver && topbar) new ResizeObserver(queueMetrics).observe(topbar);
  new MutationObserver(queueMetrics).observe(document.body, { attributes: true, attributeFilter: ["class", "style"] });
  new MutationObserver(queueMetrics).observe(document.querySelector("main") || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queueMetrics);
  setTimeout(syncLayoutMetrics, 80);

  // initial pass for anything already rendered
  enhance(document.body);
})();
