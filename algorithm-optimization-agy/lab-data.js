/* Bilingual Hands-on Lab Data: Optimizing Algorithms with Agents */
window.LAB_DATA = {
  slug: "algorithm-optimization-agy",
  title: {
    ja: "エージェントでアルゴリズムを最適化する：Antigravity ハンズオン & AlphaEvolve 解説",
    en: "Optimizing Algorithms with Agents: Antigravity Hands-on & AlphaEvolve Overview",
  },
  steps: [
    // =========================================================================
    // Step 1: Overview & Prerequisites
    // =========================================================================
    {
      minutes: 3,
      title: {
        ja: "はじめに・前提条件と準備",
        en: "Overview & Prerequisites",
      },
      html: {
        ja: `
          <p>このハンズオンでは、<strong>評価関数（Evaluator）</strong>を羅針盤にして AI エージェントがコードを自律的に改善・最適化していくワークフローを体験します。まずは <strong>Google Antigravity（<code>agy</code>）</strong> を使って <strong>円詰め問題</strong> と <strong>巡回セールスマン問題（TSP）</strong> の 2 題に取り組み、後半ではこのループを大規模・並列の進化的探索へスケールさせる <strong>AlphaEvolve</strong> の仕組みとビジネス応用を学びます。</p>

          <div class="meta-grid">
            <div class="meta-box"><div class="meta-label">所要時間</div><div class="meta-value">約 60〜90 分</div></div>
            <div class="meta-box"><div class="meta-label">対象レベル</div><div class="meta-value">初級〜中級</div></div>
            <div class="meta-box"><div class="meta-label">使用リポジトリ</div><div class="meta-value"><a href="https://github.com/Google-Cloud-AI/alphaevolve-on-googlecloud" target="_blank" rel="noopener">alphaevolve-on-googlecloud</a></div></div>
            <div class="meta-box"><div class="meta-label">実行環境</div><div class="meta-value">Cloud Shell + Antigravity</div></div>
          </div>

          <h2>このハンズオンで学べること</h2>
          <ul>
            <li><strong>評価関数ドリブンな最適化ループ</strong>：コード編集 → 自動評価 → スコア比較 → 採用／棄却をエージェントに自律実行させる基本設計</li>
            <li><strong>2 つの問題による段階的な体験</strong>：視覚的に直感しやすい「円詰め問題」で基本ループを掴み、業務に近い組合せ最適化「巡回セールスマン問題（TSP）」で探索の工夫を試す</li>
            <li><strong>探索を強くする実践 Tips</strong>：実験ログ、専門知識の投入（<code>2-opt</code> など）、可視化・アニメーション、<code>SKILL.md</code> 化</li>
            <li><strong>AlphaEvolve への発展</strong>：単一エージェントから進化的探索（Prompt Sampler / Gemini Ensemble / Evaluator Pool / Program Database）へのスケールと実ビジネス適用条件</li>
          </ul>

          <h2>前提条件・事前準備チェックリスト</h2>
          <p>開始前に以下の環境が揃っているか確認してください（チェックボックスはメモ用に使えます）。</p>
          <ul class="checklist">
            <li><input type="checkbox" /><div><strong>Google Cloud Shell</strong>（または Git・Python 3 が入ったローカル端末）が利用できること。</div></li>
            <li><input type="checkbox" /><div><strong>Antigravity CLI（<code>agy</code>）</strong> がインストール済みであること。未導入の場合は先に <a href="../setup-cloud-shell-agy/?lang=ja"><strong>共通準備：Cloud Shell で agy を起動する（約 5 分）</strong></a> を実施してください。</div></li>
            <li><input type="checkbox" /><div><strong>（任意）Google Cloud プロジェクト</strong>：個人アカウントの無料枠で <code>agy</code> を使う場合、課金設定や GCP クレジットは不要です。GCP プロジェクト枠（ADC 認証）で実行したい場合のみ用意してください。</div></li>
          </ul>

          <div class="callout info">
            <div class="callout-title">有料ライセンスなしで体験できます</div>
            <p>本ハンズオンでは、公式サンプルリポジトリの <strong>問題コードと評価関数</strong> だけを題材として使用し、改善ループ自体は手元の <strong>Antigravity（<code>agy</code>）</strong> で回します。そのため Gemini Enterprise ライセンスや AlphaEvolve 専用環境の契約は不要です。</p>
          </div>
        `,
        en: `
          <p>In this hands-on lab, you will experience <strong>evaluator-guided algorithmic optimization</strong>—a workflow where an AI agent iteratively edits code, runs an automated evaluator, and keeps improvements. Using <strong>Google Antigravity (<code>agy</code>)</strong>, you will tackle two classic optimization problems—<strong>Circle Packing</strong> and the <strong>Travelling Salesman Problem (TSP)</strong>—before learning how <strong>AlphaEvolve</strong> scales this loop into large-scale evolutionary search and real-world business applications.</p>

          <div class="meta-grid">
            <div class="meta-box"><div class="meta-label">Estimated Time</div><div class="meta-value">~60–90 minutes</div></div>
            <div class="meta-box"><div class="meta-label">Level</div><div class="meta-value">Beginner–Intermediate</div></div>
            <div class="meta-box"><div class="meta-label">Repository</div><div class="meta-value"><a href="https://github.com/Google-Cloud-AI/alphaevolve-on-googlecloud" target="_blank" rel="noopener">alphaevolve-on-googlecloud</a></div></div>
            <div class="meta-box"><div class="meta-label">Environment</div><div class="meta-value">Cloud Shell + Antigravity</div></div>
          </div>

          <h2>What you will learn</h2>
          <ul>
            <li><strong>Evaluator-Guided Optimization Loop</strong>: How to separate editable solution code from a fixed automated evaluator so an agent can safely iterate.</li>
            <li><strong>Two Complementary Problems</strong>: Grasp the core loop visually with <em>Circle Packing</em>, then experiment with search strategies on a business-adjacent combinatorial problem (<em>TSP</em>).</li>
            <li><strong>4 Practical Tips to Push Scores Higher</strong>: Experiment logging, injecting domain expertise (e.g., <code>2-opt</code>), visualization &amp; animation, and packaging rules into a <code>SKILL.md</code>.</li>
            <li><strong>Scaling Up with AlphaEvolve</strong>: How Prompt Sampler, Gemini Ensemble, Evaluator Pool, and Program Database generalize this workflow for production infrastructure and enterprise use cases.</li>
          </ul>

          <h2>Prerequisites &amp; Preparation Checklist</h2>
          <p>Verify the following before starting (you can check items off as you go):</p>
          <ul class="checklist">
            <li><input type="checkbox" /><div>Access to <strong>Google Cloud Shell</strong> (or a local terminal with Git and Python 3).</div></li>
            <li><input type="checkbox" /><div><strong>Antigravity CLI (<code>agy</code>)</strong> installed. If not yet set up, complete <a href="../setup-cloud-shell-agy/?lang=en"><strong>Common Setup: Launching agy in Cloud Shell (~5 min)</strong></a> first.</div></li>
            <li><input type="checkbox" /><div><strong>(Optional) A Google Cloud project</strong>: No GCP credits or billing are required when running <code>agy</code> on a personal free-tier account. Only needed if you want to authenticate via GCP ADC.</div></li>
          </ul>

          <div class="callout info">
            <div class="callout-title">No Enterprise License Required</div>
            <p>This lab uses the benchmark problem code and evaluators from the official sample repository while running the optimization loop directly with <strong>Antigravity (<code>agy</code>)</strong>. You do not need a Gemini Enterprise license or a provisioned AlphaEvolve backend.</p>
          </div>
        `,
      },
    },

    // =========================================================================
    // Step 2: Environment Setup & Baseline Verification
    // =========================================================================
    {
      minutes: 5,
      title: {
        ja: "環境準備とベースライン確認",
        en: "Environment Setup & Baseline Check",
      },
      html: {
        ja: `
          <p>Cloud Shell（またはローカル端末）でサンプルリポジトリをクローンし、Python 仮想環境を作成して依存パッケージをインストールします。</p>

          <h2>1. リポジトリの取得と仮想環境セットアップ</h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="s2-setup"></button></div>
            <pre><code data-copy-target="s2-setup">git clone https://github.com/Google-Cloud-AI/alphaevolve-on-googlecloud.git
cd alphaevolve-on-googlecloud
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[examples]"</code></pre>
          </div>

          <h2>2. 円詰め問題のベースラインスコアを確認</h2>
          <p>インストールが完了したら、1 題目となる「円詰め問題（<code>n=26</code>）」の初期コード（Seed）の評価スコアを実行して確認します。</p>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="s2-baseline"></button></div>
            <pre><code data-copy-target="s2-baseline">python -c "from examples.circle_packing.src.program import evaluate; print(evaluate({'n': 26}))"</code></pre>
          </div>

          <p>次のような出力が返れば準備完了です：</p>
          <div class="code-wrap">
            <div class="code-head"><span>output</span></div>
            <pre><code>{'sum_of_radii': 0.9414554065860813}</code></pre>
          </div>

          <div class="callout warn">
            <div class="callout-title">よくあるつまずきポイント</div>
            <p><code>python examples/circle_packing/src/evaluate.py</code> のように直接実行すると <code>ModuleNotFoundError: No module named 'alpha_evolve'</code> になる（かつ CLI エントリポイントがない）ため、必ず <code>pip install -e ".[examples]"</code> の上で上記の <code>python -c "..."</code> 形式で呼び出してください。</p>
          </div>

          <div class="callout info">
            <div class="callout-title">リポジトリ内の <code>skills/</code> フォルダについて</div>
            <p>クローンしたリポジトリには <code>skills/</code> ディレクトリが含まれていますが、これは Gemini Enterprise 上の AlphaEvolve（<code>ae</code> CLI）向けスキルであり、本ハンズオンの <code>agy</code> 起動時には自動読み込みされません（Antigravity が自動認識するのは <code>.agents/skills/</code> 配下です）。</p>
          </div>
        `,
        en: `
          <p>In Cloud Shell (or your local terminal), clone the sample repository, create a Python virtual environment, and install the example dependencies.</p>

          <h2>1. Clone the repository and set up a virtual environment</h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="s2-setup"></button></div>
            <pre><code data-copy-target="s2-setup">git clone https://github.com/Google-Cloud-AI/alphaevolve-on-googlecloud.git
cd alphaevolve-on-googlecloud
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[examples]"</code></pre>
          </div>

          <h2>2. Verify the Circle Packing baseline score</h2>
          <p>Once installed, run the baseline evaluator for Problem 1 (Circle Packing with <code>n=26</code>):</p>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="s2-baseline"></button></div>
            <pre><code data-copy-target="s2-baseline">python -c "from examples.circle_packing.src.program import evaluate; print(evaluate({'n': 26}))"</code></pre>
          </div>

          <p>You should see output similar to the following:</p>
          <div class="code-wrap">
            <div class="code-head"><span>output</span></div>
            <pre><code>{'sum_of_radii': 0.9414554065860813}</code></pre>
          </div>

          <div class="callout warn">
            <div class="callout-title">Common Gotcha</div>
            <p>Running <code>python examples/circle_packing/src/evaluate.py</code> directly fails with <code>ModuleNotFoundError: No module named 'alpha_evolve'</code> and has no <code>__main__</code> block. Always install with <code>pip install -e ".[examples]"</code> and invoke via <code>python -c "..."</code> as shown above.</p>
          </div>

          <div class="callout info">
            <div class="callout-title">Note on the repository's <code>skills/</code> folder</div>
            <p>The cloned repo contains a <code>skills/</code> directory intended for the <code>ae</code> CLI with Gemini Enterprise AlphaEvolve. It is not automatically loaded by <code>agy</code> during this hands-on (Antigravity auto-discovers workspace skills under <code>.agents/skills/</code>).</p>
          </div>
        `,
      },
    },

    // =========================================================================
    // Step 3: Code Structure & EVOLVE-BLOCK
    // =========================================================================
    {
      minutes: 5,
      title: {
        ja: "コード構造と EVOLVE-BLOCK の考え方",
        en: "Code Structure & the EVOLVE-BLOCK Pattern",
      },
      html: {
        ja: `
          <p>エージェントに最適化を任せる前に、対象のディレクトリ構造と「<strong>編集してよい範囲</strong>」と「<strong>固定する評価ロジック</strong>」の境界を確認しましょう。</p>

          <h2>ディレクトリ構成（円詰め問題の例）</h2>
          <div class="code-wrap">
            <div class="code-head"><span>directory</span></div>
            <pre><code>examples/circle_packing/src/
├── program.py      # 最適化対象のアルゴリズム（EVOLVE-BLOCK を含む）
└── evaluate.py     # 制約チェック（はみ出し・重なり）とスコア計算（固定・編集禁止）</code></pre>
          </div>

          <p><code>examples/circle_packing/src/program.py</code> を覗いてみると、最適化対象の関数が次のようなコメントマーカーで囲まれています。</p>
          <div class="code-wrap">
            <div class="code-head"><span>python (excerpt)</span></div>
            <pre><code># EVOLVE-BLOCK-START
def construct_packing(n: int):
    # 初期実装（Seed）：シンプルな配置で半径の合計 ≈ 0.94
    ...
    return centers, radii
# EVOLVE-BLOCK-END</code></pre>
          </div>

          <h2>なぜ境界を明示するのか？</h2>
          <ul>
            <li><strong>Reward Hacking（評価の改ざん）を防ぐ</strong>：評価関数 <code>evaluate.py</code> まで編集可能にすると、エージェントが「制約チェックを緩めて高スコアを出す」といったズルをしてしまうリスクがあります。</li>
            <li><strong>探索空間を絞る</strong>：変更してよい範囲を明確に伝えることで、エージェントが本質的なアルゴリズム改善に集中できます。</li>
          </ul>

          <div class="callout tip">
            <div class="callout-title">EVOLVE-BLOCK はあくまで「一例」です</div>
            <p><code># EVOLVE-BLOCK-START</code> / <code># EVOLVE-BLOCK-END</code> は、今回使用する AlphaEvolve サンプルで採用されているマーカー表記の<strong>一例</strong>にすぎません。<br />
            本質は「<strong>編集可能な対象コード</strong>」と「<strong>不変の評価関数</strong>」を明確に分離することです。ご自身のプロジェクトに適用する際は、<strong>ファイル単位の分離</strong>（例：<code>solver.py</code> のみ編集可・<code>eval.py</code> は読み取り専用）や<strong>特定関数のみの編集指定</strong>など、扱いやすい形で境界を定義すれば十分です。</p>
          </div>
        `,
        en: `
          <p>Before letting the agent optimize code, inspect the repository layout and understand the boundary between <strong>editable solution code</strong> and the <strong>fixed evaluator</strong>.</p>

          <h2>Directory Layout (Circle Packing Example)</h2>
          <div class="code-wrap">
            <div class="code-head"><span>directory</span></div>
            <pre><code>examples/circle_packing/src/
├── program.py      # Target algorithm to optimize (contains EVOLVE-BLOCK)
└── evaluate.py     # Constraint checks (bounds, overlap) &amp; scoring (fixed / read-only)</code></pre>
          </div>

          <p>Inside <code>examples/circle_packing/src/program.py</code>, the target algorithm is wrapped in marker comments:</p>
          <div class="code-wrap">
            <div class="code-head"><span>python (excerpt)</span></div>
            <pre><code># EVOLVE-BLOCK-START
def construct_packing(n: int):
    # Initial seed implementation: sum of radii ≈ 0.94
    ...
    return centers, radii
# EVOLVE-BLOCK-END</code></pre>
          </div>

          <h2>Why Define This Boundary?</h2>
          <ul>
            <li><strong>Prevent Reward Hacking</strong>: If the agent can modify <code>evaluate.py</code>, it might relax constraint checks or hardcode a high return value instead of actually solving the problem.</li>
            <li><strong>Focus the Search</strong>: Constraining the editable region keeps every iteration focused on algorithmic improvements.</li>
          </ul>

          <div class="callout tip">
            <div class="callout-title">EVOLVE-BLOCK Is Just One Example Convention</div>
            <p><code># EVOLVE-BLOCK-START</code> / <code># EVOLVE-BLOCK-END</code> is simply the marker convention used by AlphaEvolve and this sample repository—<strong>not a universal requirement</strong>.<br />
            The underlying principle is separating <strong>what the agent may edit</strong> from <strong>the immutable evaluator</strong>. In your own projects, you can enforce the same boundary by file (e.g., edit <code>solver.py</code> only; keep <code>eval.py</code> untouched) or by function name.</p>
          </div>
        `,
      },
    },

    // =========================================================================
    // Step 4: Launching Antigravity, Auth & Model Selection
    // =========================================================================
    {
      minutes: 5,
      title: {
        ja: "Antigravity の起動・認証とモデル選択",
        en: "Launching Antigravity, Auth & Model Selection",
      },
      html: {
        ja: `
          <p>仮想環境（<code>.venv</code>）が有効な状態で、リポジトリルートから Antigravity CLI（<code>agy</code>）を起動します。</p>

          <h2>1. <code>agy</code> の起動コマンド</h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="s4-launch"></button></div>
            <pre><code data-copy-target="s4-launch"># GCP の認証情報（ADC）を使って起動する場合
export AGY_ADC_AUTH=true
agy</code></pre>
          </div>

          <div class="callout info">
            <div class="callout-title"><code>export AGY_ADC_AUTH=true</code> の役割</div>
            <p>この環境変数を設定すると、<code>agy</code> はブラウザでの個人アカウントログインではなく、<strong>Google Cloud の ADC（Application Default Credentials）</strong> を使用して認証し、<strong>紐づく GCP プロジェクトのクォータ</strong>で動作します。<br />
            個人アカウント（無料枠）で試す場合や GCP プロジェクトを使わない場合は、<code>export AGY_ADC_AUTH=true</code> を付けずにそのまま <code>agy</code> を実行してください。</p>
          </div>

          <h2>2. ハンズオンを快適に進める基本操作</h2>
          <ul>
            <li><strong>Python 実行の確認プロンプトを減らす</strong>：<code>agy</code> 起動後に <code>/permissions</code> を実行し、<code>command(python)</code> などを許可しておくと、毎回の評価コマンド実行で承認を求められる手間を減らせます。</li>
            <li><strong>モード切替</strong>：<code>Shift + Tab</code> で実行モード（承認あり／自動承認など）を切り替えられます。</li>
          </ul>

          <h2>3. モデル選択の考え方</h2>
          <p>最適化ハンズオンでは、モデルの「速度」と「推論力」のバランスを意識すると効率よくスコアを伸ばせます。</p>
          <table class="data-table">
            <thead>
              <tr>
                <th>フェーズ</th>
                <th>おすすめのモデル選択</th>
                <th>狙い</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>序盤（探索の立ち上げ）</strong></td>
                <td>応答が速い軽量モデル</td>
                <td>まずは 3〜5 回の改善ループを素早く回し、手元の評価コマンドやアルゴリズムの当たりを掴む</td>
              </tr>
              <tr>
                <td><strong>中盤〜終盤（スコア停滞時）</strong></td>
                <td>推論力の高い上位モデル</td>
                <td>局所解から抜け出すための新しいアイデア（数理最適化・メタヒューリスティクス等）を引き出す</td>
              </tr>
              <tr>
                <td><strong>レート制限に達した場合</strong></td>
                <td>別モデルへ一時切替</td>
                <td>待機時間を減らし、探索サイクルを止めずに継続する</td>
              </tr>
            </tbody>
          </table>
        `,
        en: `
          <p>With your <code>.venv</code> activated inside <code>alphaevolve-on-googlecloud</code>, launch the Antigravity CLI (<code>agy</code>).</p>

          <h2>1. Launch <code>agy</code></h2>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="s4-launch"></button></div>
            <pre><code data-copy-target="s4-launch"># When authenticating with Google Cloud ADC
export AGY_ADC_AUTH=true
agy</code></pre>
          </div>

          <div class="callout info">
            <div class="callout-title">What does <code>export AGY_ADC_AUTH=true</code> do?</div>
            <p>Setting <code>AGY_ADC_AUTH=true</code> tells <code>agy</code> to authenticate via <strong>Google Cloud Application Default Credentials (ADC)</strong> and consume quota from the active <strong>GCP project</strong> instead of prompting for a personal browser login.<br />
            If you are using a personal Google account (free tier) without a GCP project, simply omit that line and run <code>agy</code> directly.</p>
          </div>

          <h2>2. Helpful Controls for Iterative Optimization</h2>
          <ul>
            <li><strong>Reduce approval prompts</strong>: Inside <code>agy</code>, run <code>/permissions</code> to allow <code>command(python)</code> so the agent can run the evaluator repeatedly without interrupting you on every iteration.</li>
            <li><strong>Switch execution modes</strong>: Press <code>Shift + Tab</code> to toggle modes.</li>
          </ul>

          <h2>3. Model Selection Strategy</h2>
          <p>Balancing speed and reasoning depth makes your optimization iterations much more effective:</p>
          <table class="data-table">
            <thead>
              <tr>
                <th>Phase</th>
                <th>Recommended Choice</th>
                <th>Why</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Early iterations</strong></td>
                <td>Faster, lightweight model</td>
                <td>Run 3–5 quick hypothesis-and-test cycles to verify the loop and get rapid initial gains.</td>
              </tr>
              <tr>
                <td><strong>When scores plateau</strong></td>
                <td>Stronger reasoning model</td>
                <td>Break out of local optima with deeper mathematical or algorithmic ideas.</td>
              </tr>
              <tr>
                <td><strong>If rate-limited</strong></td>
                <td>Switch to another available model</td>
                <td>Keep iterating without waiting for quota resets.</td>
              </tr>
            </tbody>
          </table>
        `,
      },
    },

    // =========================================================================
    // Step 5: Hands-on 1 — Circle Packing
    // =========================================================================
    {
      minutes: 15,
      title: {
        ja: "ハンズオン 1：円詰め問題（Circle Packing）",
        en: "Hands-on 1: Circle Packing (n=26)",
      },
      html: {
        ja: `
          <p>1 題目は、<strong><code>[0, 1] × [0, 1]</code> の単位正方形の中に 26 個の円を重なりなく配置し、半径の合計（<code>sum_of_radii</code>）を最大化する</strong>「円詰め問題」です。まずはこの問題で、<strong>評価関数ドリブンな改善ループの基本</strong>と<strong>視覚的な手応え</strong>を掴みましょう。</p>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/circle_packing_viz.png" alt="円詰め問題（n=26）の改善イメージ：初期配置から高密度配置へ" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">円詰め問題（n=26）の改善イメージ：隙間が多い初期配置（左）から、異なる半径を組み合わせて隙間を埋めた高密度配置（右）へ</figcaption>
          </figure>

          <h2>スコアの目安</h2>
          <table class="data-table">
            <thead>
              <tr>
                <th>段階</th>
                <th><code>sum_of_radii</code> の目安</th>
                <th>状態のイメージ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>ベースライン（Seed）</td>
                <td><code>~0.94</code></td>
                <td>初期コードの単純な配置（隙間が大きい）</td>
              </tr>
              <tr>
                <td>最初の目標</td>
                <td><code>2.0+</code></td>
                <td>格子配置・六角充填や数値最適化（<code>scipy.optimize</code> 等）で一気に改善</td>
              </tr>
              <tr>
                <td>既知の強い解</td>
                <td><code>~2.63</code></td>
                <td>異なる半径の円を巧みに組み合わせた高密度配置</td>
              </tr>
            </tbody>
          </table>

          <h2>1. Antigravity に渡すプロンプト例</h2>
          <p>以下のプロンプトをコピーして <code>agy</code> に貼り付け、実行してみましょう。</p>
          <div class="code-wrap">
            <div class="code-head"><span>prompt</span><button class="copy-btn" data-copy="s5-prompt"></button></div>
            <pre><code data-copy-target="s5-prompt">examples/circle_packing/src/program.py の EVOLVE-BLOCK 内だけを編集して、
n=26 の円詰め問題で sum_of_radii を最大化してください。

ルール：
- 編集してよいのは program.py の EVOLVE-BLOCK 内のみ（evaluate.py は変更禁止）
- 変更のたびに次のコマンドで評価すること：
  python -c "from examples.circle_packing.src.program import evaluate; print(evaluate({'n': 26}))"
- 最大 5 イテレーション試し、スコアが上がった変更だけを残すこと
- 最後に、各イテレーションの「工夫内容」と「sum_of_radii」の推移を表でまとめてください</code></pre>
          </div>

          <h2>2. 観察ポイント</h2>
          <ul>
            <li>エージェントが最初にどのアプローチ（格子配置、六角充填、SLSQP / 勾配法、物理シミュレーション的な反発力モデルなど）を選ぶか？</li>
            <li>制約違反（円の重なりや正方形からのはみ出し）が起きたとき、評価結果を見てどう自己修正するか？</li>
            <li>5 イテレーション後にスコアがどこまで伸びたか？ もし余裕があれば、さらに 5 回追加して <code>2.4〜2.6</code> 台を狙ってみましょう。</li>
          </ul>

          <div class="callout tip">
            <div class="callout-title">応用：配置を画像で可視化してみよう</div>
            <p>数値だけでなく、エージェントに「<strong>改善前後の配置を <code>matplotlib</code> で <code>before.png</code> / <code>after.png</code> として保存して</strong>」と頼んでみましょう。Cloud Shell エディタで PNG を開くと、円の詰まり具合や余白が一目でわかり、次の改善ヒントにもつながります。</p>
          </div>
        `,
        en: `
          <p>Your first challenge is <strong>Circle Packing (<code>n=26</code>)</strong>: place 26 non-overlapping circles inside a <code>[0, 1] × [0, 1]</code> unit square to maximize the <strong>sum of their radii (<code>sum_of_radii</code>)</strong>. The goal of Problem 1 is to get hands-on intuition for the <strong>evaluator-guided optimization loop</strong> on a visually intuitive task.</p>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/circle_packing_viz.png" alt="Circle Packing (n=26) optimization: from sparse starter layout to dense packing" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">Circle Packing (n=26) visual intuition: evolving from a sparse initial layout (left) to a dense multi-radius packing (right).</figcaption>
          </figure>

          <h2>Score Reference</h2>
          <table class="data-table">
            <thead>
              <tr>
                <th>Milestone</th>
                <th><code>sum_of_radii</code></th>
                <th>What it looks like</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Baseline (Seed)</td>
                <td><code>~0.94</code></td>
                <td>Simple starter layout with lots of unused space</td>
              </tr>
              <tr>
                <td>First Goal</td>
                <td><code>2.0+</code></td>
                <td>Grid / hexagonal packing or numerical optimization (e.g., <code>scipy.optimize</code>)</td>
              </tr>
              <tr>
                <td>Known Strong Solution</td>
                <td><code>~2.63</code></td>
                <td>Dense multi-radius packing exploiting corners and gaps</td>
              </tr>
            </tbody>
          </table>

          <h2>1. Starter Prompt for Antigravity</h2>
          <p>Copy and paste the following prompt into <code>agy</code>:</p>
          <div class="code-wrap">
            <div class="code-head"><span>prompt</span><button class="copy-btn" data-copy="s5-prompt"></button></div>
            <pre><code data-copy-target="s5-prompt">Edit only the EVOLVE-BLOCK inside examples/circle_packing/src/program.py to maximize sum_of_radii for n=26 circle packing.

Rules:
- Only edit inside the EVOLVE-BLOCK of program.py (do not modify evaluate.py).
- After each edit, evaluate with:
  python -c "from examples.circle_packing.src.program import evaluate; print(evaluate({'n': 26}))"
- Run up to 5 iterations and keep only changes that improve the score.
- At the end, summarize each iteration's idea and sum_of_radii in a table.</code></pre>
          </div>

          <h2>2. What to Observe</h2>
          <ul>
            <li>Which algorithmic family does the agent try first (grid/hexagonal layout, SLSQP / nonlinear optimization, force-directed relaxation)?</li>
            <li>How does it react when a candidate violates overlap or boundary constraints?</li>
            <li>How far does the score climb in 5 iterations? If you have time, run another 5 iterations to push toward <code>2.4–2.6</code>.</li>
          </ul>

          <div class="callout tip">
            <div class="callout-title">Bonus: Visualize the Packing</div>
            <p>Ask Antigravity to plot the layout before and after optimization using <code>matplotlib</code> and save <code>before.png</code> and <code>after.png</code>. Opening the images in the Cloud Shell Editor makes unused gaps immediately obvious—and gives you ideas for the next prompt.</p>
          </div>
        `,
      },
    },

    // =========================================================================
    // Step 6: Hands-on 2 — Travelling Salesman Problem (TSP)
    // =========================================================================
    {
      minutes: 15,
      title: {
        ja: "ハンズオン 2：巡回セールスマン問題（TSP）",
        en: "Hands-on 2: Travelling Salesman Problem (TSP)",
      },
      html: {
        ja: `
          <p>2 題目は、<strong>50 都市をすべて 1 回ずつ訪問して出発点に戻る最短巡回経路</strong>を求める「巡回セールスマン問題（TSP）」です（固定の 5 インスタンスの平均で評価されます）。</p>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/tsp_viz.png" alt="巡回セールスマン問題（TSP）の改善イメージ：交差のある初期ルートから最短巡回ルートへ" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">巡回セールスマン問題（TSP）の改善イメージ：辺の交差や遠回りがある初期ルート（左）から、交差を解消した効率的な巡回ルート（右）へ</figcaption>
          </figure>

          <div class="callout info">
            <div class="callout-title">1 題目（円詰め問題）と 2 題目（TSP）の役割の違い</div>
            <p>
              <strong>1 題目（円詰め問題）</strong>：評価関数ドリブンな改善ループの基本動作を、直感的・視覚的に掴むための入門課題。<br />
              <strong>2 題目（巡回セールスマン問題）</strong>：配送ルートや巡回計画など<strong>ビジネス課題に直結する組合せ最適化</strong>を題材に、「エージェントにどう探索させるとさらに伸びるか？」を自分で試行錯誤するための実践課題。
            </p>
          </div>

          <h2>1. ベースラインスコアの確認</h2>
          <p>まず、現在の TSP 初期実装のスコアをコマンドで確認します（新しいターミナルタブ、または <code>agy</code> に実行させても構いません）。</p>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="s6-baseline"></button></div>
            <pre><code data-copy-target="s6-baseline">python -c "from examples.tsp.src.program import evaluate; print(evaluate({}))"</code></pre>
          </div>

          <p>出力例（<code>neg_tour_length</code> は経路長にマイナスを付けた値なので、<strong>0 に近いほど優秀</strong>です）：</p>
          <div class="code-wrap">
            <div class="code-head"><span>output</span></div>
            <pre><code>{'neg_tour_length': -7.2239..., 'tour_validity': 1.0, 'avg_improvement_over_random': 71.15...}</code></pre>
          </div>

          <table class="data-table">
            <thead>
              <tr>
                <th>段階</th>
                <th><code>neg_tour_length</code> の目安</th>
                <th>補足</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>ベースライン（Seed）</td>
                <td><code>~ -7.22</code></td>
                <td>初期のシンプルな構築法</td>
              </tr>
              <tr>
                <td>目標ライン</td>
                <td><code>-6.0</code> 以上（0 に近い方向）</td>
                <td>局所探索などの改善で到達可能</td>
              </tr>
              <tr>
                <td>強い解の目安</td>
                <td><code>~ -5.7</code> 付近</td>
                <td>複数の探索手法・多スタート等を組み合わせた高精度解</td>
              </tr>
            </tbody>
          </table>

          <h2>2. まずはシンプルなプロンプトで試す</h2>
          <p>最初から具体的なアルゴリズム名をネタバレせず、円詰め問題と同じシンプルな指示で「エージェント自身が何を発見するか」を観察してみましょう。</p>
          <div class="code-wrap">
            <div class="code-head"><span>prompt</span><button class="copy-btn" data-copy="s6-prompt"></button></div>
            <pre><code data-copy-target="s6-prompt">examples/tsp/src/program.py の EVOLVE-BLOCK 内だけを編集して、
巡回セールスマン問題（TSP）の neg_tour_length を最大化（0 に近づける）してください。

ルール：
- 編集してよいのは program.py の EVOLVE-BLOCK 内のみ（evaluate.py は変更禁止）
- tour_validity == 1.0 を必ず維持すること
- 変更のたびに次のコマンドで評価すること：
  python -c "from examples.tsp.src.program import evaluate; print(evaluate({}))"
- 最大 5 イテレーション試し、スコアが上がった変更だけを残して推移を表にまとめてください</code></pre>
          </div>

          <p>まずは 5 イテレーション回してみて、どこまでスコアが伸びたか・どこで頭打ちになったかをメモしておきましょう。次のステップで、ここからさらにスコアを押し上げる 4 つのコツを試します。</p>
        `,
        en: `
          <p>Your second challenge is the <strong>Travelling Salesman Problem (TSP)</strong>: find the shortest closed tour visiting 50 cities exactly once, evaluated across 5 fixed instances.</p>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/tsp_viz.png" alt="TSP optimization: from an initial tour with crossings to a cleaner, shorter tour" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">TSP visual intuition: eliminating crossing edges and detours from an initial tour (left) to obtain a shorter closed loop (right).</figcaption>
          </figure>

          <div class="callout info">
            <div class="callout-title">How Problem 1 and Problem 2 Complement Each Other</div>
            <p>
              <strong>Problem 1 (Circle Packing)</strong>: Grasp the mechanics of evaluator-guided optimization with immediate visual intuition.<br />
              <strong>Problem 2 (TSP)</strong>: Practice steering an agent on a <strong>business-adjacent combinatorial optimization</strong> problem (closely related to delivery routing and field scheduling).
            </p>
          </div>

          <h2>1. Check the Baseline Score</h2>
          <p>Run the TSP evaluator to inspect the seed score:</p>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="s6-baseline"></button></div>
            <pre><code data-copy-target="s6-baseline">python -c "from examples.tsp.src.program import evaluate; print(evaluate({}))"</code></pre>
          </div>

          <p>Example output (<code>neg_tour_length</code> is the negative tour length, so <strong>closer to 0 is better</strong>):</p>
          <div class="code-wrap">
            <div class="code-head"><span>output</span></div>
            <pre><code>{'neg_tour_length': -7.2239..., 'tour_validity': 1.0, 'avg_improvement_over_random': 71.15...}</code></pre>
          </div>

          <table class="data-table">
            <thead>
              <tr>
                <th>Milestone</th>
                <th><code>neg_tour_length</code></th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Baseline (Seed)</td>
                <td><code>~ -7.22</code></td>
                <td>Starter heuristic</td>
              </tr>
              <tr>
                <td>Target</td>
                <td><code>-6.0</code> or higher (closer to 0)</td>
                <td>Achievable with local search improvements</td>
              </tr>
              <tr>
                <td>Strong Solution</td>
                <td><code>~ -5.7</code></td>
                <td>Combining multiple heuristics / multi-start search</td>
              </tr>
            </tbody>
          </table>

          <h2>2. Start with a Simple, Spoiler-Free Prompt</h2>
          <p>Keep the initial prompt just as concise as Circle Packing—without naming specific TSP algorithms yet—and see what strategies the agent discovers on its own:</p>
          <div class="code-wrap">
            <div class="code-head"><span>prompt</span><button class="copy-btn" data-copy="s6-prompt"></button></div>
            <pre><code data-copy-target="s6-prompt">Edit only the EVOLVE-BLOCK inside examples/tsp/src/program.py to maximize neg_tour_length (closer to 0 is better).

Rules:
- Only edit inside the EVOLVE-BLOCK of program.py (do not modify evaluate.py).
- Always keep tour_validity == 1.0.
- After each edit, evaluate with:
  python -c "from examples.tsp.src.program import evaluate; print(evaluate({}))"
- Run up to 5 iterations, keep only improvements, and summarize the score progression in a table.</code></pre>
          </div>

          <p>Observe how far the agent gets and where it starts to plateau. In the next step, we will apply 4 practical techniques to push the search further.</p>
        `,
      },
    },

    // =========================================================================
    // Step 7: 4 Tips for Stronger Exploration
    // =========================================================================
    {
      minutes: 10,
      title: {
        ja: "探索をさらに強くする 4 つのコツ",
        en: "4 Tips for Stronger Agent Exploration",
      },
      html: {
        ja: `
          <p>シンプルなプロンプトだけでもスコアは大きく伸びますが、そこから<strong>もう一段上の解</strong>を引き出すには、人間側の「探索の設計」が効いてきます。TSP（または円詰め問題）で次の 4 つのコツを試してみましょう。</p>

          <h2>① 実験ログを残させる</h2>
          <p>イテレーションが増えると、エージェントが過去に失敗した手法をもう一度試してしまうことがあります。<code>experiment_log.md</code> などに「試した手法・スコア・失敗理由」を毎ステップ追記させるだけで、探索のムダが大きく減ります。</p>

          <h2>② 専門知識（ドメイン／アルゴリズム知見）をヒントとして与える</h2>
          <p>スコアが停滞したときは、人間が持つ専門知識を短いヒントとしてプロンプトに加えると劇的にブレークスルーが起きます。たとえば TSP であれば次のように伝えてみてください：</p>
          <div class="code-wrap">
            <div class="code-head"><span>prompt</span><button class="copy-btn" data-copy="s7-expert"></button></div>
            <pre><code data-copy-target="s7-expert">現在のスコアからさらに改善したいです。
2-opt / Or-opt などの局所探索や、複数初期解からのマルチスタート、
あるいは焼きなまし法（Simulated Annealing）や Double-Bridge 摂動（Iterated Local Search）を組み合わせて、
実行時間制約の中で neg_tour_length を最大化してください。</code></pre>
          </div>

          <div class="callout tip">
            <div class="callout-title">AI 時代でも「専門知識」が強力な武器になる理由</div>
            <p>AI エージェントは <code>2-opt</code> や焼きなまし法を数秒で実装・検証できますが、<strong>「この問題にはどの数理的・アルゴリズム的レバーが効くか」「どの制約がボトルネックか」を見抜いて適切な方向づけをできる人間</strong>と組み合わせることで、到達できるスコアの上限が大きく変わります。専門知識は不要になるのではなく、<strong>エージェントの探索空間を鋭く絞り込むためのレバレッジ</strong>になります。</p>
          </div>

          <h2>③ 可視化・アニメーションを追加する</h2>
          <p>円詰め問題と同様、TSP でも<strong>巡回ルートを <code>matplotlib</code> で可視化</strong>すると、交差している辺や遠回りしているクラスタが一目でわかります。さらに、各イテレーションの画像を並べて <strong>改善過程の GIF アニメーション</strong> を作らせたり、保存した PNG 画像をマルチモーダルなエージェント自身に見せて「まだ交差している箇所を直して」とフィードバックすることも有効です。</p>
          <div class="code-wrap">
            <div class="code-head"><span>prompt</span><button class="copy-btn" data-copy="s7-viz"></button></div>
            <pre><code data-copy-target="s7-viz">TSP の 1 つ目のインスタンスについて、初期解と現在の最良解の巡回ルートを matplotlib で並べて描画し、
tsp_before_after.png として保存してください。可能なら改善過程の GIF も作成してください。</code></pre>
          </div>

          <h2>④ うまくいった手順を <code>SKILL.md</code> にパッケージ化する</h2>
          <p>「<code>EVOLVE-BLOCK</code> のみ編集する」「評価コマンドを実行する」「実験ログを残す」「改善前後を可視化する」といった一連のルールを <code>.agents/skills/&lt;skill-name&gt;/SKILL.md</code> にまとめておけば、別の最適化問題やチームメンバーにも同じ高品質な探索フローをそのまま再利用できます（詳細は <a href="../agent-skills-intro/?lang=ja">Agent Skills 入門ラボ</a> を参照）。</p>
        `,
        en: `
          <p>A concise prompt gets you surprisingly far, but breaking through plateaus depends on how <em>you</em> guide the search. Try these 4 techniques on TSP (or Circle Packing):</p>

          <h2>1. Keep an Experiment Log</h2>
          <p>Over long runs, agents can accidentally retry dead-end ideas. Asking the agent to append every attempt (idea, score, and failure reason) to <code>experiment_log.md</code> prevents repeated mistakes and makes progress transparent.</p>

          <h2>2. Inject Domain &amp; Algorithmic Expertise</h2>
          <p>When scores plateau, adding a short domain hint often triggers an immediate breakthrough. For TSP, try prompting with classic combinatorial optimization techniques:</p>
          <div class="code-wrap">
            <div class="code-head"><span>prompt</span><button class="copy-btn" data-copy="s7-expert"></button></div>
            <pre><code data-copy-target="s7-expert">Let's push the score further. Try combining 2-opt / Or-opt local search,
multi-start initialization, or Iterated Local Search (Double-Bridge perturbation) / Simulated Annealing
within the evaluation time budget to maximize neg_tour_length.</code></pre>
          </div>

          <div class="callout tip">
            <div class="callout-title">Why Domain Expertise Matters Even More in the AI Era</div>
            <p>An agent can code and benchmark <code>2-opt</code> or Iterated Local Search in seconds, but knowing <strong>which algorithmic levers exist</strong> and <strong>where the problem's bottleneck lies</strong> dramatically raises the ceiling. Domain expertise is not replaced by AI—it becomes high-leverage guidance that directs the agent's search.</p>
          </div>

          <h2>3. Add Visualization &amp; Animation</h2>
          <p>Just like Circle Packing, plotting TSP tours with <code>matplotlib</code> immediately exposes crossing edges and awkward detours. You can ask Antigravity to save before/after PNGs or an evolution GIF—and even feed the PNG back to the multimodal agent to spot remaining crossings visually:</p>
          <div class="code-wrap">
            <div class="code-head"><span>prompt</span><button class="copy-btn" data-copy="s7-viz"></button></div>
            <pre><code data-copy-target="s7-viz">For the first TSP instance, plot the initial tour and the current best tour side-by-side with matplotlib
and save it as tsp_before_after.png. If possible, also generate a GIF showing the evolution across iterations.</code></pre>
          </div>

          <h2>4. Package Your Workflow into a <code>SKILL.md</code></h2>
          <p>Once you find a winning optimization recipe (guardrails, evaluator command, logging format, visualization), capture it in <code>.agents/skills/&lt;skill-name&gt;/SKILL.md</code> so you and your team can reuse it across new optimization problems (see the <a href="../agent-skills-intro/?lang=en">Agent Skills Intro lab</a>).</p>
        `,
      },
    },

    // =========================================================================
    // Step 8: Scaling Up with AlphaEvolve & Business Use Cases
    // =========================================================================
    {
      minutes: 5,
      title: {
        ja: "発展：AlphaEvolve の仕組みとビジネス応用",
        en: "Going Further: AlphaEvolve & Business Use Cases",
      },
      html: {
        ja: `
          <p>ここまでは手元の Antigravity（単一エージェントの対話ループ）で数〜十数回の探索を体験しました。この同じ構造を<strong>数百〜数千世代・大規模並列</strong>へスケールさせたのが、Google DeepMind が開発した進化的コーディングエージェント <strong>AlphaEvolve</strong> です。</p>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/alphaevolve_evolution.gif" alt="AlphaEvolve による進化的最適化のアニメーション" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">世代を重ねながら評価スコアを引き上げていく進化的探索のイメージ</figcaption>
          </figure>

          <h2>AlphaEvolve の 4 段階の進化ループ</h2>
          <ol>
            <li><strong>Prompt Sampler</strong>：過去の優良解や多様な解をデータベースから選び、次の改善プロンプトを自動生成</li>
            <li><strong>Gemini Ensemble</strong>：高速なモデルと推論力の高いモデルを組み合わせて、多様なコード差分（diff）を大量生成</li>
            <li><strong>Evaluator Pool</strong>：生成された候補コードを並列サンドボックスで自動評価し、スコアを算出</li>
            <li><strong>Program Database</strong>：評価済みのプログラムとスコアを蓄積し、多様性を保ちながら次世代の親を選定</li>
          </ol>

          <h2>Antigravity（本ハンズオン）と AlphaEvolve の使い分け</h2>
          <table class="data-table">
            <thead>
              <tr>
                <th>観点</th>
                <th>Antigravity（本ハンズオン）</th>
                <th>AlphaEvolve（Google Cloud）</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>探索のスタイル</td>
                <td>人間と対話しながら逐次改善（数〜数十回）</td>
                <td>自律・大規模並列の進化的探索（数百〜数千回）</td>
              </tr>
              <tr>
                <td>向いている場面</td>
                <td>プロトタイピング、問題設定の検証、日々の開発改善</td>
                <td>数 % の改善が大きなインパクトを生む重要アルゴリズムの極限最適化</td>
              </tr>
              <tr>
                <td>必要な環境</td>
                <td>Cloud Shell / ローカル + <code>agy</code></td>
                <td>Google Cloud + Gemini Enterprise ライセンス</td>
              </tr>
            </tbody>
          </table>

          <h2>Google の実インフラでの適用事例</h2>
          <p>Google DeepMind の公式発表（<a href="https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/" target="_blank" rel="noopener">AlphaEvolve Blog</a>）では、すでに本番インフラの最適化で次のような成果が報告されています：</p>
          <ul>
            <li><strong>データセンター（Borg）スケジューリング</strong>：世界中の計算資源の <strong>0.7%</strong> を継続的に回収</li>
            <li><strong>FlashAttention カーネル最適化</strong>：最大 <strong>32.5%</strong> の高速化</li>
            <li><strong>Gemini 学習パイプライン</strong>：全体の学習時間を <strong>1%</strong> 短縮</li>
            <li><strong>次世代 TPU 回路設計（Verilog）</strong>：行列乗算回路の不要なビット演算を自動削減</li>
          </ul>

          <h2>ビジネスへの応用：向いている問題の 3 条件</h2>
          <p>自社業務で「評価関数ドリブンな最適化」が特に活きるのは、次の 3 条件が揃う領域です：</p>
          <ol>
            <li><strong>定量指標がある</strong>（コスト、時間、スループット、精度、充填率など）</li>
            <li><strong>自動かつ高速に評価できる</strong>（数秒〜数十秒でスコアが出るテストやシミュレータ）</li>
            <li><strong>ロジックをコードで表現できる</strong>（ルール、ヒューリスティクス、SQL、設定、カーネルなど）</li>
          </ol>
          <p><strong>具体例</strong>：配送ルート・積載計画（物流）、シフト・製造ラインのスケジューリング、クラウド計算資源・SQL クエリ・推論コストの削減、在庫配分・広告配信・ポートフォリオ最適化など。</p>
        `,
        en: `
          <p>So far, you ran a handful of interactive iterations with a single Antigravity agent. <strong>AlphaEvolve</strong>, developed by Google DeepMind, scales this exact evaluator-guided pattern to <strong>hundreds or thousands of parallel evolutionary generations</strong>.</p>

          <figure style="margin: 18px 0 22px; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center;">
            <img src="./images/alphaevolve_evolution.gif" alt="Animation of evolutionary optimization across generations in AlphaEvolve" style="max-width: 100%; height: auto; display: block; margin: 0 auto;" />
            <figcaption style="margin-top: 8px; font-size: 13px; color: #64748b;">Illustration of iterative evolutionary search improving solution quality across generations.</figcaption>
          </figure>

          <h2>AlphaEvolve's 4-Stage Evolutionary Loop</h2>
          <ol>
            <li><strong>Prompt Sampler</strong>: Selects high-performing and diverse past solutions from the database to construct the next improvement prompt.</li>
            <li><strong>Gemini Ensemble</strong>: Combines fast, high-throughput models with stronger reasoning models to generate diverse code diffs at scale.</li>
            <li><strong>Evaluator Pool</strong>: Runs candidate programs in parallel sandboxes to verify constraints and compute objective scores.</li>
            <li><strong>Program Database</strong>: Stores evaluated programs and scores, balancing exploitation (best scores) and exploration (diversity) for future generations.</li>
          </ol>

          <h2>When to Use Antigravity vs. AlphaEvolve</h2>
          <table class="data-table">
            <thead>
              <tr>
                <th>Dimension</th>
                <th>Antigravity (This Lab)</th>
                <th>AlphaEvolve (Google Cloud)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Search Style</td>
                <td>Interactive, human-in-the-loop iterations (5–30 runs)</td>
                <td>Autonomous, massively parallel evolutionary search (100s–1,000s of runs)</td>
              </tr>
              <tr>
                <td>Best For</td>
                <td>Prototyping, validating evaluators, day-to-day engineering</td>
                <td>High-leverage production algorithms where even a 1% gain has huge value</td>
              </tr>
              <tr>
                <td>Requirements</td>
                <td>Cloud Shell / local + <code>agy</code></td>
                <td>Google Cloud + Gemini Enterprise license</td>
              </tr>
            </tbody>
          </table>

          <h2>Real-World Impact Across Google Infrastructure</h2>
          <p>According to the <a href="https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/" target="_blank" rel="noopener">Google DeepMind AlphaEvolve announcement</a>, this approach has already delivered production gains:</p>
          <ul>
            <li><strong>Borg Data Center Scheduling</strong>: Continuously recovers <strong>0.7%</strong> of Google's worldwide compute resources.</li>
            <li><strong>FlashAttention Kernel</strong>: Up to <strong>32.5%</strong> kernel speedup.</li>
            <li><strong>Gemini Training</strong>: <strong>1%</strong> reduction in overall training time.</li>
            <li><strong>Next-Gen TPU Circuits (Verilog)</strong>: Automatically simplified matrix-multiplication hardware circuits.</li>
          </ul>

          <h2>3 Criteria for Business Applicability</h2>
          <p>Evaluator-guided agent optimization shines whenever a business problem has:</p>
          <ol>
            <li><strong>A clear quantitative metric</strong> (cost, latency, throughput, fill rate, accuracy).</li>
            <li><strong>A fast, automated evaluator</strong> (a simulator, benchmark, or backtest running in seconds).</li>
            <li><strong>Code-expressible logic</strong> (heuristics, scheduling rules, SQL, configs, or compute kernels).</li>
          </ol>
          <p><strong>Examples</strong>: Logistics &amp; delivery routing, workforce/factory scheduling, cloud compute / SQL / inference cost optimization, and inventory, ad-bidding, or portfolio allocation.</p>
        `,
      },
    },

    // =========================================================================
    // Step 9: Summary, Cleanup & Next Steps
    // =========================================================================
    {
      minutes: 2,
      title: {
        ja: "まとめ・後片付けと次のステップ",
        en: "Summary, Cleanup & Next Steps",
      },
      html: {
        ja: `
          <h2>まとめ</h2>
          <ul>
            <li><strong>評価関数 × 編集境界</strong>を用意すれば、手元の Antigravity だけでも強力なアルゴリズム最適化ループを回せる（<code>EVOLVE-BLOCK</code> はその一例）。</li>
            <li><strong>実験ログ・専門知識の投入・可視化・スキル化</strong>を組み合わせることで、エージェントの探索能力を一段引き上げられる。</li>
            <li>さらに大規模・自律的に極限を狙うフェーズでは、<strong>AlphaEvolve</strong> へスムーズにステップアップできる。</li>
          </ul>

          <h2>後片付け（任意）</h2>
          <p>Cloud Shell のディスク容量を節約したい場合は、ハンズオン終了後に作業ディレクトリを削除できます。</p>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="s9-cleanup"></button></div>
            <pre><code data-copy-target="s9-cleanup">deactivate
cd ~
rm -rf alphaevolve-on-googlecloud</code></pre>
          </div>

          <h2>参考リンク・次のアクション</h2>
          <ul>
            <li><a href="https://github.com/Google-Cloud-AI/alphaevolve-on-googlecloud" target="_blank" rel="noopener">GitHub: Google-Cloud-AI/alphaevolve-on-googlecloud</a></li>
            <li><a href="https://codelabs.developers.google.com/alphaevolve-on-googlecloud" target="_blank" rel="noopener">公式 Codelab: AlphaEvolve on Google Cloud</a>（Gemini Enterprise 環境をお持ちの方向け）</li>
            <li><a href="https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/" target="_blank" rel="noopener">Google DeepMind Blog: AlphaEvolve</a></li>
            <li><a href="../agent-skills-intro/?lang=ja">関連ラボ：AI エージェントを拡張する Agent Skills 入門 →</a></li>
          </ul>

          <div class="callout tip">
            <div class="callout-title">お疲れさまでした！</div>
            <p>ぜひご自身の業務や研究の課題でも、「まずは小さな評価関数を 1 つ書く」ところからエージェントによる最適化を試してみてください。<br />
            <a href="../?lang=ja">← upuractice ハンズオン一覧へ戻る</a></p>
          </div>
        `,
        en: `
          <h2>Key Takeaways</h2>
          <ul>
            <li>With a <strong>fixed evaluator and a clear edit boundary</strong> (<code>EVOLVE-BLOCK</code> is just one convention), you can run an effective algorithmic optimization loop right in Antigravity.</li>
            <li>Combining <strong>experiment logs, domain expertise, visualization, and Agent Skills</strong> pushes agent-driven exploration far beyond naive prompting.</li>
            <li>When you need massive parallel search for high-leverage production workloads, the same design scales cleanly to <strong>AlphaEvolve</strong>.</li>
          </ul>

          <h2>Cleanup (Optional)</h2>
          <p>To reclaim disk space in Cloud Shell after finishing the lab:</p>
          <div class="code-wrap">
            <div class="code-head"><span>bash</span><button class="copy-btn" data-copy="s9-cleanup"></button></div>
            <pre><code data-copy-target="s9-cleanup">deactivate
cd ~
rm -rf alphaevolve-on-googlecloud</code></pre>
          </div>

          <h2>References &amp; Next Steps</h2>
          <ul>
            <li><a href="https://github.com/Google-Cloud-AI/alphaevolve-on-googlecloud" target="_blank" rel="noopener">GitHub: Google-Cloud-AI/alphaevolve-on-googlecloud</a></li>
            <li><a href="https://codelabs.developers.google.com/alphaevolve-on-googlecloud" target="_blank" rel="noopener">Official Codelab: AlphaEvolve on Google Cloud</a> (for Gemini Enterprise users)</li>
            <li><a href="https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/" target="_blank" rel="noopener">Google DeepMind Blog: AlphaEvolve</a></li>
            <li><a href="../agent-skills-intro/?lang=en">Related Lab: Getting Started with Agent Skills in Antigravity →</a></li>
          </ul>

          <div class="callout tip">
            <div class="callout-title">Well done!</div>
            <p>Try applying this pattern to one of your own engineering or research problems—starting by writing a small, fast automated evaluator.<br />
            <a href="../?lang=en">← Back to upuractice Lab Catalog</a></p>
          </div>
        `,
      },
    },
  ],
};
