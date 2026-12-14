import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opencode-subagent',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript',
  subsystem: 'subagent',
  commitSha: 'd916b9a71b96bc1228586c0efe189ced59dc0bfe',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'anomalyco/opencode 原生 Subagent 深拆：全后台异步子会话、Outbox 崩溃恢复与深度门禁',
  subtitle: '直读 packages/core 源码：看 OpenCode 如何用 Effect + SQLite 事务 Outbox 解决“子代理重启丢回报”和“父代理盲等轮询”两大顽疾',
  difficulty: '进阶',
  readMinutes: 10,
  oneLiner:
    'OpenCode 将所有 Subagent 设计为“始终后台运行”的独立子会话：调用立即返回 `sessionID`，子会话每次进入空闲时通过 `Bus.publish` 事务内写入 Outbox 并在事务外以 `steer` 注入 `<background-result kind="subagent">` 唤醒父会话，同时追踪子会话名下尚未结束的后台任务避免误报完成。',
  keyFindings: [
    '**全后台异步契约 + 禁止轮询**：`SubagentTool` 固定 `background: true` 且显式声明 `options: { codemode: false }`（禁止在 Code Mode 脚本中递归调用），调用立即返回 `sessionID` 并通过 `<background-result kind="subagent">` 在子会话空闲时主动回调父会话。',
    '**事务内 Outbox + 事务外 `steer` 投递**：`SubagentReport.prepare()` 把 `store.release` 和 `jobs.recordSubagentReport` 放进 `Bus.publish` 的 `BEGIN IMMEDIATE` 事务内原子落盘，事务提交后再 `Effect.uninterruptible` 投递到父会话 `SessionInbox`（`delivery: "steer"`）并 `wake(parentID)`；服务器重启时仅显式取消才释放 claim，否则自动断点续跑。',
    '**子任务子树活跃度感知**：`SubagentCompletion.deliver()` 会检查 `recovery.outstanding`——即使子会话模型本身已经输出完文本并进入空闲，只要它名下还有未结束的 `shell` / `codemode` / `image` / `video` / 孙子 `subagent`，回报状态会被强制标为 `state="running"` 并在正文附上 `Background work still running:` 清单。',
  ],
  sourceFiles: [
    {
      path: 'packages/core/src/tool/plugin/subagent.ts',
      symbol: 'SubagentTool.Plugin / resolveModelRef',
      role: 'Subagent 工具插件主入口：校验嵌套深度、权限与模型类型、支持切换已有子会话的 Agent/Model、动态注入可用 Subagent 清单到 Tool 描述',
    },
    {
      path: 'packages/core/src/agent.ts',
      symbol: 'Agent.Service / defaultID ("build") / selectable',
      role: 'Agent 注册与默认选择（默认 `build`，按 `mode !== "subagent" && !hidden` 过滤主代理，支持热重载与事件广播）',
    },
    {
      path: 'packages/core/src/session/subagent-depth.ts',
      symbol: 'SubagentDepth.reached',
      role: '沿 `parentID` 链回溯祖先会话，默认 `experimental.subagent_depth ?? 1`，超限直接拒绝派生',
    },
    {
      path: 'packages/core/src/session/subagent-job.ts',
      symbol: 'SubagentJob.start / Effect.onInterrupt',
      role: '以全局 Context 启动后台子会话 Job；区分“显式取消（调用 `execution.interrupt`）”与“服务器关闭中断（保留 claim 供重启续跑）”',
    },
    {
      path: 'packages/core/src/session/subagent-completion.ts',
      symbol: 'SubagentCompletion.deliver / formatBody / line',
      role: '格式化 `<background-result kind="subagent">` 合成消息，把子会话未完成的后台工作附入报告并按需保持 `state="running"`',
    },
    {
      path: 'packages/core/src/session/execution/subagent-report.ts',
      symbol: 'SubagentReport.make / prepare / deliverReport',
      role: '子会话结算时的双阶段提交（`commit` 落库 Outbox → `deliver` 幂等入队父 Inbox 并 `wake`），处理父会话已删除/关闭与 ID 冲突边界',
    },
  ],
  diagramTitle: 'anomalyco/opencode · 全后台 Subagent 派生与事务 Outbox 回报闭环（commit d916b9a）',
  diagramCaption:
    '父会话调用 subagent 工具后立即拿回 sessionID 继续工作；子会话通过 Job + 事务内 Outbox 保证重启不丢状态，空闲结算时检测子任务活跃度并以 steer 合成消息唤醒父会话。',
  diagramSvg: `<svg viewBox="0 0 820 318" width="820" height="318" role="img" aria-label="OpenCode Subagent 派生与事务 Outbox 回报流程">
  <defs>
    <marker id="oc-sub-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="oc-sub-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
    <marker id="oc-sub-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-muted)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="290" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">anomalyco/opencode · Always-Background Subagent + Transactional Outbox Delivery</text>

  <!-- Step 1: Tool Call & Guards -->
  <rect x="34" y="58" width="218" height="118" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="143" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">1. SubagentTool 前置门禁</text>
  <text x="143" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">SubagentDepth.reached (默认 1)</text>
  <text x="143" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">拒绝 mode === "primary"</text>
  <text x="143" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">Permission.assert("subagent", id)</text>
  <text x="143" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">校验 parentID 归属与 chat 模型</text>

  <line x1="252" y1="116" x2="292" y2="116" stroke="var(--accent)" stroke-width="2" marker-end="url(#oc-sub-accent)" />

  <!-- Step 2: Child Session & Job -->
  <rect x="298" y="58" width="222" height="118" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="409" y="80" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="700">2. 子会话入队与全局 Job</text>
  <text x="409" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">未运行子会话 prompt({ resume: false })</text>
  <text x="409" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">SubagentJob.start(recovery)</text>
  <text x="409" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">立即返回 { sessionID, running }</text>
  <text x="409" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">shutdown 中断不释放 claim</text>

  <line x1="520" y1="116" x2="560" y2="116" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#oc-sub-ok)" />

  <!-- Step 3: Transactional Outbox -->
  <rect x="566" y="58" width="220" height="118" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="676" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">3. 事务 Outbox + Steer 唤醒</text>
  <text x="676" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">TX 内：release + recordSubagentReport</text>
  <text x="676" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">收集子会话 outstanding 后台任务</text>
  <text x="676" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">TX 外：inbox.admit(delivery: "steer")</text>
  <text x="676" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">parent 存活且未 revert → wake()</text>

  <!-- Bottom Bar: Dynamic Prompt Injection & Follow-up -->
  <rect x="34" y="198" width="752" height="86" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="222" fill="var(--warn-text)" font-size="12.5" font-weight="700">4. 动态可用子代理注入与续聊语义（subagent.ts Hooks）</text>
  <text x="52" y="243" fill="var(--text-secondary)" font-size="11.5">• context / compaction / generate 三钩子按当前 Agent 权限过滤可用子代理，动态追加 "Available subagents:" 到工具描述</text>
  <text x="52" y="263" fill="var(--text-secondary)" font-size="11.5">• 传入已有 sessionID 可向运行中或已空闲子代理追发指令；若更换 agent，自动 switchAgent + 按 override &gt; agent.model &gt; parent.model 切换模型</text>
</svg>`,
  sections: [
    {
      heading: '1. 为什么 OpenCode 强制“全后台 Subagent”且禁用轮询？',
      body: [
        '在 `packages/core/src/tool/plugin/subagent.ts` 中，OpenCode 彻底取消了阻塞等待式的同步子代理调用：每次 `subagent` 工具执行都会通过 `SubagentJob.start()` 启动后台 Job，并立即返回 `status: "running"` 与 `sessionID`。',
        '工具输出与工具描述明确告诉主模型：`DO NOT sleep, poll, proactively check on its progress`，主代理可以继续并行处理不重叠任务，或直接结束本轮回复，等子代理进入空闲时由系统自动投递 `<background-result kind="subagent">` 消息将其唤醒。',
      ],
      bullets: [
        '**深度与模式双门禁**：`SubagentDepth.reached()` 沿 `parentID` 向上遍历，默认最大深度 `1`（由 `experimental.subagent_depth` 控制）；同时明确拒绝 `agent.mode === "primary"`（如默认主代理 `build`），防止主代理被当成子代理嵌套派生。',
        '**动态能力裁剪**：`SubagentTool.Plugin` 同时挂载了 `context`、`compaction`、`generate` 三个会话钩子，按当前父 Agent 的 `Permission.evaluate("subagent", agent.id, selected.permissions)` 结果实时过滤非 `primary`、非 `hidden` 的子代理并拼进工具描述——被策略禁止的子代理根本不会出现在模型视野里。',
        '**模型优先级与类型保护**：`resolveModelRef()` 解析 `"providerID/modelID#variant"` 并校验其必须是聊天模型（显式拒绝 `image` / `video` / `decision` 模型）；新建与续聊统一遵循 `显式 override > agent.model > parent.model` 的继承顺序。',
      ],
      callout: {
        type: 'insight',
        title: '关键竞态防护：`{ resume: false }` 边界移交',
        content:
          '对尚未处于 `active` / `running` 的子会话，`subagent.ts` 在调用 `sessions.prompt()` 时刻意传入 `{ resume: false }`，避免 prompt 直接唤醒子会话；紧接着由 `subagents.start(recovery)` 统一持有启动边界，确保 Job 周期的 `startedSeq` 与恢复记录一定先于子会话执行注册完成。',
      },
    },
    {
      heading: '2. 事务 Outbox 与“重启不丢回报”的崩溃恢复设计',
      body: [
        '后台子代理最难处理的边界是**进程重启、父会话被删除、以及子会话自己又派出了后台命令**。OpenCode 在 `packages/core/src/session/execution/subagent-report.ts` 与 `subagent-job.ts` 中用标准的事务性 Outbox 模式解决：',
      ],
      bullets: [
        '**区分用户取消与服务关闭**：`SubagentJob.start()` 在 `Effect.onInterrupt` 中先查 `jobs.isCancelled(id)`——只有显式取消才调用 `execution.interrupt(id)` 释放子会话 claim；服务器重启触发的中断不释放 claim，重启后可直接通过 `execution.resume(id, { continued: true })` 接续中断的回合。',
        '**两阶段 `commit` / `deliver`**：`SubagentReport.prepare()` 返回 `commit` 与 `deliver` 两个闭包。`commit` 运行在 `Bus.publish` 的 `BEGIN IMMEDIATE` SQLite 事务内（注释硬性规定严禁碰 `SynchronizedRef` 或开嵌套事务），原子完成 `store.release()` 与 `jobs.recordSubagentReport(report)`；事务提交后再在 `Effect.uninterruptible` 中执行 `deliverReport()`。',
        '**幂等入队与孤儿保护**：`deliverReport()` 以固定 `notificationID` 写入父会话 `SessionInbox`（`delivery: "steer"`）。若触发 `SessionInbox.LifecycleConflict`，刻意**保留** Outbox 记录并记告警（说明该 ID 已被占用，不能盲删）；若父会话在微秒级窗口内被删除导致外键 defect，则二次查库确认父会话不存在后自动 `completeBackground` 清理。',
        '**Code Mode / Automation 静默过滤**：通过 `CodeModeAgents.sessionMarker()` 与 `Automation.isRunSession()` 识别由脚本或自动化创建的子会话，若非父会话主动通过 Job 续聊，结束时保持静默不向父会话发噪声汇报。',
      ],
    },
    {
      heading: '3. 子树未完结感知：防止“子代理嘴上说完了，后台 shell 还在跑”',
      body: [
        '在真实工程中，子代理经常启动一个耗时编译或测试 shell 后先输出一段文字结束当前回合。如果父代理收到 `state="completed"` 就以为大功告成，后续流程会直接读到半成品。',
        '`SubagentReport.prepare()` 在提交前调用 `SessionBackground.outstanding()` 扫描该子会话整个子树中所有仍在运行的后台任务（`codemode` / `shell` / `image` / `video` / 嵌套 `subagent`），写入 `recovery.outstanding`。',
        '`SubagentCompletion.deliver()` 渲染 `<background-result>` 时，只要 `input.status === "completed" && recovery.outstanding?.length > 0`，就会把对外状态降级为 `state="running"` 并在正文末尾追加 `Background work still running:` 列表，让父代理准确知道子代理只是阶段性空闲。',
      ],
    },
    {
      heading: '4. 2026.12 演进（T-06-E1）：定时自动化为子 Agent 单独指定模型与 Variant',
      body: [
        '此前版本中，Automation 定时任务触发子会话时只能依赖目标 Agent 的默认配置或创建者会话的模型设置，无法按单条定时任务为子 Agent 单独选定更省钱或更强的模型/推理档位（variant）。',
        '2026-12 上游合入 `#68503`（`packages/core/src/automation.ts`，源码核验提交 `491b0b8`）后，定时任务目标增加了可选 `model` 字段，并将解析与校验贯穿到「创建期」和「每次运行期」：',
      ],
      bullets: [
        '**三态模型解析路径：** `automation.ts` 中的 `subagent(owner, id, invocation, model?)` 接收运行目标的 `model?: string`：若**显式指定模型**（含纯模型引用或**带 variant** 的模型引用），在目标 Agent 所属的同一个 `Location` 下通过 `Model.resolveRef(models, model)` 解析并绑定到子会话；若**未指定模型**（`model === undefined`），则保持旧配置兼容行为，按目标 Agent 配置或创建者会话默认模型回退。',
        '**创建期与每次运行期双重校验：** 无论创建自动化规则还是每次定时触发执行，都会在创建者会话的 `Location` 中重新检验项目归属、子代理深度上限（`SubagentDepth.reached`）、非隐藏/非 `primary` 限制、`Permission.assert({ action: "subagent" })`（无人值守 `Permission.Unattended` 下绝不借用环境临时授权）以及 `Model.resolveRef` 有效性；一旦模型被移除或不可用，运行直接报 `InvalidError` 而非静默降级。',
        '**严格区分自动化行为与普通子 Agent 工具：** 上述 `model` 字段与无人值守权限断言属于 `Automation` 定时目标的专属路径，并不改变普通交互式 `subagent` 工具调用的默认模型继承语义。',
      ],
      callout: {
        type: 'insight',
        title: '边界与核验范围',
        content:
          '该演进基于上游 `packages/core/src/automation.ts` 源码静态核验：若创建者会话目录已迁出原项目或权限被收回，即使定时规则创建时合法，后续触发也会在运行期被 `InvalidError` 拦截。',
      },
    },
    {
      heading: '5. 2026.12 演进（T-06-E2）：子 Agent 默认嵌套深度升至两层与工具暴露门控（#70264）',
      body: [
        '在 `v2.5.1` 稳定版中，`packages/core/src/session/subagent-depth.ts` 的 `experimental.subagent_depth` 默认值是 `1`，同时内置 `general` 子代理的权限列表硬编码了 `{ action: "subagent", resource: "*", effect: "deny" }`——这意味着根会话派出的 `general` 子代理无法再往下委派一层子任务。',
        '2026-12 上游合入 `#70264`（固定提交 `a1fe8545`，尚未等同于正式版发布）后，默认嵌套深度提升至 `2` 并同步收紧了工具展示与实际建会话两道门控：',
      ],
      bullets: [
        '**默认两层嵌套（`root → general → grandchild`）与 `explore` 对照：** `subagent-depth.ts::reached()` 将默认 `limit` 从 `1` 改为 `2`（同时防御父会话已被删除 `if (!next) return undefined`），`packages/core/src/plugin/agent.ts` 移除了 `general` 代理的 `subagent` deny 规则（保留 `question` deny）。因此默认配置下 `root → general → grandchild` 可以创建第二层子会话，而 `grandchild` 试图再派第三层时被 `SubagentDepth.reached()` 拦截不创建；只读探索型 `explore` 代理仍保留对委派的限制，不能继续派生子代理。',
        '**工具展示门控 vs 实际建会话（配置 `subagent_depth = 1` 对照）：** `packages/core/src/session/context.ts` 新增统一判断 `const delegate = !Permission.Policy.isActionDenied(policy, "subagent") && (yield* SubagentDepth.reached(session, store, config)) === undefined`。当 `subagent_depth` 显式设为 `1`（或已触达深度上限）时，子会话会同步执行 `available.hidden.add("subagent")` 隐藏委派工具，并把 `delegate = false` 传给 `CodeModeAgents.instructions()`——从而隐藏嵌套 `agent()` 指引，同时仍保留普通无嵌套的 `llm()` 指引；这既避免模型在工具列表里看到不可用工具而盲目试探，又与服务端实际建会话时的深度检查形成双重防线。',
        '**概念边界：** `subagent_depth` 仅约束**会话父子嵌套层级**，不代表同一层的并行子任务数上限、总 Token/费用用量配额，也不约束外部 CLI 进程调度。',
      ],
      callout: {
        type: 'warning',
        title: '版本与核验说明',
        content:
          '上述对照基于 `v2.5.1` 稳定版源码与 `#70264`（`a1fe8545`）合入提交静态核验，上游合入不等同于已随新稳定版发布。',
      },
    },
  ],
  invariants: [
    '新创建的子会话若未在运行，`sessions.prompt` 必须带 `resume: false`，将首次启动权完全交给 `SubagentJob.start`，防止子会话在 Job 边界注册前抢跑。',
    '所有 `SubagentReport.commit` 必须运行在单次 `BEGIN IMMEDIATE` 事务内（纯 DB + Clock 操作），保证子会话释放与 Outbox 记录原子提交，杜绝“子会话已释放但父会话永远收不到回报”的悬挂态。',
    '父会话传入 `sessionID` 续聊时必须校验 `existing.parentID === context.sessionID`，防止跨会话越权向无关会话注入消息。',
    '服务器关闭触发的 `Effect.onInterrupt` 绝不能等同于用户取消：只有 `jobs.isCancelled(id) === true` 才调用 `execution.interrupt(id)`，确保崩溃/重启后可无损续跑。',
  ],
  crossRepoCompare: [
    {
      repo: 'openai/codex',
      approach: 'Rust 内存级 `AgentControl` + RAII 派生守卫 + 权限交集计算 + 可卸载 `Mailboxes` 与共享 token 预算',
      tradeoff: '权限收敛与共享预算控制极细，进程内通信延迟极低；但跨重启持久化恢复不如 OpenCode 的 SQLite 事务 Outbox + Job 恢复表直接。',
    },
    {
      repo: 'google/adk-python',
      approach: '基于 `AgentTool` / `SubAgent` 树与 `Session` 上下文投影的同步/流式委派，结合 A2A 协议跨进程调用',
      tradeoff: '多 Agent 编排拓扑声明式且清晰；默认偏同步回合委派，缺少像 OpenCode 这样原生的后台 Job + `steer` 异步唤醒机制。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'd916b9a',
      url: 'https://github.com/anomalyco/opencode/commit/d916b9a71b96bc1228586c0efe189ced59dc0bfe',
      change: '首次建立 OpenCode 模块化重构后（`packages/core`）的 Subagent 源码基准拆解：覆盖全后台 Job、事务 Outbox 回报、子树活跃度感知与动态权限注入。',
    },
    {
      date: '2026.12.09',
      ref: 'PR #68503',
      url: 'https://github.com/anomalyco/opencode/pull/68503',
      change:
        '【T-06-E1 演进】Automation 定时任务目标支持为子 Agent 单独指定 `model`（含带 variant 引用），在创建与每次运行期都在目标 `Location` 下通过 `Model.resolveRef` 校验；未指定模型时仍按 Agent 配置或创建者会话回退，不改变普通 `subagent` 工具默认行为。',
    },
    {
      date: '2026.12.14',
      ref: 'a1fe8545 (#70264)',
      url: 'https://github.com/anomalyco/opencode/commit/a1fe8545aa49ba558a20d8201f21e9b6140c1389',
      change:
        '【T-06-E2 演进】默认 `experimental.subagent_depth` 由 v2.5.1 的 `1` 升至 `2` 并解除 `general` 的 `subagent` deny（允许 `root → general → grandchild`、拦截第三层，`explore` 仍不可委派）；`context.ts` 在触达深度上限（如配置为 1）时同步隐藏 `subagent` 工具与嵌套 `agent()` 指引但保留 `llm()` 指引。深度仅控层级，不等同并行数/用量/外部 CLI 调度。',
    },
  ],
  engineeringChecklist: [
    '把 Subagent 默认做成异步非阻塞 + 主动回调（而非让主模型 `sleep` 轮询），并在工具提示词中显式禁止轮询。',
    '用“状态释放 + Outbox 落库”同事务提交实现父子回报，避免进程在子任务完成与父会话唤醒之间崩溃丢消息。',
    '在子代理回报前扫描其名下未结束的后台 shell/子任务；若仍有活跃后台工作，把回报状态标为 `running` 而非 `completed`。',
    '在生成工具 schema/description 的 Hook 里按当前 Agent 权限动态裁剪可用子代理列表，既省 token 又避免模型反复试探被拒。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'background-tasks'],
  relatedArticleIds: ['anthropic-building-effective-agents', 'anthropic-harness-long-running-apps'],
};

export default teardown;
