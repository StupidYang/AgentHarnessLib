import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opencode-permission-sandbox',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript / Rust',
  subsystem: 'sandbox',
  commitSha: 'd916b9a71b96bc1228586c0efe189ced59dc0bfe',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'anomalyco/opencode 权限与守护进程：怎么防“历史放行覆盖禁令”，还能升级重启不杀终端？',
  subtitle: '看 OpenCode 如何把权限规则做成不可越界的组合树，并把终端进程托付给独立 Rust 守护进程',
  difficulty: '专家',
  readMinutes: 9,
  oneLiner:
    '权限系统最怕两件事：一是以前点过的“总是允许”意外绕过了后加的禁令，二是用户点“拒绝”后 AI 以为只是普通报错又偷偷重试。OpenCode 用严格分层的权限组合规则堵死了这两处漏洞，还专门写了独立的 Rust 守护进程托管终端——主服务升级重启时，正在跑的编译和终端照常活着。',
  keyFindings: [
    '**“总是允许”永远盖不过硬禁令**：把权限组合严格拆成「覆盖（`override`）」和「兜底（`fallback`）」两种——用户历史点过的“总是允许”只能帮 `ask`（询问）做决定，绝对推翻不了公司或会话设下的 `deny`（禁止）。',
    '**点“拒绝”分两种：直接拒就立刻停，留了意见才让 AI 改**：用户什么都不说直接拒绝时，信号直接穿透工具层中断本轮，防止工具捕获后当普通报错喂回给模型；用户写了纠偏意见，才转成提示让 AI 换个方案继续。',
    '**主服务热重启，不杀正在跑的终端**：所有交互式终端（PTY）和后台命令由独立 Rust `process-daemon` 托管；重启前签发一张 128 位一次性交接票据，新服务接手后旧连接立刻失效，防脑裂也不断流。',
  ],
  storyGuide: {
    scenario:
      '你在用 **OpenCode** 协作写代码：团队配了安全策略禁止 AI 删生产目录，你平时为了省事点过几次“总是允许”，同时后台还开着一个耗时 10 分钟的构建终端，这时你想热重启或升级 OpenCode 主服务。',
    problem:
      '这里藏着三个经典工程雷区：以前点过的“总是允许”可能会意外覆盖后加的“禁止”；你点“拒绝”时 AI 以为只是普通报错又偷偷重试；主服务一重启，正在跑的终端子进程全被连坐杀掉。',
    options: [
      {
        name: '方案 A：扁平规则列表 + 主进程直接管终端',
        how: '把允许/拒绝规则按添加顺序排成一个列表，后加的盖住先加的；终端直接作为主进程的子进程。',
        pros: '写起来最简单。',
        cons: '“总是允许”容易盖掉硬禁令；主服务一重启所有终端全部阵亡。',
      },
      {
        name: '方案 B：所有高危操作一刀切禁止，不提供放行记忆',
        how: '每次都弹窗问用户，不记录“总是允许”。',
        pros: '不会出现旧放行覆盖新禁令。',
        cons: '用户天天点确认点到手软，体验崩盘。',
      },
      {
        name: '方案 C：分层权限组合树 + 拒绝信号穿透 + 独立 Rust 终端守护进程',
        how: '把“总是允许”降格为只能帮 `ask` 兜底（永远盖不过 `deny`）；直接拒绝直接中断本轮；终端交给独立 Rust 守护进程托管。',
        pros: '既省心又绝不越界，拒绝绝不偷偷重试，主服务热重启终端零中断。',
        cons: '需要单独维护一套 Rust 守护进程与一次性交接票据协议。',
        chosen: true,
      },
    ],
    whyThis:
      '权限系统最忌讳“为了好用牺牲底线”，终端体验最忌讳“升级重启把活干没了”。用代数规则锁死 `deny > ask > allow`、把子进程生命周期从主服务里剥出去，才能两全。',
    solutionSteps: [
      '**拆分 `override` 与 `fallback` 权限树**：管理员和会话硬禁令走覆盖，用户点过的“总是允许”只走兜底，永远推翻不了 `deny`。',
      '**区分“直接拒绝”和“带意见纠偏”**：直接拒就用 `DeclinedError` 穿透工具层直接停掉本轮；留了修改意见才转成提示让 AI 换方案。',
      '**独立 Rust `process-daemon` 托管终端**：把 PTY 和后台命令全交由常驻守护进程养着，主服务随便重启也不杀进程。',
      '**128 位一次性票据无脑裂交接**：新主服务凭票据接管终端输出流，旧连接立刻作废。',
    ],
  },
  sourceFiles: [
    {
      path: 'packages/core/src/permission/policy.ts',
      symbol: 'PermissionPolicy.Policy / override / fallback / evaluateAll / reachableEffects / ignoresCase',
      role: '可组合权限策略 ADT、`deny > ask > allow` 效应格、全动作拒绝抽象分析与跨平台/跨远程主机大小写匹配规则',
    },
    {
      path: 'packages/core/src/permission.ts',
      symbol: 'Permission.assert / evaluateInput / Unattended / DeclinedError / CorrectedError / site / nested',
      role: '权限运行时求值主链、无值守（Unattended）结算、URL 站点级 Allow-always 防注入解析、Code Mode 嵌套归属与 Deferred 挂起审批',
    },
    {
      path: 'packages/core/src/managed-policy.ts',
      symbol: 'ManagedPolicy.statements / toolPolicy / saveDenied / opaqueShellDenied',
      role: '组织/托管配置硬策略（最早加载优先）、不可解析 Shell 命令强制 `ask` 与禁止保存/重放审批开关',
    },
    {
      path: 'packages/core/src/worktree/strategies.ts',
      symbol: 'WorktreeStrategies.Service / Strategy',
      role: '可插拔工作树隔离策略注册表（默认 Git worktree，按项目 ID 前 6 位落盘至 `<data>/worktree/<id>`）',
    },
    {
      path: 'packages/process-daemon/src/ownership.rs',
      symbol: 'Ownership / Handoff / claim / prepare / disconnect',
      role: 'Rust 守护进程排他所有权与无缝交接状态机：5s 启动认领超时、120s 交接窗口、单调 generation 屏蔽旧 owner',
    },
    {
      path: 'packages/process-daemon/src/protocol.rs',
      symbol: 'PROTOCOL_VERSION (9) / Request / Response / AttachmentRole',
      role: '守护进程 v9 帧协议（8 MiB 单帧上限）：`CreatePty` / `CreatePipe` / `PrepareHandoff` / `Subscribe(Controller|Observer)` / `Replay`',
    },
  ],
  diagramTitle: 'anomalyco/opencode · 分层权限求值与 Rust Process-Daemon 所有权移交（commit d916b9a）',
  diagramCaption:
    '上半部分展示单次工具调用经过多层权限与 ManagedPolicy 求值后的两条拒绝通道分流；下半部分展示独立 Rust process-daemon 如何通过代际与一次性 Ticket 扛住服务端热重启。',
  diagramSvg: `<svg viewBox="0 0 820 342" width="820" height="342" role="img" aria-label="OpenCode 权限代数与 Rust process-daemon 所有权移交架构">
  <defs>
    <marker id="oc-sbx-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="oc-sbx-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
    <marker id="oc-sbx-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--warn-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="314" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">anomalyco/opencode · Permission Policy Algebra + Rust Process-Daemon Handoff</text>

  <!-- Top Row: Permission Pipeline -->
  <rect x="34" y="56" width="224" height="106" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="146" y="78" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">1. 代数策略与组织门禁</text>
  <text x="146" y="98" text-anchor="middle" fill="var(--text-secondary)" font-size="11">base = agent ▷ session (override)</text>
  <text x="146" y="116" text-anchor="middle" fill="var(--text-secondary)" font-size="11">ManagedPolicy (最早加载胜出)</text>
  <text x="146" y="134" text-anchor="middle" fill="var(--text-secondary)" font-size="11">effective = base ⋄ saved (fallback)</text>
  <text x="146" y="150" text-anchor="middle" fill="var(--text-muted)" font-size="10">不可解析 Shell 命中 deny 强制 ask</text>

  <line x1="258" y1="109" x2="294" y2="109" stroke="var(--accent)" stroke-width="2" marker-end="url(#oc-sbx-accent)" />

  <rect x="300" y="56" width="226" height="106" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="413" y="78" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="700">2. Hook / Unattended / 挂起</text>
  <text x="413" y="98" text-anchor="middle" fill="var(--text-secondary)" font-size="11">trigger("permission.evaluate")</text>
  <text x="413" y="116" text-anchor="middle" fill="var(--text-secondary)" font-size="11">无人值守：仅显式 allow 放行</text>
  <text x="413" y="134" text-anchor="middle" fill="var(--text-secondary)" font-size="11">有值守：Deferred.await 挂起等待</text>
  <text x="413" y="150" text-anchor="middle" fill="var(--text-muted)" font-size="10">nested() 归并 Code Mode 审批行</text>

  <line x1="526" y1="109" x2="562" y2="109" stroke="var(--warn-text)" stroke-width="2" marker-end="url(#oc-sbx-warn)" />

  <rect x="568" y="56" width="218" height="106" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="677" y="78" text-anchor="middle" fill="var(--warn-text)" font-size="12" font-weight="700">3. 双拒绝通道隔离</text>
  <text x="677" y="98" text-anchor="middle" fill="var(--text-secondary)" font-size="11">无反馈拒批 → Effect.die 穿透</text>
  <text x="677" y="116" text-anchor="middle" fill="var(--text-muted)" font-size="10">(阻止工具 mapError 吞掉拒批)</text>
  <text x="677" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">带反馈拒批 → CorrectedError</text>
  <text x="677" y="150" text-anchor="middle" fill="var(--text-muted)" font-size="10">(转为 ToolFailure 让模型纠偏)</text>

  <!-- Bottom Row: Process Daemon Ownership -->
  <rect x="34" y="184" width="752" height="126" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.5" />
  <text x="52" y="208" fill="var(--ok-text)" font-size="12.5" font-weight="800">Rust process-daemon（Protocol v9）· 持久 PTY / Pipe 所有权移交状态机（ownership.rs）</text>

  <rect x="52" y="222" width="142" height="68" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
  <text x="123" y="244" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="700">Starting (5s)</text>
  <text x="123" y="262" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">等待首个无票</text>
  <text x="123" y="277" text-anchor="middle" fill="var(--text-muted)" font-size="10">Own(ticket: None)</text>

  <line x1="194" y1="256" x2="226" y2="256" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#oc-sbx-ok)" />

  <rect x="232" y="222" width="174" height="68" rx="8" fill="var(--bg-elevated)" stroke="var(--ok-border)" />
  <text x="319" y="244" text-anchor="middle" fill="var(--ok-text)" font-size="11.5" font-weight="700">Owned (gen = N)</text>
  <text x="319" y="262" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">PrepareHandoff 签发</text>
  <text x="319" y="277" text-anchor="middle" fill="var(--text-muted)" font-size="10">128-bit 一次性 ticket</text>

  <line x1="406" y1="256" x2="438" y2="256" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#oc-sbx-ok)" />

  <rect x="444" y="222" width="170" height="68" rx="8" fill="var(--bg-elevated)" stroke="var(--warn-border)" />
  <text x="529" y="244" text-anchor="middle" fill="var(--warn-text)" font-size="11.5" font-weight="700">Waiting (120s)</text>
  <text x="529" y="262" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">旧服务断开后保活子进程</text>
  <text x="529" y="277" text-anchor="middle" fill="var(--text-muted)" font-size="10">新服务持票 claim → gen N+1</text>

  <line x1="614" y1="256" x2="646" y2="256" stroke="var(--warn-text)" stroke-width="2" marker-end="url(#oc-sbx-warn)" />

  <rect x="652" y="222" width="116" height="68" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
  <text x="710" y="244" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="700">Stopped</text>
  <text x="710" y="262" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">超时或无票断开</text>
  <text x="710" y="277" text-anchor="middle" fill="var(--text-muted)" font-size="10">安全退出回收</text>
</svg>`,
  sections: [
    {
      heading: '1. 权限规则为什么不能简单拼成一个数组？',
      body: [
        '很多工具把默认规则、Agent 规则、用户点过的“总是允许”全塞进一个列表按顺序匹配，结果经常出洋相：昨天随手点了个“总是允许”，今天公司新加了一条“禁止删库”，居然被昨天的放行记录绕过去了！',
        'OpenCode 把组合方式严格分成两类：**`override`（覆盖）**用于“会话规则覆盖 Agent 规则”；**`fallback`（兜底）**只负责在结果是“询问（`ask`）”时补位，永远动不了已经判定的 `deny` 或 `allow`。此外还顺手堵住了两类常见绕过：',
      ],
      bullets: [
        '**跨系统大小写防绕过**：在 Windows/macOS 本地路径上忽略大小写（防止用 `.OPENCODE` 绕过 `.opencode` 禁令），在 Linux/POSIX 容器工作区则严格区分大小写。',
        '**URL 站点放行防钓鱼**：拒绝给带 `@`（如 `https://trusted.com@evil.com`）或通配符的网址生成“整站永久放行”规则。',
      ],
    },
    {
      heading: '2. 公司硬策略、无人值守与“拒批不重试”',
      body: [
        '在真正执行工具前，系统还会经过几道非常贴合真实办公场景的关卡：',
      ],
      bullets: [
        '**公司策略优先级最高**：组织托管策略（`ManagedPolicy`）最先加载、权威最高；遇到复杂引号/拼接导致解析器看不懂的 Shell 命令，只要有禁用规则在，一律强制弹窗人工确认。',
        '**无人值守不借权**：定时任务等无人场景如果被钩子把 `allow` 降成了 `ask`，不会偷偷回头借用原来的 `allow`，只按无人规则独立裁决。',
        '**直接拒绝 vs 带意见拒绝**：用户直接点拒绝时，异常会直接穿透工具层立刻停掉当前回合（不让模型把拒批当成普通报错继续换姿势试探）；只有用户写了“别改这个文件，去改那个”时，才把意见喂回给模型纠偏。',
      ],
    },
    {
      heading: '3. Git Worktree 目录隔离 + Rust 守护进程“热重启不杀终端”',
      body: [
        '并发改代码时，OpenCode 默认用 Git worktree 给每个任务开独立工作目录，互不踩踏。更绝的是它把交互式终端和长耗时后台命令从主服务里剥出来，交给独立的 Rust 守护进程（`process-daemon`）看管：',
        '当 OpenCode 升级或重启时，旧服务先向守护进程领一张 128 位一次性交接票据，断开后守护进程会保活所有子进程最多 120 秒；新服务拿着票据一接手，版本号（`generation`）立刻加一，旧连接彻底失效——你正在跑的编译和测试纹丝不动，无缝续接。',
      ],
    },
  ],
  invariants: [
    '`PermissionPolicy.fallback` 只能消解 `ask`，绝对不能推翻 `base` 已经判定的 `deny` 或 `allow`，保证用户历史点击的 `Allow always` 永远无法越过组织/会话硬禁令。',
    '权限服务关闭（`close`）时必须在 `Effect.uninterruptible` 中对所有挂起的 `Deferred` 发布 `reject` 事件并 fail `DeclinedError`，防止调用方永久死锁。',
    '所有 `Permission.nested(call, parent)` 必须通过 `Effect.acquireRelease` 绑定 Scope，且多层嵌套统一归并到最外层父调用行展示审批请求。',
    'Rust `process-daemon` 的 `Handoff` ticket 是一次性且不可续期的：同一 `generation` 重复 `prepare` 返回原 ticket 与原过期时间，被新 owner `claim` 消费后立刻失效并抬升 `generation`。',
  ],
  crossRepoCompare: [
    {
      repo: 'openai/codex',
      approach: 'OS 内核级沙箱（macOS Seatbelt / Linux Bubblewrap+Seccomp / Windows Restricted Token）+ 托管网络代理白名单',
      tradeoff: 'Codex 提供内核级 syscall 与网络硬隔离，防恶意命令穿透能力最强；OpenCode 则在策略代数（`override`/`fallback`/跨 OS 大小写）、组织托管策略和跨重启不杀 PTY 的 Rust `process-daemon` 上工程体验极佳。',
    },
    {
      repo: 'deepseek-ai/deepseek-harness',
      approach: '工具执行前插件化权限钩子 + 容器/OS 沙箱适配器',
      tradeoff: '架构轻量易扩展；缺少 OpenCode 这样对 `DeclinedError` 与 `CorrectedError` 区分错误/Defect 双通道，以及无人值守防 Hook 降级穿透的细粒度语义。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'd916b9a',
      url: 'https://github.com/anomalyco/opencode/commit/d916b9a71b96bc1228586c0efe189ced59dc0bfe',
      change: '首次建立 OpenCode 权限代数、ManagedPolicy、Worktree 策略与 Rust process-daemon v9 源码拆解。',
    },
  ],
  engineeringChecklist: [
    '不要把“用户保存的 Allow always”和“硬性 Deny 规则”塞进同一个扁平数组；用 `override` 与 `fallback` 两类组合子确保保存的授权只能消解 `ask`。',
    '严格区分“用户无理由拒绝审批（应立刻中止本轮，禁止工具层 catch 转成普通报错给模型重试）”与“用户附带修改意见的拒绝（应喂给模型纠偏）”。',
    '对跨平台文件权限匹配显式区分大小写策略（Windows/macOS 本地忽略大小写，Linux 容器/POSIX 工作区严格区分），堵住 `.OPENCODE/config` 大小写绕过。',
    '若 Agent 需要运行耗时构建或交互式终端，把 PTY/Pipe 托管到带 generation + 一次性交接票据的独立守护进程，让主服务升级重启不杀用户后台任务。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'tools-and-mcp'],
  relatedArticleIds: ['anthropic-claude-code-best-practices', 'openai-harness-engineering'],
};

export default teardown;
