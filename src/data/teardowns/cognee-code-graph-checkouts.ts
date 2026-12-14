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
  title: 'Cognee v1.6.13 分 Checkout 代码图进程池深拆：Enola 懒加载、非阻塞刷新窗口与停止清理边界',
  subtitle: '直读 cognee/tasks/code_graph/enola_serve.py 与 get_enola_router.py：为什么代码图按 checkout 隔离，刚加的符号仍可能查不到？',
  difficulty: '进阶',
  readMinutes: 10,
  oneLiner:
    'Cognee v1.6.13 为每个本地代码库 checkout 维护一个独立的常驻 `enola serve` MCP 子进程与内存索引（`_checkouts: dict[Path, _Checkout]`）。查询与刷新完全解耦：`request_refresh` 带 `1s` 防抖并在后台重建快照，而 `call_tool` **不排队等待刷新完成**，直接向 Enola 的旧内存索引提问——因此“图上查不到”只说明快照尚未追平，不代表工作树里没有该符号。',
  keyFindings: [
    '**按 Checkout 路径隔离的常驻进程池（`A → B → A` 不重启）**：`_checkouts` 以规范化真实路径为键；首次查询或刷新某个 checkout 时，`_ensure_checkout_loaded()` 经 `asyncio.shield(record.load_task)` 共享单次启动与 `generate_snapshot` 建索引。依次访问 A → B → A 时，A 与 B 各自拉起独立 `enola serve --root <path> --http 127.0.0.1:0` 进程并各建一次索引，回到 A 时直接复用原进程，既不重启也不重复全量建图。',
    '**为什么刚加的符号仍可能查不到（非阻塞刷新窗口）**：编辑文件后调用 `POST /api/v1/enola/refresh`（`request_refresh()`）会立即返回，先等 `_REFRESH_DELAY_SECONDS = 1` 秒合并连续编辑，再在后台 `_refresh_index()` 中调用 `generate_snapshot` 重建内存索引。源码注释明确说明：**查询不会排在刷新后面**，在刷新挂起或进行期间，Enola 继续用旧内存索引回答 `call_tool`，导致新函数在刷新完成前查不到、刷新结束后立刻可查。',
    '**严格区分正常停止清理与非保证边界**：优雅停服时 `stop()` 取消全部 `load_task`/`refresh_task`、终止所有子进程并清空 `_checkouts`；但源码与单测同样明确划清了边界——不提供空闲自动回收（`--session-timeout 8760h`）、不做进程级多租户令牌隔离（同服所有子进程共享同一 `_TOKEN` 文件），且服务器被强杀（`SIGKILL`）或崩溃时**不保证自动清理孤儿 Enola 进程**。',
  ],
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
  <text x="562" y="100" fill="var(--text-secondary)" font-size="10.5">1. refresh 立即返回，先防抖 1s</text>
  <text x="562" y="118" fill="var(--text-secondary)" font-size="10.5">2. 后台跑 generate_snapshot 重建</text>
  <text x="562" y="136" fill="var(--text-secondary)" font-size="10.5">3. 期间 call_tool 不排队，查旧图</text>
  <text x="562" y="156" fill="var(--text-secondary)" font-size="10.5">4. 刷新完即可命中；未命中 ≠ 树中无</text>
  <text x="562" y="176" fill="var(--text-muted)" font-size="10">合并并发刷新：while refresh_requested</text>

  <!-- Bottom: Lifecycle & Non-guarantees -->
  <rect x="34" y="206" width="752" height="80" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="52" y="230" fill="var(--text)" font-size="12" font-weight="700">生命周期与明确边界（不夸大保证）</text>
  <text x="52" y="250" fill="var(--text-secondary)" font-size="11">• 正常停服：stop() 取消 load/refresh 任务并终止全部子进程；首次加载用 asyncio.shield 防单调用取消打断建图</text>
  <text x="52" y="270" fill="var(--text-secondary)" font-size="11">• 不宣称：无空闲自动回收（8760h 超时）、同服共享 _TOKEN（非多租户隔离）、崩溃/SIGKILL 后不保证子进程自动退出</text>
