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
  title: 'openai/codex 长期记忆：怎么让 AI 越用越懂你，还不用装向量数据库？',
  subtitle: '看 Codex 如何用“后台两阶段整理 + Git Diff 查变化 + 断网整理员”把 ~/.codex/memories/ 管得明明白白',
  difficulty: '专家',
  readMinutes: 9,
  oneLiner:
    '很多记忆系统越用越慢、越存越脏，还要外挂向量库。Codex 的做法非常接地气：后台先并行从闲置旧对话里抽要点并脱敏，再用 **Git Diff** 看看记忆文件夹到底有没有真变化——没变化一分钱不花直接退出，有变化才派一个**断网、只能改记忆目录**的小代理增量更新 `MEMORY.md`。',
  keyFindings: [
    '**只整理“聊完歇着”的旧对话，且先抹掉密钥**：只有主会话启动时才在后台异步跑记忆管线（子代理绝不触发），专挑闲置一段时间的历史会话并行提炼要点，落库前强制跑一遍密钥脱敏，防止把 API Key 写进长期记忆。',
    '**拿 Git Diff 当“要不要花钱整理”的开关**：把 `~/.codex/memories/` 变成一个本地 Git 目录。有真变化才把 `diff` 喂给巩固小代理做增量修改；没变化直接零成本退出，省 Token 还防 AI 乱改旧规则。',
    '**记忆库有进有出，不用的自动淘汰**：读记忆时会统计每条记忆被真正引用了多少次（`usage_count`），长期没人问津的旧记忆会自动清理，并在下一次 Git Diff 里通知巩固代理从 `MEMORY.md` 里摘掉。',
  ],
  storyGuide: {
    scenario:
      '你天天用 **Codex** 写代码，希望它能越用越懂你——记住你常用的构建命令、代码风格、踩过的环境坑，下次开新对话不用每次从头交代一遍。',
    problem:
      '给本地 CLI 工具加长期记忆非常容易踩坑：每轮聊天都调大模型提炼太费钱还卡顿；往里面塞一堆历史记录会越存越脏；万一把日志里的 API Key 也记进去，更是严重泄密事故。',
    options: [
      {
        name: '方案 A：全量塞进向量数据库做 RAG',
        how: '把所有历史聊天切片向量化，每次提问前检索 Top-K 片段塞进提示词。',
        pros: '召回覆盖面广，不用人工维护结构。',
        cons: '本地工具要外挂向量库太重；检索回来的碎片容易自相矛盾，且难以人工审阅修改。',
      },
      {
        name: '方案 B：每轮对话结束立刻让模型重写 `MEMORY.md`',
        how: '每次聊完都把整份记忆文件喂给模型重新整理一遍。',
        pros: '结构清晰、人类可读。',
        cons: 'Token 消耗爆炸，没有新东西时也反复重写，容易把旧的好规则改丢。',
      },
      {
        name: '方案 C：闲置后台两阶段整理 + Git Diff 门控 + 断网整理员',
        how: '先并行从闲置旧对话抽要点并脱敏；用 Git Diff 看有无真变化，有变化才派断网小代理增量改 `MEMORY.md`。',
        pros: '零外部数据库、没变化零花钱、防密钥泄露、长期不用的记忆自动淘汰。',
        cons: '记忆更新是异步延迟生效的，不会在当前这一句刚说完就立刻生效。',
        chosen: true,
      },
    ],
    whyThis:
      '本地开发工具讲究**零依赖、透明可读、省 Token**。直接拿程序员最熟悉的 Markdown + Git Diff 当增量开关，比上马一套复杂向量库干净得多。',
    solutionSteps: [
      '**只挑闲置旧对话后台抽要点（Phase 1）**：主会话启动时顺手在后台认领歇着的旧对话并行提炼，落库前强制跑密钥脱敏。',
      '**拿 Git Diff 当省钱开关**：把 `~/.codex/memories/` 变成普通本地 Git 目录，没有实际内容变化直接零成本退出。',
      '**派“断网整理员”增量更新（Phase 2）**：有变化时把 `diff` 喂给一个断网、只能读写记忆目录的小代理，精准修补 `MEMORY.md`。',
      '**按使用次数淘汰死记忆**：统计每条记忆被引用的次数，长期没人用的自动清理，保持记忆库常年清爽。',
    ],
  },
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
    {
      id: 'codex-exec-memory-options',
      commitSha: '4cfd1fbb1c9c9caf7496ff810ce1f95a7fdd1f51',
      path: 'codex-rs/exec/src/conversation_options.rs',
      symbol: 'MemoryOptions',
      lines: [31, 56],
      role: '演进（4cfd1fbb）：定义 `--read-memories` / `--no-read-memories` 单次命令行开关，按最后出现标志覆盖 profile 的记忆读取设置（仅控读入，不删记忆）。',
    },
    {
      id: 'test-codex-exec-memory-override',
      commitSha: '4cfd1fbb1c9c9caf7496ff810ce1f95a7fdd1f51',
      path: 'codex-rs/exec/tests/suite/memories.rs',
      symbol: 'memory_preference_overrides_the_profile_for_one_prompt',
      lines: [7, 55],
      role: '演进（4cfd1fbb）：对照 profile 开启/关闭与单次命令参数，核对实际提示是否包含既有记忆摘要。',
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
      heading: '1. 为什么拆成两步走？“并行抽草稿” + “排队写定稿”',
      body: [
        '如果让一个后台任务一口气读完几十个历史对话、再直接改写 `MEMORY.md`，不仅上下文瞬间爆炸，你同时开两个终端窗口时还会互相覆盖把文件写花。',
        'Codex 把它拆成了流水线两阶段：**第一步（Phase 1）并行抽草稿**——专挑已经沉寂一段时间的旧会话，并发提炼出原始记忆要点，强行把里面的密钥/Token 抹掉后再存进数据库；**第二步（Phase 2）加锁写定稿**——全机同时只允许一个进程拿到文件锁 + 数据库锁，把这些草稿汇总整理进人类也能直接打开看的 `MEMORY.md` 和 `skills/`。',
      ],
    },
    {
      heading: '2. 最巧妙的一招：用 Git Diff 判断“到底有没有必要调模型”',
      body: [
        '很多记忆系统靠数据库时间戳决定要不要重新整理，但只要你手动改了文件、或者删了几条旧记忆，时间戳就对不上了。Codex 直接把 `~/.codex/memories/` 初始化成一个本地 `.git` 仓库，干了三件极其漂亮的事：',
      ],
      bullets: [
        '**按 ID 固定排序，防止“假变化”**：把高热度记忆渲染进 `raw_memories.md` 时，刻意按线程 ID 升序排列而不是按热度排——这样就算两条记忆的热度名次互换，文件内容也不会整篇乱跳，不会白花钱触发整理。',
        '**没 Diff 直接退出，有 Diff 只改增量**：跟上次 Git 基线一比，如果完全没变化就直接下班；有变化才把差异存成 `phase2_workspace_diff.md` 喂给巩固小代理，让它只盯着“新增了啥、删了啥”精准更新 `MEMORY.md`。',
        '**整理完擦掉隐私痕迹**：巩固完成后先删掉 diff 文件再重置 Git 基线，确保已经被淘汰或删除的旧记忆不会残留在临时文件里。',
      ],
      callout: {
        type: 'practice',
        title: '后台整理员权限锁死到极致',
        content:
          '负责改写 `MEMORY.md` 的内部巩固子代理不是普通编程 Agent：它运行在**彻底断网、只能写记忆目录、禁止再派生子代理**的最小权限沙箱里，既不会乱改你项目代码，也不会自己无限递归。',
      },
    },
    {
      heading: '3. 记忆库怎么不变成垃圾场？“谁常被用到谁留下”',
      body: [
        '没有淘汰机制的记忆库用两个月就会堆满过时偏好。Codex 专门在读记忆时解析模型到底引用了哪几条，把真实的引用次数（`usage_count`）和最后使用时间写回数据库。长期无人问津的旧记忆会被定期清理，下次整理时 Git Diff 里出现“删除记录”，巩固代理就会顺手把过时条目从 `MEMORY.md` 里删干净。',
      ],
    },
    {
      heading: '4. 2026.12 演进（4cfd1fbb）：单次 `codex exec` 能否覆盖 profile 的记忆读取设置？',
      body: [
        '在自动化脚本或一次性排查任务里，用户有时希望临时关闭或开启既有记忆注入，而不改动全局 profile 配置。提交 `4cfd1fbb` 在 `codex-rs/exec/src/conversation_options.rs` 中引入 `MemoryOptions`（`--read-memories` / `--no-read-memories`），通过 `memory_preference()` 仅对本次新建本地 prompt 或 review 覆盖 profile 的记忆读取开关。',
        '`memories.rs`（`memory_preference_overrides_the_profile_for_one_prompt`）对照 profile 开关与单次命令参数检查发往模型的实际提示是否包含既有摘要。需要明确边界：关闭读入只是本次不注入记忆，绝不等于删除磁盘上的既有记忆文件（静态核验，未运行真实 Codex 请求或 cargo test）。',
      ],
      evidence: ['codex-exec-memory-options', 'test-codex-exec-memory-override'],
    },
  ],
  verification: {
    input: '固定提交 `4cfd1fbb` 的 `conversation_options.rs` 与 `memories.rs`：对照 profile 记忆开关与单次 `--read-memories`/`--no-read-memories` 参数。',
    assertion: '单次命令行参数覆盖本次新建 prompt 的记忆读入偏好，关闭读入仅不注入而不删除既有磁盘记忆。',
    result: '本机未安装 Rust 工具链，未执行 `cargo test` 或真实 Codex 请求；结论基于固定提交源码与单测静态核对，并通过 `npm run check:sources` 在线校验引用。',
    limit: '未运行本地 `cargo test`，未验证远端模型请求实测。',
  },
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
    {
      date: '2026.12.18',
      ref: '4cfd1fbb',
      url: 'https://github.com/openai/codex/commit/4cfd1fbb1c9c9caf7496ff810ce1f95a7fdd1f51',
      change: '【T-02-E1 演进】`MemoryOptions` 支持在单次 `codex exec` 中用 `--read-memories` / `--no-read-memories` 覆盖 profile 的记忆读取设置；关闭读入仅影响本次提示注入，不删除磁盘记忆（静态核验，未运行 cargo test）。',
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
