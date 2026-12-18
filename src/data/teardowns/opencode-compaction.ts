import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opencode-compaction',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript',
  subsystem: 'compaction',
  commitSha: 'd916b9a71b96bc1228586c0efe189ced59dc0bfe',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'anomalyco/opencode 上下文压缩：怎么既省缓存钱，又能在爆窗/超大图时体面自救？',
  subtitle: '看 OpenCode 如何把大日志存文件、趁缓存还热提前算好摘要、爆窗时五级温和瘦身，还不忘掉后台任务',
  difficulty: '专家',
  readMinutes: 10,
  oneLiner:
    '很多 Agent 一压缩就把昂贵的 Prompt Cache 打碎，或者直接一刀砍掉半截历史导致上下文错乱。OpenCode 从入口到爆窗建了四道防线：**超大工具输出先存盘**、**趁缓存还热在后台预计算但不提前替换**、**压缩后顺带记住谁还在后台干活**、**真爆窗或图片太大时按五级温和瘦身且不动已存历史**。',
  keyFindings: [
    '**算好了也不急着换，专为了保住 Prompt Cache**：快到上限前（还剩 60k token）在后台提前算摘要，但前提是服务端缓存还热着（剩 30 秒以上寿命）；算完先存着不立刻替换，免得提前改写前缀毁掉当前缓存，真撞线时再瞬时切换。',
    '**爆窗不“一刀切”，而是五级温和瘦身**：真塞不下时，按轮次从最旧往最新逐级压缩——先剪旧工具输出 → 再去掉工具输出 → 再只留用户说的话 → 最后才省略整轮，且**最新一轮永远不删**。',
    '**大日志不直接糊进上下文，截断还防中文/Emoji 乱码**：工具输出超 2,000 行或 50 KiB 就全文存进本地文件，只把头尾和路径给模型；截断时用 `Intl.Segmenter` 按字素簇对齐，绝不把一个 Emoji 或多字节字符劈成乱码。',
  ],
  storyGuide: {
    scenario:
      '用 **OpenCode** 长时间写代码时，一次测试报错可能吐出几万行日志，加上几十轮来回修改，上下文窗口很快就会被塞满，而且模型厂商的 Prompt Cache（前缀缓存）对费用和速度影响巨大。',
    problem:
      '怎么压缩历史才能既不把昂贵的 Prompt Cache 提前打碎、不让大日志瞬间撑爆窗口，又能在真的超长或塞进超大图片时体面自救，还不会把正在后台跑的任务忘干净？',
    options: [
      {
        name: '方案 A：快满时立刻摘要并替换历史',
        how: '达到阈值马上总结并替换旧消息。',
        pros: '实现简单直接。',
        cons: '一替换就立刻打碎服务端 Prompt Cache，接下来几轮全按原价重算；大日志进窗前也没拦截。',
      },
      {
        name: '方案 B：爆窗直接报错让用户开新对话',
        how: '不做复杂降级，超长直接提示用户手动重开。',
        pros: '零维护成本。',
        cons: '大任务干到一半被迫重来，体验极差。',
      },
      {
        name: '方案 C：入口大输出存盘 + 护缓存预计算 + 五级温和瘦身',
        how: '大日志先落盘只给头尾；趁缓存还热提前算好摘要先存着不换；真爆窗时按五级由轻到重瘦身。',
        pros: '最大化保住 Prompt Cache 省钱提速、切换零卡顿、爆窗自救绝不丢最新一轮。',
        cons: '压缩状态机链路较长，需要同时照看后台任务快照与多模态超大图片。',
        chosen: true,
      },
    ],
    whyThis:
      '在真实编程场景里，Prompt Cache 命中率直接决定成本和响应速度。OpenCode 选择**把缓存保护写进压缩时机里**，并把入口限流、后台预算和爆窗降级连成四道防线。',
    solutionSteps: [
      '**入口先把大日志存盘**：工具输出超 2,000 行或 50 KiB 直接落本地文件，只给模型看头尾和路径，按字素簇截断防中文/Emoji 乱码。',
      '**趁缓存还热预计算，但先按兵不动**：快满窗且缓存还剩 30 秒以上寿命时，后台提前算好摘要暂存，绝不提前改写前缀毁缓存。',
      '**压缩时顺手记下后台活**：把还在跑的子代理和后台命令写进检查点，防止模型压缩完“失忆”。',
      '**真爆窗走五级温和瘦身**：只动发出去的副本、不动已存历史，从最旧轮次逐级减重，永远保住最新一轮。',
    ],
  },
  sourceFiles: [
    {
      path: 'packages/core/src/session/compaction.ts',
      symbol: 'SessionCompaction.compact / precompute / usePrecomputed / summarize / compactNatively / deliver / flattenAndDropOldest',
      role: '核心压缩引擎（1,317 行）：护缓存预计算、结构化 7 段摘要 + 1 次 NUDGE 纠偏、原生端点/触发器压缩、五级渐进文本降解与溢出退避',
    },
    {
      path: 'packages/core/src/session/compaction-subagents.ts',
      symbol: 'SessionCompactionSubagents.collect / format',
      role: '压缩时快照直属非归档子代理状态（最多 20 个，含最多 10 个空闲），渲染 `<subagents>` 块写入持久检查点',
    },
    {
      path: 'packages/core/src/session/compaction-background.ts',
      symbol: 'SessionCompactionBackground.collect / format',
      role: '压缩时快照当前会话正在运行的 shell/codemode/media 后台任务（最多 20 个，命令截断至 200 字符），渲染 `<background-work>` 块',
    },
    {
      path: 'packages/core/src/tool-output.ts',
      symbol: 'ToolOutput.truncate / byteBoundary / Cleanup',
      role: '工具输出双阈值（2,000 行 / 50 KiB）字素安全截断、落盘 `tool_<id>` 与 `Queue.sliding(1)` 按需 7 天过期清理',
    },
    {
      id: 'opencode-idle-compaction-flag',
      commitSha: 'fed8fefe1394ee2724a5c50df4a4aa962b38e2cb',
      path: 'packages/core/src/session/compaction.ts',
      symbol: 'CACHE_MARGIN',
      lines: [190, 210],
      role: '演进（fed8fefe）：定义缓存寿命（`CACHE_LIFETIME`）、安全余量（`CACHE_MARGIN`）与预计算提前量（`PRECOMPUTE_LEAD`），并在 `flags.enabled("idle_compaction")` 门控下按缓存冷热决定预计算摘要何时生效。',
    },
    {
      id: 'test-opencode-idle-compaction',
      commitSha: 'fed8fefe1394ee2724a5c50df4a4aa962b38e2cb',
      path: 'packages/core/test/session-compaction.test.ts',
      symbol: 'idle compaction requires the experimental flag',
      lines: [1493, 1520],
      role: '演进（fed8fefe）：验证 `idle_compaction` 需显式开启实验标志，并对照缓存仍热时等待、缓存转冷且摘要就绪时切换以及摘要失败时保前台路径。',
    },
    {
      id: 'opencode-goal-prefix-plugin',
      commitSha: 'c3b515ee8d5552aac1ceac1e017546eb01797493',
      path: 'packages/core/src/plugin/goal.ts',
      symbol: 'WAIT_LIMIT',
      lines: [22, 50],
      role: '演进（c3b515ee）：Goal 插件独立维护按会话存储的目标状态与 verdict 机（`done`/`continue`/`blocked`/`paused`/`wait`），在压缩重建上下文与暂停/恢复间保持同一目标提示语前缀与持久状态分离。',
    },
    {
      id: 'test-opencode-goal-pause-resume',
      commitSha: 'c3b515ee8d5552aac1ceac1e017546eb01797493',
      path: 'packages/core/test/plugin/goal.test.ts',
      symbol: 'drops a stale',
      lines: [305, 335],
      role: '演进（c3b515ee）：对照 Goal 暂停、排队恢复及取消时的持久状态与过时评审结果丢弃，确保压缩重建与暂停恢复不串状态。',
    },
  ],
  diagramTitle: 'anomalyco/opencode · 护缓存预计算与五级渐进压缩管线（commit d916b9a）',
  diagramCaption:
    '前端 ToolOutput 先把大输出落盘控体量；临近阈值且 Prompt Cache 仍温热时后台预算摘要并暂存；到达 ceiling 后优先瞬时复用预计算结果，遇超窗再走五级按轮次渐进降解与四档退避。',
  diagramSvg: `<svg viewBox="0 0 820 330" width="820" height="330" role="img" aria-label="OpenCode 上下文压缩与工具输出落盘管线">
  <defs>
    <marker id="oc-cmp-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="oc-cmp-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
    <marker id="oc-cmp-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--warn-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="302" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">anomalyco/opencode · ToolOutput Spill + Cache-Aware Precompute + 5-Level Degradation</text>

  <!-- Layer 1: ToolOutput -->
  <rect x="34" y="58" width="210" height="114" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="139" y="80" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="700">1. ToolOutput 入口控流</text>
  <text x="139" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">阈值：2,000 行 / 50 KiB</text>
  <text x="139" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">Intl.Segmenter 字素边界截断</text>
  <text x="139" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">全文落盘 tool_&lt;id&gt; (7d TTL)</text>
  <text x="139" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">无文件时清理定时器自动休眠</text>

  <line x1="244" y1="114" x2="284" y2="114" stroke="var(--accent)" stroke-width="2" marker-end="url(#oc-cmp-accent)" />

  <!-- Layer 2: Background Precompute -->
  <rect x="290" y="58" width="234" height="114" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="407" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">2. 护缓存后台预计算</text>
  <text x="407" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">距 ceiling ≤ 60k tokens 触发</text>
  <text x="407" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">仅当 cache 余量 &gt; 30s 才启动</text>
  <text x="407" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">暂存不提前替换，保主循环缓存</text>
  <text x="407" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">失败 ≥ 2 次停算；尾巴超 40% 废弃</text>

  <line x1="524" y1="114" x2="564" y2="114" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#oc-cmp-ok)" />

  <!-- Layer 3: Checkpoint Install -->
  <rect x="570" y="58" width="216" height="114" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="678" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">3. 检查点组装与双引擎</text>
  <text x="678" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">Native (trigger / endpoint) 优先</text>
  <text x="678" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">或 7 段模板摘要 + 1 次 NUDGE</text>
  <text x="678" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">保留最新 15k tokens 原文尾巴</text>
  <text x="678" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">固化 &lt;subagents&gt; + &lt;background-work&gt;</text>

  <!-- Layer 4: Progressive Degradation -->
  <rect x="34" y="194" width="752" height="104" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="218" fill="var(--warn-text)" font-size="12.5" font-weight="700">4. 超窗与 Payload 过大自救：五级按轮次渐进降解 + 四档退避（deliver &amp; flattenAndDropOldest）</text>
  <text x="52" y="240" fill="var(--text-secondary)" font-size="11.5">• payload-too-large（多由内联图片/PDF引起）：先剥离媒体转纯文本重发，且不计入退避次数</text>
  <text x="52" y="260" fill="var(--text-secondary)" font-size="11.5">• 五级逐轮降解：0 全文 → 1 截断工具输出(2k) → 2 去输出且截断入参 → 3 仅用户消息 → 4 整轮省略（最新一轮永不省）</text>
  <text x="52" y="280" fill="var(--text-secondary)" font-size="11.5">• 若服务端仍报 context overflow：以首次被拒估算为基线依次按 85% → 70% → 50% → 35% 重新降解，四次后明确失败</text>
</svg>`,
  sections: [
    {
      heading: '1. 为什么要“算好了摘要也不立刻替换”？账单经济学',
      body: [
        '大模型有个隐藏成本：只要前缀保持不变，Prompt Cache 能省掉高达 90% 的输入费用；一旦提前把前半段替换成摘要，剩下的几轮全变冷启动，反而更贵。',
        'OpenCode 的做法非常精明：离上限还剩 60k token 且**确认服务端缓存还没过期（剩余寿命 > 30s）**时，趁热在后台把摘要算好存起来，但**绝不提前替换当前上下文**。等真正撞上限时，只要后面新聊的尾巴没超过 40% 预算，立刻把这份现成摘要瞬时切上去，既省钱又不卡顿。',
      ],
    },
    {
      heading: '2. 压缩最怕“失忆”：7 段模板 + 记住后台还有谁在干活',
      body: [
        '写摘要最常见两个翻车点：一是模型自由发挥漏掉关键进度，二是压缩完忘了自己刚才派出去的后台编译或子代理。OpenCode 的应对很直接：',
      ],
      bullets: [
        '**7 段固定模板 + 最多提醒一次**：强制摘要包含目标、需求、决策、当前进展、下一步、关键文件等 7 段；如果模型没按格式写，只发一次 `NUDGE` 提醒重来，再不行就明确报错不死循环；若供应商支持原生加密压缩（Native），优先走原生。',
        '**把后台活儿写进检查点**：压缩那一刻，顺手把当前直属子代理列表和正在跑的后台命令/脚本快照成 `<subagents>` 与 `<background-work>` 块塞进检查点，压缩完醒来照样记得“谁还在后台干活”。',
      ],
    },
    {
      heading: '3. 塞不下、图片太大、音频太多怎么办？五级瘦身 + 三路分流自救',
      body: [
        '遇到超大日志、多模态图片/音视频或者真爆窗时，OpenCode 按“先入口控流 → 再临时瘦身出站请求 → 绝不破坏已存历史”的原则处理（2026.12 演进细节见底部日志）：',
      ],
      bullets: [
        '**入口先截断存盘**：单条工具输出超 2,000 行或 50 KiB 直接落盘保存 7 天，只把摘要和路径给模型，并用字素级边界对齐防止劈烂中文和 Emoji。',
        '**三类服务端拒收分开救**：发给模型时如果被拒，代码明确区分「媒体数量超限（`media-limit`）」「请求体积过大（`payload-too-large`）」和「上下文溢出（`context-overflow`）」。前两种先仅对**这一次出站请求**剥离音视频/图片转纯文本重发（数据库里的原始历史分毫不改）；真溢出再按五级从最旧轮次逐步瘦身，并按 85% → 70% → 50% → 35% 最多退避 4 次，保住最新一轮不删。',
        '**新增只读上下文诊断视图**：支持估算内联音视频占比并提供只读的上下文内容索引，方便排查到底是谁把窗口撑爆了（注意：估算值不是服务商账单，索引也不是完整抓包）。',
      ],
    },
    {
      heading: '4. 2026.12 演进（fed8fefe）：缓存快过期时预先做摘要，下一次请求何时才会用？',
      body: [
        '在提交 `fed8fefe` 中，OpenCode 进一步明确了空闲预压缩（`idle_compaction`）的启用条件与切换时机：预计算必须先通过 `flags.enabled("idle_compaction")` 显式实验开关（后续提交亦维持其为显式开启而非默认全量启用），并依赖 `CACHE_LIFETIME`（默认 5 分钟）与 `CACHE_MARGIN`（30 秒）判断缓存是否仍温热。',
        '当缓存仍热时，系统继续沿用当前未压缩前缀以保护缓存命中（`a background summary waits for a response whose prompt is still cached`）；只有当缓存已经转冷且后台摘要就绪时，下一次请求才会切换采用预计算摘要；若预计算失败（超过 `PRECOMPUTE_MAX_FAILURES = 2`），仍保留完整前台路径不破坏会话（静态核验，未接真实供应商缓存，也不把 5 分钟阈值当成所有模型的通用公约）。',
      ],
      evidence: ['opencode-idle-compaction-flag', 'test-opencode-idle-compaction'],
    },
    {
      heading: '5. 2026.12 演进（c3b515ee）：压缩重建上下文时，同一 Goal 提示前缀能留住吗？',
      body: [
        '在提交 `c3b515ee` 中，OpenCode 的 `plugin/goal.ts` 将会话级 Goal 状态独立存于插件命名空间（`PREFIX = "session:"`，子会话与 fork 不继承），并把“发给模型的 Goal 提示前缀”与“持久化的 Goal 运行状态（`paused`/`active` 及轮次计数）”拆开管理。',
        '压缩重建上下文或用户执行 `/goal pause` 再恢复时，系统保持同一 Goal 提示前缀的稳定性，同时丢弃暂停期间返回或过时的评审 verdict（`goal.test.ts` L305-335）。需要保持口径克制：提示前缀字节保持一致有助于缓存复用，但不等同于上游供应商缓存必然命中（静态核验，未接真实缓存）。',
      ],
      evidence: ['opencode-goal-prefix-plugin', 'test-opencode-goal-pause-resume'],
    },
  ],
  verification: {
    input: '固定提交 `fed8fefe`（`compaction.ts` / `session-compaction.test.ts`）与 `c3b515ee`（`plugin/goal.ts` / `goal.test.ts`）。',
    assertion: '`idle_compaction` 需显式实验开关开启且热缓存保留原前缀、冷缓存采用预计算摘要；Goal 压缩与暂停/恢复保持提示前缀并丢弃过时评审。',
    result: '本轮未在本地运行 OpenCode 测试套件；结论基于固定提交源码与单测静态核对，并通过 `npm run check:sources` 在线校验引用。',
    limit: '未运行本地测试，未接真实模型缓存，不把前缀一致等同于上游缓存必命中。',
  },
  invariants: [
    '后台预计算摘要在触发自动压缩前绝不提前替换当前上下文，保证活跃回合的 Prompt Cache 前缀稳定；缓存剩余寿命不足 `30s` 时不启动预计算。',
    '渐进文本降解必须保住最新一轮（`newest` exchange 永不进入 `OMITTED` 级），且优先保留上一次压缩的 `<summary>` 作为头部锚点。',
    '已存在 `metadata.truncated !== undefined` 的工具结果不会被 `ToolOutput.truncate` 二次截断；截断标记中若落盘失败（如 `ENOSPC`），保留首行系统错误提示而不是吞错崩溃。',
    '工具输出清理器采用 `Queue.sliding(1)` 按需唤醒：目录清空后挂起等待下次写入，不空转每小时定时轮询磁盘。',
  ],
  crossRepoCompare: [
    {
      repo: 'openai/codex',
      approach: '本地/远端 V2/Token-Budget 三引擎 + 投机式异步预压缩 + 持锁 `prefix + live suffix` 原子替换 + `HistoryItemGroup` 原子分组保护',
      tradeoff: 'Codex 支持在后台压缩完成后与中途新消息 `suffix` 原子拼合；OpenCode 则刻意在预计算时检查 Prompt Cache TTL 余量，且在溢出降级上提供了更精细的 5 级 Exchange 渐进降解与 `<subagents>`/`<background-work>` 持久快照。',
    },
    {
      repo: 'deepseek-ai/deepseek-harness',
      approach: '不可变事件日志 + `surfaceOp` 替换检查点 + 独立 `toolResultPruner` Unicode 码点剪枝',
      tradeoff: 'DeepSeek 的表层替换对审计重放非常优雅；OpenCode 的 `ToolOutput` 则直接用 `Intl.Segmenter` 做到字素簇级防乱码并配套 7 天文件化落盘，让模型可按需 `read` 完整日志。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'd916b9a',
      url: 'https://github.com/anomalyco/opencode/commit/d916b9a71b96bc1228586c0efe189ced59dc0bfe',
      change: '首次建立 OpenCode 上下文压缩与 ToolOutput 落盘源码拆解：覆盖护缓存预计算、五级渐进降解、Native 双机制、子代理/后台快照与字素安全截断。',
    },
    {
      date: '2026.12.09',
      ref: '38432af / a099236 / #68429',
      url: 'https://github.com/anomalyco/opencode/commit/a0992364c5d033fb7130d35cc92cadebbbd6864c',
      change:
        '【T-06B-E1 演进】新增内联音视频估算常量（`VIDEO_BASE64_PER_TOKEN = 500` / `AUDIO_BASE64_PER_TOKEN = 650`）；`deliver()` 分开处理 `media-limit`、`payload-too-large` 与 `context-overflow`，先对出站请求剥离媒体（`asText = true`，不改已存历史）再按有限 `SHRINK_STEPS` 降级；新增实验性上下文只读用量估算与请求内容索引接口（非完整录包，非服务商账单）。',
    },
    {
      date: '2026.12.16',
      ref: 'fed8fefe',
      url: 'https://github.com/anomalyco/opencode/commit/fed8fefe1394ee2724a5c50df4a4aa962b38e2cb',
      change:
        '【T-06B-E2 演进】明确 `idle_compaction` 需显式实验开关开启，区分缓存仍热保留原前缀、缓存转冷采用预计算摘要与预计算失败回退前台路径（静态核验，未接真实缓存）。',
    },
    {
      date: '2026.12.18',
      ref: 'c3b515ee',
      url: 'https://github.com/anomalyco/opencode/commit/c3b515ee8d5552aac1ceac1e017546eb01797493',
      change:
        '【T-06B-E3 演进】`plugin/goal.ts` 在压缩重建与 Goal 暂停/恢复期间保持提示前缀与持久 Goal 状态分离并丢弃过时评审结论，不把前缀一致外推为缓存必命中（静态核验，未运行测试）。',
    },
  ],
  engineeringChecklist: [
    '做后台预压缩时务必校验 Prompt Cache 剩余 TTL：如果缓存已快过期，预压缩只会造成双重冷启动 prefill 账单。',
    '压缩检查点不能只总结对话文本，还应把活跃 Subagent 与后台 Shell 列表作为结构化块固化，避免压缩后模型重复启动或遗忘后台进程。',
    '遇到上下文溢出不要直接拦腰砍半历史，采用“先剪旧工具输出 → 去工具输出 → 仅留用户消息 → 最后才省略整轮”的分级降解，并守住最新一轮不删。',
    '工具输出截断同时设行数和字节双阈值，并用 `Intl.Segmenter` 保证不劈裂多字节 Emoji/字素簇，全文落盘并把路径回传给模型按需精读。',
  ],
  relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  relatedArticleIds: ['openai-responses-compaction', 'anthropic-context-engineering', 'deepseek-harness-compaction'],
};

export default teardown;
