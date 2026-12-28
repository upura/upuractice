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
          <p>この 2 部作のハンズオンでは、Kaggle の常設コンペ <a href="https://www.kaggle.com/competitions/llm-classification-finetuning" target="_blank" rel="noopener">LLM Classification Finetuning</a> を題材に、AI コーディングエージェントを使いながら機械学習コンペの基本的な進め方を学びます。説明では Antigravity を中心に扱いますが、Codex や Claude Code でも同じ手順で進められます。</p>
          <p>Part 1 では、データの取得と探索的データ分析（EDA）、交差検証（CV）の設計と共通評価スクリプトの作成を経て、オープンモデル <code>gemma-3-1b-it</code> の LoRA ファインチューニングとオフライン初提出までを一通り組み立てます。手元に GPU がなくても、Kaggle の無料 GPU（NVIDIA T4）と Kaggle アカウントがあれば最後まで動かせます。末尾の Step 7 では、任意の参考実験として Gemini API のスコア比較も紹介します。</p>

          <div class="meta-grid">
            <div class="meta-box"><div class="meta-label">所要時間</div><div class="meta-value">約 60 分</div></div>
            <div class="meta-box"><div class="meta-label">対象レベル</div><div class="meta-value">入門〜初級</div></div>
            <div class="meta-box"><div class="meta-label">題材コンペ</div><div class="meta-value"><a href="https://www.kaggle.com/competitions/llm-classification-finetuning" target="_blank" rel="noopener">llm-classification-finetuning</a></div></div>
            <div class="meta-box"><div class="meta-label">実行環境</div><div class="meta-value">ローカル端末 / Cloud Shell 等 + Antigravity<br />（GPU は Kaggle 無料 T4 を利用可）</div></div>
          </div>

          <h2>タスクと評価指標（Multi-class Log Loss）</h2>
          <p>本コンペの元データは、複数の大規模言語モデル（LLM）を人間が比較評価する「Chatbot Arena」の対話ログです。ユーザーの質問（<code>prompt</code>）と匿名化された 2 つの回答（<code>response_a</code>, <code>response_b</code>）から、人間の評価者が「モデル A の勝ち」「モデル B の勝ち」「引き分け（Tie）」のどれを選ぶかを 3 クラスの確率で予測します。</p>
          <ul>
            <li>提出形式は <code>id, winner_model_a, winner_model_b, winner_tie</code> の 4 列で、各行の 3 つの確率の合計を <code>1.0</code> に揃えます。</li>
            <li>評価指標の Multi-class Log Loss は、正解クラスに割り当てた予測確率 <code>p_true</code> に対して <code>-log(p_true)</code> の平均を計算したものです。値が小さいほど良いスコアになります。</li>
          </ul>
          <p>Log Loss では、たとえば正解クラスに <code>0.01</code> しか確率を付けずに外すと <code>-log(0.01) ≈ 4.61</code> と大きなペナルティを受けます。当たるか外れるか（正答率：Accuracy）だけでなく、予測確率が実際の当たりやすさに合っているか（キャリブレーション）がスコアを左右します。なお、すべての行に均等な確率 <code>(1/3, 1/3, 1/3)</code> を割り当てたときの Log Loss は理論上 <code>ln(3) ≈ 1.09861</code> です。まずはこの数値を下回ることを目指します。</p>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/logloss_curve_ja.svg" alt="ペアワイズ比較タスクの入出力と Multi-class Log Loss のペナルティ曲線" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">ペアワイズ比較の 3 クラス確率出力（左）と <code>-log(p)</code> の損失曲線（右）。自信過剰に外すほど（<code>p → 0</code>）損失が急増するため、確率の適切さが重要になります。</figcaption>
          </figure>

          <h2>Code Competition（コード提出型コンペ）の特徴</h2>
          <p>本コンペでは、手元で作った予測 CSV を直接アップロードするのではなく、推論プログラム（Notebook / Script）を Kaggle に提出します。提出後は Kaggle 側のサーバー上で非公開のテストデータに対してコードが自動実行され、採点されます。</p>
          <p>採点時の実行環境はインターネット接続がオフ（<code>enable_internet: false</code>）になるため、外部の商用 API は使えません。オフライン環境で動くオープンモデルや機械学習モデルを用意する必要があります。</p>

          <h2>前提条件チェックリスト</h2>
          <ul class="checklist">
            <li><input type="checkbox" /><div>Python 3.10 以上が動くターミナル環境（手元の macOS / Linux / Windows WSL、または <a href="../setup-cloud-shell-agy/?lang=ja">Google Cloud Shell</a> など）</div></li>
            <li><input type="checkbox" /><div>AI コーディングエージェント（Google Antigravity の <code>agy</code>、Codex、Claude Code など）</div></li>
            <li><input type="checkbox" /><div>Kaggle アカウントと API 認証情報（環境変数 <code>KAGGLE_API_TOKEN</code> または <code>~/.kaggle/kaggle.json</code>。無料 GPU の利用には Kaggle 側での電話番号認証が必要）</div></li>
            <li><input type="checkbox" /><div>（任意・Step 7 のみ）外部 LLM との参考比較も試す場合の <code>GEMINI_API_KEY</code></div></li>
          </ul>
        `,
        en: `
          <p>In this two-part hands-on series, you will work through a machine learning competition workflow using Kaggle's permanent competition <a href="https://www.kaggle.com/competitions/llm-classification-finetuning" target="_blank" rel="noopener">LLM Classification Finetuning</a> and an AI coding agent. Examples use Antigravity, and the same steps work with Codex or Claude Code.</p>
          <p>In Part 1, you will download the data, run Exploratory Data Analysis (EDA), set up Cross-Validation (CV) and a shared evaluation script, fine-tune the open <code>gemma-3-1b-it</code> model with LoRA, and prepare your first offline submission. A free Kaggle account is enough; no local GPU or paid API key is required. Step 7 at the end optionally benchmarks the Gemini API for reference.</p>

          <div class="meta-grid">
            <div class="meta-box"><div class="meta-label">Estimated Time</div><div class="meta-value">~60 minutes</div></div>
            <div class="meta-box"><div class="meta-label">Level</div><div class="meta-value">Beginner</div></div>
            <div class="meta-box"><div class="meta-label">Competition</div><div class="meta-value"><a href="https://www.kaggle.com/competitions/llm-classification-finetuning" target="_blank" rel="noopener">llm-classification-finetuning</a></div></div>
            <div class="meta-box"><div class="meta-label">Environment</div><div class="meta-value">Local Terminal / Cloud Shell + Antigravity<br />(Free Kaggle T4 GPU supported)</div></div>
          </div>

          <h2>Task &amp; Metric (Multi-class Log Loss)</h2>
          <p>The dataset comes from Chatbot Arena, where human judges compare two anonymized LLM responses side by side. Given a user prompt (<code>prompt</code>) and two responses (<code>response_a</code>, <code>response_b</code>), the goal is to predict 3-class probabilities for whether the judge prefers Model A, prefers Model B, or calls a Tie.</p>
          <ul>
            <li>Submissions have 4 columns: <code>id, winner_model_a, winner_model_b, winner_tie</code>, with the three probabilities in each row summing to <code>1.0</code>.</li>
            <li>The evaluation metric, Multi-class Log Loss, averages <code>-log(p_true)</code> across all examples, where <code>p_true</code> is the probability assigned to the true class. Lower is better.</li>
          </ul>
          <p>Under Log Loss, assigning only <code>0.01</code> to the true class incurs a steep penalty (<code>-log(0.01) ≈ 4.61</code>). Beyond getting the top class right (Accuracy), probability calibration (matching predicted confidence to actual win rates) directly affects your score. Predicting uniform probabilities <code>(1/3, 1/3, 1/3)</code> for every row gives <code>ln(3) ≈ 1.09861</code>, which serves as our initial baseline to beat.</p>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/logloss_curve_en.svg" alt="Pairwise comparison input/output and the Multi-class Log Loss penalty curve" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">Pairwise preference 3-class probability output (left) and the <code>-log(p)</code> penalty curve (right). Overconfident misses near <code>p → 0</code> incur steep penalties, so calibration matters.</figcaption>
          </figure>

          <h2>How Kaggle Code Competitions Work</h2>
          <p>Instead of uploading a local CSV directly, this is a Code Competition. You submit a Notebook or Script that Kaggle runs inside an isolated container against a hidden test set.</p>
          <p>Because internet access is disabled during scoring (<code>enable_internet: false</code>), external commercial APIs cannot be called in submissions. Your model needs to run completely offline using open weights or local machine learning libraries.</p>

          <h2>Prerequisites Checklist</h2>
          <ul class="checklist">
            <li><input type="checkbox" /><div>A terminal with Python 3.10+ (local macOS / Linux / Windows WSL, or a cloud environment such as <a href="../setup-cloud-shell-agy/?lang=en">Google Cloud Shell</a>)</div></li>
            <li><input type="checkbox" /><div>An AI coding agent (Google Antigravity <code>agy</code>, Codex, or Claude Code)</div></li>
            <li><input type="checkbox" /><div>A Kaggle account and API credentials via <code>KAGGLE_API_TOKEN</code> or <code>~/.kaggle/kaggle.json</code> (phone verification on Kaggle is required for free GPUs)</div></li>
            <li><input type="checkbox" /><div>(Optional, Step 7 only) A <code>GEMINI_API_KEY</code> if you also want to run the external LLM benchmark</div></li>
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
          <p>作業ディレクトリと Python の仮想環境を作り、Kaggle の Web 画面でコンペと Gemma 3 モデルの規約に同意してからデータをダウンロードします。</p>

          <h2>1. Kaggle Web 画面で 2 つの規約に同意する</h2>
          <p>Kaggle CLI からデータを取得したり、Step 5 で Gemma 3 モデルをマウントしたりするには、事前にブラウザで Kaggle にログインし、次の 2 か所で同意を済ませておく必要があります。</p>
          <ul class="checklist">
            <li><input type="checkbox" /><div>コンペティションのルール同意：<a href="https://www.kaggle.com/competitions/llm-classification-finetuning/rules" target="_blank" rel="noopener">llm-classification-finetuning/rules</a> を開き、「I Understand and Accept」をクリック</div></li>
            <li><input type="checkbox" /><div>Gemma 3 モデルのライセンス同意：<a href="https://www.kaggle.com/models/google/gemma-3" target="_blank" rel="noopener">google/gemma-3</a> を開き、利用規約への同意（Accept / Request Access）を完了</div></li>
          </ul>

          <div class="callout warn">
            <div class="callout-title">規約未同意による 403 Forbidden エラー</div>
            <p>規約に同意する前に CLI からデータ取得やモデル参照を行うと、<code>403 Client Error: Forbidden</code> になります。<code>kaggle competitions list -s llm-classification-finetuning</code> で <code>userHasEntered</code> 列が <code>False</code> の場合は未同意の状態なので、コンペ本体と Gemma 3 モデルの両方で同意してから次に進んでください。</p>
          </div>

          <h2>2. 作業ディレクトリと仮想環境のセットアップ</h2>
          <p>データや実験スクリプトをまとめて管理できるよう、作業ディレクトリと Python の仮想環境（<code>.venv</code>）を作成します。</p>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="p1-s2-venv"></button></div>
            <pre><code data-copy-target="p1-s2-venv">mkdir -p ~/work/kaggle-llm-starter &amp;&amp; cd ~/work/kaggle-llm-starter
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install kaggle six pandas numpy scikit-learn pyarrow tqdm</code></pre>
          </div>

          <div class="callout warn">
            <div class="callout-title">Python 3.12 環境で <code>six</code> が不足する場合</div>
            <p>新しい Python 3.12 環境に <code>pip install kaggle</code> だけを入れた場合、古いバージョンの <code>kaggle</code> CLI では実行時に <code>ModuleNotFoundError: No module named 'six'</code> が出ることがあります。上のコマンドのように <code>six</code> も一緒に入れておくと回避できます。</p>
          </div>

          <h2>3. データのダウンロードと展開</h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="p1-s2-dl"></button></div>
            <pre><code data-copy-target="p1-s2-dl">mkdir -p data
