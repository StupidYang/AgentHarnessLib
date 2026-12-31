import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'google-adk-judge-rationale',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: 'cf5334bf61bc7cd509b4629046d864faca7cadcb',
  analyzedDate: '2026.12',
  sortOrder: 20261216,
  title: 'Google ADK 评测只给分时，如何区分评分器依据和运行元数据？',
  subtitle: '拆解 `LlmAsJudge` 与 `LocalEvalService`：把 `rationale` 与 `metadata` 分字段透传，让失败原因可追溯又不混口径。',
  domain: '评测与训练',
  mechanisms: ['评分规则', '轨迹记录'],
  scenarios: ['评测结果失真'],
  difficulty: '入门',
  readMinutes: 6,
  oneLiner:
    'LLM-as-a-Judge 评测如果只返回一个冷冰冰的 `score: 0.0`，工程师既看不出裁判模型为何扣分，也很难把“裁判自然语言理由”和“多次采样明细/模型配置”分开消费。Google ADK 在 `AutoRaterScore` 与 `PerInvocationResult` 中把 `rationale`（评分依据）和 `metadata`（运行元数据）作为独立字段贯穿整条评估管道。',
  keyFindings: [
    '`AutoRaterScore`（`llm_as_judge.py` L55-58）在分数之外提供可选 `rationale: str | None = None`；`_evaluate_single_sample()`（L167-203）将裁判解析出的 `auto_rater_score.rationale` 原样写入单次样本结果，与分数并存。',
    '在 `LocalEvalService` 层，`PerInvocationResult` 将顶层人类可读的 `rationale`（如 `"Wrong city."`）与结构化 `metadata`（如采样列表 `samples: [{"rationale": ..., "score": ...}]`）分字段保存，调用方既可以直接展示摘要依据，也能按需下钻原始样本元数据。',
    '必须保持口径清醒：裁判模型给出的 `rationale` 只是裁判自身的解释文本，不是客观真值证明；不同裁判模型之间的评分一致性仍需独立校准。',
  ],
  sourceFiles: [
    {
      id: 'adk-autorater-score',
      path: 'src/google/adk/evaluation/llm_as_judge.py',
      symbol: 'AutoRaterScore',
      lines: [55, 62],
      role: '定义带可选 `rationale: str | None` 的裁判打分模型。',
    },
    {
      id: 'adk-eval-single-sample',
      path: 'src/google/adk/evaluation/llm_as_judge.py',
      symbol: '_evaluate_single_sample',
      lines: [167, 204],
      role: '调用裁判模型并将 `auto_rater_score.rationale` 透传到单样本评估结果对象中。',
    },
    {
      id: 'test-adk-forward-rationale',
      path: 'tests/unittests/evaluation/test_local_eval_service.py',
      symbol: 'test_evaluate_forwards_rationale_and_metadata',
      lines: [2961, 3020],
      role: '用带 `rationale` 与 `metadata` 的自定义评估器验证 `LocalEvalService` 将两类信息分别透传而不混淆。',
    },
  ],
  diagramTitle: 'Google ADK LLM-as-a-Judge：分数、评分依据（rationale）与运行元数据（metadata）三轨透传',
  diagramCaption: '把自然语言裁判理由和结构化采样元数据拆成独立字段，避免把日志字段和评分解释搅成一团字符串。',
  diagramSvg: `<svg viewBox="0 0 820 236" width="820" height="236" role="img" aria-label="Google ADK 评分器依据与元数据分轨透传">
  <rect x="1" y="1" width="818" height="234" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="212" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="124" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">LlmAsJudge 裁判输出</text>
  <text x="124" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">AutoRaterScore</text>
  <text x="124" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">score: 0.0</text>
  <text x="124" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">rationale: "Wrong city."</text>

  <path d="M234 94h32m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="270" y="24" width="254" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="397" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">PerInvocationResult</text>
  <text x="397" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">score + eval_status（结论）</text>
  <text x="397" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">rationale（裁判自然语言依据）</text>
  <text x="397" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">metadata（多次采样等运行元数据）</text>

  <path d="M528 94h32m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="564" y="24" width="238" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="683" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">LocalEvalService / CLI</text>
  <text x="683" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">两字段各自透传</text>
  <text x="683" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">无 rationale 时保持 None</text>
  <text x="683" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">不把依据误当作真值证明</text>

  <rect x="18" y="180" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="203" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">rationale 帮助工程师快速定位裁判逻辑，但不能替代人工抽检或跨模型评分校准。</text>
</svg>`,
  sections: [
    {
      heading: '为什么只存一个数字分数会让评测排错陷入盲区',
      body: [
        '当评测系统引入 LLM-as-a-Judge 时，一个 `0.0` 分背后可能是 Agent 答错了、提示词模板截断了，也可能是裁判模型自己理解偏了。如果评估器只把标量分数向上返回，工程师只能重新翻原始日志去猜扣分原因；而如果把裁判理由、多次采样明细和模型参数全都塞进同一个非结构化备注字符串里，下游 CLI 和看板又没法稳定解析。',
        'Google ADK 在 `llm_as_judge.py` 中给 `AutoRaterScore` 增加可选 `rationale: str | None = None`，并在 `_evaluate_single_sample()` 中将其显式透传给单样本结果对象。对于不产出理由的评分器，该字段保持 `None`，不会伪造默认解释。',
      ],
      evidence: ['adk-autorater-score', 'adk-eval-single-sample'],
    },
    {
      heading: '把 `rationale` 与 `metadata` 分开透传，同时警惕“把理由当真值”',
      body: [
        '`test_evaluate_forwards_rationale_and_metadata` 在 `LocalEvalService` 上构造了一个同时返回 `rationale="Wrong city."` 和 `metadata={"samples": [{"rationale": "Paris is the capital.", "score": 0.0}]}` 的评估器，验证了聚合评估结果会把两者分别保留下来，CLI 和上层报告可以独立展示结论、依据和底层采样元数据。',
        '工程上要守住一条认知边界：裁判模型写出的 `rationale` 只是模型自述的打分依据，它本身也可能产生幻觉或事后合理化，不能把“写出了看似合理的 rationale”等同于“评分客观正确”。',
      ],
      evidence: ['test-adk-forward-rationale'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `google-adk` 依赖运行 pytest，也未做跨裁判模型的评分一致性实测；结论基于固定提交 `cf5334bf` 源码与单测静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `cf5334bf` 的 `llm_as_judge.py` 与 `test_local_eval_service.py`：包含带 `rationale` 与 `metadata` 的评估器透传测试。',
    assertion:
      '`LlmAsJudge` 从 `AutoRaterScore` 透传 `rationale`；`LocalEvalService` 将 `PerInvocationResult.rationale` 与 `metadata` 分别保留给调用方。',
    result:
      '本轮未在本地安装 `google-adk` 依赖运行 pytest；结论基于固定提交 `cf5334bf61bc7cd509b4629046d864faca7cadcb` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 3 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未测试 CLI 终端渲染样式差异或不同裁判模型间的评分校准一致性。',
    command:
      '在 adk-python 仓库安装测试依赖后运行：pytest -q tests/unittests/evaluation/test_local_eval_service.py -k "forwards_rationale_and_metadata"',
  },
  invariants: [
    '评分器依据（`rationale`）与运行/采样元数据（`metadata`）作为独立字段贯穿 `PerInvocationResult`，互不覆盖。',
    '裁判输出的 `rationale` 是可观测诊断信息，而非客观真值证明。',
  ],
  codeExcerpts: [
    {
      title: '分数、依据与运行元数据三字段分离',
      lang: 'python',
      code: `PerInvocationResult(
    score=0.0,
    eval_status=EvalStatus.FAILED,
    rationale="Wrong city.",          # 人类可读的裁判依据
    metadata={"samples": samples},    # 结构化采样与运行元数据
)`,
      caption: '本站伪代码，展示 `LocalEvalService` 将评分结论、裁判依据与采样元数据分开承载的数据契约。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.16',
      ref: 'cf5334b',
      url: 'https://github.com/google/adk-python/commit/cf5334bf61bc7cd509b4629046d864faca7cadcb',
      change: '在 `LlmAsJudge` 与 `LocalEvalService` 中将裁判 `rationale` 与 `metadata` 分字段透传，提升评测失败的可诊断性。',
    },
  ],
  engineeringChecklist: [
    '自建 LLM-as-a-Judge 时，把 `score`、`rationale` 和 `metadata`（采样次数、模型名、温度等）拆成独立字段落盘。',
    '在评测界面展示 `rationale` 时明确标注它是裁判模型的解释，关键基准升级前仍须做人工抽检校准。',
    '对不产生理由的规则评分器保持 `rationale=None`，不要把空字符串和缺失字段混用。',
  ],
  relatedLessonIds: ['evals-and-verification'],
  relatedArticleIds: ['anthropic-demystifying-evals'],
};

export default teardown;
