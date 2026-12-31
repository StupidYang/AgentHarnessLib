import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-in-stream-overload-retry',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '238830c709130f21a13ed026faa77703c8ea1c96',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'DeerFlow 收到 HTTP 200，为什么还会重试模型请求？',
  subtitle: '区分流内错误类别、重试资格和故障累计',
  domain: '模型路由',
  mechanisms: ['重试与退避', '协议适配'],
  scenarios: ['模型请求失败', '流式输出不完整'],
  difficulty: '入门',
  readMinutes: 2,
  oneLiner: '响应头已经返回成功，服务端随后才在事件流里报告过载。只看 HTTP 状态会错过这次失败。',
  keyFindings: ['带内 529 是内部分类映射，不能当成实际收到的 HTTP 状态码。', '计入临时错误的请求，不一定都该被视为服务不可用。'],
  sourceFiles: [
    {
      id: 'ref-1',
      path: 'backend/packages/harness/deerflow/agents/middlewares/llm_error_handling_middleware.py',
      symbol: '_IN_BAND_ERROR_TYPE_STATUS',
      lines: [176, 180],
      role: '流内错误类型与内部状态映射',
    },
    {
      id: 'ref-2',
      path: 'backend/tests/test_llm_error_handling_middleware.py',
      symbol: 'test_anthropic_in_stream_error_is_classified_by_its_error_type',
      lines: [3528, 3563],
      role: '区分重试资格和故障累计',
    },
    {
      id: 'ref-3',
      path: 'backend/tests/test_llm_error_handling_middleware.py',
      symbol: 'test_anthropic_overloaded_stream_from_a_real_chat_model_is_retried',
      lines: [3566, 3595],
      role: '模拟过载后恢复的请求次数',
    },
  ],
  sections: [
    {
      heading: '同样是错误事件，先分清原因',
      body: [
        '`overloaded_error` 在分类表中对应 529，`server_error` 和 `api_error` 对应 500。这个映射用于解释缺少失败状态码的流事件。鉴权错误和非法请求在测试中不属于可重试的瞬时错误。',
      ],
      evidence: ['ref-1', 'ref-2'],
    },
    {
      heading: '能重试与计入服务故障是两回事',
      body: [
        '上游分别输入过载和限流。两者都可能进入瞬时错误处理，但重试耗尽后只有前者计入服务不可用的判断。测试还核对了错误类型字段，并要求不要伪造 HTTP 错误状态。',
        '另一个模拟服务先发过载再返回成功，客户端共发出两次请求，最终正文为 recovered。',
      ],
      evidence: ['ref-2', 'ref-3'],
    },
  ],
  verification: {
    input: '先发送过载事件再返回 recovered，另对照限流与鉴权失败。',
    assertion: '恢复用例发送两次请求。限流与过载都可重试，但耗尽后只有过载进入故障累计。',
    result: '已在固定版本 238830c7 核对 _IN_BAND_ERROR_TYPE_STATUS、test_anthropic_in_stream_error_is_classified_by_its_error_type、test_anthropic_overloaded_stream_from_a_real_chat_model_is_retried。',
    limit: '本次未运行上游测试。重试次数来自该夹具，不代表所有模型都只重试一次。',
  },
  invariants: ['内部分类使用的数字不能冒充服务端返回的 HTTP 状态。'],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: '238830c',
      url: 'https://github.com/bytedance/deer-flow/commit/238830c709130f21a13ed026faa77703c8ea1c96',
      change: '【T-142 首次建立】拆解 DeerFlow HTTP 200 流内 `overloaded_error` 带内错误重试分类与耗尽记账边界（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 238830c7',
      url: 'https://github.com/bytedance/deer-flow/commit/238830c709130f21a13ed026faa77703c8ea1c96',
      change: '带内 529 是内部分类映射，不能当成实际收到的 HTTP 状态码。',
    },
  ],
  engineeringChecklist: ['在成功响应头后分别注入过载、限流与鉴权错误。', '同时断言请求次数、最终错误类型和服务故障计数。'],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
