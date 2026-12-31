import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agno-eval-suite-cancellation',
  repo: 'agno-agi/agno',
  repoUrl: 'https://github.com/agno-agi/agno',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: 'c5d6e9bd4b322e6a13b785d7367e0f052cca6b11',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'Agno 评测中断时，哪些样本已经评分，哪些应该重跑？',
  subtitle: '区分一例失败、整套取消和聚合错误留下的检查点。',
  domain: '评测与训练',
  mechanisms: ['取消传播', '检查点', '版本校验'],
  scenarios: ['评测结果失真', '运行中断后继续'],
  difficulty: '专家',
  readMinutes: 4,
  oneLiner: '一个工具抛 CancelledError，另一次整个 Agent 返回 cancelled。两种情形名字接近，但会决定下一条样本究竟继续执行，还是只出现在报告的跳过列表里。',
  keyFindings: [
    '任务取消计数与工具内部抛异常是不同的事实。',
    '取消的报告可同时包含本轮尝试和从未执行的样本。',
    '补充版本按样本名恢复已结算结果，汇总失败仍能保留完整案例。',
  ],
  sourceFiles: [
    {
      id: 'caught',
      path: 'libs/agno/agno/eval/suite.py',
      symbol: 'cancelling',
      lines: [788, 816],
      role: '按 asyncio 任务是否真的被取消决定传播或记单样本错误。',
    },
    {
      id: 'loop',
      path: 'libs/agno/agno/eval/suite.py',
      symbol: 'CaseResult._skipped',
      lines: [1188, 1223],
      role: '取消后跳过后续样本但保留报告和结束钩子。',
    },
    {
      id: 'case-tests',
      path: 'libs/agno/tests/unit/eval/test_suite.py',
      symbol: 'test_cancelled_error_raised_inside_a_case_fails_only_that_case',
      lines: [435, 464],
      role: '单例工具错误继续，取消状态不调用评分器。',
    },
    {
      id: 'suite-test',
      path: 'libs/agno/tests/unit/eval/test_suite.py',
      symbol: 'test_cancelled_run_aborts_the_suite_and_records_skipped_cases',
      lines: [498, 527],
      role: '后续运行数为零，汇总两条失败但第二条标 skipped。',
    },
    {
      id: 'resume',
      path: 'libs/agno/agno/os/routers/evals/utils.py',
      commitSha: 'd1619641abef0fca8a2e3984c8532b96ee296e88',
      symbol: '_unfinished',
      lines: [561, 611],
      role: '按名字恢复、持久化进度并校验当前队列所有权。',
    },
    {
      id: 'error',
      path: 'libs/agno/agno/os/routers/evals/utils.py',
      commitSha: 'd1619641abef0fca8a2e3984c8532b96ee296e88',
      symbol: '_queue_snapshot',
      lines: [918, 941],
      role: '终态遭遇指标汇总错误时保留例子和 ERROR。',
    },
    {
      id: 'resume-test',
      path: 'libs/agno/tests/unit/os/routers/test_eval_suites_router.py',
      commitSha: 'd1619641abef0fca8a2e3984c8532b96ee296e88',
      symbol: 'test_reclaimed_attempt_resumes_from_checkpoint_and_rejects_late_writes',
      lines: [1557, 1602],
      role: '取消在第二例后读回第一例，只重新执行第二例。',
    },
    {
      id: 'error-test',
      path: 'libs/agno/tests/unit/os/routers/test_eval_suites_router.py',
      commitSha: 'd1619641abef0fca8a2e3984c8532b96ee296e88',
      symbol: 'test_failed_queued_run_with_a_failing_metric_stores_an_error',
      lines: [1635, 1658],
      role: '指标汇总抛异常后存 ERROR 及两条结果。',
    },
  ],
  sections: [
    {
      heading: '一条失败后，下一例还会执行吗',
      body: [
        '工具自己抛 CancelledError，但 asyncio 任务没有进入取消时，套件给当前样本记错误并继续，第二例仍成功。整个组件回复 cancelled 时，当前样本的评分器不运行；套件接下来的样本只生成 skipped 记录，不调用 Agent。',
        '测试中两个样本最后都计入 summary.failed，但第二条从未运行，具体结果里标 skipped，结束钩子也能区分。要知道实际运行或评分的分母，应读逐例字段。',
      ],
      evidence: ['caught', 'loop', 'case-tests', 'suite-test'],
    },
    {
      heading: '队列重试只接未完成的样本',
      body: [
        '补充版本让第一例完成，第二例在执行时中断。新执行者按名字取未完成项。即使配置把两个样本顺序反过来，实际调用也只有第一例一次、第二例两次。旧 Worker 的迟到写入不能覆盖新代次。',
        '另一个测试让自定义指标聚合抛错。最终评测行是 ERROR，但两条样本结果仍可取出。汇总字段错误与模型样本未执行是不同状态，不应因为一个指标失败就自动丢弃已完成案例。',
      ],
      evidence: ['resume', 'error', 'resume-test', 'error-test'],
    },
  ],
  verification: {
    input: '单例抛 CancelledError，套件收到取消态，再用队列模拟第二例执行中断及聚合错误。',
    assertion: '单例错误仍运行后续样本。套件取消保留 skipped，重试只重跑未完整结算的样本，指标故障仍持久化样本与 ERROR。',
    result: '按两个固定提交静态核对实现与断言，未运行上游测试。',
    limit: '回归使用本地假 Agent/DB，未验证真实供应商请求是否可撤回或评分统计是否有效。',
  },
  invariants: [
    '报告的 failed 总数不能单独当作已执行样本数。',
    '队列复跑以已结算样本身份为准，而非输入位置。',
  ],
  engineeringChecklist: [
    '分别比对模型调用、评委调用、skipped 和 summary.failed。',
    '让已持久化的第一例在新配置移动到列表末尾，再核复跑计数和旧 attempt 写入。',
  ],
};

export default teardown;
