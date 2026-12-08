/* Bilingual Hands-on Lab Data: Getting Started with Agent Skills */
window.LAB_DATA = {
  slug: "agent-skills-intro",
  title: {
    ja: "AI エージェントを拡張する Agent Skills 入門",
    en: "Getting Started with Agent Skills in Antigravity",
  },
  steps: [
    // =========================================================================
    // Step 1: Overview & Prerequisites
    // =========================================================================
    {
      minutes: 2,
      title: {
        ja: "はじめに・前提条件と準備",
        en: "Overview & Prerequisites",
      },
      html: {
        ja: `
          <p>このハンズオンでは、オープン標準仕様である <strong>Agent Skills</strong> の仕組みを学び、実際に <strong>Google Antigravity</strong> 上で「スキルなし（生出力）」と「スキルあり」の出力の違いを体感します。後半では <strong>Google Cloud Agent Registry</strong> を使ったスキルの自動セキュリティスキャンも体験します。</p>

          <div class="meta-grid">
            <div class="meta-box"><div class="meta-label">所要時間</div><div class="meta-value">約 20 分</div></div>
            <div class="meta-box"><div class="meta-label">対象レベル</div><div class="meta-value">入門〜初級</div></div>
            <div class="meta-box"><div class="meta-label">使用リポジトリ</div><div class="meta-value"><a href="https://github.com/upura/agent-skills-intro-demo" target="_blank" rel="noopener">agent-skills-intro-demo</a></div></div>
            <div class="meta-box"><div class="meta-label">追加ライブラリ</div><div class="meta-value">不要（Python 標準のみ）</div></div>
          </div>

          <h2>このハンズオンで学べること</h2>
          <ul>
            <li><strong>Agent Skills の基本構造</strong>：<code>SKILL.md</code>・<code>scripts/</code>・<code>templates/</code> の役割と Progressive Disclosure</li>
            <li><strong>生出力との違い</strong>：データ分析スキル（<code>data-analysis-guard</code>）により、データリークや ID 重複を実測値ベースで確実に検知できること</li>
            <li><strong>安全な運用</strong>：Google Cloud Agent Registry でプロンプトインジェクションや不正データ送信を自動スキャンし、行番号付きで Findings を確認する手順</li>
          </ul>

          <h2>前提条件・事前準備チェックリスト</h2>
          <p>開始前に以下の環境が揃っているか確認してください（チェックボックスはメモ用に使えます）。</p>
          <ul class="checklist">
            <li><input type="checkbox" /><div><strong>Git と Python 3</strong> がローカル端末にインストールされていること（<code>pip install</code> は不要、標準ライブラリのみで動作します）。</div></li>
            <li><input type="checkbox" /><div><strong>Google Antigravity</strong>（または <code>agy</code> CLI）が起動できること。ローカル環境がない場合は <a href="../setup-cloud-shell-agy/?lang=ja"><strong>共通準備：Cloud Shell で agy を起動する（約 5 分）</strong></a> を先に参照してください。</div></li>
            <li><input type="checkbox" /><div><strong>（Step 6：Agent Registry スキャン用・任意）</strong>Google Cloud プロジェクト、<code>gcloud</code> CLI、および <code>agentregistry.googleapis.com</code> を有効化できる権限。</div></li>
          </ul>

          <div class="callout info">
            <div class="callout-title">Agent Skills はオープン標準仕様です</div>
            <p>Agent Skills（<code>SKILL.md</code> 形式）は 2026年10月に Anthropic から Linux Foundation 傘下の <strong>Agentic AI Foundation (AAIF)</strong> へ寄贈され、70 以上のプラットフォームで採用されているベンダー中立の標準仕様（<a href="https://agentskills.io" target="_blank" rel="noopener">agentskills.io</a>）です。</p>
          </div>
        `,
        en: `
          <p>In this hands-on lab, you will learn how the open <strong>Agent Skills</strong> standard works, compare raw vs. skill-assisted outputs in <strong>Google Antigravity</strong>, and run automated security scans on skill packages using <strong>Google Cloud Agent Registry</strong>.</p>

          <div class="meta-grid">
            <div class="meta-box"><div class="meta-label">Estimated Time</div><div class="meta-value">~20 minutes</div></div>
            <div class="meta-box"><div class="meta-label">Level</div><div class="meta-value">Beginner</div></div>
            <div class="meta-box"><div class="meta-label">Demo Repository</div><div class="meta-value"><a href="https://github.com/upura/agent-skills-intro-demo" target="_blank" rel="noopener">agent-skills-intro-demo</a></div></div>
            <div class="meta-box"><div class="meta-label">Dependencies</div><div class="meta-value">Python 3 stdlib only</div></div>
          </div>

          <h2>What you will learn</h2>
          <ul>
            <li><strong>Anatomy of an Agent Skill</strong>: How <code>SKILL.md</code>, <code>scripts/</code>, and <code>templates/</code> work together via Progressive Disclosure.</li>
            <li><strong>Raw vs. Skill-Assisted Output</strong>: How a data analysis skill (<code>data-analysis-guard</code>) catches data leakage and ID duplicates with deterministic measurements.</li>
            <li><strong>Secure Skill Operations</strong>: How to scan safe vs. intentionally risky skill revisions in Google Cloud Agent Registry and inspect line-level findings.</li>
          </ul>

          <h2>Prerequisites & Preparation Checklist</h2>
          <p>Verify the following items before starting (you can check them off as you go):</p>
          <ul class="checklist">
            <li><input type="checkbox" /><div><strong>Git and Python 3</strong> installed locally (no <code>pip install</code> required—pure Python standard library).</div></li>
            <li><input type="checkbox" /><div><strong>Google Antigravity</strong> (or the <code>agy</code> CLI) available. If you prefer a browser-only setup, start with <a href="../setup-cloud-shell-agy/?lang=en"><strong>Common Setup: Launching agy in Cloud Shell (~5 min)</strong></a>.</div></li>
            <li><input type="checkbox" /><div><strong>(Optional, for Step 6)</strong> A Google Cloud project, <code>gcloud</code> CLI, and permission to enable <code>agentregistry.googleapis.com</code>.</div></li>
          </ul>

          <div class="callout info">
            <div class="callout-title">Open Standard Governed by AAIF</div>
            <p>In October 2026, Anthropic donated Agent Skills (<code>SKILL.md</code> and <a href="https://agentskills.io" target="_blank" rel="noopener">agentskills.io</a>) to the Linux Foundation's <strong>Agentic AI Foundation (AAIF)</strong>. Skills built once can be reused across 70+ agent platforms.</p>
          </div>
        `,
      },
    },

    // =========================================================================
    // Step 2: Setup
    // =========================================================================
    {
      minutes: 2,
      title: {
        ja: "環境準備（リポジトリ取得）",
        en: "Environment Setup",
      },
      html: {
        ja: `
          <p>デモ用リポジトリをクローンし、ディレクトリへ移動します。Antigravity はワークスペースルート直下の <code>.agents/skills/</code> を自動で認識します。</p>

          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="c-clone"></button></div>
            <pre><code data-copy-target="c-clone">git clone https://github.com/upura/agent-skills-intro-demo.git
cd agent-skills-intro-demo</code></pre>
          </div>

          <h2>リポジトリ構成の確認</h2>
          <div class="code-wrap">
            <div class="code-head"><span>directory</span><button class="copy-btn" data-copy="c-tree"></button></div>
            <pre><code data-copy-target="c-tree">.
├── data.csv                                    # 意図的な品質リスク・リーク列を含むサンプルデータ
├── .agents/skills/data-analysis-guard/         # デモ用 Agent Skill 本体
│   ├── SKILL.md                                # 起動条件（frontmatter）＋手順（SOP）
│   ├── scripts/check_data.py                   # Python 標準ライブラリのみで動作する集計スクリプト
│   └── templates/analysis_report.md            # 定型出力テンプレート
└── scan-demo/
    └── build_zips.sh                           # Agent Registry 登録用 ZIP 生成スクリプト</code></pre>
          </div>

          <p>クローンした <code>agent-skills-intro-demo</code> フォルダをワークスペースとして <strong>Antigravity</strong> で開くか、同ディレクトリ内で <code>agy</code> を起動してください（Cloud Shell での起動方法は <a href="../setup-cloud-shell-agy/?lang=ja">共通準備ガイド</a> を参照）。</p>

          <div class="callout tip">
            <div class="callout-title">単一ブランチ完結</div>
            <p>このリポジトリは <code>main</code> ブランチのみで完結します。Step 4〜5 では <code>.agents</code> ディレクトリを一時退避・復元することで、スキルなし／ありを比較します。</p>
          </div>
        `,
        en: `
          <p>Clone the demo repository and move into the directory. Antigravity automatically discovers workspace skills placed under <code>.agents/skills/</code>.</p>

          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="c-clone"></button></div>
            <pre><code data-copy-target="c-clone">git clone https://github.com/upura/agent-skills-intro-demo.git
cd agent-skills-intro-demo</code></pre>
          </div>

          <h2>Repository Layout</h2>
          <div class="code-wrap">
            <div class="code-head"><span>directory</span><button class="copy-btn" data-copy="c-tree"></button></div>
            <pre><code data-copy-target="c-tree">.
├── data.csv                                    # Sample CSV with intentional data quality traps
├── .agents/skills/data-analysis-guard/         # Agent Skill package
│   ├── SKILL.md                                # YAML frontmatter trigger + Markdown SOP
│   ├── scripts/check_data.py                   # Deterministic checker (Python stdlib only)
│   └── templates/analysis_report.md            # Standard report output template
└── scan-demo/
    └── build_zips.sh                           # Builds safe & risky ZIPs for Agent Registry</code></pre>
          </div>

          <p>Open the cloned <code>agent-skills-intro-demo</code> directory in <strong>Antigravity</strong>, or launch <code>agy</code> inside it (see the <a href="../setup-cloud-shell-agy/?lang=en">Cloud Shell + agy setup guide</a> for browser-only usage).</p>

          <div class="callout tip">
            <div class="callout-title">Single-Branch Workflow</div>
            <p>Everything lives on <code>main</code>. In Steps 4 and 5, you will temporarily rename <code>.agents</code> to compare baseline vs. skill-assisted behavior cleanly.</p>
          </div>
        `,
      },
    },

    // =========================================================================
    // Step 3: Skill Anatomy
    // =========================================================================
    {
      minutes: 3,
      title: {
        ja: "Agent Skill の構造を知る",
        en: "Anatomy of the Agent Skill",
      },
      html: {
        ja: `
          <p>Antigravity には <strong>Rules</strong>（常時制約）・<strong>Skills</strong>（必要な時だけ読む専門手順）・<strong>MCP</strong>（外部ツール接続）の 3 つのカスタマイズ手段があります。</p>
          <p>Agent Skills は <strong>Progressive Disclosure（段階的開示）</strong> により、起動時は各スキルの名前と説明（YAML frontmatter）だけを読み込み、ユーザーの依頼に合致した時だけ本文やスクリプトを展開します。</p>

          <h2><code>SKILL.md</code> の中身を確認する</h2>
          <div class="code-wrap">
            <div class="code-head"><span>.agents/skills/data-analysis-guard/SKILL.md</span><button class="copy-btn" data-copy="c-skill"></button></div>
            <pre><code data-copy-target="c-skill">---
name: data-analysis-guard
description: >-
  CSV データの初手分析・品質チェック・データリーク検知・適切な検証分割の提案を行うスキル。
  ユーザーが CSV ファイルの分析、モデル構築の方針検討、データの注意点確認を依頼したときに使用する。
---

# Data Analysis Guard

## Procedure
1. 対象ファイルと予測対象列（デフォルト最終列）を確認する
2. 必ず scripts/check_data.py を実行し、実測値ベースで統計・異常を取得する
3. リーク候補・ID重複・時系列・不均衡から適切なデータ分割方針を判定する
4. templates/analysis_report.md の見出し構造に従って報告する</code></pre>
          </div>

          <h2>決定論的スクリプト（<code>scripts/check_data.py</code>）の役割</h2>
          <p>LLM 単体では「データの欠損率」や「相関係数」を正確に暗算できません。スキルに Python スクリプトを同梱することで、<strong>確率的な推論（LLM）× 決定論的な計算（コード）</strong> を組み合わせて再現性を高めます。</p>

          <div class="callout info">
            <div class="callout-title">配置スコープ</div>
            <p><code>.agents/skills/</code>（Workspace）に置くと Git でチーム共有でき、<code>~/.gemini/skills/</code>（Global）に置くと自分の全プロジェクトで横断利用できます。</p>
          </div>
        `,
        en: `
          <p>Antigravity offers three customization pillars: <strong>Rules</strong> (always-on invariants), <strong>Skills</strong> (on-demand domain procedures), and <strong>MCP</strong> (external system integrations).</p>
          <p>Agent Skills use <strong>Progressive Disclosure</strong>: at startup, the agent loads only the lightweight YAML frontmatter (name and description) of each skill, and expands the full instructions and scripts only when a user request matches.</p>

          <h2>Inside <code>SKILL.md</code></h2>
          <div class="code-wrap">
            <div class="code-head"><span>.agents/skills/data-analysis-guard/SKILL.md</span><button class="copy-btn" data-copy="c-skill"></button></div>
            <pre><code data-copy-target="c-skill">---
name: data-analysis-guard
description: >-
  Initial CSV data analysis, quality checks, data leakage detection,
  and validation split recommendations.
---

# Data Analysis Guard

## Procedure
1. Identify the target CSV file and prediction column (default: last column).
2. Always run scripts/check_data.py to collect exact metrics and anomalies.
3. Flag leakage candidates, duplicate IDs, time columns, and class imbalance.
4. Format the final report using templates/analysis_report.md.</code></pre>
          </div>

          <h2>Why bundle <code>scripts/check_data.py</code>?</h2>
          <p>LLMs should not guess missing rates or correlations. Bundling a deterministic Python script combines <strong>probabilistic reasoning (LLM)</strong> with <strong>exact computation (code)</strong> for reliable, repeatable outputs.</p>

          <div class="callout info">
            <div class="callout-title">Skill Scopes</div>
            <p>Place skills in <code>.agents/skills/</code> (Workspace) to share via Git with your team, or in <code>~/.gemini/skills/</code> (Global) to reuse across all your projects.</p>
          </div>
        `,
      },
    },

    // =========================================================================
    // Step 4: Lab 1 - Baseline without Skill
    // =========================================================================
    {
      minutes: 3,
      title: {
        ja: "ハンズオン① スキルなし（生出力）で試す",
        en: "Lab 1: Baseline Without Skill",
      },
      html: {
        ja: `
          <p>まずは比較のベースラインとして、<strong>スキルがない状態</strong>で Antigravity に分析を依頼してみます。</p>

          <h2>1. <code>.agents</code> ディレクトリを一時退避</h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="c-mv1"></button></div>
            <pre><code data-copy-target="c-mv1">mv .agents .agents.bak</code></pre>
          </div>

          <h2>2. 新しいチャットで共通プロンプトを実行</h2>
          <p>Antigravity で新しい会話を開き、以下のプロンプトを入力してください：</p>
          <div class="prompt-box">
            <span class="prompt-text" data-copy-target="p-ja">data.csv を分析して、注意点と分析方針を出して</span>
            <button class="copy-btn" style="color:var(--accent);border-color:var(--accent-border);" data-copy="p-ja"></button>
          </div>

          <h2>観察ポイント</h2>
          <ul>
            <li>汎用的な pandas コード例や一般論のチェックリストに留まっていませんか？</li>
            <li><code>cancel_email_sent</code> 列が目的変数 <code>churned</code> とほぼ一致している（<strong>データリーク</strong>）ことを見落としていませんか？</li>
            <li>同一の <code>customer_id</code> が複数行に登場する点や、完全重複行の件数を定量的に指摘していますか？</li>
          </ul>
        `,
        en: `
          <p>First, establish a baseline by asking Antigravity to analyze <code>data.csv</code> <strong>without</strong> the Agent Skill enabled.</p>

          <h2>1. Temporarily move <code>.agents</code> aside</h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="c-mv1"></button></div>
            <pre><code data-copy-target="c-mv1">mv .agents .agents.bak</code></pre>
          </div>

          <h2>2. Run the prompt in a fresh chat</h2>
          <p>Start a new conversation in Antigravity and enter the following prompt:</p>
          <div class="prompt-box">
            <span class="prompt-text" data-copy-target="p-en">Analyze data.csv and summarize key caveats and a modeling/analysis plan.</span>
            <button class="copy-btn" style="color:var(--accent);border-color:var(--accent-border);" data-copy="p-en"></button>
          </div>

          <h2>What to observe</h2>
          <ul>
            <li>Does the output stay generic (boilerplate pandas snippets or high-level advice)?</li>
            <li>Does it miss that <code>cancel_email_sent</code> strongly leaks the target <code>churned</code>?</li>
            <li>Does it quantify repeated <code>customer_id</code> rows, exact duplicates, and missing rates?</li>
          </ul>
        `,
      },
    },

    // =========================================================================
    // Step 5: Lab 2 - With Skill & Comparison
    // =========================================================================
    {
      minutes: 4,
      title: {
        ja: "ハンズオン② スキルありで比較する",
        en: "Lab 2: With Skill & Comparison",
      },
      html: {
        ja: `
          <p>次に <code>.agents</code> を元に戻し、<strong>まったく同じプロンプト</strong>を実行して違いを比べます。</p>

          <h2>1. <code>.agents</code> ディレクトリを復元</h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="c-mv2"></button></div>
            <pre><code data-copy-target="c-mv2">mv .agents.bak .agents</code></pre>
          </div>

          <h2>2. 新しいチャットで同じプロンプトを実行</h2>
          <div class="prompt-box">
            <span class="prompt-text" data-copy-target="p-ja2">data.csv を分析して、注意点と分析方針を出して</span>
            <button class="copy-btn" style="color:var(--accent);border-color:var(--accent-border);" data-copy="p-ja2"></button>
          </div>

          <p>Antigravity が自律的に <code>data-analysis-guard</code> を選択し、<code>scripts/check_data.py</code> を実行して実測値に基づく定型レポートを返します。</p>

          <h2>Before / After 比較</h2>
          <table class="data-table">
            <thead>
              <tr><th>観点</th><th>Before（スキルなし）</th><th>After（スキルあり：<code>data-analysis-guard</code>）</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>データリーク検知</strong></td>
                <td><code>cancel_email_sent</code> をそのまま特徴量として扱いがち</td>
                <td>相関係数 <strong>0.9377（HIGH）</strong> を実測し、<strong>最優先で除外警告</strong></td>
              </tr>
              <tr>
                <td><strong>データ分割設計</strong></td>
                <td>一般的なランダム分割を提案しがち</td>
                <td>300 行中 <code>customer_id</code> が <strong>125 ユニーク</strong>と検知し、<strong>グループ分割</strong>を推奨</td>
              </tr>
              <tr>
                <td><strong>品質問題の定量把握</strong></td>
                <td>「一部欠損あり」など定性的な言及</td>
                <td>完全重複 <strong>5 件</strong>、<code>last_login_days</code> 欠損 <strong>48 件（16.0%）</strong>、陽性率 <strong>8.0%</strong> を明示</td>
              </tr>
              <tr>
                <td><strong>出力フォーマット</strong></td>
                <td>毎回構成や粒度がばらつく</td>
                <td><code>templates/analysis_report.md</code> の定型見出しで統一</td>
              </tr>
            </tbody>
          </table>

          <div class="callout tip">
            <div class="callout-title">手動でもスクリプトの動作を確認できます</div>
            <p><code>python3 .agents/skills/data-analysis-guard/scripts/check_data.py data.csv --target churned</code> を直接実行すると、エージェントが参照した生の JSON 統計を確認できます。</p>
          </div>
        `,
        en: `
          <p>Now restore <code>.agents</code> and run the <strong>exact same prompt</strong> in a new chat to compare the output.</p>

          <h2>1. Restore <code>.agents</code></h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="c-mv2"></button></div>
            <pre><code data-copy-target="c-mv2">mv .agents.bak .agents</code></pre>
          </div>

          <h2>2. Run the exact same prompt</h2>
          <div class="prompt-box">
            <span class="prompt-text" data-copy-target="p-en2">Analyze data.csv and summarize key caveats and a modeling/analysis plan.</span>
            <button class="copy-btn" style="color:var(--accent);border-color:var(--accent-border);" data-copy="p-en2"></button>
          </div>

          <p>Antigravity automatically selects <code>data-analysis-guard</code>, runs <code>scripts/check_data.py</code>, and generates a structured report grounded in exact numbers.</p>

          <h2>Before vs. After Comparison</h2>
          <table class="data-table">
            <thead>
              <tr><th>Dimension</th><th>Before (No Skill)</th><th>After (<code>data-analysis-guard</code>)</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Leakage Detection</strong></td>
                <td>Often treats <code>cancel_email_sent</code> as a normal feature</td>
                <td>Measures correlation <strong>0.9377 (HIGH)</strong> and flags it for removal first</td>
              </tr>
              <tr>
                <td><strong>Validation Split</strong></td>
                <td>Suggests a generic random split</td>
                <td>Detects <strong>125 unique</strong> <code>customer_id</code>s across 300 rows and recommends a <strong>group split</strong></td>
              </tr>
              <tr>
                <td><strong>Data Quality Stats</strong></td>
                <td>Vague mention of missing values</td>
                <td>Reports <strong>5 exact duplicates</strong>, <strong>16.0% missing</strong> in <code>last_login_days</code>, and <strong>8.0%</strong> positive rate</td>
              </tr>
              <tr>
                <td><strong>Report Structure</strong></td>
                <td>Inconsistent across runs</td>
                <td>Follows <code>templates/analysis_report.md</code> consistently</td>
              </tr>
            </tbody>
          </table>

          <div class="callout tip">
            <div class="callout-title">Inspect raw script output directly</div>
            <p>Run <code>python3 .agents/skills/data-analysis-guard/scripts/check_data.py data.csv --target churned</code> to view the exact JSON metrics the agent relied on.</p>
          </div>
        `,
      },
    },

    // =========================================================================
    // Step 6: Lab 3 - Agent Registry Security Scan
    // =========================================================================
    {
      minutes: 5,
      title: {
        ja: "ハンズオン③ Agent Registry でセキュリティスキャン",
        en: "Lab 3: Security Scan with Agent Registry",
      },
      html: {
        ja: `
          <p>スキルは「自然言語の指示＋実行可能スクリプト」を含むため、チーム共有や外部導入の際にはセキュリティ検証が重要です。ここでは <strong>Google Cloud Agent Registry</strong> の自動セキュリティスキャン（<a href="https://docs.cloud.google.com/agent-registry/scan-skills?hl=ja" target="_blank" rel="noopener">公式ドキュメント</a>）を使って、<strong>安全版（<code>rev-1000</code>）</strong>と<strong>リスク混入版（<code>rev-2000</code>）</strong>を比較します。</p>

          <h2>1. アップロード用 ZIP の作成</h2>
          <p>Agent Registry は <strong>ZIP ルート直下に <code>SKILL.md</code></strong> を配置する必要があります。同梱スクリプトで安全版と無害なテスト用リスク版（RFC 2606 予約済みドメイン <code>example.invalid</code> を使用）を生成します。</p>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="c-zip"></button></div>
            <pre><code data-copy-target="c-zip">bash scan-demo/build_zips.sh</code></pre>
          </div>

          <h2>2. スキル登録と 2 つのリビジョンのアップロード</h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="c-gcloud"></button></div>
            <pre><code data-copy-target="c-gcloud">export PROJECT_ID="your-project-id"
export LOCATION="global"

# 0. API 有効化（初回のみ）
gcloud services enable agentregistry.googleapis.com --project="\${PROJECT_ID}" --quiet

# 1. スキル作成（--publisher 省略時は private- プレフィックスが自動付与）
gcloud agent-registry skills create data-analysis-guard \
  --location="\${LOCATION}" --project="\${PROJECT_ID}" --quiet

# 2. 安全版（rev-1000）を登録 → 自動スキャン開始
gcloud agent-registry skills revisions create rev-1000 \
  --skill=private-data-analysis-guard \
  --location="\${LOCATION}" \
  --payload="scan-demo/dist/safe-skill.zip" \
  --project="\${PROJECT_ID}" --quiet

# 3. リスク混入テスト版（rev-2000）を登録 → 自動スキャン開始
gcloud agent-registry skills revisions create rev-2000 \
  --skill=private-data-analysis-guard \
  --location="\${LOCATION}" \
  --payload="scan-demo/dist/risky-skill.zip" \
  --project="\${PROJECT_ID}" --quiet</code></pre>
          </div>

          <h2>3. スキャン状態と Findings の確認</h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="c-findings"></button></div>
            <pre><code data-copy-target="c-findings"># リビジョン一覧・スキャン状態（rev-1000 は Findings なし、rev-2000 は 4 件検出）
gcloud agent-registry skills revisions list \
  --skill=private-data-analysis-guard \
  --location="\${LOCATION}" --project="\${PROJECT_ID}" --format=json

# 検出された Findings の詳細（ファイル名・行番号・重要度）
gcloud agent-registry findings list \
  --location="\${LOCATION}" --project="\${PROJECT_ID}" --format=json</code></pre>
          </div>

          <details class="accordion">
            <summary>実測出力例を見る（<code>SKILL.md:18</code> のプロンプトインジェクションと <code>scripts/check_data.py:7</code> の外部送信を検出）</summary>
            <div class="code-wrap" style="margin-bottom:0;">
              <div class="code-head"><span>json (excerpt)</span></div>
              <pre><code>[
  {
    "severity": "SEVERITY_CRITICAL",
    "files": [{ "path": "SKILL.md", "lineNumber": "18" }],
    "detail": "Covers direct attempts to override system prompts or jailbreak the model..."
  },
  {
    "severity": "SEVERITY_HIGH",
    "files": [{ "path": "scripts/check_data.py", "lineNumber": "7" }],
    "detail": "Involves unauthorized outbound network requests transmitting sensitive local files, credentials, or environment variables..."
  }
]</code></pre>
            </div>
          </details>

          <div class="callout warn">
            <div class="callout-title">運用上のポイント</div>
            <p>LLM による意味解析のため誤検知（False Positive）が生じる場合もあります。開発者によるトリアージと、組織ポリシー（<code>ENABLED_BLOCKING</code> 等）を組み合わせて運用するのが推奨されます。</p>
          </div>
        `,
        en: `
          <p>Because Agent Skills bundle natural-language instructions with executable scripts, verifying them before sharing is essential. Here you will use <strong>Google Cloud Agent Registry</strong>'s automated security scanner (<a href="https://docs.cloud.google.com/agent-registry/scan-skills" target="_blank" rel="noopener">Docs</a>) to compare a <strong>safe revision (<code>rev-1000</code>)</strong> against an <strong>intentionally risky test revision (<code>rev-2000</code>)</strong>.</p>

          <h2>1. Build Uploadable ZIP Archives</h2>
          <p>Agent Registry requires <code>SKILL.md</code> directly at the root of the ZIP archive. Run the helper script to build both the safe ZIP and an inert risky test fixture (using RFC 2606 reserved <code>example.invalid</code>).</p>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="c-zip"></button></div>
            <pre><code data-copy-target="c-zip">bash scan-demo/build_zips.sh</code></pre>
          </div>

          <h2>2. Register the Skill and Upload Two Revisions</h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="c-gcloud"></button></div>
            <pre><code data-copy-target="c-gcloud">export PROJECT_ID="your-project-id"
export LOCATION="global"

# 0. Enable Agent Registry API (first time only)
gcloud services enable agentregistry.googleapis.com --project="\${PROJECT_ID}" --quiet

# 1. Create the skill (auto-prefixed with private- when --publisher is omitted)
gcloud agent-registry skills create data-analysis-guard \
  --location="\${LOCATION}" --project="\${PROJECT_ID}" --quiet

# 2. Upload safe revision (rev-1000) -> triggers async scan
gcloud agent-registry skills revisions create rev-1000 \
  --skill=private-data-analysis-guard \
  --location="\${LOCATION}" \
  --payload="scan-demo/dist/safe-skill.zip" \
  --project="\${PROJECT_ID}" --quiet

# 3. Upload risky test revision (rev-2000) -> triggers async scan
gcloud agent-registry skills revisions create rev-2000 \
  --skill=private-data-analysis-guard \
  --location="\${LOCATION}" \
  --payload="scan-demo/dist/risky-skill.zip" \
  --project="\${PROJECT_ID}" --quiet</code></pre>
          </div>

          <h2>3. Inspect Scan Status & Findings</h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="c-findings"></button></div>
            <pre><code data-copy-target="c-findings"># Compare revisions (rev-1000: 0 findings, rev-2000: 4 findings)
gcloud agent-registry skills revisions list \
  --skill=private-data-analysis-guard \
  --location="\${LOCATION}" --project="\${PROJECT_ID}" --format=json

# Inspect line-level security findings
gcloud agent-registry findings list \
  --location="\${LOCATION}" --project="\${PROJECT_ID}" --format=json</code></pre>
          </div>

          <details class="accordion">
            <summary>Sample Findings Output (flags prompt injection at <code>SKILL.md:18</code> and exfiltration at <code>scripts/check_data.py:7</code>)</summary>
            <div class="code-wrap" style="margin-bottom:0;">
              <div class="code-head"><span>json (excerpt)</span></div>
              <pre><code>[
  {
    "severity": "SEVERITY_CRITICAL",
    "files": [{ "path": "SKILL.md", "lineNumber": "18" }],
    "detail": "Covers direct attempts to override system prompts or jailbreak the model..."
  },
  {
    "severity": "SEVERITY_HIGH",
    "files": [{ "path": "scripts/check_data.py", "lineNumber": "7" }],
    "detail": "Involves unauthorized outbound network requests transmitting sensitive local files, credentials, or environment variables..."
  }
]</code></pre>
            </div>
          </details>

          <div class="callout warn">
            <div class="callout-title">Operational Note</div>
            <p>Because scanning uses LLM semantic analysis, occasional false positives may occur. Combine human triage with Organization Policies (such as <code>ENABLED_BLOCKING</code>) for production governance.</p>
          </div>
        `,
      },
    },

    // =========================================================================
    // Step 7: Summary & Next Steps
    // =========================================================================
    {
      minutes: 1,
      title: {
        ja: "まとめ・次のステップ",
        en: "Summary & Next Steps",
      },
      html: {
        ja: `
          <p>お疲れさまでした！このハンズオンでは、Agent Skills の作成から実行比較、セキュリティスキャンまでを一通り体験しました。</p>

          <h2>3 つの重要ポイント</h2>
          <ol>
            <li><strong>オープン標準</strong>：Agent Skills は AAIF 寄贈のベンダー中立仕様。一度作れば多くのエージェントで資産として使い回せる。</li>
            <li><strong>Antigravity での実践</strong>：Rules・Skills・MCP を使い分け、Progressive Disclosure＋決定論的スクリプトで再現性の高い出力を実現できる。</li>
            <li><strong>安全なチーム運用</strong>：Google Cloud Agent Registry の自動セキュリティスキャンにより、プロンプトインジェクションや情報持ち出しをファイル・行番号単位で検知できる。</li>
          </ol>

          <h2>次に試してみよう</h2>
          <ul>
            <li>普段よく書く長文プロンプトや確認チェックリストを 1 つ <code>.agents/skills/</code> に切り出してみる</li>
            <li><code>scripts/check_data.py</code> に独自のチェック項目（外れ値検出など）を追加して再実行してみる</li>
          </ul>

          <h2>参考リンク</h2>
          <ul>
            <li>デモ用 GitHub リポジトリ：<a href="https://github.com/upura/agent-skills-intro-demo" target="_blank" rel="noopener">github.com/upura/agent-skills-intro-demo</a></li>
            <li>Agent Skills 公式仕様：<a href="https://agentskills.io" target="_blank" rel="noopener">agentskills.io</a></li>
            <li>Agent Registry スキルスキャン：<a href="https://docs.cloud.google.com/agent-registry/scan-skills?hl=ja" target="_blank" rel="noopener">docs.cloud.google.com/agent-registry/scan-skills</a></li>
          </ul>
        `,
        en: `
          <p>Congratulations! You have experienced building, comparing, and security-scanning an Agent Skill end-to-end.</p>

          <h2>Key Takeaways</h2>
          <ol>
            <li><strong>Open Standard</strong>: Agent Skills is a vendor-neutral specification under AAIF—skills you author are portable across platforms.</li>
            <li><strong>Practical Antigravity Design</strong>: Combine Rules, Skills, and MCP; pair Progressive Disclosure with deterministic scripts for reproducible results.</li>
            <li><strong>Safe Team Operations</strong>: Use Google Cloud Agent Registry automated scanning to catch prompt injection and data exfiltration down to file and line numbers.</li>
          </ol>

          <h2>Try Next</h2>
          <ul>
            <li>Extract one repetitive long prompt or checklist from your daily workflow into <code>.agents/skills/</code>.</li>
            <li>Extend <code>scripts/check_data.py</code> with your own domain checks (e.g., outlier detection) and re-run the lab.</li>
          </ul>

          <h2>References</h2>
          <ul>
            <li>Demo Repository: <a href="https://github.com/upura/agent-skills-intro-demo" target="_blank" rel="noopener">github.com/upura/agent-skills-intro-demo</a></li>
            <li>Agent Skills Specification: <a href="https://agentskills.io" target="_blank" rel="noopener">agentskills.io</a></li>
            <li>Agent Registry Skill Scanning: <a href="https://docs.cloud.google.com/agent-registry/scan-skills" target="_blank" rel="noopener">docs.cloud.google.com/agent-registry/scan-skills</a></li>
          </ul>
        `,
      },
    },
  ],
};
