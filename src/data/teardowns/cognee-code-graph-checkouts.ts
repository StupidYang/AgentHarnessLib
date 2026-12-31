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
  domain: '检索与RAG',
  mechanisms: ['索引构建', '并发控制', '缓存复用'],
  scenarios: ['检索结果不准', '并发写入冲突'],
  difficulty: '专家',
  readMinutes: 9,
  oneLiner:
    '在代码库里加了一个函数，提交刷新后立刻搜索，图里还找不到。先判断这是第一次建图，还是已有索引上的后台刷新。两条路径的等待条件不同。',
  keyFindings: [
    '每个规范化的 checkout 路径有自己的进程记录。第一次需要建图，后续查询可以复用仍在工作的进程。',
    '刷新请求先登记，后台等待 1 秒合并连续请求，再尝试重建。已有索引时，查询可以先使用旧快照。',
    '一次检索未命中不能证明文件里没有这个函数。先核对工作树路径、建图结果和调用入口。',
    '新增两个固定版本的导入入口证据。远程 URL 携带 `branch` 到 `add`，本地目录按现有 checkout 读取，并区分旧参数兼容行为。',
  ],
  sourceFiles: [
    {
      id: 'cold',
      lines: [223, 235],
      path: 'cognee/tasks/code_graph/enola_serve.py',
      symbol: '_ensure_checkout_loaded',
      role: '首次加载、异常后的重建和并发首问共享等待。',
    },
    {
      id: 'refresh',
      path: 'cognee/tasks/code_graph/enola_serve.py',
      symbol: '_refresh_index',
      lines: [255, 293],
      role: '查询和刷新分别等待首次加载、登记后台刷新请求及合并连续修改。',
    },
    {
      path: 'cognee/api/v1/enola/routers/get_enola_router.py',
      symbol: 'call_enola_tool',
      role: '调用和刷新在 EnolaUnavailableError 时返回 available 为假',
      id: 's29-52',
      lines: [52, 94],
    },
    {
      id: 'repeat',
      lines: [94, 119],
      path: 'cognee/tests/unit/tasks/code_graph/test_enola_serve.py',
      symbol: 'test_second_checkout_gets_its_own_process_and_the_first_is_not_loaded_again',
      role: '第二个 checkout 使用自己的进程，返回原项目时可复用原进程。',
    },
    {
      id: 'warm-test',
      path: 'cognee/tests/unit/tasks/code_graph/test_enola_serve.py',
      symbol: 'test_question_is_answered_from_the_old_index_while_a_refresh_runs',
      lines: [277, 297],
      role: '让重建停在半途，对照新符号在刷新完成前后的检索结果。',
    },
    {
      id: 'snapshot-hashes',
      commitSha: '4fb106d3954fd87fd437b7ca52db7a9d6bb98093',
      path: 'cognee/tasks/code_graph/enola_serve.py',
      symbol: '_generate_snapshot',
      lines: [279, 314],
      role: 'v1.6.14 演进（T-25-E3）：失败重建保留旧时间与哈希；成功但元数据不可读时清空哈希；四个状态字段无 `await` 同步更新。',
    },
    {
      id: 'query-sample-time',
      commitSha: '4fb106d3954fd87fd437b7ca52db7a9d6bb98093',
      path: 'cognee/tasks/code_graph/enola_serve.py',
      symbol: 'call_tool_at',
      lines: [401, 413],
      role: '查询在发起 RPC 前先读取 `record.indexed_at`，确保绝不把旧索引结果标成新时间，但也意味着刷新并发期相同时间不构成原子配对。',
    },
    {
      id: 'test-hash-states',
      commitSha: '4fb106d3954fd87fd437b7ca52db7a9d6bb98093',
      path: 'cognee/tests/unit/tasks/code_graph/test_enola_serve.py',
      symbol: 'test_unreadable_snapshot_description_leaves_no_hashes',
      lines: [525, 600],
      role: '对照失败重建保留旧哈希、元数据不可读清空哈希，以及读取新哈希期间 `index_state` 保持旧时间配旧哈希。',
    },
    {
      id: 'checkout-add',
      path: 'cognee/api/v1/add/add.py',
      symbol: 'codegraph_config',
      lines: [231, 253],
      role: '远程 clone、本地路径和数据集保留约定',
      commitSha: 'df07840cfcfe547daea685d9367e9590d16ce44e',
    },
    {
      id: 'checkout-forward',
      path: 'cognee/tests/unit/api/v1/remember/test_remember_code_repositories.py',
      symbol: 'test_the_code_content_type_clones_the_branch_asked_for',
      lines: [303, 311],
      role: 'remember 分支转发',
      commitSha: 'df07840cfcfe547daea685d9367e9590d16ce44e',
    },
    {
      id: 'checkout-local',
      path: 'cognee/tasks/code_graph/code_repo.py',
      symbol: 'refuse_branch_for_local_directories',
      lines: [552, 590],
      role: '本地 spec 检查和兼容参数',
      commitSha: 'e6000d5127240bc62100493b81f6a17947966f67',
    },
    {
      id: 'checkout-local-test',
      path: 'cognee/tests/unit/api/v1/test_add_branch.py',
      symbol: 'test_remember_treats_a_local_directory_as_add_does',
      lines: [138, 160],
      role: '新版配置拒绝与旧参数警告',
      commitSha: 'e6000d5127240bc62100493b81f6a17947966f67',
    },
    {
      id: 'checkout-task-forward',
      path: 'cognee/tests/unit/api/v1/test_add_branch.py',
      symbol: 'test_the_branch_reaches_run_tasks_and_the_add_task',
      lines: [55, 83],
      commitSha: 'e6000d5127240bc62100493b81f6a17947966f67',
      role: '分支同时传给 URL 预解析和 add 任务，省略时使用默认值',
    },
    {
      id: 'checkout-resolve-remote',
      path: 'cognee/tasks/code_graph/code_repo.py',
      symbol: 'resolve_repo_source',
      lines: [474, 512],
      commitSha: 'e6000d5127240bc62100493b81f6a17947966f67',
      role: '实际克隆参数与同 URL 的数据集身份',
    },
  ],
  diagramTitle: 'Cognee v1.6.13 · 分 Checkout 的 Enola 进程池与非阻塞刷新窗口（tag v1.6.13 / e05a87be）',
  diagramCaption:
    '冷启动查询等待首次加载。已有索引时，后台重建期间的查询仍可以读旧图。1 秒是防抖时间，没有限制整个重建所需的时间。',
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
  <text x="562" y="136" fill="var(--text-secondary)" font-size="10.5">3. 暖查仍可使用旧图，首问等建图</text>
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
      heading: '切去仓库 B，再回到 A，需要重新等多久？',
      evidence: ['cold', 'repeat', 's29-52'],
      body: [
        'Cognee 按本地 checkout 路径管理独立的 enola serve 子进程。第一次查询明确等待加载任务。多个首问共享同一次建图，单个调用者取消等待不会取消共享任务。',
        '调用和刷新接口在捕获 `EnolaUnavailableError` 后返回 `available: false` 并附原因。检查服务是否能回答当前仓库的问题时，要看这个字段，不能只检查 HTTP 状态。',
      ],
      bullets: [
        '先检查路径。进程用根目录限定检索范围，运行文件放在系统的 enola_serve 目录中。进程分开并不自动提供租户隔离。',
        '由 A 切换到 B 时，服务为另一个 checkout 单独加载。回到 A 以后，如果原进程还在、首次建图已成功，就能复用。进程退出或上次加载失败，下次仍要重新加载。',
        '**写共享文件前先比对内容，防并发启动互相读到空文件**：多个 checkout 共享 `token` 和 `mcp-arch.yaml`；`_write_shared_file()` 发现文件内容没变就跳过写入，避免新进程启动时瞬间清空文件害得旁边正在启动的进程读到空 token。',
      ],
    },
    {
      heading: '在重建最慢的那一刻查一次',
      evidence: ['refresh', 'warm-test'],
      body: [
        '上游用例先查一次 place_order，再向文件追加一个叫 added 的函数。测试让刷新任务进入重建后停住，此时再查 added。请求得到了回答，但图里没有这个符号。接着又发一次刷新，放行重建并等任务结束，查询才能看到新函数。',
      ],
      bullets: [
        '这组用例总共触发三次快照，分别是首次加载、第一次刷新和重建期间新登记的另一次刷新。两次修改如果都发生在最初的 1 秒防抖内，则可能合并到一次快照里。',
        '刷新接口返回说明请求已登记，失败时只记告警。需要确认实际代码时，核对同一 checkout 下的文件和新符号。MCP 的 code_search 按数据集查询，不能代替这个 Enola REST 检查。',
      ],
      callout: {
        type: 'warning',
        title: '进程复用的代价',
        content: '等待首次加载和等待后台刷新有不同语义。正常停服会清理进程，但进程池没有空闲回收机制，服务被强制结束后也不能假设子进程都已退出。',
      },
    },
    {
      heading: 'v1.6.14 演进（T-25-E3）：状态给了文件哈希，能证明这条查询读到了我的修改吗？',
      evidence: ['snapshot-hashes', 'query-sample-time', 'test-hash-states'],
      body: [
        '在 v1.6.14（`4fb106d3`）中，`_generate_snapshot()` 为每个 checkout 额外记录了每个被索引文件的 SHA-256（`file_hashes`），并在失败、半失败与读取中划清三条边界：第一，重建报错时 Enola 仍用旧图回答，因此只记 `last_error`，保留旧 `indexed_at` 与旧 `file_hashes`；第二，重建成功但随后读取新索引文件清单失败时，Enola 已经切到新图，旧哈希会误导调用方，因此把 `file_hashes` 置为 `None` 并记录错误；第三，四个状态字段在同一同步段内一次性写回（中间无 `await`），保证读新哈希期间 `index_state()` 看到的仍是旧时间配旧哈希。',
        '但即使 `index_state()` 返回了与当前文件一致的哈希，也不能拿它反推“刚才那条并发查询一定读到了这个修改”：`call_tool_at()` 刻意在 `await _call_tool_in_session(...)` **之前**先取 `indexed_at = record.indexed_at`。这样做保守地保证了“旧图回答绝不会被标成新时间”，但在刷新并发窗口里，查询结果与 `indexed_at` 之间并非原子快照配对；要核对某次编辑是否进入回答，仍需结合刷新结束后的稳定状态或直接查工作树。',
      ],
    },
    {
      heading: '远程分支导入与当前本地 checkout 的入口契约',
      body: [
        'Enola 查询把磁盘上的 checkout 作为查询根。`df07840c` 的导入测试把 `codegraph_config.branch` 或旧 `branch` 中的 `dev` 从 `remember` 传给 `add`。`e6000d51` 进一步检查远程 URL 解析时向执行器和 add 任务同时传入分支。解析器按该值向克隆入口取工作目录。不同分支用单独目录，同一数据集里同一个 URL 保持一份代码图身份，导入不同分支会替换该图，旧分支文档按接口约定仍保留。',
        '`e6000d51` 的本地路径对照要求当前 checkout 为输入。`codegraph_config={branch: \'dev\'}` 对本地目录产生 400 类型的调用错误，执行器无调用；旧关键字参数仍读现有 checkout 并提示兼容警告。Harness 做分支隔离时应把 URL、分支、实际磁盘根和数据集语义都记在调用记录。',
      ],
      evidence: ['checkout-add', 'checkout-forward', 'checkout-local', 'checkout-local-test', 'checkout-task-forward', 'checkout-resolve-remote'],
    },
  ],
  verification: {
    input: '保留 v1.6.13 暖查对照；另核对 v1.6.14（`4fb106d3`）的 `_generate_snapshot`、`call_tool_at` 与 `test_enola_serve.py` 中失败重建、元数据不可读与读取中状态三组用例。 另核对 `df07840c` 的远程分支转发和 `e6000d51` 的本地两种参数路径。',
    assertion: '冷启动等首次建图；v1.6.14 失败重建保留旧哈希，元数据不可读清空哈希并更新 `indexed_at`，查询在 RPC 前取样 `indexed_at`。 远程路径把 branch 传给 add；本地新参数在执行前被拒，旧参数带警告读取当前 checkout。',
    result: '静态核对固定版本 v1.6.13 与 v1.6.14 的加载、刷新与哈希状态逻辑及测试，并通过 `npm run check:sources` 在线校验全部引用。上游测试依赖 enola 二进制，未在本机执行。 新增导入演进为静态核对，未运行 clone 和 pytest。',
    limit: '无法从 1 秒防抖推出追平时限；未验证真实高并发读写下 RPC 与快照切换的竞态分布。 未验证远端仓库切分支后的真实重建时延或既存文档数量。',
  },
  invariants: [
    '每个规范化后的本地 checkout 路径在 `_checkouts` 中最多对应一个活跃 `_Checkout` 记录与独立 `enola serve --root <path>` 进程，不同 checkout 互不串根路径。',
    '首次建图任务 `load_task` 必须通过 `asyncio.shield()` 等待，防止单个请求取消打断所有并发首问共享的索引加载；加载失败或进程意外退出后，下一次请求自动重建。',
    '暖查不等待后台刷新。首次加载尚未完成时，查询仍须等待。',
    '`_write_shared_file()` 在内容未变时不得覆写共享 `token` 与 `mcp-arch.yaml`，防止多 checkout 并发启动时出现短暂空文件读竞态。',
  ],
  crossRepoCompare: [
    {
      repo: 'oraios/serena',
      approach: '按语言启动常驻 SolidLSP 服务器 + `LSPFileBuffer` 增量 `didChange` 同步磁盘修改',
      tradeoff: 'Serena 侧重语言服务器里的符号和诊断。Cognee 以常驻代码图提供查询，编辑后可能暂时看到旧图。',
    },
    {
      repo: 'volcengine/OpenViking',
      approach: '无常驻子进程，按需静态 AST 骨架提取生成 L1 `.overview.md` 层次视图',
      tradeoff: '静态概览和常驻代码图各有更新时机。需要判断最新符号时，都要确认来源版本。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.14',
      ref: 'v1.6.13 (e05a87be)',
      url: 'https://github.com/topoteretes/cognee/releases/tag/v1.6.13',
      change: '首次建立 Cognee v1.6.13 分 checkout 代码图进程池源码拆解（T-25）：覆盖 `enola_serve.py` 进程隔离、`A → B → A` 复用、`1s` 防抖非阻塞刷新窗口（解释“刚加符号为何查不到”）、优雅停服清理以及非空闲回收/非多租户/崩溃孤儿进程等明确边界（基于源码与单测核验，未装 Enola 时测试跳过已明示）。',
    },
    {
      date: '2026.12.15',
      ref: 'v1.6.13 / 7b4d0345 (纠偏)',
      url: 'https://github.com/topoteretes/cognee/blob/v1.6.13/cognee/tasks/code_graph/enola_serve.py#L223-L293',
      change: '【T-25-E1 纠偏】同步修正故事卡、正文与架构图：明确 `1s` 仅为防抖延迟、`refresh` 响应只代表“已请求”而不代表索引已追平（对照暖查、冷启、重建超 1s、失败留旧图与并发二次重建）；并区分 Enola REST（按 checkout）与 Cognee MCP `code_search`（按 dataset 的 `recall(search_type="CODE")`），MCP 命中不能替代验证 Enola checkout 新符号，未确认时直接核工作树。',
    },
    {
      date: '2026.12.15',
      ref: 'e05a87be · 暖查对照',
      url: 'https://github.com/topoteretes/cognee/blob/e05a87be0430fbc98876605a33943716f58edb21/cognee/tests/unit/tasks/code_graph/test_enola_serve.py#L277-L297',
      change: '补充刷新中查询 added 的断言，删除关于等待时长与必定命中的过度承诺。',
    },
    {
      date: '2026.12.17',
      ref: 'v1.6.14 (4fb106d)',
      url: 'https://github.com/topoteretes/cognee/commit/4fb106d3954fd87fd437b7ca52db7a9d6bb98093',
      change: '【T-25-E3 演进】记录 v1.6.14 的 `file_hashes` 状态边界：失败重建保留旧时间与哈希、成功但元数据不可读清空哈希、无 `await` 同步更新状态，以及 `call_tool_at` 在 RPC 前取 `indexed_at` 不构成原子配对的局限。',
    },
    {
      date: '2026.12.24',
      ref: '审校 e05a87be',
      url: 'https://github.com/topoteretes/cognee/commit/e05a87be0430fbc98876605a33943716f58edb21',
      change: '补齐 Enola 路由中不可用响应的精确位置，区分调用成功与索引可用。',
    },
    {
      date: '2026.12.31',
      ref: 'df07840c',
      url: 'https://github.com/topoteretes/cognee/commit/df07840cfcfe547daea685d9367e9590d16ce44e',
      change: '新增两个固定版本的导入入口证据。远程 URL 携带 `branch` 到 `add`，本地目录按现有 checkout 读取，并区分旧参数兼容行为。',
    },
  ],
  engineeringChecklist: [
    '在编辑器或 Agent 钩子里调用后台异步刷新的代码图时，必须容忍“编辑后短暂读到旧索引”，切勿把代码图未命中直接当成文件里没有该符号。',
    '多仓库共享同一宿主服务时，对共享配置文件（如 token）采用“内容一致不重写”策略，避免并发拉起子进程时互相读到半截文件。',
    '为常驻子进程池明确区分“优雅停服清理”与“强杀崩溃孤儿进程”，若需长期多租户或防内存膨胀，应额外补齐空闲回收与独立凭证隔离。',
    '用同一个分支值调用远程 URL、`codegraph_config` 下的本地路径和旧 `branch` 本地入口，对照 `add` 调用及告警。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'context-engineering'],
  relatedArticleIds: ['anthropic-claude-code-best-practices', 'openai-harness-engineering'],
};

export default teardown;
