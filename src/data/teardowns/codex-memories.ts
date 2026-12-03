import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-memories',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'memory',
  commitSha: 'ec746e0366ab26dae37f3a24d46fc081238e4c05',
  analyzedDate: '2026.12',
  sortOrder: 20261202,
  title: 'openai/codex 记忆系统深拆：两阶段后台巩固、Git 基线 Diff 驱动与无网锁权子代理',
  subtitle: '直读 codex-rs/memories 源码：看 Codex 如何用 State DB 租约 + ~/.codex/memories/.git 实现可审计的跨会话长期记忆',
  difficulty: '专家',
  readMinutes: 11,
  oneLiner:
    'Codex 将长期记忆拆为独立读写 Crate（`codex-memories-read` / `codex-memories-write`），在根会话启动时异步执行“Phase 1 并行 Rollout 抽取脱敏 → Phase 2 双重加锁 + Git Diff 驱动巩固子代理”，把 `~/.codex/memories/` 当作一个受版本基线控制的只读/受限工作区来维护。',
  keyFindings: [
    '读写解耦与触发门禁：只有非临时（non-ephemeral）、非子代理的 Root Session 启动时才异步触发写管线；`codex-memories-read` 仅负责指令注入、引用解析与读取遥测，完全不依赖写管线。',
    'Phase 1 用 DB 租约防重并强制脱敏：按 `min_rollout_idle_hours` 跳过仍在活跃中的会话，并行抽取 `raw_memory / rollout_summary / rollout_slug`，写入 State DB 前统一经过 `codex_secrets::redact_secrets` 脱敏。',
    'Phase 2 最精妙的设计是 **Git 基线 Diff 脏检查**：把 `~/.codex/memories/` 初始化成独立 `.git` 基线目录，同步完 `raw_memories.md`（按线程 ID 升序防排名抖动）后跑 `memory_workspace_diff`；无变更直接零成本退出，有变更才生成 `phase2_workspace_diff.md` 并派生一个**无网络、免审批、仅限本地写、禁用 collab 递归**的巩固子代理去更新 `MEMORY.md` 与 `skills/`。',
  ],
  sourceFiles: [
    {
      path: 'codex-rs/memories/README.md',
      symbol: 'Phase 1 / Phase 2 Pipeline Spec',
      role: '官方架构说明：定义两阶段职责划分、触发条件、选择排序与水位线（Watermark）语义',
    },
    {
      path: 'codex-rs/memories/write/src/phase1.rs',
      symbol: 'run / prune / claim_startup_jobs',
      role: 'Phase 1 并行抽取主流程：按活跃度与空闲时长认领 Rollout 租约、过滤响应项、脱敏落库与过期死记忆清理',
    },
    {
      path: 'codex-rs/memories/write/src/phase2.rs',
      symbol: 'run / sync_phase2_workspace_inputs',
      role: 'Phase 2 全局串行巩固：文件锁 + DB 全局锁、Git Diff 脏检查、派生锁权巩固子代理与基线重置',
    },
    {
      path: 'codex-rs/memories/write/src/workspace.rs',
      symbol: 'prepare_memory_workspace / memory_workspace_diff / reset_memory_workspace_baseline',
      role: '维护 `~/.codex/memories/.git` 基线仓库、生成 diff 文件、清理符号链接并在成功后重置基线',
    },
    {
      path: 'codex-rs/memories/write/src/workspace_lock.rs',
      symbol: 'MemoryWorkspaceLock::try_acquire',
      role: '非阻塞文件级工作区互斥锁（冲突返回 `WouldBlock` 计为 `skipped_workspace_busy`）',
    },
    {
      path: 'codex-rs/memories/read/src/lib.rs',
      symbol: 'citations / usage / memory_root',
      role: '独立的 Read 路径 Crate：负责记忆引用解析、使用次数统计（驱动 Phase 2 热度排序）与指令注入',
    },
    {
      path: 'codex-rs/ext/memories/src/tools/mod.rs',
      symbol: 'read / list / search / ad_hoc_note',
      role: '暴露给模型的记忆扩展工具集，支持主动检索记忆目录与写入临时笔记',
    },
  ],
  diagramTitle: 'openai/codex · 两阶段后台记忆巩固管线（commit ec746e0）',
  diagramCaption:
    'Phase 1 负责多 Rollout 并行抽取与脱敏入库；Phase 2 用文件锁 + DB 锁串行同步工作区，通过 Git Diff 判断是否真有变化，避免无效调用巩固子代理。',
  diagramSvg: `<svg viewBox="0 0 820 315" width="820" height="315" role="img" aria-label="Codex 两阶段记忆巩固架构">
  <defs>
    <marker id="mem-arrow-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--anthropic)" />
    </marker>
    <marker id="mem-arrow-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--openai)" />
    </marker>
    <marker id="mem-arrow-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
  </defs>

  <rect x="18" y="14" width="784" height="288" rx="14" fill="var(--bg-elevated)" stroke="var(--anthropic)" stroke-width="1.8" />
  <text x="36" y="40" fill="var(--anthropic)" font-size="13.5" font-weight="800">openai/codex · Two-Phase Memory Pipeline (codex-memories-write / read)</text>

  <!-- Phase 1 -->
  <rect x="36" y="58" width="230" height="142" rx="10" fill="var(--openai-soft)" stroke="var(--openai-border)" />
  <text x="52" y="82" fill="var(--openai)" font-size="12.5" font-weight="800">Phase 1：并行 Rollout 抽取</text>
  <text x="52" y="103" fill="var(--text-secondary)" font-size="11">1. DB 租约认领空闲历史会话</text>
  <text x="52" y="121" fill="var(--text-secondary)" font-size="11">2. 过滤响应项 + 并发模型抽取</text>
  <text x="52" y="139" fill="var(--text-secondary)" font-size="11">3. 产出 raw_memory / summary</text>
  <text x="52" y="157" fill="var(--text-secondary)" font-size="11">4. redact_secrets() 强制脱敏</text>
  <text x="52" y="182" fill="var(--text-muted)" font-size="10.5">失败走重试退避 · 写回 State DB</text>

  <line x1="266" y1="129" x2="300" y2="129" stroke="var(--openai)" stroke-width="2" marker-end="url(#mem-arrow-o)" />

  <!-- Phase 2 Sync + Git Diff -->
  <rect x="306" y="58" width="234" height="142" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="322" y="82" fill="var(--accent)" font-size="12.5" font-weight="800">Phase 2A：加锁同步与 Git Diff</text>
  <text x="322" y="103" fill="var(--text-secondary)" font-size="11">1. 文件锁 + DB 全局锁双重互斥</text>
  <text x="322" y="121" fill="var(--text-secondary)" font-size="11">2. 按 usage_count 选 Top-N 记忆</text>
  <text x="322" y="139" fill="var(--text-secondary)" font-size="11">3. 同步 raw_memories.md (升序)</text>
  <text x="322" y="157" fill="var(--text-secondary)" font-size="11">4. 对比 ~/.codex/memories/.git</text>
  <text x="322" y="182" fill="var(--accent)" font-size="10.5" font-weight="700">无变更 → 零模型成本直接退出</text>

  <line x1="540" y1="129" x2="574" y2="129" stroke="var(--accent)" stroke-width="2" marker-end="url(#mem-arrow-g)" />

  <!-- Phase 2 Agent -->
  <rect x="580" y="58" width="204" height="142" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.5" />
  <text x="596" y="82" fill="var(--ok-text)" font-size="12.5" font-weight="800">Phase 2B：锁权巩固子代理</text>
  <text x="596" y="103" fill="var(--text-secondary)" font-size="11">• 读 phase2_workspace_diff.md</text>
  <text x="596" y="121" fill="var(--text-secondary)" font-size="11">• 无网络 · 仅限本地目录写入</text>
  <text x="596" y="139" fill="var(--text-secondary)" font-size="11">• 禁用 collab 防递归派活</text>
  <text x="596" y="157" fill="var(--text-secondary)" font-size="11">• 更新 MEMORY.md / skills/</text>
  <text x="596" y="182" fill="var(--ok-text)" font-size="10.5" font-weight="700">删 diff 并重置 Git 基线</text>

  <!-- Read Path Feedback -->
  <rect x="36" y="220" width="748" height="64" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="54" y="244" fill="var(--text)" font-size="12.5" font-weight="700">Read 路径闭环（codex-memories-read）：指令注入 → 引用解析 → 写回 usage_count / last_usage</text>
  <text x="54" y="266" fill="var(--text-secondary)" font-size="11.5">被高频引用的记忆在下次 Phase 2 中排名靠前；超过 max_unused_days 从未被使用的旧记忆由 phase1::prune() 自动淘汰</text>
</svg>`,
  sections: [
    {
      heading: '1. 为什么拆成 Phase 1（并行）与 Phase 2（串行）两阶段？',
      body: [
        '如果在一个后台任务里既读几十个历史会话又直接改写 `MEMORY.md`，不仅上下文会爆，多窗口并发启动时还会把共享记忆文件写花。Codex 在 `codex-rs/memories/` 中把问题一分为二：',
        '**Phase 1（per-thread 并行抽取）** 负责横向扩展：在 Root Session 启动时，按 `max_rollouts_per_startup`、年龄上限 `max_rollout_age_days` 和最小空闲时长 `min_rollout_idle_hours` 从 State DB 认领一批已沉寂的交互式会话，并发调用抽取模型产出结构化的 `raw_memory`、`rollout_summary` 与 `rollout_slug`，经 `redact_secrets` 强制抹掉密钥后存入 DB，并支持 `succeeded / succeeded_no_output / failed` 三态与失败退避重试。',
        '**Phase 2（global 串行巩固）** 负责全局一致性：通过非阻塞文件锁 `MemoryWorkspaceLock::try_acquire` 与 DB 全局锁保证全机同一时刻只有一个巩固进程能操作 `~/.codex/memories/`，将分散的 Stage-1 记录沉淀为高信噪比的 `MEMORY.md`、`memory_summary.md` 与 `skills/`。',
      ],
    },
    {
      heading: '2. 用 Git Baseline Diff 决定“要不要调巩固模型”，而非盲信 DB 水位',
      body: [
        '这是 `phase2.rs` 中极具启发性的工程细节：很多系统用数据库时间戳水位（Watermark）判断是否需要重跑整理，但一旦出现筛选淘汰、扩展资源过期或手动编辑文件，水位就和磁盘实际状态脱节。',
        'Codex 的做法是直接把 `~/.codex/memories/` 初始化成一个本地 `.git` 基线目录，按以下顺序推进：',
      ],
      bullets: [
        '**按使用热度筛选 Top-N：** 从 DB 加载未超过 `max_unused_days` 的记忆（从未被用过的新记忆回退按 `generated_at` 计，避免刚生成就被淘汰），按 `usage_count` 降序、最近使用时间次之选出 Top-N。',
        '**按线程 ID 升序渲染防假 Diff：** 写入 `raw_memories.md` 时刻意按 `thread_id` 升序而非热度排序，防止仅仅因为两条记忆的使用次数互换就触发整文件 diff 浪费一次巩固调用。',
        '**Git Diff 既做脏检查又做 Prompt 上下文：** 运行 `memory_workspace_diff` 对比上次基线；若无任何增删改且产物校验合法，直接标记成功退出；若有变更，把 diff 落盘为 `phase2_workspace_diff.md` 直接喂给巩固子代理，让模型只盯着“新增、修改、被淘汰”的增量变化更新 `MEMORY.md`。',
        '**完成后清理隐私痕迹并重置基线：** 巩固子代理跑完后，先删除 `phase2_workspace_diff.md` 再调用 `reset_memory_workspace_baseline`，确保已淘汰或删除的旧记忆不会残留在 diff 文件或不可达 Git 对象里。',
      ],
      callout: {
        type: 'practice',
        title: '巩固子代理的安全收口配置',
        content:
          'Phase 2 派生的内部巩固子代理不是普通编码 Agent：`phase2.rs` 专门为其构造了锁死权限的 `agent_config`——**无网络访问（`NetworkSandboxPolicy` 关闭）、免人工审批、仅限写入记忆目录、禁用 collab 多代理协作**（防止巩固代理自己再派生子代理引发递归失控），运行期间由宿主定期给全局 DB 租约发心跳续期。',
      },
    },
    {
      heading: '3. Read 路径与生命周期淘汰：让记忆库“有进有出”',
      body: [
        '没有淘汰机制的记忆系统跑两个月就会变成垃圾场。Codex 通过 `codex-memories-read` 解析模型对记忆文件的真实引用（`citations.rs`）并上报使用遥测（`usage.rs`），把热度反馈回写到 DB 的 `usage_count` 与 `last_usage`。下次启动时，`phase1::prune()` 会按 `max_unused_days` 批量清理长期无人问津的 Stage-1 死记录，并在 Phase 2 的 Git Diff 中以“删除变更”的形式通知巩固代理把对应过时规则从 `MEMORY.md` 中摘除。',
      ],
    },
  ],
  invariants: [
    '仅非临时、非子代理的 Root Session 启动时触发写管线，防止子代理递归触发后台记忆抽取风暴。',
    'Phase 1 仅认领空闲超过 `min_rollout_idle_hours` 的会话，避免对仍在进行的活跃对话做半成品摘要；且落库前必经 `codex_secrets::redact_secrets` 脱敏。',
    'Phase 2 必须同时持有文件级 `MemoryWorkspaceLock` 与 DB 全局锁，且同步时先执行 `remove_memory_symlinks` 防止符号链接逃逸读写记忆目录之外的文件。',
    'Git 基线重置前必须先删除 `phase2_workspace_diff.md`，避免已删除的敏感或过期记忆残留在提示词产物或 Git 历史对象中。',
  ],
  crossRepoCompare: [
    {
      repo: 'openai/codex',
      approach: '宿主内异步两阶段巩固（DB 租约并行抽取 → Git Diff 驱动无网锁权子代理维护 `MEMORY.md`）+ 引用计数淘汰',
      tradeoff: '无需外部向量数据库、人类可直接审计 Markdown、Git Diff 省 Token；缺点是仅在本地 Root Session 启动时异步收敛，非实时生效。',
    },
    {
      repo: 'volcengine/OpenViking',
      approach: '独立 `viking://` 虚拟文件系统 Context DB（L0/L1/L2 分层加载）+ Gateway 代理层按轮注入',
      tradeoff: '跨多宿主共享与按需下钻能力强；需要维护独立服务与网关代理层。',
    },
    {
      repo: 'TencentCloud/TencentDB-Agent-Memory',
      approach: 'Local-First SQLite 四类资产（Chat / Skill / LLM-Wiki / Code-Graph）+ API Proxy 拦截注入',
      tradeoff: '结构化资产维度更全且团队易共享；依赖代理拦截模型请求。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.03',
      ref: 'ec746e0',
      url: 'https://github.com/openai/codex/commit/ec746e0366ab26dae37f3a24d46fc081238e4c05',
      change: '基准拆解：记录 `codex-memories-read` / `write` 双 Crate 分离、Git Baseline Diff 驱动巩固与 `usage_count` 淘汰闭环。',
    },
  ],
  engineeringChecklist: [
    '将“记忆抽取（可并行）”与“记忆巩固（必须全局串行加锁）”拆成两阶段，抽取落库前强制走一遍密钥脱敏。',
    '给每条记忆记录真实被引用次数（`usage_count`）与最后使用时间，定期清理长期未命中的死记忆，防止记忆库无限膨胀。',
    '用确定性文件排序 + Git Diff 驱动增量巩固，而不是每次全量重写长期记忆文件，既降成本又减少模型幻觉改丢旧规则。',
    '负责整理记忆的后台子代理必须运行在断网、仅限记忆目录写、禁用嵌套派生的最小权限沙箱中。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'project-context-skills'],
  relatedArticleIds: ['anthropic-agent-memory'],
};

export default teardown;
