import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'harness2-recursion',
  repo: 'google-research/harness2',
  repoUrl: 'https://github.com/google-research/harness2',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '6868817518876de8fd170c6a8354daca273b6191',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'Harness² 如何让改进者和评审看到不同的信息？',
  subtitle: '从改进者可见字段到盲评编号的两道检查',
  domain: '评测与训练',
  mechanisms: ['数据隔离', '参数校验', '评分规则'],
  scenarios: ['评测结果失真'],
  difficulty: '入门',
  readMinutes: 2,
  oneLiner: '同一批候选昨天盲评了一次，今天重跑却发现 A 和 B 对调了。要解释评分差异，先要能重建当时的匿名映射。',
  keyFindings: ['提示词检查只覆盖列出的字段和字面片段；匿名顺序可复现。', '候选先排序再洗牌，输入枚举的偶然顺序不会改变匿名映射。'],
  sourceFiles: [
    {
      path: 'harness2/core/spec.py',
      symbol: 'selection_checks',
      role: '检查对改进者可见的说明字段',
      id: 'ref-1',
      lines: [105, 126],
    },
    {
      path: 'harness2/core/spec.py',
      symbol: 'RunView',
      role: '运行结果视图不直接传分数',
      id: 'ref-2',
      lines: [176, 189],
    },
    {
      path: 'harness2/core/selection.py',
      symbol: 'assign_ids',
      role: '按任务、候选数量参数和模式生成稳定的匿名编号',
      id: 'ref-3',
      lines: [71, 86],
    },
  ],
  sections: [
    {
      heading: '改进者能读到什么？',
      body: [
        '`BenchPrompts` 逐个检查可见字段。文本转小写后若包含 score、grader 等指定片段，构造就会报错。运行完成后提供给改进方法的 `RunView` 也不直接携带评分。',
        '这是字面检查，正常的业务词也可能命中；换一种说法仍可能泄露评价标准。',
      ],
      evidence: ['ref-1', 'ref-2'],
    },
    {
      heading: '把评审顺序与文件枚举顺序分开',
      body: [
        '`assign_ids` 先对候选标签排序，再按任务、k 和模式生成稳定的洗牌顺序。即使读取目录的顺序发生变化，同样的候选集和参数仍能重建匿名编号。',
        '比较两次结果时，应保存匿名映射和任务参数，不能假定不同任务中的 A 是同一方法。',
      ],
      evidence: ['ref-3'],
    },
  ],
  invariants: ['盲评需要保存编号到原候选的对应关系，不应靠字母本身推断来源。'],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: '6868817',
      url: 'https://github.com/google-research/harness2/commit/6868817518876de8fd170c6a8354daca273b6191',
      change: '首次建立 Google Research Harness² 源码拆解：覆盖三轴解耦、防作弊构造期校验、隔离提案采收与确定性匿名选择池。',
    },
    {
      date: '2026.12.24',
      ref: '审校 68688175',
      url: 'https://github.com/google-research/harness2/commit/6868817518876de8fd170c6a8354daca273b6191',
      change: '提示词检查只覆盖列出的字段和字面片段；匿名顺序可复现。',
    },
  ],
  engineeringChecklist: ['对可见字段输入包含评分词的文本，检查具体拒绝位置。', '打乱原始候选顺序再分配编号，核对映射是否一致。'],
  relatedLessonIds: ['multi-agent-and-harness2', 'evals-and-verification'],
  relatedArticleIds: ['google-adk-context-architecture', 'anthropic-harness-long-running-apps'],
  verification: {
    input: '给可见字段填入含 score 的文本，再改变候选文件的枚举顺序。',
    assertion: '前者会触发字段校验。标签集合和任务参数不变时，枚举顺序不会改变编号。',
    result: '已在固定版本 68688175 核对 selection_checks、RunView、assign_ids。',
    limit: '本次未运行上游测试。匿名标签无法掩盖产物正文中自带的作者信息。',
  },
};

export default teardown;
