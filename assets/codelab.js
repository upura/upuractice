/* Shared Codelab Engine for upuractice */
(function () {
  const UI = {
    ja: {
      backToLabs: "← ラボ一覧",
      prev: "← 前へ",
      next: "次へ →",
      done: "完了 ✓",
      stepLabel: (i, n) => `Step ${i} / ${n}`,
      remaining: (m) => `残り目安：約 ${m} 分`,
      copy: "コピー",
      copied: "コピーしました",
      menu: "☰ 目次",
    },
    en: {
      backToLabs: "← All Labs",
      prev: "← Back",
      next: "Next →",
      done: "Done ✓",
      stepLabel: (i, n) => `Step ${i} of ${n}`,
      remaining: (m) => `Est. remaining: ~${m} min`,
      copy: "Copy",
      copied: "Copied",
      menu: "☰ Steps",
    },
  };

  function detectLang() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("lang");
    if (q === "ja" || q === "en") return q;
    const saved = localStorage.getItem("upuractice_lang");
    if (saved === "ja" || saved === "en") return saved;
    return (navigator.language || "ja").toLowerCase().startsWith("ja") ? "ja" : "en";
  }

  function parseStepFromHash(total) {
    const m = window.location.hash.match(/^#(\d+)$/);
    if (!m) return 0;
    const idx = parseInt(m[1], 10);
    return idx >= 0 && idx < total ? idx : 0;
  }

  let lang = detectLang();
  let currentStep = 0;

  function init() {
    const lab = window.LAB_DATA;
    if (!lab) return;
    currentStep = parseStepFromHash(lab.steps.length);

    document.getElementById("btn-ja").addEventListener("click", () => setLang("ja"));
    document.getElementById("btn-en").addEventListener("click", () => setLang("en"));
    document.getElementById("prev-btn").addEventListener("click", () => go(currentStep - 1));
    document.getElementById("next-btn").addEventListener("click", () => go(currentStep + 1));

    const menuBtn = document.getElementById("menu-btn");
    const sidebar = document.getElementById("sidebar");
    menuBtn.addEventListener("click", () => sidebar.classList.toggle("open"));

    window.addEventListener("hashchange", () => {
      const idx = parseStepFromHash(lab.steps.length);
      if (idx !== currentStep) {
        currentStep = idx;
        render();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.key === "ArrowRight" && currentStep < lab.steps.length - 1) go(currentStep + 1);
      if (e.key === "ArrowLeft" && currentStep > 0) go(currentStep - 1);
    });

    document.documentElement.lang = lang;
    render();
  }

  function setLang(next) {
    lang = next;
    localStorage.setItem("upuractice_lang", lang);
    document.documentElement.lang = lang;
    const url = new URL(window.location.href);
    url.searchParams.set("lang", lang);
    window.history.replaceState({}, "", url);
    render();
  }

  function go(idx) {
    const lab = window.LAB_DATA;
    if (idx < 0 || idx >= lab.steps.length) return;
    currentStep = idx;
    window.location.hash = `#${idx}`;
    document.getElementById("sidebar").classList.remove("open");
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function bindCopyButtons(container, t) {
    container.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.textContent = t.copy;
      btn.addEventListener("click", async () => {
        const targetId = btn.getAttribute("data-copy");
        const el = container.querySelector(`[data-copy-target="${targetId}"]`);
        const text = el ? el.innerText : btn.getAttribute("data-copy-raw") || "";
        try {
          await navigator.clipboard.writeText(text.trim());
          btn.textContent = t.copied;
          btn.classList.add("copied");
          setTimeout(() => {
            btn.textContent = t.copy;
            btn.classList.remove("copied");
          }, 1600);
        } catch (_) {
          // Fallback ignored
        }
      });
    });
  }

  function render() {
    const lab = window.LAB_DATA;
    const t = UI[lang];
    const total = lab.steps.length;
    const step = lab.steps[currentStep];

    document.title = `${lab.title[lang]} | upuractice`;
    document.getElementById("btn-ja").classList.toggle("active", lang === "ja");
    document.getElementById("btn-en").classList.toggle("active", lang === "en");
    document.getElementById("topbar-title").textContent = lab.title[lang];
    document.getElementById("back-labs").textContent = t.backToLabs;
    document.getElementById("back-labs").href = `../?lang=${lang}`;
    document.getElementById("menu-btn").textContent = t.menu;

    // Remaining time
    const remMin = lab.steps
      .slice(currentStep)
      .reduce((acc, s) => acc + (s.minutes || 0), 0);
    const pct = Math.round(((currentStep + 1) / total) * 100);
    document.getElementById("rem-time").textContent = t.remaining(Math.max(1, remMin));
    document.getElementById("progress-fill").style.width = `${pct}%`;

    // Sidebar steps
    const list = document.getElementById("step-list");
    list.innerHTML = "";
    lab.steps.forEach((s, i) => {
      const li = document.createElement("li");
      li.className =
        "step-item" +
        (i === currentStep ? " active" : "") +
        (i < currentStep ? " done" : "");
      li.innerHTML = `
        <span class="step-num">${i < currentStep ? "✓" : i + 1}</span>
        <span>${s.title[lang]}</span>
      `;
      li.addEventListener("click", () => go(i));
      list.appendChild(li);
    });

    // Main content
    document.getElementById("step-kicker").textContent = t.stepLabel(currentStep + 1, total);
    document.getElementById("step-title").textContent = step.title[lang];
    const body = document.getElementById("step-body");
    body.innerHTML = step.html[lang];
    body.querySelectorAll("table").forEach((tbl) => {
      const wrap = document.createElement("div");
      wrap.className = "table-scroll";
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    });
    bindCopyButtons(body, t);

    // Bottom navigation
    const prevBtn = document.getElementById("prev-btn");
    const nextBtn = document.getElementById("next-btn");
    prevBtn.textContent = t.prev;
    prevBtn.disabled = currentStep === 0;
    nextBtn.textContent = currentStep === total - 1 ? t.done : t.next;
    nextBtn.disabled = currentStep === total - 1;
    document.getElementById("nav-pos").textContent = t.stepLabel(currentStep + 1, total);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