kaggle competitions download -c llm-classification-finetuning -p data/
unzip -o data/llm-classification-finetuning.zip -d data/
ls -lh data/</code></pre>
          </div>
          <p><code>data/</code> の中に <code>train.csv</code>（学習データ・約 57,000 行）、<code>test.csv</code>（テスト用ファイル）、<code>sample_submission.csv</code>（提出サンプル）の 3 つが展開されていれば完了です。</p>
        `,
        en: `
          <p>Create a workspace directory and Python virtual environment, accept the competition and Gemma 3 agreements on the Kaggle website, and download the competition files.</p>

          <h2>1. Accept Two Agreements on Kaggle (Browser)</h2>
          <p>Before downloading competition files or attaching Gemma 3 weights via the Kaggle CLI, sign in to Kaggle in your browser and complete both agreements:</p>
          <ul class="checklist">
            <li><input type="checkbox" /><div>Competition Rules: Open <a href="https://www.kaggle.com/competitions/llm-classification-finetuning/rules" target="_blank" rel="noopener">llm-classification-finetuning/rules</a> and click "I Understand and Accept"</div></li>
            <li><input type="checkbox" /><div>Gemma 3 Model License: Open <a href="https://www.kaggle.com/models/google/gemma-3" target="_blank" rel="noopener">google/gemma-3</a> and accept the license so you can attach <code>google/gemma-3/transformers/gemma-3-1b-it/1</code> on Kaggle's T4 GPU in Step 5</div></li>
          </ul>

          <div class="callout warn">
            <div class="callout-title">403 Forbidden Before Accepting Rules</div>
            <p>Running Kaggle CLI commands before accepting the competition rules or model license returns <code>403 Client Error: Forbidden</code>. You can verify your status with <code>kaggle competitions list -s llm-classification-finetuning</code> and check that <code>userHasEntered</code> is <code>True</code>.</p>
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
            <div class="callout-title">Missing <code>six</code> Package in Python 3.12</div>
            <p>In a fresh Python 3.12 virtual environment, older releases of the <code>kaggle</code> CLI can raise <code>ModuleNotFoundError: No module named 'six'</code>. Installing <code>six</code> alongside <code>kaggle</code> avoids that error.</p>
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
          <p>モデルを作る前に、まずデータの性質を調べる探索的データ分析（EDA）を行います。件数・欠損・ラベルの割合・文章の長さなどを集計し、必要な前処理や予測に効きそうな特徴を把握します。</p>

          <h2>前処理で気をつけたいデータ形式の特徴</h2>
          <p><code>train.csv</code> の <code>prompt</code>・<code>response_a</code>・<code>response_b</code> は通常の文字列ではなく、複数ターンのやり取りを収めた JSON 配列形式の文字列（例：<code>["1ターン目の質問", "2ターン目の質問"]</code>）になっています。実際の対話ログを安全に扱うため、次の 2 点を組み込んだ共通のパース関数を用意しておきます。</p>
          <ul>
            <li>配列の途中に <code>null</code>（空要素）が混ざる行があるため、空文字列 <code>""</code> に置き換えてから結合します。</li>
            <li>ログ収集時の文字数切り詰めなどで絵文字などのサロゲートペアが欠け、壊れた文字コード断片（孤立サロゲート）が混ざる場合への対策として、<code>encode("utf-8", errors="replace").decode("utf-8")</code> で安全に整形します。非公開の <code>test.csv</code> を含む本番推論でも <code>UnicodeEncodeError</code> を防げます。</li>
          </ul>

          <h2>エージェントへの指示例（<code>prepare_data.py</code> の作成）</h2>
          <p>あわせて、次のステップで使う 5 分割の交差検証（<code>StratifiedKFold</code>）用の <code>fold</code> 列と、素早く動作確認するための 200 件の検証セット（<code>val_200.parquet</code>）もこのスクリプトで作っておきます。</p>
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
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;"><code>train.csv</code>（57,477 件）の集計結果。約 3 割が引き分け（Tie）で、文字数に差があり決着がついた比較では長い回答が 61.6% 勝っています。</figcaption>
          </figure>
          <table class="data-table">
            <thead>
              <tr><th>項目</th><th>集計値</th><th>ポイント</th></tr>
            </thead>
            <tbody>
              <tr><td>学習データ総件数</td><td>57,477 件</td><td>5 分割の 1 つ分（Fold 0）は 11,496 件、小規模検証 <code>val_200</code> は 200 件</td></tr>
              <tr><td>クラス比率（A / B / Tie）</td><td>34.91% / 34.19% / 30.90%</td><td>3 クラスほぼ均等で、引き分け（Tie）が約 3 割を占める</td></tr>
              <tr><td>長い回答の勝率</td><td>61.63%（文字数差あり・非 Tie 39,611 件）</td><td>長い回答の方が選ばれやすく、文字数の差は予測の手がかりになる</td></tr>
              <tr><td>複数ターン対話の比率（<code>n_turns &gt; 1</code>）</td><td>13.12%（最大 36 ターン）</td><td>1 往復目だけでなく複数ターンのやり取りを結合して扱う必要がある</td></tr>
              <tr><td>文字数中央値（Prompt / A / B）</td><td>92 / 1,037 / 1,045 文字</td><td>入力長の上限がある LLM では、A と B を個別に切り詰めてから結合する</td></tr>
            </tbody>
          </table>

          <div class="callout warn">
            <div class="callout-title"><code>train.csv</code> にだけある列と <code>test.csv</code> の仮データ</div>
            <p><code>train.csv</code> には回答を生成したモデル名（<code>model_a</code> / <code>model_b</code>）が含まれますが、本番の <code>test.csv</code> は <code>id, prompt, response_a, response_b</code> の 4 列だけです。本番で使えない列を学習に混ぜるデータリークを避けるため、モデル名は入力から除外します。</p>
            <p>また、ダウンロードした <code>test.csv</code> を開くと 3 行しか入っていません。Code Competition では動作確認用の仮データ（プレースホルダ）だけが公開されており、提出後の採点時に約 2.5 万件規模の非公開テストデータへ自動で差し替わります。行数を <code>3</code> と決め打ちせず、何行のデータでも動くコードにしておく必要があります。</p>
          </div>
        `,
        en: `
          <p>Before building models, run Exploratory Data Analysis (EDA) to inspect row counts, missing entries, class ratios, and text lengths. This shows what preprocessing is needed and which signals are worth using.</p>

          <h2>Data Format Details to Handle Safely</h2>
          <p>In <code>train.csv</code>, the <code>prompt</code>, <code>response_a</code>, and <code>response_b</code> columns are stored as JSON-encoded lists of strings representing conversation turns (for example, <code>["turn 1", "turn 2"]</code>). Writing one shared parser that handles two edge cases keeps both training and hidden-test inference safe:</p>
          <ul>
            <li>Some multi-turn lists contain <code>null</code> entries; replace them with empty strings <code>""</code> before joining turns.</li>
            <li>To guard against broken UTF-8 fragments (such as lone surrogates from truncated emojis) in real chat logs or hidden test rows, normalize text with <code>encode("utf-8", errors="replace").decode("utf-8")</code> so saving or tokenizing never raises <code>UnicodeEncodeError</code>.</li>
          </ul>

          <h2>Example Agent Prompt (create <code>prepare_data.py</code>)</h2>
          <p>This script parses the text, assigns a 5-fold Cross-Validation split (covered in Step 4), and saves a fixed 200-row subset (<code>val_200.parquet</code>) for fast checks.</p>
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
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">Breakdown of <code>train.csv</code> (57,477 rows): ~31% Ties, and longer responses win 61.6% of non-tie pairs with unequal lengths.</figcaption>
          </figure>
          <table class="data-table">
            <thead>
              <tr><th>Item</th><th>Value</th><th>Takeaway</th></tr>
            </thead>
            <tbody>
              <tr><td>Total training rows</td><td>57,477</td><td>Fold 0 has 11,496 rows; the quick validation slice <code>val_200</code> has 200 rows</td></tr>
              <tr><td>Class ratio (A / B / Tie)</td><td>34.91% / 34.19% / 30.90%</td><td>Roughly balanced across the 3 classes, with Ties at ~31%</td></tr>
              <tr><td>Longer-response win rate</td><td>61.63% (39,611 non-tie diff-length rows)</td><td>Judges tend to prefer longer responses, so length differences are informative</td></tr>
              <tr><td>Multi-turn ratio (<code>n_turns &gt; 1</code>)</td><td>13.12% (up to 36 turns)</td><td>Join all turns cleanly rather than reading only the first turn</td></tr>
              <tr><td>Median length (Prompt / A / B)</td><td>92 / 1,037 / 1,045 chars</td><td>Truncate A and B separately for fixed-context models so B is not cut off</td></tr>
            </tbody>
          </table>

          <div class="callout warn">
            <div class="callout-title">Train-Only Columns and Placeholder Rows in <code>test.csv</code></div>
            <p><code>train.csv</code> includes <code>model_a</code> and <code>model_b</code> (such as <code>gpt-4</code>), but <code>test.csv</code> only has 4 columns (<code>id, prompt, response_a, response_b</code>). Exclude model names from your features to avoid data leakage.</p>
            <p>If you open the downloaded <code>test.csv</code>, you will see only 3 rows. In Code Competitions, the public file holds placeholder rows for verifying your code; Kaggle automatically replaces it with the hidden test set (~25,000 rows) when scoring your submission. Never hardcode a row count of <code>3</code>.</p>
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
          <p>実験を始める前に、交差検証（CV）の分割と共通の評価スクリプト（<code>evaluate.py</code>）を固定しておきます。</p>

          <h2>1. 交差検証（CV）と検証セットの使い分け</h2>
          <p>手元のデータをすべて学習に使ってしまうと、未知のテストデータに対する性能を事前に確認できません。ここでは 5 分割の層化交差検証（<code>StratifiedKFold</code>）を使います。3 つの正解クラス（A / B / Tie）の比率がどの Fold でも元データとほぼ同じ（約 35% / 34% / 31%）になるように分割する方法です。</p>
          <ul>
            <li><code>Fold 0</code>（11,496 件、または高速検証用の層化 1,000 件）：Fold 1〜4 で学習したモデルの性能を測る検証データとして使います。</li>
            <li><code>val_200.parquet</code>（200 件）：Fold 0 からクラス比率を保って抽出した固定サブセット（A=70, B=68, Tie=62）です。素早い動作確認や、Step 7（任意）の外部 API との横並び比較に使います。</li>
          </ul>
          <p>なお、<code>train.csv</code> 全 57,477 件のうち約 10.0%（ユニーク質問数 51,734 件）は、同じ質問文に対する別モデル同士の対戦です。本ラボではクラス比率を揃える <code>StratifiedKFold</code> を使いますが、同じ質問文が学習と検証にまたがる影響を厳密に避けたい場合は、<code>prompt</code> でグループ化する <code>StratifiedGroupKFold</code> も選択肢になります。</p>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/cv_folds_ja.svg" alt="5 分割の層化交差検証（Stratified 5-Fold CV）と val_200・OOF 予測の関係図" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">5 分割の層化交差検証（Stratified 5-Fold CV）。各 Fold のクラス比率を揃えたうえで順番に検証役を入れ替え、未学習データへの予測を繋ぎ合わせて OOF 予測を作ります（<code>val_200</code> は Fold 0 内から抽出するため学習データと重複しません）。</figcaption>
          </figure>

          <h2>2. <code>evaluate.py</code> で確認する 3 つの指標</h2>
          <ul>
            <li>Multi-class Log Loss：コンペの評価指標です。予測確率が 0 になって対数が発散しないよう微小値でクリップし、各行の合計を 1.0 に正規化してから計算します。</li>
            <li>Accuracy（正答率）：3 クラスのうち最大確率を付けたクラスが正解と一致した割合です。当てる力はあるのに確率が極端すぎて Log Loss が悪化している、といった原因の切り分けに役立ちます。</li>
            <li>クラス別平均予測確率 <code>MeanP(A/B/Tie)</code> と差分 <code>A - B</code>：2 つの回答を比較させると、内容と無関係に「先に書かれている A を選びやすい」位置バイアス（Position Bias）や、引き分け（Tie）を少なく見積もる偏りが出やすくなります。平均予測確率を並べることで偏りを数値で確認できます。</li>
          </ul>

          <h2>3. ベースライン 0（一様分布）を計測する</h2>
          <p>すべての行に <code>(1/3, 1/3, 1/3)</code> を予測した場合のスコアを基準値（ベースライン 0）として計測します。</p>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="p1-s4-eval"></button></div>
            <pre><code data-copy-target="p1-s4-eval">python evaluate.py --uniform</code></pre>
          </div>
          <div class="code-wrap">
            <div class="code-head"><span>output</span></div>
            <pre><code>[Uniform (val_200)] n=200   | LogLoss=1.09861 | Acc=0.3500 | MeanP(A/B/Tie)=(0.3333, 0.3333, 0.3333) | A-B=+0.0000
