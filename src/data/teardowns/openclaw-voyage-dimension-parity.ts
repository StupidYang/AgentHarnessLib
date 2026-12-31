import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-voyage-dimension-parity',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'retrieval',
  commitSha: '0a670ca0dfbb6fbb12a3a0d1a258b143d336b458',
  analyzedDate: '2026.12',
  sortOrder: 20261217,
  title: 'OpenClaw 为 Voyage 索引设了非默认向量维度，查询、批处理和缓存键是不是也跟着变？',
  subtitle: '拆解 `extensions/voyage/memory-embedding-adapter.ts` 如何把 `dimensions` 同步透传到实时查询、文档建索、异步批处理与缓存键。',
  domain: '检索与RAG',
  mechanisms: ['索引构建', '缓存复用', '协议适配'],
  scenarios: ['检索结果不准'],
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '为了省存储，你把 Voyage 嵌入维度从默认改成了 `256`。如果只有建索请求带了 `output_dimension: 256`，而查询、批处理或嵌入缓存键忘了同步改维度，要么检索时维度不匹配报错，要么直接命中旧维度的缓存向量。',
  keyFindings: [
    '`voyageMemoryEmbeddingProviderAdapter.create()` 只从 `options` 解构一次 `dimensions`，同步注入到四处：实时请求 `buildRequestFields`、`provider.dimensions`、`runtime.batchEmbed` 以及 `runtime.cacheKeyData`。',
    '在 `cacheKeyData` 中仅当 `dimensions !== undefined` 时才附加 `outputDimensionality: dimensions`：默认配置不改变原有缓存键结构，而 `256` 与 `512` 会生成互不冲突的独立缓存键。',
    '单测用本地回环服务器同时跑完 `embed(query)`、`embedBatch(document)` 与 `batchEmbed` 三条路径，确认三者都携带 `output_dimension: 256` 且缓存键随维度变化；未覆盖真实远端检索质量或存量索引迁移。',
  ],
  sourceFiles: [
    {
      id: 'adapter-parity',
      path: 'extensions/voyage/memory-embedding-adapter.ts',
      symbol: 'voyageMemoryEmbeddingProviderAdapter',
      lines: [23, 82],
      role: '把 `options.dimensions` 统一贯通到 `buildRequestFields`、`provider.dimensions`、`cacheKeyData.outputDimensionality` 与 `runVoyageEmbeddingBatches`。',
    },
    {
      id: 'test-dimension-sync',
      path: 'extensions/voyage/embedding-batch.test.ts',
      symbol: 'keeps query, indexing, batch and cache dimensions in sync',
      lines: [142, 189],
      role: '用 `dimensions=256` 走查询、索引、批处理三条路径校验请求体 `output_dimension`，并对照 `undefined` / `256` / `512` 的 `cacheKeyData`。',
    },
  ],
  diagramTitle: 'Voyage 嵌入适配器：单一 dimensions 透传到四处一致口径',
  diagramCaption: '查询、建索、批处理请求体与缓存键同源绑定；默认维度不添加额外键，非默认维度按值隔离缓存。',
  diagramSvg: `<svg viewBox="0 0 820 238" width="820" height="238" role="img" aria-label="OpenClaw Voyage 维度同步透传到四处">
  <rect x="1" y="1" width="818" height="236" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="16" y="18" width="206" height="156" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="119" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">options.dimensions</text>
  <text x="119" y="88" font-size="12" text-anchor="middle" fill="var(--text)">例如 256（或 undefined）</text>
  <text x="119" y="116" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">在 adapter.create() 入口</text>
  <text x="119" y="140" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">统一解构并下发四路</text>

  <path d="M226 42h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M226 82h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M226 122h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M226 160h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="254" y="18" width="550" height="34" rx="7" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="270" y="40" font-size="11.5" fill="var(--text)"><tspan font-weight="700" fill="var(--accent)">1. 查询与建索</tspan>  embed / embedBatch → output_dimension: 256（query / document）</text>

  <rect x="254" y="60" width="550" height="34" rx="7" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="270" y="82" font-size="11.5" fill="var(--text)"><tspan font-weight="700" fill="var(--accent)">2. 异步批处理</tspan>  batchEmbed → batches.request_params.output_dimension: 256</text>

  <rect x="254" y="102" width="550" height="34" rx="7" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="270" y="124" font-size="11.5" fill="var(--text)"><tspan font-weight="700" fill="var(--accent)">3. 缓存键隔离</tspan>  cacheKeyData 仅在非默认时附 outputDimensionality: 256</text>

  <rect x="254" y="144" width="550" height="30" rx="7" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="270" y="164" font-size="11.5" fill="var(--text)"><tspan font-weight="700" fill="var(--accent)">4. Provider 元数据</tspan>  provider.dimensions 设为 256 供索引层声明列宽</text>

  <rect x="16" y="188" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="211" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">该契约保证请求与缓存键同口径，但未测试真实存量索引跨版本重建或远端召回质量变化。</text>
</svg>`,
  sections: [
    {
      heading: '为什么改了嵌入维度，最容易漏掉批处理或缓存键',
      body: [
        '向量检索系统通常有三条独立的嵌入通道：在线查询（`input_type: "query"`）、同步建索（`input_type: "document"`）和离线批处理（`/v1/batches`），外加一层按请求参数哈希的本地嵌入缓存。只要其中任意一路忘了把自定义 `dimensions` 传进去，系统就会出现“建索是 256 维、查询还是默认 1024 维”或“改维度后命中旧缓存返回错误长度向量”的静默故障。',
        'commit `0a670ca0` 在 `voyageMemoryEmbeddingProviderAdapter.create()` 里把 `options.dimensions` 一次性接到全部四个出口：通过 `voyageEmbeddingRequestFields(kind, dimensions)` 覆盖在线查询与同步建索；同步赋值给 `provider.dimensions`；在 `batchEmbed` 中透传给 `runVoyageEmbeddingBatches`；并在 `cacheKeyData` 中按条件写入 `outputDimensionality: dimensions`。',
      ],
      evidence: ['adapter-parity'],
    },
    {
      heading: '四路同步验证与未覆盖边界',
      body: [
        '上游单测 `keeps query, indexing, batch and cache dimensions in sync` 启动本地回环 HTTP 服务，以 `dimensions: 256` 连续执行 `provider.embed("question", { inputType: "query" })`、`provider.embedBatch(["page"])` 与 `runtime.batchEmbed(...)`，断言三条请求体全部带上了 `output_dimension: 256` 且 `provider.dimensions === 256`。',
        '针对缓存键兼容性，测试还专门对照了三组实例：默认不传维度时 `cacheKeyData` 不含 `outputDimensionality`（不破坏既有默认缓存命中）；传 `256` 与 `512` 时分别产出带对应 `outputDimensionality` 的独立键。需要注意，该测试只验证客户端请求构造与缓存键一致，未涉及真实 Voyage API、线上存量向量表跨维度重建流程或降维后的检索召回率变化。',
      ],
      evidence: ['adapter-parity', 'test-dimension-sync'],
    },
  ],
  verification: {
    input:
      '固定提交 `0a670ca0` 的 `embedding-batch.test.ts`：用本地回环服务与 `voyage-4-large`，以 `dimensions=256` 走 `embed(query)`、`embedBatch(document)`、`batchEmbed`，并对比 `undefined`/`256`/`512` 的 `cacheKeyData`。',
    assertion:
      '三条请求体均包含 `output_dimension: 256`；`provider.dimensions === 256`；默认配置不含 `outputDimensionality`，`256` 与 `512` 各自带独立 `outputDimensionality`。',
    result:
      '本轮未在本地安装 `openclaw` 依赖运行 vitest；结论基于固定提交 `0a670ca0dfbb6fbb12a3a0d1a258b143d336b458` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未执行本地 vitest；未测试真实 Voyage AI 远端服务、存量向量库跨维度迁移或降维对检索质量的影响。',
    command:
      '在 openclaw 仓库根目录安装依赖后运行：pnpm test extensions/voyage/embedding-batch.test.ts -t "keeps query, indexing, batch and cache dimensions in sync"',
  },
  invariants: [
    '非默认 `dimensions` 必须同时体现在在线查询、同步建索、异步批处理请求体与 `provider.dimensions` 上。',
    '缓存键仅在 `dimensions !== undefined` 时附加 `outputDimensionality`，既保住默认配置的旧缓存键，又隔离不同自定义维度的缓存。',
  ],
  codeExcerpts: [
    {
      title: '单点解构 dimensions 并四路同步透传',
      lang: 'typescript',
      code: `const { dimensions } = options;
const provider = createRemoteEmbeddingProvider({
  buildRequestFields: (kind) => voyageEmbeddingRequestFields(kind, dimensions),
});
if (dimensions !== undefined) provider.dimensions = dimensions;
const cacheKeyData = {
  provider: 'voyage',
  model: client.model,
  ...(dimensions === undefined ? {} : { outputDimensionality: dimensions }),
};`,
      caption: '本站精简代码，展示 `memory-embedding-adapter.ts` 把维度参数集中收口避免四路口径漂移。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.17',
      ref: '0a670ca',
      url: 'https://github.com/openclaw/openclaw/commit/0a670ca0dfbb6fbb12a3a0d1a258b143d336b458',
      change: '在 Voyage 嵌入适配器中将 `dimensions` 同步透传到查询、建索、批处理与 `cacheKeyData`，防止跨路径维度不一致。',
    },
  ],
  engineeringChecklist: [
    '给嵌入模型增加可选降维参数（Matryoshka / `output_dimension`）时，用同一条端到端单测同时断言查询、建索、批处理和缓存键四处口径。',
    '缓存键中对默认未配置项保持省略（而非写 `undefined`），防止升级代码后令所有默认配置的既有缓存大面积失效。',
    '切换已有记忆库的向量维度时，单独设计索引重建或版本隔离方案，不要指望单靠请求参数一致就能混查新旧向量。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['ant-embeddings-vs-grep', 'anthropic-agent-memory'],
};

export default teardown;