</svg>`,
  sections: [
    {
      heading: '1. 按 Checkout 隔离的进程池：为什么 A → B → A 只各建一次索引？',
      body: [
        '在插件钩子每次读写文件都要查询代码图的场景下，每次重新解析整个仓库开销太高，而把所有仓库塞进同一个索引进程又容易互相污染路径边界。Cognee v1.6.13 在 `cognee/tasks/code_graph/enola_serve.py` 中采用了「一个 checkout 一个常驻 `enola serve` 子进程」的设计：',
      ],
      bullets: [
        '**安全路径解析与零写入工作树：** `_resolve_checkout_path()` 先检验 `ACCEPT_LOCAL_FILE_PATH=true`，再通过 `resolve_local_path()` 校验允许根目录与文件夹合法性。子进程启动命令为 `enola serve --root <path> --output-root <system_root>/enola_serve --token-file ... --http 127.0.0.1:0 --session-timeout 8760h`，同时写入 `mcp-arch.yaml`（`history.enabled: false`），所有运行期文件都落在 `<system_root>/enola_serve/` 下，绝不污染代码仓库工作树；Enola 自身也拒绝回答 `--root` 之外的路径。',
        '**Single-Flight 懒加载与 `A → B → A` 复用：** 服务启动时不预拉任何进程。首次访问 checkout A 时，`_ensure_checkout_loaded()` 创建 `_Checkout(path)` 并在 `record.load_task` 中启动进程、完成 MCP `initialize` / `notifications/initialized` 握手并执行首次 `generate_snapshot`；并发到达的多个首问经 `await asyncio.shield(record.load_task)` 共享同一次建图且单个调用方取消不会打断建图。随后访问 B 时为 B 启动独立进程并建索引；再回到 A 时，`_checkouts[A]` 仍存活且 `load_task` 已成功，直接复用原进程回答，A 不重启也不重跑 `generate_snapshot`。',
        '**共享文件防瞬时清空竞态：** `_write_shared_file()` 在写入共享 `token` 与 `mcp-arch.yaml` 前先比对现有内容是否一致，内容相同就跳过写入，避免新 checkout 启动时瞬间截断文件导致另一个正在启动的 Enola 进程读到空 token。',
      ],
    },
    {
      heading: '2. 刚加的符号为什么查不到？非阻塞刷新窗口与最终一致',
      body: [
        '理解「图上未命中 ≠ 工作树没有该符号」的关键，在于 `request_refresh()` 与 `_refresh_index()` 的异步解耦设计：',
      ],
      bullets: [
        '**`1s` 防抖 + 合并循环：** 每次文件编辑触发 `POST /api/v1/enola/refresh` 时，`request_refresh()` 仅置 `record.refresh_requested = True` 并确保单个后台 `_refresh_index()` 任务在跑，随后立即返回。`_refresh_index()` 在 `while record.refresh_requested:` 中先 `await asyncio.sleep(1)` 合并高频连击编辑，再清零标志位并调用 `generate_snapshot`；若重建期间又有新编辑到达，标志位再次置真触发下一轮重建。',
        '**不阻塞查询（读旧图）：** `call_tool()` 只等待首次加载 `_ensure_checkout_loaded()`，**从不等待 `record.refresh_task`**。当给 checkout A 新增一个函数并挂起刷新（或仍在 1s 防抖与 `generate_snapshot` 重建途中）时，Enola 仍用旧内存索引作答，因此新函数暂时查不到；待后台刷新完成后，后续查询即可立即命中该符号。',
        '**避免重复建图：** 若某次刷新刚好是该 checkout 的首次加载（`record.load_task` 刚刚为本次刷新新建并完成），`_refresh_index()` 通过 `if record.load_task is load:` 跳过紧接着的第二次 `generate_snapshot`，省去无谓开销。',
      ],
      callout: {
        type: 'warning',
        title: '生命周期与验收边界（区分源码核验与本机实跑）',
        content:
          '① **正常停止清理**：优雅关闭服务时 `stop()` 会取消所有 `load_task`/`refresh_task`、终止子进程并清空 `_checkouts`；但源码头部明确说明：**服务器被 kill 或崩溃不会停止已启动的 Enola 子进程**，也不存在自动空闲回收（会话超时设为 `8760h`），且同一服务下的所有 Enola 子进程共享同一 `_TOKEN`，不构成多租户隔离边界。② **单测跳过说明**：发布版验收单测 `test_enola_serve.py` 顶部标注了 `pytest.mark.skipif(not _is_enola_installed(), reason="enola binary is not installed")`；本文结论基于 `v1.6.13`（`e05a87be`）源码与单测静态核验，未在本机安装 `enola` 二进制实跑该跳过套件。',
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
