/* Shared Portal Engine for upuractice */
(function () {
  const UI = {
    ja: {
      eyebrow: "HANDS-ON LABS",
      heroTitle: "upuractice",
      heroDesc:
        "AI エージェント・データサイエンス・クラウド開発を、手を動かしながら学べる実践ハンズオン集です。",
      allTag: "すべて",
      searchPlaceholder: "ハンズオンを検索...",
      startBtn: "ハンズオンを始める →",
      emptyMsg: "条件に一致するハンズオンが見つかりませんでした。",
      updated: "更新",
      authorLink: "upura.github.io",
    },
    en: {
      eyebrow: "HANDS-ON LABS",
      heroTitle: "upuractice",
      heroDesc:
        "Self-paced, hands-on labs for AI Agents, Data Science, and Cloud development.",
      allTag: "All",
      searchPlaceholder: "Search labs...",
      startBtn: "Start Lab →",
      emptyMsg: "No labs match your current filter.",
      updated: "Updated",
      authorLink: "upura.github.io",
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

  let lang = detectLang();
  let activeTag = "ALL";
  let query = "";

  function setLang(next) {
    lang = next;
    localStorage.setItem("upuractice_lang", lang);
    document.documentElement.lang = lang;
    const url = new URL(window.location.href);
    url.searchParams.set("lang", lang);
    window.history.replaceState({}, "", url);
    render();
  }

  function render() {
    const t = UI[lang];
    const labs = window.UPURACTICE_CATALOG || [];

    document.getElementById("btn-ja").classList.toggle("active", lang === "ja");
    document.getElementById("btn-en").classList.toggle("active", lang === "en");
    document.getElementById("eyebrow").textContent = t.eyebrow;
    document.getElementById("hero-title").textContent = t.heroTitle;
    document.getElementById("hero-desc").textContent = t.heroDesc;
    document.getElementById("search-input").placeholder = t.searchPlaceholder;

    // Collect unique tags
    const tagSet = new Set();
    labs.forEach((lab) => (lab.tags || []).forEach((tg) => tagSet.add(tg)));
    const tagWrap = document.getElementById("tag-filters");
    tagWrap.innerHTML = "";

    const allBtn = document.createElement("button");
    allBtn.className = "tag-pill" + (activeTag === "ALL" ? " active" : "");
    allBtn.textContent = t.allTag;
    allBtn.onclick = () => {
      activeTag = "ALL";
      render();
    };
    tagWrap.appendChild(allBtn);

    Array.from(tagSet).forEach((tg) => {
      const btn = document.createElement("button");
      btn.className = "tag-pill" + (activeTag === tg ? " active" : "");
      btn.textContent = tg;
      btn.onclick = () => {
        activeTag = tg;
        render();
      };
      tagWrap.appendChild(btn);
    });

    // Filter labs
    const q = query.trim().toLowerCase();
    const filtered = labs.filter((lab) => {
      const matchesTag = activeTag === "ALL" || (lab.tags || []).includes(activeTag);
      const title = (lab.title[lang] || "").toLowerCase();
      const desc = (lab.summary[lang] || "").toLowerCase();
      const tags = (lab.tags || []).join(" ").toLowerCase();
      const matchesQ = !q || title.includes(q) || desc.includes(q) || tags.includes(q);
      return matchesTag && matchesQ;
    });

    const grid = document.getElementById("lab-grid");
    grid.innerHTML = "";
    if (filtered.length === 0) {
      grid.innerHTML = `<p style="color:var(--text-muted);">${t.emptyMsg}</p>`;
      return;
    }

    filtered.forEach((lab) => {
      const card = document.createElement("article");
      card.className = "lab-card";
      const href = `./${lab.slug}/?lang=${lang}`;
      card.innerHTML = `
        <div class="lab-card-meta">
          <span class="lab-card-badge">${lab.duration[lang]}</span>
          <span>${lab.level[lang]}</span>
        </div>
        <h2><a href="${href}" style="color:inherit;">${lab.title[lang]}</a></h2>
        <p>${lab.summary[lang]}</p>
        <div class="lab-card-tags">
          ${(lab.tags || []).map((tg) => `<span class="mini-tag">${tg}</span>`).join("")}
        </div>
        <div class="lab-card-footer">
          <span style="font-size:12px;color:var(--text-muted);">${t.updated}: ${lab.updated}</span>
          <a class="lab-start-btn" href="${href}">${t.startBtn}</a>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btn-ja").addEventListener("click", () => setLang("ja"));
    document.getElementById("btn-en").addEventListener("click", () => setLang("en"));
    document.getElementById("search-input").addEventListener("input", (e) => {
      query = e.target.value;
      render();
    });
    document.documentElement.lang = lang;
    render();
  });
})();
