import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-ai-choice-scoring',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '8de4b925552b6d4bc92053d11ae78fe5f1d67dc1',
  analyzedDate: '2026.12',
  sortOrder: 20261215,
  title: 'Inspect AI 单选题答了 A/B，为什么曾经也能得分？',
  subtitle: '同一条模型输出，在选项提取器和评分器之间走一遍。',
  domain: '评测与训练',
  mechanisms: ['评分规则', '结果校验'],
  scenarios: ['评测结果失真'],
  difficulty: '入门',
  readMinutes: 6,
  oneLiner: '试卷只有 A、B、C 三个选项，标准答案是 A。模型写下 `ANSWER: A/B`。如果你保存的评测日志里只剩下“答对了”，你会怎么发现它其实给了两个答案？',
  keyFindings: [
    '宽松解析先读到了 A。丢掉斜杠后面的文本，评分器就没有机会知道还有一个 B。',
    '带选项列表的单选题不应选中任何一项。多选题可以提取 A 和 B，最后还要比较完整的目标集合。',
    '保留模型原文、解析结果、题型和判分原因，才能区分模型改进与解析规则变化。',
  ],
  sourceFiles: [
    {
      id: 'parse',
      path: 'src/inspect_ai/solver/_multiple_choice.py',
      symbol: 'parse_answers',
      lines: [82, 160],
      role: '严格匹配失败后，宽松路径保留尾部文本并检查是否还有答案。',
    },
    {
      id: 'suffix',
      path: 'src/inspect_ai/solver/_multiple_choice.py',
      symbol: '_separated_choice_labels',
      lines: [212, 250],
      role: '识别更多有效标签、无法读全的列表和普通解释。',
    },
    {
      id: 'score',
      path: 'src/inspect_ai/scorer/_choice.py',
      symbol: 'invalid_response_format',
      lines: [80, 135],
      role: '把选中位置与标准答案比较，区分无回复和无可用选项。',
    },
    {
      id: 'no-list',
      path: 'src/inspect_ai/_util/pattern.py',
      symbol: 'ANSWER_PATTERN_LETTER',
      lines: [18, 31],
      role: '独立字母评分器只有原文，没有本题的可选标签集合。',
    },
    {
      id: 'single',
      path: 'tests/solver/test_multiple_choice.py',
      symbol: 'test_hedged_answer_marks_no_choice',
      lines: [669, 702],
      role: '单选情况下，候选集合应为空且不得分。',
    },
    {
      id: 'multi',
      path: 'tests/solver/test_multiple_choice.py',
      symbol: 'test_multiple_correct_reads_every_separated_choice',
      lines: [706, 727],
      role: '多选情况下保留完整选项集合。',
    },
    {
      id: 'explain',
      path: 'tests/solver/test_multiple_choice.py',
      symbol: 'test_separator_followed_by_explanation_keeps_answer',
      lines: [729, 769],
      role: '解释文本不应被误读成第二个选项。',
    },
    {
      id: 'partial',
      path: 'tests/solver/test_multiple_choice.py',
      symbol: 'test_partially_read_list_gets_no_credit',
      lines: [800, 836],
      role: '标签序列只读到一部分时，禁止按前缀给分。',
    },
  ],
  sections: [
    {
      heading: '从一个被截短的答案开始',
      body: [
        '选择题的处理分两步。求解器把文本变成选项标记，评分器只比较标记和目标。如果第一个环节把 A/B 读成 A，第二个环节即使完全正确，也会给出一个错误的满分。',
        '问题出在兼容旧输出格式的宽松匹配中。它能在标点处停下，于是先捕获 A。修复保留了这次匹配后面的文本 `/B`，还把本题允许的标签传给下一步。现在可以判断，这个斜杠后面到底是另一个选项，还是补充说明。',
      ],
      evidence: ['parse', 'suffix'],
    },
    {
      heading: '四张答卷，先预测提取结果',
      body: ['固定选项集合为 A、B、C、D。下面只改变输出文本和是否允许多选。'],
      bullets: [
        '单选 `ANSWER: A/B`。发现两个不同的可用标签，选中集合为空。标准答案为 A 时判错，原因是格式不可用。',
        '多选 `ANSWER: A/B`。保留 A 和 B。只有标准答案也是这两个选项时才匹配。',
        '单选 `ANSWER: B / Paris`。Paris 是解释，保留 B。看到分隔符就拒绝会错杀这种写法。',
        '多选 `ANSWER: A/B/E`。列表已经开始，但 E 不在本题选项里。不能只交出前两个有效标签，整组不选。',
      ],
      evidence: ['single', 'multi', 'explain', 'partial'],
    },
    {
      heading: '同一条字符串，换个入口会怎样',
      body: [
        '`choice()` 拿得到题目的选项。它能按题目顺序比对结果，必要时还原打乱过的选项。目标为 A、模型提供了文本却没有合法选择时，返回错误并标注 `invalid_response_format`。真正没有回复会得到另一种原因。分析格式问题时，别把这两类样本从分母里删掉。',
        '独立的字母提取规则没有这份选项表。例如只有四个选项时，`C / x` 里的 x 对该题无效，选择题解析可以保留 C。只读字母的入口没有题目范围，末尾单独的 x 也可能被视为第二个答案。比较两个系统之前，先写清究竟使用了哪条评分路径。',
      ],
      evidence: ['score', 'no-list'],
      callout: {
        type: 'practice',
        title: '先重放旧输出，再评新模型',
        content: '取相同的历史答卷，分别用新旧解析器判一次，列出从对变错和从错变对的样本。先解释解析器带来的差值，再固定新规则比较模型。',
      },
    },
  ],
  verification: {
    input: '固定选项和目标，替换为含分隔符的双选、尾随解释、重复标签、无效标签和长空白。',
    assertion: 'A/B 在单选时不选，在多选时保留两个标签。解释文本不应被当成额外答案。无效列表不按合法前缀计分。',
    result: '在上游根目录用 Python 3.12 运行下列两个完整测试文件，233 项通过。测试使用构造输出和模拟模型。',
    limit: '用例数不能当成线上误判率。题型、可用选项和评分入口变化都会影响结论。',
    command: 'python -m pytest -q -o addopts= tests/solver/test_multiple_choice.py tests/scorer/test_answer.py',
  },
  invariants: ['单选不可把两个不同的有效答案降为第一个。', '多选按完整选项集合比较。', '无答案和格式错误需要保留各自的原因。'],
  codeExcerpts: [
    {
      title: '拿四份答卷检查解析结果',
      lang: 'python',
      code: '# 本站示例。在已安装该版本 Inspect AI 的环境里执行。\nfrom types import SimpleNamespace as Box\nfrom inspect_ai.solver._multiple_choice import parse_answers\n\ndef selected(text, multi):\n    state = Box(choices=list("ABCD"), output=Box(completion=text))\n    return parse_answers(state, multi)\n\nassert selected("ANSWER: A/B", False) == set()\nassert selected("ANSWER: A/B", True) == {"A", "B"}\nassert selected("ANSWER: B / Paris", False) == {"B"}\nassert selected("ANSWER: A/B/E", True) == set()',
      caption: '直接调用该版本的内部解析函数，只检查选中了什么。评分器的最终结果另见上游测试。',
    },
  ],
  crossRepoCompare: [
    {
      repo: 'harbor-framework/harbor',
      approach: '在原任务已有数据的情况下，重新运行评分器。',
      tradeoff: '重评负责复用数据。这里关注的是，同一条原始输出为什么可能得到不同判定。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.15',
      ref: '8de4b92',
      url: 'https://github.com/UKGovernmentBEIS/inspect_ai/commit/8de4b925552b6d4bc92053d11ae78fe5f1d67dc1',
      change: '保留宽松匹配后的文本，检测完整的分隔选项，避免把存在歧义的答案算成第一个选项。',
    },
  ],
  engineeringChecklist: ['为解析器固定一批原始输出，保留题型、选项集合、目标和期望标记。', '同时测试遗漏答案和误拒解释这两个方向。', '模型和评分器一起升级时，先把旧答卷交给两个评分版本重放。'],
  relatedLessonIds: ['evals-and-verification'],
  relatedArticleIds: ['meituan-merchant-agent-eval', 'langchain-docs-agent-trace-eval'],
};

export default teardown;
