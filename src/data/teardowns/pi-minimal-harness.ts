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
  title: 'badlogic/pi-mono 极简内核：不到两层 while 循环，怎么做到比大框架还好改、还好扩展？',
  subtitle: '看 Pi 如何用“极简双层循环 + 按需展开工具 + 全生命周期插件钩子”把复杂性全部留给外围扩展',
  difficulty: '进阶',
  readMinutes: 8,
  oneLiner:
    '很多 Agent 框架光看目录就让人头大，Pi 却反其道而行之：内核就是一个**一眼能看穿的双层 `while` 循环**（内层跑工具和中途插话，外层跑排队追问），没有任何重型数据库绑定；真正花哨的命令、弹窗、工具热加载和压缩策略，全部做成可热插拔的 TypeScript 扩展。',
  keyFindings: [
    '**两层循环搞定全部交互节奏**：内层循环负责连续调工具并随时听用户中途插话纠偏（`steering`）；等内层干完准备停下时，外层循环再看一眼有没有排队的追问（`followUp`）。',
    '**边跑边加工具也不打碎缓存，工具太多还能按需展开**：运行期动态增删工具时不回改开头系统提示，而是追加增量声明；2026.12 进一步升级 Code Mode——默认不把海量 MCP 工具文档全塞进提示词，只给一张命名空间目录，脚本要用到谁再调用 `api()` 按需查文档。',
    '**小内核配强扩展面，连插件自己花的 Token 也能记账**：20+ 生命周期钩子让扩展可以自由改写请求、接管命令或自定义界面，同时锁死 17 个核心快捷键防止插件把用户锁死在终端里；扩展后台调模型花的 Token 也能通过 `pi.appendUsage()` 记进会话总账。',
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
      heading: '1. 为什么两层 `while` 循环就够扛住真实编程交互？',
      body: [
        '写一个能用的编码 Agent，其实核心就两件事：**干活中途允许用户插嘴纠偏**，以及**干完这一轮再接着处理排队的下一句**。Pi 的 `runLoop()` 直接用两层 `while` 表达这两件事：内层循环连续调工具 + 消费 `steering` 插话，外层循环等内层停了再去拿 `followUp` 追问。',
        '循环内部流转的是可扩展的 `AgentMessage`（随便塞 UI 卡片、分支摘要或自定义事件），只在真正发给大模型前的最后一刻才经 `convertToLlm` 翻译成标准消息格式，既干净又不束缚扩展生态。',
      ],
    },
    {
      heading: '2. 怎么做到“边跑边改工具”还不把上下文撑爆？',
      body: [
        'Pi 最受开发者喜欢的特点就是可玩性极高——Agent 自己就能在运行期热加载新工具。为了让这个能力在生产环境不爆账单，它做了两代优化（2026.12 演进见底部日志）：',
      ],
      bullets: [
        '**不改第 0 条系统提示**：运行期增删工具时，用 `declareToolChanges` 在消息流里追加增量变更，避免回改开头系统消息把整段 Prompt Cache 打碎。',
        '**Code Mode 按需查工具文档**：接了几十个 MCP 工具后，全塞进工具列表太占地方。现在 `codemode` 描述保持固定精简，默认只列一行一个命名空间摘要，脚本真要调用某个工具时再用 `api()` 按需查询参数定义（注意：保持本地提示前缀不变只是缓存命中的必要条件，不保证服务端一定命中缓存）。',
      ],
    },
    {
      heading: '3. 把整个 Coding Agent 变成可插拔“操作系统”',
      body: [
        'Pi 的 `ExtensionRunner` 把几乎所有关键节点都开放给了 TypeScript 插件：改写请求头、拦截工具调用、接管终端命令、甚至自定义界面弹窗（同一套 UI 接口自动适配终端 TUI、远程 RPC 和无头打印模式）。',
        '同时它也很克制地守住了两条安全与记账红线：一是锁定了中断、退出、提交等 **17 个核心快捷键**，防止插件冲突把用户关在终端里出不来；二是提供了 `pi.appendUsage()`，让插件后台调小模型或跑子任务花的 Token 也能记进会话账本和按模型统计（且不污染聊天历史；注意本地账本估算不等同于服务商最终账单）。',
      ],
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
