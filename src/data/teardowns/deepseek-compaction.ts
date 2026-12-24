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
  title: 'DeepSeek Harness 压缩历史时，怎样避免只留下工具结果？',
  subtitle: '从 token 预算选出的候选位置退到未答调用数归零的位置',
  difficulty: '专家',
  readMinutes: 3,
  oneLiner: '同一条助手消息发起两个工具调用，先后得到结果。若按最近若干 token 直接切开，保留区可能只剩第二个结果。',
  keyFindings: ['切点只检查待答调用计数，不能把计数平衡解释成逐个调用 ID 已验证。', '计数未平衡时，保留范围向历史前端扩展，可能最终没有可压缩的区间。'],
  sourceFiles: [
    {
      path: 'packages/compaction/compaction/src/tool-pairing.ts',
      symbol: 'eventDelta',
      role: '统计一条事件引起的未答数量变化',
      id: 'ref-1',
      lines: [29, 38],
    },
    {
      path: 'packages/compaction/compaction/src/tool-pairing.ts',
      symbol: 'toolPairingBalancedBefore',
      role: '判断指定事件前后的切点',
      id: 'ref-2',
      lines: [95, 126],
    },
    {
      path: 'packages/compaction/compaction-basic/src/region.ts',
      symbol: 'selectCompactableRange',
      role: '按保留预算找初始位置，再向前移动到平衡切点',
      id: 'ref-3',
      lines: [118, 155],
    },
  ],
  diagramTitle: '两个调用只返回一个结果时不能切开',
  diagramCaption: '假设开始时没有待答工具。此表只推演工具计数，实际还需考虑可压缩范围。',
  diagramSvg: `<svg viewBox="0 0 820 256" width="820" height="256" role="img" aria-label="两个调用只返回一个结果时不能切开">
<rect x="1" y="1" width="818" height="254" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
<text x="26" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">新增事件</text>
<text x="299" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">待答调用数</text>
<text x="551" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">该事件之后</text>
<path d="M16 48H804" stroke="var(--border)" />
<text x="26" y="79" font-size="15" font-weight="500" fill="var(--text)">发出 A 和 B</text>
<text x="299" y="79" font-size="15" font-weight="500" fill="var(--text)">0 → 2</text>
<text x="551" y="79" font-size="15" font-weight="650" fill="var(--accent)">仍有调用未返回</text>
<path d="M16 96H804" stroke="var(--border)" />
<text x="26" y="127" font-size="15" font-weight="500" fill="var(--text)">A 返回</text>
<text x="299" y="127" font-size="15" font-weight="500" fill="var(--text)">2 → 1</text>
<text x="551" y="127" font-size="15" font-weight="650" fill="var(--accent)">不能切开</text>
<path d="M16 144H804" stroke="var(--border)" />
<text x="26" y="175" font-size="15" font-weight="500" fill="var(--text)">普通消息</text>
<text x="299" y="175" font-size="15" font-weight="500" fill="var(--text)">1 → 1</text>
<text x="551" y="175" font-size="15" font-weight="650" fill="var(--accent)">仍不能切开</text>
<path d="M16 192H804" stroke="var(--border)" />
<text x="26" y="223" font-size="15" font-weight="500" fill="var(--text)">B 返回</text>
<text x="299" y="223" font-size="15" font-weight="500" fill="var(--text)">1 → 0</text>
<text x="551" y="223" font-size="15" font-weight="650" fill="var(--accent)">计数已平衡</text>
</svg>`,
  sections: [
    {
      heading: '把调用与返回写成一列数',
      body: [
        '从没有待答请求的地方开始。包含两次调用的助手消息把计数从 0 推到 2，第一份结果使它回到 1，第二份结果到达后才回到 0。普通事件对这个计数没有影响。',
        '即使中间夹着普通文本，切在两份结果之间仍会拆开调用与结果。',
      ],
      evidence: ['ref-1', 'ref-2'],
    },
    {
      heading: '预算先给候选位置，再检查能否切开',
      body: [
        '`selectCompactableRange` 从尾部向前累计希望保留的 token，再检查保留区第一项之前是否平衡。若不平衡就继续向前退，宁可多保留一段。',
        '如果一直退到可压缩区起点，函数返回 null，避免为了满足预算强行切开未完成的交互。',
      ],
      evidence: ['ref-3'],
    },
  ],
  invariants: ['切点不能让一份工具结果与发起它的那轮对话分处两段。'],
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
      change: '【T-07-E1 演进】梳理实验性 `session-auto-resume` 续跑与持久化会话/压缩检查点的衔接：按上轮是否过 `settleMs` 区分自动续跑（`policy`）与确认后续跑（`unsettledPolicy="ask"`），恢复时重放完整日志并重建 `turnProjection` 与内存偏移（不宣称外部副作用 exactly-once）；同步标注 `Session` 同步历史读接口 `@deprecated`。',
    },
    {
      date: '2026.12.24',
      ref: '审校 841f76d3',
      url: 'https://github.com/deepseek-ai/deepseek-harness/commit/841f76d3c51966375ebed9b25512ebce4ac02079',
      change: '切点只检查待答调用计数，不能把计数平衡解释成逐个调用 ID 已验证。',
    },
  ],
  engineeringChecklist: ['让助手一次发出两个调用，把目标位置放在两个结果之间。', '检查保留区是否前移，并覆盖前移后没有可压缩内容的情况。'],
  relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  relatedArticleIds: ['deepseek-harness-compaction', 'openai-responses-compaction', 'google-adk-context-architecture'],
  verification: {
    input: '连续发出两个调用，把候选切点放在第一份结果之后。',
    assertion: '计数仍为 1，切点继续前移；无可用区间时返回 null。',
    result: '已在固定版本 841f76d3 核对 eventDelta、toolPairingBalancedBefore、selectCompactableRange。',
    limit: '本次未运行上游测试。计数只描述这个切点，无法检查每个结果是否对应正确的调用标识。',
  },
};

export default teardown;
