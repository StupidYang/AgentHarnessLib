import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opencode-permission-sandbox',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript / Rust',
  subsystem: 'sandbox',
  commitSha: 'd916b9a71b96bc1228586c0efe189ced59dc0bfe',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'OpenCode 的权限规则，为什么换一种组合方式就变了？',
  subtitle: '用同一条允许规则比较覆盖与后备组合',
  difficulty: '专家',
  readMinutes: 3,
  oneLiner: '假设基础规则要求某项操作询问用户，项目规则明确允许。两种组合看起来都会允许。把基础规则换成明确拒绝，差异才出现。',
  keyFindings: ['覆盖规则可以改变明确结论，后备规则只处理待询问或未命中的情况。', '同一普通规则列表中，后面的匹配项优先于前面的匹配项。'],
  sourceFiles: [
    {
      path: 'packages/core/src/permission/policy.ts',
      symbol: 'matchLast',
      role: '规则追加、后备组合及最后命中',
      id: 'ref-1',
      lines: [74, 103],
    },
    {
      path: 'packages/core/src/permission/policy.ts',
      symbol: 'evaluateRule',
      role: '递归比较 override、fallback 及默认询问',
      id: 'ref-2',
      lines: [105, 126],
    },
  ],
  diagramTitle: '同一条补充规则，组合方式不同',
  diagramCaption: '固定补充规则为 allow，假设动作与资源均匹配。',
  diagramSvg: `<svg viewBox="0 0 820 208" width="820" height="208" role="img" aria-label="同一条补充规则，组合方式不同">
<rect x="1" y="1" width="818" height="206" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
<text x="26" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">基础结论</text>
<text x="299" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">使用 override</text>
<text x="551" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">使用 fallback</text>
<path d="M16 48H804" stroke="var(--border)" />
<text x="26" y="79" font-size="15" font-weight="500" fill="var(--text)">deny</text>
<text x="299" y="79" font-size="15" font-weight="500" fill="var(--text)">allow</text>
<text x="551" y="79" font-size="15" font-weight="650" fill="var(--accent)">deny</text>
<path d="M16 96H804" stroke="var(--border)" />
<text x="26" y="127" font-size="15" font-weight="500" fill="var(--text)">ask</text>
<text x="299" y="127" font-size="15" font-weight="500" fill="var(--text)">allow</text>
<text x="551" y="127" font-size="15" font-weight="650" fill="var(--accent)">allow</text>
<path d="M16 144H804" stroke="var(--border)" />
<text x="26" y="175" font-size="15" font-weight="500" fill="var(--text)">未命中</text>
<text x="299" y="175" font-size="15" font-weight="500" fill="var(--text)">allow</text>
<text x="551" y="175" font-size="15" font-weight="650" fill="var(--accent)">allow</text>
</svg>`,
  sections: [
    {
      heading: '同一层的顺序如何生效？',
      body: [
        '普通规则列表从后向前寻找同时匹配动作和资源的条目。`override` 对普通列表追加新规则；对于已经组合的策略，先尝试新层，未命中才回到基础层。',
        '因此把项目配置作为覆盖层时，后来的明确匹配可以改变原有结论。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '基础层已经拒绝时还读后备层吗？',
      body: [
        '`fallback` 先求基础结果。如果已经得到 allow 或 deny，就原样返回。只有没有匹配或者结果是 ask 时，才尝试后备策略。',
        '两层都未给出可用结论时，公开求值入口默认询问。评审配置应把明确拒绝、要求询问、未命中分为三个测试。',
      ],
      evidence: ['ref-2'],
    },
  ],
  invariants: ['后备规则不能改写基础层已经给出的明确允许或拒绝。'],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'd916b9a',
      url: 'https://github.com/anomalyco/opencode/commit/d916b9a71b96bc1228586c0efe189ced59dc0bfe',
      change: '首次建立 OpenCode 权限代数、ManagedPolicy、Worktree 策略与 Rust process-daemon v9 源码拆解。',
    },
    {
      date: '2026.12.24',
      ref: '审校 d916b9a7',
      url: 'https://github.com/anomalyco/opencode/commit/d916b9a71b96bc1228586c0efe189ced59dc0bfe',
      change: '覆盖规则可以改变明确结论，后备规则只处理待询问或未命中的情况。',
    },
  ],
  engineeringChecklist: ['固定动作和资源，对比同一项目规则放在覆盖层和后备层的结果。', '分别输入基础拒绝、询问及未命中，检查最终决策。'],
  relatedLessonIds: ['agent-loop-protocol', 'tools-and-mcp'],
  relatedArticleIds: ['anthropic-claude-code-best-practices', 'openai-harness-engineering'],
  verification: {
    input: '基础层匹配 deny，补充层匹配 allow。',
    assertion: '使用 override 得到 allow，使用 fallback 保持 deny。',
    result: '已在固定版本 d916b9a7 核对 matchLast、evaluateRule。',
    limit: '本次未运行上游测试。这里只分析规则求值，不能据此断言系统层沙箱已经生效。',
  },
};

export default teardown;
