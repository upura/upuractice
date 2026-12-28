/* Bilingual Hands-on Lab Data: Kaggle x LLM Starter (Part 2) */
window.LAB_DATA = {
  slug: "kaggle-llm-starter-part2",
  title: {
    ja: "Kaggle × LLM 入門（Part 2）：特徴量設計（LightGBM）・TTA・確率補正・アンサンブルでスコアを伸ばす",
    en: "Kaggle × LLM Starter (Part 2): Improving Scores with Feature Engineering (LightGBM), TTA, Calibration & Ensembling",
  },
  steps: [
    // =========================================================================
    // Step 1: Part 1 Recap & 4 Improvement Directions
    // =========================================================================
    {
      minutes: 5,
      title: {
        ja: "Part 1 の振り返りとスコアを伸ばす 4 つのアプローチ",
        en: "Part 1 Recap & Four Ways to Improve Your Score",
      },
      html: {
        ja: `
          <p><a href="../kaggle-llm-starter-part1/?lang=ja">Part 1</a> では、探索的データ分析（EDA）・5 分割の交差検証（CV）・共通評価スクリプト <code>evaluate.py</code> を準備し、オープンモデル <code>gemma-3-1b-it</code> の LoRA ファインチューニング（<code>FAST_MODE</code>）で一様分布ベースライン（<code>1.09861</code>）を下回る <code>LogLoss = 1.08371</code>（<code>val_200</code>）とオフライン提出パイプラインまでを作成しました。</p>
          <p>Part 2 では、この提出パイプラインをもとに 4 つの改善手法を試し、検証スコアの変化を確認します。</p>

          <div class="meta-grid">
            <div class="meta-box"><div class="meta-label">所要時間</div><div class="meta-value">約 60 分</div></div>
            <div class="meta-box"><div class="meta-label">対象レベル</div><div class="meta-value">初級〜中級</div></div>
            <div class="meta-box"><div class="meta-label">前提ラボ</div><div class="meta-value"><a href="../kaggle-llm-starter-part1/?lang=ja">Kaggle × LLM 入門（Part 1）</a></div></div>
            <div class="meta-box"><div class="meta-label">実行環境</div><div class="meta-value">ローカル端末 / Cloud Shell 等 + Antigravity<br />（GPU は手元または Kaggle 無料 T4）</div></div>
          </div>

          <h2>Part 2 で試す 4 つの手法</h2>
          <ol>
            <li>表形式モデル（TF-IDF + メタ特徴量 + LightGBM）：文字数や Markdown 書式・語彙の重なりを特徴量にして全 57,477 件で学習し、CPU だけでも安定したスコアが出ることを確認します。</li>
            <li>LLM 分類方式の比較とスケールアップ指針：Part 1 の次単語予測（<code>CausalLM</code>）と、もう 1 つの代表的な方式である分類ヘッド（<code>SequenceClassification</code>）を比較し、データ量やモデル規模を広げる際の考え方を整理します。</li>
            <li>推論時の工夫（A/B スワップ TTA と確率補正）：モデルを再学習せずに、表示順による位置バイアスや確率の偏りを調整します。</li>
            <li>異種モデルアンサンブル（重み付き平均）とオフライン提出への統合：仕組みの異なる LLM と LightGBM の予測確率を重み付き平均で統合します。</li>
          </ol>

          <h2>事前確認チェックリスト</h2>
          <ul class="checklist">
            <li><input type="checkbox" /><div>Part 1 で作成した <code>data/train_folds.parquet</code>・<code>data/val_200.parquet</code>・<code>evaluate.py</code>、および Step 5 の Gemma 3 予測 CSV が作業ディレクトリにあること（ローカル端末でも Cloud Shell でも同様に実行できます）</div></li>
            <li><input type="checkbox" /><div>表形式モデルと重み最適化で使う追加パッケージをインストールしておくこと：<code>pip install lightgbm scipy</code></div></li>
          </ul>

          <div class="callout info">
            <div class="callout-title">OOF（Out-of-Fold）予測とは？</div>
            <p>5 分割の交差検証（5-fold CV）では、「Fold 1〜4 で学習して Fold 0 を予測」「Fold 0, 2〜4 で学習して Fold 1 を予測」という処理を 5 回繰り返します。各データが検証用グループになったときの予測値を全 57,477 件分つなぎ合わせたものが OOF（Out-of-Fold）予測です。学習データ全体に対して未知データ相当のスコアを測ったり、重み付き平均の重みを調整したりするのに使います。</p>
          </div>
        `,
        en: `
          <p>In <a href="../kaggle-llm-starter-part1/?lang=en">Part 1</a>, you ran Exploratory Data Analysis (EDA), set up 5-fold Cross-Validation (CV) and <code>evaluate.py</code>, fine-tuned <code>gemma-3-1b-it</code> with LoRA (<code>FAST_MODE</code>, reaching <code>LogLoss = 1.08371</code> on <code>val_200</code>), and verified an offline submission script.</p>
          <p>In Part 2, you will test four improvement techniques on top of that pipeline and measure how each change affects validation scores.</p>

          <div class="meta-grid">
            <div class="meta-box"><div class="meta-label">Estimated Time</div><div class="meta-value">~60 minutes</div></div>
            <div class="meta-box"><div class="meta-label">Level</div><div class="meta-value">Beginner–Intermediate</div></div>
            <div class="meta-box"><div class="meta-label">Prerequisite</div><div class="meta-value"><a href="../kaggle-llm-starter-part1/?lang=en">Kaggle × LLM Starter (Part 1)</a></div></div>
            <div class="meta-box"><div class="meta-label">Environment</div><div class="meta-value">Local Terminal / Cloud Shell + Antigravity<br />(Local GPU or Free Kaggle T4)</div></div>
          </div>

          <h2>Four Techniques Covered in Part 2</h2>
          <ol>
            <li>Tabular modeling (TF-IDF + Meta Features + LightGBM): train a gradient boosted tree model on full-text length, formatting, and word-overlap features across all 57,477 rows on CPU.</li>
            <li>Comparing LLM formulations &amp; scaling up: compare Part 1's Next-Token Logits (<code>CausalLM</code>) against a Classification Head (<code>SequenceClassification</code>), and review how to scale data and model size.</li>
            <li>Inference post-processing (A/B Swap TTA &amp; calibration): reduce Position Bias and adjust predicted probabilities without retraining.</li>
            <li>Heterogeneous ensembling (weighted average) &amp; offline integration: combine LLM and LightGBM probabilities with a weighted average tuned on Out-of-Fold predictions.</li>
          </ol>

          <h2>Pre-flight Checklist</h2>
          <ul class="checklist">
            <li><input type="checkbox" /><div><code>data/train_folds.parquet</code>, <code>data/val_200.parquet</code>, <code>evaluate.py</code>, and your Gemma 3 validation CSVs from Part 1 are in your workspace</div></li>
            <li><input type="checkbox" /><div>Install the tree-model and optimization packages: <code>pip install lightgbm scipy</code></div></li>
          </ul>

          <div class="callout info">
            <div class="callout-title">What are Out-of-Fold (OOF) predictions?</div>
            <p>In 5-fold CV, you train 5 models, each holding out 1 fold for validation while training on the other 4 folds. Concatenating the held-out predictions across all 5 folds yields Out-of-Fold (OOF) predictions covering all 57,477 training rows without leakage. OOF predictions let you measure full-dataset performance and tune post-processing or weighted-average weights safely.</p>
          </div>
        `,
      },
    },

    // =========================================================================
    // Step 2: Feature Engineering + LightGBM (5-fold CV)
    // =========================================================================
    {
      minutes: 15,
      title: {
        ja: "特徴量エンジニアリング + LightGBM（5-fold CV で全件学習）",
        en: "Feature Engineering + LightGBM (Full-Data 5-fold CV)",
      },
      html: {
        ja: `
          <p>Part 1 の <code>FAST_MODE</code>（1B モデル・3,600 件・600 トークン上限）では、長い回答の途中を省略して一部データだけで学習したため <code>LogLoss ≈ 1.084</code> でした。次に、GPU を使わずに CPU だけで全 57,477 件・全文の特徴を扱える LightGBM（勾配ブースティング決定木：GBDT）を試します。</p>

          <h2>作成する特徴量とデータリークを防ぐ設計</h2>
          <p>Part 1 の EDA で確認した「文字数に差があり勝敗がついた対話の 61.63% で長い回答が勝つ」という傾向や、文章の構造を数値の列（特徴量）に変換します。</p>
          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/lgbm_pipeline_ja.svg" alt="データリークを防ぎながらメタ特徴量と Fold 内 TF-IDF 特徴量を作成して LightGBM を学習するフロー図" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">行ごとに計算できる長さ・書式の特徴量（上）と、検証データの情報漏れを防ぐため各 Fold の学習データ内だけで fit する TF-IDF・入れ子交差検証の特徴量（下）を組み合わせて LightGBM を学習します。</figcaption>
          </figure>
          <ul>
            <li>長さ・比率のメタ特徴量：Prompt と回答 A・B の文字数・単語数・行数・段落数、A と B の差（<code>a - b</code>）、差の絶対値、対数比（<code>log1p(len_a) - log1p(len_b)</code>）、質問の長さに対する回答の長さの比、対話のターン数。</li>
            <li>Markdown・書式の特徴量：コードブロック（<code>\`\`\`</code>）、インラインコード、太字（<code>**</code>）、箇条書き、番号付きリスト、見出し（<code>#</code>）、疑問符・感嘆符・数字や英大文字の割合と、それらの A/B 差分。文章が構造化されているかどうかを数値で表します。</li>
            <li>単語の重なりと TF-IDF 特徴量（各 Fold の学習データ内だけで計算）：
              <ul>
                <li>Jaccard 類似度：2 つの文章に共通して含まれる単語の割合（質問と A、質問と B、A と B の類似度）。</li>
                <li>TF-IDF と次元削減（SVD）：TF-IDF はその文章に特徴的な単語ほど高い重みを付けるベクトル化手法です。8,000 次元のままでは列が多いため、コサイン類似度に加えて特異値分解（<code>TruncatedSVD(8)</code>）で 8 列に圧縮します。</li>
                <li>線形モデルの予測確率（入れ子交差検証）：TF-IDF ベクトルから軽量な線形分類器（<code>SGDClassifier(loss="log_loss")</code>）で予測した 3 クラス確率を特徴量に加えます。データリークを防ぐため、TF-IDF の学習と線形モデルの 3 分割入れ子交差検証（inner CV）は、必ず各 Fold の学習データの中だけで行います。</li>
              </ul>
            </li>
          </ul>

          <h2>エージェントへの指示例（<code>train_lgbm.py</code>）</h2>
          <div class="code-wrap">
            <div class="code-head"><span>prompt</span><button class="copy-btn" data-copy="p2-s2-prompt"></button></div>
            <pre><code data-copy-target="p2-s2-prompt">data/train_folds.parquet を使って 5-fold CV で LightGBM を学習する train_lgbm.py を作成してください。
- 文字数・差分・対数比・Markdown 記号数・単語の Jaccard 類似度をメタ特徴量として作成
- データリークを防ぐため、各 Fold の学習データのみで TfidfVectorizer(max_features=8000, sublinear_tf=True, dtype=np.float32) を fit し、コサイン類似度・TruncatedSVD(8)・学習データ内 3-fold の SGDClassifier(loss="log_loss") 予測確率を特徴量に追加
- 5-fold OOF、Fold 0 全件、val_200 の 3 つを evaluate.py で評価し、予測 CSV を results/ に保存</code></pre>
          </div>

          <h2>検証結果（公開 Notebook 実行ログ・5-fold 全体 306.1 秒）</h2>
          <div class="code-wrap">
            <div class="code-head"><span>output</span></div>
            <pre><code>[TF-IDF+Meta+LGBM (5-fold OOF)] n=57477 | LogLoss=1.01739 | Acc=0.4847 | MeanP(A/B/Tie)=(0.3497, 0.3431, 0.3072) | A-B=+0.0065
[TF-IDF+Meta+LGBM (Fold 0)]     n=11496 | LogLoss=1.02066 | Acc=0.4835 | MeanP(A/B/Tie)=(0.3520, 0.3408, 0.3072) | A-B=+0.0112
[TF-IDF+Meta+LGBM (val_200)]    n=200   | LogLoss=1.00427 | Acc=0.5200 | MeanP(A/B/Tie)=(0.3498, 0.3471, 0.3031) | A-B=+0.0027</code></pre>
          </div>
          <p>CPU のみ・約 5 分（ローカルの 2 コア環境でも約 9 分）の学習で、<code>val_200</code> の Log Loss が <code>1.00427</code>（5-fold OOF 全件で <code>1.01739</code>）まで改善しました。特徴量の重要度上位には <code>jaccard_a_b</code>・<code>svd_0</code>・<code>tfidf_lr_a/b/tie</code>・<code>cos_ab</code> などが並び、平均予測確率も <code>(0.350, 0.343, 0.307)</code> と実データのクラス比率 <code>(0.349, 0.342, 0.309)</code> に近い値になっています。LLM が題材のコンペであっても、文字数や語彙統計を使った GBDT は有力なベースライン兼アンサンブル候補になります。</p>

          <div class="callout warn">
            <div class="callout-title">CPU での計算時間を抑える設定</div>
            <p>57,477 件の長文に対して 2 語連続（<code>ngram_range=(1, 2)</code>）の TF-IDF と通常の <code>LogisticRegression</code> を 5-fold のループ内で繰り返すと、CPU コア数の少ない環境では 15 分以上かかることがあります。1 語単位（<code>ngram_range=(1, 1), max_features=8000, min_df=10, dtype=np.float32</code>）と <code>SGDClassifier(loss="log_loss")</code> を組み合わせると、スコアをほとんど落とさずに計算時間を抑えられます。</p>
          </div>
        `,
        en: `
          <p>In Part 1, our <code>FAST_MODE</code> 1B LLM trained on 3,600 truncated examples scored <code>LogLoss ≈ 1.084</code>. Next, let's build a complementary model that uses all 57,477 full-length rows on CPU with LightGBM (a Gradient Boosted Decision Tree library), turning Part 1's EDA observations into numeric features.</p>

          <h2>Features &amp; Leak-Free Design</h2>
          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/lgbm_pipeline_en.svg" alt="Leak-free feature engineering pipeline combining row-wise meta features and per-fold TF-IDF inner-CV features into LightGBM" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">Combine row-wise length and Markdown features (top) with TF-IDF, SVD, and 3-fold inner-CV linear probabilities fit strictly inside each outer training fold (bottom).</figcaption>
          </figure>
          <ul>
            <li>Length &amp; ratio meta features: character, word, line, and paragraph counts for Prompt / A / B; differences (<code>a - b</code>), absolute differences, log-ratios (<code>log1p(len_a) - log1p(len_b)</code>), response-to-prompt length ratios, and turn count.</li>
            <li>Markdown &amp; formatting features: counts of code blocks (<code>\`\`\`</code>), inline code, bold markers (<code>**</code>), bulleted and numbered lists, headings (<code>#</code>), punctuation, digit and uppercase ratios, and their A–B differences.</li>
            <li>Word overlap &amp; per-fold TF-IDF features:
              <ul>
                <li>Jaccard similarity: fraction of unique words shared between Prompt–A, Prompt–B, and A–B.</li>
                <li>TF-IDF &amp; dimensionality reduction (SVD): TF-IDF weights words by how specific they are to a document. Alongside cosine similarities, <code>TruncatedSVD(8)</code> compresses the 8,000-word difference vector <code>Xa - Xb</code> into 8 numeric columns.</li>
                <li>Inner-CV linear probabilities: a lightweight linear classifier (<code>SGDClassifier(loss="log_loss")</code>) predicts 3-class probabilities from TF-IDF vectors. To avoid data leakage, both the TF-IDF vectorizer and a 3-fold inner CV are fit strictly inside each outer training fold.</li>
              </ul>
            </li>
          </ul>

          <h2>Example Agent Prompt (<code>train_lgbm.py</code>)</h2>
          <div class="code-wrap">
            <div class="code-head"><span>prompt</span><button class="copy-btn" data-copy="p2-s2-prompt"></button></div>
            <pre><code data-copy-target="p2-s2-prompt">Create train_lgbm.py to run 5-fold CV LightGBM on data/train_folds.parquet:
- Build length, ratio, Markdown formatting, and word Jaccard similarity features.
- To avoid data leakage, fit TfidfVectorizer(max_features=8000, sublinear_tf=True, dtype=np.float32) on each training fold only; add cosine similarities, TruncatedSVD(8), and 3-fold inner-CV SGDClassifier(loss="log_loss") probabilities.
- Evaluate 5-fold OOF, full Fold 0, and val_200 with evaluate.py and save CSVs under results/.</code></pre>
          </div>

          <h2>Validation Result (Public Notebook Log, 306.1s total for 5 folds)</h2>
          <div class="code-wrap">
            <div class="code-head"><span>output</span></div>
            <pre><code>[TF-IDF+Meta+LGBM (5-fold OOF)] n=57477 | LogLoss=1.01739 | Acc=0.4847 | MeanP(A/B/Tie)=(0.3497, 0.3431, 0.3072) | A-B=+0.0065
[TF-IDF+Meta+LGBM (Fold 0)]     n=11496 | LogLoss=1.02066 | Acc=0.4835 | MeanP(A/B/Tie)=(0.3520, 0.3408, 0.3072) | A-B=+0.0112
[TF-IDF+Meta+LGBM (val_200)]    n=200   | LogLoss=1.00427 | Acc=0.5200 | MeanP(A/B/Tie)=(0.3498, 0.3471, 0.3031) | A-B=+0.0027</code></pre>
          </div>
          <p>In ~5 minutes on CPU (~9 minutes on a 2-core machine), LightGBM reaches <code>1.00427</code> on <code>val_200</code> and <code>1.01739</code> across 5-fold OOF. Top features include <code>jaccard_a_b</code>, <code>svd_0</code>, <code>tfidf_lr_a/b/tie</code>, and <code>cos_ab</code>, and its mean predicted probabilities <code>(0.350, 0.343, 0.307)</code> stay close to the true class priors <code>(0.349, 0.342, 0.309)</code>. Even in LLM competitions, a tabular GBDT built on length and lexical features makes a solid baseline and ensemble partner.</p>

          <div class="callout warn">
            <div class="callout-title">Keeping CPU Runtime Manageable</div>
            <p>Fitting word bigrams (<code>ngram_range=(1, 2)</code>) and full <code>LogisticRegression</code> inside 5 outer folds over 57,477 long texts can take over 15 minutes on a 2-core machine. Using unigrams (<code>max_features=8000, min_df=10, dtype=np.float32</code>) with <code>SGDClassifier(loss="log_loss")</code> achieves comparable accuracy in much less time.</p>
          </div>
        `,
      },
    },

    // =========================================================================
    // Step 3: LLM Formulations (CausalLM vs SequenceClassification) & Scaling Up
    // =========================================================================
    {
      minutes: 12,
      title: {
        ja: "LLM 分類方式の比較（次単語予測 vs 分類ヘッド）とスケールアップ指針",
        en: "Comparing LLM Formulations (Next-Token vs. Classification Head) & Scaling Up",
      },
      html: {
        ja: `
          <p>次に、LLM の学習方式を見直します。Part 1 Step 5 では <code>AutoModelForCausalLM</code> を使って <code>"A"</code> / <code>"B"</code> / <code>"C"</code> の次単語ロジットを取り出しましたが、もう 1 つよく使われるのが <code>AutoModelForSequenceClassification(num_labels=3)</code> で 3 クラス分類用の線形層（分類ヘッド）を末尾に追加する方式です。</p>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/llm_head_comparison_ja.svg" alt="次単語予測（AutoModelForCausalLM）と分類ヘッド（AutoModelForSequenceClassification）の構造比較図" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">事前学習済みの出力層 <code>lm_head</code> をそのまま使う次単語予測方式（左）と、3 クラス専用の線形層 <code>score</code> を新規追加して学習する分類ヘッド方式（右）。</figcaption>
          </figure>

          <h2>1. 分類ヘッド方式（<code>SequenceClassification</code>）のコード構成</h2>
          <p>分類ヘッド方式では、新しく初期化される線形層（<code>score</code>）も LoRA と一緒に学習・保存されるよう、<code>LoraConfig</code> に <code>modules_to_save=["score"]</code> を指定します。</p>
          <div class="code-wrap">
            <div class="code-head"><span>python (SequenceClassification setup)</span><button class="copy-btn" data-copy="p2-s3-seqcls"></button></div>
            <pre><code data-copy-target="p2-s3-seqcls">from peft import LoraConfig, TaskType, get_peft_model
from transformers import AutoModelForSequenceClassification

model = AutoModelForSequenceClassification.from_pretrained(
    model_dir, num_labels=3, dtype=torch.float32, attn_implementation="sdpa",
)
lora_cfg = LoraConfig(
    task_type=TaskType.SEQ_CLS,
    r=16, lora_alpha=32, lora_dropout=0.05,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj"],
    modules_to_save=["score"],  # 新規追加された 3 クラス分類層もあわせて学習・保存する
)
model = get_peft_model(model, lora_cfg)</code></pre>
          </div>

          <h2>2. 次単語予測（<code>CausalLM</code>）と分類ヘッド（<code>SequenceClassification</code>）の比較</h2>
          <p>2 つの方式の違いと、公開 Notebook（<code>FAST_MODE</code>・1 エポック・Kaggle T4）で実行した次単語予測方式の実測値を以下にまとめます。分類ヘッド方式は上の参照コードのみを掲載しており、公開 Notebook では実行していません。</p>
          <table class="data-table">
            <thead>
              <tr><th>観点</th><th>次単語予測（<code>CausalLM</code>・Part 1 で使用）</th><th>分類ヘッド（<code>SequenceClassification</code>）</th></tr>
            </thead>
            <tbody>
              <tr><td>仕組み</td><td>対話プロンプト末尾（<code>&lt;start_of_turn&gt;model\n</code>）の次に出る <code>"A"</code>/<code>"B"</code>/<code>"C"</code> の 3 ロジットを抽出</td><td>最終トークンの表現ベクトルの上に 3 クラス用の線形層（<code>score.weight</code>）を新規追加</td></tr>
              <tr><td>初期値の違い</td><td>事前学習済みの単語出力層をそのまま使う（ランダムな追加層がない）</td><td>追加した <code>score.weight</code> はランダムな初期値から学習を始める</td></tr>
              <tr><td>単体推論（TTA なし）</td><td>Fold 0 (1k) <code>LogLoss = 1.08763</code>（<code>val_200</code>: <code>1.08371</code>）</td><td>公開 Notebook では未実行（参照コードのみ）</td></tr>
              <tr><td>TTA・温度補正適用後</td><td>Fold 0 (1k) TTA <code>1.08723</code> → 温度補正後 <code>LogLoss = 1.08563</code> / <code>Acc = 40.10%</code></td><td>公開 Notebook では未実行（参照コードのみ）</td></tr>
              <tr><td>特徴と使い分け</td><td>学習前（<code>5.3438</code>）から 1 エポックで穏やかな確率に整い、少量データでの立ち上げに向いている</td><td>分類専用の層を自由に学習できる一方、ランダムな初期値から始まるため少ないステップ数では確率が極端になりやすい。全データ・複数エポックで学習するときの選択肢で、次ステップの TTA・温度補正とあわせて使う</td></tr>
            </tbody>
          </table>

          <div class="callout info">
            <div class="callout-title">なぜ 1B モデル（<code>FAST_MODE</code>・3,600 件）は LightGBM（<code>1.017</code>）よりスコアが低いのか</div>
            <p>Chatbot Arena で比較されているのは GPT-4 や Claude 3 といった大型モデル同士の回答です。1B モデル（学習前の正答率 37.0%）を全体の約 6% のデータ（500〜600 トークン上限）で 1 エポックだけ学習した設定では <code>LogLoss ≈ 1.085〜1.088</code> 前後になるのに対し、LightGBM は全 57,477 件・全文の長さと語彙統計を使えるため <code>1.017</code> まで届きます。</p>
            <p>オフラインの LLM で LightGBM を上回り <code>1.00</code> 以下（Part 1 Step 7 で確認した <code>0.88</code> 台の領域）へ近づけるには、<code>FAST_MODE</code> でパイプラインの動作を確認したあと、(1) 全データ学習（<code>FAST_MODE = False</code>・45,981 件）と入力トークン長の拡大（1,024〜2,048 トークン）、(2) <code>gemma-3-4b-it</code> や <code>gemma-2-9b-it</code> など 4B〜9B クラスのモデルへのスケールアップ、と進めるのが現実的です。なお、Code Competition の本番採点には 9 時間の制限（非公開テストデータは約 2.5 万件規模）があります。今回の 1B モデル（<code>fp32</code>・T4×1）は 2 パスの TTA 込みでも約 4.4 時間で完走できますが、4B〜9B モデルや複数 Fold アンサンブルへ広げる際は、4-bit / 8-bit 量子化や T4×2（2 枚の GPU への並列分割推論）を併用して制限時間内に収めます。</p>
          </div>
        `,
        en: `
          <p>Next, let's examine how classification is formulated for an LLM. In Part 1 Step 5 we used <code>AutoModelForCausalLM</code> to extract next-token logits for <code>"A"</code>, <code>"B"</code>, and <code>"C"</code>. Another common option is <code>AutoModelForSequenceClassification(num_labels=3)</code>, which attaches a 3-class linear classification head on top of the final hidden state.</p>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/llm_head_comparison_en.svg" alt="Architectural comparison between Next-Token CausalLM and SequenceClassification Head" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">Next-token prediction reuses the pretrained <code>lm_head</code> (left), whereas <code>SequenceClassification</code> attaches a newly initialized 3-class linear head <code>score</code> trained via <code>modules_to_save</code> (right).</figcaption>
          </figure>

          <h2>1. Setting Up a Classification Head (<code>SequenceClassification</code>)</h2>
          <p>When adding a new classification layer (<code>score</code>), pass <code>modules_to_save=["score"]</code> inside <code>LoraConfig</code> so the new head is trained and saved alongside your LoRA adapters:</p>
          <div class="code-wrap">
            <div class="code-head"><span>python (SequenceClassification setup)</span><button class="copy-btn" data-copy="p2-s3-seqcls"></button></div>
            <pre><code data-copy-target="p2-s3-seqcls">from peft import LoraConfig, TaskType, get_peft_model
from transformers import AutoModelForSequenceClassification

model = AutoModelForSequenceClassification.from_pretrained(
    model_dir, num_labels=3, dtype=torch.float32, attn_implementation="sdpa",
)
lora_cfg = LoraConfig(
    task_type=TaskType.SEQ_CLS,
    r=16, lora_alpha=32, lora_dropout=0.05,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj"],
    modules_to_save=["score"],  # Train and save the newly initialized 3-class head
)
model = get_peft_model(model, lora_cfg)</code></pre>
          </div>

          <h2>2. Comparing the Two Formulations</h2>
          <p>The table below contrasts both formulations and lists measured results for the next-token approach from the public notebook (<code>FAST_MODE</code>, 1 epoch, Kaggle T4). The classification-head approach is shown as reference code only and is not run in the public notebook.</p>
          <table class="data-table">
            <thead>
              <tr><th>Aspect</th><th>Next-Token Logits (<code>CausalLM</code>, Part 1)</th><th>Classification Head (<code>SequenceClassification</code>)</th></tr>
            </thead>
            <tbody>
              <tr><td>How it works</td><td>Extracts the 3 logits for tokens <code>"A"</code>, <code>"B"</code>, <code>"C"</code> right after <code>&lt;start_of_turn&gt;model\n</code></td><td>Adds a 3-class linear layer (<code>score.weight</code>) on top of the last token's hidden state</td></tr>
              <tr><td>Initialization</td><td>Reuses the pretrained language modeling head (no random layers)</td><td><code>score.weight</code> starts from random weights</td></tr>
              <tr><td>Single-pass (no TTA)</td><td>Fold 0 (1k) <code>LogLoss = 1.08763</code> (<code>val_200</code>: <code>1.08371</code>)</td><td>Not run in the public notebook (reference code only)</td></tr>
              <tr><td>With TTA &amp; Temp. Scaling</td><td>Fold 0 (1k) TTA <code>1.08723</code> → TempScale <code>LogLoss = 1.08563</code> / <code>Acc = 40.10%</code></td><td>Not run in the public notebook (reference code only)</td></tr>
              <tr><td>Behavior &amp; fit</td><td>Calibrates from Zero-shot (<code>5.3438</code>) to balanced priors in 1 epoch; convenient for small-data prototyping</td><td>Learns a dedicated head freely, but starts from random weights and tends toward overconfident probabilities with few steps; suited to full-data, multi-epoch training paired with TTA and Temperature Scaling</td></tr>
            </tbody>
          </table>

          <div class="callout info">
            <div class="callout-title">Why does the 1B <code>FAST_MODE</code> model (3,600 rows) trail LightGBM (<code>1.017</code>)?</div>
            <p>Chatbot Arena pairs outputs from large models such as GPT-4 and Claude 3. A 1B model (37.0% zero-shot accuracy) trained for 1 epoch on ~6% of the data (~500–600 token limit) lands around <code>LogLoss ≈ 1.085–1.088</code>, whereas LightGBM uses all 57,477 full-length rows (<code>1.017</code>).</p>
            <p>Once your pipeline is verified in <code>FAST_MODE</code>, pushing offline LLMs past LightGBM and below <code>1.00</code> requires (1) training on all 45,981 rows (<code>FAST_MODE = False</code>) with a longer 1,024–2,048 token window, and (2) moving up to 4B–9B open models such as <code>gemma-3-4b-it</code> or <code>gemma-2-9b-it</code>. Keep Kaggle's 9-hour submission limit in mind (~25,000 hidden test rows): our 1B <code>fp32</code> setup finishes 2-pass TTA in ~4.4 hours on one T4, while 4B–9B models or multi-fold LLM ensembles need 4-bit/8-bit quantization and T4×2 parallel inference to stay within the budget.</p>
          </div>
        `,
      },
    },

    // =========================================================================
    // Step 4: Inference Improvements - A/B Swap TTA & Probability Calibration
    // =========================================================================
    {
      minutes: 13,
      title: {
        ja: "推論時の改善技法：A/B スワップ TTA と確率キャリブレーション補正",
        en: "Inference Post-Processing: A/B Swap TTA & Probability Calibration",
      },
      html: {
        ja: `
          <p>モデルを再学習しなくても、推論方法や出力確率の後処理でスコアや安定性を改善できることがあります。ここではペア比較タスクでよく使われる 2 つの手法を確認します。</p>

          <h2>手法 1：A/B スワップ TTA（テスト時データ拡張による位置バイアスの軽減）</h2>
          <p>TTA（Test-Time Augmentation：テスト時データ拡張）は、推論時に入力データの見せ方を変えて複数回予測し、その平均をとることで予測のブレや偏りを抑える手法です。</p>
          <p>Part 1 Step 5 の Gemma 3 LoRA では <code>A - B = +0.0484</code>（Step 7 の Decisions API では <code>+0.1400</code>）と、表示位置による偏り（位置バイアス）が残っていました。そこで通常の順序 <code>(Prompt, A, B)</code> と、A と B を入れ替えた <code>(Prompt, B, A)</code> の 2 通りで推論し、入れ替えた側の A・B の確率を元の対応に戻してから平均します。</p>
          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/ab_swap_tta_ja.svg" alt="A/B スワップ TTA で列 [1, 0, 2] を入れ替えて平均し位置バイアスを解消する仕組み" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">A と B を入れ替えて推論した出力は 0 列目（1 番目の回答）が B、1 列目（2 番目の回答）が A に対応するため、<code>[:, [1, 0, 2]]</code> で元の並びに揃えてから平均します。</figcaption>
          </figure>
          <div class="code-wrap">
            <div class="code-head"><span>python</span><button class="copy-btn" data-copy="p2-s4-tta"></button></div>
            <pre><code data-copy-target="p2-s4-tta"># probs_orig: 元の順序 [A, B, Tie] で推論した予測確率 (N, 3)
# probs_swap_raw: Response B を A 枠、Response A を B 枠に入れて推論した予測確率 (N, 3)
probs_swap = probs_swap_raw[:, [1, 0, 2]]  # 0 列目と 1 列目を入れ替えて元の A/B の向きに揃える
probs_tta = 0.5 * (probs_orig + probs_swap)</code></pre>
          </div>
          <p>各モデルでの A/B スワップ TTA の検証結果は次の通りです。</p>
          <ul>
            <li><code>gemma-3-1b-it</code>（次単語予測・Fold 0 1,000 件）：位置バイアス <code>A - B</code> が <code>+0.0484 → -0.0006</code> とほぼ解消し、Accuracy が <code>37.0% → 40.1%</code>、Log Loss が <code>1.08763 → 1.08723</code> に改善しました。</li>
            <li>（参考）<code>gemini-decision-1</code>（<code>val_200</code>）：<code>A - B</code> が <code>+0.1400 → +0.0237</code> に縮小し、Log Loss が <code>1.04419 → 1.02402</code>（-0.02017）、Accuracy が <code>54.5% → 59.0%</code> に改善しました。</li>
          </ul>
          <p>数行の追加で位置バイアスを大きく抑えられるため、Part 1 Step 6 の提出スクリプト（<code>submit_offline.py</code>）にも組み込んでおくと効果的です。なお、決定木ベースの LightGBM でも分岐条件が完全な A/B 対称にはならないため、推論時に A と B の特徴量を入れ替えて平均する同様の TTA が使えます。</p>

          <h2>手法 2：温度スケーリング（Temperature Scaling）と引き分け比率の補正</h2>
          <p>評価指標が Log Loss の場合、予測確率が極端（自信過剰）だったり、特定のクラス（今回の引き分け Tie＝約 31%）を少なく見積もりすぎたりするとスコアが悪化します。</p>
          <ul>
            <li>温度スケーリング（Temperature Scaling）：ロジット（または対数確率 <code>log(p)</code>）を正の定数 <code>T</code> で割ってからソフトマックスにかける <code>softmax(logits / T)</code> という後処理です。<code>T &gt; 1</code> にすると尖りすぎた確率が穏やかになり、<code>T &lt; 1</code> にすると控えめな確率がはっきりします。調整するパラメータがスカラー 1 個だけなので過学習しにくく、公開 Notebook の Gemma 3（次単語予測 + TTA）では <code>T = 0.636</code> で <code>1.08723 → 1.08563</code> に改善しました（同じ 1,000 件の中を 5 分割する入れ子交差検証でも <code>1.08673</code> と改善を確認できます）。</li>
            <li>クラス事前確率（Tie 比率）の考慮：EDA で確認した「約 31% が引き分けになる」という分布の偏りを反映させるのも有効です。参考検証として <code>gemini-decision-1</code> の評価指示に「約 31% が引き分けになるため、差が小さい場合は Tie を選ぶこと」と明記したところ、<code>MeanP(Tie)</code> が <code>0.143 → 0.251</code> になり、A/B TTA とあわせて Log Loss が <code>1.04419 → 0.93065</code>（-0.11354）まで改善しました。オフラインモデルでも、検証データ（OOF）上でクラスごとのバイアス項を微調整することで同様の補正ができます。</li>
          </ul>
        `,
        en: `
          <p>Even without retraining, inference-time augmentation and probability calibration can improve Multi-class Log Loss. Here are two techniques commonly used in pairwise comparison tasks.</p>

          <h2>Technique 1: A/B Swap TTA (Reducing Position Bias)</h2>
          <p>Test-Time Augmentation (TTA) runs inference on transformed versions of each test input and averages the predictions to reduce variance or directional bias.</p>
          <p>In Part 1 Step 5, our fine-tuned Gemma 3 model showed a mild preference for the first slot (<code>A - B = +0.0484</code>; and <code>+0.1400</code> on the optional Decisions API). Running inference twice, once in original order <code>(Prompt, A, B)</code> and once swapped <code>(Prompt, B, A)</code>, and swapping the A/B columns back before averaging cancels out that asymmetry:</p>
          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/ab_swap_tta_en.svg" alt="Diagram showing A/B Swap TTA column re-alignment [1, 0, 2] and averaging" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">In the swapped pass, slot 0 predicts Response B and slot 1 predicts Response A, so re-indexing via <code>[:, [1, 0, 2]]</code> aligns both passes before averaging.</figcaption>
          </figure>
          <div class="code-wrap">
            <div class="code-head"><span>python</span><button class="copy-btn" data-copy="p2-s4-tta"></button></div>
            <pre><code data-copy-target="p2-s4-tta"># probs_orig: (N, 3) probabilities for [A, B, Tie]
# probs_swap_raw: (N, 3) probabilities when Response B is placed in slot A and A in slot B
probs_swap = probs_swap_raw[:, [1, 0, 2]]  # Swap columns 0 and 1 back to original A/B order
probs_tta = 0.5 * (probs_orig + probs_swap)</code></pre>
          </div>
          <p>Validation results for A/B Swap TTA:</p>
          <ul>
            <li><code>gemma-3-1b-it</code> (Next-Token Logits, Fold 0 1,000 rows): Position Bias <code>A - B</code> dropped from <code>+0.0484 → -0.0006</code>, Accuracy rose from <code>37.0% → 40.1%</code>, and Log Loss improved from <code>1.08763 → 1.08723</code>.</li>
            <li>(Reference) <code>gemini-decision-1</code> (<code>val_200</code>): <code>A - B</code> shrank from <code>+0.1400 → +0.0237</code>, Log Loss improved from <code>1.04419 → 1.02402</code> (-0.02017), and Accuracy rose from <code>54.5% → 59.0%</code>.</li>
          </ul>
          <p>Adding these few lines to Part 1's <code>submit_offline.py</code> reliably suppresses slot bias. Because GBDT tree splits are not strictly symmetric in A and B either, averaging LightGBM predictions over original and A/B-swapped features works as well.</p>

          <h2>Technique 2: Temperature Scaling &amp; Tie-Ratio Calibration</h2>
          <p>Under Log Loss, overly sharp probabilities or systematic class under-prediction (such as under-predicting the 30.9% Tie class) hurt the score.</p>
          <ul>
            <li>Temperature Scaling: dividing logits (or log-probabilities <code>log(p)</code>) by a positive scalar <code>T</code> before softmax (<code>softmax(logits / T)</code>) adjusts overall confidence (<code>T &gt; 1</code> softens overconfident predictions; <code>T &lt; 1</code> sharpens cautious ones). Fitting a single scalar carries low overfitting risk. In the public notebook, Gemma 3 (next-token + TTA) got <code>T = 0.636</code>, improving Log Loss from <code>1.08723 → 1.08563</code> (and <code>1.08673</code> under 5-fold nested CV across those 1,000 rows).</li>
            <li>Aligning with the ~31% Tie prior: reflecting the dataset's class distribution helps too. On <code>val_200</code>, noting in <code>gemini-decision-1</code>'s prompt that ~31% of Chatbot Arena comparisons end in a tie lifted <code>MeanP(Tie)</code> from <code>0.143 → 0.251</code> and, together with A/B TTA, improved Log Loss from <code>1.04419 → 0.93065</code> (-0.11354). For offline models, tuning per-class logit offsets on OOF predictions achieves a similar adjustment.</li>
          </ul>
        `,
      },
    },

    // =========================================================================
    // Step 5: Heterogeneous Ensembling & Offline Submission Integration
    // =========================================================================
    {
      minutes: 10,
      title: {
        ja: "異種モデルアンサンブル（重み付き平均）とオフライン提出への統合",
        en: "Heterogeneous Ensembling (Weighted Average) & Offline Submission",
      },
      html: {
        ja: `
          <p>アンサンブル（Ensemble）は、複数のモデルの予測を組み合わせる手法の総称です。ここでは最も基本的で扱いやすい「予測確率の重み付き平均」を使います。似た構造のモデルを並べるよりも、文章の文脈を読む LLM と、全文の長さ・書式・語彙統計を捉える LightGBM のように仕組みの異なるモデル（異種モデル）を組み合わせる方が、互いの弱点を補いやすくなります。</p>

          <h2>1. 検証データ（OOF）を使った重み付き平均の重み探索</h2>
          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/heterogeneous_ensemble_ja.svg" alt="LightGBM と Fine-tuned LLM の OOF 予測を用いた異種モデルアンサンブル重み最適化の仕組み" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">統計・書式に強い LightGBM と文脈理解に強い LLM の OOF 予測を使い、検証データ上で Log Loss が最小になる重み付き平均の比率 <code>w*</code> を求めます。</figcaption>
          </figure>
          <p>単純な等重み（0.5 : 0.5）で平均するのではなく、検証データ上で Multi-class Log Loss が最小になる非負の重み（合計 1.0）を <code>scipy.optimize.minimize</code> で求めます。</p>
          <div class="code-wrap">
            <div class="code-head"><span>python (ensemble.py excerpt)</span><button class="copy-btn" data-copy="p2-s5-ens"></button></div>
            <pre><code data-copy-target="p2-s5-ens">from scipy.optimize import minimize
from sklearn.metrics import log_loss

def optimize_weights(y_true, prob_list):
    n = len(prob_list)
    def loss_fn(w):
        w = np.clip(w, 0, 1); w /= w.sum()
        weighted_probs = sum(wi * pi for wi, pi in zip(w, prob_list))
        return log_loss(y_true, np.clip(weighted_probs, 1e-15, 1.0), labels=[0, 1, 2])
    res = minimize(loss_fn, np.ones(n) / n, method="SLSQP",
                   bounds=[(0, 1)] * n, constraints={"type": "eq", "fun": lambda w: w.sum() - 1})
    return res.x / res.x.sum()</code></pre>
          </div>

          <h2>2. 重み付き平均の検証結果からわかる 2 つの性質</h2>
          <ul>
            <li>モデル間の精度差が大きい場合：公開 Notebook では、<code>FAST_MODE</code>（3,600 件）の Gemma 3 TTA + 温度補正（Fold 0 の 1,000 件: <code>1.08563</code>）と全件学習の LightGBM（同じ 1,000 件: <code>1.02457</code>）を重み付き平均すると、最適重みは <code>w_gemma = 0.0092</code>、<code>w_lgbm = 0.9908</code> となり、結果は <code>1.02457</code> と LightGBM 単体とほぼ同じでした。学習量が少ない LLM を混ぜても、重み最適化によって比率がほぼ 0 になるため、単体よりスコアが悪化するのを防げます。</li>
            <li>十分な精度がある LLM と LightGBM の場合：文脈理解力の高い LLM の予測と LightGBM（単体 <code>val_200: 1.00427</code>）を同じ重み付き平均で組み合わせると、どちらも単体スコアを上回ります。
              <ul>
                <li><code>Decisions (Tie 考慮 + TTA) (0.73) + LightGBM (0.27)</code>：<code>0.93065 → 0.91495</code>（-0.01570 改善）</li>
                <li><code>gemini-4-hydrogen (0.76) + LightGBM (0.24)</code>：<code>0.88470 → 0.85956</code>（-0.02514 改善・Accuracy <code>63.5%</code>）</li>
              </ul>
            </li>
          </ul>
          <p>全データ学習（<code>FAST_MODE = False</code>）や 4B〜9B クラスのオープンモデルで LLM 単体が <code>1.00</code> を下回る段階に入ると、このような「LLM 約 75% ＋ LightGBM 約 25%」の重み付き平均がリーダーボードでも安定した改善につながります。なお、今回の <code>FAST_MODE</code> では Fold 0（1,000 件）のホールドアウト予測（参考 API との重み付き平均は <code>val_200</code>）上で重みを求めて評価していますが、厳密に過大評価を防ぐなら全 57,477 件の 5-fold OOF 予測を揃えたうえで、温度補正や重み付き平均の重み自体も Fold 外（nested / out-of-fold）で検証するのが望ましいです。</p>

          <h2>3. オフライン提出スクリプトへの統合方法</h2>
          <p>Part 1 Step 6 のオフライン提出パイプラインに Part 2 の処理を組み込むには、計算量に応じて次の手順をとります。</p>
          <ol>
            <li>LightGBM の用意：本ラボの 5-fold LightGBM は CPU で約 5 分と軽いため、下の参考 Notebook のように提出用 Notebook の中でそのまま 5-fold 学習からテスト予測まで実行しても 9 時間の制限時間内に余裕をもって収まります。特徴量が増えて学習が重くなった段階では、学習カーネル側で各 Fold モデルと TF-IDF / SVD 変換器を <code>joblib.dump</code> で事前保存し、<code>lora_adapter/</code> と一緒にマウントして推論専用にします。</li>
            <li>2 モデルのテスト推論：オフライン環境（<code>enable_internet: false</code>）で <code>test.csv</code> に対し、(a) Gemma 3 の A/B スワップ TTA（＋温度スケーリング）予測と (b) LightGBM 5-fold 平均予測をそれぞれ計算します。</li>
            <li>重み付き平均で統合：検証データ上で求めた重み <code>(w_llm, w_lgbm)</code> を使って予測確率の重み付き平均を計算し、<code>submission.csv</code> に書き出します。</li>
          </ol>

          <div class="callout info">
            <div class="callout-title">参考 Kaggle Code（Part 2 LightGBM + TTA + 重み付き平均 提出 Notebook）</div>
            <p>Part 1 の学習済み LoRA Notebook（<a href="https://www.kaggle.com/code/sishihara/upuractice-llm-starter-part-1-train" target="_blank" rel="noopener"><code>sishihara/upuractice-llm-starter-part-1-train</code></a>）をマウントし、5-fold LightGBM・Gemma 3 の A/B スワップ TTA・温度スケーリング・重み付き平均を通してオフラインで <code>submission.csv</code> を生成する Jupyter Notebook は、<a href="https://www.kaggle.com/code/sishihara/upuractice-llm-starter-part-2-ensemble" target="_blank" rel="noopener">upuractice LLM Starter Part 2 Ensemble（<code>sishihara/upuractice-llm-starter-part-2-ensemble</code>）</a> で公開しています。</p>
          </div>
        `,
        en: `
          <p>Ensembling combines predictions from multiple models. Here we use the simplest method: taking a weighted average of predicted probabilities. Pairing different model families, such as an LLM (reading dialogue context) and LightGBM (capturing full-text length, formatting, and lexical statistics), helps cover what each model misses on its own.</p>

          <h2>1. Finding Optimal Weights on OOF Predictions</h2>
          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/heterogeneous_ensemble_en.svg" alt="Heterogeneous ensembling diagram combining LightGBM and fine-tuned LLM via OOF weight search" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">Optimize the weight <code>w*</code> strictly on out-of-fold validation predictions, then apply the learned weights to test inference.</figcaption>
          </figure>
          <p>Instead of using a fixed 50/50 split, use <code>scipy.optimize.minimize</code> to find non-negative weights summing to 1.0 that minimize Multi-class Log Loss on validation predictions:</p>
          <div class="code-wrap">
            <div class="code-head"><span>python (ensemble.py excerpt)</span><button class="copy-btn" data-copy="p2-s5-ens"></button></div>
            <pre><code data-copy-target="p2-s5-ens">from scipy.optimize import minimize
from sklearn.metrics import log_loss

def optimize_weights(y_true, prob_list):
    n = len(prob_list)
    def loss_fn(w):
        w = np.clip(w, 0, 1); w /= w.sum()
        weighted_probs = sum(wi * pi for wi, pi in zip(w, prob_list))
        return log_loss(y_true, np.clip(weighted_probs, 1e-15, 1.0), labels=[0, 1, 2])
    res = minimize(loss_fn, np.ones(n) / n, method="SLSQP",
                   bounds=[(0, 1)] * n, constraints={"type": "eq", "fun": lambda w: w.sum() - 1})
    return res.x / res.x.sum()</code></pre>
          </div>

          <h2>2. Two Properties Observed in Validation</h2>
          <ul>
            <li>When one model is much weaker: in the public notebook, taking a weighted average of <code>FAST_MODE</code> (3,600 rows) Gemma 3 TTA + Temperature Scaling (<code>1.08563</code> on 1,000 Fold 0 rows) and full-data LightGBM (<code>1.02457</code> on the same rows) gives <code>w_gemma = 0.0092</code> and <code>w_lgbm = 0.9908</code>, keeping the combined score at <code>1.02457</code> (essentially LightGBM alone). Weight optimization pushes an under-trained model's share near zero so it does not drag down the result.</li>
            <li>Once the LLM is strong enough: taking a weighted average of stronger LLM predictions and LightGBM (<code>1.00427</code> alone on <code>val_200</code>) beats every individual model:
              <ul>
                <li><code>Decisions (Tie-aware + TTA) (0.73) + LightGBM (0.27)</code>: <code>0.93065 → 0.91495</code> (-0.01570 improvement)</li>
                <li><code>gemini-4-hydrogen (0.76) + LightGBM (0.24)</code>: <code>0.88470 → 0.85956</code> (-0.02514 improvement, Accuracy <code>63.5%</code>)</li>
              </ul>
            </li>
          </ul>
          <p>Once your offline LLM is trained on full data (<code>FAST_MODE = False</code>) or scaled to a 4B–9B model so that it scores below <code>1.00</code> on its own, a weighted average around 75% LLM + 25% LightGBM consistently helps on the leaderboard. Note that in <code>FAST_MODE</code> we fit and report the weight on Fold 0's 1,000-row hold-out slice (and on <code>val_200</code> for the API reference pairs); in full 5-fold competition setups, align all 57,477 OOF predictions and validate post-processing weights out-of-fold (nested CV) to avoid optimistic bias.</p>

          <h2>3. Integrating Everything into the Offline Submission Pipeline</h2>
          <p>You can integrate Part 2 into Part 1 Step 6's offline submission script as follows:</p>
          <ol>
            <li>Preparing LightGBM: because our 5-fold LightGBM pipeline finishes in ~5 minutes on CPU, you can train all 5 folds directly inside the submission notebook (as in the companion notebook below) well within the 9-hour limit. Once tabular features grow heavier, save the fitted fold models and TF-IDF / SVD transformers via <code>joblib.dump</code> alongside <code>lora_adapter/</code> so the submission kernel runs inference only.</li>
            <li>Running offline test inference: with <code>enable_internet: false</code>, compute both (a) Gemma 3 A/B Swap TTA (+ Temperature Scaling) probabilities and (b) 5-fold averaged LightGBM probabilities on <code>test.csv</code>.</li>
            <li>Weighted average: combine both probability arrays using your validation-optimized weights <code>(w_llm, w_lgbm)</code> and write <code>submission.csv</code>.</li>
          </ol>

          <div class="callout info">
            <div class="callout-title">Reference Kaggle Code (Part 2 LightGBM + TTA + Weighted-Average Submission Notebook)</div>
            <p>A companion Jupyter Notebook mounting Part 1's LoRA training notebook (<a href="https://www.kaggle.com/code/sishihara/upuractice-llm-starter-part-1-train" target="_blank" rel="noopener"><code>sishihara/upuractice-llm-starter-part-1-train</code></a>) and running 5-fold LightGBM, Gemma 3 A/B Swap TTA, Temperature Scaling, and weighted averaging offline is available at <a href="https://www.kaggle.com/code/sishihara/upuractice-llm-starter-part-2-ensemble" target="_blank" rel="noopener">upuractice LLM Starter Part 2 Ensemble (<code>sishihara/upuractice-llm-starter-part-2-ensemble</code>)</a>.</p>
          </div>
        `,
      },
    },

    // =========================================================================
    // Step 6: Full Comparison Summary & Further Reading
    // =========================================================================
    {
      minutes: 5,
      title: {
        ja: "全手法の比較まとめと次のステップ",
        en: "Full Comparison Summary & Next Steps",
      },
      html: {
        ja: `
          <p>Part 1・Part 2 で検証した全手法のスコア一覧です。最初に交差検証（<code>Fold 0</code> と <code>val_200</code>）および共通評価スクリプト（<code>evaluate.py</code>）を固定したことで、初提出用の小規模 LoRA モデルから全件 LightGBM、TTA・確率補正、重み付き平均、外部大型モデルの参考値までを同じ条件で比較できました。</p>

          <h2>全手法スコア比較表（Part 1 × Part 2）</h2>
          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/score_progression_ja.svg" alt="Part 1・Part 2 全手法の val_200 Multi-class Log Loss 実測比較チャート" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">共通検証サブセット（<code>val_200</code>）における Multi-class Log Loss の比較（棒が短いほど高精度。青・緑が本編のオフライン提出可能モデル、橙が任意の API 参考値）。</figcaption>
          </figure>
          <table class="data-table">
            <thead>
              <tr><th>区分</th><th>手法</th><th><code>val_200</code> Log Loss</th><th><code>val_200</code> Acc</th><th><code>Fold 0</code> Log Loss</th><th><code>A - B</code></th></tr>
            </thead>
            <tbody>
              <tr><td>Part 1 基準</td><td>一様分布ベースライン (1/3, 1/3, 1/3)</td><td>1.09861</td><td>0.3500</td><td>1.09861</td><td>+0.0000</td></tr>
              <tr><td>Part 1 参考</td><td><code>gemma-3-1b-it</code> 学習前（Zero-shot）</td><td>5.34380</td><td>0.3700</td><td>—</td><td>-0.0693</td></tr>
              <tr><td>Part 1 (Offline)</td><td><code>gemma-3-1b-it</code> 次単語予測 LoRA（FAST 3.6k件, 単体）</td><td>1.08371</td><td>0.4000</td><td>1.08763 <em>(1k)</em></td><td>+0.0484 <em>(1k)</em></td></tr>
              <tr><td>Part 2 (Offline)</td><td><code>gemma-3-1b-it</code> 次単語予測 LoRA + A/B TTA</td><td>1.08578</td><td>0.3950</td><td>1.08723 <em>(1k, 温度補正: 1.08563)</em></td><td>-0.0006 <em>(1k)</em></td></tr>
              <tr><td>Part 2 (Offline)</td><td>TF-IDF + メタ特徴量 + LightGBM（5-fold CV 全件）</td><td>1.00427</td><td>0.5200</td><td>1.02066 <em>(5-fold: 1.01739)</em></td><td>+0.0027</td></tr>
              <tr><td>Part 2 (Offline)</td><td>重み付き平均（FAST Gemma 3 TTA + LightGBM）</td><td>—</td><td>—</td><td>1.02457 <em>(1k, 同1k LGBM単体: 1.02457)</em></td><td>+0.0165 <em>(1k)</em></td></tr>
              <tr><td>Part 1 任意 (API)</td><td><code>gemini-decision-1</code>（基本設定）</td><td>1.04419</td><td>0.5450</td><td>—</td><td>+0.1400</td></tr>
              <tr><td>Part 2 技法検証</td><td><code>gemini-decision-1</code>（Tie 比率考慮 + A/B TTA）</td><td>0.93065</td><td>0.5650</td><td>—</td><td>+0.0281</td></tr>
              <tr><td>Part 1 任意 (API)</td><td><code>gemini-4-hydrogen</code> Few-shot（Structured Outputs）</td><td>0.88470</td><td>0.6200</td><td>—</td><td>-0.0133</td></tr>
              <tr><td>参考（重み付き平均）</td><td><code>gemini-4-hydrogen</code> (0.76) + LightGBM (0.24)</td><td>0.85956</td><td>0.6350</td><td>—</td><td>-0.0095</td></tr>
            </tbody>
          </table>
          <p style="font-size: 13px; color: #64748b; margin-top: 8px;">※ <code>(1k)</code> 付きは Fold 0 の層化 1,000 件サブセットでの計測値（<code>A - B</code> 列で注記のない行は <code>val_200</code> での値）です。Gemma + A/B TTA は 200 件の <code>val_200</code> ではサンプル数の小ささによる揺れ（<code>1.08371 → 1.08578</code>）がありますが、母数の大きい 1,000 件では位置バイアス解消とともに Log Loss（<code>1.08763 → 1.08723</code>）・Accuracy（<code>37.0% → 40.1%</code>）の両方が改善しています。また、FAST 版の重み付き平均（<code>1.02457 (1k)</code>）は同じ 1,000 件サブセット上の LightGBM 単体（<code>1.02457</code>）と同値であり、Fold 0 全 11,496 件での LightGBM 単体スコアが <code>1.02066</code> です。</p>

          <h2>さらに体系的に学びたい方へ</h2>
          <p>この 2 部作で扱った探索的データ分析（EDA）、交差検証（CV）と評価設計、ベースライン構築と初提出、特徴量設計、LLM ファインチューニング、TTA、アンサンブルといった一連の進め方を基礎から詳しく学びたい方には、著書『Kaggleではじめる大規模言語モデル入門』も参考になります。コンペティションに取り組む際の考え方や、LLM を特徴量抽出・ファインチューニングに活用する手法を段階的に解説しています。</p>

          <div class="callout info">
            <div class="callout-title">お疲れさまでした</div>
            <p>ここからさらにスコアを伸ばす次のステップとして、全データ学習（<code>FAST_MODE = False</code>・45,981 件）と入力長拡大、4B〜9B クラスのオープンモデル（<code>gemma-3-4b-it</code> / <code>gemma-2-9b-it</code> など）や DeBERTa-v3 の追加、そして LightGBM との OOF 重み付き平均による提出にも、コーディングエージェントと一緒に取り組んでみてください。</p>
          </div>
        `,
        en: `
          <p>Here is the full comparison across Part 1 and Part 2. Fixing a shared CV split (<code>Fold 0</code> and <code>val_200</code>) and common evaluation script (<code>evaluate.py</code>) upfront allowed us to compare every model under the same conditions, from the small-subset LoRA baseline to full-data LightGBM, TTA, calibration, weighted averaging, and optional API benchmarks.</p>

          <h2>Full Comparison Table (Part 1 × Part 2)</h2>
          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/score_progression_en.svg" alt="Bar chart comparing Multi-class Log Loss on val_200 across Part 1 and Part 2 methods" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">Multi-class Log Loss across milestones on <code>val_200</code> (shorter bars are better; blue and green bars are offline submittable models, amber bars are optional online API benchmarks).</figcaption>
          </figure>
          <table class="data-table">
            <thead>
              <tr><th>Stage</th><th>Method</th><th><code>val_200</code> Log Loss</th><th><code>val_200</code> Acc</th><th><code>Fold 0</code> Log Loss</th><th><code>A - B</code></th></tr>
            </thead>
            <tbody>
              <tr><td>Part 1 Base</td><td>Uniform Baseline (1/3, 1/3, 1/3)</td><td>1.09861</td><td>0.3500</td><td>1.09861</td><td>+0.0000</td></tr>
              <tr><td>Part 1 Ref.</td><td><code>gemma-3-1b-it</code> before training (Zero-shot)</td><td>5.34380</td><td>0.3700</td><td>—</td><td>-0.0693</td></tr>
              <tr><td>Part 1 (Offline)</td><td><code>gemma-3-1b-it</code> CausalLM LoRA (FAST 3.6k, single)</td><td>1.08371</td><td>0.4000</td><td>1.08763 <em>(1k)</em></td><td>+0.0484 <em>(1k)</em></td></tr>
              <tr><td>Part 2 (Offline)</td><td><code>gemma-3-1b-it</code> CausalLM LoRA + A/B Swap TTA</td><td>1.08578</td><td>0.3950</td><td>1.08723 <em>(1k, TempScale: 1.08563)</em></td><td>-0.0006 <em>(1k)</em></td></tr>
              <tr><td>Part 2 (Offline)</td><td>TF-IDF + Meta Features + LightGBM (5-fold CV full)</td><td>1.00427</td><td>0.5200</td><td>1.02066 <em>(5-fold: 1.01739)</em></td><td>+0.0027</td></tr>
              <tr><td>Part 2 (Offline)</td><td>Weighted Average (FAST Gemma 3 TTA + LightGBM)</td><td>—</td><td>—</td><td>1.02457 <em>(1k; LGBM alone on 1k: 1.02457)</em></td><td>+0.0165 <em>(1k)</em></td></tr>
              <tr><td>Part 1 Opt. (API)</td><td><code>gemini-decision-1</code> (basic criteria)</td><td>1.04419</td><td>0.5450</td><td>—</td><td>+0.1400</td></tr>
              <tr><td>Part 2 Tech.</td><td><code>gemini-decision-1</code> (Tie-aware + A/B Swap TTA)</td><td>0.93065</td><td>0.5650</td><td>—</td><td>+0.0281</td></tr>
              <tr><td>Part 1 Opt. (API)</td><td><code>gemini-4-hydrogen</code> Few-shot (Structured Outputs)</td><td>0.88470</td><td>0.6200</td><td>—</td><td>-0.0133</td></tr>
              <tr><td>Ref. Weighted Avg</td><td><code>gemini-4-hydrogen</code> (0.76) + LightGBM (0.24)</td><td>0.85956</td><td>0.6350</td><td>—</td><td>-0.0095</td></tr>
            </tbody>
          </table>
          <p style="font-size: 13px; color: #64748b; margin-top: 8px;">* Entries tagged <code>(1k)</code> are measured on the 1,000-row stratified Fold 0 subset (untagged <code>A - B</code> values are on <code>val_200</code>). On the small 200-row <code>val_200</code> slice, Gemma + A/B TTA fluctuates slightly (<code>1.08371 → 1.08578</code>), whereas on the larger 1,000-row Fold 0 subset both Log Loss (<code>1.08763 → 1.08723</code>) and Accuracy (<code>37.0% → 40.1%</code>) improve while Position Bias disappears. Likewise, the FAST weighted average's <code>1.02457 (1k)</code> matches LightGBM alone on that exact 1,000-row subset (<code>1.02457</code>, w=0.0092/0.9908), whereas LightGBM's <code>1.02066</code> above is over all 11,496 Fold 0 rows.</p>

          <h2>Further Reading</h2>
          <p>For a fuller treatment of the workflow covered in these two labs (EDA, Cross-Validation design, baseline submission, feature engineering, LoRA fine-tuning, ensembling, and competition practices), see the author's book 『Kaggleではじめる大規模言語モデル入門』 (<em>Introduction to Large Language Models Starting with Kaggle</em>).</p>

          <div class="callout info">
            <div class="callout-title">Wrap-up &amp; Next Steps</div>
            <p>To keep improving your offline solution with your coding agent, try training on the full dataset (<code>FAST_MODE = False</code>, 45,981 rows) with longer context windows, scaling up to 4B–9B open models (such as <code>gemma-3-4b-it</code> or <code>gemma-2-9b-it</code>) or DeBERTa-v3, and submitting an OOF-tuned weighted average of your LLM and LightGBM predictions.</p>
          </div>
        `,
      },
    },
  ],
};
