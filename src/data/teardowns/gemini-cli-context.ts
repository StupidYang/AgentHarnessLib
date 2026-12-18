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
  title: 'google-gemini/gemini-cli 上下文管理：超大窗口怎么不卡、读过的文件怎么不反复占坑？',
  subtitle: '看 Google 如何给旧工具输出分级瘦身、按文件做“全量/片段/摘要/移出”四态路由，还带代码+对话双回滚',
  difficulty: '进阶',
  readMinutes: 9,
  oneLiner:
    '就算模型有百万级窗口，塞满构建日志和几十个旧文件照样又慢又容易走神。Gemini CLI 做了三层渐进瘦身：**先保住最近读过的代码、折叠掉老旧构建日志**；再按**文件粒度**一次性决定留全文、留片段还是留摘要；改代码前顺手拍下 Git 快照 + 对话历史，改坏了一键双回滚。',
  keyFindings: [
    '**先折叠老日志，但给“读代码”开 64 KB 白名单**：历史超过 256 KB 时不用等整段写摘要，先保住最近 3 轮，并额外给 `read_file` / `grep` / `glob` 这类查代码工具留出 64 KB 完整额度，其他陈年大日志按字素安全裁成 2 KB 预览。',
    '**按文件决定留多少，不搞“一刀切”**：对更早读过的文件，只拿前 30 行预览调一次批量路由，一次性把每个文件分成 `全量 / 片段 / 摘要 / 移出` 四档，还按内容哈希缓存摘要，文件没改就零成本复用。',
    '**日志截断“留尾不留头” + 改代码前双锚点备份**：因为报错栈几乎都在日志末尾，单条输出按 **20% 头 + 80% 尾** 截断且保住 JSON 字段结构；改文件前同时记下 Git 快照和当前对话历史，后悔了可以代码和对话一起退回。',
  ],
  storyGuide: {
    scenario:
      '**Gemini CLI** 是 Google 官方的开源命令行编程助手。就算底层 Gemini 模型有百万级超长窗口，你让它连续查几十个文件、跑十几次编译报错后，上下文里照样会堆满动辄几十 KB 的旧日志和过期代码。',
    problem:
      '上下文塞满低价值噪声后，模型不仅响应变慢、费用变贵，还会被陈年旧日志分散注意力；而一旦改错代码，如果只靠 `git checkout` 回滚代码却没回滚对话，AI 还会按错的记忆继续胡改。',
    options: [
      {
        name: '方案 A：硬靠百万窗口全量硬塞',
        how: '不做精细瘦身，等真快撑爆了再一次性压缩。',
        pros: '实现最省事。',
        cons: '越聊越慢、越聊越贵，陈年日志严重干扰模型判断。',
      },
      {
        name: '方案 B：所有旧工具输出一律一刀切裁短',
        how: '不管读的是代码还是编译日志，只要超过几轮全部砍成几行。',
        pros: '省 Token 非常激进。',
        cons: '刚读完的核心源码被顺手砍没了，AI 被迫反复重读同一个文件。',
      },
      {
        name: '方案 C：按工具类型分级折叠 + 文件四态路由 + 代码/对话双回滚',
        how: '先保最近 3 轮并给查代码工具留 64 KB 白名单；陈年文件一次批量分成全量/片段/摘要/移出；改文件前留 Git + 对话双快照。',
        pros: '保留高价值源码、精准压缩低价值日志、摘要按哈希缓存复用，改坏了一键双回滚。',
        cons: '需要额外维护文件生命周期路由和摘要哈希缓存。',
        chosen: true,
      },
    ],
    whyThis:
      '编程场景里**代码文件内容**和**一次性构建日志**的价值天差地别。Gemini CLI 拒绝一刀切，用分级白名单和文件四态路由把宝贵的注意力留给真正在改的代码。',
    solutionSteps: [
      '**先折叠陈年日志，但豁免查代码工具**：历史超 256 KB 时先保最近 3 轮，额外给 `read_file` / `grep` / `glob` 留 64 KB 完整额度，其他旧输出裁成 2 KB 预览。',
      '**按文件粒度一次性四态路由**：只拿旧文件前 30 行预览批量决策留“全量 / 片段 / 摘要 / 移出”，文件没改就按内容哈希直接复用旧摘要。',
      '**报错日志按 20% 头 + 80% 尾截断**：因为报错堆栈都在末尾，截断时重点保尾部且不破坏 JSON 结构。',
      '**改代码前拍双快照**：同时记下 Git 快照和当前对话历史，走偏了一键把代码和对话一起退回。',
    ],
  },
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
    {
      id: 'collapse-idempotent',
      commitSha: '35d7eb307023e641a2b744feb4f4f1d6f6ec91ea',
      path: 'packages/core/src/context/chatCompressionService.ts',
      symbol: 'COLLAPSED_OUTPUT_MARKER_REGEX',
      lines: [266, 308],
      role: '演进（#30537）：识别已折叠的旧预览标记直接原样返回，并在折叠后字节数不减反增时放弃替换。',
    },
    {
      id: 'test-collapse-stable',
      commitSha: '35d7eb307023e641a2b744feb4f4f1d6f6ec91ea',
      path: 'packages/core/src/context/chatCompressionService.test.ts',
      symbol: 'minReclaimableBytes',
      lines: [1009, 1053],
      role: '对照预算为 0/32 的短输出不膨胀、重复折叠返回原引用，以及多条合并达到 `minReclaimableBytes` 净字节收益才批量重写。',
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
      heading: '1. 大窗口为什么还要先折叠旧日志？而且偏偏优待“读代码”',
      body: [
        '写代码时最常见的情况是：你刚跑完一轮测试吐了 100 KB 噪音日志，几轮前读过的核心源码却还等着参考。如果一视同仁把旧消息全折叠，AI 马上就忘了刚才看过的文件，又得重新读一遍。',
        'Gemini CLI 在触发 50% 整段摘要之前，先加了一层轻量折叠（历史超过 256 KB 就生效）：**最近 3 轮全部原样保住**；更早的历史里，给 `read_file`、`grep`、`glob` 等查代码工具单独开 64 KB 白名单额度；剩下那些陈年构建日志才裁成 2 KB 预览，旧轮次里的二进制图片也顺手剥掉。',
      ],
    },
    {
      heading: '2. 按文件粒度分四档，不用每次把整段历史重总结',
      body: [
        '长会话里读过十几份文件，有些此刻还在改、有些只需要看 20 行、有些早就无关了。Gemini CLI 新增的文件级路由（`ContextCompressionService`）把历史里读过的文件当成独立资产来管：',
      ],
      bullets: [
        '**最近 2 轮读过的文件永远保留全文**，不打扰当前手头的修改。',
        '**更早的文件先查 SHA-256 摘要缓存**：文件内容没变过、以前又总结过，直接拿缓存，零调用；没缓存的只抽前 30 行预览，**用一次批量请求**决定每个文件该留 `FULL`（全文）、`PARTIAL`（只要相关行号区间）、`SUMMARY`（摘要）还是 `EXCLUDED`（移出上下文）。文件一旦被改过，旧摘要立刻作废防脏读。',
      ],
    },
    {
      heading: '3. 两个极接地气的工程细节：20/80 留尾截断 & 改前双备份',
      body: [
        '在单条输出和防改坏代码上，Gemini CLI 的细节非常懂开发者：',
      ],
      bullets: [
        '**中英文加权估算 + 留 80% 尾部**：截断单条输出时先抽样算中英文比例换算字数，并且**只留 20% 开头、留足 80% 结尾**（因为报错堆栈和退出码几乎都在日志最后），同时只截断 JSON 字段里的长字符串，不破坏 `stdout`/`stderr` 的结构。',
        '**代码和对话一起回滚**：每次执行改文件工具前，先拍一张 Git 快照（`commitHash`），再连同当前对话历史一起存成检查点 JSON。万一 AI 改崩了，不用一边 `git checkout` 一边手动删聊天记录，一键就能回到改之前的同一时刻。',
      ],
    },
    {
      heading: '4. 演进（#30537）：旧工具结果已经折叠，再压一次还能省空间吗？',
      body: [
        '在后续演进（commit `35d7eb30`）中，Gemini CLI 修补了 `collapseOlderFunctionResponses()` 重复运行时的三类边界问题：第一，如果某条旧结果末尾已经带有 `COLLAPSED_OUTPUT_MARKER_REGEX` 预览标记且前缀未超出预算，再次折叠必须直接原样返回，不能把旧标记自己再折叠一遍；第二，当预算很小（例如 0 或 32 字节）而原输出只有 40 字节时，拼接提示标记后的字节数反而比原文本更长，代码会比较 `Buffer.byteLength(collapsed, "utf8") >= totalBytes` 并放弃替换，避免短输出越压越大。',
        '第三，为避免每多出一两条 4 KB 旧结果就反复改写历史前缀，新增了 `minReclaimableBytes` 批量门槛：单条小结果净收益不足时原引用不动，直到多条可折叠轮次合计能收回足够净字节（包括扣掉微小 `inlineData` 替换成文本标记反而增大的负增量）才一次性批量折叠，且折叠完成后再次调用保持引用相等（幂等）。需要注意，这里的 `minReclaimableBytes` 和 `maxBytesPerOldResponse` 全部是 UTF-8 字节预算，并不等同于模型 Token 计数。',
      ],
      evidence: ['collapse-idempotent', 'test-collapse-stable'],
      callout: {
        type: 'warning',
        title: '字节净收益不等于模型 Token 收益',
        content:
          'UTF-8 字节缩减能防止短输出膨胀和重复改写，但不同语种（ASCII vs 中文/Emoji）和结构化 JSON 的字节-Token 换算比例不同，不能把字节回收量直接写成 Token 节省量。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `35d7eb30` 的 `chatCompressionService.test.ts`（#30537 用例组）：预算 `0`/`32` 下的 10 KB 长输出与 40 B 短输出、连续两次调用 `collapseOlderFunctionResponses`，以及 `minReclaimableBytes = 128 KB` 下的多轮批量折叠对照。',
    assertion:
      '已折叠结果再次调用返回原引用（`toBe(h1)`）；40 B 短输出不被膨胀替换；未达净字节门槛时返回原数组引用，达到门槛后批量折叠并在下一轮保持稳定。',
    result:
      '本轮未在本地运行 `gemini-cli` 的 vitest 套件；演进结论基于对固定提交 `35d7eb307023e641a2b744feb4f4f1d6f6ec91ea` 源码与单元测试的静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit:
      '未执行本地测试，也未实测不同模型分词器下的真实 Token 压缩比或 Prompt Cache 命中率变化。',
    command:
      '在 gemini-cli 仓库根目录安装依赖后运行：npm test --workspace=@google/gemini-cli-core -- src/context/chatCompressionService.test.ts -t "issue #30537"',
  },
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
    {
      date: '2026.12.17',
      ref: '35d7eb3',
      url: 'https://github.com/google-gemini/gemini-cli/commit/35d7eb307023e641a2b744feb4f4f1d6f6ec91ea',
      change: '补充旧工具折叠幂等与净字节收益演进（#30537）：识别旧预览标记不重复折叠、短输出不膨胀，以及 `minReclaimableBytes` 批量门槛控制。',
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
