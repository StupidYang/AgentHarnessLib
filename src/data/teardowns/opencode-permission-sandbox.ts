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
  title: 'anomalyco/opencode 权限代数、Worktree 隔离与 Rust Process-Daemon 移交深拆',
  subtitle: '直读 permission/policy.ts、managed-policy.ts 与 packages/process-daemon：看 OpenCode 如何用代数策略树防越权，并用独立 Rust 守护进程实现跨重启不杀 PTY',
  difficulty: '专家',
  readMinutes: 11,
  oneLiner:
    'OpenCode 将权限控制建模为可组合代数策略树（`rules | override | fallback`）叠加组织级 `ManagedPolicy` 与“拒绝通道隔离”，同时通过可插拔 Git `WorktreeStrategies` 隔离工作目录，并把持久 PTY/Pipe 进程托管给独立 Rust `process-daemon`（通过单调代际 + 128 位一次性 Handoff Ticket 实现服务热重启零断流）。',
  keyFindings: [
    '**代数策略树分离 `override` 与 `fallback`**：`PermissionPolicy` 用 ADT 严格区分后胜覆盖层（`defaults → agent → session`）与仅消解 `ask` 的兜底层（如已保存的 `Allow always` 审批永远不能覆盖显式 `deny` 或 `allow`），并配备可靠的抽象求值 `reachableEffects()` / `isActionDenied()` 与跨操作系统路径大小写感知（`ignoresCase` 精准区分 macOS/Windows 本地、`wrk_...` POSIX 沙箱与配对远程主机）。',
    '**刻意构造的 `DeclinedError` Defect 隧道**：`Permission.assert()` 在用户直接拒绝审批时将 `DeclinedError` 提升为 `Effect.die` 穿过叶子工具的通用 `mapError`，防止模型把“用户拒批”误当成普通工具报错继续重试；而用户**带反馈拒绝**（`CorrectedError`）则刻意保留在类型错误通道，让工具转成 `ToolFailure` 供模型修正后继续。',
    '**独立 Rust `process-daemon` 的所有权移交状态机**：`packages/process-daemon/src/ownership.rs` 用四态状态机（`Starting(5s) → Owned(Option<Handoff>) → Waiting(120s) → Stopped`）+ 单调 `generation` + 不可续期的 128 位一次性 `ticket` 管住持久 PTY 与 Pipe，OpenCode 服务端升级重启时把所有活着的构建与终端无缝移交给新实例，同时立即屏蔽旧连接防脑裂。',
  ],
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
      heading: '1. 权限代数 `PermissionPolicy` 与多主机大小写安全边界',
      body: [
        '在传统权限系统里，把“默认规则、Agent 规则、Session 规则、用户点过的 Allow always”简单拼成一个扁平数组，很快就会出现“历史保存的 Allow 意外盖掉后来新增的 Deny”的安全漏洞。`packages/core/src/permission/policy.ts` 用 3 构造子的代数数据类型彻底消除了这类 bug：',
      ],
      bullets: [
        '**`override` vs `fallback` 双语义**：`override(base, next)` 实现后胜覆盖（如 `agent.permissions` 覆盖默认、`session.permissions` 覆盖 Agent）；`fallback(base, secondary)` **只消解 `ask`**，绝不覆盖 `base` 已经判定的 `deny` 或 `allow`。于是已保存审批（`savedPolicy`）通过 `fallback(base, saved)` 挂入，永远无法绕过硬拒绝。',
        '**全动作静态判定（`reachableEffects`）**：用可靠过近似计算某动作对任意资源可能返回的效果集合。只有集合恰好为 `{"deny"}` 时 `isActionDenied` 才为真——这保证了“尾部一条窄 deny 既不会抵消全局 deny，也不会误杀原本可达的动作”。',
        '**跨 OS 路径大小写陷阱防护**：`ignoresCase()` 针对 `external_directory` / `read` / `edit` 三类路径动作做精细判断：Windows 盘符/UNC（含 `local:C:/...`、`wrk_...:C:/...`）在任何宿主机都强制忽略大小写；POSIX 沙箱工作区（`wrk_...:/...`）在任何宿主机都强制区分大小写；配对远程机器则读取对方 worker 握手回报的 `machineCaseInsensitive`。',
        '**URL 站点级 `Allow always` 防欺骗**：`Permission.site(url)` 解析站点时在 `/`、`\\`、`?`、`#` 截断，并显式拒绝含 `@`（如 `https://opencode.ai@evil.com` 实际指向 `evil.com`）、空白或通配符 `*`/`?` 的 URL 生成通配规则，避免一次误点放行全网。',
      ],
    },
    {
      heading: '2. 组织级 `ManagedPolicy`、无人值守模式与双拒绝通道',
      body: [
        '在 `packages/core/src/permission.ts` 的 `evaluateInput()` 中，单次工具权限求值严格按优先级串联五道防线：',
      ],
      bullets: [
        '**组织策略最早加载胜出**：`ManagedPolicy.statements()` 将配置文档列表 `toReversed()` 后再用 `findLast` 匹配，保证最先加载的组织托管策略拥有最高权威；`tool.use` 的 `deny` 优先于 `experimental.tool.auto` 的 `deny`（后者强制 `ask` 并打上 `required: true`）；若配置了 `experimental.permission.save` 拒绝，则直接屏蔽 `savedPolicy` 的保存与重放。',
        '**不可解析 Shell 兜底**：如果 Shell 命令扫描器无法静态解析命令结构（`metadata.reason` 存在），只要存在生效中的 `shell:*` 或 `*` 拒绝策略，`opaqueShellDenied()` 就会强制降级为人工 `ask`，堵住通过复杂引号/拼接绕过命令白名单的漏洞。',
        '**`Unattended` 无人值守防降级绕过**：定时任务等无人场景通过 `Context.Reference` 注入 `Unattended` 规则集。注释特别点出一个微妙边界：如果 `permission.evaluate` 钩子把原本的 `allow` 降级成了 `ask`，无人值守模式**只按 `fromRules(unattended)` 独立判定**，绝不允许重新继承钩子之前被否决的 `allow`。',
        '**`DeclinedError` 穿透 vs `CorrectedError` 回传**：用户无反馈点拒绝时，`Permission.assert()` 刻意 `Effect.catchTag("Permission.DeclinedError", Effect.die)` 让其沿 defect 通道穿透叶子工具的 `mapError` 直达 `SessionModelRequest.executeTool` 中断回合；而用户填写了纠偏意见时抛出 `CorrectedError` 留在 typed error 通道，让模型读到反馈后改道重做。',
      ],
    },
    {
      heading: '3. Worktree 隔离与独立 Rust `process-daemon` 热移交',
      body: [
        '与 Codex 把 OS 级 Seatbelt/Bubblewrap 直接编进主二进制不同，OpenCode 把**代码隔离**与**进程生命周期**解耦成了两层：',
      ],
      bullets: [
        '**可插拔 `WorktreeStrategies`**：`packages/core/src/worktree/strategies.ts` 默认内置 Git worktree 策略，在 `<global.data>/worktree/<projectID[0..6]>` 下隔离并发任务目录，并允许插件注册自定义工作树策略。',
        '**独立 Rust `process-daemon`（Protocol v9）**：长时运行的交互式 PTY（`CreatePty`）和后台命令管道（`CreatePipe`，直接落盘 `output_path` 并在 `Exited` 回报 `output_lines` 与 `output_error`）由独立 Rust 守护进程托管，支持 `Controller` / `Observer` 多端挂载与按字节偏移 `Replay`。',
        '**防脑裂的热重启交接**：`ownership.rs` 维护 `Starting(5s) → Owned(Option<Handoff>) → Waiting(120s) → Stopped`。旧服务重启前发 `PrepareHandoff` 换取不可续期的 128 位随机 `ticket`；新服务持票 `Own` 立即将 `generation` 加一并接管，哪怕旧连接稍后才触发 `disconnect(old_gen)` 也会因 `is_owner(old_gen) === false` 被安全忽略，不会误杀新服务或取消新服务签发的下一次交接。',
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
