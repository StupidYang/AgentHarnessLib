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
  title: 'Telegram Dictator 怎么把 Agent 关进 Linux 虚拟机，把密钥和桌面权限牢牢留在 macOS 宿主？',
  subtitle: '拆解 TelegramMessenger/Dictator：上游密钥绝不进 VM、宿主代理代鉴权与限流，以及弹窗等人类审批的密钥保险库',
  difficulty: '专家',
  readMinutes: 9,
  oneLiner:
    '直接在本机 macOS 上裸跑一个能执行 Shell 的 Agent，万一被提示词注入，一条命令就能偷走你的 `~/.ssh` 和 API Key。Telegram Dictator 的思路非常干脆：把 Hermes 运行时关进隔离的 Linux 虚拟机里，**所有上游模型密钥和 macOS 原生能力（日历、邮件、App）全留在宿主机 Swift 代理里**，VM 只能找宿主代理借路，既摸不到真密钥，也不能乱碰桌面文件。',
  keyFindings: [
    '**上游模型密钥永不进 VM，全部由宿主机代理代为鉴权**：VM 里的 Hermes 压根没有 ChatGPT OAuth Token 或 `llmKey`，所有推理请求都发给 macOS 宿主上的 `ProxyServer`，由宿主补上鉴权头、维护长连接预热，并在所有日志落盘前强制脱敏。',
    '**密钥保险库分“仅宿主可用”和“可导进 VM”，缺密钥就挂起弹窗等人类审批**：`SecretVault` 把 `TGCLOUD_TOKEN` 等核心凭据锁死在 `macOnly` 里绝不导出；如果 Agent 需要一个还没配好的密钥，线程会挂起（`NSCondition`）弹窗等用户在 macOS 界面录入或拒绝，录入后立刻刷新日志脱敏规则。',
    '**原生桌面工具走宿主白名单中介，后台记忆调用按每小时 240 次硬限流**：VM 不能直接操作 macOS 日历、Gmail 或本地 App，必须经宿主 `ToolRouter` 受控转发；同时宿主会自动识别无工具的后台记忆请求，加上每小时 240 次的滑动窗口限流，防止后台循环把额度刷穿。',
  ],
  storyGuide: {
    scenario:
      '**Telegram Dictator** 是 Telegram 开源的 macOS 桌面 AI 助手，底层直接复用了 Python 写的 Hermes Agent，同时希望 AI 既能敲 Shell 干活，又能帮你操作 macOS 日历、邮件和本地应用。',
    problem:
      '如果直接在你的 Mac 上裸跑一个有 Shell 权限的 Agent，一旦中了提示词注入，一条命令就能偷走 `~/.ssh`、浏览器 Cookie 和上游模型 API Key；后台自进化死循环还可能一夜之间把模型额度刷穿。',
    options: [
      {
        name: '方案 A：在 macOS 宿主机直接裸跑 Agent',
        how: '把 API Key 放进环境变量，直接本机跑 Hermes 并开放日历/邮件脚本。',
        pros: '部署最简单，调用本机能力零障碍。',
        cons: '完全没有硬件级隔离，提示词注入即可偷走全部密钥和本机隐私文件。',
      },
      {
        name: '方案 B：纯关进虚拟机断网，不给任何桌面能力',
        how: '把 Agent 锁死在无权限 Linux VM 里，彻底断开 macOS 生态。',
        pros: '安全性拉满。',
        cons: '没法帮你查日历、发邮件、操作本机 App，失去桌面助手的核心价值。',
      },
      {
        name: '方案 C：Linux VM 跑执行 + macOS 宿主 Swift 代理留密钥、做中介、加限流',
        how: 'Hermes 关在无密钥 Linux VM 里；所有模型鉴权、核心 `macOnly` 密钥和受控桌面工具全部收敛在宿主机 `ProxyServer`。',
        pros: '上游密钥永不进执行域、桌面能力按白名单受控开放、日志全脱敏、后台记忆硬限流。',
        cons: '需要维护一套宿主机 Swift 代理与 Linux VM 内存/磁盘管理。',
        chosen: true,
      },
    ],
    whyThis:
      '对桌面级自主 Agent 而言，最稳妥的安全边界就是**把“执行域”和“凭据/权限域”用虚拟机物理劈开**，只留一条可审计、可限流、可脱敏的宿主代理窄门。',
    solutionSteps: [
      '**上游模型密钥留在宿主机**：VM 里不放 ChatGPT OAuth 或 `llmKey`，所有请求发给宿主 `ProxyServer` 代为鉴权转发。',
      '**`SecretVault` 分级锁死 + 弹窗审批**：`TGCLOUD_TOKEN` 等 `macOnly` 密钥绝不进 VM；缺密钥时挂起线程弹窗等人类录入，录入即刻刷新日志脱敏表。',
      '**桌面工具全走宿主 `ToolRouter` 白名单**：日历、Gmail、本地 App、AppleScript 均由宿主代执行，VM 摸不到真机文件系统。',
      '**后台记忆调用硬限流 240 次/小时**：识别快速通道无工具记忆请求并套滑动窗口限流，防止后台失控烧钱。',
    ],
  },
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
    {
      id: 'sent-files-ledger',
      commitSha: 'e625d461e05da27cfc9bf5e1bccf80b2c70ebb73',
      path: 'Sources/HarnessCore/SentFiles.swift',
      symbol: 'SentFiles',
      lines: [4, 45],
      role: '演进（e625d461）：以 `chat|sha256` 为键的 600 秒滑动窗口已发送账本，仅在客户端确认实际发出后记录，避免把草稿/待确认当成已发送。',
    },
    {
      id: 'test-sent-files-pending',
      commitSha: 'e625d461e05da27cfc9bf5e1bccf80b2c70ebb73',
      path: 'Tests/HarnessCoreTests/SentFilesTests.swift',
      symbol: 'testPendingAndDeclinedFileSendsCanBeRetried',
      lines: [37, 56],
      role: '演进（e625d461）：对照 `awaiting_user: true`、`.failure("declined")` 与 `{"sent": ...}` 三种回执，验证草稿与拒绝均不落账且允许重试。',
    },
    {
      id: 'turn-interruption-checkpoint',
      commitSha: 'a39130d1150ed9d1f47126cf5bc56d0239a5439f',
      path: 'Sources/HarnessCore/TurnInterruption.swift',
      symbol: 'TurnCheckpoint',
      lines: [5, 101],
      role: '演进（a39130d1）：把断流拆分为“无工具可 `/retry`”与“已有工具只能 `/continue`”，并用 `CompletedCall.beforeContinuation` 匹配规范化 JSON 参数防重复写副作用。',
    },
    {
      id: 'test-turn-interruption-continue',
      commitSha: 'a39130d1150ed9d1f47126cf5bc56d0239a5439f',
      path: 'Tests/HarnessCoreTests/TurnInterruptionTests.swift',
      symbol: 'testReplayedTurnLeavesDiskWhenAToolRunsAndGetsOnlyAContinuation',
      lines: [58, 90],
      role: '演进（a39130d1）：验证工具已开始后断流不会盲目重放原请求，用户 `/continue` 复用同一 `X-Hermes-Session-Id` 并带上已完成工具清单。',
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
      heading: '1. 已经用了 Hermes，为什么还要外包一层 macOS 宿主 + Linux VM？',
      body: [
        '如果在你的 Mac 上直接裸跑一个能敲终端命令的 Agent，哪怕提示词里写了一百遍“别碰我的隐私”，只要遇到一次提示词注入，一条命令就能把 `~/.ssh`、浏览器 Cookie 和上游 API Key 全打包带走。',
        'Telegram Dictator 用 `Sources/HarnessCore/` 把桌面 Agent 劈成了物理隔离的两半——**脏活累活关在 Linux VM 里跑，密钥和真机权限死守在 macOS 宿主机上**：',
      ],
      bullets: [
        '**密钥留在宿主机，代理替 VM 去鉴权**：`ProxyServer.swift` 在 macOS 宿主机里管着 `ChatGPTAccount` 和 `llmKey`，负责 WebSocket 长连接预热和超时重试（首字节 45s、空闲 240s），所有日志落盘前强制过 `secrets.redact()` 脱敏。VM 里的 Hermes 只连宿主本地代理，压根摸不到真凭证。',
        '**后台记忆调用硬限流（每小时 240 次）**：宿主会自动识别走快速通道且不带工具的后台记忆请求，套上每小时 240 次的滑动窗口限流，防止后台自省陷入死循环把你的账单刷爆。',
        '**原生 macOS 能力全部经宿主白名单中介**：日历、Gmail、本地 App、AppleScript 和无服务器部署全挂在宿主 `ToolRouter` 上按白名单转发，VM 绝不直接持有 macOS 系统权限。',
      ],
    },
    {
      heading: '2. 宿主密钥保险库（`SecretVault`）：分级锁死、弹窗审批、实时脱敏',
      body: [
        '`SecretVault.swift` 解决了一个桌面 Agent 很现实的问题——哪些密钥绝对不能给 VM？Agent 临时缺某个 API Key 怎么办？',
      ],
      bullets: [
        '**`macOnly` 名单绝不进 VM**：像 `TGCLOUD_TOKEN` 这种核心密钥被硬编码锁死在 `macOnly` 集合里，永远只留在 macOS 宿主机，绝不会写进导出给 VM 的 `/home/hermes/.harness/secrets.env`。',
        '**缺密钥就挂起弹窗等人类审批**：当 Agent 申请一个还没配的密钥时，`request()` 会把申请理由截断到 300 字弹到 macOS 界面上，后台线程在 `NSCondition` 上原地等着——直到用户亲手录入、点拒绝或超时。',
        '**刚录入的新密钥立刻加入脱敏表**：每次写入或删除密钥，保险库都会同步重建脱敏规则（最短 6 字符），保证刚填进去的密钥下一秒也不会出现在代理日志里。',
      ],
      callout: {
        type: 'warning',
        title: '验证边界声明',
        content:
          '上述隔离机制均从 `Sources/HarnessCore/` Swift 源码逐行核验；由于当前环境为 Windows，Apple Virtualization.framework 下 Linux VM 的真实网卡隔离与磁盘挂载表现尚未在 macOS 实机运行验证。',
      },
    },
    {
      heading: '3. 2026.12 演进：配对私聊身份与公开入口的授权边界（`7ec9d374` / `998c8f1f`）',
      body: [
        '通过 Telegram Bot 与宿主通信时，旧版记忆工具和命令审批只认账号直连会话，导致用户在“已配对 Bot 的私聊或其话题（topics）”里调用 `list_memory` 报错、发起需审批命令被直接拒绝。2026-12 两笔提交统一厘清了身份边界：',
      ],
      bullets: [
        '**配对私聊及话题放行至所有者，公开入口继续硬拒绝**：`998c8f1f`（`#544`）让记忆工具识别已配对 Bot 的私聊与话题归属到所有者；`7ec9d374`（`#211`）让来自配对 Bot 私聊/话题的命令审批改为向配对所有者发出审批询问而非直接拒掉。**非配对用户、群聊、inline 与访客 Bot 会话仍一律拒绝**，绝不共用授权。注意：**把审批通知发给所有者 ≠ 命令已经获准**，仍需所有者显式批准。',
      ],
    },
    {
      heading: '4. 2026.12 演进（e625d461）：文件草稿交给客户端，什么时候才能记作已发送？',
      body: [
        '在宿主中介 `send_file` 动作时，客户端等待用户确认与真正发送成功之间可能相隔很久。如果草稿一交出去就记入防重账本，一旦用户取消或未点发送，后续重试就会被误拦。`SentFiles`（`Sources/HarnessCore/SentFiles.swift`）维护以 `chat|sha256` 为键、窗口 600 秒的发送账本，仅在收到客户端真实发送回执后才调用 `note()` 落账。',
        '`testPendingAndDeclinedFileSendsCanBeRetried` 做了三步对照：客户端返回 `{"drafted":"nick.html","awaiting_user":true}`（待用户操作）时 `sentFiles.earlier()` 为 `nil`；返回 `.failure("declined")`（用户拒绝）时依然为 `nil`；直到第三次返回 `{"sent":"nick.html"}` 才真正落账并阻止 600 秒内向同一目标重复投递（`app.handled.count == 3`）。',
      ],
      evidence: ['sent-files-ledger', 'test-sent-files-pending'],
    },
    {
      heading: '5. 2026.12 演进（a39130d1）：断流后什么时候可以重放，什么时候只能让用户 `/continue`？',
      body: [
        '模型流式响应半途断线（如 `Socket is not connected`）时，如果一股脑自动重放原始用户请求，已经执行完的 `write_file` 或 `send_file` 就会被重复触发。`TurnInterruption.swift`（`a39130d1`）把断流分成两种明确状态：断流前还没有任何工具开始执行时，`canContinue` 为 `false`，提示用户 `/retry`；一旦 `TurnCheckpoint.note()` 记录过工具进度，原回合即视为终态且**不再自动重放原请求**，`line` 卡片返回 `action: "continue"`。',
        '用户发出 `/continue` 后，Dictator 复用同一个 `X-Hermes-Session-Id`，把 `TurnCheckpoint.instruction` 注入给模型（明确列出已完成工具、禁止重复写入与发送），同时由 `CompletedCall.beforeContinuation()` 对历史已完成的有副作用调用做键排序规范化比对（排除只读内置工具），防止新一轮模型换了 `call_id` 或打乱 JSON 键序重复执行。`TurnInterruptionTests.swift` 在本机假 Hermes 服务端上验证了该续跑链路（Windows 环境下未运行 macOS XCTest，亦未验证线上真实模型）。',
      ],
      evidence: ['turn-interruption-checkpoint', 'test-turn-interruption-continue'],
    },
  ],
  verification: {
    input: '固定提交 `e625d461`（`SentFiles.swift` / `SentFilesTests.swift`）与 `a39130d1`（`TurnInterruption.swift` / `TurnInterruptionTests.swift`）。',
    assertion: '`SentFiles` 仅对客户端真实 `sent` 回执落账，草稿与拒绝可重试；工具开始后断流不盲重放原请求，用户 `/continue` 复用同会话并按规范化参数防重。',
    result: '当前为 Windows 环境，未运行 macOS XCTest；结论基于固定提交 Swift 源码与单测静态核对，并通过 `npm run check:sources` 在线校验引用。',
    limit: '未在 macOS 实机运行 XCTest，亦未验证真实线上模型与 Apple Virtualization.framework 运行时表现。',
  },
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
    {
      date: '2026.12.15',
      ref: '7ec9d374 / 998c8f1f (#211/#544)',
      url: 'https://github.com/TelegramMessenger/Dictator/commit/7ec9d374cf0b20843220749f5ad7210a19525796',
      change:
        '【T-23-E1 演进】已配对 Bot 的私聊及话题可解析到所有者用于记忆访问与发起命令审批询问；非配对用户、群聊、inline 与访客入口继续拒绝，且审批通知送达所有者不等同于命令获准（基于 Swift 源码与单测静态核验）。',
    },
    {
      date: '2026.12.15',
      ref: 'e625d461',
      url: 'https://github.com/TelegramMessenger/Dictator/commit/e625d461e05da27cfc9bf5e1bccf80b2c70ebb73',
      change:
        '【T-23-E2 演进】`SentFiles` 仅在客户端返回真实 `sent` 回执时才写入 600s 防重账本；`awaiting_user` 草稿与 `declined` 拒绝均不落账，允许后续重试（Windows 环境静态核验，未运行 macOS XCTest）。',
    },
    {
      date: '2026.12.17',
      ref: 'a39130d1',
      url: 'https://github.com/TelegramMessenger/Dictator/commit/a39130d1150ed9d1f47126cf5bc56d0239a5439f',
      change:
        '【T-23-E3 演进】`TurnInterruption`/`TurnCheckpoint`/`CompletedCall` 按“是否已有工具开始执行”区分 `/retry` 与 `/continue`，保留已完成工作并在同会话续跑时按规范化参数阻止重复副作用（静态核验，未运行 macOS XCTest 与线上模型）。',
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
