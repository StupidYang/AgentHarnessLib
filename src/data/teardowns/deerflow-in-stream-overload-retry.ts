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
  title: 'DeerFlow：Anthropic 流已经 HTTP 200，为何还能进入重试分类？',
  subtitle: '拆解 `llm_error_handling_middleware.py` 的 `_IN_BAND_ERROR_TYPE_STATUS`：把 HTTP 200 流内 `overloaded_error` 映射为 529 暂时故障，同时严守重试预算与错误分类边界。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    'Anthropic 等流式接口常先返回 HTTP 200 建立 SSE 流，中途才在流内抛出 `overloaded_error`、`server_error` 或空流错误；DeerFlow 通过 `_IN_BAND_ERROR_TYPE_STATUS` 将流内带内错误映射为对应的 529/500 状态纳入暂时故障重试预算，并在耗尽后按真实类别标记 `error_fallback`，绝不混淆配额或非暂时错误。',
  keyFindings: [
    '`llm_error_handling_middleware.py`（`238830c7` L165-185）定义 `_IN_BAND_ERROR_TYPE_STATUS = {"server_error": 500, "api_error": 500, "overloaded_error": 529}` 与 `_EMPTY_STREAM_MARKER`，使 HTTP 200 建立后的流内过载与服务端错误也能进入结构化重试分类，并受 `_REASON_RETRY_BUDGETS` 约束避免放大突发流量。',
    '`test_llm_error_handling_middleware.py` 对照了结构化 503 重试成功、配额错误直返用户提示、限流诊断保留、暂时重试耗尽标记 `error_fallback` 以及半开探针陈旧完成不抢占结算等边界。',
    '需明确边界：流内重试只作用于后端请求与故障记账，不外推已经推送到前端的局部流式文本撤销，也不代表供应商计费免单。',
  ],
  sourceFiles: [
    {
      id: 'deerflow-in-band-retry',
      path: 'backend/packages/harness/deerflow/agents/middlewares/llm_error_handling_middleware.py',
      symbol: '_IN_BAND_ERROR_TYPE_STATUS',
      lines: [165, 195],
      role: '将 HTTP 200 流内带内错误（`overloaded_error` → 529、`server_error`/`api_error` → 500）及空流错误映射进有界重试分类。',
    },
    {
      id: 'test-deerflow-in-band-retry',
      path: 'backend/tests/test_llm_error_handling_middleware.py',
      symbol: 'test_async_model_call_marks_transient_retry_exhaustion_as_error_fallback',
      lines: [130, 240],
      role: '对照结构化暂时故障重试成功、配额/限流非暂时失败分类，以及重试耗尽后标记 `error_fallback`。',
    },
  ],
  sections: [
    {
      heading: 'HTTP 200 ≠ 请求成功：带内错误映射与重试耗尽分类',
      body: [
        '如果重试中间件只盯 HTTP 状态码，只要响应头是 `200 OK` 就直接放过，那么 SSE 流中途抛出的 `overloaded_error` 会被误判为不可重试异常；反过来如果把所有流内异常一锅端重试，又会在配额耗尽或参数错误时白烧请求。',
        'DeerFlow 在 `llm_error_handling_middleware.py` 中显式维护 `_IN_BAND_ERROR_TYPE_STATUS`（将 `overloaded_error` 映射到 529、`server_error`/`api_error` 映射到 500），配合 `_REASON_RETRY_BUDGETS` 限制突发期重试次数；耗尽后按真实类别记录故障与 `error_fallback`（`238830c7` 静态核验；不外推前端已吐出文本的回滚或供应商计费）。',
      ],
      evidence: ['deerflow-in-band-retry', 'test-deerflow-in-band-retry'],
    },
  ],
  verification: {
    input: '固定提交 `238830c7` 的 `llm_error_handling_middleware.py` 与 `test_llm_error_handling_middleware.py`：对照流内 `overloaded_error`、限流、配额与非暂时失败的重试及耗尽分类。',
    assertion: '带内过载与服务端错误映射为 529/500 并按预算重试；非暂时错误不误重试；重试耗尽按正确类别标为 `error_fallback`。',
    result: '本轮未在本地安装 DeerFlow 测试依赖运行 pytest；结论基于固定提交 `238830c7` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且不外推前端已渲染流文本的撤销或供应商计费规则。',
    command: '在 deer-flow/backend 目录安装依赖后运行：pytest -q tests/test_llm_error_handling_middleware.py',
  },
  invariants: [
    'HTTP 200 流内带内错误必须按明确白名单（`_IN_BAND_ERROR_TYPE_STATUS`）映射进暂时故障分类，而非按“所有 200 异常一律重试”处理。',
    '暂时故障重试耗尽后必须按真实错误类别记账并标为 `error_fallback`，不与配额或业务错误混淆。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: '238830c',
      url: 'https://github.com/bytedance/deer-flow/commit/238830c709130f21a13ed026faa77703c8ea1c96',
      change: '【T-142 首次建立】拆解 DeerFlow HTTP 200 流内 `overloaded_error` 带内错误重试分类与耗尽记账边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '在流式 LLM 客户端中建立带内错误白名单映射（如 `overloaded_error` → 529），不要仅凭 HTTP 状态码判断是否可重试。',
    '为限流与过载配置独立且较小的重试上限，耗尽后保留原始诊断类别。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
