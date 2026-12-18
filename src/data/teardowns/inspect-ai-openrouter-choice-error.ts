import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-ai-openrouter-choice-error',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '7bd2725868073469cc81c84f90b8e744d22452c1',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'Inspect AI OpenRouter 返回 HTTP 200，就一定不是可重试失败吗？',
  subtitle: '拆解 `openrouter.py` 的 choice 级错误分类：识别 200 响应体内嵌的 429 限流与 5xx 暂时故障，同时拒绝重试 400 客户端错误。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '通过聚合网关（如 OpenRouter）调模型时，HTTP 状态码经常是 `200 OK`，但响应体 `choices[0].error` 里却塞着上游返回的 `429` 限流或 `502`/`503` 暂时故障。如果重试层只看 HTTP 状态码，评测就会直接把可恢复的瞬时限流判成样本失败；反之如果把所有 200 内嵌错误都盲目重试，又会在 `400` 非法请求上空耗配额。',
  keyFindings: [
    '`openrouter.py`（L267-281, L390-410）在 `on_response` 中提取 `choices` 内嵌的 `error` 并转为 `OpenRouterError` 或限流异常，再由 `should_retry()` 返回精细化的 `RetryDecision`：429 归类为限流重试，服务端错误码（如 500/502/503）归类为 `RetryDecision.transient()`，而 400 等客户端错误返回 `RetryDecision.no()` 直接抛出不重试。',
    '`test_openrouter.py`（L1087-1165, L1246-1275）用假响应逐一对照了 choice 级 429、服务端错误码、400 不可重试、顶层错误优先于 choice 错误、畸形 choice error 忽略，以及非流式与流式下的自动重试行为。',
    '切勿把“所有 HTTP 200 内嵌错误”一概当成可重试故障——必须按内嵌错误码明确区分限流、暂时故障与永久客户端错误。',
  ],
  sourceFiles: [
    {
      id: 'openrouter-should-retry',
      path: 'src/inspect_ai/model/_providers/openrouter.py',
      symbol: 'should_retry',
      lines: [267, 285],
      role: '根据异常与错误码返回 `RetryDecision`（限流、`transient` 或 `no`），避免一刀切重试。',
    },
    {
      id: 'openrouter-choice-error-429',
      path: 'src/inspect_ai/model/_providers/openrouter.py',
      symbol: 'OpenRouterError',
      lines: [385, 415],
      role: '在 HTTP 200 响应的 choice 级错误中识别 `code == 429` 与服务端错误，区分于 400 等不可重试错误。',
    },
    {
      id: 'test-openrouter-choice-errors',
      path: 'tests/model/providers/test_openrouter.py',
      symbol: 'test_on_response_choice_error_429_retries_as_rate_limit',
      lines: [1087, 1145],
      role: '对照 choice 级 429（限流重试）、5xx（暂时故障重试）、400（不重试）、顶层错误优先与畸形错误忽略。',
    },
  ],
  diagramTitle: 'Inspect AI OpenRouter：HTTP 200 内嵌 choice.error 的三路分类',
  diagramCaption: '先看顶层 error，再查 choice.error；按内嵌错误码精准映射为限流、暂时故障或立即失败。',
  diagramSvg: `<svg viewBox="0 0 820 238" width="820" height="238" role="img" aria-label="Inspect AI OpenRouter choice 级错误分类">
  <rect x="1" y="1" width="818" height="236" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="186" height="142" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="111" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">HTTP 200 响应体</text>
  <text x="111" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">检查 choices[i].error</text>
  <text x="111" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">顶层 error 优先</text>
  <text x="111" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">忽略畸形 error 字段</text>

  <path d="M208 56h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M208 100h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M208 144h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="240" y="24" width="562" height="42" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="42" font-size="12" font-weight="700" fill="var(--accent)">code == 429 → 限流重试（rate limit）</text>
  <text x="256" y="58" font-size="11.5" fill="var(--text-secondary)">纳入限流退避通道，不把上游限流误判成永久样本失败</text>

  <rect x="240" y="76" width="562" height="42" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="94" font-size="12" font-weight="700" fill="var(--accent)">5xx 服务端错误码 → RetryDecision.transient()</text>
  <text x="256" y="110" font-size="11.5" fill="var(--text-secondary)">按暂时故障重试（非流式与流式均覆盖）</text>

  <rect x="240" y="128" width="562" height="42" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="146" font-size="12" font-weight="700" fill="var(--accent)">400 等客户端错误 → RetryDecision.no() 立即抛出</text>
  <text x="256" y="162" font-size="11.5" fill="var(--text-secondary)">不盲目重试不可恢复错误，避免空耗配额与时间</text>

  <rect x="18" y="182" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="205" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">聚合路由的 HTTP 200 往往只是网关已接通；必须按响应体内嵌错误码精细决定是否重试。</text>
</svg>`,
  sections: [
    {
      heading: '为什么聚合网关的 HTTP 200 里藏着必须分类处理的上游故障',
      body: [
        '在 OpenRouter 等多模型路由网关上，客户端与网关建立连接成功后就会先收到 HTTP 200（尤其是流式场景），上游真实供应商的限流（429）或 5xx 故障则被装在 `choices[i].error` 中下发。如果客户端只靠 HTTP 状态码触发重试，评测批量跑下来会因为偶发 429 出现大量假失败。',
        '`openrouter.py` 在响应检查阶段解析 `choice.error`，把 `code == 429` 映射为限流异常，把 5xx 服务端故障在 `should_retry()` 中判为 `RetryDecision.transient()`，同时把 400 客户端错误判为 `RetryDecision.no()` 立即抛出。`test_openrouter.py` 在非流式与流式两条路径上都验证了这套分类边界。',
      ],
      evidence: ['openrouter-should-retry', 'openrouter-choice-error-429', 'test-openrouter-choice-errors'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `inspect_ai` 依赖运行 pytest，也未向真实 OpenRouter 线上接口发起请求；结论基于固定提交 `7bd27258` 源码与单测静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `7bd27258` 的 `openrouter.py` 与 `test_openrouter.py`：构造 HTTP 200 内嵌 choice 级 429、5xx、400、顶层错误和畸形错误假响应。',
    assertion:
      'choice 级 429 按限流重试，5xx 按 `transient` 重试，400 不重试直接抛出，顶层错误优先于 choice 错误。',
    result:
      '本轮未在本地安装 `inspect_ai` 依赖运行 pytest；结论基于固定提交 `7bd2725868073469cc81c84f90b8e744d22452c1` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 3 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未验证 OpenRouter 线上非标准自定义错误码。',
    command:
      '在 inspect_ai 仓库安装测试依赖后运行：pytest -q tests/model/providers/test_openrouter.py -k "choice_error"',
  },
  invariants: [
    'HTTP 200 响应体内的 choice 级错误必须按错误码细分：429 走限流重试、5xx 走暂时故障重试、400 立即失败不重试。',
    '响应同时存在顶层 error 与 choice 级 error 时，顶层 error 优先。',
  ],
  codeExcerpts: [
    {
      title: '按内嵌错误码区分限流、暂时故障与不可重试错误',
      lang: 'python',
      code: `if choice_error["code"] == 429:
    raise RateLimitError(...)          # 进入限流退避重试
if 500 <= choice_error["code"] < 600:
    return RetryDecision.transient()   # 暂时故障重试
return RetryDecision.no()              # 400 等客户端错误绝不盲重试`,
      caption: '本站伪代码，提炼 `openrouter.py` 处理 HTTP 200 内嵌 choice 错误的分类策略。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '7bd2725',
      url: 'https://github.com/UKGovernmentBEIS/inspect_ai/commit/7bd2725868073469cc81c84f90b8e744d22452c1',
      change: '在 OpenRouter 提供方中支持对 HTTP 200 choice 级 429 与 5xx 错误分类重试，同时拒绝重试 400 错误。',
    },
  ],
  engineeringChecklist: [
    '对接聚合路由或流式网关时，不要只检查 HTTP status code——必须在响应解析层检查内嵌的 `choice.error`。',
    '切忌把“200 里带 error”统一当成可重试，必须把 400/参数错误排除在重试白名单之外。',
  ],
  relatedLessonIds: ['evals-and-verification', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-demystifying-evals'],
};

export default teardown;
