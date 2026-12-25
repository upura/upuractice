/* Catalog of all hands-on labs in upuractice.
   To add a new lab: create <slug>/index.html + <slug>/lab-data.js and add one entry below. */
window.UPURACTICE_CATALOG = [
  {
    slug: "kaggle-llm-starter-part1",
    updated: "2026-12-25",
    tags: ["Kaggle", "LLM", "Gemma", "Gemini", "Antigravity", "Data Science"],
    duration: { ja: "約 60 分", en: "~60 min" },
    level: { ja: "入門〜初級", en: "Beginner" },
    title: {
      ja: "Kaggle × LLM 入門（Part 1）：探索的データ分析（EDA）から Gemma 3 LoRA 学習・オフライン初提出まで",
      en: "Kaggle × LLM Starter (Part 1): From Exploratory Data Analysis (EDA) to Gemma 3 LoRA & First Offline Submission",
    },
    summary: {
      ja: "Kaggle の常設コンペ llm-classification-finetuning を題材に、データ取得・探索的データ分析（EDA）・交差検証（CV）から、オープンモデル Gemma 3 1B の LoRA ファインチューニングと Code Competition へのオフライン初提出までを体験します（任意で Gemini API によるベンチマークも紹介）。",
      en: "Using Kaggle's permanent llm-classification-finetuning competition, go step-by-step from data download, Exploratory Data Analysis (EDA), and Cross-Validation (CV) to fine-tuning Gemma 3 1B with LoRA and making your first offline Code Competition submission (with optional Gemini API benchmarking).",
    },
  },
  {
    slug: "kaggle-llm-starter-part2",
    updated: "2026-12-25",
    tags: ["Kaggle", "LLM", "Gemma", "Gemini", "Antigravity", "Data Science"],
    duration: { ja: "約 60 分", en: "~60 min" },
    level: { ja: "初級〜中級", en: "Beginner–Intermediate" },
    title: {
      ja: "Kaggle × LLM 入門（Part 2）：特徴量設計（LightGBM）・TTA・確率補正・アンサンブルでスコアを伸ばす",
      en: "Kaggle × LLM Starter (Part 2): Improving Scores with Feature Engineering (LightGBM), TTA, Calibration & Ensembling",
    },
    summary: {
      ja: "Part 1 の提出パイプラインを土台に、EDA の知見を活かした TF-IDF + LightGBM、LLM の分類定式化比較（次単語予測 vs 分類ヘッド）、テスト時データ拡張（A/B スワップ TTA）、確率のキャリブレーション補正、異種モデルアンサンブルを段階的に実践します。",
      en: "Building on Part 1's submission pipeline, improve your score step-by-step with EDA-driven TF-IDF + LightGBM features, next-token vs. classification-head LLM formulations, A/B Swap TTA, probability calibration, and heterogeneous ensembling.",
    },
  },
  {
    slug: "algorithm-optimization-agy",
    updated: "2026-12-08",
    tags: ["Antigravity", "AlphaEvolve", "Optimization", "Google Cloud"],
    duration: { ja: "約 60〜90 分", en: "~60–90 min" },
    level: { ja: "初級〜中級", en: "Beginner–Intermediate" },
    title: {
      ja: "エージェントでアルゴリズムを最適化する：Antigravity ハンズオン & AlphaEvolve 解説",
      en: "Optimizing Algorithms with Agents: Antigravity Hands-on & AlphaEvolve Overview",
    },
    summary: {
      ja: "評価関数を羅針盤に AI エージェントがコードを自律改善するループを、円詰め問題・巡回セールスマン問題（TSP）の 2 題で体験し、大規模進化的探索の AlphaEvolve とビジネス応用まで学びます。",
      en: "Experience evaluator-guided algorithmic optimization with Antigravity on Circle Packing and the Travelling Salesman Problem (TSP), learn exploration tips, and see how AlphaEvolve scales the loop.",
    },
  },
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
