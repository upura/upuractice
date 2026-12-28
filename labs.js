/* Catalog of all hands-on labs in upuractice.
   To add a new lab: create <slug>/index.html + <slug>/lab-data.js and add one entry below. */
window.UPURACTICE_CATALOG = [
  {
    slug: "kaggle-llm-starter-part1",
    updated: "2026-12-28",
    tags: ["Kaggle", "LLM", "Gemma", "Gemini", "Antigravity", "Data Science"],
    duration: { ja: "約 60 分", en: "~60 min" },
    level: { ja: "入門〜初級", en: "Beginner" },
    title: {
      ja: "Kaggle × LLM 入門（Part 1）：探索的データ分析（EDA）から Gemma 3 LoRA 学習・オフライン初提出まで",
      en: "Kaggle × LLM Starter (Part 1): From Exploratory Data Analysis (EDA) to Gemma 3 LoRA & First Offline Submission",
    },
    summary: {
      ja: "Kaggle の常設コンペ llm-classification-finetuning を題材に、データ取得・探索的データ分析（EDA）・交差検証（CV）から、オープンモデル Gemma 3 1B の LoRA ファインチューニングと Code Competition へのオフライン初提出までを進めます（任意で Gemini API による参考実験も紹介）。",
      en: "Using Kaggle's permanent llm-classification-finetuning competition, walk through data download, Exploratory Data Analysis (EDA), Cross-Validation (CV), Gemma 3 1B LoRA fine-tuning, and your first offline Code Competition submission (plus optional Gemini API benchmarks).",
    },
  },
  {
    slug: "kaggle-llm-starter-part2",
    updated: "2026-12-28",
    tags: ["Kaggle", "LLM", "Gemma", "Gemini", "Antigravity", "Data Science"],
    duration: { ja: "約 60 分", en: "~60 min" },
    level: { ja: "初級〜中級", en: "Beginner–Intermediate" },
    title: {
      ja: "Kaggle × LLM 入門（Part 2）：特徴量設計（LightGBM）・TTA・確率補正・アンサンブルでスコアを伸ばす",
      en: "Kaggle × LLM Starter (Part 2): Improving Scores with Feature Engineering (LightGBM), TTA, Calibration & Ensembling",
    },
    summary: {
      ja: "Part 1 の提出パイプラインをもとに、TF-IDF と LightGBM による特徴量設計、LLM の分類方式の比較（次単語予測 vs 分類ヘッド）、A/B スワップ TTA、確率補正、異種モデルの重み付き平均（アンサンブル）に取り組みます。",
      en: "Building on Part 1's submission pipeline, work through TF-IDF + LightGBM feature engineering, next-token vs. classification-head LLM setups, A/B Swap TTA, probability calibration, and weighted-average ensembling across model families.",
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
