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
  subtitle: '先找不会拆开工具回执的切点，再确认摘要调用能沿用哪些模型参数',
  difficulty: '专家',
  readMinutes: 5,
  oneLiner: '同一条助手消息发起两个工具调用，先后得到结果。若按最近若干 token 直接切开，保留区可能只剩第二个结果。',
  keyFindings: ['切点只检查待答调用计数，不能把计数平衡解释成逐个调用 ID 已验证。', '计数未平衡时，保留范围向历史前端扩展，可能最终没有可压缩的区间。', '另一个版本的摘要请求仅在服务方和模型相同、目标支持该档位时沿用最近一次请求的推理力度。'],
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
    {
      id: 'summary-target',
      commitSha: '55a4385e0d159e16a8f49ad71c7b946029ebe1cc',
      path: 'packages/compaction/compaction-basic/src/summarizer.ts',
      symbol: 'summarizeWithLlm',
      lines: [177, 199],
      role: '选出摘要目标并查询该模型的能力',
    },
    {
      id: 'effort',
      commitSha: '55a4385e0d159e16a8f49ad71c7b946029ebe1cc',
      path: 'packages/compaction/compaction-basic/src/summarizer.ts',
      symbol: 'routedEffort',
      lines: [217, 237],
      role: '核对最近的请求路由和支持的档位，决定是否传入推理力度',
    },
    {
      id: 'test-model-default',
      commitSha: '55a4385e0d159e16a8f49ad71c7b946029ebe1cc',
      path: 'packages/compaction/compaction-basic/tests/compaction-basic.spec.ts',
      symbol: 'defaultEffort',
      lines: [3248, 3255],
      role: '仅在测试模型能力中指定 high 为默认档',
    },
    {
      id: 'effort-test',
      commitSha: '55a4385e0d159e16a8f49ad71c7b946029ebe1cc',
      path: 'packages/compaction/compaction-basic/tests/compaction-basic.spec.ts',
      symbol: 'runSummarize',
      lines: [3273, 3319],
      role: '比较同路由、换模型与缺少推理档位时适配器实际收到的选项',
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
    {
      heading: '切点选好后，摘要模型要照搬刚才的推理力度吗？',
      body: [
        '假设 A、B 都有了回执，历史中已有一段可以交给模型概括。这次单看 `55a4385` 的摘要请求。该版本先用单独配置的摘要路由，未配置时使用对话路由。假设最近一次请求头在对话路由上选择了 `max`。',
        '代码先确定摘要使用的服务方和模型，再查询目标模型支持的推理档位。只有最近一次请求头的服务方、模型都相同，且它指定的档位还在目标支持列表里，才把这个值写进摘要请求。即使两边碰巧都支持同名档位，换路由也不会自动沿用。',
        '在三组测试中，同路由且支持时，适配器看到 `max` 和压缩用途。改用另一条路由，另一个适配器没有收到 `reasoningEffort` 属性。若保持原路由但请求头不带档位，测试适配器最终看到该测试模型配置的默认值 `high`。源码还有一个可以补测的分支。同路由若已经移除 `max`，摘要构造仍会省掉该字段。',
      ],
      evidence: ['summary-target', 'effort', 'test-model-default', 'effort-test'],
    },
  ],
  invariants: ['对按顺序闭合的工具交互，切点之前不能还有待答调用。'],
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
    {
      date: '2026.12.29',
      ref: '55a4385',
      url: 'https://github.com/deepseek-ai/deepseek-harness/commit/55a4385e0d159e16a8f49ad71c7b946029ebe1cc',
      change: '追加摘要调用的模型路由与推理参数对照。工具切点仍按原基准说明，两个版本分别取证。',
    },
  ],
  engineeringChecklist: ['让助手一次发出两个调用，把目标位置放在两个结果之间。', '检查保留区是否前移，并覆盖前移后没有可压缩内容的情况。', '保留同一段历史，分别改变摘要模型和请求头档位，检查发出的参数是否存在，再检查目标适配器的默认值。'],
  relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  relatedArticleIds: ['deepseek-harness-compaction', 'openai-responses-compaction', 'google-adk-context-architecture'],
  verification: {
    input: '连续发出两个调用，把候选切点放在第一份结果之后。另在摘要测试中对比同路由、换路由和请求头没有档位。',
    assertion: '计数仍为 1，切点继续前移；无可用区间时返回 null。摘要请求仅沿用同路由且仍受支持的推理档位。',
    result: '静态核对 841f76d3 的切点实现及 55a4385 的摘要构造和三组适配器断言，未运行上游测试。目标移除已有档位时的分支只核对了实现。',
    limit: '切点计算只核对未答数，结果对应的调用标识需要额外验证。适配器夹具未验证真实模型的缓存命中或摘要质量。',
  },
};

export default teardown;
