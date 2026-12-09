import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'telegram-dictator-host-vm',
  repo: 'TelegramMessenger/Dictator',
  repoUrl: 'https://github.com/TelegramMessenger/Dictator',
  language: 'Swift',
  subsystem: 'sandbox',
  commitSha: '9a2a5804d6f39a389fe42498000cf7a55581baa7',
  analyzedDate: '2026.12',
  sortOrder: 20261209,
  title: 'TelegramMessenger/Dictator 宿主-VM 代理边界深拆：密钥留宿、代理代鉴与 macOS 工具中介',
  subtitle: '直读 Sources/HarnessCore/{ProxyServer,SecretVault}.swift：看 Telegram 如何在复用 Hermes 运行时的同时，用 macOS 宿主代理 + Linux VM 画出清晰的权限与凭据隔离边界',
  difficulty: '专家',
  readMinutes: 10,
  oneLiner:
    'Telegram Dictator 不把上游模型密钥或无限制 macOS 权限放进 Agent 容器，而是把 Hermes 运行时关在隔离 Linux VM 里，所有模型请求与原生 macOS 能力都经宿主机 Swift `ProxyServer` 中转：上游 OAuth/API 凭据留在宿主、`SecretVault` 强制标注 `macOnly` 密钥并做日志脱敏，宿主还对后台记忆调用限流（240 次/小时）并中介日历/邮件/App 等受控工具。',
  keyFindings: [
    '**上游凭据永不进 VM（`ProxyServer.swift`）**：Linux VM 内的 Hermes 运行时不直接持有上游 ChatGPT OAuth Token 或 `llmKey`，而是把推理请求发往 macOS 宿主 `ProxyServer`；宿主在 `ProxyServer` 内调用 `chatGPT.accessToken()` 附带鉴权头、维护 `ChatGPTSockets` 长连接预热与 `x-codex-turn-state`（900 秒 TTL、最多保留 200 条会话），并对所有代理日志执行 `secrets.redact()` 脱敏。',
    '**宿主 `SecretVault` 分级管控与阻塞式人工审批（`SecretVault.swift`）**：定义 `macOnly: Set<String> = ["TGCLOUD_TOKEN"]` 硬隔离仅宿主机可用的核心密钥；VM 内所需凭据以环境变量文件导出到 `/home/hermes/.harness/secrets.env`；缺失密钥时 `SecretVault.request()` 用 `NSCondition` 挂起等待用户在 macOS 界面录入或拒绝，录入即刻 `broadcast()` 唤醒并刷新 5 秒内存缓存与脱敏模式表（`SecretRedactionPatterns`）。',
    '**受控 macOS 工具中介与后台记忆限流**：VM 无法直接操作宿主机文件系统或 macOS 应用，必须经 `ProxyServer` 挂载的 `ToolRouter` 调用 `MacMCPServers`、`MacAppTools`、`MacCalendarTools`、`GmailConnector`、`MacScriptBroker` 与 `ServerlessDeployProxy`；同时宿主通过 `isBackgroundMemoryCall()` 识别快速通道无工具记忆请求，施加 `memoryCallsPerHour = 240` 滑动窗口限流防止后台失控刷额度。',
  ],
  sourceFiles: [
    {
      path: 'Sources/HarnessCore/ProxyServer.swift',
      symbol: 'ProxyServer / keepChatGPTWarm / isBackgroundMemoryCall / memoryCallsPerHour (240) / turnState / redactedText',
      role: 'macOS 宿主模型与工具代理：代持上游鉴权、WebSocket 预热、`x-codex-turn-state` 维护、后台记忆调用限流与原生 macOS 工具路由',
    },
    {
      path: 'Sources/HarnessCore/SecretVault.swift',
      symbol: 'SecretVault / macOnly / envPath / request / isValidName / SecretRedactionPatterns',
      role: '宿主密钥保险库：区分 `macOnly` 与导出至 VM 的密钥、基于 `NSCondition` 的用户审批等待队列、5s 缓存与全量脱敏模式构建',
    },
    {
      path: 'Sources/HarnessCore/VMStorage.swift',
      symbol: 'VMStorage',
      role: 'Linux VM 磁盘镜像与持久存储管理（宿主侧负责 VM 生命周期，与 VM 内 Hermes 运行时解耦）',
    },
    {
      path: 'Sources/HarnessCore/VMMemoryReclaim.swift',
      symbol: 'VMMemoryReclaim',
      role: 'macOS 宿主机对 Linux VM 的内存回收调度，避免长驻 Agent VM 挤占桌面内存',
    },
  ],
  diagramTitle: 'TelegramMessenger/Dictator · macOS 宿主代理 + Linux VM 凭据与权限边界（commit 9a2a580）',
  diagramCaption:
    'Hermes 运行时与所有不受信任的命令执行被隔离在 Linux VM 内；上游模型认证、macOnly 密钥、速率限制与 macOS 原生工具全部收敛在宿主机 Swift ProxyServer。',
  diagramSvg: `<svg viewBox="0 0 820 326" width="820" height="326" role="img" aria-label="Telegram Dictator 宿主代理与 Linux VM 隔离边界">
  <defs>
    <marker id="dc-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="dc-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="298" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">TelegramMessenger/Dictator · macOS Host Proxy + SecretVault + Isolated Linux VM</text>

  <!-- Left: Linux VM -->
  <rect x="34" y="58" width="216" height="122" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="142" y="80" text-anchor="middle" fill="var(--warn-text)" font-size="12.5" font-weight="800">1. Linux VM (非信任执行域)</text>
  <text x="142" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">运行 Hermes Agent 运行时</text>
  <text x="142" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">无上游 LLM/ChatGPT 密钥</text>
  <text x="142" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">仅可见非 macOnly secrets.env</text>
  <text x="142" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">独立磁盘 + VMMemoryReclaim</text>

  <line x1="250" y1="118" x2="286" y2="118" stroke="var(--accent)" stroke-width="2" marker-end="url(#dc-accent)" />

  <!-- Middle: macOS Host ProxyServer -->
  <rect x="292" y="58" width="246" height="122" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="415" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">2. macOS ProxyServer 边界</text>
  <text x="415" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">宿主注入 OAuth / llmKey 鉴权</text>
  <text x="415" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">后台记忆限流 240 次/小时</text>
  <text x="415" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">ToolRouter 中介 MacApps/MCP</text>
  <text x="415" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">日志全量经 SecretVault.redact</text>

  <line x1="538" y1="118" x2="574" y2="118" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#dc-ok)" />

  <!-- Right: SecretVault & Upstream -->
  <rect x="580" y="58" width="206" height="122" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="683" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">3. 宿主保险库与上游</text>
  <text x="683" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">SecretVault (macOnly 隔离)</text>
  <text x="683" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">NSCondition 人工审批录入</text>
  <text x="683" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">ChatGPTSockets 预热转发</text>
  <text x="683" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">受控调用日历/邮件/部署</text>

  <!-- Bottom: Proven vs Unverified Boundary -->
  <rect x="34" y="200" width="752" height="92" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="52" y="224" fill="var(--text)" font-size="12.5" font-weight="700">源码可证边界 vs 需本机 macOS 实测项</text>
  <text x="52" y="246" fill="var(--text-secondary)" font-size="11.5">• 源码已证：上游凭据驻留宿主、macOnly 集合隔离、ProxyServer 脱敏/限流/工具中介与 NSCondition 审批阻塞</text>
  <text x="52" y="266" fill="var(--text-secondary)" font-size="11.5">• 尚未在实机运行验证：Apple Virtualization.framework 真实网卡/共享目录隔离细则与完整 VM 冷启/内存回收实测表现</text>
</svg>`,
  sections: [
    {
      heading: '1. 复用 Hermes 运行时时，为什么还要套一层 macOS 宿主 + Linux VM？',
      body: [
        '如果直接在用户的 macOS 上裸跑一个拥有 shell 权限的 Agent（如 Hermes），哪怕做了应用层 Prompt 约束，一条恶意脚本依然能直接读走 `~/.ssh`、浏览器 Cookie 或上游 API Key。Telegram Dictator 的原创工程价值在于用 `Sources/HarnessCore/` 把“Agent 思考与执行（VM 内 Hermes）”与“身份凭据与桌面能力（macOS 宿主）”劈成两半：',
      ],
      bullets: [
        '**密钥留在宿主、代理代鉴上游**：`ProxyServer.swift` 在宿主机持有 `ChatGPTAccount` 与 `llmKey`，维护 WebSocket 预热（`ChatGPTSockets.prewarm`）与超时控制（首字节 45s、空闲 240s、最多 3 次尝试），并在日志落盘前强制调用 `secrets.redact()` 脱敏。VM 内的 Hermes 只跟宿主本地代理通信，根本拿不到上游凭证。',
        '**后台记忆调用硬限流**：`ProxyServer.isBackgroundMemoryCall()` 识别路由到 `AgentLane.fast.route` 且无 `tools` 字段的后台记忆请求，纳入 `memoryCalls = RateWindow(limit: 240, window: 3600)` 限流，防止后台自进化或记忆整理陷入死循环烧穿额度。',
        '**原生桌面工具收敛进宿主 `ToolRouter`**：日历（`MacCalendarTools` / `GoogleCalendarTools`）、邮件（`GmailConnector`）、macOS App 插件（`MacAppTools`）、AppleScript（`MacScriptBroker`）与无服务器部署（`ServerlessDeployProxy`）全部由宿主代理按白名单路由，VM 绝不直接持有 macOS 系统权限。',
      ],
    },
    {
      heading: '2. `SecretVault`：分级密钥、人工阻塞审批与脱敏模式同步',
      body: [
        '`Sources/HarnessCore/SecretVault.swift` 实现了一套简洁而扎实的宿主密钥保险库：',
      ],
      bullets: [
        '**`macOnly` 集合硬隔离**：例如 `TGCLOUD_TOKEN` 被列在 `SecretVault.macOnly` 中，永远只停留在 macOS 宿主机，绝不写入导出给 VM 的 `/home/hermes/.harness/secrets.env`。',
        '**命名规范与人工按需审批**：`isValidName()` 强制环境变量风格（`A-Z`/`0-9`/`_`，1–64 字符）；当 Agent 请求尚未配置的密钥时，`request(name, reason, wait: timeout)` 截断原因至 300 字推送给 macOS UI，并在 `NSCondition` 上循环等待直到用户录入（`set()`）或驳回（`dismiss()`）或超时。',
        '**脱敏模式即时刷新**：每次 `set()` / `remove()` 写入后同步重建 `SecretRedactionPatterns`（最小脱敏长度 6 字符），保证新录入的密钥立刻被 `ProxyServer` 日志脱敏覆盖。',
      ],
      callout: {
        type: 'warning',
        title: '验证边界声明',
        content:
          '以上所有隔离机制均已从 `Sources/HarnessCore/` Swift 源码逐行核验；由于当前环境为 Windows，Apple Virtualization.framework 下 Linux VM 的真实网络命名空间与磁盘挂载表现尚未在 macOS 实机运行验证。',
      },
    },
  ],
  invariants: [
    '上游 LLM / ChatGPT 认证凭据与 `SecretVault.macOnly` 密钥必须驻留在 macOS 宿主机，严禁暴露给 Linux VM 内的 Agent 进程。',
    '所有经 `ProxyServer` 输出到日志的文本必须经过 `SecretVault.redact()`，且密钥变更时必须同步刷新 `SecretRedactionPatterns`。',
    '后台快速通道记忆调用（`AgentLane.fast.route` 且无 `tools`）受每小时 `240` 次滑动窗口硬限流，防止后台循环耗尽上游配额。',
    '调试用本地 `AGENT_HARNESS_CHATGPT_BASE` 覆写仅在 `#if DEBUG` 且 `url.host == "127.0.0.1"` 时生效，生产构建强制锁定官方 `ChatGPTAccount.resource`。',
  ],
  crossRepoCompare: [
    {
      repo: 'openai/codex',
      approach: 'OS 内核级进程沙箱（macOS Seatbelt / Linux Bubblewrap+Seccomp）+ 托管网络代理白名单',
      tradeoff: 'Codex 无需启动完整 Linux VM，冷启开销极低；Dictator 用完整 Linux VM + macOS Swift 代理换取了更强的内核级隔离，并天然适配复用现成的 Python Hermes 运行时。',
    },
    {
      repo: 'NousResearch/hermes-agent',
      approach: '直接运行在宿主机或 Docker 内，靠应用层 `_redact_for_provider` 与工具审批守门',
      tradeoff: 'Dictator 正是把 Hermes 装进 Linux VM 并用 macOS 宿主 `ProxyServer` 补齐“零上游密钥落入执行域”和“受控 macOS 原生工具中介”两道硬件虚拟化边界。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.09',
      ref: '9a2a580',
      url: 'https://github.com/TelegramMessenger/Dictator/tree/9a2a5804d6f39a389fe42498000cf7a55581baa7/Sources/HarnessCore',
      change: '首次建立 Telegram Dictator 宿主-VM 代理边界源码拆解：覆盖 `ProxyServer` 代鉴/限流/脱敏、`SecretVault` 分级审批与宿主/VM/Hermes 三层边界划分。',
    },
  ],
  engineeringChecklist: [
    '在桌面端封装第三方 Agent 运行时时，把上游模型 API Key / OAuth Token 留在宿主机代理进程中，VM/容器内只配置指向宿主本地代理的无密钥端点。',
    '给密钥库明确区分“仅宿主可用（`macOnly`）”与“可注入沙箱”，并在任何代理日志落盘前用实时刷新的模式表做全量脱敏。',
    '在宿主代理层对无工具的后台记忆/自进化调用加独立速率限制（如 240 次/小时），防止后台任务失控刷爆账单。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'agent-loop-protocol'],
  relatedArticleIds: ['openai-unrolling-codex', 'anthropic-claude-code-best-practices'],
};

export default teardown;
