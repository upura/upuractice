/* Catalog of all hands-on labs in upuractice.
   To add a new lab: create <slug>/index.html + <slug>/lab-data.js and add one entry below. */
window.UPURACTICE_CATALOG = [
  {
    slug: "agent-skills-intro",
    updated: "2026-12-08",
    tags: ["Agent Skills", "Antigravity", "Google Cloud", "Security"],
    duration: { ja: "約 20 分", en: "~20 min" },
    level: { ja: "入門〜初級", en: "Beginner" },
    title: {
      ja: "AI エージェントを拡張する Agent Skills 入門",
      en: "Getting Started with Agent Skills in Antigravity",
    },
    summary: {
      ja: "オープン標準 Agent Skills の仕組みを学び、データ分析スキルによる生出力との比較と、Google Cloud Agent Registry でのセキュリティスキャンを体験します。",
      en: "Learn the open Agent Skills standard, compare raw vs. skill-assisted data analysis in Antigravity, and run automated security scans with Google Cloud Agent Registry.",
    },
  },
  {
    slug: "setup-cloud-shell-agy",
    updated: "2026-12-08",
    tags: ["Setup", "Cloud Shell", "Antigravity"],
    duration: { ja: "約 5 分", en: "~5 min" },
    level: { ja: "共通準備", en: "Common Setup" },
    title: {
      ja: "共通準備：Google Cloud Shell で Antigravity CLI (agy) を起動する",
      en: "Common Setup: Launching Antigravity CLI (agy) in Cloud Shell",
    },
    summary: {
      ja: "ローカル環境構築なしで、ブラウザ上の Google Cloud Shell から Antigravity CLI（agy）をインストール・認証・起動するための共通ガイドです。",
      en: "A reusable browser-only setup guide for installing, authenticating, and launching Antigravity CLI (agy) in Google Cloud Shell across labs.",
    },
  },
];
