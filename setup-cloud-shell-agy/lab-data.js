/* Common Setup Guide: Launching Antigravity CLI (agy) in Google Cloud Shell */
window.LAB_DATA = {
  slug: "setup-cloud-shell-agy",
  title: {
    ja: "共通準備：Google Cloud Shell で Antigravity CLI (agy) を起動する",
    en: "Common Setup: Launching Antigravity CLI (agy) in Cloud Shell",
  },
  steps: [
    // =========================================================================
    // Step 1: Overview
    // =========================================================================
    {
      minutes: 1,
      title: {
        ja: "はじめに・前提条件",
        en: "Overview & Prerequisites",
      },
      html: {
        ja: `
          <p>このガイドでは、ローカル PC にツールをインストールせずに <strong>Google Cloud Shell</strong> 上で <strong>Antigravity CLI（<code>agy</code>）</strong> をセットアップ・起動する共通手順をまとめます。<code>upuractice</code> の各ハンズオンから共通の環境準備として参照できます。</p>

          <div class="meta-grid">
            <div class="meta-box"><div class="meta-label">所要時間</div><div class="meta-value">約 5 分</div></div>
            <div class="meta-box"><div class="meta-label">対象</div><div class="meta-value">全ハンズオン共通</div></div>
            <div class="meta-box"><div class="meta-label">実行環境</div><div class="meta-value">Google Cloud Shell</div></div>
            <div class="meta-box"><div class="meta-label">ローカル設定</div><div class="meta-value">ブラウザのみで完結</div></div>
          </div>

          <h2>事前準備チェックリスト</h2>
          <ul class="checklist">
            <li><input type="checkbox" /><div><strong>Google アカウント</strong> で <a href="https://shell.cloud.google.com/" target="_blank" rel="noopener">Google Cloud Shell</a> にアクセスできること。</div></li>
            <li><input type="checkbox" /><div>（GCP API を使うハンズオンの場合）操作対象の <strong>Google Cloud プロジェクト</strong> が用意されていること。</div></li>
          </ul>

          <div class="callout info">
            <div class="callout-title">Cloud Shell を使うメリット</div>
            <p>Git・Python 3・<code>gcloud</code> CLI があらかじめ入っており、ブラウザだけでどの端末からでも同じハンズオン環境を再現できます。ホームディレクトリ（<code>$HOME</code>）は永続化されます。</p>
          </div>
        `,
        en: `
          <p>This reusable setup guide walks through installing and launching the <strong>Google Antigravity CLI (<code>agy</code>)</strong> inside <strong>Google Cloud Shell</strong>—no local installation required. Use it as a shared starting point across <code>upuractice</code> labs.</p>

          <div class="meta-grid">
            <div class="meta-box"><div class="meta-label">Estimated Time</div><div class="meta-value">~5 minutes</div></div>
            <div class="meta-box"><div class="meta-label">Applies To</div><div class="meta-value">All upuractice labs</div></div>
            <div class="meta-box"><div class="meta-label">Environment</div><div class="meta-value">Google Cloud Shell</div></div>
            <div class="meta-box"><div class="meta-label">Local Setup</div><div class="meta-value">Browser only</div></div>
          </div>

          <h2>Checklist</h2>
          <ul class="checklist">
            <li><input type="checkbox" /><div>A <strong>Google account</strong> with access to <a href="https://shell.cloud.google.com/" target="_blank" rel="noopener">Google Cloud Shell</a>.</div></li>
            <li><input type="checkbox" /><div>(For labs using GCP APIs) A target <strong>Google Cloud project</strong>.</div></li>
          </ul>

          <div class="callout info">
            <div class="callout-title">Why Cloud Shell?</div>
            <p>Git, Python 3, and <code>gcloud</code> come pre-installed, and your <code>$HOME</code> directory persists across sessions—giving every participant an identical browser-based workspace.</p>
          </div>
        `,
      },
    },

    // =========================================================================
    // Step 2: Open Cloud Shell & Install agy
    // =========================================================================
    {
      minutes: 2,
      title: {
        ja: "Cloud Shell の起動と agy のインストール",
        en: "Open Cloud Shell & Install agy",
      },
      html: {
        ja: `
          <h2>1. Cloud Shell を開く</h2>
          <p>ブラウザで <a href="https://shell.cloud.google.com/" target="_blank" rel="noopener">https://shell.cloud.google.com/</a> を開くか、Google Cloud Console 右上の <strong>Cloud Shell をアクティブにする（<code>&gt;_</code>）</strong> ボタンをクリックします。</p>

          <h2>2. <code>agy</code> の有無を確認し、未導入ならインストール</h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="cs-install"></button></div>
            <pre><code data-copy-target="cs-install"># すでに導入済みか確認
which agy || curl -fsSL https://antigravity.google/cli/install.sh | bash</code></pre>
          </div>

          <h2>3. <code>PATH</code> を反映してバージョン確認</h2>
          <p>バイナリは通常 <code>~/.local/bin/agy</code> に配置されます。初回のみ <code>PATH</code> を読み込み直します：</p>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="cs-path"></button></div>
            <pre><code data-copy-target="cs-path">export PATH="$HOME/.local/bin:$PATH"
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
agy --version</code></pre>
          </div>
        `,
        en: `
          <h2>1. Launch Cloud Shell</h2>
          <p>Open <a href="https://shell.cloud.google.com/" target="_blank" rel="noopener">https://shell.cloud.google.com/</a> or click the <strong>Activate Cloud Shell (<code>&gt;_</code>)</strong> icon in the top-right bar of the Google Cloud Console.</p>

          <h2>2. Check for <code>agy</code> and install if missing</h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="cs-install"></button></div>
            <pre><code data-copy-target="cs-install"># Install if not already available
which agy || curl -fsSL https://antigravity.google/cli/install.sh | bash</code></pre>
          </div>

          <h2>3. Ensure <code>~/.local/bin</code> is in <code>PATH</code></h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="cs-path"></button></div>
            <pre><code data-copy-target="cs-path">export PATH="$HOME/.local/bin:$PATH"
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
agy --version</code></pre>
          </div>
        `,
      },
    },

    // =========================================================================
    // Step 3: Authenticate & GCP Project Context
    // =========================================================================
    {
      minutes: 1,
      title: {
        ja: "初回サインインと GCP プロジェクト設定",
        en: "Sign In & Configure GCP Project",
      },
      html: {
        ja: `
          <h2>1. 作業ディレクトリで <code>agy</code> を起動</h2>
          <p>ハンズオン対象のリポジトリをクローンしたフォルダへ移動してから起動します（ワークスペース直下の <code>.agents/skills/</code> を自動認識するため）：</p>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="cs-run"></button></div>
            <pre><code data-copy-target="cs-run">cd your-lab-directory
agy</code></pre>
          </div>
          <p>初回起動時はリモートターミナル用の認証 URL が表示されます。リンクをブラウザで開いて Google アカウントでログインすると、対話型の TUI が起動します。</p>

          <h2>2. （任意）Google Cloud プロジェクトを設定</h2>
          <p>Agent Registry などの GCP API を併用するハンズオンでは、アクティブなプロジェクトを設定しておきます：</p>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="cs-gcp"></button></div>
            <pre><code data-copy-target="cs-gcp">export PROJECT_ID="your-project-id"
gcloud config set project "\${PROJECT_ID}"</code></pre>
          </div>
        `,
        en: `
          <h2>1. Launch <code>agy</code> from your lab workspace</h2>
          <p>Always run <code>agy</code> from the root of the cloned lab repository so workspace skills under <code>.agents/skills/</code> are discovered automatically:</p>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="cs-run"></button></div>
            <pre><code data-copy-target="cs-run">cd your-lab-directory
agy</code></pre>
          </div>
          <p>On first launch in Cloud Shell, <code>agy</code> prints a sign-in URL. Open it in your browser to authenticate with your Google account.</p>

          <h2>2. (Optional) Set your active Google Cloud project</h2>
          <p>For labs that invoke GCP APIs (such as Agent Registry), set your project ID:</p>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="cs-gcp"></button></div>
            <pre><code data-copy-target="cs-gcp">export PROJECT_ID="your-project-id"
gcloud config set project "\${PROJECT_ID}"</code></pre>
          </div>
        `,
      },
    },

    // =========================================================================
    // Step 4: Quick Usage & Next Lab
    // =========================================================================
    {
      minutes: 1,
      title: {
        ja: "基本操作とハンズオンへ進む",
        en: "Quick Usage & Continue to a Lab",
      },
      html: {
        ja: `
          <h2>よく使う起動モード</h2>
          <ul>
            <li><strong>対話モード（TUI）</strong>：<code>agy</code> を実行してチャット形式で対話する</li>
            <li><strong>ワンショット実行</strong>：スクリプトや検証で 1 回だけプロンプトを投げる場合：
              <div class="code-wrap">
                <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="cs-one"></button></div>
                <pre><code data-copy-target="cs-one">agy -p "このディレクトリの構成を要約して"</code></pre>
              </div>
            </li>
          </ul>

          <div class="callout tip">
            <div class="callout-title">準備完了！ハンズオンを始めましょう</div>
            <p>
              <a href="../agent-skills-intro/?lang=ja"><strong>AI エージェントを拡張する Agent Skills 入門 →</strong></a><br />
              または <a href="../?lang=ja">upuractice ハンズオン一覧へ戻る</a>
            </p>
          </div>
        `,
        en: `
          <h2>Common Ways to Run <code>agy</code></h2>
          <ul>
            <li><strong>Interactive TUI</strong>: Run <code>agy</code> to start an interactive session in the current workspace.</li>
            <li><strong>Single-Prompt (Headless) Mode</strong>: Run one prompt directly from the shell:
              <div class="code-wrap">
                <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="cs-one"></button></div>
                <pre><code data-copy-target="cs-one">agy -p "Summarize the files in this directory"</code></pre>
              </div>
            </li>
          </ul>

          <div class="callout tip">
            <div class="callout-title">You're ready! Pick a hands-on lab</div>
            <p>
              <a href="../agent-skills-intro/?lang=en"><strong>Getting Started with Agent Skills in Antigravity →</strong></a><br />
              Or return to the <a href="../?lang=en">upuractice Lab Catalog</a>
            </p>
          </div>
        `,
      },
    },
  ],
};
