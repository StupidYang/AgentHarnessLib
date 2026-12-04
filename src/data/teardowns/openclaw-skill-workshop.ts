import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-skill-workshop',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '3e13d0fb41f0aff87d98c6ca0752fea7ef736499',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'openclaw/openclaw 多通道会话隔离与零导入插件控制面深拆',
  subtitle: '直读 src/routing/resolve-route.ts、session-key.ts 与 src/plugins/activation-planner.ts：看 OpenClaw 如何支撑多通道 Agent 路由与百万行级懒加载插件生态',
  difficulty: '专家',
  readMinutes: 10,
  oneLiner:
    'OpenClaw 将“多通道消息路由（按精确度分层索引 + 原序归并）”、“强形态校验的 `agent:<id>:<rest>` 会话键隔离”与“零运行期导入的声明式插件激活规划器（Manifest Activation Planner）”拆成三道纯确定性控制面，让数百个通道、Provider、工具与技能插件在按需懒激活的同时守住严格的信任边界。',
  keyFindings: [
    '**零导入声明式插件激活规划器（`activation-planner.ts`）**：`resolveManifestActivationPluginIds()` 支持 `command / provider / agentHarness / channel / route / capability` 六类触发面，完全基于静态 `PluginManifestRecord` 计算确定性激活清单，**在规划阶段零 `import()` 任何插件代码**；同时叠加 `passesManifestOwnerBasePolicy` 与 `hasExplicitActivationPlannerManifestOwnerTrust` 信任边界（区分内置、`config` 路径与显式授权插件）。',
    '**按精确度分层 + 源序归并的多通道路由（`resolve-route.ts`）**：用 `WeakMap<OpenClawConfig, EvaluatedBindingsCache>`（上限 2,000 键）把跨通道绑定预编译为 7 级索引桶（`byPeer → byPeerWildcard → byGuildWithRoles → byGuild → byTeam → byAccount → byChannel`），并通过 `mergeEvaluatedBindingsInSourceOrder()` 在同通道下保持账号级与 `*` 通配账号规则的配置书写顺序，剔除 `peer.state === "invalid"` 的不可匹配绑定防错误归属。',
    '**防静默回落的会话键形态校验（`session-key.ts`）**：严格区分 `missing / agent / legacy_or_alias / malformed_agent` 四种形态；遇到格式损坏的 `agent:...` 键（`malformed_agent`）时，`resolveAgentIdFromSessionKey()` 直接抛错拒绝静默回落到默认 Agent；并针对 `scope === "global"` 的定时任务显式路由至 `"global"` 队列，防止心跳器永远读不到滞留在 `agent-main` 里的事件。',
  ],
  sourceFiles: [
    {
      path: 'src/plugins/activation-planner.ts',
      symbol: 'resolveManifestActivationPluginIds / matchesActivation / hasExplicitActivationPlannerManifestOwnerTrust',
      role: '零导入插件懒激活规划器：面向 6 类运行时触发面纯基于 Manifest 计算确定性插件 ID 集合与信任策略校验',
    },
    {
      path: 'src/routing/resolve-route.ts',
      symbol: 'buildEvaluatedBindingsByChannel / mergeEvaluatedBindingsInSourceOrder / buildEvaluatedBindingsIndex',
      role: '多通道消息路由索引引擎：按通道/账号预编译 7 级优先级索引桶并在 `WeakMap` 中缓存绑定代际',
    },
    {
      path: 'src/routing/session-key.ts',
      symbol: 'resolveEventSessionKey / toAgentStoreSessionKey / resolveAgentIdFromSessionKey / classifySessionKeyShape',
      role: '多通道/多 Agent/定时任务会话键规范化与形态分类器，保住不透明 Peer ID 大小写并阻止畸形键静默回落',
    },
    {
      path: 'src/skills/skill-file-host.ts',
      symbol: 'SkillFileHost',
      role: '工作区与托管技能文件宿主抽象，统一技能读取路径安全校验与错误模型',
    },
  ],
  diagramTitle: 'openclaw/openclaw · 多通道路由索引、会话键隔离与零导入插件规划面（commit 3e13d0f）',
  diagramCaption:
    '入站事件先经 7 级路由索引映射到目标 Agent 与规范化会话键，再由零导入 Manifest Planner 按触发面懒加载受信任插件，避免冷启动加载全量扩展。',
  diagramSvg: `<svg viewBox="0 0 820 318" width="820" height="318" role="img" aria-label="OpenClaw 多通道路由与零导入插件激活控制面">
  <defs>
    <marker id="oclaw-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="oclaw-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="290" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">openclaw/openclaw · 7-Tier Channel Router + Strict Session Keys + Zero-Import Planner</text>

  <!-- Step 1: Channel Routing -->
  <rect x="34" y="58" width="222" height="118" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="145" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">1. 7 级通道路由索引</text>
  <text x="145" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">WeakMap&lt;Config&gt; 预编译缓存</text>
  <text x="145" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">Peer → Guild+Role → Team → Ch</text>
  <text x="145" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">账号规则与 * 规则按源序归并</text>
  <text x="145" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">丢弃 invalid peer 防误归属</text>

  <line x1="256" y1="116" x2="292" y2="116" stroke="var(--accent)" stroke-width="2" marker-end="url(#oclaw-accent)" />

  <!-- Step 2: Session Key Isolation -->
  <rect x="298" y="58" width="224" height="118" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="410" y="80" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="700">2. 会话键隔离与形态校验</text>
  <text x="410" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">规范格式 agent:&lt;id&gt;:&lt;rest&gt;</text>
  <text x="410" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">保留不透明 Peer ID 原始形态</text>
  <text x="410" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">global cron 显式入 "global" 队</text>
  <text x="410" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">malformed_agent 强拒防默认串台</text>

  <line x1="522" y1="116" x2="558" y2="116" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#oclaw-ok)" />

  <!-- Step 3: Zero-Import Manifest Planner -->
  <rect x="564" y="58" width="222" height="118" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="675" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">3. 零导入插件激活规划</text>
  <text x="675" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">6 类触发：cmd/provider/harness…</text>
  <text x="675" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">仅读 Manifest 零 import 插件代码</text>
  <text x="675" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">Owner 信任策略 + 白名单门禁</text>
  <text x="675" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">返回字典序确定性 pluginIds[]</text>

  <!-- Bottom: Architectural Takeaway -->
  <rect x="34" y="196" width="752" height="88" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="220" fill="var(--warn-text)" font-size="12.5" font-weight="700">超大规模插件化 Agent 控制面的两条铁律</text>
  <text x="52" y="242" fill="var(--text-secondary)" font-size="11.5">• 规划与加载分离：启动和路由阶段绝不 import 插件运行时模块，只读声明式 Manifest 完成权限过滤与按需懒激活</text>
  <text x="52" y="262" fill="var(--text-secondary)" font-size="11.5">• 身份解析宁报错不静默兜底：畸形 agent 会话键直接抛异常，避免跨多通道/多租户场景下把消息路由进错误的默认 Agent</text>
</svg>`,
  sections: [
    {
      heading: '1. 零导入插件激活规划器（`activation-planner.ts`）',
      body: [
        '当一个 Agent 平台接入几十个聊天通道（飞书/Slack/Discord/Telegram）、十几个模型 Provider 和大量工具/技能插件时，如果启动时把所有插件全量 `import()`，冷启动时间和内存占用会立刻失控。',
        '`src/plugins/activation-planner.ts` 用一套纯声明式规划面解决了这个问题：',
      ],
      bullets: [
        '**六类运行期触发面**：`PluginActivationPlannerTrigger` 覆盖 `command`、`provider`、`agentHarness`、`channel`、`route` 与 `capability`（含 `tool`/`hook`），由 `matchesActivation()` 仅比对 `PluginManifestRecord` 中的静态声明（`onCommands`、`onProviders`、`onAgentHarnesses`、`onChannels`、`onRoutes`、`contracts.tools` 等）决定要唤醒哪些插件。',
        '**局部化信任边界**：`hasExplicitActivationPlannerManifestOwnerTrust()` 把 `bundled`、`config`（由运维在 `plugins.load.paths` 显式指定的路径）与显式授权 owner 作为信任边界，且明确注释将该放宽限制在 planner 内部，不削弱 setup-only 通道导入的更严策略。',
        '**确定性输出**：规划结果经 `uniqueStrings` 与 `localeCompare` 排序，确保同一配置和触发事件在任何机器上都产出完全一致的插件激活顺序。',
      ],
    },
    {
      heading: '2. 7 级通道路由索引与防串台会话键规范',
      body: [
        '多通道个人/团队 Agent 面临的另一个核心挑战是：同一个用户可能在私聊、群组、Discord 角色组、定时任务和子代理中并发交互，消息绝不能串台。',
      ],
      bullets: [
        '**配置级 `WeakMap` 预编译索引**：`src/routing/resolve-route.ts` 把路由规则按通道分桶，再细分为指定账号与通配账号 `*`，查询时用双指针 `mergeEvaluatedBindingsInSourceOrder()` 还原原始配置顺序，并构建 `byPeer → byPeerWildcard → byGuildWithRoles → byGuild → byTeam → byAccount → byChannel` 7 级索引，做到 $O(1)$ 查桶同时保持声明优先级。',
        '**畸形会话键零容忍**：`src/routing/session-key.ts` 用 `classifySessionKeyShape()` 严格区分合法 `agent:<id>:<rest>`、旧版别名与畸形 `malformed_agent`；遇到畸形键绝不静默退回默认 Agent，直接抛错阻断潜在跨 Agent 串台；同时通过 `normalizeSessionKeyPreservingOpaquePeerIds()` 保留外部平台区分大小写的不透明 Peer ID。',
      ],
    },
  ],
  invariants: [
    '`resolveManifestActivationPluginIds()` 在整个规划过程中绝不导入任何插件运行时代码，保证冷启动与受限策略过滤的纯静态安全性。',
    '`resolveAgentIdFromSessionKey()` 遇到 `malformed_agent` 形态的会话键必须抛出错误，严禁静默落回默认 Agent。',
    '定时任务（`isCronRunSessionKey`）在 `scope === "global"` 时必须映射到字面量 `"global"` 队列而非 `agent-main`，确保全局心跳消费者能够正常拉取。',
    '路由预编译时遇到 `peer.state === "invalid"` 的绑定必须直接丢弃，不允许其成为路由或账号归属证据。',
  ],
  crossRepoCompare: [
    {
      repo: 'badlogic/pi-mono',
      approach: '轻量进程内 `ExtensionRunner` + 直接加载本地 TS 扩展模块，面向单用户终端编码场景',
      tradeoff: 'Pi 胜在极简与热开发体验；OpenClaw 面向 7×24 多通道常驻网关与海量扩展生态，因此必须引入零导入 Manifest 激活规划与 7 级多通道路由索引。',
    },
    {
      repo: 'anomalyco/opencode',
      approach: 'Effect 依赖注入图（`makeLocationNode` / `makeGlobalNode`）+ 单一 HTTP/SSE 协议面',
      tradeoff: 'OpenCode 的服务图组合类型安全极强；OpenClaw 则在异构聊天通道（私聊/群/Guild+Role/Cron）路由与第三方插件按需懒激活上架构更重。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: '3e13d0f',
      url: 'https://github.com/openclaw/openclaw/commit/3e13d0fb41f0aff87d98c6ca0752fea7ef736499',
      change: '首次建立 OpenClaw 多通道路由、会话键隔离与零导入插件激活规划面源码拆解。',
    },
  ],
  engineeringChecklist: [
    '插件数量上规模后，把“激活规划（读静态 Manifest JSON）”与“模块加载（动态 `import()`）”彻底拆开，按命令/通道/Provider 按需懒激活。',
    '给多通道 Agent 定义严格的 `agent:<agentId>:<rest>` 会话键语法，遇到畸形键直接报错拒绝，绝不静默兜底到默认 Agent。',
    '对配置路由表使用 `WeakMap<Config, CompiledIndex>` 缓存 7 级精确度索引，避免每条入站消息线性扫描全量规则。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'tools-and-mcp'],
  relatedArticleIds: ['openai-unlocking-codex', 'anthropic-building-effective-agents'],
};

export default teardown;
