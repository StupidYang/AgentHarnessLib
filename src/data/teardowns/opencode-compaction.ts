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
  title: 'anomalyco/opencode 上下文压缩与工具落盘深拆：护缓存预计算、五级渐进降解与字素安全截断',
  subtitle: '直读 session/compaction*.ts 与 tool-output.ts：看 OpenCode 如何同时兼顾 Prompt Cache 命中率、超窗自救、后台任务记忆与零乱码文件化落盘',
  difficulty: '专家',
  readMinutes: 12,
  oneLiner:
    'OpenCode 的上下文治理由“前端工具输出双阈值落盘（`2,000 行 / 50 KiB` 字素边界截断）+ 后台护缓存预计算摘要（`60k` 提前量 + 缓存 TTL 余量检查）+ 五级渐进文本降解与四档退避重试 + 原生/摘要双引擎”四层构成，并在检查点中固化 `<subagents>` 与 `<background-work>` 防止压缩后“失忆”。',
  keyFindings: [
    '**护缓存后台预计算（Cache-Aware Precompute）**：当上下文距上限还剩 `PRECOMPUTE_LEAD = 60,000` tokens 时启动后台摘要 Fiber，但**前提是最新响应仍在 Prompt Cache TTL 内（`age <= ttl - 30s`）**且未切换模型；算完后**暂存不立刻替换**（避免提前改写前缀毁掉剩余步数的缓存），等到真正触发自动压缩且尾巴长度不超过 `40%` 预算时直接瞬时切换。',
    '**五级渐进降解 + 四档溢出退避**：当原文放不下或服务端拒收时，`flattenAndDropOldest()` 按轮次（Exchange）逐级从最旧往最新降解：`0 原文 → 1 截断工具输出(2k字) → 2 移除工具输出并截断入参 → 3 仅保留用户文本 → 4 整轮省略`，**所有轮次升完一级才升下一级，且最新一轮永不省略**；若仍被拒则按 `SHRINK_STEPS = [0.85, 0.7, 0.5, 0.35]` 退避重算。',
    '**字素簇安全的工具输出落盘（`ToolOutput`）**：工具输出超出 `2,000 行` 或 `50 KiB` 时，`byteBoundary()` 结合 `TextEncoder.encodeInto` 与 `Intl.Segmenter(granularity: "grapheme")` 精确定位截断点（不劈裂 UTF-8、`\r\n` 或多码点 Emoji/国旗），全文落盘至 `<data>/tool-output/tool_<id>` 并由按需唤醒的 7 天清道夫回收。',
  ],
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
      heading: '1. 护缓存后台预计算：为什么“算好了也不立刻换”？',
      body: [
        '很多 Agent 看到上下文快满了就直接提前压缩，结果反而把原本命中的 Prompt Cache 彻底打碎，后面每一步都要重付全量 prefill 费用。`packages/core/src/session/compaction.ts` 的 `precompute()` 把 Prompt Cache 经济学写进了状态机：',
      ],
      bullets: [
        '**固定提前量 + 小窗保护**：在距 `ceiling`（默认预留 `max(15%, 16k)`，吸收 p99 ~22k 的单步突增）还剩 `min(PRECOMPUTE_LEAD=60_000, (ceiling - cycleStart) / 2)` 时，后台 `Effect.forkIn(scope)` 发起摘要，目标覆盖最新一条已计量响应 `anchorIndex` 之前的前缀——这恰好是供应商刚刚缓存好的前缀。',
        '**缓存余温门禁**：若切换了模型/variant，或 `now - anchor.time.created > cacheLifetime(5m) - 30s`（例如用户离开 5 分钟回来，缓存已过期），直接放弃预计算，避免冷缓存下同时把整段前缀重算两遍。',
        '**暂存待换与四重失效条件**：预计算结果存入 `precomputed` Map 而**不立刻替换**；真正到达自动压缩点时，`usePrecomputed()` 校验是否切到 Native 压缩、历史是否被改写（`firstID` / `keepID` 不匹配）、以及 `keepID` 之后的尾巴是否超过 `PRECOMPUTED_TAIL_SHARE = 0.4`（40% 预算）；任一不满足即取消 Fiber 回退同步重算；连续失败 `PRECOMPUTE_MAX_FAILURES = 2` 次则暂停本周期预计算。',
      ],
    },
    {
      heading: '2. 摘要模板、单次 NUDGE 纠偏与双形态 Native 压缩',
      body: [
        'OpenCode 同时支持**文本检查点摘要**与**供应商原生加密压缩（`compactNatively`）**：',
      ],
      bullets: [
        '**7 段结构化模板 + 旧格式一次性瘦身**：`SUMMARY_TEMPLATE` 强制要求 `Objective / Requirements / Decisions / Work State (Completed/Active/Blocked) / Next Move / Relevant Files (≤15) / Important Context`，并明确禁止复述 `AGENTS.md` 等会被重新注入的仓库规范；若检测到旧版 `#48058` 之前带 `## Additional Context` 的膨胀检查点，自动追加一次性重写指令防滚雪球。',
        '**单次 NUDGE 纠偏**：如果模型输出的摘要未包含任何模板 `##` 标题，`summarize()` 会追加一条 `NUDGE` 消息再试一次，仍不合规才返回 `compaction.failed`，且 `deliver()` 对这类格式失败永不走网络重试策略。',
        '**Native 压缩双机制**：`compactNatively()` 同时适配 `mechanism: "trigger"`（发送触发器拿回加密 checkpoint，由本地补回 `recentUserMessages` 拼成 `[U U][item]`）与 `mechanism: "endpoint"`（由服务端直接返回 replacement window）。且 `due()` 显式等待加密窗收到至少一条实测响应后再允许下一次自动压缩，避免加密窗估算为 0 触发误判。',
      ],
      callout: {
        type: 'practice',
        title: '检查点固化运行态：`<subagents>` 与 `<background-work>`',
        content:
          '压缩最容易丢掉“还有谁在后台干活”。`SessionCompactionSubagents.collect()` 与 `SessionCompactionBackground.collect()` 在写入持久压缩事件时，把直属子代理（含运行中与最近 10 个空闲，总上限 20）及当前会话的后台 shell/codemode/media 任务快照进检查点 metadata，后续重放时渲染为 `<subagents>` 和 `<background-work>` 块，彻底消除压缩后的后台失忆。',
      },
    },
    {
      heading: '3. 五级按轮次渐进降解与字素安全 `ToolOutput` 落盘',
      body: [
        '当上下文已经爆窗或带图导致 `payload-too-large` 时，粗暴砍掉前半段历史会破坏工具配对和最近推理。OpenCode 在 `deliver()` 与 `flattenAndDropOldest()` 中实现了一套极其克制的降解算法，并与前端 `ToolOutput` 形成上下游配合：',
      ],
      bullets: [
        '**广度优先的五级降解**：先把历史按 `user` 消息边界切成若干 Exchange，预先在 `TRANSCRIPT_LEVELS = [0, 1, 2, 3, 4]` 下渲染每个 Exchange 并计算 token 差值；然后**按级数外循环、从最旧轮次到最新轮次内循环**逐步压低体积——先剪旧工具输出（首尾各留 `2,000` 字符），再移除旧工具输出并剪入参，再只留用户话术，最后才整轮省略，且**最新一轮永不省略**。',
        '**区分字节超限与 Token 溢出**：收到 `payload-too-large`（通常是内联图片/PDF 引起）时先置 `asText = true` 剥离媒体重发，不消耗 `SHRINK_STEPS` 次数；真正的 `isContextOverflow` 才按 `0.85 → 0.70 → 0.50 → 0.35` 四档退避。',
        '**字素边界安全落盘**：`packages/core/src/tool-output.ts` 对每条工具返回实施 `MAX_LINES = 2,000` 与 `MAX_BYTES = 50 KiB` 双上限，取先到达者截断。`byteBoundary()` 先用 `TextEncoder.encodeInto` 找不拆码点的字节边界，再针对非 ASCII 字符用 `Intl.Segmenter(..., { granularity: "grapheme" })` 回退到完整字素簇起点，同时避免劈开 `\r\n`；全文落盘至 `tool_<id>` 并返回 `[showing lines 1-N of M; full output saved to ...]`。',
      ],
    },
    {
      heading: '4. 2026.12 演进（T-06B-E1）：内联媒体估算、服务端三类超限恢复与只读上下文索引',
      body: [
        '此前版本在多模态（特别是内联音视频）进入长会话时存在两个盲区：一是缺乏对内联 Base64 音视频的 token 估算，容易在真正发往模型时才被服务端以媒体数量或请求体积拒收；二是缺少只读诊断视图来对照本地估算与即将发送的请求组成。',
        '2026-12 上游合入 `#68645`（`38432af`）、`#68824`（`a099236`）与 `#68429`（源码核验提交 `491b0b8`）后，形成了完整的估算—恢复—观测闭环：',
      ],
      bullets: [
        '**内联音视频 vs 直接引用、请求字节 vs 模型 Token（`#68645`）：** `compaction.ts` 为内联 Base64 载荷新增 `VIDEO_BASE64_PER_TOKEN = 500` 与 `AUDIO_BASE64_PER_TOKEN = 650` 启发式换算，区分内联字节流与直接引用；将本地字节/字符估算与服务端实际模型 token 预算解耦。',
        '**三类服务端拒绝分流恢复（`#68824`）：** `deliver()` 在捕获 `AIError` 后明确拆开 `cause.details.kind === "media-limit"`（媒体数量/媒体上限）、`"payload-too-large"`（请求体字节超限）与 `"context-overflow"`（上下文窗口溢出）三条分支。遇到 `media-limit` 或 `payload-too-large` 且尚未降为纯文本时，优先置 `asText = true` 仅对**本次出站请求**剥离媒体重发，不触碰已持久化的会话历史；若仍 `payload-too-large` 或触发 `context-overflow`，则按有限步数 `SHRINK_STEPS` 逐级缩小 `target` 并走 `flattenAndDropOldest` 降解，步数耗尽后显式返回 `compaction.failed`，杜绝无限重试。',
        '**实验性上下文只读接口（`#68429`）：** 通过 `SessionContextUsage`（`session/context-usage.ts` 及 `api/session/context.md`）暴露只读用量估算与请求内容索引，便于排查系统提示、工具快照、历史消息与附件各自的占比。',
      ],
      callout: {
        type: 'warning',
        title: '观测边界：索引 ≠ 完整请求录包，估算 ≠ 服务端计费',
        content:
          '只读上下文接口返回的是结构化请求内容索引与启发式估算值，不包含上游 HTTP 线网级完整请求录包，也不能直接等同于模型服务商账单 token；且出站请求级的媒体剥离与文本降解均只作用于当次重试载荷，数据库内已存原始会话历史保持不变。',
      },
    },
  ],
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
