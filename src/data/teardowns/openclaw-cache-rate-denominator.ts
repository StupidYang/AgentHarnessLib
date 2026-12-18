import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-cache-rate-denominator',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'evals-observability',
  commitSha: '30d67a2e472645d20b1e4344b752b625000056e3',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'OpenClaw 未报告缓存读的回合，算命中率时应该按 0 还是从分母排除？',
  subtitle: '拆解 `usage-accumulator.ts`、`session-cost-usage-rollup-scan.ts` 与 `google-interactions.ts`：分离“未测量输入（`cacheUnmeasuredInput`）”与“显式 0 缓存读”，且稀疏流事件不擦除已见计量。',
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner:
    '假设一个会话跑了三轮：第 1 轮命中 800 缓存读，第 2 轮供应商根本没返回 `cacheRead` 字段（未测量），第 3 轮显式报告 `cacheRead: 0`。如果把第 2 轮的输入 token 直接算进缓存命中率分母并把分子当 0，整个会话的缓存命中率就会被人为拉低。OpenClaw 把“未测量输入”单列为 `cacheUnmeasuredInput`，并在 Google 稀疏事件流中只替换新上报字段、不擦掉已见计量。',
  keyFindings: [
    '`usage-accumulator.ts`（`30d67a2e` L12-76）在 `UsageAccumulator` 中引入 `cacheReadReported?: true` 与 `cacheUnmeasuredInput?: number`：`mergeUsageIntoAccumulator()` 将未报告缓存读的回合输入单独累入 `cacheUnmeasuredInput`，从而把“未测量回合”与“显式上报 `cacheRead: 0` 的回合”彻底分开（`usage-accumulator.test.ts` L43）。',
    '事后汇总扫描 `session-cost-usage-rollup-scan.ts`（`3d247508` L49-85）的 `usageEntryTotals()` 与实时累积器保持同一口径，同样计算 `cacheUnmeasuredInput: unmeasuredCacheInput(entry.usage)`，避免实时指标和离线汇总算出来的缓存命中率打架。',
    '在提供方侧，`google-interactions.ts`（`42054aa9` L422-435）的 `updateUsage()` 明确注释“Step and completion usage are cumulative. Replace only the fields the event reports”，防止 Google 稀疏事件流把先前已经见到的缓存/用量字段擦成 `undefined`（以上均为本地观测口径，不充当实际发票）。',
  ],
  sourceFiles: [
    {
      id: 'openclaw-usage-accumulator',
      path: 'src/agents/embedded-agent-runner/usage-accumulator.ts',
      symbol: 'mergeUsageIntoAccumulator',
      lines: [12, 76],
      role: '在实时用量累积器中维护 `cacheReadReported` 与 `cacheUnmeasuredInput`，严格区分未报告缓存读与显式 0。',
    },
    {
      id: 'test-openclaw-usage-accumulator',
      path: 'src/agents/embedded-agent-runner/usage-accumulator.test.ts',
      symbol: 'distinguishes unreported reads from explicit zero',
      lines: [43, 95],
      role: '用带缓存读、无测量与显式 0 三类回合核对累积器分母口径。',
    },
    {
      id: 'openclaw-rollup-scan-unmeasured',
      commitSha: '3d247508632f05f5c160bee7699c5ccaffcc83ee',
      path: 'src/infra/session-cost-usage-rollup-scan.ts',
      symbol: 'usageEntryTotals',
      lines: [49, 85],
      role: '事后汇总（3d247508）：在 `usageEntryTotals` 中同步累入 `cacheUnmeasuredInput`，与实时累积器保持统一分母口径。',
    },
    {
      id: 'openclaw-google-sparse-usage',
      commitSha: '42054aa9a21fd7004f9def511a1c1cdb2662b334',
      path: 'packages/ai/src/providers/google-interactions.ts',
      symbol: 'updateUsage',
      lines: [420, 445],
      role: '提供方适配（42054aa9）：Google 稀疏事件只覆盖本次明确上报的字段，不擦除此前已见的缓存/用量计量。',
    },
  ],
  diagramTitle: 'OpenClaw 缓存命中率分母校准：实时累积器 + 事后汇总 + 稀疏流保护',
  diagramCaption: '三类回合分开记账：显式 0 计入分母，未测量入 cacheUnmeasuredInput 排除出命中率分母；稀疏事件不擦旧计量。',
  diagramSvg: `<svg viewBox="0 0 820 242" width="820" height="242" role="img" aria-label="OpenClaw 缓存命中率分母与稀疏用量保护">
  <rect x="1" y="1" width="818" height="240" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="186" height="146" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="111" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">三类回合样本</text>
  <text x="111" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">A: cacheRead &gt; 0</text>
  <text x="111" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">B: cacheRead 未上报</text>
  <text x="111" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">C: cacheRead === 0</text>

  <path d="M208 58h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M208 104h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M208 148h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="240" y="24" width="562" height="42" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="42" font-size="12" font-weight="700" fill="var(--accent)">A 与 C（已测量，含显式 0）→ cacheReadReported = true，计入命中率分母</text>
  <text x="256" y="58" font-size="11.5" fill="var(--text-secondary)">显式 0 真实拉低命中率，代表确实发生未命中</text>

  <rect x="240" y="76" width="562" height="42" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="94" font-size="12" font-weight="700" fill="var(--accent)">B（未报告缓存读）→ 单独记入 cacheUnmeasuredInput</text>
  <text x="256" y="110" font-size="11.5" fill="var(--text-secondary)">实时累积器与事后 rollup 扫描均将其排除出缓存命中率分母</text>

  <rect x="240" y="128" width="562" height="42" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="146" font-size="12" font-weight="700" fill="var(--accent)">Google 稀疏事件流（google-interactions.ts）</text>
  <text x="256" y="162" font-size="11.5" fill="var(--text-secondary)">updateUsage 仅覆盖新上报字段，不拿空字段擦掉先前已见的缓存读计量</text>

  <rect x="18" y="186" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="209" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">本地缓存命中率与用量汇总仅用于工程优化观测，不得当作供应商实际财务发票。</text>
</svg>`,
  sections: [
    {
      heading: '把“未知（未报告）”和“已知为 0”彻底分家，再拉齐实时与事后两套账',
      body: [
        '在跨多模型、多网关的 Agent 运行时里，不同提供方对 `cacheRead` 的上报完整度参差不齐。如果把“没返回 `cacheRead` 字段”强行当成 `0`，缓存命中率分母就会被大量未测量回合稀释；反之如果把“显式返回 `cacheRead: 0`”也排除，又会掩盖真正的缓存失效。',
        'OpenClaw 在三处协同拉齐口径：实时累积器 `usage-accumulator.ts`（`30d67a2e`）与事后扫描 `session-cost-usage-rollup-scan.ts`（`3d247508`）都通过 `unmeasuredCacheInput()` 把未报告缓存读的输入单独计入 `cacheUnmeasuredInput`；同时 Google 提供方 `google-interactions.ts`（`42054aa9`）在稀疏事件更新时只替换本次实际出现的字段，绝不把前一个 chunk 已经报过的计量擦掉。',
      ],
      evidence: ['openclaw-usage-accumulator', 'test-openclaw-usage-accumulator', 'openclaw-rollup-scan-unmeasured', 'openclaw-google-sparse-usage'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地运行 OpenClaw 测试套件；结论基于三笔固定提交（`30d67a2e`、`3d247508`、`42054aa9`）源码与单测静态核对，且本地汇总指标不等同供应商真实账单。',
      },
    },
  ],
  verification: {
    input:
      '三笔固定提交（`30d67a2e`、`3d247508`、`42054aa9`）：包含带缓存读、无测量、显式 0 三类回合以及 Google 稀疏事件流用例。',
    assertion:
      '未报告缓存读的输入累入 `cacheUnmeasuredInput` 不污染命中率分母，显式 0 保留在已测量分母中；事后汇总与实时累积口径一致；Google 稀疏事件不擦除已见计量。',
    result:
      '本轮未在本地运行 OpenClaw 测试；结论基于三笔固定提交源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 4 条引用路径、行号与符号文本。',
    limit:
      '未运行本地测试，未与真实供应商月度账单做误差对账。',
    command:
      '在 openclaw 仓库安装依赖后运行：pnpm test src/agents/embedded-agent-runner/usage-accumulator.test.ts src/infra/session-cost-usage.test.ts',
  },
  invariants: [
    '未报告缓存读的回合输入必须计入 `cacheUnmeasuredInput` 从缓存命中率分母排除；显式 `cacheRead === 0` 则必须保留在分母中。',
    '流式提供方收到稀疏 usage 事件时只能增量覆盖本次上报的字段，禁止用缺失字段擦除先前已见计量。',
  ],
  codeExcerpts: [
    {
      title: '累积器分离未测量缓存输入',
      lang: 'ts',
      code: `target.cacheUnmeasuredInput =
  (target.cacheUnmeasuredInput ?? 0) + unmeasuredCacheInput(usage);
// 仅当回合真正上报了 cacheRead（含显式 0）才标记 cacheReadReported = true`,
      caption: '摘自 `usage-accumulator.ts` L70 核心口径。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '30d67a2 / 3d24750 / 42054aa',
      url: 'https://github.com/openclaw/openclaw/commit/30d67a2e472645d20b1e4344b752b625000056e3',
      change: '统一实时累积器、事后 rollup 扫描与 Google 稀疏事件流的缓存命中率分母口径，分离未测量输入与显式 0。',
    },
  ],
  engineeringChecklist: [
    '统计 Prompt Cache 命中率时，永远把“字段缺失（unmeasured）”和“显式 0（cache miss）”分开记账，避免未支持缓存上报的模型拉偏全局指标。',
    '确保实时监控累积器与离线日志汇总脚本共享同一个 `unmeasuredCacheInput` 计算函数。',
  ],
  relatedLessonIds: ['evals-and-verification', 'context-engineering'],
  relatedArticleIds: ['anthropic-context-engineering'],
};

export default teardown;
