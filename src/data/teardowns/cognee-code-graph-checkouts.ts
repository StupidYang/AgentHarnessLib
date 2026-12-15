import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'cognee-code-graph-checkouts',
  repo: 'topoteretes/cognee',
  repoUrl: 'https://github.com/topoteretes/cognee',
  language: 'Python',
  subsystem: 'retrieval',
  commitSha: 'e05a87be0430fbc98876605a33943716f58edb21',
  analyzedDate: '2026.12',
  sortOrder: 20261214,
  title: 'Cognee 代码图进程池：为什么按项目开独立进程，刚写的函数还可能查不到？',
  subtitle: '拆解 topoteretes/cognee v1.6.13：从零理解代码图检索的隔离、复用与后台刷新取舍',
  difficulty: '进阶',
  readMinutes: 9,
  oneLiner:
    'Cognee 是一个给 AI Agent 提供知识图谱与代码图检索的引擎。面对“多项目来回切换”和“边改代码边查图”两个高频痛点，它在 v1.6.13 里选了一条务实路线：每个本地代码库独享一个常驻图进程，刷新索引放后台异步跑、查询绝不排队等它。',
  keyFindings: [
    '**一个代码库一个常驻进程，A → B → A 来回切也不重启不重扫**：进程池按规范化真实路径隔离，首次访问才懒加载启动 `enola serve` 并建一次内存快照（多个并发首问经 `asyncio.shield` 共享同一次建图）；切去 B 再回 A 时直接复用原进程，既不串路径也不浪费算力。',
    '**刚加的符号查不到？因为查询绝不排队等后台刷新**：保存文件触发刷新后，接口立刻返回，后台先等 `1 秒` 防抖合并连续编辑再重建快照。在这期间，所有查询依然直接读 Enola 的旧内存索引——等刷新完就能立刻命中，所以**图上查不到 ≠ 工作树里没有**。',
    '**把能保证的和不保证的写得清清楚楚**：正常优雅停服（`stop()`）会取消后台任务并杀掉所有子进程；但它**不做空闲自动回收**（超时 8760 小时）、**不做多租户隔离**（同服子进程共享同一 token），而且服务被强杀（`SIGKILL`）或崩溃时**不保证自动清理孤儿子进程**。',
  ],
  storyGuide: {
    scenario:
      '**Cognee** 是一个帮 AI Agent 理解代码库和知识关系的检索工具；它底层用 **Enola** 把你的代码解析成一张“代码关系图”（谁调用了谁、函数定义在哪）。当你用 IDE 插件同时开着两个本地代码库（比如项目 A 和项目 B），AI 每次读写文件前都会发一次请求去查这张代码图。',
    problem:
      '这里有两个很要命的矛盾：第一，代码库动辄几千个文件，如果每次查图都重新解析一遍太慢了；第二，你一边写代码保存文件、AI 一边查图，如果查询必须死等全仓重新建图，编辑器和 Agent 就会卡到没法用。',
    options: [
      {
        name: '方案 A：每次查询现扫仓库',
        how: '不留后台进程，每次 AI 查图时临时扫描并解析代码库。',
        pros: '永远读到最新代码，没有僵尸进程和内存占用。',
        cons: '大仓库每次查都要等几秒到十几秒，高频调用直接卡死。',
      },
      {
        name: '方案 B：所有项目共用一个大索引进程',
        how: '只起一个常驻图进程，把你打开的所有代码库全塞进同一份内存图里。',
        pros: '进程数量少，管理简单。',
        cons: '不同项目的同名文件/符号容易串台，单个项目重载会拖累其他项目。',
      },
      {
        name: '方案 C：每个代码库一个独立常驻进程 + 后台异步刷新',
        how: '按本地路径（checkout）拆开，每个项目懒启动一个独立 `enola serve` 进程；改文件后后台防抖重建，查询不排队。',
        pros: '项目间零串台，A → B → A 来回切换直接复用不重扫，编辑和查询互不阻塞。',
        cons: '刷新窗口期会短暂读到旧图；且需要关注多进程内存与异常崩溃时的孤儿进程。',
        chosen: true,
      },
    ],
    whyThis:
      '编码 Agent 查代码图是**高频、低延迟**操作，绝不能卡住主循环；而且开发者经常在多个本地仓库或 git worktree 之间来回切。Cognee 宁可接受“保存文件后 1 秒多内查到旧图”的短暂最终一致，也要换取**多项目彻底隔离、切回零重建、查询零卡顿**。',
    solutionSteps: [
      '**按真实路径分池、首次访问才启动**：服务启动时不预拉任何进程；第一次查项目 A 时才懒启动专属 `enola serve --root A` 并建一次内存快照，切去 B 再回 A 直接复用原进程。',
      '**保存文件后只保证“已受理刷新”，等 1 秒不等于索引已追平**：`POST /api/v1/enola/refresh` 立刻返回只表示“已请求刷新”；后台先等 1 秒防抖合并连击，再跑可能耗时远超 1 秒的 `generate_snapshot`（期间再有新改动会触发下一轮循环，重建失败则记告警并保留旧图）。',
      '**查询绝不排队等刷新，未命中时请直接核对工作树**：`call_tool()` 在刷新途中直接读旧内存图返回；此外 Enola REST（按 checkout 隔离）与 Cognee MCP `code_search`（按 dataset 查询）是两条不同路径，MCP 数据集命中不能替代校验 Enola checkout 是否已追平。',
      '**诚实划清停服与非保证边界**：正常 `stop()` 会清掉所有子进程，但不做空闲回收、不做多租户隔离，进程被 `SIGKILL` 强杀时也不保证清理孤儿子进程。',
    ],
  },
  sourceFiles: [
    {
      path: 'cognee/tasks/code_graph/enola_serve.py',
      symbol: 'call_tool / request_refresh / _ensure_checkout_loaded / _refresh_index / stop',
      role: '按 checkout 路径管理常驻 `enola serve` MCP 子进程池、共享懒加载、`1s` 防抖后台刷新与优雅停服清理',
    },
    {
      path: 'cognee/api/v1/enola/routers/get_enola_router.py',
      symbol: 'EnolaCallPayloadDTO / EnolaRefreshPayloadDTO',
      role: '对外暴露 `POST /api/v1/enola/call` 与 `/refresh`，路径不可用时以 HTTP 200 返回 `{available: false}`',
    },
    {
      path: 'cognee/tests/unit/tasks/code_graph/test_enola_serve.py',
      symbol: 'test_second_checkout_gets_its_own_process_and_the_first_is_not_loaded_again',
      role: 'v1.6.13 发布版验收单测：验证双 checkout 进程隔离、共享文件不重截断与进程崩溃后重建（未安装 `enola` 二进制时整套跳过）',
    },
  ],
  diagramTitle: 'Cognee v1.6.13 · 分 Checkout 的 Enola 进程池与非阻塞刷新窗口（tag v1.6.13 / e05a87be）',
  diagramCaption:
    '每个 checkout 独占一个 enola serve 进程；刷新经 1s 防抖在后台跑 generate_snapshot，期间 call_tool 不阻塞等待，继续读旧内存索引。',
  diagramSvg: `<svg viewBox="0 0 820 316" width="820" height="316" role="img" aria-label="Cognee v1.6.13 分 Checkout Enola 进程池与刷新窗口架构图">
  <defs>
    <marker id="cg-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="cg-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
    <marker id="cg-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--warn-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="288" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">Cognee v1.6.13 · Per-Checkout Enola Process Pool &amp; Non-Blocking Refresh Window</text>

  <!-- Left: API Entry -->
  <rect x="34" y="60" width="184" height="126" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="126" y="84" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">Enola HTTP 路由</text>
  <text x="126" y="106" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">POST /api/v1/enola/call</text>
  <text x="126" y="124" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">POST /api/v1/enola/refresh</text>
  <text x="126" y="146" text-anchor="middle" fill="var(--text-muted)" font-size="10">resolve_local_path 校验</text>
  <text x="126" y="164" text-anchor="middle" fill="var(--text-muted)" font-size="10">按真实 Path 键入 _checkouts</text>

  <line x1="218" y1="98" x2="256" y2="98" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#cg-ok)" />
  <line x1="218" y1="146" x2="256" y2="146" stroke="var(--warn-text)" stroke-width="2" marker-end="url(#cg-warn)" />

  <!-- Middle: Checkout A & B -->
  <rect x="262" y="56" width="248" height="68" rx="9" fill="var(--ok-bg)" stroke="var(--ok-border)" />
  <text x="386" y="77" text-anchor="middle" fill="var(--ok-text)" font-size="12" font-weight="800">Checkout A · 独立 enola serve</text>
  <text x="386" y="96" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">--root A · 127.0.0.1:0 · 内存索引</text>
  <text x="386" y="113" text-anchor="middle" fill="var(--text-muted)" font-size="10">A → B → A 复用原进程，不重启/不重载</text>

  <rect x="262" y="132" width="248" height="58" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="386" y="153" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="700">Checkout B · 独立 enola serve</text>
  <text x="386" y="172" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">--root B · 独立端口，拒答非本 root 路径</text>

  <line x1="510" y1="90" x2="544" y2="90" stroke="var(--warn-text)" stroke-width="2" marker-end="url(#cg-warn)" />

  <!-- Right: Refresh Window -->
  <rect x="550" y="56" width="236" height="134" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="668" y="78" text-anchor="middle" fill="var(--warn-text)" font-size="12" font-weight="800">为什么刚加的符号查不到？</text>
  <text x="562" y="100" fill="var(--text-secondary)" font-size="10.5">1. refresh 仅表示“已请求”，先防抖 1s</text>
  <text x="562" y="118" fill="var(--text-secondary)" font-size="10.5">2. 后台重建可能远超 1s（失败留旧图）</text>
  <text x="562" y="136" fill="var(--text-secondary)" font-size="10.5">3. 期间 call_tool 不排队，继续查旧图</text>
  <text x="562" y="156" fill="var(--text-secondary)" font-size="10.5">4. 等 1s ≠ 已追平；未确认应核工作树</text>
  <text x="562" y="176" fill="var(--text-muted)" font-size="10">合并并发刷新：while refresh_requested</text>

  <!-- Bottom: Lifecycle & Non-guarantees -->
  <rect x="34" y="206" width="752" height="80" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="52" y="230" fill="var(--text)" font-size="12" font-weight="700">生命周期与明确边界（不夸大保证）</text>
  <text x="52" y="250" fill="var(--text-secondary)" font-size="11">• 正常停服：stop() 取消 load/refresh 任务并终止全部子进程；首次加载用 asyncio.shield 防单调用取消打断建图</text>
  <text x="52" y="270" fill="var(--text-secondary)" font-size="11">• 不宣称：无空闲自动回收（8760h 超时）、同服共享 _TOKEN（非多租户隔离）、崩溃/SIGKILL 后不保证子进程自动退出</text>
</svg>`,
  sections: [
    {
      heading: '1. 为什么给每个代码库开一个独立图进程？A → B → A 来回切还不重扫',
      body: [
        '如果 Agent 钩子每次读写文件都要查全仓代码图，每次现扫仓库太慢；但把多个项目塞进同一个索引进程，又容易路径串台。Cognee v1.6.13 在 `enola_serve.py` 里选了个很干净的方案：**一个本地 checkout 配一个常驻的 `enola serve` 子进程**。',
      ],
      bullets: [
        '**绝不往你的代码库里拉垃圾文件**：校验路径合法后，子进程把所有运行期文件和配置都落在 `<system_root>/enola_serve/` 里，工作树一尘不染；而且每个 Enola 进程自带 `--root <path>` 护栏，拒绝回答本仓库之外的任何路径。',
        '**首次访问才懒启动，切去 B 再回 A 直接复用原进程**：服务启动时不预拉进程；第一次查 A 时拉起进程并跑一次 `generate_snapshot` 建内存索引（并发到达的多个首问经 `asyncio.shield` 共享这同一次建图，单个请求取消不会打断它）。切去查 B 时为 B 开第二个进程；再切回 A 时，A 的进程还活着，直接复用，既不重启也不重扫。',
        '**写共享文件前先比对内容，防并发启动互相读到空文件**：多个 checkout 共享 `token` 和 `mcp-arch.yaml`；`_write_shared_file()` 发现文件内容没变就跳过写入，避免新进程启动时瞬间清空文件害得旁边正在启动的进程读到空 token。',
      ],
    },
    {
      heading: '2. 刚写的函数为什么查不到？因为“查询绝不排队等后台刷新”',
      body: [
        '很多开发者第一次用会疑惑：“我明明刚保存了新函数并调了刷新，怎么代码图查不到？”答案就在 `request_refresh()` 和 `call_tool()` 的异步解耦里：',
      ],
      bullets: [
        '**1 秒只是防抖等待，不是“刷新完成”承诺**：调 `POST /api/v1/enola/refresh` 立即返回，**只代表已登记刷新请求**。后台先 `sleep(1)` 合并连击编辑，之后才真正运行 `generate_snapshot`——大仓库重建很容易超过 1 秒；若重建失败只记 warning 日志并保留旧索引；若重建期间又有新请求进来，`while record.refresh_requested` 会自动再触发二次重建（仅当本次刷新刚好由冷启动首次建图顺带完成时，才跳过重复快照）。',
        '**暖查、冷启与 MCP 数据集路径必须分开看**：冷启动时 `call_tool()` 会等首次建图完成；进入暖查后 `call_tool()` **绝不排队等后台刷新**，所以重建窗口期里仍读旧内存图，未确认时应直接核对本地工作树。另外，Cognee MCP 的 `code_search`（`cognee-mcp/src/server.py`）走的是按 `datasets` 查询的 `recall(search_type="CODE")`，与 Enola REST 按本地 checkout 隔离的进程池不是同一套索引，**不能拿 MCP 数据集命中替代验证 Enola REST 的 checkout 新符号**。',
      ],
      callout: {
        type: 'warning',
        title: '生命周期边界与单测说明（不夸大保证）',
        content:
          '① **能保证 vs 不保证**：优雅停服时 `stop()` 会取消后台任务并杀掉所有子进程；但源码头部明确写着——**不提供空闲自动回收（超时设为 `8760h`）、同服子进程共享同一 `_TOKEN`（非多租户隔离），且服务被强杀（`SIGKILL`）或崩溃时不保证自动清理孤儿 Enola 进程**。② **单测跳过说明**：发布版单测 `test_enola_serve.py` 在未安装 `enola` 二进制时会整套跳过；本文结论基于 `v1.6.13`（`e05a87be`）源码与单测静态核验，未在本机安装 `enola` 实跑。',
      },
    },
  ],
  invariants: [
    '每个规范化后的本地 checkout 路径在 `_checkouts` 中最多对应一个活跃 `_Checkout` 记录与独立 `enola serve --root <path>` 进程，不同 checkout 互不串根路径。',
    '首次建图任务 `load_task` 必须通过 `asyncio.shield()` 等待，防止单个请求取消打断所有并发首问共享的索引加载；加载失败或进程意外退出后，下一次请求自动重建。',
    '查询 `call_tool()` 永不排队等待后台 `_refresh_index()`，因此刷新窗口内图上未命中不能被当作“工作树不存在该符号”的权威结论。',
    '`_write_shared_file()` 在内容未变时不得覆写共享 `token` 与 `mcp-arch.yaml`，防止多 checkout 并发启动时出现短暂空文件读竞态。',
  ],
  crossRepoCompare: [
    {
      repo: 'oraios/serena',
      approach: '按语言启动常驻 SolidLSP 服务器 + `LSPFileBuffer` 增量 `didChange` 同步磁盘修改',
      tradeoff: 'Serena 具备精确语言类型解析与编辑后即时诊断；Cognee 的 Enola 进程池则面向全仓代码图快照与插件钩子低延迟问答，以“非阻塞异步刷新 + 短暂读旧图”换取编辑期不卡顿。',
    },
    {
      repo: 'volcengine/OpenViking',
      approach: '无常驻子进程，按需静态 AST 骨架提取生成 L1 `.overview.md` 层次视图',
      tradeoff: 'OpenViking 零后台进程运维负担、无崩溃孤儿子进程问题；Cognee 借常驻 Enola 内存图支持更丰富的跨文件调用流与符号关系查询。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.14',
      ref: 'v1.6.13 (e05a87be)',
      url: 'https://github.com/topoteretes/cognee/releases/tag/v1.6.13',
      change:
        '首次建立 Cognee v1.6.13 分 checkout 代码图进程池源码拆解（T-25）：覆盖 `enola_serve.py` 进程隔离、`A → B → A` 复用、`1s` 防抖非阻塞刷新窗口（解释“刚加符号为何查不到”）、优雅停服清理以及非空闲回收/非多租户/崩溃孤儿进程等明确边界（基于源码与单测核验，未装 Enola 时测试跳过已明示）。',
    },
    {
      date: '2026.12.15',
      ref: 'v1.6.13 / 7b4d0345 (纠偏)',
      url: 'https://github.com/topoteretes/cognee/blob/v1.6.13/cognee/tasks/code_graph/enola_serve.py#L223-L293',
      change:
        '【T-25-E1 纠偏】同步修正故事卡、正文与架构图：明确 `1s` 仅为防抖延迟、`refresh` 响应只代表“已请求”而不代表索引已追平（对照暖查、冷启、重建超 1s、失败留旧图与并发二次重建）；并区分 Enola REST（按 checkout）与 Cognee MCP `code_search`（按 dataset 的 `recall(search_type="CODE")`），MCP 命中不能替代验证 Enola checkout 新符号，未确认时直接核工作树。',
    },
  ],
  engineeringChecklist: [
    '在编辑器或 Agent 钩子里调用后台异步刷新的代码图时，必须容忍“编辑后短暂读到旧索引”，切勿把代码图未命中直接当成文件里没有该符号。',
    '多仓库共享同一宿主服务时，对共享配置文件（如 token）采用“内容一致不重写”策略，避免并发拉起子进程时互相读到半截文件。',
    '为常驻子进程池明确区分“优雅停服清理”与“强杀崩溃孤儿进程”，若需长期多租户或防内存膨胀，应额外补齐空闲回收与独立凭证隔离。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'context-engineering'],
  relatedArticleIds: ['anthropic-claude-code-best-practices', 'openai-harness-engineering'],
};

export default teardown;
