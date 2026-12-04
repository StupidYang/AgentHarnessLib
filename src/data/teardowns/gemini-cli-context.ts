import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'gemini-cli-context',
  repo: 'google-gemini/gemini-cli',
  repoUrl: 'https://github.com/google-gemini/gemini-cli',
  language: 'TypeScript',
  subsystem: 'compaction',
  commitSha: 'd2d10b90a3213704c77c31b58cbb5669cfdadecd',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'google-gemini/gemini-cli 上下文治理与检查点深拆：检索豁免折叠、文件级四态路由与 Git 快照回滚',
  subtitle: '直读 packages/core/src/context/* 与 checkpointUtils.ts：看 Google 如何针对超大窗口演进出“三层上下文减压 + 文件内容哈希缓存 + 工具前 Git 检查点”',
  difficulty: '进阶',
  readMinutes: 10,
  oneLiner:
    'Gemini CLI 的上下文治理不再只靠 50% 阈值整段摘要，而是叠加了三层工程机制：优先保护检索类工具（`64 KB` 豁免额度）的旧工具响应折叠、基于单次批量路由 LLM 调用的文件四态压缩（`FULL / PARTIAL / SUMMARY / EXCLUDED` + SHA-256 缓存），以及写工具执行前的 Git 快照 + 对话历史双锚点 Checkpointing。',
  keyFindings: [
    '**检索豁免的旧工具折叠（`collapseOlderFunctionResponses`）**：即使总 Token 尚未触及 50% 压缩线，历史字节数超过 `256 KB` 即触发折叠；默认完整保留最近 `3` 轮工具返回，并额外给 `read_file` / `grep` / `glob` / `read_mcp_resource` 等检索工具留出 `64 KB` 倒序豁免额度，其余更旧的工具输出用 `Intl.Segmenter` 按字素簇裁成 `2 KB` 预览并剥离二进制内联数据。',
    '**文件级四态批量路由（`ContextCompressionService`）**：对最近 2 轮保护窗口之外的历史 `read_file` / `read_many_files` 输出，提取前 30 行预览与总行数，用**单次批量路由调用（`batchQueryModel`）**决定每个文件处于 `FULL` / `PARTIAL(startLine..endLine)` / `SUMMARY` / `EXCLUDED` 哪一态，并按内容 SHA-256（12 位切片）持久化缓存到 `compression_state.json`，文件未变直接命中摘要缓存。',
    '**保 JSON 键结构的中英文加权截断 + Git 双锚点检查点**：`truncation.ts` 抽样前 1,000 字符计算 ASCII / 非 ASCII 占比折算字符预算，按 `20% 头 + 80% 尾` 截断 `functionResponse.response` 内部字符串字段同时保住 `stdout`/`stderr` 等 JSON 键并附落盘路径；`checkpointUtils.ts` 在修改类工具执行前同时拍下 Git 文件快照 `commitHash` 与 `clientHistory`，支持一键代码+对话双回滚。',
  ],
  sourceFiles: [
    {
      path: 'packages/core/src/context/chatCompressionService.ts',
      symbol: 'DEFAULT_COMPRESSION_TOKEN_THRESHOLD (0.5) / collapseOlderFunctionResponses / isExemptRetrievalTool',
      role: '对话级压缩与旧工具响应折叠：50% 压缩阈值、最近 3 轮保护、64 KB 检索工具豁免与 2 KB 字素安全折叠',
    },
    {
      path: 'packages/core/src/context/contextCompressionService.ts',
      symbol: 'ContextCompressionService.compressHistory / FileLevel / FileRecord / batchQueryModel',
      role: '2026 新增的文件级智能上下文路由：4 态状态机、单次批量路由决策与 `compression_state.json` SHA-256 摘要缓存',
    },
    {
      path: 'packages/core/src/context/truncation.ts',
      symbol: 'estimateCharsFromTokens / truncateProportionally / normalizeFunctionResponse',
      role: 'ASCII/非 ASCII 加权 Token-字符换算、保留 JSON Schema 键的 20/80 头尾比例截断与落盘路径追加',
    },
    {
      path: 'packages/core/src/utils/checkpointUtils.ts',
      symbol: 'processRestorableToolCalls / generateCheckpointFileName / ToolCallData',
      role: '可恢复工具调用检查点：串联 `gitService.createFileSnapshot` 与 `geminiClient.getHistory()` 生成 JSON 恢复锚点',
    },
  ],
  diagramTitle: 'google-gemini/gemini-cli · 三层上下文减压与文件四态路由架构（commit d2d10b9）',
  diagramCaption:
    'Gemini CLI 把“单条工具规范化 → 检索豁免旧响应折叠 → 文件四态批量路由 → 50% 阈值整段摘要”做成渐进防线，并用 Git + History 双锚点保障改错可一键回滚。',
  diagramSvg: `<svg viewBox="0 0 820 322" width="820" height="322" role="img" aria-label="Gemini CLI 三层上下文压缩与检查点架构">
  <defs>
    <marker id="gm-ctx-google" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--google)" />
    </marker>
    <marker id="gm-ctx-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="294" rx="14" fill="var(--bg-elevated)" stroke="var(--google)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--google)" font-size="13.5" font-weight="800">google-gemini/gemini-cli · 3-Tier Context Reduction + File-Level 4-State Routing</text>

  <!-- Tier 1: Tool Normalization -->
  <rect x="34" y="58" width="218" height="118" rx="10" fill="var(--google-soft)" stroke="var(--google-border)" />
  <text x="143" y="80" text-anchor="middle" fill="var(--google)" font-size="12.5" font-weight="700">1. 保结构工具截断</text>
  <text x="143" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">抽样 1k 字算 ASCII/CJK 权重</text>
  <text x="143" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">保留 stdout/stderr 等 JSON 键</text>
  <text x="143" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">20% 头部 + 80% 尾部比例裁切</text>
  <text x="143" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">附加 Full output saved to 路径</text>

  <line x1="252" y1="116" x2="290" y2="116" stroke="var(--google)" stroke-width="2" marker-end="url(#gm-ctx-google)" />

  <!-- Tier 2: Retrieval-Exempt Collapse -->
  <rect x="296" y="58" width="228" height="118" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="410" y="80" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="700">2. 检索豁免旧响应折叠</text>
  <text x="410" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">历史 &gt; 256 KB 提前触发</text>
  <text x="410" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">保护最近 3 轮 + 64 KB 检索输出</text>
  <text x="410" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">其余旧响应字素安全折至 2 KB</text>
  <text x="410" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">剥离旧轮次二进制 inlineData</text>

  <line x1="524" y1="116" x2="562" y2="116" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#gm-ctx-ok)" />

  <!-- Tier 3: File-Level 4-State Routing -->
  <rect x="568" y="58" width="218" height="118" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="677" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">3. 文件级四态批量路由</text>
  <text x="677" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">30 行预览单次 batchQueryModel</text>
  <text x="677" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">FULL / PARTIAL / SUMMARY / EXCL</text>
  <text x="677" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">SHA-256 哈希命中本地摘要缓存</text>
  <text x="677" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">超 50% 窗再走整段 Chat 压缩</text>

  <!-- Bottom: Git + History Checkpointing -->
  <rect x="34" y="196" width="752" height="92" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="220" fill="var(--warn-text)" font-size="12.5" font-weight="700">写操作前双锚点 Checkpointing（checkpointUtils.ts）</text>
  <text x="52" y="242" fill="var(--text-secondary)" font-size="11.5">• 写工具执行前先调 gitService.createFileSnapshot() 取 commitHash（失败则降级取当前 HEAD commit）</text>
  <text x="52" y="263" fill="var(--text-secondary)" font-size="11.5">• 将 commitHash + clientHistory + toolCall + messageId 打包为 &lt;timestamp&gt;-&lt;file&gt;-&lt;tool&gt;.json，支持代码与上下文同步回滚</text>
</svg>`,
  sections: [
    {
      heading: '1. 为什么超大上下文窗口依然需要“检索豁免的旧响应折叠”？',
      body: [
        '即便 Gemini 拥有百万级上下文窗口，长会话里堆积的巨型构建日志和重复文件读取依然会拉高首字延迟（TTFT）并稀释注意力。`packages/core/src/context/chatCompressionService.ts` 在 50% Token 阈值（`DEFAULT_COMPRESSION_TOKEN_THRESHOLD = 0.5`）的整段摘要之前，设计了一道基于字节体积（`COLLAPSE_HISTORY_BYTE_THRESHOLD = 256 KB`）的快速折叠层：',
      ],
      bullets: [
        '**最近 3 轮无条件保护**：`collapseOlderFunctionResponses()` 先定位所有含 `functionResponse` 的 `user` 轮次，把最近 `RECENT_TURNS_PROTECTED = 3` 轮设为硬保护区，绝不截断正在推理的实时工具输出。',
        '**检索工具 64 KB 倒序豁免**：写代码时频繁需要跨轮次对照源码，因此 `isExemptRetrievalTool()` 对 `read_file`、`read_many_files`、`grep`、`rip_grep`、`glob`、`read_mcp_resource`、`get_internal_docs` 及 `*read_file`/`*read_resource` 后缀工具开了白名单，从新到旧累计保留最多 `MAX_EXEMPT_RETRIEVAL_HISTORY_BYTES = 64 KB` 完整内容。',
        '**字素安全折叠 + 二进制剥离**：超出保护与豁免区的旧工具返回，使用 `Intl.Segmenter(undefined, { granularity: "grapheme" })` 按 UTF-8 字节上限裁至 `2 KB`（`COLLAPSED_FUNCTION_RESPONSE_MAX_BYTES = 2048`），旧轮次中的二进制 `inlineData` 则替换为 `[Binary content omitted from previous turn to conserve memory]`。',
      ],
    },
    {
      heading: '2. 2026 新机制：`ContextCompressionService` 文件级四态批量路由',
      body: [
        '`packages/core/src/context/contextCompressionService.ts` 展示了一种比“一刀切整段摘要”更精细的上下文编译思路——**把历史中读过的每个文件当成独立的可分级资产来动态路由**：',
      ],
      bullets: [
        '**Pass 1 保护近期文件**：扫描最近 2 轮（`RECENT_TURNS_PROTECTED = 2`）内被 `read_file` / `read_many_files` 读取过的路径加入 `protectedFiles`，确保当前正在改的文件永远保持 `FULL`。',
        '**Pass 2 去重与 SHA-256 缓存命中**：遍历更早历史中的文件读取结果，计算内容 12 位 SHA-256 切片 `contentHash`。若持久化在 `compression_state.json` 里的记录已是 `SUMMARY` 且哈希未变，直接复用 `cachedSummary` 跳过 LLM 路由；否则只截取前 30 行 `preview` 与 `lineCount` 放入待路由队列。',
        '**Pass 3 单次批量路由**：用**一次 `batchQueryModel()` 调用**结合当前 `userPrompt` 一次性为所有待定文件决策四态：`FULL`（全量保留）、`PARTIAL`（仅保留 `startLine..endLine` 相关片段）、`SUMMARY`（使用或生成摘要）或 `EXCLUDED`（与当前任务无关，移出上下文）。若文件内容哈希变化，自动清空旧 `cachedSummary` 防脏读。',
      ],
    },
    {
      heading: '3. 保结构截断（`truncation.ts`）与 Git 双锚点 Checkpointing',
      body: [
        '在单条工具返回与状态安全恢复上，Gemini CLI 有两个非常实用的工程细节：',
      ],
      bullets: [
        '**中英文加权 Token-字符换算 + 20/80 头尾比例**：`estimateCharsFromTokens()` 抽样文本前 1,000 个字符统计 ASCII 比例，按 `ASCII_TOKENS_PER_CHAR` 与 `NON_ASCII_TOKENS_PER_CHAR` 加权反推目标字符数；`normalizeFunctionResponse()` 不把整个 JSON 序列化后再粗暴截断，而是逐个字段对超长字符串值做 `headRatio = 0.2`（20% 头 + 80% 尾，因为错误栈通常在日志末尾！）截断，保住 `stdout` / `stderr` 等字段键完整，并在尾部追加 `Full output saved to: <savedPath>`。',
        '**代码 + 对话双锚点 Checkpointing**：`packages/core/src/utils/checkpointUtils.ts` 的 `processRestorableToolCalls()` 在修改文件的工具执行前，先调用 `gitService.createFileSnapshot()` 获取快照 `commitHash`（若失败则优雅降级取 `getCurrentCommitHash()`），再连同 `geminiClient.getHistory()`、`toolCall` 参数与 `messageId` 序列化为 `<timestamp>-<fileName>-<toolName>.json`，让用户在 Agent 改坏代码时可以把文件系统和对话历史同步回退到同一个时间点。',
      ],
    },
  ],
  invariants: [
    '`collapseOlderFunctionResponses()` 在总工具轮次 `<= protectedTurns`（默认 3）时必须零拷贝原样返回，保证短会话无任何额外开销。',
    '`ContextCompressionService` 在 `contentHash` 发生变化时必须清除对应文件的 `cachedSummary`，防止把旧版本文件的摘要注入到已被修改的新代码上下文中。',
    '`normalizeFunctionResponse()` 必须保留原 `functionResponse.response` 对象的键结构且在无字段被截断时原样返回原 `Part` 引用，避免破坏下游工具解析器。',
    '`processRestorableToolCalls()` 遇到缺少 `file_path` 或 Git 不可用导致无 `commitHash` 的工具调用时，记录可读错误并跳过，绝不阻塞整批检查点生成。',
  ],
  crossRepoCompare: [
    {
      repo: 'anomalyco/opencode',
      approach: '前端 2,000 行 / 50 KiB 落盘 + 护缓存 60k 提前量后台预计算 + 5 级按轮次渐进文本降解',
      tradeoff: 'OpenCode 的护缓存后台预计算对 Prompt Cache 成本优化更极致；Gemini CLI 则在“按工具类别豁免检索结果”和“按文件粒度四态动态路由（FULL/PARTIAL/SUMMARY/EXCLUDED）”上颗粒度更细。',
    },
    {
      repo: 'deepseek-ai/deepseek-harness',
      approach: '不可变日志 + Surface 遮蔽事务 + 零模型 `ToolResultPruner` Unicode 剪枝',
      tradeoff: 'DeepSeek 的纯事件流重放更严谨；Gemini CLI 的 Git 快照 + `clientHistory` 检查点则直接打通了代码回滚与对话回滚。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'd2d10b9',
      url: 'https://github.com/google-gemini/gemini-cli/commit/d2d10b90a3213704c77c31b58cbb5669cfdadecd',
      change: '首次建立 Gemini CLI 上下文治理与检查点源码拆解：覆盖检索豁免折叠、2026 文件级四态批量路由、保结构 20/80 截断与 Git 双锚点 Checkpointing。',
    },
  ],
  engineeringChecklist: [
    '不要对所有旧工具输出一视同仁：把 `read_file` / `grep` / `glob` 等检索类工具单独设豁免预算（如 64 KB），先折叠冗长的构建/测试日志。',
    '截断日志类工具输出时采用“少留头、多留尾（如 20% 头 + 80% 尾）”，因为真正的报错栈和退出原因几乎都在尾部，同时保住 JSON 字段键不被破坏。',
    '针对长会话反复读文件的痛点，可引入按内容 SHA-256 缓存的文件级 `FULL / PARTIAL / SUMMARY / EXCLUDED` 路由，避免整段历史反复重总结。',
    '在文件修改工具前同时保存 Git 快照 Commit Hash 与对话 History，把“代码撤销”和“上下文撤销”绑定成原子回滚点。',
  ],
  relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  relatedArticleIds: ['google-adk-context-architecture', 'anthropic-context-engineering'],
};

export default teardown;
