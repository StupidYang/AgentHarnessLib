import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-skill-optimizer-duplicates',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: 'dfd78506ec6a5833eefd05caac980135d3ac2ead',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'Deer-Flow 一条评测 query 出现两次，能否先切训练集再评？',
  subtitle: '从评分字典的键推导数据集约束',
  domain: '评测与训练',
  mechanisms: ['参数校验', '幂等与去重', '评分规则'],
  scenarios: ['评测结果失真'],
  difficulty: '入门',
  readMinutes: 2,
  oneLiner: '评分结果按问题原文索引。训练和留出样本使用同一个键会污染结果，重复采样应该使用独立的运行次数参数。',
  keyFindings: [
    '`skills/public/skill-creator/scripts/run_loop.py`（L24, L265-280）在进入 train/test 拆分与模型评测前校验评测集中的 `query` 唯一性：一旦发现重复 query，抛出 `ValueError` 并由 CLI 给出明确错误 `duplicate query in --eval-set; use --runs-per-query for repeated trials`。',
    '`tests/skills/test_skill_creator_eval_output.py`（L80-96）的 `test_optimizer_rejects_duplicate_queries_before_evaluation` 参数化测试了同标签重复和异标签重复两种样本，均在拆分和评测发起前被拦截。',
    '需要明确边界：此处拦截的是精确文本重复的 query，不声称对语义近义句或改写句做语义级去重。',
  ],
  sourceFiles: [
    {
      id: 'deerflow-run-loop-dup-check',
      path: 'skills/public/skill-creator/scripts/run_loop.py',
      symbol: 'duplicate query in --eval-set',
      lines: [265, 282],
      role: '在拆分评测集前拒绝重复 query 并提示使用 `--runs-per-query` 替代重复样本行。',
    },
    {
      id: 'test-deerflow-dup-queries',
      path: 'tests/skills/test_skill_creator_eval_output.py',
      symbol: 'test_optimizer_rejects_duplicate_queries_before_evaluation',
      lines: [80, 96],
      role: '分别用同标签和异标签重复 query 验证优化器在切分与评测前直接报错退出。',
    },
  ],
  diagramTitle: 'Deer-Flow Skill 优化器评测集准入：切分前拒绝重复 query',
  diagramCaption: '先拦精确重复 query，再切 train/holdout，防止同一文本跨集合泄漏或同题异标。',
  diagramSvg: `<svg viewBox="0 0 820 226" width="820" height="226" role="img" aria-label="Deer-Flow Skill 优化器切分前拒绝重复 query">
  <rect x="1" y="1" width="818" height="224" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="26" width="212" height="126" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="124" y="56" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">读取 --eval-set</text>
  <text x="124" y="86" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">含两条相同 query 文本</text>
  <text x="124" y="110" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">（同标签 或 异标签）</text>

  <path d="M234 89h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="266" y="26" width="256" height="126" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="394" y="56" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">拆分前唯一性门禁</text>
  <text x="394" y="86" font-size="11.5" text-anchor="middle" fill="var(--text)">检测重复 query → 立刻拒绝</text>
  <text x="394" y="110" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">不进入 split_eval_set</text>
  <text x="394" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">不消耗任何模型评测调用</text>

  <path d="M526 89h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="558" y="26" width="244" height="126" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="680" y="56" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">正确做法</text>
  <text x="680" y="86" font-size="11.5" text-anchor="middle" fill="var(--text)">保持评测集 query 唯一</text>
  <text x="680" y="110" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">用 --runs-per-query 控制</text>
  <text x="680" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">单条 query 的重复试验次数</text>

  <rect x="18" y="170" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="193" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">只拦截精确重复文本，不代表对语义近义句或改写问法做语义级去重。</text>
</svg>`,
  sections: [
    {
      heading: '同一问题要跑三次，该复制三行吗？',
      body: [
        '设训练样本和留出样本都叫“读取昨天的日志”。即使标签不同，只要结果字典按问题文本索引，两次评分就会竞争同一个键。先切集合再检查，还可能让这对样本分别落到两边。',
        '入口比较 `query` 集合大小与样本总数，在评测前拒绝完全重复的文本。如果只是要观察三次采样的波动，应保留一条样本并设置 `--runs-per-query 3`。换一种措辞会产生新的键，仍需另外排查语义泄漏。',
      ],
      evidence: ['deerflow-run-loop-dup-check', 'test-deerflow-dup-queries'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content: '本轮未在本地安装 `deer-flow` 依赖运行 pytest；结论基于固定提交 `dfd78506` 源码与单测静态核对，仅覆盖精确文本重复，不涉及语义近义句去重。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `dfd78506` 的 `run_loop.py` 与 `test_skill_creator_eval_output.py`：构造含两条相同 query 文本（同标签与异标签各一组）的 `--eval-set`。',
    assertion:
      '两组重复输入均在拆分和评测发起前被拒绝，并提示使用 `--runs-per-query`。',
    result:
      '本轮未在本地安装 `deer-flow` 测试依赖运行 pytest；结论基于固定提交 `dfd78506ec6a5833eefd05caac980135d3ac2ead` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，不覆盖语义近义句或大小写/标点变体的相似度检测。',
    command:
      '在 deer-flow 仓库安装测试依赖后运行：pytest -q tests/skills/test_skill_creator_eval_output.py -k "duplicate_queries"',
  },
  invariants: [
    '评测集在进入 `split_eval_set` 与任何模型调用前，所有 query 文本必须唯一，无论重复行标签相同还是相反。',
  ],
  codeExcerpts: [
    {
      title: '拆分前拒绝重复 query',
      lang: 'python',
      code: `try:
    train_set, test_set = split_eval_set(eval_set, holdout=args.holdout)
except ValueError as exc:
    parser.error("duplicate query in --eval-set; use --runs-per-query for repeated trials")`,
      caption: '本站精简示例，展示 `run_loop.py` 在拆分前拦截重复 query 的 fail-fast 门禁。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: 'dfd7850',
      url: 'https://github.com/bytedance/deer-flow/commit/dfd78506ec6a5833eefd05caac980135d3ac2ead',
      change: '在 Skill 优化器 `run_loop.py` 中于切分前拒绝重复 query，防止数据泄漏与同题异标。',
    },
    {
      date: '2026.12.24',
      ref: '审校 dfd78506',
      url: 'https://github.com/bytedance/deer-flow/commit/dfd78506ec6a5833eefd05caac980135d3ac2ead',
      change: '以相同文本跨集合造成评分键冲突为例，限定为精确相等。',
    },
  ],
  engineeringChecklist: [
    '任何自动优化/微调评测集在切分 train/holdout 前先做严格主键唯一性校验，发现重复直接报错而非静默丢弃。',
    '用独立参数（如 `--runs-per-query`）控制单题多次采样方差，不要通过在评测集里复制样本行来实现。',
  ],
  relatedLessonIds: ['evals-and-verification', 'project-context-skills'],
  relatedArticleIds: ['anthropic-demystifying-evals'],
};

export default teardown;
