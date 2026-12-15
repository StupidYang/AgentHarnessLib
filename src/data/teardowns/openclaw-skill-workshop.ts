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
  title: 'OpenClaw 怎么同时接几十个聊天通道和上百个插件，还不会串台或启动卡死？',
  subtitle: '拆解 openclaw/openclaw：只读清单不导代码的懒加载规划器、7 级通道路由表，以及宁可报错也绝不串台的会话键校验',
  difficulty: '专家',
  readMinutes: 9,
  oneLiner:
    '一个 7×24 运行的多通道 Agent 网关，同时接着飞书、Slack、Discord、Telegram 和上百个插件，最怕两件事：一是启动时把所有插件全 `import` 进来直接卡死内存；二是多群多账号消息路由错了，把 A 用户的私聊发给了 B Agent。OpenClaw 用“零导入规划器 + 7 级路由索引 + 畸形会话键强报错”三道纯确定性规则，把这两个雷全排掉了。',
  keyFindings: [
    '**先看菜单再做菜，规划阶段绝不 `import()` 任何插件代码**：不管你是敲了斜杠命令、切了模型还是进了新通道，激活规划器（`activation-planner.ts`）只扫一遍静态 Manifest 清单文件，算好“这次到底该唤醒哪几个受信任插件”，按字母序排好再去懒加载，冷启动几乎零负担。',
    '**把消息路由表预编译成 7 级索引桶，查找一步到位**：面对“某个具体用户 > 某个 Discord 角色组 > 某个团队 > 某个账号 > 整个通道”的复杂路由规则，`resolve-route.ts` 按配置对象缓存 7 级索引桶，既能 $O(1)$ 查到目标，又严格保留你在配置文件里写的先后顺序。',
    '**会话键格式坏了直接报错，绝不“好心”兜底到默认 Agent**：很多系统遇到解析不了的会话键会自动回落到默认 Agent，结果悄悄酿成跨租户串台。OpenClaw 遇到畸形的 `agent:...` 键直接抛异常拒绝；全局定时任务也会显式路由进 `"global"` 队列，不会掉进某个私聊 Agent 里没人管。',
  ],
  storyGuide: {
    scenario:
      '**OpenClaw** 是一个 7×24 运行的多通道个人/团队 Agent 网关——同一个后台同时接着飞书、Slack、Discord、Telegram、十几个大模型服务商和上百个工具/技能插件。',
    problem:
      '一旦平台规模上来，立刻撞上两个致命痛点：一是启动时把上百个插件全 `import` 进来直接卡死内存；二是同一个用户同时在私聊、群组、定时任务里发消息，路由规则写错或会话键损坏就会把消息串台发给别的 Agent。',
    options: [
      {
        name: '方案 A：启动时全量加载插件 + 线性扫路由表',
        how: '服务启动先把所有插件全导入内存，每来一条消息从头到尾遍历一遍路由配置。',
        pros: '代码最直白，没有预编译逻辑。',
        cons: '冷启动慢到怀疑人生，单个坏插件就能拖垮整个网关，路由规则一多延迟飙升。',
      },
      {
        name: '方案 B：遇到解析不了的会话键静默兜底到默认 Agent',
        how: '会话键格式坏了就“好心”转给 `default` Agent，保证不报错。',
        pros: '表面上看系统很少抛异常。',
        cons: '悄悄酿成严重的跨用户/跨群串台事故，排查极其困难。',
      },
      {
        name: '方案 C：零导入 Manifest 规划器 + 7 级路由索引 + 畸形键强报错',
        how: '规划阶段只读静态清单不导代码；路由预编译成 7 级桶并保原序；畸形会话键直接抛错拒收。',
        pros: '极速懒启动、$O(1)$ 查路由不串优先级、彻底杜绝默认兜底引发的串台。',
        cons: '要求所有插件提供规范的静态 Manifest 声明。',
        chosen: true,
      },
    ],
    whyThis:
      '超大规模多通道网关的核心原则就两条：**规划与代码加载彻底分离**，以及**身份和路由宁可报错绝不静默兜底**。',
    solutionSteps: [
      '**先看清单再按需唤醒插件**：`activation-planner.ts` 只扫静态 Manifest JSON，按命令/通道/模型等 6 类触发面算出受信任的最小插件集合，零 `import()` 代码。',
      '**7 级路由索引桶预编译**：用 `WeakMap` 缓存 7 级精确度索引桶（具体用户 → 角色组 → 团队 → 账号 → 通道），并用双指针还原配置书写顺序。',
      '**畸形会话键零容忍**：严格校验 `agent:<id>:<rest>`，遇到畸形键直接抛异常拒绝，绝不静默落回默认 Agent。',
      '**全局定时任务进专属 `"global"` 队列**：避免全局心跳事件误落进某个私聊 Agent 里无人消费。',
    ],
  },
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
      heading: '1. 插件一多就启动慢？先把“挑插件”和“加载代码”彻底拆开',
      body: [
        '当一个个人或团队 Agent 网关接入几十个聊天通道（飞书、Slack、Discord、Telegram）、十几个模型服务商和一堆工具插件时，如果启动时把所有插件全 `import()` 进来，光冷启动就能卡上半分钟，还可能因为某个坏插件拖垮整个进程。',
        'OpenClaw 在 `src/plugins/activation-planner.ts` 里做了一个很聪明的切分——**规划阶段只读清单（Manifest JSON），一行插件代码都不加载**：',
      ],
      bullets: [
        '**按 6 种触发场景按需点名**：无论是用户敲了斜杠命令（`command`）、切换了模型（`provider`）、进了某个聊天通道（`channel`），还是用到某项工具/路由能力，规划器只比对插件清单里的静态声明（如 `onCommands`、`onChannels`），瞬间算出这次真正要唤醒的最小插件清单。',
        '**内置、运维配置与显式授权分清信任边界**：不是所有放进目录的插件都能被自动唤醒，规划器只信任内置插件、运维在配置路径里明确指定的插件和显式授权的 owner；而且这套放宽只限规划阶段，不会削弱后续安全检查。',
        '**任何机器上激活顺序都一模一样**：算出来的插件 ID 会去重并按字典序排好，避免因为操作系统读目录顺序不同导致偶发 Bug。',
      ],
    },
    {
      heading: '2. 几百条多通道路由规则怎么查得快，还绝不把私聊串台？',
      body: [
        '同一个用户可能同时在私聊、微信群、Discord 角色组、定时任务和子代理里和 Agent 互动。消息路由既要快，又要绝对守住隔离边界（`resolve-route.ts` + `session-key.ts`）：',
      ],
      bullets: [
        '**7 级精确度索引桶 + 按书写顺序归并**：路由引擎把配置预编译并缓存在 `WeakMap` 里（最多 2,000 个键），按精确度从高到低分进 7 个桶（具体用户 → 通配用户 → Discord 群+角色 → 群 → 团队 → 账号 → 通道），查询一步到位；同时用双指针合并指定账号与 `*` 通配规则，严格保留你在配置里的书写顺序；格式非法的 `invalid` 绑定直接丢弃，不留误归属隐患。',
        '**畸形会话键宁可报错，绝不静默退回默认 Agent**：每个会话都用严格的 `agent:<id>:<rest>` 格式标识（同时保留外部平台区分大小写的不透明 Peer ID）。一旦碰到格式损坏的 `agent:...` 键（`malformed_agent`），系统直接抛异常拒收——绝不“好心”塞给默认 Agent 酿成串台事故。全局定时任务也会显式路由进 `"global"` 队列，不会误落进 `agent-main` 导致心跳器永远读不到。',
      ],
    },
    {
      heading: '3. 2026.12 演进：排队未开始时的 Stop 释锁、独立服务退防误唤醒与复用线程补齐工具结果',
      body: [
        '2026 年 12 月中旬 OpenClaw 补齐了两条运行时控制面边界（基于固定提交源码与单测静态核验）：',
      ],
      bullets: [
        '**按 Stop 时还在排队未进执行，谁来释放会话队列？（`#219539` `6e4ab8a` + `#222437` `8c15194`）**：如果回复在进入执行前就卡在排队态（无已注册 fence、无执行清理、无挂载后端、且无原生回合如 ACP 借用 `withSessionTurn` 持有执行权），强制清理会直接退役该 owner、释放 mailbox 选中态，并经 abort signal 取消 writer admission 排队（绝不误释正在写的活跃 writer 或提前放行后继）。若子代理已停而独立后台服务稍后退出，退出等待按 owner 索引并跨重试与 Gateway 重启持久退役，防止已停子代理被误唤醒；但新请求仍可显式重新等待存活的服务。',
        '**切回复用 Codex 线程时，怎么补齐漏看的工具调用与结果？（`#222655` `e46a200`）**：`selectCodexStaleBindingDelta()` 按调用出现次序追踪 `missedCallIds`，只把漏看调用对应的 `toolResult`（含位置偏移的晚到结果）随调用一起补传，已被游标覆盖的调用结果则绝不重复塞入；同时传入 `options: { toolResults: preserveToolPayloads }`，仅在会渲染工具正文的投影里选入结果，省略正文的投影不白占预算（此规则专用于 OpenClaw 线程复用增量投影，不与 DeerFlow 中间件规则混同）。',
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
    {
      date: '2026.12.15',
      ref: 'PR #219539 / #222437 / #222655',
      url: 'https://github.com/openclaw/openclaw/pull/219539',
      change:
        '【T-16-E1/E2 演进】Stop 强制清理可退役尚未启动且无执行托管权的排队 owner 并释放 mailbox/writer admission，独立后台服务稍后退出不再误唤醒已停子代理且支持显式再等待存活服务（#219539/#222437）；切回复用线程时 `selectCodexStaleBindingDelta` 按调用次序补齐漏看工具结果（含晚到结果），仅在渲染工具正文的投影中选入且不重复覆盖已包含调用（#222655）。',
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