[Uniform (fold0)]   n=11496 | LogLoss=1.09861 | Acc=0.3491 | MeanP(A/B/Tie)=(0.3333, 0.3333, 0.3333) | A-B=+0.0000</code></pre>
          </div>
          <p>基準スコアは Log Loss = <code>1.09861</code> です。次のステップではオープン LLM をファインチューニングし、この基準値を下回るか確認します。</p>
        `,
        en: `
          <p>Before experimenting with models, lock in your Cross-Validation (CV) split and a shared evaluation script (<code>evaluate.py</code>) so every run is measured under the same conditions.</p>

          <h2>1. Cross-Validation (CV) &amp; Validation Subsets</h2>
          <p>Cross-Validation splits the training data into groups ("folds") so you can train on some folds and evaluate on a held-out fold. We use 5-fold <code>StratifiedKFold</code>, which preserves the original A / B / Tie proportions (~35% / 34% / 31%) in every fold:</p>
          <ul>
            <li><code>Fold 0</code> (11,496 rows, or a 1,000-row stratified slice in fast mode): held-out validation data for models trained on Folds 1–4.</li>
            <li><code>val_200.parquet</code> (200 rows): a fixed stratified subset of Fold 0 (A=70, B=68, Tie=62) used for quick checks and side-by-side comparisons across Part 1 and Part 2.</li>
          </ul>
          <p>About 10.0% of the 57,477 rows share an identical <code>prompt</code> across different model pairs (51,734 unique prompts). We use <code>StratifiedKFold</code> in this starter series, while <code>StratifiedGroupKFold</code> grouped by <code>prompt</code> is a stricter alternative if you want zero prompt overlap between train and validation folds.</p>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/cv_folds_en.svg" alt="Diagram of Stratified 5-Fold Cross-Validation, val_200 subset isolation, and OOF predictions" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">Stratified 5-Fold Cross-Validation rotates the held-out validation fold across all 5 splits and stitches out-of-fold predictions together (<code>val_200</code> is sampled strictly from Fold 0 so it never overlaps with training folds).</figcaption>
          </figure>

          <h2>2. Three Metrics Reported by <code>evaluate.py</code></h2>
          <ul>
            <li>Multi-class Log Loss: the competition metric, computed after clipping probabilities away from 0 and normalizing each row to sum to 1.0.</li>
            <li>Accuracy: how often the highest-probability class matches the true label. Comparing Accuracy with Log Loss helps separate weak predictions from overconfident probability calibration.</li>
            <li>Mean predicted probabilities and <code>A - B</code>: when comparing two responses, LLMs often show Position Bias (favoring whichever response appears first) or under-predict Ties. Printing mean class probabilities makes these tendencies visible.</li>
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
          <p>Our reference baseline is Log Loss = <code>1.09861</code>. Next, we fine-tune an open LLM to beat this score.</p>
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
          <p>ここからは、コンペに提出できるオフラインモデルとして Google のオープンモデル <code>gemma-3-1b-it</code>（約 10 億パラメータの指示応答モデル）をファインチューニングします。</p>
          <p>10 億個のパラメータすべてを更新するには大きな GPU メモリが必要なため、元の重みは固定したまま全体の約 1% にあたる小さな差分行列だけを学習する LoRA（Low-Rank Adaptation）を使います。手元の環境に GPU がなくても、<code>kaggle kernels push</code> を使えば Kaggle の無料 GPU（NVIDIA T4・16 GB VRAM）上で実行できます。</p>

          <h2>1. 次単語予測方式と学習設定のポイント</h2>
          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/gemma_lora_causallm_ja.svg" alt="gemma-3-1b-it + LoRA（次単語予測方式）で A/B/C の 3 トークンロジットから予測確率を抽出する仕組み" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">元の 10 億パラメータを凍結して小さな LoRA 差分行列だけを学習し、応答先頭トークンの <code>"A"</code>・<code>"B"</code>・<code>"C"</code> の 3 ロジットをソフトマックス関数で確率に変換します。</figcaption>
          </figure>
          <ul>
            <li>次単語予測（<code>CausalLM</code>）による 3 クラス確率の取り出し：<code>gemma-3-1b-it</code> のチャットテンプレートに沿って「<code>A</code>（A の勝ち）・<code>B</code>（B の勝ち）・<code>C</code>（引き分け）の 1 文字で答えてください」と入力し、応答先頭トークンにおける <code>"A"</code>・<code>"B"</code>・<code>"C"</code> の 3 つのロジット（確率変換前のスコア）を取り出してソフトマックスで確率化します。事前学習済みの出力層をそのまま使えるため、少量のデータでも確率が整いやすいのが特徴です（分類ヘッドを追加する方式との比較は Part 2 で扱います）。</li>
            <li><code>FAST_MODE</code> による段階的な確認：最初から全データ（約 4.6 万件）を回すのではなく、まずは <code>FAST_MODE = True</code>（学習 3,600 件・検証 1,000 件・1 エポック）で学習からアダプタ保存・評価までを通して確認します。</li>
            <li>項目ごとの切り詰めと元の文字数の明記：入力上限（600 トークン）に収まるよう、Prompt・Response A・Response B の先頭と末尾を個別に残して切り詰めます。切り詰めによって元の長さの情報が消えないよう、見出しに <code>[Response A (length: 1840 chars)]</code> のように元の文字数を添えています。</li>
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
          <p>ファインチューニング前（Zero-shot）の 1B モデルは確率が極端すぎて <code>LogLoss = 5.34380</code> でしたが、3,600 件・1 エポックの LoRA 学習によって <code>val_200</code> で <code>1.08371</code>、Fold 0（1,000 件）で <code>1.08763</code> まで改善し、一様分布ベースライン（<code>1.09861</code>）を下回りました。同時に <code>A - B = +0.0484</code> とやや A 寄りの位置バイアスが残っていることも分かります（Part 2 で対処します）。なお、EDA・CV 確認から LoRA 学習までをまとめた Jupyter Notebook は <a href="https://www.kaggle.com/code/sishihara/upuractice-llm-starter-part-1-train" target="_blank" rel="noopener">upuractice LLM Starter Part 1 Train（<code>sishihara/upuractice-llm-starter-part-1-train</code>）</a> で公開しています。</p>

          <div class="callout warn">
            <div class="callout-title">Kaggle T4 で Gemma 3 を動かすときの注意点</div>
            <ul>
              <li>T4 GPU は <code>bfloat16</code> に非対応で、Gemma 3 を半精度（<code>float16</code>）で動かすと計算途中に値が溢れて <code>NaN</code> が出やすくなります。1B モデルは単精度（<code>dtype=torch.float32</code>）でも約 4 GB のため、LoRA と <code>gradient_checkpointing_enable()</code> を併用すれば 16 GB VRAM 内で安定して学習できます。</li>
              <li>Kaggle の GPU イメージによっては古い <code>torchao 0.10.0</code> が入っており、<code>get_peft_model()</code> 実行時に <code>ImportError</code> が出ることがあります。<code>is_torchao_available</code> を無効化する 2 行を入れておくとオフラインのまま回避できます。</li>
              <li>高速トークナイザと <code>DataLoader(num_workers &gt; 0)</code> の併用はプロセス分岐後に停止（デッドロック）することがあるため、<code>os.environ["TOKENIZERS_PARALLELISM"] = "false"</code> と <code>num_workers=0</code> を指定しておくと安全です。</li>
              <li><code>kernel-metadata.json</code> の <code>title</code>（<code>Gemma 3</code>）と <code>id</code> の末尾（<code>gemma-3</code>）はハイフンの有無を揃えます。また、Kaggle の無料 GPU には週あたりの時間上限と同時実行数（最大 2 セッション）の制限があります。</li>
            </ul>
          </div>
        `,
        en: `
          <p>Now let's build an offline submittable model by fine-tuning Google's open 1-billion-parameter instruction-tuned model, <code>gemma-3-1b-it</code>, on the competition data.</p>
          <p>Updating all 1B parameters requires substantial GPU memory, so we use LoRA (Low-Rank Adaptation): base weights stay frozen while small adapter matrices (~1.3% of total parameters) are trained. Even without a local GPU, <code>kaggle kernels push</code> lets you run training on Kaggle's free NVIDIA T4 GPU (16 GB VRAM).</p>

          <h2>1. Next-Token Logits &amp; Training Setup</h2>
          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/gemma_lora_causallm_en.svg" alt="Pipeline extracting 3-class probabilities from gemma-3-1b-it + LoRA next-token logits" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">Freeze the 1B base model, train lightweight LoRA adapters, and apply softmax across the 3 next-token logits for <code>"A"</code>, <code>"B"</code>, and <code>"C"</code>.</figcaption>
          </figure>
          <ul>
            <li>3-class probabilities from next-token logits (<code>CausalLM</code>): using Gemma 3's chat template, we ask the model to answer with a single letter (<code>A</code> for Response A, <code>B</code> for Response B, <code>C</code> for Tie) and apply softmax to the three logits (raw pre-probability scores) at the first assistant token. Reusing the pretrained output head helps probabilities stabilize even on small subsets (we compare this with a classification head in Part 2).</li>
            <li>Fast end-to-end check with <code>FAST_MODE</code>: start with <code>FAST_MODE = True</code> (3,600 training rows, 1,000 validation rows, 1 epoch) to verify training, adapter saving, and evaluation before scaling up to the full dataset.</li>
            <li>Per-field head+tail truncation with length headers: keep both the start and end of Prompt, Response A, and Response B within a 600-token budget, and include original character counts in each section header (such as <code>[Response A (length: 1840 chars)]</code>) so length information is preserved.</li>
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
          <p>Before fine-tuning (Zero-shot), the 1B model produced overly sharp probabilities (<code>LogLoss = 5.34380</code>). One epoch of LoRA training on 3,600 rows brought it to <code>1.08371</code> on <code>val_200</code> and <code>1.08763</code> on Fold 0 (1,000 rows), beating the Uniform Baseline (<code>1.09861</code>). Notice also the mild Position Bias (<code>A - B = +0.0484</code>), which we address in Part 2. The companion Jupyter Notebook covering EDA, CV, and LoRA training is available at <a href="https://www.kaggle.com/code/sishihara/upuractice-llm-starter-part-1-train" target="_blank" rel="noopener">upuractice LLM Starter Part 1 Train (<code>sishihara/upuractice-llm-starter-part-1-train</code>)</a>.</p>

          <div class="callout warn">
            <div class="callout-title">Notes for Running Gemma 3 on Kaggle T4</div>
            <ul>
              <li>T4 GPUs do not support native <code>bfloat16</code>, and plain <code>float16</code> often overflows to <code>NaN</code> in Gemma 3. Running the 1B model in <code>dtype=torch.float32</code> (~4 GB) with LoRA and <code>gradient_checkpointing_enable()</code> fits in 16 GB VRAM without <code>NaN</code>s.</li>
              <li>Some Kaggle GPU images ship with older <code>torchao 0.10.0</code>, which can trigger an <code>ImportError</code> inside <code>get_peft_model()</code>. Disabling <code>is_torchao_available</code> works around this while staying offline.</li>
              <li>Set <code>os.environ["TOKENIZERS_PARALLELISM"] = "false"</code> and <code>num_workers=0</code> so fast tokenizers and multiprocessing workers do not deadlock after fork.</li>
              <li>Keep <code>id</code> aligned with the slugified <code>title</code> (<code>gemma-3</code>), and watch Kaggle's weekly GPU hour quota and 2-session batch limit.</li>
            </ul>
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
          <p>学習済み LoRA アダプタ（<code>lora_adapter/</code>）が保存できたら、Kaggle に提出するためのオフライン推論スクリプトを作ります。</p>
          <p>Code Competition では提出時の実行時間に上限があるため、「重みの学習（事前実行）」と「テストデータの推論（提出実行）」を別々のカーネルに分けるのが一般的です。Step 5 の学習カーネルを <code>kernel_sources</code> に指定すると、出力の <code>lora_adapter/</code> をインターネット接続オフ（<code>enable_internet: false</code>）のまま読み込めます。</p>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/offline_submission_flow_ja.svg" alt="Code Competition（Internet Off）における動作確認と本番採点の 2 段階実行フロー" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">保存時は仮置き 3 行の公開 <code>test.csv</code> で完走を確認し、提出（Submit）ボタンを押すと非公開の本番テストデータに差し替わって同じスクリプトがオフライン再実行されます。</figcaption>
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
          <p>オフライン環境では外部通信を試みるとエラーになるため、モデルやトークナイザの読み込みに <code>local_files_only=True</code> を明示し、カレントディレクトリに <code>submission.csv</code> を書き出します。</p>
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

          <p><code>kaggle kernels push -p kaggle_submit_offline/</code> でプッシュして正常終了（公開の 3 行データなら T4 上で約 1 分）を確認したら、Kaggle Web 画面の該当 Notebook ページから「Submit to Competition」を押してリーダーボードに提出できます。</p>

          <div class="callout info">
            <div class="callout-title">参考 Kaggle Code（Part 1 オフライン推論提出 Notebook）</div>
            <p>本ステップに対応する Jupyter Notebook は、<a href="https://www.kaggle.com/code/sishihara/upuractice-llm-starter-part-1-submit" target="_blank" rel="noopener">upuractice LLM Starter Part 1 Submit（<code>sishihara/upuractice-llm-starter-part-1-submit</code>）</a> で公開しています。</p>
          </div>

          <h2>提出前チェックリスト</h2>
          <ul class="checklist">
            <li><input type="checkbox" /><div><code>enable_internet: false</code> を設定し、すべてのモデル・トークナイザ読み込みに <code>local_files_only=True</code> を付けていること</div></li>
            <li><input type="checkbox" /><div>出力ファイルがカレントディレクトリの <code>submission.csv</code> で、列名が <code>id, winner_model_a, winner_model_b, winner_tie</code> と一致していること</div></li>
            <li><input type="checkbox" /><div>予測値に欠損（<code>NaN</code>）や負の値がなく、各行の合計が <code>1.0</code> になっていること</div></li>
            <li><input type="checkbox" /><div>行数 <code>3</code> を前提にした決め打ちコードがないこと（公開 <code>test.csv</code> は仮置きの 3 行であり、採点時に約 2.5 万件規模の非公開テストデータへ差し替わる）</div></li>
          </ul>
        `,
        en: `
          <p>Once your trained LoRA adapter (<code>lora_adapter/</code>) is saved, build an offline inference script that can be submitted to the competition.</p>
          <p>Because Code Competitions cap submission runtime, it is standard to separate training from inference: attach Step 5's training kernel via <code>kernel_sources</code> and run an inference-only script with <code>enable_internet: false</code> to generate <code>submission.csv</code>.</p>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/offline_submission_flow_en.svg" alt="Two-stage execution flow of Kaggle Code Competitions with Internet Off" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">Code Competitions verify your script on the 3-row public placeholder <code>test.csv</code> first, then re-run the same script offline against the hidden full test set upon submission.</figcaption>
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
          <p>Pass <code>local_files_only=True</code> to every <code>from_pretrained</code> call so libraries never attempt network requests inside the offline container.</p>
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

          <p>Once <code>kaggle kernels push -p kaggle_submit_offline/</code> finishes cleanly (~1 minute on the 3-row placeholder file on T4), open the kernel page on Kaggle and click "Submit to Competition" to score it on the leaderboard.</p>

          <div class="callout info">
            <div class="callout-title">Reference Kaggle Code (Part 1 Offline Submission Notebook)</div>
            <p>You can view the companion Jupyter Notebook at <a href="https://www.kaggle.com/code/sishihara/upuractice-llm-starter-part-1-submit" target="_blank" rel="noopener">upuractice LLM Starter Part 1 Submit (<code>sishihara/upuractice-llm-starter-part-1-submit</code>)</a>.</p>
          </div>

          <h2>Pre-Submission Checklist</h2>
          <ul class="checklist">
            <li><input type="checkbox" /><div><code>enable_internet: false</code> is set and every model and tokenizer load specifies <code>local_files_only=True</code></div></li>
            <li><input type="checkbox" /><div><code>submission.csv</code> is written to the current directory with exact columns <code>id, winner_model_a, winner_model_b, winner_tie</code></div></li>
            <li><input type="checkbox" /><div>Predictions contain no <code>NaN</code> or negative values, and each row sums to <code>1.0</code></div></li>
            <li><input type="checkbox" /><div>Row count is never hardcoded to <code>3</code> (the public <code>test.csv</code> has 3 placeholder rows and is swapped for ~25,000 hidden test rows during scoring)</div></li>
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
          <p>ここまでで、前処理から <code>gemma-3-1b-it</code> の LoRA 学習・オフライン提出までが一通り動きました。前半の任意パートでは、実際の Kaggle 提出には使えないものの「外部の大型 LLM で同じ <code>val_200</code> を解くとどの程度のスコアになるか」という参考値を Gemini API で確認する方法を紹介します。API キーを使わない場合は、そのまま後半の「Part 1 の検証スコアまとめ」へ進んで構いません。</p>

          <h2>（任意）<code>google-genai</code> SDK による 2 つの参考実験</h2>
          <p><code>pip install google-genai pydantic</code> を追加すると、同じ <code>val_200.parquet</code>（200 件）に対して次の 2 通りで予測確率を取得できます。</p>
          <ol>
            <li><code>gemini-4-hydrogen</code> + Few-shot プロンプティング + 構造化出力（Structured Outputs）：プロンプト内に「明確な勝ちの例（<code>0.05 / 0.90 / 0.05</code>）」と「引き分けの例（<code>0.25 / 0.25 / 0.50</code>）」の 2 例を示し、Pydantic スキーマで JSON 形式の確率を受け取ります。結果は <code>LogLoss = 0.88470</code>（Accuracy <code>62.0%</code>）となり、大型モデルでの参考スコアとして 0.88 台という目安が得られます。</li>
            <li>Decisions API（<code>gemini-decision-1</code>）：<code>http_options={"api_version": "v1beta"}</code> を指定して <code>client.decisions.create(model="gemini-decision-1", ...)</code> の <code>choice</code> 型を使うと、選択肢ごとの確率分布（<code>ans.probabilities</code>）を直接取得できます。基本設定では <code>LogLoss = 1.04419</code>（Accuracy <code>54.5%</code>）となり、<code>MeanP(A/B/Tie) = (0.499, 0.359, 0.143)</code> から位置バイアス（<code>A - B = +0.1400</code>）と Tie の過小評価（<code>14.3%</code> 対 実データ <code>30.9%</code>）を確認できます。</li>
          </ol>

          <div class="callout warn">
            <div class="callout-title">外部 API で検証するときの注意点</div>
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
              <tr><td>Offline (提出可)</td><td><code>gemma-3-1b-it</code> + LoRA（<code>FAST_MODE</code> 3.6k件）</td><td>1.08371</td><td>0.4000</td><td>1.08763</td><td>+0.0484 <em>(1k)</em></td></tr>
              <tr><td>任意 (API 参考)</td><td><code>gemini-decision-1</code>（Decisions API 基本設定）</td><td>1.04419</td><td>0.5450</td><td>—</td><td>+0.1400</td></tr>
              <tr><td>任意 (API 参考)</td><td><code>gemini-4-hydrogen</code> Few-shot（Structured Outputs）</td><td>0.88470</td><td>0.6200</td><td>—</td><td>-0.0133</td></tr>
            </tbody>
          </table>

          <h2>Part 2 で取り組むこと</h2>
          <p>Part 1 では 1B モデルの <code>FAST_MODE</code> で一様分布を下回り、オフライン提出までを通しました（<code>LogLoss ≈ 1.084</code>）。ただ、大型モデルの参考値（<code>0.885</code>）とはまだ差があり、位置バイアス（<code>A - B = +0.0484</code>）も残っています。続く Part 2 では、特徴量設計や推論時の工夫を組み合わせてスコアを改善していきます。</p>
          <ul>
            <li>特徴量エンジニアリング + LightGBM（5-fold CV）：EDA で確認した文字数差や Markdown 構造・TF-IDF を全 57,477 件で学習し、CPU だけで <code>LogLoss = 1.004〜1.017</code> を確認する</li>
            <li>LLM 分類方式の比較とスケールアップ指針：次単語予測（<code>CausalLM</code>）と分類ヘッド（<code>SequenceClassification</code>）の違い、および全件学習や 4B〜9B モデルへ広げる際の考え方</li>
            <li>推論時の改善手法（TTA と確率補正）：A/B スワップ TTA による位置バイアスの軽減と、温度スケーリング・Tie 比率補正</li>
            <li>異種モデルアンサンブル（重み付き平均）：LLM と LightGBM の予測確率を検証データ（OOF）で重み付き平均し、提出スクリプトへ統合する</li>
          </ul>

          <div class="callout info">
            <div class="callout-title">次のステップ</div>
            <p>準備ができたら <a href="../kaggle-llm-starter-part2/?lang=ja">Kaggle × LLM 入門（Part 2）：特徴量設計（LightGBM）・TTA・確率補正・アンサンブルでスコアを伸ばす</a> に進んでみてください。</p>
          </div>
        `,
        en: `
          <p>You now have an end-to-end pipeline from raw CSVs to fine-tuning <code>gemma-3-1b-it</code> with LoRA and producing an offline submission. The optional section below shows how to check reference scores on <code>val_200</code> using external Gemini APIs (skip straight to the Part 1 Score Summary if you prefer not to use an API key).</p>

          <h2>(Optional) Two Reference Benchmarks with <code>google-genai</code></h2>
          <p>After installing <code>pip install google-genai pydantic</code>, you can benchmark two API setups on the same <code>val_200.parquet</code> subset:</p>
          <ol>
            <li><code>gemini-4-hydrogen</code> + Few-shot prompting + Structured Outputs: passing two calibrated examples (a decisive win <code>0.05 / 0.90 / 0.05</code> and a tie <code>0.25 / 0.25 / 0.50</code>) with a Pydantic JSON schema reaches <code>LogLoss = 0.88470</code> (<code>Acc = 62.0%</code>), giving a reference mark for what a large model achieves on this slice.</li>
            <li>Decisions API (<code>gemini-decision-1</code>): calling <code>client.decisions.create(model="gemini-decision-1", ...)</code> with <code>http_options={"api_version": "v1beta"}</code> returns choice probabilities (<code>ans.probabilities</code>) directly. The basic setup scores <code>LogLoss = 1.04419</code> (<code>Acc = 54.5%</code>), and <code>MeanP(A/B/Tie) = (0.499, 0.359, 0.143)</code> highlights both Position Bias (<code>A - B = +0.1400</code>) and Tie under-prediction (<code>14.3%</code> vs. <code>30.9%</code>).</li>
          </ol>

          <div class="callout warn">
            <div class="callout-title">Notes When Benchmarking External APIs</div>
            <p>Wrap API calls in <code>try ... except</code> with a uniform <code>(1/3, 1/3, 1/3)</code> fallback in case a raw Arena prompt triggers content filters (<code>400 prohibited_content</code>). For the Decisions API, make sure to set <code>api_version="v1beta"</code> and pass the singular <code>input</code> argument.</p>
          </div>

          <h2>Part 1 Score Summary</h2>
          <table class="data-table">
            <thead>
              <tr><th>Category</th><th>Method</th><th><code>val_200</code> Log Loss</th><th><code>val_200</code> Acc</th><th><code>Fold 0</code> (1k) Log Loss</th><th><code>A - B</code></th></tr>
            </thead>
            <tbody>
              <tr><td>Baseline</td><td>Baseline 0: Uniform (1/3, 1/3, 1/3)</td><td>1.09861</td><td>0.3500</td><td>1.09861 <em>(full)</em></td><td>+0.0000</td></tr>
              <tr><td>Offline (Ref.)</td><td><code>gemma-3-1b-it</code> before training (Zero-shot)</td><td>5.34380</td><td>0.3700</td><td>—</td><td>-0.0693</td></tr>
              <tr><td>Offline (Submittable)</td><td><code>gemma-3-1b-it</code> + LoRA (<code>FAST_MODE</code> 3.6k)</td><td>1.08371</td><td>0.4000</td><td>1.08763</td><td>+0.0484 <em>(1k)</em></td></tr>
              <tr><td>Optional (API Ref.)</td><td><code>gemini-decision-1</code> (Decisions API basic)</td><td>1.04419</td><td>0.5450</td><td>—</td><td>+0.1400</td></tr>
              <tr><td>Optional (API Ref.)</td><td><code>gemini-4-hydrogen</code> Few-shot (Structured Outputs)</td><td>0.88470</td><td>0.6200</td><td>—</td><td>-0.0133</td></tr>
            </tbody>
          </table>

          <h2>What We Will Build in Part 2</h2>
          <p>In Part 1, our <code>FAST_MODE</code> 1B model beat the Uniform Baseline and completed the offline submission loop (<code>LogLoss ≈ 1.084</code>), though a gap remains relative to the <code>0.885</code> API reference and mild Position Bias persists (<code>A - B = +0.0484</code>). In Part 2, we improve the offline pipeline with four core techniques:</p>
          <ul>
            <li>Feature Engineering + LightGBM (5-fold CV): train a CPU model across all 57,477 rows using length ratios, Markdown structure, and TF-IDF, reaching <code>LogLoss = 1.004–1.017</code></li>
            <li>Comparing LLM Formulations &amp; Scaling Up: compare Next-Token Logits (<code>CausalLM</code>) with Classification Heads (<code>SequenceClassification</code>), and review full-data training and 4B–9B scaling</li>
            <li>Inference Post-Processing (TTA &amp; Calibration): reduce Position Bias with A/B Swap TTA and adjust probabilities with Temperature Scaling and Tie-ratio calibration</li>
            <li>Heterogeneous Ensembling (Weighted Average): combine LLM and LightGBM probabilities using a weighted average tuned on OOF predictions</li>
          </ul>

          <div class="callout info">
            <div class="callout-title">Next Lab</div>
            <p>Continue to <a href="../kaggle-llm-starter-part2/?lang=en">Kaggle × LLM Starter (Part 2): Improving Scores with Feature Engineering (LightGBM), TTA, Calibration &amp; Ensembling</a>.</p>
          </div>
        `,
      },
    },
  ],
};
