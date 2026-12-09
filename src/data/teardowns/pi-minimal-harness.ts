import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'pi-minimal-harness',
  repo: 'badlogic/pi-mono',
  repoUrl: 'https://github.com/badlogic/pi-mono',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '17641b3082a01a55ce03cc9b3096b8aa70a0928a',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'badlogic/pi-mono 极简 Agent 内核深拆：双层主循环、动态工具声明与全生命周期扩展钩子',
  subtitle: '直读 packages/agent/src/agent-loop.ts 与 coding-agent/extensions/*：看 Pi 如何用极少抽象做到可热改工具、可插话纠偏且高度可 Hack',
  difficulty: '进阶',
  readMinutes: 10,
  oneLiner:
    'Pi（`pi-mono`）反其道而行之，不堆砌重型编排抽象，而是用“双层 `while` 极简循环（内层处理工具与 `steering` 插话、外层处理 `followUp` 追问）+ 仅在 LLM 边界转换的 `AgentMessage` 抽象 + 历史内增量 `declareToolChanges` + 全生命周期 TypeScript 扩展 Runner”撑起一整套高度可定制的编码 Agent 运行时。',
  keyFindings: [
    '**双层循环 + 双队列（`steering` vs `followUp`）**：`agent-loop.ts` 的 `runLoop()` 用内层循环处理连续工具调用与中途插话（`steeringQueue`），外层循环仅在代理准备停下时排空排队追问（`followUpQueue`）；每个队列都支持 `"one-at-a-time"` 与 `"all"` 两种消费模式，并在耗时的 `prepareNextTurn`（如压缩）后做防重复二次轮询。',
    '**`AgentMessage` 与 Provider `Message` 边界解耦 + 动态工具变更声明**：整个循环和扩展生态操作可扩展的 `AgentMessage[]`，直到发给模型前的最后一步才依次经过 `transformContext` → `convertToLlm` 过滤转换；同时 `declareToolChanges()` 把运行期动态增删工具作为增量声明写进消息流，不改写开头系统消息从而保住 Prompt Cache。',
    '**一等公民 Extension Runner**：`packages/coding-agent/src/core/extensions/runner.ts` 把工具注册、斜杠命令、快捷键（内置 17 个保留键防冲突）、UI 对话框（跨交互 TUI / RPC / print 三模式抽象）和 20+ 强类型生命周期钩子（含 `before_agent_start`、`context`、`before_provider_request`、`cache_warming_decision`、`session_before_compact`、`session_before_tree`）统一交给可热加载的 TS 扩展模块。',
  ],
  sourceFiles: [
    {
      path: 'packages/agent/src/agent-loop.ts',
      symbol: 'agentLoop / runAgentLoop / runLoop / declareToolChanges / streamAssistantResponse',
      role: '极简核心主循环：双层 while（工具+steering / followUp）、`prepareNextTurn` 与 `prepareRequest` 钩子、动态工具变更声明与 `EventStream` 推送',
    },
    {
      path: 'packages/agent/src/agent.ts',
      symbol: 'Agent / PendingMessageQueue / createMutableAgentState / defaultConvertToLlm',
      role: '有状态 Agent 封装：维护 `steeringQueue` / `followUpQueue`、首条系统消息构造、可插拔 `beforeToolCall` / `afterToolCall` / `transformContext` 回调',
    },
    {
      path: 'packages/coding-agent/src/core/extensions/runner.ts',
      symbol: 'ExtensionRunner / RESERVED_KEYBINDINGS_FOR_EXTENSION_CONFLICTS / RunnerEmitEvent',
      role: '扩展运行时：调度强类型专用 `emitXxx()` 钩子、合并 `before_agent_start` 结果、保护核心快捷键不被扩展覆盖',
    },
    {
      path: 'packages/coding-agent/src/core/extensions/types.ts',
      symbol: 'ExtensionUIContext / ExtensionEvent / Extension',
      role: '完整扩展契约：声明跨模式 UI 原语（`select`/`confirm`/`input`/`setWidget`/`setWorkingIndicator`）与全链路事件类型',
    },
    {
      path: 'packages/coding-agent/src/core/extensions/wrapper.ts',
      symbol: 'wrapRegisteredTool / wrapRegisteredTools',
      role: '把扩展动态注册的 `RegisteredTool` 轻量包装为 `AgentTool`，注入统一 `runner.createToolContext(toolCallId, signal)`',
    },
  ],
  diagramTitle: 'badlogic/pi-mono · 双层极简主循环与 Extension Runner 钩子拦截点（commit 17641b3）',
  diagramCaption:
    'Pi 将 Agent 内核压缩到清晰的“双层循环 + 边界投影 + 钩子点”三要素：扩展可按需注入工具、改写上下文、拦截工具调用或接管压缩与分支树操作。',
  diagramSvg: `<svg viewBox="0 0 820 318" width="820" height="318" role="img" aria-label="Pi Mono 极简双层 Agent Loop 与扩展钩子架构">
  <defs>
    <marker id="pi-rt-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="pi-rt-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="290" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">badlogic/pi-mono · Minimal Dual-Loop Core + Typed Extension Runner</text>

  <!-- Outer Loop Frame -->
  <rect x="34" y="56" width="504" height="156" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-dasharray="5 3" />
  <text x="48" y="76" fill="var(--text-muted)" font-size="11" font-weight="700">Outer Loop：代理将停时排空 followUpQueue</text>

  <!-- Inner Loop Step 1 -->
  <rect x="48" y="88" width="144" height="110" rx="9" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="120" y="109" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="700">prepareNextTurn</text>
  <text x="120" y="128" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">拉取 steeringQueue</text>
  <text x="120" y="145" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">declareToolChanges()</text>
  <text x="120" y="162" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">prepareRequest()</text>
  <text x="120" y="182" text-anchor="middle" fill="var(--text-muted)" font-size="9.5">保开头 System 缓存</text>

  <line x1="192" y1="142" x2="218" y2="142" stroke="var(--accent)" stroke-width="2" marker-end="url(#pi-rt-accent)" />

  <!-- Inner Loop Step 2 -->
  <rect x="224" y="88" width="140" height="110" rx="9" fill="var(--ok-bg)" stroke="var(--ok-border)" />
  <text x="294" y="109" text-anchor="middle" fill="var(--ok-text)" font-size="11.5" font-weight="700">LLM 调用边界</text>
  <text x="294" y="128" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">transformContext()</text>
  <text x="294" y="145" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">convertToLlm()</text>
  <text x="294" y="162" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">streamAssistant()</text>
  <text x="294" y="182" text-anchor="middle" fill="var(--text-muted)" font-size="9.5">推送 EventStream</text>

  <line x1="364" y1="142" x2="390" y2="142" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#pi-rt-ok)" />

  <!-- Inner Loop Step 3 -->
  <rect x="396" y="88" width="130" height="110" rx="9" fill="var(--bg-elevated)" stroke="var(--border-strong)" />
  <text x="461" y="109" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="700">工具执行与循环</text>
  <text x="461" y="128" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">beforeToolCall</text>
  <text x="461" y="145" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">AgentTool.execute</text>
  <text x="461" y="162" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">afterToolCall</text>
  <text x="461" y="182" text-anchor="middle" fill="var(--text-muted)" font-size="9.5">有 toolCall 则继续内循环</text>

  <!-- Right Panel: Extension Runner -->
  <rect x="556" y="56" width="230" height="156" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="671" y="78" text-anchor="middle" fill="var(--warn-text)" font-size="12" font-weight="800">ExtensionRunner 扩展控制面</text>
  <text x="572" y="100" fill="var(--text-secondary)" font-size="10.5">• 动态注册工具 (wrapRegisteredTool)</text>
  <text x="572" y="118" fill="var(--text-secondary)" font-size="10.5">• 强类型 emitXxx() 20+ 生命周期钩子</text>
  <text x="572" y="136" fill="var(--text-secondary)" font-size="10.5">• 17 个保留快捷键防扩展抢占</text>
  <text x="572" y="154" fill="var(--text-secondary)" font-size="10.5">• 跨 TUI / RPC / print 统一 UIContext</text>
  <text x="572" y="172" fill="var(--text-secondary)" font-size="10.5">• 接管 compact / fork / tree / bash</text>
  <text x="572" y="190" fill="var(--text-muted)" font-size="10">支持 Agent 运行期自扩展工具集</text>

  <!-- Bottom Bar -->
  <rect x="34" y="226" width="752" height="62" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="52" y="249" fill="var(--accent)" font-size="12" font-weight="700">核心哲学：把复杂性留在外围 Extension，把内核保持在“可一次读完的极简纯 TS 循环”</text>
  <text x="52" y="271" fill="var(--text-secondary)" font-size="11.5">• 无内置重型数据库或强绑定 UI：同一套 @earendil-works/pi-agent-core 既可跑终端编码代理，也可零改动嵌入自定义服务或浏览器</text>
</svg>`,
  sections: [
    {
      heading: '1. 极简双层 `runLoop`：为什么能做到既简单又扛住真实交互？',
      body: [
        '相比动辄数十个服务层的重型框架，`packages/agent/src/agent-loop.ts` 的 `runLoop()` 用一个极其直观的双层 `while` 结构就把生产编码代理最核心的交互模型全覆盖了：',
      ],
      bullets: [
        '**内层循环（`hasMoreToolCalls || pendingMessages.length > 0`）**：负责连续多步工具执行与 `steering` 中途插话。每轮开始前调用 `prepareNextTurn(lastCompletedTurn)`——由于压缩或外部准备可能耗时数秒，源码特意注释：只有此前没拿到 steering 消息时才在 `prepareNextTurn` 之后再 poll 一次，防止 `one-at-a-time` 模式下意外在单轮里塞入两条消息。',
        '**外层循环（`followUpQueue`）**：只有当内层循环自然结束（没有更多工具调用也没有 steering）时，才检查 `followUp` 队列；若有排队追问则继续下一大轮，否则发出 `agent_end` 退出。',
        '**不可变 `AgentContext` + 延迟 `convertToLlm`**：循环内部全程流转可扩展的 `AgentMessage`（可包含自定义 UI 卡片、分支摘要、扩展事件等），只在真正调用 `streamAssistantResponse` 前经 `transformContext` → `convertToLlm` 投影为标准 `system / user / assistant / toolResult` 消息数组。',
      ],
    },
    {
      heading: '2. 运行期动态工具变更（`declareToolChanges`）与自扩展底座',
      body: [
        'Pi 广受开发者欢迎的一个核心能力是“Agent 可以边运行边加载/修改自己的工具与扩展”，而又不破坏底层模型的 Prompt Cache：',
      ],
      bullets: [
        '**增量声明不改开头系统消息**：`createMutableAgentState()` 在初始化时把 `systemPrompt` 和初始工具声明打包进第 0 条 `system` 消息；当运行期扩展增删工具导致 `agent.tools` 变化时，`declareToolChanges()` 通过 `getToolStateChanges()` 计算差异并以增量消息声明变更，而不是回改第 0 条系统消息导致整段前缀缓存失效。',
        '**`prepareRequest` 实时换模与调思考深度**：在每步发出 LLM 请求前，`prepareRequest` 钩子允许外层根据当前上下文动态覆盖 `model` 和 `thinkingLevel`（`"off"` 映射为 `undefined`），实现按任务复杂度自动路由模型。',
        '**极薄的 `wrapRegisteredTool`**：`packages/coding-agent/src/core/extensions/wrapper.ts` 只有 29 行，纯粹把扩展声明的 `RegisteredTool` 适配成 `AgentTool` 并绑定 `runner.createToolContext(toolCallId, signal)`；工具调用前后的权限拦截与结果改写全部统一收敛到 `agent-core` 的 `beforeToolCall` / `afterToolCall` 钩子，避免重复造轮子。',
      ],
    },
    {
      heading: '3. `ExtensionRunner`：把整个 Coding Agent 变成可插拔操作系统',
      body: [
        '`packages/coding-agent/src/core/extensions/runner.ts` 与 `types.ts` 展示了“小内核 + 强扩展面”的终极形态：',
      ],
      bullets: [
        '**专用强类型 `emitXxx()` 通道**：`RunnerEmitEvent` 显式把 15 类高语义事件（`ToolCallEvent`、`ToolResultEvent`、`ContextEvent`、`BeforeProviderRequestEvent`、`CacheWarmingDecisionEvent`、`UserBashEvent`、`TurnEndEvent`、`AgentBeforeSettleEvent` 等）从泛型 `emit()` 剔除，强制走独立强类型分发方法，让扩展可以安全地短路拦截、改写请求头、接管 Bash 执行或自定义缓存预热。',
        '**17 个核心快捷键红线**：`RESERVED_KEYBINDINGS_FOR_EXTENSION_CONFLICTS` 锁定 `app.interrupt`、`app.exit`、`tui.input.submit` 等全局关键快捷键，且在 `buildBuiltinKeybindings()` 中保证保留动作不受遍历顺序影响，防止第三方扩展把用户锁死在终端里。',
        '**跨运行模式 `ExtensionUIContext`**：所有扩展调用的 `select` / `confirm` / `input` / `setWidget` / `setWorkingIndicator` 都面向统一接口编程，在交互 TUI、RPC 远程模式和无头 print 模式下自动切换实现，连阻塞状态都通过 `OSC 7501` 终端协议上报。',
      ],
    },
    {
      heading: '4. 2026.12 演进（T-09-E1）：Code Mode 按需工具发现与扩展用量入账 `pi.appendUsage()`',
      body: [
        '在旧版实现中，运行期工具变更虽然已经通过 `declareToolChanges` 避免回改第 0 条系统消息，但面对大量 MCP Server 或扩展工具时，把全部工具 Schema 直接铺进工具声明或 `mcp_servers` 列表仍然极易撑爆上下文；同时，扩展自己在后台调用子模型或子代理产生的 Token 消耗，缺乏统一入口计入会话统计。',
        '2026-12 上游通过 `4d1a0f0`（Code Mode 发现机制）与 `49e0b00`（`pi.appendUsage()` 扩展用量入账）补齐了这两块拼图（源码核验提交 `10724db`）：',
      ],
      bullets: [
        '**Code Mode 固定工具描述 + 命名空间索引 + `api()` 按需展开（`4d1a0f0`）：** `codemode` 工具自身描述收窄为固定精简文本，`codemode.inlineBudget` 默认为 `0`，MCP Server 默认暴露级别为 `exposure: "codemode"`（共 `codemode` / `deferred` / `direct` / `hidden` 四档）。可被脚本调用的工具（含延迟工具与已连 MCP Server 摘要）不再全量内联 Schema，而是以「工具名 + 每命名空间一行」汇总到 `codemode` 段落；脚本运行期通过 `api()` / `describeNamespace()` 按需查询细节（`pi.getAllTools()` 补充上报 `outputSchema` 支撑声明渲染）。',
        '**提示前缀保持 ≠ 实际缓存命中：** 对照两轮相同工具集与第三轮新增工具的行为：前两轮因 `codemode` 描述固定、命名空间集合稳定，提示前缀得以保持不变；第三轮新增工具时，前缀或增量声明才会发生变动。需要明确区分**本地前缀字节稳定**与**服务端实际 KV-Cache 命中**——前者是后者的必要条件，实际命中仍受服务端 TTL、路由与计费策略约束。',
        '**扩展显式用量入账 `pi.appendUsage()`（`49e0b00`）：** 扩展通过 `pi.appendUsage({ kind, provider, model, usage, note })` 经 `SessionManager.appendUsage()` 追加一条 `UsageEntry`（`type: "usage"`）。该条目挂载在会话树中并按 `(provider, model)` 归属计入会话总计与按模型统计，但明确**不参与 LLM 上下文构建**，既能准确统计子任务/缓存预热开销，又不污染对话历史。',
      ],
      callout: {
        type: 'warning',
        title: '账本边界',
        content:
          '`SessionManager.appendUsage()` 维护的是本地会话账本统计，依赖扩展上报的 `Usage` 字段，不等同于模型服务商最终结算账单；以上结论基于上游 `4d1a0f0`、`49e0b00` 与 `agent-session.ts` / `session-manager.ts` 源码核验。',
      },
    },
  ],
  invariants: [
    '`agentLoopContinue()` 强制校验上下文非空且最后一条消息不能是 `assistant` 角色，防止重试续跑时发出非法双连续助手消息被模型拒收。',
    '`prepareNextTurn()` 后二次轮询 `getSteeringMessages()` 仅在 `pendingMessages.length === 0` 时执行，严格守住 `one-at-a-time` 队列模式单轮只交付一条插话的语义。',
    '核心保留快捷键的 `restrictOverride: true` 优先级高于同键位的普通内置动作，确保扩展无论加载顺序如何都无法劫持中断/退出热键。',
    '`ExtensionRunner` 将扩展工具适配与工具拦截彻底分离：`wrapper.ts` 只注入上下文，所有安全审批与结果改写都统一走 `agent-core` 钩子，避免内置工具与扩展工具出现双套拦截逻辑。',
  ],
  crossRepoCompare: [
    {
      repo: 'anomalyco/opencode',
      approach: 'Effect 纤维 + SQLite 持久事件总线 + `SessionInbox` + 独立 Rust `process-daemon` 的全栈重型架构',
      tradeoff: 'OpenCode 在多端并发、崩溃恢复和企业托管策略上更完备；Pi 则是零数据库强绑定、单次即可读透内核的极简架构，二次开发与自写扩展的门槛低了一个数量级。',
    },
    {
      repo: 'openai/codex',
      approach: 'Rust 高性能单二进制内核 + 双向 JSON-RPC `app-server` + OS 原生内核沙箱',
      tradeoff: 'Codex 胜在 Rust 内存安全、沙箱硬隔离与大规模生产吞吐；Pi 胜在 TypeScript 扩展生态的极致可塑性（连提示词、缓存预热、工具集、TUI 组件都能由扩展热改）。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: '17641b3',
      url: 'https://github.com/badlogic/pi-mono/commit/17641b3082a01a55ce03cc9b3096b8aa70a0928a',
      change: '首次建立 Pi (`pi-mono`) 极简内核与扩展系统源码拆解：覆盖双层循环、双队列、动态工具增量声明与 ExtensionRunner 钩子架构。',
    },
    {
      date: '2026.12.09',
      ref: '4d1a0f0 / 49e0b00',
      url: 'https://github.com/earendil-works/pi/commit/4d1a0f0fa4e9ecec85faea66b16ece3cda8914f9',
      change:
        '【T-09-E1 演进】Code Mode 收窄为固定精简描述（`inlineBudget` 默认 `0`，MCP 默认 `exposure: "codemode"`），仅列出命名空间摘要并由脚本经 `api()` 按需展开，区分前缀保持与实际缓存命中；新增 `pi.appendUsage()` 追加不进入上下文的 `UsageEntry`，将扩展子任务用量计入会话与按模型账本（非服务商账单）。',
    },
  ],
  engineeringChecklist: [
    '把 Agent 主循环拆成“工具+插话内循环”和“排队追问外循环”，并在上下文边界用 `convertToLlm` 隔离内部扩展消息与模型协议消息。',
    '运行期动态增删工具时，不要修改第 0 条系统消息，改为在消息流中追加增量工具变更声明以保住 Prompt Cache。',
    '设计插件/扩展系统时，将工具包装（注入上下文）与工具拦截（权限/改写）解耦到同一套 core 钩子，避免内置工具和第三方工具行为分裂。',
    '给交互式 Agent 的快捷键系统划定不可覆写的保留清单（中断、退出、提交），防止插件冲突导致用户无法接管控制权。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'tools-and-mcp', 'full-nano-codex'],
  relatedArticleIds: ['anthropic-building-effective-agents', 'openai-unrolling-codex'],
};

export default teardown;
