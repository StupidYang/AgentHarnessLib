import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'adk-pinned-eval-fresh-session',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '5fb8895f15fab2761c36cb3b9625683ab8bd036a',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'Google ADK 固定会话 ID 后，重复评测会读到上次输入吗？',
  subtitle: '用一个只会数消息的代理检验样本独立性',
  domain: '评测与训练',
  mechanisms: ['数据隔离', '评分规则'],
  scenarios: ['评测结果失真'],
  difficulty: '入门',
  readMinutes: 3,
  oneLiner: '只发一句 hi，让代理回答自己看到过几条用户消息。第二次回答 2 就暴露了跨轮污染。',
  keyFindings: ['固定输入标识不要求重复使用上次运行的对话。', '入口委托服务执行重复推理，重复序号用于区分结果。'],
  sourceFiles: [
    {
      id: 'adk-eval-fresh-session',
      path: 'src/google/adk/evaluation/agent_evaluator.py',
      symbol: 'perform_inference',
      lines: [836, 857],
      role: '配置重复次数并收集推理结果',
    },
    {
      id: 'test-adk-eval-fresh-session',
      path: 'tests/unittests/evaluation/test_agent_evaluator.py',
      symbol: 'test_evaluate_eval_set_runs_each_repeat_in_a_fresh_pinned_session',
      lines: [187, 222],
      role: '输入、计数代理和评分阈值',
    },
  ],
  sections: [
    {
      heading: '用计数代理替代真实模型',
      body: [
        '案例将会话名固定为 `pinned`，会话里只有一条 `hi`。评测要求跑两次，预期文本为 `user messages seen 1`，匹配分数要求 1.0。若第二轮继承第一轮历史，它看到的用户消息就会增加。这样可以在不依赖模型采样的情况下观察历史泄漏。',
      ],
      evidence: ['test-adk-eval-fresh-session'],
    },
    {
      heading: '重复序号与会话历史各管一件事',
      body: [
        '入口将 `num_runs` 写进 `InferenceConfig`，再交给 `perform_inference`。服务负责为重复运行分配独立会话并标注 `repetition_index`。这个序号用来区分重复结果，不能用它是否为零判断历史是否干净。',
        '把这个方法迁移到自己的评测框架时，可以再加一个对照组，让同一会话连续接收两条输入。若计数仍是 1，就要先检查计数代理是否能读到历史。',
      ],
      evidence: ['adk-eval-fresh-session'],
    },
  ],
  verification: {
    input: '同一案例只有一条 hi，session_id 为 pinned，num_runs 为 2。',
    assertion: '两次预期都为 user messages seen 1，匹配阈值为 1.0。',
    result: '5fb8895f 的计数代理检查第二次输入是否带入前次对话，评分依据是响应文本。',
    limit: '本次未运行上游测试。该用例没有验证不同存储后端的并发隔离。',
  },
  invariants: ['重复采样前应恢复相同的起始输入，不能把上一轮生成的内容当成下一轮条件。'],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: '5fb8895',
      url: 'https://github.com/google/adk-python/commit/5fb8895f15fab2761c36cb3b9625683ab8bd036a',
      change: '【T-240 首次建立】拆解 Google ADK 钉住 `session_id` 的多轮重复评测如何隔离新会话防历史污染（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 5fb8895f',
      url: 'https://github.com/google/adk-python/commit/5fb8895f15fab2761c36cb3b9625683ab8bd036a',
      change: '测试以第二轮可见的用户消息数检测污染，没有断言重复序号始终为零。',
    },
  ],
  engineeringChecklist: ['固定 session_id，向计数代理提交一条 hi 并重复两次。', '对照两轮预期文本和 response_match_score，另测复用历史时计数是否增加。'],
  relatedLessonIds: ['evals-and-verification', 'context-engineering'],
  relatedArticleIds: ['anthropic-demystifying-evals', 'google-adk-context-architecture'],
};

export default teardown;
