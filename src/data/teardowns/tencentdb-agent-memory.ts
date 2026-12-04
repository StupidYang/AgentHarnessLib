import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'tencentdb-agent-memory',
  repo: 'TencentCloud/TencentDB-Agent-Memory',
  repoUrl: 'https://github.com/TencentCloud/TencentDB-Agent-Memory',
  language: 'TypeScript',
  subsystem: 'memory',
  commitSha: 'b388ad7da4080b0edf1ea26276b0b3727b0ead49',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'TencentCloud/TencentDB-Agent-Memory 深拆：宿主机无关 TdaiCore、9 锚点代理注入与双轴存储解析',
  subtitle: '直读 MemoryCore/src/core、MemoryProxy/src/injection 与 MemoryKnowledge：看腾讯云如何打通单机 Local-First 与云端企业级四资产记忆底座',
  difficulty: '进阶',
  readMinutes: 11,
  oneLiner:
    '腾讯云 TencentDB-Agent-Memory 采用 `MemoryCore` + `MemoryProxy` + `MemoryKnowledge` 三层解耦架构：内核 `TdaiCore` 面向抽象 `HostAdapter` 做到一套代码同时嵌入 OpenClaw / Hermes / Pi / 独立网关，`LocalBackendResolver` 用“数据库 + 文件存储”双轴模型在单机 SQLite 与云端 TCVDB/COS 间显式切换（绝不静默降级），`MemoryProxy` 则通过 9 个精确注入锚点与三态 Hook 缓存实现零侵入记忆增强。',
  keyFindings: [
    '**宿主机无关门面 `TdaiCore` + Promise Gate 防并发踩踏**：`MemoryCore/src/core/tdai-core.ts` 屏蔽 OpenClaw 进程内插件与 HTTP Gateway 差异，统一编排 L1/L2/L3 记忆管线与 Skill 版本化生命周期钩子（`onSkillCreated` 首创前置 await 失败即回滚，`onSkillAccessed`/`onSkillArchived` 异步不阻塞），并用 `schedulerStartPromise` 单个在途 Promise 门控彻底消除冷启动并发 `handleTurnCommitted` 踩踏恢复态的竞态。',
    '**双轴存储解析 + Fail-Fast 纪律（`LocalBackendResolver`）**：将存储拆成 `db`（`sqlite` / `tcvdb` / `mongodb`）与 `fs`（`local` / `cos` / 复合 `rowfs`）两轴；`standalone` 默认 `sqlite+local`，`service` 默认 `tcvdb+cos`，一旦云端凭证缺失直接抛出 `BackendResolutionError` 拒绝静默回退到 SQLite。',
    '**9 锚点无侵入 `InjectionPipeline` + 三态 `HookCacheRepo`**：`MemoryProxy/src/injection/pipeline.ts` 按固定 9 锚点顺序（`system.prefix` → `system.before_tools` → `system.after_tools` → `system.suffix` → `tools.prepend/append` → `user.first_turn/before/after`）执行注入，支持按 URL 路径前缀零开销匹配 `AgentProfile`（覆盖 Claude Code / CodeBuddy / Codex / WorkBuddy），并通过 `none / session_init / hybrid` 三种缓存策略与 `(spaceId, userId, agentSource, sessionId)` 四元组隔离键保缓存降延迟。',
  ],
  sourceFiles: [
    {
      path: 'MemoryCore/src/core/tdai-core.ts',
      symbol: 'TdaiCore / SkillAssetHooks / schedulerStartPromise',
      role: '宿主机无关的记忆与 Skill 核心门面：统一接入 OpenClaw / Hermes / Pi / Gateway，管理 L1-L3 管线、Skill 资产联动钩子与并发初始化门控',
    },
    {
      path: 'MemoryCore/src/core/backend-selection/local-resolver.ts',
      symbol: 'LocalBackendResolver / resolveDb / resolveFs',
      role: '双轴存储后端解析器（`db` × `fs`）：区分 standalone 与 service 默认矩阵，云端配置缺失时强制 Fail-Fast 不静默降级',
    },
    {
      path: 'MemoryProxy/src/injection/pipeline.ts',
      symbol: 'InjectionPipeline.process / executeHooks / InjectionPoint (9 anchors)',
      role: '协议无关代理注入管线（`parse → AgentProfile 识别 → 9 锚点 Hook 执行 → serialize`），支持 `session_init` / `hybrid` 预热缓存与多租户四元组隔离',
    },
    {
      path: 'MemoryProxy/src/pipeline/stages/asset-capabilities.ts',
      symbol: 'stageAssetCapabilities',
      role: '4 路 Runner（OpenAI Chat / Anthropic / Codex / WorkBuddy）共用的会话资产能力拉取阶段，统一 ACL 透传与可观测日志',
    },
  ],
  diagramTitle: 'TencentCloud/TencentDB-Agent-Memory · 9 锚点代理注入与双轴存储架构（commit b388ad7）',
  diagramCaption:
    '上游 Agent 流量经 MemoryProxy 解析为统一 AgentContext，按 URL 前缀匹配 AgentProfile 并在 9 个有序锚点执行带预热缓存的记忆/技能注入，底层由 TdaiCore 经双轴存储解析落地单机或云端。',
  diagramSvg: `<svg viewBox="0 0 820 326" width="820" height="326" role="img" aria-label="TencentDB-Agent-Memory 代理注入与双轴存储架构">
  <defs>
    <marker id="tc-mem-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="tc-mem-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="298" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">TencentDB-Agent-Memory · 9-Anchor Proxy Injection + Host-Neutral TdaiCore</text>

  <!-- Step 1: MemoryProxy -->
  <rect x="34" y="58" width="228" height="122" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="148" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">1. MemoryProxy 协议解析</text>
  <text x="148" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">Anthropic / OpenAI / Codex / WB</text>
  <text x="148" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">URL 前缀零开销查 AgentProfile</text>
  <text x="148" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">stageAssetCapabilities 拉取权限</text>
  <text x="148" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">失败优雅降级透传不阻断对话</text>

  <line x1="262" y1="118" x2="296" y2="118" stroke="var(--accent)" stroke-width="2" marker-end="url(#tc-mem-accent)" />

  <!-- Step 2: 9-Anchor InjectionPipeline -->
  <rect x="302" y="58" width="234" height="122" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="419" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">2. 9 锚点注入 + 预热缓存</text>
  <text x="419" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">system.{prefix,before/after_tools,suffix}</text>
  <text x="419" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">tools.{prepend,append} + user.*</text>
  <text x="419" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">策略：none / session_init / hybrid</text>
  <text x="419" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">按 (space, user, agent, session) 隔离</text>

  <line x1="536" y1="118" x2="570" y2="118" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#tc-mem-ok)" />

  <!-- Step 3: TdaiCore + Dual-Axis Store -->
  <rect x="576" y="58" width="210" height="122" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="681" y="80" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="700">3. TdaiCore 与双轴存储</text>
  <text x="681" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">L1/L2/L3 记忆 + Skill 版本化</text>
  <text x="681" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">DB 轴：sqlite / tcvdb / mongodb</text>
  <text x="681" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">FS 轴：local / cos / rowfs</text>
  <text x="681" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">云端缺配置直接 Fail-Fast 报错</text>

  <!-- Bottom: Concurrency & Skill Asset Invariants -->
  <rect x="34" y="200" width="752" height="92" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="224" fill="var(--warn-text)" font-size="12.5" font-weight="700">关键工程细节：单次 Promise 门控 + Skill 资产同步契约（tdai-core.ts）</text>
  <text x="52" y="246" fill="var(--text-secondary)" font-size="11.5">• schedulerStartPromise 取代布尔标记：防止冷启动时并发 HTTP 请求跳过 checkpoint 恢复，导致新写入计数被后续 start() 覆盖</text>
  <text x="52" y="266" fill="var(--text-secondary)" font-size="11.5">• SkillAssetHooks 分级一致性：onSkillCreated 前置强 await 失败即回滚创建；onSkillAccessed / onSkillArchived 异步不阻塞主路径</text>
</svg>`,
  sections: [
    {
      heading: '1. `TdaiCore`：一套内核通吃插件直嵌与独立网关的抽象设计',
      body: [
        '开源记忆项目常犯的架构错是把业务逻辑写死在某一个框架（如只给 LangChain 或只给 Claude Code 写插件）里。`MemoryCore/src/core/tdai-core.ts` 用极克制的接口隔离把 OpenClaw、Hermes、Pi 插件和独立 HTTP Gateway 统一到同一套内核：',
      ],
      bullets: [
        '**面向 `HostAdapter` 与 `LLMRunnerFactory` 编程**：`TdaiCore` 内部只依赖抽象宿主适配器与存储适配器（`StorageAdapter`），统一提供 `handleBeforeRecall`、`handleTurnCommitted`、`executeMemorySearch`、`executeConversationSearch` 以及 L1/L2/L3 分层记忆管线。',
        '**用 `schedulerStartPromise` 堵死冷启动竞态**：源码注释专门记录了一个高并发踩坑——早期用布尔标记判断调度器是否已启动，导致多个并发 `handleTurnCommitted` 在首个请求还在异步读 Checkpoint 文件时就提前改写了内存状态，随后 `scheduler.start(restoredStates)` 又把新状态覆盖掉。改成保存单个在途 `Promise` 作为门控后，所有并发请求共同 `await` 同一次启动序列，启动完成后变成近零成本的已决 Promise。',
        '**Skill 资产联动分级契约（`SkillAssetHooks`）**：把 Skill 创建、访问、归档事件桥接到上层 `meta_assets` 注册表：`onSkillCreated` 在 v1 首创时前置 `await`（抛错则整笔创建失败，防孤儿资产）；`onSkillAccessed` 与 `onSkillArchived` 则是 fire-and-forget 内部吞错，确保不拖慢正常调用。',
      ],
    },
    {
      heading: '2. `LocalBackendResolver`：单机与云端的双轴存储解析',
      body: [
        '为了同时满足开发者本地“零依赖即开即用”和企业级“高可用云端托管”，`MemoryCore/src/core/backend-selection/local-resolver.ts` 把存储模型正交拆成两根轴：',
      ],
      bullets: [
        '**DB 轴 × FS 轴**：`db` 支持 `sqlite` / `tcvdb`（腾讯云向量数据库）/ `mongodb`；`fs` 支持单后端 `local` / `cos` 以及复合形态 `rowfs`（profile 存数据库行 + 其余文件存 `local`/`mongofs`/`cos`）。',
        '**默认矩阵与 Fail-Fast 铁律**：`standalone` 模式默认 `sqlite + local`，`service` 模式默认 `tcvdb + cos`。一旦 `service` 模式下配置源返回空 COS/VDB 凭证，直接抛出 `BackendResolutionError` 快速失败，**绝不静默降级到 SQLite**——避免线上服务在无感知下把生产记忆写进容器临时盘。',
      ],
    },
    {
      heading: '3. `MemoryProxy` 9 锚点无侵入注入与三态预热缓存',
      body: [
        '`MemoryProxy/src/injection/pipeline.ts` 把不同协议（Anthropic、OpenAI Chat、Codex、WorkBuddy）的请求体统一解析为 `AgentContext`，再按精细锚点完成记忆、技能与知识注入：',
      ],
      bullets: [
        '**9 个有序注入锚点**：严格按 `system.prefix → system.before_tools → system.after_tools → system.suffix → tools.prepend → tools.append → user.first_turn → user.before → user.after` 执行，并优先用 URL 路径前缀（`agentSource`）零成本查表命中 `AgentProfile` 实现精准锚点落位，仅在无前缀遗留路径才退回扫描 System Prompt 文本。',
        '**三态 Hook 缓存（`none / session_init / hybrid`）**：`session_init` 直接读取预热在 `HookCacheRepo` 的静态记忆块跳过实时检索，`hybrid` 将预热块与实时检索结果按 `metadata.cacheKey ?? content` 去重合并；缓存键强绑定 `(spaceId, userId || "anonymous", agentSource, sessionId)`，防止未鉴权请求撞穿已鉴权用户的预热缓存。',
      ],
    },
  ],
  invariants: [
    '`LocalBackendResolver` 在 `service` 模式下绝不允许云端凭证缺失时静默降级为本地 `sqlite`，必须抛出 `BackendResolutionError` 快速失败。',
    '`TdaiCore` 的调度器与 Skill 模块延迟初始化必须使用在途 `Promise` 门控而非同步布尔值，防止并发请求覆盖 Checkpoint 恢复态或重复构造单实例。',
    '`InjectionPipeline` 缺失 `userId` 时必须显式落入 `"anonymous"` 分区键，严禁与已鉴权用户的 `HookCacheRepo` 共享键空间。',
    '`stageAssetCapabilities` 拉取上游能力标记失败时仅打告警并返回 `undefined`，不中断主推理转发链路。',
  ],
  crossRepoCompare: [
    {
      repo: 'volcengine/OpenViking',
      approach: '文件系统 URI 分层装配（`uri/abstract/overview/full`）+ 内置 Fail-Closed 密钥封存 + Redis Lua 锚点 Gateway',
      tradeoff: 'OpenViking 胜在代码/文档/记忆统一虚拟文件系统与内置隐私封存；腾讯云 TencentDB-Agent-Memory 胜在“单机 SQLite ↔ 云端 TCVDB/COS/Mongo”企业存储平滑演进、9 锚点精细注入与多宿主（OpenClaw/Hermes/Pi/WorkBuddy）即插即用。',
    },
    {
      repo: 'mem0ai/mem0',
      approach: '面向单条事实抽取与 ADD/UPDATE/DELETE/NOOP 冲突消解的轻量 Python/TS SDK',
      tradeoff: 'Mem0 接入最轻、概念最少；腾讯云则把对话记忆、Skill 版本库、LLM-Wiki 与代码知识库（`MemoryKnowledge`）统一放进代理+内核一体化底座。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'b388ad7',
      url: 'https://github.com/TencentCloud/TencentDB-Agent-Memory/commit/b388ad7da4080b0edf1ea26276b0b3727b0ead49',
      change: '首次建立腾讯云 TencentDB-Agent-Memory 源码拆解：覆盖宿主机无关 TdaiCore、双轴存储 Fail-Fast 解析与 9 锚点预热注入管线。',
    },
  ],
  engineeringChecklist: [
    '记忆内核尽量面向抽象 `HostAdapter` 与 `StorageAdapter` 编写，让同一套核心逻辑既能作为 IDE/Agent 插件进程内运行，也能包成独立 HTTP Gateway。',
    '所有异步单次初始化（如读取 Checkpoint 后启动调度器）都用“缓存的在途 Promise”做门控，永远不要用同步 `boolean` 标志位。',
    '区分本地开发默认值（SQLite + 本地目录）与生产服务默认值（向量库 + 对象存储），且生产环境凭证缺失时必须 Fail-Fast 绝不静默降级到本地盘。',
    '在代理层为记忆注入设计 `session_init`（纯预热）与 `hybrid`（预热 + 实时去重）模式，并用 `(租户/空间, 用户, Agent, 会话)` 四元组隔离缓存键。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['anthropic-agent-memory', 'google-adk-context-architecture'],
};

export default teardown;
