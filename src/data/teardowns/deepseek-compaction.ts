import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepseek-compaction',
  repo: 'deepseek-ai/deepseek-harness',
  repoUrl: 'https://github.com/deepseek-ai/deepseek-harness',
  language: 'TypeScript',
  subsystem: 'compaction',
  commitSha: '841f76d3c51966375ebed9b25512ebce4ac02079',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'deepseek-ai/deepseek-harness 不可变日志与 Surface 替换压缩深拆',
  subtitle: '直读 dsh-session/surface.ts 与 packages/compaction/*：看 DeepSeek 如何用追加日志 + Surface 遮蔽、括号事务锁与 Unicode 码点剪枝实现可审计压缩',
  difficulty: '专家',
  readMinutes: 11,
  oneLiner:
    'DeepSeek Harness 将原始追加事件日志（Append-Only Log）与模型可见表层视图（Surface）严格解耦：压缩绝不物理删除历史，而是通过 `compaction/start → replace(startSeq..endSeq) → compaction/end` 持久括号事务遮蔽旧区间，并配合 `toolPairingBalancedBefore` 增量缓存、零模型 `ToolResultPruner` 与 `image/offload` 投影协同控压。',
  keyFindings: [
    '**Log 与 Surface 彻底分离（人看追加日志，模型看替换表层）**：`surface.ts` 区分 `isAppendSurfaceEvent`（人类可读的完整原始记录）与 `isReplacementSurfaceEvent`（`surfaceOp: { op: "replace", startSeq, endSeq }` 仅遮蔽模型可见区间），既保住审计与重放，又避免压缩抹掉用户已看到的对话历史。',
    '**持久括号锁 + 提交前稳定性重验**：`compactSurfaceRegion()` 在调用摘要模型前先同步写入 `compaction/start` 作为持久化并发锁；异步摘要回来后执行 `assertWholeSurfaceUnchanged` 或 `assertSelectedSpanStable` 复核边界，若期间表层变动则抛出 `SurfaceChangedError` 放弃覆盖，并保证在 `catch` 中写入带 `errorChain` 的 `compaction/end`。',
    '**模型切换预压缩 + 零模型三件套协同**：`BasicCompactionEngine` 在 `agent/pre-step` 拦截模型切换并先用**上一个已成功应答的路由（`answeredRoute`）**把历史压进新模型窗口；配套的 `ToolResultPruner` 用 Unicode 码点（`Array.from` 防拆代理对）对超大工具输出做首尾保留剪枝并前置写入 `compaction/prune` 影子计价事件；`offloadOldestImages` 则按请求顺序永久卸载最旧内联图片。',
  ],
  sourceFiles: [
    {
      path: 'packages/core/session/src/surface.ts',
      symbol: 'isAppendSurfaceEvent / isReplacementSurfaceEvent / deriveEventMessage / SurfaceFoldResult',
      role: 'Browser-safe 的表层视图折叠与消息投影引擎：维护模型可见序列 `nodes`、替换遮蔽记录与不可变 `projectedMessages`',
    },
    {
      path: 'packages/compaction/compaction/src/tool-pairing.ts',
      symbol: 'toolPairingBalancedBefore / toolPairingBalancedAfter / extendCache',
      role: '按 `surface.replaceGeneration` 缓存的增量工具配对平衡检查，确保任何压缩切点都不跨越未闭合的 `tool-call` / `tool/result`',
    },
    {
      path: 'packages/compaction/compaction/src/checkpoint.ts',
      symbol: 'compactCheckpointSource / isCompactCheckpointSource',
      role: '后端无关的检查点来源标记（`kind: "compact-checkpoint"` + 品牌化 `compactionId`）',
    },
    {
      path: 'packages/compaction/compaction-basic/src/region.ts',
      symbol: 'selectCompactableRange / compactSurfaceRegion / SurfaceChangedError',
      role: '保留尾部 token 预算并向前回退至工具配对安全切点；执行 `compaction/start` → 摘要 → 稳定性校验 → `replace` → `compaction/end` 事务',
    },
    {
      path: 'packages/compaction/compaction-basic/src/index.ts',
      symbol: 'BasicCompactionEngine / switchedHeader / conversationTarget',
      role: 'Cordis 插件化压缩后端：挂接 `agent/pre-step`（步间压力 + 模型切换预压缩）与 `agent/request-error`（超窗自动重试）',
    },
    {
      path: 'packages/compaction/compaction-tool-result-pruner/src/index.ts',
      symbol: 'ToolResultPruner.pruneContent / pruneSession',
      role: '零模型确定性工具输出首尾剪枝：按 Unicode 码点切分中段，同步前置写入 `compaction/prune` 影子计价事件 + `replace` 节点',
    },
    {
      path: 'packages/compaction/compaction-image-offload/src/image-offload.ts',
      symbol: 'offloadOldestImages',
      role: '当多模态请求超限时，按失败请求顺序记录 `image/offload` 投影事件，永久卸载最旧的用户/工具输入图片（不动助手输出）',
    },
  ],
  diagramTitle: 'deepseek-ai/deepseek-harness · 不可变日志、Surface 遮蔽事务与工具配对守恒（commit 841f76d）',
  diagramCaption:
    '所有压缩、剪枝与图片卸载均以追加事件落盘，只改变模型可见的 Surface 投影而不毁坏原始日志；提交前强制校验表层稳定性与工具配对平衡。',
  diagramSvg: `<svg viewBox="0 0 820 320" width="820" height="320" role="img" aria-label="DeepSeek Harness 不可变日志与 Surface 替换压缩流程">
  <defs>
    <marker id="ds-cmp-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="ds-cmp-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
    <marker id="ds-cmp-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--warn-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="292" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">deepseek-ai/deepseek-harness · Append-Only Log + Surface Replace + Bracketed Lock</text>

  <!-- Step 1: Safe Range Selection -->
  <rect x="34" y="58" width="218" height="118" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="143" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">1. 安全切点选择</text>
  <text x="143" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">跳过 node[0] system/message</text>
  <text x="143" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">倒序累加 tokenMeter 保留尾巴</text>
  <text x="143" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">回退至 toolPairingBalancedBefore</text>
  <text x="143" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">按 replaceGeneration 增量缓存</text>

  <line x1="252" y1="116" x2="290" y2="116" stroke="var(--accent)" stroke-width="2" marker-end="url(#ds-cmp-accent)" />

  <!-- Step 2: Bracketed TX -->
  <rect x="296" y="58" width="234" height="118" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="413" y="80" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="700">2. 持久括号锁与摘要</text>
  <text x="413" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">先同步写 compaction/start 占锁</text>
  <text x="413" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">优先用 answeredRoute 路由摘要</text>
  <text x="413" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">提交前复核 assertStable 边界</text>
  <text x="413" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">失败/变动必写 compaction/end</text>

  <line x1="530" y1="116" x2="568" y2="116" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#ds-cmp-ok)" />

  <!-- Step 3: Surface Replace -->
  <rect x="574" y="58" width="212" height="118" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="680" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">3. Surface 遮蔽替换</text>
  <text x="680" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">追加 compact-checkpoint 节点</text>
  <text x="680" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">surfaceOp: replace(start..end)</text>
  <text x="680" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">原始 Log 永不删除供人审阅</text>
  <text x="680" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">写入 compaction/end 闭环</text>

  <!-- Bottom: Zero-Model Companion Plugins -->
  <rect x="34" y="196" width="752" height="90" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="220" fill="var(--warn-text)" font-size="12.5" font-weight="700">无模型协同插件：ToolResultPruner + ImageOffload + 影子计价协议</text>
  <text x="52" y="242" fill="var(--text-secondary)" font-size="11.5">• ToolResultPruner：按 Unicode 码点保留 headChars + PRUNE_MARKER + tailChars，先写 compaction/prune 影子价再写 replace</text>
  <text x="52" y="263" fill="var(--text-secondary)" font-size="11.5">• ImageOffload：多模态超限时按请求顺序追加 image/offload 投影事件，永久剥离最旧输入图片并保持消息身份不变</text>
</svg>`,
  sections: [
    {
      heading: '1. Append-Only Log + Surface 遮蔽：审计、重放与模型视图三赢',
      body: [
        '在 `packages/core/session/src/surface.ts` 中，DeepSeek Harness 将会话历史分成两层：**底层是只追加的不可变事件日志（Append-Only Log）**，**表层是经 `foldSurface` 折叠出来的模型可见视图（Surface）**。',
        '每条消息类事件（`system/message`、`developer/message`、`user/message`、`assistant/message`、`tool/result`）都携带 `surfaceOp`：普通对话是 `"append"`，而压缩或剪枝生成的新节点是 `{ op: "replace", startSeq, endSeq }`，负责在模型视图中遮蔽（shadow）旧区间。',
      ],
      bullets: [
        '**人类视角与模型视角解耦**：`isAppendSurfaceEvent()` 明确指出人类 UI 转录应只读 append 源事件，而 `replace` 节点仅供模型消费——这样即使发生多次压缩，用户在界面上看到的完整对话记录也不会被“抹平”。',
        '**动态工具变更保留在 Developer 消息**：`validateSessionEventData()` 强制规定 `tool-addition` / `tool-removal` 只能出现在 `developer/message` 中，且必须引用 `headerSeq` 而非内联重复工具定义，保持日志紧凑且可重放。',
        '**增量 `toolPairingBalanced` 缓存**：`packages/compaction/compaction/src/tool-pairing.ts` 用 `WeakMap<Session, BalanceCache>` 追踪每个 `surface.replaceGeneration` 上 `N + 1` 个切点的工具配对平衡状态（`assistant/message` 中的每个 `tool-call` 计数 +1，`tool/result` 计数 -1，小于 0 直接判表层损坏抛错）。选择压缩区间时，`selectCompactableRange()` 倒序累加 `retainTokens` 后不断向前回退，直到 `toolPairingBalancedBefore()` 为真。',
      ],
    },
    {
      heading: '2. 括号事务锁、`answeredRoute` 与模型切换预压缩',
      body: [
        '`packages/compaction/compaction-basic/src/region.ts` 与 `index.ts` 把“异步压缩防并发冲突”和“跨模型切窗”做成了一套严密的状态机：',
      ],
      bullets: [
        '**持久化的 `compaction/start` 括号锁**：在真正 `await summarizeCompaction()` 之前，先同步检查是否存在未闭合的 `compaction/start` 与当前 `openTurn` 状态（手动压缩要求空闲，自动压缩要求必须在活跃 Turn 内），紧接着同步追加 `compaction/start` 占锁。只要开锁成功，无论后续摘要失败、取消还是表层变动，都保证尝试追加一条带 `errorChain` 的 `compaction/end` 闭合括号。',
        '**提交前稳定性校验（`assertStable`）**：支持 `whole-surface` 与 `selected-span` 两种稳定性策略；若异步摘要期间有人改写了选中区间，抛出 `SurfaceChangedError` 放弃提交，避免把过期摘要盖到新对话上。',
        '**`agent/pre-step` 模型切换预压缩**：当用户从一个大窗模型切到一个小窗模型时，`BasicCompactionEngine` 在 `step/start` 之前拦截 `modelSelection`，用**上一个已成功应答该历史的路由 `answeredRoute`**（而不是还没接住历史的新路由）来做摘要压进目标窗口；若失败则抛出 `MODEL_SWITCH_COMPACTION_FAILED` 并保留原模型和未消费的输入队列。',
      ],
    },
    {
      heading: '3. 零模型协同：`ToolResultPruner` 影子计价与 `ImageOffload`',
      body: [
        '在调用昂贵的 LLM 摘要之前，DeepSeek Harness 还准备了两个纯确定性、零模型调用的减压插件：',
      ],
      bullets: [
        '**Unicode 码点首尾剪枝（`ToolResultPruner`）**：对超过 `thresholdChars` 的 `tool/result` 文本块，用 `Array.from(block.text)` 按 Unicode 码点（不拆 UTF-16 代理对）保留 `headChars` 与 `tailChars` 并在中段插入 `PRUNE_MARKER`，非文本富媒体块原序保留。',
        '**影子计价协议（Shadow-Price Protocol）**：`pruneSession()` 在写入替换版 `tool/result` 的紧前一行，同步追加一条 `compaction/prune` 事件，记录被遮蔽节点的 `shadowedTokenCount`。这样下游纯函数式 Token 统计消费者只需减去该影子价，无需自己维护每个历史节点的估算缓存。',
        '**`image/offload` 投影卸载**：`packages/compaction/compaction-image-offload/src/image-offload.ts` 只针对 `user/message` 和 `tool/result`（排除助手生成的图片），按失败请求的消息顺序选出最旧的若干未卸载图片索引，追加 `image/offload` 事件通过 `SessionMessageProjection` 无损替换掉图片载荷。',
      ],
    },
    {
      heading: '4. 2026.12 演进（T-07-E1）：`v0.2.3-alpha.4` 实验性重启续跑与压缩检查点衔接',
      body: [
        '在旧版中，DeepSeek Harness 虽然通过不可变事件日志和 `compaction/start`–`compaction/end` 检查点保证了单进程内的压缩一致性，但宿主进程重启或崩溃后仍缺乏统一的“受中断会话自动发现与续跑”编排层。',
        '在 `dsh-v0.2.3-alpha.4`（源码核验提交 `da0d984` / `086c2aa`）中，仓库通过实验插件 `packages/experimental/session-auto-resume`（`@deepseek-ai/dsh-session-auto-resume`）将持久化会话日志、压缩检查点与重启续跑衔接起来：',
      ],
      bullets: [
        '**自动续跑 vs 确认后续跑：** `SessionAutoResume` 在宿主级 `storageDomain`（`autoResumeDomain`）中为每个打开最新 Turn 的普通会话写入运行标记（含可选 `title`，不扫描全量日志），同时记录上一次宿主进程是否达到 `settleMs`（默认 `60_000 ms`）稳定期。若上次宿主已稳定（`settled`），启动时按 `policy`（默认 `"resume"` 自动续跑，受 `concurrency` 默认 `2` 限流）恢复；若上次宿主在稳定前即退出（`unsettled`，如崩溃循环），则切换至 `unsettledPolicy`（默认 `"ask"`），通过 `sessionAutoResume` 远程命名空间向浏览器 `RecoveryCard` 列出候选会话（超出 `selectionLimit` 则整批确认）等待用户决策后再续跑，或设为 `"off"` 直接遗忘。',
        '**保存了什么 vs 恢复后重建什么：** 持久化事件日志保存完整不可变事件流（包括历史压缩产生的 `replace` 节点与 `compaction/start` / `compaction/end` 括号）；恢复加载时，`Session` 的完整存储日志作为恢复 seed 载入（保留持久 fork 边界 `inheritedEventCount`），而**进程内捕获偏移量（in-process capture offset）不持久化**，同时宿主机专用的 `turnProjection` 在恢复期重新投影以确认最新 Turn 确实处于中断态，仅在 `wasInterrupted` 成立时才发送 `source: "session-auto-resume"` 的续跑消息（若续跑消息未被持久化确认则标记 `SESSION_AUTO_RESUME_UNFLUSHED`）。',
        '**旧接口弃用边界：** `packages/core/session/src/session.ts` 已对同步历史读取接口标记 `@deprecated`（禁止新代码调用，既有压缩/剪枝插件暂带 `typescript/no-deprecated` 注释延迟迁移），引导新逻辑统一走投影（`sessionProjections`）与异步持久化边界。',
      ],
      callout: {
        type: 'warning',
        title: '边界与副作用声明',
        content:
          '上述结论基于 `da0d984`（`v0.2.3-alpha.4`）源码静态核验。崩溃前已执行的外部工具/网络副作用不受会话日志事务回滚保护，因此重启续跑**不宣称外部副作用恰好执行一次（exactly-once）**；且 `session-auto-resume` 仍位于 `packages/experimental/` 实验命名空间下。',
      },
    },
  ],
  invariants: [
    '任何压缩区间绝不包含 `surfaceNodes[0]` 处的 `system/message`，且区间首尾必须满足 `toolPairingBalancedBefore` / `toolPairingBalancedAfter`，保证无悬空 `tool-call` 或孤儿 `tool/result`。',
    '只要 `compaction/start` 落盘，除写入 `compaction/end` 本身失败外，任何摘要报错、Abort 或 `SurfaceChangedError` 都必须闭合 `compaction/end`，且故意把闭合失败留成可检测的未匹配 start。',
    '`ToolResultPruner.pruneContent()` 强校验剪枝后的码点数必须严格小于原长度且不超过 `thresholdChars`，并冻结返回消息对象（`freezeMessage`）确保不可变性。',
    '一次成功的 `assistant/message` 事件会自动清零 `overflowRetries` 计数，避免同一长回合内多次独立工具调用累积误触发重试上限。',
  ],
  crossRepoCompare: [
    {
      repo: 'openai/codex',
      approach: '本地/远端 V2/Token-Budget 三引擎 + 投机式后台预压缩 + 持锁 `prefix + live suffix` 内存原子替换',
      tradeoff: 'Codex 靠后台投机预压缩显著降低主循环延迟；DeepSeek Harness 则是同步压缩，但“不可变日志 + Surface 遮蔽 + 影子计价”在可审计性、重放一致性和插件解耦上更彻底。',
    },
    {
      repo: 'anomalyco/opencode',
      approach: '护缓存 60k 提前量后台预计算 + 5 级按轮次渐进文本降解 + 前端 2,000 行 / 50 KiB 字素安全落盘',
      tradeoff: 'OpenCode 用 `Intl.Segmenter` 做到字素簇不拆且全文落盘可读；DeepSeek 的 `ToolResultPruner` 按 Unicode 码点就地做首尾剪枝（保留原日志），更偏纯事件流无外部临时文件依赖。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: '841f76d',
      url: 'https://github.com/deepseek-ai/deepseek-harness/commit/841f76d3c51966375ebed9b25512ebce4ac02079',
      change: '首次建立 DeepSeek Harness 压缩子系统源码基准拆解：覆盖不可变日志/Surface 遮蔽、括号事务锁、工具配对缓存、模型切换预压缩、Unicode 剪枝与图片卸载。',
    },
    {
      date: '2026.12.09',
      ref: 'dsh-v0.2.3-alpha.4',
      url: 'https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.2.3-alpha.4',
      change:
        '【T-07-E1 演进】梳理实验性 `session-auto-resume` 续跑与持久化会话/压缩检查点的衔接：按上轮是否过 `settleMs` 区分自动续跑（`policy`）与确认后续跑（`unsettledPolicy="ask"`），恢复时重放完整日志并重建 `turnProjection` 与内存偏移（不宣称外部副作用 exactly-once）；同步标注 `Session` 同步历史读接口 `@deprecated`。',
    },
  ],
  engineeringChecklist: [
    '将“原始审计日志”与“模型可见上下文视图”分离：压缩只追加 replace 投影记录而不物理覆盖原消息，既防 UI 丢记录又支持时间旅行调试。',
    '用持久化 `compaction/start` / `compaction/end` 括号事件替代纯内存锁，并在异步摘要提交前重新校验选区表层版本。',
    '在切换至更小上下文窗口的模型前，先用原已应答模型路由完成预压缩，压缩失败则回滚切换并保住用户输入。',
    '做工具输出剪枝时至少按 Unicode 码点切分（避免拆断 UTF-16 代理对），并通过相邻的影子计价事件让下游 Token 统计保持无状态增量更新。',
  ],
  relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  relatedArticleIds: ['deepseek-harness-compaction', 'openai-responses-compaction', 'google-adk-context-architecture'],
};

export default teardown;
