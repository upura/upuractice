/* Bilingual Hands-on Lab Data: Kaggle x LLM Starter (Part 1) */
window.LAB_DATA = {
  slug: "kaggle-llm-starter-part1",
  title: {
    ja: "Kaggle × LLM 入門（Part 1）：探索的データ分析（EDA）から Gemma 3 LoRA 学習・オフライン初提出まで",
    en: "Kaggle × LLM Starter (Part 1): From Exploratory Data Analysis (EDA) to Gemma 3 LoRA & First Offline Submission",
  },
  steps: [
    // =========================================================================
    // Step 1: Overview & Competition Metric
    // =========================================================================
    {
      minutes: 6,
      title: {
        ja: "はじめに・コンペ概要と評価指標 Log Loss",
        en: "Overview, Competition & Multi-class Log Loss",
      },
      html: {
        ja: `
          <p>この 2 部作のハンズオンでは、データ分析コンペティションサイト Kaggle の常設コンペ <strong><a href="https://www.kaggle.com/competitions/llm-classification-finetuning" target="_blank" rel="noopener">LLM Classification Finetuning</a></strong> を題材に、AI コーディングエージェント（<strong>Antigravity</strong> を中心に解説しますが、<strong>Codex / Claude Code</strong> などでも同様に進められます）を活用しながら、機械学習コンペの基本的な進め方を体験します。</p>
          <p><strong>Part 1（本ラボ）</strong>では、「データ取得 → 探索的データ分析（Exploratory Data Analysis; EDA） → 交差検証（Cross-Validation; CV）と共通評価スクリプトの作成 → オープンモデル <code>gemma-3-1b-it</code> の LoRA ファインチューニング → オフライン初提出」までを一通り組み立てます。手元に GPU がなくても、Kaggle の無料 GPU（NVIDIA T4）と Kaggle アカウントだけで最後まで実行できます（末尾の Step 7 では、任意で Gemini API を使った参考ベンチマークも紹介します）。</p>

          <div class="meta-grid">
            <div class="meta-box"><div class="meta-label">所要時間</div><div class="meta-value">約 60 分</div></div>
            <div class="meta-box"><div class="meta-label">対象レベル</div><div class="meta-value">入門〜初級</div></div>
            <div class="meta-box"><div class="meta-label">題材コンペ</div><div class="meta-value"><a href="https://www.kaggle.com/competitions/llm-classification-finetuning" target="_blank" rel="noopener">llm-classification-finetuning</a></div></div>
            <div class="meta-box"><div class="meta-label">実行環境</div><div class="meta-value">ローカル端末 / Cloud Shell 等 + Antigravity<br />（GPU は Kaggle 無料 T4 を利用可）</div></div>
          </div>

          <h2>タスクと評価指標（Multi-class Log Loss）</h2>
          <p>本コンペの題材は、複数の大規模言語モデル（LLM）を人間が比較評価するプラットフォーム「Chatbot Arena」の対話データです。「ユーザーの質問（<code>prompt</code>）」と「匿名化された 2 つの LLM の回答（<code>response_a</code>, <code>response_b</code>）」を読み、<strong>人間の評価者がどちらを好むか（モデル A の勝ち / モデル B の勝ち / 引き分け）を 3 つの確率で予測</strong>します。</p>
          <ul>
            <li><strong>提出フォーマット</strong>：<code>id, winner_model_a, winner_model_b, winner_tie</code> の 4 列（各行の 3 つの確率を足すと <code>1.0</code> になる形式）</li>
            <li><strong>評価指標（Multi-class Log Loss）</strong>：実際の正解クラスに対してモデルが予測した確率を <code>p_true</code> としたとき、<code>-log(p_true)</code> の全データ平均を計算します。<strong>値が小さいほど良いスコア</strong>です。</li>
            <li><strong>確率のキャリブレーション（Calibration）が重要</strong>：Log Loss では、たとえば正解クラスに <code>0.01</code> しか確率を割り当てずに外してしまうと <code>-log(0.01) ≈ 4.61</code> という大きなペナルティが発生します。単に一番確率が高いクラスを当てる（正答率＝Accuracy）だけでなく、「自信があるときは高め、迷うときは 3 クラスにほどよく分散させる」といった<strong>確率の適切さ（キャリブレーション）</strong>がスコアを左右します。</li>
            <li><strong>一様分布ベースライン</strong>：すべてのデータに対して「どれも同じ確率」である <code>(1/3, 1/3, 1/3)</code> を予測すると、Log Loss は理論上 <code>ln(3) ≈ 1.09861</code> になります。まずはこの数値を安定して下回ることが最初の目標です。</li>
          </ul>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/logloss_curve_ja.svg" alt="ペアワイズ比較タスクの入出力と Multi-class Log Loss のペナルティ曲線" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">ペアワイズ比較の 3 クラス確率出力（左）と <code>-log(p)</code> の損失曲線（右）：自信過剰に外したとき（<code>p → 0</code>）ほど損失が急増するため、確信度に見合った確率予測が重要になります</figcaption>
          </figure>

          <h2>Code Competition（コード提出型コンペ）の特徴</h2>
          <p>本コンペは、手元で作った予測 CSV を直接アップロードするのではなく、<strong>推論を行うプログラム（Notebook / Script）を Kaggle に提出し、Kaggle 側のサーバー上で非公開テストデータに対して実行・採点される「Code Competition」形式</strong>です。採点時の実行環境ではインターネット接続が遮断（<code>enable_internet: false</code>）されるため、外部の商用 API を呼び出すことはできず、<strong>オフラインで動作するオープンモデルや機械学習モデル</strong>を構築する必要があります。</p>

          <h2>前提条件チェックリスト</h2>
          <ul class="checklist">
            <li><input type="checkbox" /><div><strong>Python 3.10 以上が利用できるターミナル環境</strong>：手元の PC（macOS / Linux / Windows WSL）のほか、<a href="../setup-cloud-shell-agy/?lang=ja">Google Cloud Shell</a> などのクラウド開発環境でも問題なく進められます。</div></li>
            <li><input type="checkbox" /><div><strong>AI コーディングエージェント</strong>：Google Antigravity（<code>agy</code>）、Codex、Claude Code などのいずれかが利用できること。</div></li>
            <li><input type="checkbox" /><div><strong>Kaggle アカウントと API 認証情報</strong>：Kaggle の設定画面から発行できる API トークン（環境変数 <code>KAGGLE_API_TOKEN</code> または <code>~/.kaggle/kaggle.json</code>）が用意できること（GPU 利用には Kaggle アカウントの電話番号認証が必要です）。</div></li>
            <li><input type="checkbox" /><div><strong>（任意・Step 7 のみ）Gemini API キー</strong>：末尾のオプションステップで外部大型 LLM とのスコア比較も試したい場合のみ、Google AI Studio 等で取得した <code>GEMINI_API_KEY</code> を用意してください。</div></li>
          </ul>
        `,
        en: `
          <p>In this two-part hands-on series, you will walk through a practical machine learning competition workflow using Kaggle's permanent competition <strong><a href="https://www.kaggle.com/competitions/llm-classification-finetuning" target="_blank" rel="noopener">LLM Classification Finetuning</a></strong> and an AI coding agent (demonstrated with <strong>Antigravity</strong>, and equally applicable to <strong>Codex</strong> or <strong>Claude Code</strong>).</p>
          <p>In <strong>Part 1 (this lab)</strong>, you will go from downloading the data, running <strong>Exploratory Data Analysis (EDA)</strong>, and setting up <strong>Cross-Validation (CV)</strong> to fine-tuning the open <code>gemma-3-1b-it</code> model with <strong>LoRA</strong> and building your first offline submission pipeline. You only need a free Kaggle account—no local GPU or paid API key is required (Step 7 at the end optionally benchmarks the Gemini API for reference).</p>

          <div class="meta-grid">
            <div class="meta-box"><div class="meta-label">Estimated Time</div><div class="meta-value">~60 minutes</div></div>
            <div class="meta-box"><div class="meta-label">Level</div><div class="meta-value">Beginner</div></div>
            <div class="meta-box"><div class="meta-label">Competition</div><div class="meta-value"><a href="https://www.kaggle.com/competitions/llm-classification-finetuning" target="_blank" rel="noopener">llm-classification-finetuning</a></div></div>
            <div class="meta-box"><div class="meta-label">Environment</div><div class="meta-value">Local Terminal / Cloud Shell + Antigravity<br />(Free Kaggle T4 GPU supported)</div></div>
          </div>

          <h2>Task &amp; Metric (Multi-class Log Loss)</h2>
          <p>The dataset comes from Chatbot Arena, where users compare two anonymized LLM responses side by side. Given a user prompt (<code>prompt</code>) and two responses (<code>response_a</code>, <code>response_b</code>), your goal is to predict 3-class probabilities for whether a human judge prefers Model A, prefers Model B, or declares a Tie.</p>
          <ul>
            <li><strong>Submission format</strong>: <code>id, winner_model_a, winner_model_b, winner_tie</code> (three probabilities per row summing to <code>1.0</code>).</li>
            <li><strong>Metric (Multi-class Log Loss)</strong>: The average of <code>-log(p_true)</code> across all examples, where <code>p_true</code> is the probability assigned to the true class. <strong>Lower is better.</strong></li>
            <li><strong>Why probability calibration matters</strong>: If a model is overconfident and assigns only <code>0.01</code> to the actual winner, it incurs a large penalty (<code>-log(0.01) ≈ 4.61</code>). Beyond picking the right class (Accuracy), <strong>probability calibration</strong>—producing realistic confidence levels—plays a major role in your score.</li>
            <li><strong>Uniform Baseline</strong>: Predicting equal probabilities <code>(1/3, 1/3, 1/3)</code> for every row gives <code>ln(3) ≈ 1.09861</code>. Consistently beating this number is our first milestone.</li>
          </ul>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/logloss_curve_en.svg" alt="Pairwise comparison input/output and the Multi-class Log Loss penalty curve" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">Pairwise preference 3-class probability output (left) and the <code>-log(p)</code> penalty curve (right): overconfident misses near <code>p → 0</code> incur steep penalties, making calibration essential</figcaption>
          </figure>

          <h2>How Kaggle Code Competitions Work</h2>
          <p>Rather than uploading a local CSV directly, this is a <strong>Code Competition</strong>: you submit a Notebook or Script that Kaggle runs inside an isolated container against a hidden test set. Because internet access is turned off during scoring (<code>enable_internet: false</code>), external commercial APIs cannot be used in submissions—you need an offline open-weights LLM or machine learning model.</p>

          <h2>Prerequisites Checklist</h2>
          <ul class="checklist">
            <li><input type="checkbox" /><div><strong>A terminal environment with Python 3.10+</strong>: Either your local machine (macOS / Linux / Windows WSL) or a cloud environment such as <a href="../setup-cloud-shell-agy/?lang=en">Google Cloud Shell</a> works well.</div></li>
            <li><input type="checkbox" /><div><strong>An AI coding agent</strong>: Google Antigravity (<code>agy</code>), Codex, or Claude Code.</div></li>
            <li><input type="checkbox" /><div><strong>A Kaggle account &amp; API credentials</strong>: Configured via <code>KAGGLE_API_TOKEN</code> or <code>~/.kaggle/kaggle.json</code> (phone verification on Kaggle is required to use free GPUs).</div></li>
            <li><input type="checkbox" /><div><strong>(Optional, Step 7 only) A Gemini API key</strong>: Only needed if you want to run the optional external LLM benchmark at the end of Part 1.</div></li>
          </ul>
        `,
      },
    },

    // =========================================================================
    // Step 2: Setup, Kaggle Rule Acceptance & Data Download
    // =========================================================================
    {
      minutes: 8,
      title: {
        ja: "環境構築・Kaggle 規約同意・データ取得",
        en: "Setup, Kaggle Rule Acceptance & Data Download",
      },
      html: {
        ja: `
          <p>まずは実験用の作業ディレクトリを用意し、Kaggle の Web 画面でコンペデータと Gemma 3 モデルの利用規約に同意してからデータをダウンロードします。</p>

          <h2>1. Kaggle Web 画面で 2 つの規約に同意する</h2>
          <p>コマンドライン（Kaggle CLI）からデータを取得したり、Step 5 で Gemma 3 モデルをマウントしたりするには、事前にブラウザで Kaggle にログインし、以下の <strong>2 か所</strong> で同意を済ませておく必要があります。</p>
          <ul class="checklist">
            <li><input type="checkbox" /><div><strong>コンペティションのルール同意</strong>：<a href="https://www.kaggle.com/competitions/llm-classification-finetuning/rules" target="_blank" rel="noopener">llm-classification-finetuning/rules</a> を開き、「I Understand and Accept」をクリックします。</div></li>
            <li><input type="checkbox" /><div><strong>Gemma 3 モデルのライセンス同意</strong>：<a href="https://www.kaggle.com/models/google/gemma-3" target="_blank" rel="noopener">google/gemma-3</a> を開き、利用規約への同意（Accept / Request Access）を完了します。</div></li>
          </ul>

          <div class="callout warn">
            <div class="callout-title">よくあるつまずきポイント 1：規約未同意による 403 Forbidden エラー</div>
            <p>ルールに同意する前に CLI からダウンロードやモデルの参照を行うと、<code>403 Client Error: Forbidden</code> という権限エラーになります（<code>kaggle competitions list -s llm-classification-finetuning</code> を実行して <code>userHasEntered</code> 列が <code>False</code> になっている場合は未同意の状態です）。コンペ本体と Gemma 3 モデルの両方で同意を済ませてから次に進みましょう。</p>
          </div>

          <h2>2. 作業ディレクトリと仮想環境のセットアップ</h2>
          <p>データファイルや実験スクリプトを整理しやすいよう、専用の作業ディレクトリを作成して Python の仮想環境（<code>.venv</code>）を準備します。</p>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="p1-s2-venv"></button></div>
            <pre><code data-copy-target="p1-s2-venv">mkdir -p ~/work/kaggle-llm-starter &amp;&amp; cd ~/work/kaggle-llm-starter
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install kaggle six pandas numpy scikit-learn pyarrow tqdm</code></pre>
          </div>

          <div class="callout warn">
            <div class="callout-title">よくあるつまずきポイント 2：Python 3.12 環境での <code>six</code> パッケージ不足</div>
            <p>新しく作った Python 3.12 の仮想環境に <code>pip install kaggle</code> だけを実行すると、<code>kaggle</code> CLI のバージョンによっては実行時に <code>ModuleNotFoundError: No module named 'six'</code> というエラーが出ることがあります。上のコマンドのように <code>six</code> もあわせてインストールしておくと防げます。</p>
          </div>

          <h2>3. データのダウンロードと展開</h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="p1-s2-dl"></button></div>
            <pre><code data-copy-target="p1-s2-dl">mkdir -p data
kaggle competitions download -c llm-classification-finetuning -p data/
unzip -o data/llm-classification-finetuning.zip -d data/
ls -lh data/</code></pre>
          </div>
          <p><code>data/</code> フォルダの中に <code>train.csv</code>（学習データ・約 57,000 行）、<code>test.csv</code>（テスト用ファイル）、<code>sample_submission.csv</code>（提出サンプル）の 3 つが展開されていれば準備完了です。</p>
        `,
        en: `
          <p>Start by creating a dedicated workspace directory, accepting the competition and Gemma 3 agreements on the Kaggle website, and downloading the competition files.</p>

          <h2>1. Accept Two Agreements on Kaggle (Browser)</h2>
          <p>Before downloading competition files or mounting Gemma 3 weights via the Kaggle CLI, log in to Kaggle in your browser and complete <strong>both</strong> consent steps:</p>
          <ul class="checklist">
            <li><input type="checkbox" /><div><strong>Competition Rules</strong>: Open <a href="https://www.kaggle.com/competitions/llm-classification-finetuning/rules" target="_blank" rel="noopener">llm-classification-finetuning/rules</a> and click <em>I Understand and Accept</em>.</div></li>
            <li><input type="checkbox" /><div><strong>Gemma 3 Model License</strong>: Open <a href="https://www.kaggle.com/models/google/gemma-3" target="_blank" rel="noopener">google/gemma-3</a> and accept the model license so you can attach <code>google/gemma-3/transformers/gemma-3-1b-it/1</code> on Kaggle's T4 GPU in Step 5.</div></li>
          </ul>

          <div class="callout warn">
            <div class="callout-title">Common Pitfall #1: 403 Forbidden before accepting rules</div>
            <p>Running Kaggle CLI commands before accepting the competition rules or model license returns <code>403 Client Error: Forbidden</code> (you can check <code>userHasEntered</code> via <code>kaggle competitions list -s llm-classification-finetuning</code>). Make sure both pages are accepted before proceeding.</p>
          </div>

          <h2>2. Create Workspace &amp; Python Virtual Environment</h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="p1-s2-venv"></button></div>
            <pre><code data-copy-target="p1-s2-venv">mkdir -p ~/work/kaggle-llm-starter &amp;&amp; cd ~/work/kaggle-llm-starter
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install kaggle six pandas numpy scikit-learn pyarrow tqdm</code></pre>
          </div>

          <div class="callout warn">
            <div class="callout-title">Common Pitfall #2: Missing <code>six</code> package in Python 3.12</div>
            <p>In a clean Python 3.12 virtual environment, installing <code>kaggle</code> alone can raise <code>ModuleNotFoundError: No module named 'six'</code> depending on the CLI release. Installing <code>six</code> alongside <code>kaggle</code> avoids this issue.</p>
          </div>

          <h2>3. Download and Extract Competition Data</h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="p1-s2-dl"></button></div>
            <pre><code data-copy-target="p1-s2-dl">mkdir -p data
kaggle competitions download -c llm-classification-finetuning -p data/
unzip -o data/llm-classification-finetuning.zip -d data/
ls -lh data/</code></pre>
          </div>
          <p>Confirm that <code>train.csv</code> (~57,000 rows), <code>test.csv</code>, and <code>sample_submission.csv</code> appear inside <code>data/</code>.</p>
        `,
      },
    },

    // =========================================================================
    // Step 3: EDA & JSON Parsing
    // =========================================================================
    {
      minutes: 8,
      title: {
        ja: "探索的データ分析（EDA）：データ形式の確認と偏りの把握",
        en: "Exploratory Data Analysis (EDA): Parsing Turns & Checking Biases",
      },
      html: {
        ja: `
          <p>いきなりモデルを作り始めるのではなく、まずは <strong>探索的データ分析（Exploratory Data Analysis; EDA）</strong> を行います。EDA とは、データの件数・欠損・ラベルの割合・文章の長さなどを集計し、「どんな前処理が必要か」「どんな特徴が予測に効きそうか」を把握する工程です。</p>

          <h2>前処理で気をつけたいデータ形式の特徴</h2>
          <p><code>train.csv</code> の中身を確認すると、<code>prompt</code>・<code>response_a</code>・<code>response_b</code> の各列は通常の文字列ではなく、<strong>JSON 配列形式の文字列</strong>（例：<code>["1ターン目の質問", "2ターン目の質問"]</code>）として保存されています。また、実際の対話ログ由来であるため次の 2 点に配慮した共通パース関数を作っておくと安全です。</p>
          <ul>
            <li><strong><code>null</code> 要素の混入</strong>：配列の途中に空要素（<code>null</code>）が含まれる行があるため、空文字列 <code>""</code> に置き換えてから結合します。</li>
            <li><strong>孤立サロゲート文字（lone UTF-8 surrogates）</strong>：絵文字などの特殊な Unicode 文字は通常 2 つ 1 組（サロゲートペア）で表現されますが、ログ収集時の文字数切り詰めなどで片方だけが残った「壊れた文字コード断片」が混ざっていることがあります。そのまま扱うとファイル保存時やテキスト処理時に文字コードエラー（<code>UnicodeEncodeError</code>）になるため、<code>encode("utf-8", errors="replace").decode("utf-8")</code> で安全な文字に整えます。</li>
          </ul>

          <h2>エージェントへの指示例（<code>prepare_data.py</code> の作成）</h2>
          <p>あわせて、次ステップで説明する <strong>5 分割の交差検証（StratifiedKFold）</strong> 用の列 <code>fold</code> と、素早く実験するための小規模な検証セット <code>val_200.parquet</code>（200 件）もこのスクリプトで一緒に作成します。</p>
          <div class="code-wrap">
            <div class="code-head"><span>prompt</span><button class="copy-btn" data-copy="p1-s3-prompt"></button></div>
            <pre><code data-copy-target="p1-s3-prompt">data/train.csv を読み込み、以下を行う prepare_data.py を作成して実行してください：
1. prompt / response_a / response_b の JSON 配列文字列を安全にパースして結合する共通関数（null 要素や不正な UTF-8 文字にも対応）
2. StratifiedKFold(n_splits=5, shuffle=True, random_state=42) で fold 列を付与し data/train_folds.parquet に保存
3. Fold 0 から正解クラスの比率を保って抽出した固定 200 件（random_state=42）を data/val_200.parquet に保存
4. EDA の基本統計量（総件数、A/B/Tie 比率、長い回答が勝つ割合、複数ターン対話の比率、文字数中央値）を出力</code></pre>
          </div>

          <h2>集計結果（<code>train.csv</code>）</h2>
          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/eda_overview_ja.svg" alt="train.csv 全 57,477 件のクラス比率と回答の長さバイアス・ターン数の集計図" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;"><code>train.csv</code>（57,477 件）の集計結果：約 3 割が引き分け（Tie）であることと、決着がついた比較では長い回答が約 61.6% 勝つ傾向が一目で確認できます</figcaption>
          </figure>
          <table class="data-table">
            <thead>
              <tr><th>項目</th><th>集計値</th><th>モデリングへの示唆</th></tr>
            </thead>
            <tbody>
              <tr><td>学習データ総件数</td><td><strong>57,477 件</strong></td><td>5 分割した 1 つ分（Fold 0）は 11,496 件、小規模検証 <code>val_200</code> は 200 件</td></tr>
              <tr><td>クラス比率（A / B / Tie）</td><td><strong>34.91% / 34.19% / 30.90%</strong></td><td>3 クラスほぼ均等。引き分け（Tie）が約 3 割ある点が特徴</td></tr>
              <tr><td>長さの傾向（長い回答の勝率）</td><td>勝敗がついた対話のうち <strong>61.63%</strong>（全体では 42.78%）</td><td>人間の評価者は詳しい（長い）回答を好む傾向があり、文字数情報は有力な手がかりになる</td></tr>
              <tr><td>複数ターン対話の比率（<code>n_turns &gt; 1</code>）</td><td><strong>13.12%</strong>（最大 36 ターン）</td><td>1 往復だけでなく複数ターンのやり取りを結合して扱う必要がある</td></tr>
              <tr><td>文字数中央値（Prompt / A / B）</td><td>92 / 1,037 / 1,045 文字</td><td>入力長に上限がある LLM では、A と B を個別に切り詰めてから結合する工夫が必要</td></tr>
            </tbody>
          </table>

          <div class="callout warn">
            <div class="callout-title">つまずきポイント：<code>model_a</code> / <code>model_b</code> 列と <code>test.csv</code> のプレースホルダ</div>
            <p>1) <strong>テストデータに存在しない列（データリークの防止）</strong>：<code>train.csv</code> には <code>model_a</code>・<code>model_b</code>（<code>gpt-4</code> などのモデル名）が含まれていますが、本番の予測対象である <code>test.csv</code> は <code>id, prompt, response_a, response_b</code> の 4 列のみで、モデル名は伏せられています。本番で使えない情報を学習に混ぜてしまうこと（データリーク）を防ぐため、モデル名は入力に使わないようにします。<br />
            2) <strong>プレースホルダ（仮置きのダミーデータ）とは？</strong>：ダウンロードした <code>test.csv</code> を開くと 3 行しか入っていません。Code Competition では、手元での動作確認用に<strong>プレースホルダ（仮置きのサンプル行）</strong>だけが公開されており、Kaggle にコードを提出して採点が始まる際に、非公開の本番テストデータ（数千件規模）へ自動的に差し替わる仕組みになっています。そのため「テストデータは 3 件だけ」と決め打ちせず、何行のデータが来ても動くコードを書くことが大切です。</p>
          </div>
        `,
        en: `
          <p>Before training any model, start with <strong>Exploratory Data Analysis (EDA)</strong>—inspecting row counts, label distributions, text lengths, and formatting quirks so you know what preprocessing and features will be helpful.</p>

          <h2>Data Format Details to Handle Safely</h2>
          <p>In <code>train.csv</code>, the <code>prompt</code>, <code>response_a</code>, and <code>response_b</code> columns are stored not as plain strings, but as <strong>JSON-encoded lists of strings</strong> representing conversation turns (e.g., <code>["turn 1", "turn 2"]</code>). Two edge cases appear in real logs:</p>
          <ul>
            <li><strong><code>null</code> elements inside lists</strong>: Some multi-turn lists contain <code>null</code> entries, which should be converted to empty strings <code>""</code> before joining.</li>
            <li><strong>Lone UTF-8 surrogates</strong>: Emojis and certain Unicode symbols are represented by pairs of code units (surrogate pairs). When raw logs are truncated mid-character, an unpaired ("lone") surrogate can remain, causing <code>UnicodeEncodeError</code> during file saving or tokenization. Cleaning text with <code>encode("utf-8", errors="replace").decode("utf-8")</code> prevents these errors.</li>
          </ul>

          <h2>Example Agent Prompt (create <code>prepare_data.py</code>)</h2>
          <p>This script parses the text, assigns a 5-fold <strong>Cross-Validation</strong> split (explained in Step 4), and saves a fixed 200-row subset (<code>val_200.parquet</code>) for quick checks.</p>
          <div class="code-wrap">
            <div class="code-head"><span>prompt</span><button class="copy-btn" data-copy="p1-s3-prompt"></button></div>
            <pre><code data-copy-target="p1-s3-prompt">Create and run prepare_data.py to process data/train.csv:
1. Safely parse JSON list strings for prompt, response_a, and response_b (handling null entries and lone UTF-8 surrogates) and join turns.
2. Assign 5-fold StratifiedKFold(n_splits=5, shuffle=True, random_state=42) and save data/train_folds.parquet.
3. Sample a fixed 200-row stratified subset from Fold 0 (random_state=42) and save data/val_200.parquet.
4. Print summary EDA stats: total rows, A/B/Tie ratios, percentage of non-ties won by the longer response, multi-turn ratio, and median character lengths.</code></pre>
          </div>

          <h2>Summary Statistics (<code>train.csv</code>)</h2>
          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/eda_overview_en.svg" alt="EDA summary charts of class distribution, length bias, and multi-turn share across 57,477 training rows" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">Empirical breakdown of <code>train.csv</code> (57,477 rows): ~31% Ties and a 61.6% win rate for longer responses in decisive comparisons</figcaption>
          </figure>
          <table class="data-table">
            <thead>
              <tr><th>Item</th><th>Value</th><th>Modeling Implication</th></tr>
            </thead>
            <tbody>
              <tr><td>Total training rows</td><td><strong>57,477</strong></td><td>Fold 0 = 11,496 rows; small validation subset <code>val_200</code> = 200 rows</td></tr>
              <tr><td>Class ratio (A / B / Tie)</td><td><strong>34.91% / 34.19% / 30.90%</strong></td><td>Roughly balanced across the 3 classes; Ties make up ~31% of examples</td></tr>
              <tr><td>Length tendency (longer wins)</td><td><strong>61.63%</strong> of non-ties (42.78% overall)</td><td>Human judges tend to favor more detailed responses, making length cues informative</td></tr>
              <tr><td>Multi-turn ratio (<code>n_turns &gt; 1</code>)</td><td><strong>13.12%</strong> (up to 36 turns)</td><td>Concatenate all turns cleanly rather than reading only the first turn</td></tr>
              <tr><td>Median length (Prompt / A / B)</td><td>92 / 1,037 / 1,045 chars</td><td>Truncate A and B individually when feeding fixed-context models so B is not cut off</td></tr>
            </tbody>
          </table>

          <div class="callout warn">
            <div class="callout-title">Common Pitfall: <code>model_a</code> / <code>model_b</code> columns &amp; placeholder rows in <code>test.csv</code></div>
            <p>1) <strong>Train-only columns (avoiding data leakage)</strong>: <code>train.csv</code> contains <code>model_a</code> and <code>model_b</code> (such as <code>gpt-4</code>), but <code>test.csv</code> only provides 4 columns (<code>id, prompt, response_a, response_b</code>) without model names. Do not use model names as input features.<br />
            2) <strong>What are placeholder rows?</strong>: If you open the downloaded <code>test.csv</code>, you will only see 3 rows. In Kaggle Code Competitions, the public <code>test.csv</code> holds dummy <strong>placeholder rows</strong> so you can verify your script's output format. When you submit your notebook, Kaggle automatically swaps <code>test.csv</code> with the hidden full test set (thousands of rows). Make sure your code works for any number of rows rather than hardcoding <code>3</code>.</p>
          </div>
        `,
      },
    },

    // =========================================================================
    // Step 4: CV Design & Common Evaluator
    // =========================================================================
    {
      minutes: 8,
      title: {
        ja: "交差検証（CV）の設計・共通評価スクリプトとベースライン 0",
        en: "Cross-Validation (CV) Design, Shared Evaluator & Baseline 0",
      },
      html: {
        ja: `
          <p>コンペティションで試行錯誤を進めるうえで大切なのが、<strong>交差検証（Cross-Validation; CV）</strong> と <strong>共通評価スクリプト（<code>evaluate.py</code>）</strong> を最初に固定することです。</p>

          <h2>1. 交差検証（CV）と検証セットの使い分け</h2>
          <p>手元のデータをすべて学習に使ってしまうと、未知のテストデータに対してどれくらい通用するかを事前に確認できません。そこで今回は <strong>層化 K 分割交差検証（<code>StratifiedKFold</code>、5 分割）</strong> を使います。「層化（Stratified）」とは、3 つの正解クラス（A / B / Tie）の割合がどの分割グループ（Fold 0〜Fold 4）でも元データとほぼ同じ（約 35% / 34% / 31%）になるように均等に分ける方法です。</p>
          <ul>
            <li><strong><code>Fold 0</code>（11,496 件、または高速検証用の層化 1,000 件）</strong>：Fold 1〜Fold 4 で学習したオフラインモデルの性能を安定して測るための検証データです。</li>
            <li><strong><code>val_200.parquet</code>（200 件）</strong>：Fold 0 からクラス比率を保って抽出した共通サブセット（A=70, B=68, Tie=62）。素早い動作確認や、Step 7（任意）の外部 API ベンチマークとの横並び比較に使います。</li>
            <li><strong>同一質問（<code>prompt</code>）の重複について</strong>：<code>train.csv</code> 全 57,477 件のうち約 10.0%（ユニーク質問数 51,734 件）は、同じ質問文に対する別モデル同士の対戦です。入門編の本ラボではクラス比率を揃える <code>StratifiedKFold</code> を使いますが、同じ質問文が学習と検証にまたがる影響を厳密に避けたい場合は <code>prompt</code> でグループ化する <code>StratifiedGroupKFold</code> も選択肢になります。</li>
          </ul>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/cv_folds_ja.svg" alt="5 分割の層化交差検証（Stratified 5-Fold CV）と val_200・OOF 予測の関係図" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">5 分割の層化交差検証（Stratified 5-Fold CV）：各 Fold のクラス比率を揃えたうえで順番に検証役を入れ替え、未学習データへの予測を繋ぎ合わせて OOF 予測を作ります（<code>val_200</code> は Fold 0 内から抽出するため学習データと重複しません）</figcaption>
          </figure>

          <h2>2. <code>evaluate.py</code> で確認する 3 つの指標</h2>
          <ul>
            <li><strong>Multi-class Log Loss</strong>：コンペの公式評価指標（予測確率が 0 になって対数が発散しないよう微小値でクリップし、行ごとの合計を 1.0 に正規化してから計算します）。</li>
            <li><strong>Accuracy（正答率）</strong>：3 クラスのうち最大確率を付けたクラスが正解と一致した割合です。「当てる力はあるのに確率が極端すぎて Log Loss が悪化している」といった原因の切り分けに役立ちます。</li>
            <li><strong>クラス別平均予測確率 <code>MeanP(A/B/Tie)</code> と差分 <code>A - B</code></strong>：LLM に 2 つの回答を比較させると、内容とは無関係に「先に書かれている A を選びやすい」といった<strong>位置バイアス（Position Bias）</strong>や、「引き分け（Tie）を少なく見積もりすぎる」偏りがよく起きます。平均予測確率を並べて表示することで、こうした偏りを数値で確認できます。</li>
          </ul>

          <h2>3. ベースライン 0（一様分布）を計測する</h2>
          <p>すべての行に <code>(1/3, 1/3, 1/3)</code> を予測した場合のスコアを基準値（ベースライン 0）として計測しておきます。</p>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="p1-s4-eval"></button></div>
            <pre><code data-copy-target="p1-s4-eval">python evaluate.py --uniform</code></pre>
          </div>
          <div class="code-wrap">
            <div class="code-head"><span>output</span></div>
            <pre><code>[Uniform (val_200)] n=200   | LogLoss=1.09861 | Acc=0.3500 | MeanP(A/B/Tie)=(0.3333, 0.3333, 0.3333) | A-B=+0.0000
[Uniform (fold0)]   n=11496 | LogLoss=1.09861 | Acc=0.3491 | MeanP(A/B/Tie)=(0.3333, 0.3333, 0.3333) | A-B=+0.0000</code></pre>
          </div>
          <p>基準となるスコアは <strong>Log Loss = 1.09861</strong> です。次のステップでは、実際にオープン LLM をファインチューニングしてこの基準値を下回るか確認します。</p>
        `,
        en: `
          <p>Before experimenting with models, it is good practice to lock in your <strong>Cross-Validation (CV)</strong> split and a <strong>shared evaluation script (<code>evaluate.py</code>)</strong> so every experiment is measured on the exact same yardstick.</p>

          <h2>1. Cross-Validation (CV) &amp; Validation Subsets</h2>
          <p><strong>Cross-Validation (CV)</strong> splits training data into multiple groups ("folds") so you can train on some folds and measure generalization on a held-out fold. Here we use 5-fold <strong><code>StratifiedKFold</code></strong>, which preserves the original A / B / Tie class proportions (~35% / 34% / 31%) in every fold:</p>
          <ul>
            <li><strong><code>Fold 0</code> (11,496 rows, or a 1,000-row stratified subset in fast mode)</strong>: Held-out validation data for evaluating models trained on Folds 1–4.</li>
            <li><strong><code>val_200.parquet</code> (200 rows)</strong>: A fixed stratified subset of Fold 0 (A=70, B=68, Tie=62) used for quick sanity checks and side-by-side comparison across all models in Part 1 and Part 2.</li>
            <li><strong>Note on repeated prompts</strong>: About 10.0% of the 57,477 rows share an identical <code>prompt</code> across different model pairings (51,734 unique prompts). We use <code>StratifiedKFold</code> in this starter series, whereas <code>StratifiedGroupKFold</code> grouped by <code>prompt</code> is a useful stricter option when you want zero prompt overlap between train and validation folds.</li>
          </ul>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/cv_folds_en.svg" alt="Diagram of Stratified 5-Fold Cross-Validation, val_200 subset isolation, and OOF predictions" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">Stratified 5-Fold Cross-Validation rotates the held-out validation fold across all 5 splits and stitches out-of-fold predictions together (<code>val_200</code> is sampled strictly from Fold 0 so it never overlaps with training folds)</figcaption>
          </figure>

          <h2>2. Three Metrics Reported by <code>evaluate.py</code></h2>
          <ul>
            <li><strong>Multi-class Log Loss</strong>: The official competition metric (computed after clipping probabilities away from 0 and normalizing rows to sum to 1.0).</li>
            <li><strong>Accuracy</strong>: How often the highest-probability class matches the true label—helpful for telling apart weak classification accuracy from overconfident probability calibration.</li>
            <li><strong>Mean Predicted Probabilities &amp; <code>A - B</code></strong>: When comparing two texts, LLMs often show <strong>Position Bias</strong> (a systematic preference for whichever response appears first) or under-predict Ties. Checking the average predicted probabilities across classes makes these biases visible in numbers.</li>
          </ul>

          <h2>3. Measure Baseline 0 (Uniform Distribution)</h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="p1-s4-eval"></button></div>
            <pre><code data-copy-target="p1-s4-eval">python evaluate.py --uniform</code></pre>
          </div>
          <div class="code-wrap">
            <div class="code-head"><span>output</span></div>
            <pre><code>[Uniform (val_200)] n=200   | LogLoss=1.09861 | Acc=0.3500 | MeanP(A/B/Tie)=(0.3333, 0.3333, 0.3333) | A-B=+0.0000
[Uniform (fold0)]   n=11496 | LogLoss=1.09861 | Acc=0.3491 | MeanP(A/B/Tie)=(0.3333, 0.3333, 0.3333) | A-B=+0.0000</code></pre>
          </div>
          <p>Our reference baseline is <strong>Log Loss = 1.09861</strong>. Next, let's fine-tune an open LLM to improve upon this baseline.</p>
        `,
      },
    },

    // =========================================================================
    // Step 5: Gemma 3 1B LoRA Fine-tuning on Kaggle T4
    // =========================================================================
    {
      minutes: 16,
      title: {
        ja: "オープン LLM（gemma-3-1b-it）の LoRA ファインチューニング",
        en: "Fine-tuning Open LLM (gemma-3-1b-it) with LoRA on Kaggle T4",
      },
      html: {
        ja: `
          <p>ここから実際に提出可能なオフラインモデルとして、Google のオープンモデル <strong><code>gemma-3-1b-it</code></strong>（約 10 億パラメータの指示応答モデル）をコンペデータでファインチューニング（追加学習）します。</p>
          <p>10 億個のパラメータすべてを更新しようとすると多くの GPU メモリが必要になるため、ここでは <strong>LoRA（Low-Rank Adaptation：元のモデルの重みは固定したまま、全体の約 1% にあたる小さな追加行列だけを効率よく学習する手法）</strong> を使います。手元の端末や Cloud Shell に GPU がなくても、<code>kaggle kernels push</code> を使えば Kaggle の無料 GPU（NVIDIA T4・16 GB VRAM）上でスクリプトを実行できます。</p>

          <h2>1. 指示応答モデルの知識を活かす「次単語予測」方式と設計の工夫</h2>
          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/gemma_lora_causallm_ja.svg" alt="gemma-3-1b-it + LoRA（次単語予測方式）で A/B/C の 3 トークンロジットから予測確率を抽出する仕組み" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">元の 10 億パラメータを凍結して小さな LoRA 差分行列だけを学習し、応答先頭トークンの <code>"A"</code>・<code>"B"</code>・<code>"C"</code> の 3 ロジットをソフトマックス関数で確率に変換します</figcaption>
          </figure>
          <ul>
            <li><strong>次単語予測（<code>CausalLM</code>）による 3 クラス確率の取り出し</strong>：<code>gemma-3-1b-it</code> の対話フォーマット（チャットテンプレート）に沿って「質問・回答 A・回答 B を比較し、<code>A</code>（A の勝ち）・<code>B</code>（B の勝ち）・<code>C</code>（引き分け）の 1 文字で答えてください」と入力し、応答の先頭トークンにおける <code>"A"</code>・<code>"B"</code>・<code>"C"</code> 3 つの<strong>ロジット（logits：確率に変換する前のモデル内部の生のスコア）</strong>を取り出してソフトマックス関数で確率に変換します。事前学習済みの出力層をそのまま使えるため、少量のデータでも確率が整いやすい利点があります（もう 1 つの代表的な方式である「分類ヘッド追加」との比較は Part 2 で詳しく扱います）。</li>
            <li><strong><code>FAST_MODE</code> による段階的な確認</strong>：最初から全データ（約 4.6 万件）を回すのではなく、まずは <code>FAST_MODE = True</code>（学習 3,600 件・検証 1,000 件・1 エポック）で学習からアダプタ保存・評価までを通して確認できる構成にします。</li>
            <li><strong>項目ごとのトークン切り詰めと元の文字数の明記</strong>：入力上限（600 トークン）に収まるよう、Prompt・Response A・Response B の先頭と末尾を個別に残して切り詰めます。その際、切り詰めによって「元の回答がどれくらい詳しかったか（文字数）」の情報が失われないよう、見出しに <code>[Response A (length: 1840 chars)]</code> のように元の文字数も添えておきます。</li>
          </ul>

          <h2>2. <code>kernel-metadata.json</code>（Kaggle 無料 T4 への送信設定）</h2>
          <div class="code-wrap">
            <div class="code-head"><span>json (kaggle_gemma_train/kernel-metadata.json)</span><button class="copy-btn" data-copy="p1-s5-meta"></button></div>
            <pre><code data-copy-target="p1-s5-meta">{
  "id": "&lt;YOUR_KAGGLE_USERNAME&gt;/kaggle-llm-starter-gemma-3-1b-lora",
  "title": "Kaggle LLM Starter Gemma 3 1B LoRA",
  "code_file": "train_gemma.py",
  "language": "python",
  "kernel_type": "script",
  "is_private": "true",
  "enable_gpu": "true",
  "enable_tpu": "false",
  "enable_internet": "false",
  "dataset_sources": [],
  "competition_sources": ["llm-classification-finetuning"],
  "kernel_sources": [],
  "model_sources": ["google/gemma-3/transformers/gemma-3-1b-it/1"],
  "machine_shape": "NvidiaTeslaT4"
}</code></pre>
          </div>

          <h2>3. T4 GPU で安定動作させる LoRA 学習コードの要点</h2>
          <div class="code-wrap">
            <div class="code-head"><span>python (train_gemma.py excerpt)</span><button class="copy-btn" data-copy="p1-s5-code"></button></div>
            <pre><code data-copy-target="p1-s5-code">import peft.import_utils as _peft_iu, peft.tuners.lora.torchao as _peft_tao
from peft import LoraConfig, TaskType, get_peft_model
from transformers import AutoModelForCausalLM

# Kaggle GPU イメージ内の torchao 0.10.0 と peft のバージョン不整合をオフラインで回避
_peft_iu.is_torchao_available = lambda: False
_peft_tao.is_torchao_available = lambda: False

# "A", "B", "C" の単一トークン ID を取得
abc_token_ids = torch.tensor(
    [tokenizer.encode(c, add_special_tokens=False)[0] for c in ["A", "B", "C"]],
    device=device,
)

model = AutoModelForCausalLM.from_pretrained(
    model_dir,
    dtype=torch.float32,             # T4 では fp16 での数値溢れを防ぐため fp32 を指定
    attn_implementation="sdpa",
)
model.config.use_cache = False
model.gradient_checkpointing_enable()

lora_cfg = LoraConfig(
    task_type=TaskType.CAUSAL_LM,
    r=16, lora_alpha=32, lora_dropout=0.05,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
)
model = get_peft_model(model, lora_cfg)</code></pre>
          </div>

          <h2>4. Kaggle T4 への投入と検証結果</h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="p1-s5-push"></button></div>
            <pre><code data-copy-target="p1-s5-push">kaggle kernels push -p kaggle_gemma_train/
kaggle kernels status &lt;YOUR_KAGGLE_USERNAME&gt;/kaggle-llm-starter-gemma-3-1b-lora
# 完了後に出力（予測 CSV と学習済み lora_adapter/）をダウンロード
kaggle kernels output &lt;YOUR_KAGGLE_USERNAME&gt;/kaggle-llm-starter-gemma-3-1b-lora -p results/gemma_out/</code></pre>
          </div>
          <div class="code-wrap">
            <div class="code-head"><span>output</span></div>
            <pre><code>[Gemma3-1B Zero-shot (val_200)]       n=200  | LogLoss=5.34380 | Acc=0.3700 | MeanP(A/B/Tie)=(0.4160, 0.4853, 0.0987) | A-B=-0.0693
[Gemma3-1B-CausalLoRA Orig (val_200)] n=200  | LogLoss=1.08371 | Acc=0.4000 | MeanP(A/B/Tie)=(0.3705, 0.3202, 0.3092) | A-B=+0.0503
[Gemma3-1B-CausalLoRA Orig (n=1000)]  n=1000 | LogLoss=1.08763 | Acc=0.3700 | MeanP(A/B/Tie)=(0.3682, 0.3199, 0.3119) | A-B=+0.0484</code></pre>
          </div>
          <p>ファインチューニング前（Zero-shot：お手本や追加学習なしでそのまま推論した状態）の 1B モデルは確率が極端すぎて <code>LogLoss = 5.34380</code> と大きく外していましたが、3,600 件・1 エポックの LoRA 学習によって <strong><code>val_200</code> で <code>1.08371</code>、Fold 0（1,000 件）で <code>1.08763</code></strong> まで整い、一様分布ベースライン（<code>1.09861</code>）を下回りました。あわせて <code>A - B = +0.0484</code> と少し A 寄りの位置バイアスが残っていることも読み取れます（Part 2 で改善します）。なお、EDA・CV 確認から LoRA 学習までをまとめた解説見出し付きの Jupyter Notebook は <a href="https://www.kaggle.com/code/sishihara/upuractice-llm-starter-part-1-train" target="_blank" rel="noopener">upuractice LLM Starter Part 1 Train（<code>sishihara/upuractice-llm-starter-part-1-train</code>）</a> でも確認できます。</p>

          <div class="callout warn">
            <div class="callout-title">よくあるつまずきポイント（Kaggle T4 + Gemma 3）</div>
            <p>1) <strong>T4 の <code>bf16</code> 非対応と Gemma 3 の <code>fp16</code> 数値溢れ（<code>NaN</code>）</strong>：T4 GPU は <code>bfloat16</code> に非対応で、Gemma 3 を通常の半精度（<code>float16</code>）で動かすと計算途中の値が上限を超えて <code>NaN</code>（非数）になりやすい特性があります。1B モデルは単精度（<code>dtype=torch.float32</code>）でも約 4 GB と小さいため、LoRA と <code>gradient_checkpointing_enable()</code> を使えば 16 GB VRAM 内に収まり、<code>NaN</code> なしで安定して学習できます。<br />
            2) <strong>プリインストール済み <code>torchao</code> と <code>peft</code> の不整合</strong>：Kaggle の GPU コンテナ環境によっては古い <code>torchao 0.10.0</code> が入っており、<code>get_peft_model()</code> 実行時に <code>ImportError</code> が出ることがあります。<code>is_torchao_available</code> を無効化する 2 行を入れておくとオフラインのまま回避できます。<br />
            3) <strong>トークナイザと並列 DataLoader の停止（デッドロック）</strong>：高速トークナイザと <code>DataLoader(num_workers &gt; 0)</code> の併用はプロセス分岐後に停止することがあるため、<code>os.environ["TOKENIZERS_PARALLELISM"] = "false"</code> と <code>num_workers=0</code> にしておくと安全です。<br />
            4) <strong><code>title</code> と <code>id</code> の表記揃え・無料 GPU の利用枠</strong>：<code>kernel-metadata.json</code> の <code>title</code>（<code>Gemma 3</code>）と <code>id</code> の末尾（<code>gemma-3</code>）はハイフンの有無を一致させます。また、Kaggle の無料 GPU には週あたりの時間上限と同時実行数（最大 2 セッション）の上限があります。</p>
          </div>
        `,
        en: `
          <p>Now let's train a genuinely submittable offline model by fine-tuning Google's open 1-billion-parameter instruction-tuned model <strong><code>gemma-3-1b-it</code></strong> on the competition data.</p>
          <p>Updating all 1B parameters takes considerable memory, so we use <strong>LoRA (Low-Rank Adaptation)</strong>—freezing the pretrained weights and training small adapter matrices (~1.3% of total parameters). Even without a local GPU, <code>kaggle kernels push</code> runs your script on Kaggle's free NVIDIA T4 GPU (16 GB VRAM).</p>

          <h2>1. Next-Token Logits &amp; Practical Design Choices</h2>
          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/gemma_lora_causallm_en.svg" alt="Pipeline extracting 3-class probabilities from gemma-3-1b-it + LoRA next-token logits" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">Freeze the 1B base model, train lightweight LoRA adapters, and apply softmax across the 3 next-token logits for <code>"A"</code>, <code>"B"</code>, and <code>"C"</code></figcaption>
          </figure>
          <ul>
            <li><strong>Extracting 3-class probabilities from next-token logits (<code>CausalLM</code>)</strong>: Using Gemma 3's chat template, we ask the model to answer with a single letter—<code>A</code> (Response A wins), <code>B</code> (Response B wins), or <code>C</code> (Tie)—and take a softmax over the three <strong>logits</strong> (raw pre-probability scores) for tokens <code>"A"</code>, <code>"B"</code>, and <code>"C"</code> at the start of the assistant turn. Reusing the pretrained output head helps probabilities calibrate smoothly even on small subsets (we will compare this against a dedicated classification head in Part 2).</li>
            <li><strong>Iterative verification with <code>FAST_MODE</code></strong>: Start with <code>FAST_MODE = True</code> (3,600 training rows, 1,000 validation rows, 1 epoch) to verify training, adapter saving, and evaluation end to end before scaling up to the full dataset.</li>
            <li><strong>Per-field head+tail truncation with length headers</strong>: Keep both the beginning and end of Prompt, Response A, and Response B within a 600-token budget, and include original character counts in each section header (e.g., <code>[Response A (length: 1840 chars)]</code>) so length cues are preserved even when long texts are shortened.</li>
          </ul>

          <h2>2. <code>kernel-metadata.json</code> (Submitting to Kaggle's Free T4)</h2>
          <div class="code-wrap">
            <div class="code-head"><span>json (kaggle_gemma_train/kernel-metadata.json)</span><button class="copy-btn" data-copy="p1-s5-meta"></button></div>
            <pre><code data-copy-target="p1-s5-meta">{
  "id": "&lt;YOUR_KAGGLE_USERNAME&gt;/kaggle-llm-starter-gemma-3-1b-lora",
  "title": "Kaggle LLM Starter Gemma 3 1B LoRA",
  "code_file": "train_gemma.py",
  "language": "python",
  "kernel_type": "script",
  "is_private": "true",
  "enable_gpu": "true",
  "enable_tpu": "false",
  "enable_internet": "false",
  "dataset_sources": [],
  "competition_sources": ["llm-classification-finetuning"],
  "kernel_sources": [],
  "model_sources": ["google/gemma-3/transformers/gemma-3-1b-it/1"],
  "machine_shape": "NvidiaTeslaT4"
}</code></pre>
          </div>

          <h2>3. Stable Gemma 3 + LoRA Setup on T4</h2>
          <div class="code-wrap">
            <div class="code-head"><span>python (train_gemma.py excerpt)</span><button class="copy-btn" data-copy="p1-s5-code"></button></div>
            <pre><code data-copy-target="p1-s5-code">import peft.import_utils as _peft_iu, peft.tuners.lora.torchao as _peft_tao
from peft import LoraConfig, TaskType, get_peft_model
from transformers import AutoModelForCausalLM

# Workaround for preinstalled torchao 0.10.0 vs peft mismatch on Kaggle GPU images
_peft_iu.is_torchao_available = lambda: False
_peft_tao.is_torchao_available = lambda: False

# Single-token IDs for "A", "B", and "C" at the start of the model turn
abc_token_ids = torch.tensor(
    [tokenizer.encode(c, add_special_tokens=False)[0] for c in ["A", "B", "C"]],
    device=device,
)

model = AutoModelForCausalLM.from_pretrained(
    model_dir,
    dtype=torch.float32,             # float32 prevents fp16 overflow (NaN) on T4
    attn_implementation="sdpa",
)
model.config.use_cache = False
model.gradient_checkpointing_enable()

lora_cfg = LoraConfig(
    task_type=TaskType.CAUSAL_LM,
    r=16, lora_alpha=32, lora_dropout=0.05,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
)
model = get_peft_model(model, lora_cfg)</code></pre>
          </div>

          <h2>4. Push to Kaggle T4 &amp; Validation Results</h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="p1-s5-push"></button></div>
            <pre><code data-copy-target="p1-s5-push">kaggle kernels push -p kaggle_gemma_train/
kaggle kernels status &lt;YOUR_KAGGLE_USERNAME&gt;/kaggle-llm-starter-gemma-3-1b-lora
# Download prediction CSVs and the saved lora_adapter/ directory once complete
kaggle kernels output &lt;YOUR_KAGGLE_USERNAME&gt;/kaggle-llm-starter-gemma-3-1b-lora -p results/gemma_out/</code></pre>
          </div>
          <div class="code-wrap">
            <div class="code-head"><span>output</span></div>
            <pre><code>[Gemma3-1B Zero-shot (val_200)]       n=200  | LogLoss=5.34380 | Acc=0.3700 | MeanP(A/B/Tie)=(0.4160, 0.4853, 0.0987) | A-B=-0.0693
[Gemma3-1B-CausalLoRA Orig (val_200)] n=200  | LogLoss=1.08371 | Acc=0.4000 | MeanP(A/B/Tie)=(0.3705, 0.3202, 0.3092) | A-B=+0.0503
[Gemma3-1B-CausalLoRA Orig (n=1000)]  n=1000 | LogLoss=1.08763 | Acc=0.3700 | MeanP(A/B/Tie)=(0.3682, 0.3199, 0.3119) | A-B=+0.0484</code></pre>
          </div>
          <p>Before fine-tuning (Zero-shot), the 1B model produced overly sharp probabilities (<code>LogLoss = 5.34380</code>). One epoch of LoRA training on 3,600 rows calibrated it to <strong><code>1.08371</code> on <code>val_200</code> and <code>1.08763</code> on Fold 0 (1,000 rows)</strong>, beating the Uniform Baseline (<code>1.09861</code>). Also note the mild Position Bias (<code>A - B = +0.0484</code>), which we will address in Part 2. You can view the companion Jupyter Notebook covering EDA, CV, and LoRA training at <a href="https://www.kaggle.com/code/sishihara/upuractice-llm-starter-part-1-train" target="_blank" rel="noopener">upuractice LLM Starter Part 1 Train (<code>sishihara/upuractice-llm-starter-part-1-train</code>)</a>.</p>

          <div class="callout warn">
            <div class="callout-title">Common Pitfalls (Kaggle T4 + Gemma 3)</div>
            <p>1) <strong>No <code>bf16</code> on T4 &amp; <code>fp16</code> overflow (<code>NaN</code>)</strong>: T4 GPUs do not support native <code>bfloat16</code>, and plain <code>float16</code> can overflow to <code>NaN</code> in Gemma 3. Running the 1B model in <code>dtype=torch.float32</code> (~4 GB) with LoRA and <code>gradient_checkpointing_enable()</code> fits in 16 GB VRAM without <code>NaN</code>s.<br />
            2) <strong>Preinstalled <code>torchao 0.10.0</code> vs <code>peft</code> mismatch</strong>: Disabling <code>is_torchao_available</code> avoids an <code>ImportError</code> on Kaggle's GPU image while staying completely offline.<br />
            3) <strong>Tokenizer + DataLoader multiprocessing hang</strong>: Set <code>os.environ["TOKENIZERS_PARALLELISM"] = "false"</code> and <code>num_workers=0</code> so worker forks do not deadlock.<br />
            4) <strong>Slug alignment &amp; GPU limits</strong>: Match <code>id</code> to the slugified <code>title</code> (<code>gemma-3</code>) and keep Kaggle's weekly GPU hour quota and 2-session batch limit in mind.</p>
          </div>
        `,
      },
    },

    // =========================================================================
    // Step 6: First Offline Submission Pipeline
    // =========================================================================
    {
      minutes: 8,
      title: {
        ja: "Code Competition へのオフライン初提出パイプライン",
        en: "First Offline Submission Pipeline for Code Competitions",
      },
      html: {
        ja: `
          <p>学習済み LoRA アダプタ（<code>lora_adapter/</code>）が保存できたら、いよいよ Kaggle に提出できる<strong>オフライン推論スクリプト</strong>を作成します。</p>
          <p>Code Competition では提出時の実行時間に制限があるため、<strong>「重みの学習（事前実行）」と「テストデータの推論（提出実行）」を別々のカーネルに分ける</strong>のが定石です。Step 5 の学習カーネルを <code>kernel_sources</code> に指定すると、その出力ファイル（<code>lora_adapter/</code>）をインターネット遮断環境（<code>enable_internet: false</code>）のまま読み込むことができます。</p>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/offline_submission_flow_ja.svg" alt="Code Competition（Internet Off）における動作確認と本番採点の 2 段階実行フロー" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">保存時は仮置き 3 行の公開 <code>test.csv</code> で完走を確認し、提出（Submit）ボタンを押すと非公開の本番テストデータに差し替わって同じスクリプトがオフライン再実行されます</figcaption>
          </figure>

          <h2>1. 推論専用カーネルの <code>kernel-metadata.json</code></h2>
          <div class="code-wrap">
            <div class="code-head"><span>json (kaggle_submit_offline/kernel-metadata.json)</span><button class="copy-btn" data-copy="p1-s6-meta"></button></div>
            <pre><code data-copy-target="p1-s6-meta">{
  "id": "&lt;YOUR_KAGGLE_USERNAME&gt;/kaggle-llm-starter-offline-submit",
  "title": "Kaggle LLM Starter Offline Submit",
  "code_file": "submit_offline.py",
  "language": "python",
  "kernel_type": "script",
  "is_private": "true",
  "enable_gpu": "true",
  "enable_tpu": "false",
  "enable_internet": "false",
  "competition_sources": ["llm-classification-finetuning"],
  "kernel_sources": ["&lt;YOUR_KAGGLE_USERNAME&gt;/kaggle-llm-starter-gemma-3-1b-lora"],
  "model_sources": ["google/gemma-3/transformers/gemma-3-1b-it/1"],
  "machine_shape": "NvidiaTeslaT4"
}</code></pre>
          </div>

          <h2>2. オフライン推論コードの要点（<code>local_files_only=True</code>）</h2>
          <p>オフライン環境では外部通信を試みるとエラーになるため、モデルやトークナイザの読み込みには <code>local_files_only=True</code> を明示し、カレントディレクトリに <code>submission.csv</code> を書き出します。</p>
          <div class="code-wrap">
            <div class="code-head"><span>python (submit_offline.py excerpt)</span><button class="copy-btn" data-copy="p1-s6-code"></button></div>
            <pre><code data-copy-target="p1-s6-code">import peft.import_utils as _peft_iu, peft.tuners.lora.torchao as _peft_tao
from peft import PeftModel
from transformers import AutoModelForCausalLM, AutoTokenizer

_peft_iu.is_torchao_available = lambda: False
_peft_tao.is_torchao_available = lambda: False

tokenizer = AutoTokenizer.from_pretrained(base_model_dir, local_files_only=True)
model = AutoModelForCausalLM.from_pretrained(
    base_model_dir, dtype=torch.float32,
    attn_implementation="sdpa", local_files_only=True,
)
model = PeftModel.from_pretrained(model, adapter_dir, local_files_only=True).to(device)

# test.csv を推論して submission.csv を出力
probs = predict_probs(model, tokenizer, test_texts, device, abc_token_ids)
sub = pd.DataFrame({
    "id": test_df["id"].values,
    "winner_model_a": probs[:, 0],
    "winner_model_b": probs[:, 1],
    "winner_tie": probs[:, 2],
})
sub.to_csv("submission.csv", index=False)</code></pre>
          </div>

          <p><code>kaggle kernels push -p kaggle_submit_offline/</code> でプッシュして正常終了（公開の 3 行データなら T4 上で約 40 秒）を確認したら、Kaggle Web 画面の該当 Notebook（Code）ページから「Submit to Competition」ボタンを押すことでリーダーボードに提出できます。</p>

          <div class="callout info">
            <div class="callout-title">参考 Kaggle Code（Part 1 オフライン推論提出 Notebook）</div>
            <p>本ステップに対応する解説見出し付きの Jupyter Notebook は、<a href="https://www.kaggle.com/code/sishihara/upuractice-llm-starter-part-1-submit" target="_blank" rel="noopener">upuractice LLM Starter Part 1 Submit（<code>sishihara/upuractice-llm-starter-part-1-submit</code>）</a> でも確認できます。</p>
          </div>

          <h2>提出前チェックリスト</h2>
          <ul class="checklist">
            <li><input type="checkbox" /><div><code>enable_internet: false</code> が設定されており、すべての読み込みに <code>local_files_only=True</code> を付けていること。</div></li>
            <li><input type="checkbox" /><div>出力ファイル名がカレントディレクトリの <code>submission.csv</code> で、列名が <code>id, winner_model_a, winner_model_b, winner_tie</code> と一致していること。</div></li>
            <li><input type="checkbox" /><div>予測値に欠損（<code>NaN</code>）や負の値がなく、各行の合計が <code>1.0</code> になっていること。</div></li>
            <li><input type="checkbox" /><div>行数 <code>3</code> を前提にした決め打ちコードがないこと（公開 <code>test.csv</code> は動作確認用の<strong>プレースホルダ（仮置きの 3 行データ）</strong>であり、提出後の採点時には数千件規模の非公開テストデータへ自動的に差し替わります）。</div></li>
          </ul>
        `,
        en: `
          <p>With your trained LoRA adapter (<code>lora_adapter/</code>) saved, you are ready to build an <strong>offline inference script</strong> that can be submitted to the competition.</p>
          <p>Because Code Competitions limit submission runtime, it is standard practice to <strong>separate training from inference</strong>: attach Step 5's training kernel via <code>kernel_sources</code> and run an inference-only script with <strong><code>enable_internet: false</code></strong> to write <code>submission.csv</code>.</p>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/offline_submission_flow_en.svg" alt="Two-stage execution flow of Kaggle Code Competitions with Internet Off" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">Code Competitions verify your script on the 3-row public placeholder <code>test.csv</code> first, then automatically re-run the exact same script offline against the hidden full test set upon submission</figcaption>
          </figure>

          <h2>1. Inference-Only <code>kernel-metadata.json</code></h2>
          <div class="code-wrap">
            <div class="code-head"><span>json (kaggle_submit_offline/kernel-metadata.json)</span><button class="copy-btn" data-copy="p1-s6-meta"></button></div>
            <pre><code data-copy-target="p1-s6-meta">{
  "id": "&lt;YOUR_KAGGLE_USERNAME&gt;/kaggle-llm-starter-offline-submit",
  "title": "Kaggle LLM Starter Offline Submit",
  "code_file": "submit_offline.py",
  "language": "python",
  "kernel_type": "script",
  "is_private": "true",
  "enable_gpu": "true",
  "enable_tpu": "false",
  "enable_internet": "false",
  "competition_sources": ["llm-classification-finetuning"],
  "kernel_sources": ["&lt;YOUR_KAGGLE_USERNAME&gt;/kaggle-llm-starter-gemma-3-1b-lora"],
  "model_sources": ["google/gemma-3/transformers/gemma-3-1b-it/1"],
  "machine_shape": "NvidiaTeslaT4"
}</code></pre>
          </div>

          <h2>2. Offline Inference Core (<code>local_files_only=True</code>)</h2>
          <p>Pass <code>local_files_only=True</code> to every <code>from_pretrained</code> call so libraries never attempt network requests in the offline scoring container.</p>
          <div class="code-wrap">
            <div class="code-head"><span>python (submit_offline.py excerpt)</span><button class="copy-btn" data-copy="p1-s6-code"></button></div>
            <pre><code data-copy-target="p1-s6-code">import peft.import_utils as _peft_iu, peft.tuners.lora.torchao as _peft_tao
from peft import PeftModel
from transformers import AutoModelForCausalLM, AutoTokenizer

_peft_iu.is_torchao_available = lambda: False
_peft_tao.is_torchao_available = lambda: False

tokenizer = AutoTokenizer.from_pretrained(base_model_dir, local_files_only=True)
model = AutoModelForCausalLM.from_pretrained(
    base_model_dir, dtype=torch.float32,
    attn_implementation="sdpa", local_files_only=True,
)
model = PeftModel.from_pretrained(model, adapter_dir, local_files_only=True).to(device)

# Run inference on test.csv and write submission.csv
probs = predict_probs(model, tokenizer, test_texts, device, abc_token_ids)
sub = pd.DataFrame({
    "id": test_df["id"].values,
    "winner_model_a": probs[:, 0],
    "winner_model_b": probs[:, 1],
    "winner_tie": probs[:, 2],
})
sub.to_csv("submission.csv", index=False)</code></pre>
          </div>

          <p>Once <code>kaggle kernels push -p kaggle_submit_offline/</code> completes cleanly (~40 seconds on the 3-row public placeholder file on T4), open the kernel page on Kaggle and click <em>Submit to Competition</em> to score it on the leaderboard.</p>

          <div class="callout info">
            <div class="callout-title">Reference Kaggle Code (Part 1 Offline Submission Notebook)</div>
            <p>You can inspect the companion Jupyter Notebook with step-by-step Markdown headers at <a href="https://www.kaggle.com/code/sishihara/upuractice-llm-starter-part-1-submit" target="_blank" rel="noopener">upuractice LLM Starter Part 1 Submit (<code>sishihara/upuractice-llm-starter-part-1-submit</code>)</a>.</p>
          </div>

          <h2>Pre-Submission Checklist</h2>
          <ul class="checklist">
            <li><input type="checkbox" /><div><code>enable_internet: false</code> is set and every model/tokenizer load includes <code>local_files_only=True</code>.</div></li>
            <li><input type="checkbox" /><div><code>submission.csv</code> is written to the current working directory with exact columns <code>id, winner_model_a, winner_model_b, winner_tie</code>.</div></li>
            <li><input type="checkbox" /><div>Predictions contain no <code>NaN</code> or negative values, and each row sums to <code>1.0</code>.</div></li>
            <li><input type="checkbox" /><div>Row count is never hardcoded to <code>3</code> (the public <code>test.csv</code> contains 3 dummy <strong>placeholder rows</strong> and is automatically replaced by the full hidden test set during scoring).</div></li>
          </ul>
        `,
      },
    },

    // =========================================================================
    // Step 7: (Optional) Gemini / Decisions API Benchmark & Summary
    // =========================================================================
    {
      minutes: 6,
      title: {
        ja: "（任意）Gemini / Decisions API ベンチマークと Part 1 まとめ",
        en: "(Optional) Gemini / Decisions API Benchmark & Part 1 Summary",
      },
      html: {
        ja: `
          <p>ここまでで、データの前処理から <code>gemma-3-1b-it</code> の LoRA 学習・オフライン提出までの流れが完成しました。前半のオプションパートでは、実際の Kaggle 提出には使えないものの「<strong>大型の商用 LLM なら同じ <code>val_200</code> でどのくらいのスコアが出るか（伸びしろの目安）</strong>」を Gemini API で確認する方法を紹介します（API キーを使わない場合は後半の「Part 1 まとめ」へ進んで問題ありません）。</p>

          <h2>（任意）<code>google-genai</code> SDK による 2 つの参考実験</h2>
          <p><code>pip install google-genai pydantic</code> を追加すると、同じ <code>val_200.parquet</code>（200 件）に対して次の 2 通りで予測確率を取得できます。</p>
          <ul>
            <li><strong>1. <code>gemini-4-hydrogen</code> + Few-shot プロンプティング + 構造化出力（Structured Outputs）</strong>：プロンプト内に「明確な勝ちの例（<code>0.05 / 0.90 / 0.05</code>）」と「引き分けの例（<code>0.25 / 0.25 / 0.50</code>）」の 2 例（Few-shot）を示し、Pydantic スキーマを指定して JSON 形式で確率を受け取ります。検証結果は <strong><code>LogLoss = 0.88470</code>（Accuracy <code>62.0%</code>）</strong> となり、「十分な規模の LLM が文脈を深く理解できれば 0.88 台まで到達できる」という目標ラインが見えてきます。</li>
            <li><strong>2. Decisions API（<code>gemini-decision-1</code>）</strong>：<code>http_options={"api_version": "v1beta"}</code> を指定して <code>client.decisions.create(model="gemini-decision-1", ...)</code> の <code>choice</code> 型を使うと、選択肢ごとの確率分布（<code>ans.probabilities</code>）を直接取得できます。基本設定では <code>LogLoss = 1.04419</code>（Accuracy <code>54.5%</code>）となり、<code>MeanP(A/B/Tie) = (0.499, 0.359, 0.143)</code> から <strong>位置バイアス（<code>A - B = +0.1400</code>）</strong> と <strong>Tie の過小評価（<code>14.3%</code> vs 実データ <code>30.9%</code>）</strong> が明確に観察できます。</li>
          </ul>

          <div class="callout warn">
            <div class="callout-title">つまずきポイント（外部 API で検証する場合）</div>
            <p>Chatbot Arena の生データには安全フィルタ（<code>400 prohibited_content</code>）にかかる入力がまれに含まれるため、API 呼び出し時は例外処理と一様分布 <code>(1/3, 1/3, 1/3)</code> へのフォールバックを入れておきます。また、Decisions API では引数名が <code>input</code>（単数形）である点と <code>api_version="v1beta"</code> の指定に注意してください。</p>
          </div>

          <h2>Part 1 の検証スコアまとめ</h2>
          <table class="data-table">
            <thead>
              <tr><th>区分</th><th>手法</th><th><code>val_200</code> Log Loss</th><th><code>val_200</code> Acc</th><th><code>Fold 0</code> (1k) Log Loss</th><th><code>A - B</code></th></tr>
            </thead>
            <tbody>
              <tr><td>基準値</td><td>ベースライン 0：一様分布 (1/3, 1/3, 1/3)</td><td>1.09861</td><td>0.3500</td><td>1.09861 <em>(全件)</em></td><td>+0.0000</td></tr>
              <tr><td>Offline (参考)</td><td><code>gemma-3-1b-it</code> 学習前（Zero-shot）</td><td>5.34380</td><td>0.3700</td><td>—</td><td>-0.0693</td></tr>
              <tr><td>Offline (提出可)</td><td><strong><code>gemma-3-1b-it</code> + LoRA（<code>FAST_MODE</code> 3.6k件）</strong></td><td><strong>1.08371</strong></td><td><strong>0.4000</strong></td><td><strong>1.08763</strong></td><td>+0.0484 <em>(1k)</em></td></tr>
              <tr><td>任意 (API 参考)</td><td><code>gemini-decision-1</code>（Decisions API 基本設定）</td><td>1.04419</td><td>0.5450</td><td>—</td><td>+0.1400</td></tr>
              <tr><td>任意 (API 参考)</td><td><code>gemini-4-hydrogen</code> Few-shot（Structured Outputs）</td><td>0.88470</td><td>0.6200</td><td>—</td><td>-0.0133</td></tr>
            </tbody>
          </table>

          <h2>Part 2 で取り組むこと</h2>
          <p>Part 1 では 1B モデルの <code>FAST_MODE</code> で一様分布を上回り、オフライン提出までを通しました（<code>LogLoss ≈ 1.084</code>）。一方で大型モデルの参考値（<code>0.885</code>）と比べるとまだ大きな伸びしろがあり、位置バイアス（<code>A - B = +0.0484</code>）も残っています。続く <strong>Part 2</strong> では、Kaggle でよく使われる実践的な改善アプローチでスコアを段階的に引き上げます。</p>
          <ul>
            <li><strong>特徴量エンジニアリング + LightGBM（5-fold CV）</strong>：EDA で見つけた「長い回答が勝つ傾向」や Markdown 構造・TF-IDF を全 57,477 件で学習し、CPU だけで <code>LogLoss = 1.004〜1.017</code> を達成する</li>
            <li><strong>LLM 分類方式の比較とスケールアップ指針</strong>：「次単語予測（CausalLM）」と「分類ヘッド（SequenceClassification）」の仕組みの比較、全件学習や 4B〜9B モデルへの広げ方</li>
            <li><strong>推論時の改善技法（TTA と確率補正）</strong>：A/B スワップ TTA による位置バイアスの解消と、温度スケーリング・Tie 比率補正</li>
            <li><strong>異種モデルアンサンブル</strong>：LLM と LightGBM の予測を検証データ（OOF）で最適に組み合わせ、単体モデルのスコアを上回る</li>
          </ul>

          <div class="callout info">
            <div class="callout-title">次のステップ</div>
            <p>準備ができたら <a href="../kaggle-llm-starter-part2/?lang=ja"><strong>Kaggle × LLM 入門（Part 2）：特徴量設計（LightGBM）・TTA・確率補正・アンサンブルでスコアを伸ばす</strong></a> に進んでみてください。</p>
          </div>
        `,
        en: `
          <p>You now have a working end-to-end pipeline from raw CSVs to fine-tuning <code>gemma-3-1b-it</code> with LoRA and generating an offline Code Competition submission. In the optional section below, we show how to check an upper-bound reference score on <code>val_200</code> using external Gemini APIs (if you prefer not to use an API key, feel free to skip straight to the Part 1 Score Summary).</p>

          <h2>(Optional) Two Reference Benchmarks with <code>google-genai</code></h2>
          <p>If you install <code>pip install google-genai pydantic</code>, you can benchmark two API approaches on the exact same <code>val_200.parquet</code> subset:</p>
          <ul>
            <li><strong>1. <code>gemini-4-hydrogen</code> + Few-shot prompting + Structured Outputs</strong>: Providing two calibrated examples (a clear win <code>0.05 / 0.90 / 0.05</code> and a tie <code>0.25 / 0.25 / 0.50</code>) with a Pydantic JSON schema reaches <strong><code>LogLoss = 0.88470</code> (<code>Acc = 62.0%</code>)</strong>—giving a clear sense of how far strong semantic understanding can push the score.</li>
            <li><strong>2. Decisions API (<code>gemini-decision-1</code>)</strong>: Calling <code>client.decisions.create(model="gemini-decision-1", ...)</code> with <code>http_options={"api_version": "v1beta"}</code> returns choice probabilities (<code>ans.probabilities</code>) directly. Its basic setup scores <code>LogLoss = 1.04419</code> (<code>Acc = 54.5%</code>), and <code>MeanP(A/B/Tie) = (0.499, 0.359, 0.143)</code> clearly illustrates <strong>Position Bias (<code>A - B = +0.1400</code>)</strong> and <strong>Tie under-prediction (<code>14.3%</code> vs. <code>30.9%</code>)</strong>.</li>
          </ul>

          <div class="callout warn">
            <div class="callout-title">Common Pitfalls (When Benchmarking External APIs)</div>
            <p>Wrap API calls in <code>try ... except</code> with a uniform <code>(1/3, 1/3, 1/3)</code> fallback in case a raw Arena prompt triggers content filters (<code>400 prohibited_content</code>). For the Decisions API, remember to set <code>api_version="v1beta"</code> and use the singular <code>input</code> argument.</p>
          </div>

          <h2>Part 1 Score Summary</h2>
          <table class="data-table">
            <thead>
              <tr><th>Category</th><th>Method</th><th><code>val_200</code> Log Loss</th><th><code>val_200</code> Acc</th><th><code>Fold 0</code> (1k) Log Loss</th><th><code>A - B</code></th></tr>
            </thead>
            <tbody>
              <tr><td>Baseline</td><td>Baseline 0: Uniform (1/3, 1/3, 1/3)</td><td>1.09861</td><td>0.3500</td><td>1.09861 <em>(full)</em></td><td>+0.0000</td></tr>
              <tr><td>Offline (Ref.)</td><td><code>gemma-3-1b-it</code> before training (Zero-shot)</td><td>5.34380</td><td>0.3700</td><td>—</td><td>-0.0693</td></tr>
              <tr><td>Offline (Submittable)</td><td><strong><code>gemma-3-1b-it</code> + LoRA (<code>FAST_MODE</code> 3.6k)</strong></td><td><strong>1.08371</strong></td><td><strong>0.4000</strong></td><td><strong>1.08763</strong></td><td>+0.0484 <em>(1k)</em></td></tr>
              <tr><td>Optional (API Ref.)</td><td><code>gemini-decision-1</code> (Decisions API basic)</td><td>1.04419</td><td>0.5450</td><td>—</td><td>+0.1400</td></tr>
              <tr><td>Optional (API Ref.)</td><td><code>gemini-4-hydrogen</code> Few-shot (Structured Outputs)</td><td>0.88470</td><td>0.6200</td><td>—</td><td>-0.0133</td></tr>
            </tbody>
          </table>

          <h2>What We Will Build in Part 2</h2>
          <p>In Part 1, our <code>FAST_MODE</code> 1B model beat the Uniform Baseline and completed the offline submission loop (<code>LogLoss ≈ 1.084</code>), while leaving clear headroom toward the <code>0.885</code> reference and showing mild Position Bias (<code>A - B = +0.0484</code>). In <strong>Part 2</strong>, we will apply core Kaggle techniques to improve our offline solution step by step:</p>
          <ul>
            <li><strong>Feature Engineering + LightGBM (5-fold CV)</strong>: Turn EDA insights (length ratios, Markdown structure, TF-IDF) across all 57,477 rows into a fast CPU model reaching <code>LogLoss = 1.004–1.017</code></li>
            <li><strong>Comparing LLM Formulations &amp; Scaling Up</strong>: Compare Next-Token Logits (<code>CausalLM</code>) vs. Classification Heads (<code>SequenceClassification</code>), and see how full-data training and 4B–9B models unlock sub-<code>1.00</code> LLM scores</li>
            <li><strong>Inference Post-Processing (TTA &amp; Calibration)</strong>: Eliminate Position Bias with A/B Swap TTA and refine probabilities with Temperature Scaling and Tie-ratio calibration</li>
            <li><strong>Heterogeneous Ensembling</strong>: Blend LLM and LightGBM predictions with OOF weight optimization to outperform individual models</li>
          </ul>

          <div class="callout info">
            <div class="callout-title">Next Lab</div>
            <p>Continue to <a href="../kaggle-llm-starter-part2/?lang=en"><strong>Kaggle × LLM Starter (Part 2): Improving Scores with Feature Engineering (LightGBM), TTA, Calibration &amp; Ensembling</strong></a>.</p>
          </div>
        `,
      },
    },
  ],
};
