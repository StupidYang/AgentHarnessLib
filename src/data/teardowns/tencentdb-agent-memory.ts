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
  title: 'TencentDB-Agent-Memory：一套记忆底座，怎么同时做到“本机零配置”和“云端企业级”？',
  subtitle: '看腾讯云如何用“宿主机无关内核 + 9 锚点代理注入 + 缺云配置直接报错不偷降级”打通单机与企业场景',
  difficulty: '进阶',
  readMinutes: 9,
  oneLiner:
    '很多记忆方案要么只能单机玩、上云就得重写，要么绑死在某一个 Agent 框架里。腾讯云 TencentDB-Agent-Memory 把内核、代理和知识资产拆成三层：个人本机默认 `SQLite + 本地目录` 开箱即用，企业服务模式切到 `向量库 + 对象存储`（缺配置直接报错绝不偷偷落本地盘），前面再配一个 9 锚点透明代理无侵入接入各种编程 Agent。',
  keyFindings: [
    '**一套内核通吃插件直嵌与独立网关**：核心 `TdaiCore` 只认抽象的宿主与存储接口，OpenClaw、Hermes、Pi 或独立 HTTP 网关都能直接挂；冷启动改用单个在途 Promise 门控，防止并发请求把刚恢复的 Checkpoint 状态写花。',
    '**单机/云端双轴切换，线上缺配置绝不偷偷降级**：把“数据库”和“文件存储”拆成两根轴——本地默认 `sqlite + local`，云端服务默认 `tcvdb + cos`；线上模式一旦漏配云端凭证直接 Fail-Fast 报错，避免容器重启把生产记忆全丢在临时盘里。',
    '**9 个精准注入锚点 + 预热缓存**：代理层不粗暴乱改 System Prompt，而是按 9 个有序位置（系统前缀/工具前后/首轮用户消息前后等）精准注入记忆和技能，支持纯预热和混合去重缓存，并按 `(空间, 用户, 来源, 会话)` 四元组隔离防串号。',
  ],
  storyGuide: {
    scenario:
      '**TencentDB-Agent-Memory** 是腾讯云开源的 Agent 记忆与技能底座。很多团队在个人电脑上验证原型时只想零配置跑起来，等真正上线给全公司用时，又需要平滑切到云端向量库和对象存储，并且还要适配多种不同的编程 Agent。',
    problem:
      '市面上很多记忆项目要么只能单机玩、一上云就得推倒重写，要么写死绑定某个框架；更坑的是，有些系统线上漏配了云端数据库凭证居然“好心”偷偷降级存进容器临时盘，容器一重启全公司记忆直接清空。',
    options: [
      {
        name: '方案 A：纯本地 SQLite 单机方案',
        how: '所有记忆和技能只存本地文件和 SQLite。',
        pros: '个人零配置开箱即用。',
        cons: '没法支撑团队共享、多副本部署和企业级持久化。',
      },
      {
        name: '方案 B：强制依赖云端全套基础设施',
        how: '哪怕本地跑个 Demo 也必须先买向量库、配对象存储和权限。',
        pros: '生产架构统一。',
        cons: '本地开发门槛极高，开发者根本懒得试用。',
      },
      {
        name: '方案 C：宿主机无关内核 + 双轴存储切换（线上缺配直报错）+ 9 锚点代理',
        how: '把数据库和文件存储拆成双轴，本机默认 SQLite+本地盘，云端默认向量库+COS（缺配直接报错绝不偷降级），前挂 9 锚点代理无侵入接入。',
        pros: '个人零配置和企业级上云一套代码通吃，绝不暗中丢数据，兼容多种主流 Agent。',
        cons: '需要维护抽象存储适配层与代理锚点注入逻辑。',
        chosen: true,
      },
    ],
    whyThis:
      '好的基础设施应该让**个人上手零阻力、企业上云零重写、线上漏配零静默丢数据**。双轴切换 + Fail-Fast 报错 + 透明代理正好把这三个目标同时满足。',
    solutionSteps: [
      '**内核与宿主解耦（`TdaiCore`）**：只认抽象存储与宿主接口，既能直嵌 OpenClaw/Hermes/Pi，也能独立跑 HTTP 网关。',
      '**双轴存储 + 线上 Fail-Fast**：本地默认 `sqlite + local`，云端切 `tcvdb + cos`；服务模式漏配凭证直接报错，绝不偷偷写进容器临时盘。',
      '**9 锚点精准注入**：代理层不粗暴改 System Prompt，而是按 9 个有序锚点精准放入记忆与技能，兼顾缓存与召回。',
      '**四元组隔离 + 单例冷启门控**：按 `(空间, 用户, 来源, 会话)` 隔离防串号，冷启动用单 Promise 门控防并发写花 Checkpoint。',
    ],
  },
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
      heading: '1. 一套内核怎么同时塞进不同 Agent，还能扛住冷启动并发？',
      body: [
        '把记忆写死在某一个框架里，换工具就得推倒重来。腾讯云的 `TdaiCore` 只面向抽象的宿主和存储接口编程，不管你是把插件直接嵌进 OpenClaw/Hermes/Pi，还是架一个独立代理服务，底下跑的都是同一套 L1/L2/L3 记忆和 Skill 版本化内核。',
        '里面有个特别真实的并发踩坑修复：早期用布尔值判断调度器启动没有，结果冷启动时几个请求同时进来，抢在 Checkpoint 读完前就把内存改了，随后启动完成又把新状态盖掉；改成保存**单个在途 Promise（`schedulerStartPromise`）**后，所有并发请求一起等它完成，彻底消灭踩踏。Skill 创建失败会前置回滚防孤儿，而访问/归档通知走异步不拖慢主对话。',
      ],
    },
    {
      heading: '2. 本机开箱即用 vs 线上绝不静默降级：双轴存储设计',
      body: [
        '开发者自己玩希望零依赖，企业上线要高可用和团队共享。`LocalBackendResolver` 把存储拆成“数据库（SQLite / TCVDB / MongoDB）”和“文件系统（本地 / COS / 复合 rowfs）”两根轴：单机模式默认 `sqlite + local` 零配置跑起来；云端服务模式默认 `tcvdb + cos`，而且**一旦漏配云端凭证直接报错拒启**，绝不偷偷降级写进容器本地盘导致数据悄无声息丢失。',
      ],
    },
    {
      heading: '3. 9 锚点透明代理注入：怎么精准塞进不同客户端还不拖慢首字？',
      body: [
        'Claude Code、Codex、WorkBuddy 各家请求格式和提示词位置都不一样。`MemoryProxy` 先按 URL 前缀零开销认出客户端身份，再严格按 9 个有序位置（系统开头、工具定义前后、系统末尾、首轮用户消息前后等）把记忆、Skill 和知识库注入进去。',
        '为了不每次都等实时检索，它还配了三档缓存策略：不缓存（`none`）、只用会话初始化预热块（`session_init`）和预热 + 实时去重合并（`hybrid`），并把未登录流量明确放进 `"anonymous"` 分区，防止撞穿已登录用户的预热缓存。',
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
