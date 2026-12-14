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
  title: 'deepseek-ai/deepseek-harness 压缩与续跑：怎么压缩对话不删原记录，换小模型也不炸？',
  subtitle: '看 DeepSeek 如何用“人看完整日志、模型看折叠视图”把审计、压缩、切模型和崩溃续跑统一起来',
  difficulty: '专家',
  readMinutes: 9,
  oneLiner:
    '普通 Agent 一压缩就把老消息从数组里删掉了，用户翻不到聊天记录，崩溃了也说不清压缩有没有写完。DeepSeek Harness 的思路像数据库账本：**原始聊天日志永远只追加不删除**，压缩只是往日志里追加一条“把第 X 到 Y 条折叠成摘要”的遮蔽事件——人类界面照样看全文，模型只看折叠后的精简视图。',
  keyFindings: [
    '**人看原账本，模型看折叠视图（Log 与 Surface 分离）**：压缩和剪枝从不物理删除旧消息，只追加一条替换遮蔽记录；这样无论压缩多少次，用户的聊天界面永远完整，事后审计和重放也一丝不差。',
    '**压缩自带“括号锁”防写花，切小模型前先用旧模型瘦身**：写摘要前先落一条 `compaction/start` 占锁，摘要回来前再复核历史有没有被改过，不管成败都闭合 `compaction/end`；从大窗模型切到小窗模型前，先用**刚接住过历史的旧模型**把上下文压小再切。',
    '**零模型省钱两件套 + 重启防崩溃循环续跑**：不调大模型也能按 Unicode 码点安全剪枝大工具输出、卸载最旧图片；实验性重启续跑会判断上次服务是不是“刚启动就崩了”——正常停服自动续跑，崩溃循环则先弹卡片问用户要不要续。',
  ],
  storyGuide: {
    scenario:
      '**DeepSeek Harness** 是 DeepSeek 开源的 Agent 运行时框架。长对话里你既需要把历史压缩腾空间，又希望用户随时能向上翻看完整的原始聊天记录，有时还会中途从大窗口模型切到便宜的小窗口模型。',
    problem:
      '传统做法一压缩就把老消息从数组里直接删掉替换成摘要——用户想翻历史找不到了，崩溃时也说不清压缩写了一半没有，半路切小窗口模型还会当场爆窗。',
    options: [
      {
        name: '方案 A：原地覆盖消息数组',
        how: '压缩完直接把原数组里的旧消息删掉，换成一条摘要消息。',
        pros: '数据结构最简单。',
        cons: '原始记录永久丢失没法审计，并发或崩溃时极易把历史写烂。',
      },
      {
        name: '方案 B：存两份完全独立的聊天记录',
        how: '一份给前端展示，一份给模型推理，每次操作同步改两份。',
        pros: '人类能看完整记录。',
        cons: '双写同步极易漂移，崩溃恢复和分支回放很难对齐。',
      },
      {
        name: '方案 C：只追加原账本 + 折叠遮蔽事件投影模型视图',
        how: '原始日志永远只追加不删，压缩只追加一条“把 X..Y 折叠成摘要”的替换事件；模型每次读折叠后的表层视图。',
        pros: '一份账本同时满足完整审计与精简上下文，天然支持括号锁防并发写花与切模型前先瘦身。',
        cons: '读取模型输入时需要跑一遍表层视图投影折叠。',
        chosen: true,
      },
    ],
    whyThis:
      '借鉴数据库 WAL（预写日志）思想，把**持久化事实（Log）**和**模型工作视图（Surface）**拆开，彻底消除“压缩丢记录”和“双写不一致”两类顽疾。',
    solutionSteps: [
      '**人看原账本，模型看折叠视图**：压缩从不物理删消息，只追加替换遮蔽事件，前端永远能回看完整历史。',
      '**压缩加括号锁防写花**：先写 `compaction/start` 占锁，摘要回来前复核历史没变过才落盘，无论成败都闭合 `compaction/end`。',
      '**切小模型前先用旧模型瘦身**：从大窗切小窗前，先用刚接住过历史的旧模型把上下文压小，避免新模型一上来就爆窗。',
      '**重启续跑防崩溃循环**：正常停服自动续跑；若检测到上次刚启动就崩，先弹卡片问人类再决定是否继续。',
    ],
  },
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
      heading: '1. 为什么“压缩不删原消息”反而更简单、更安全？',
      body: [
        '做聊天应用时经常左右为难：压缩后把旧消息删了，用户往上翻记录一片空白；不删吧，模型又吃不下。DeepSeek Harness 直接把一份历史分成两层：**底层是只追加、永不删改的事件日志（Log）**，**表层是给模型看的折叠视图（Surface）**。',
        '压缩时只是往日志末尾追加一条“用这条摘要盖住第 10 到 50 条”的替换事件。人类界面只读原始记录，永远看得全；模型读折叠后的表层视图，清爽不爆窗。而且找切点时自带增量工具配对缓存（`toolPairingBalanced`），绝不会一刀切在“工具调用”和“工具结果”中间。',
      ],
    },
    {
      heading: '2. 异步压缩防撞车 + 从大窗模型切到小窗模型怎么办？',
      body: [
        '在真实使用里，异步写摘要和中途换模型最容易出乱子，DeepSeek 用了三招稳住局面：',
      ],
      bullets: [
        '**持久化“括号锁”**：开始压缩前先往日志写一条 `compaction/start`，摘要回来后先检查“我选的那段历史在等待期间有没有被动过”，没动过才落盘，不管成功失败都补写一条 `compaction/end` 闭合括号。',
        '**先拿旧模型压小，再切新模型**：假设你在 200k 窗口的模型上聊到 150k，突然切去一个 64k 的模型——新模型根本接不住原历史！DeepSeek 会拦截这次切换，先用**上一个成功应答过的旧模型（`answeredRoute`）**把历史压缩进 64k，成功了才切换；压缩失败就回滚，保住原模型和用户输入。',
        '**不花模型钱的轻量减压**：超大工具输出先由 `ToolResultPruner` 按 Unicode 码点保留头尾（防拆乱 Emoji/代理对）并记一笔影子 Token 差价；图片超限时由 `ImageOffload` 按顺序卸载最旧的用户/工具图片。',
      ],
    },
    {
      heading: '3. 2026.12 新能力（v0.2.3-alpha.4）：进程重启后，哪些该自动续跑、哪些该先问人？',
      body: [
        '服务重启或崩溃后，如果盲目把所有中断会话一股脑自动续跑，万一某个任务正是导致崩溃的元凶，整个服务就会陷入无限重启死循环。实验插件 `session-auto-resume` 给出了很清醒的分流（详情见底部演进日志）：',
      ],
      bullets: [
        '**看上次服务“活得够不够久”**：系统记录上次进程有没有撑过稳定期（默认 60 秒）。如果是正常稳定运行后停机，重启后按策略自动限量续跑（默认并发 2）；如果上次刚启动没多久就崩了，则自动切为“询问模式”，在前端弹恢复卡片让用户勾要续跑哪几个。',
        '**只恢复已落盘的日志，不瞎吹外部副作用“恰好一次”**：重启时重放不可变日志（含历史压缩替换节点），重新投影确认最后一个回合真的没跑完才发续跑消息，内存里的临时偏移量会重建；同时明确说明，崩溃前已经发出去的外部 API/工具副作用不受日志回滚保护，绝不宣称外部副作用恰好执行一次。',
      ],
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
