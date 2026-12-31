import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openhands-acp-initialize-retry',
  repo: 'OpenHands/software-agent-sdk',
  repoUrl: 'https://github.com/OpenHands/software-agent-sdk',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '27da2e7455e58bf4d24d585f77a9e1cb2fadf7ee',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'OpenHands ACP 初始化卡住时，重试边界划在哪里？',
  subtitle: '对照 initialize 与 session/new 两个超时位置',
  domain: 'MCP与外部协议',
  mechanisms: ['重试与退避', '超时控制', '资源回收'],
  scenarios: ['环境启动或退出', '工具不可用'],
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '第一次握手失败时可以用新进程再试一次。创建会话时超时，服务端却可能已经创建成功，重试条件必须更窄。',
  keyFindings: [
    '`acp_agent.py`（L212-216）明确界定 `_ACP_STARTUP_RETRY_STAGES = frozenset({"initialize"})` 与 `_ACP_STARTUP_RETRIABLE_ERRORS = (TimeoutError, ConnectionError, EOFError)`——只覆盖尚未发送任何凭据或会话状态的纯握手阶段。',
    '`test_acp_startup_retry.py`（L56-97）设计了三组清晰对照：① `initialize` 首次卡住、第二次成功 → 重试 1 次后正常跑完回合；② `initialize` 永久卡住 → 重试 1 次后明确失败，不无限循环；③ 进入 `session` 请求后才卡住 → **0 次重试**直接失败。',
    '这种“只重试无状态握手、不重试有状态会话建立”的划界避免了僵尸会话与重复副作用；但测试使用假 ACP 服务，未运行真实外部 ACP 服务进程。',
  ],
  sourceFiles: [
    {
      id: 'acp-startup-retry-stages',
      path: 'openhands-sdk/openhands/sdk/agent/acp_agent.py',
      symbol: '_ACP_STARTUP_RETRY_STAGES',
      lines: [209, 215],
      role: '阶段和异常白名单',
    },
    {
      id: 'test-acp-startup-retry',
      path: 'tests/sdk/agent/test_acp_startup_retry.py',
      symbol: 'test_stall_after_session_request_is_not_retried',
      lines: [56, 97],
      role: '三组对照：initialize 卡一次成功、initialize 永久卡住只试一次、进入 session 请求后卡住不重试。',
    },
    {
      id: 'retry',
      path: 'openhands-sdk/openhands/sdk/agent/acp_agent.py',
      symbol: '_start_acp_server_with_retry',
      lines: [3302, 3319],
      role: '清理并只重启一次',
    },
  ],
  diagramTitle: 'OpenHands ACP 启动卡死重试边界：仅限无状态 initialize 首阶段',
  diagramCaption: '凭据或会话请求一旦发出，重试就会产生状态歧义；因此只在 initialize 阶段重试最多 1 次。',
  diagramSvg: `<svg viewBox="0 0 820 238" width="820" height="238" role="img" aria-label="OpenHands ACP 初始化阶段重试边界">
  <rect x="1" y="1" width="818" height="236" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="188" height="142" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="112" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">ACP 启动阶段</text>
  <text x="112" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">1. initialize（无状态）</text>
  <text x="112" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">2. authenticate</text>
  <text x="112" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">3. session request</text>

  <path d="M210 56h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M210 100h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M210 144h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="242" y="24" width="560" height="42" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="258" y="42" font-size="12" font-weight="700" fill="var(--accent)">initialize 卡一次 → 重试 1 次成功，正常执行回合</text>
  <text x="258" y="58" font-size="11.5" fill="var(--text-secondary)">尚未发送凭据或会话，重试安全</text>

  <rect x="242" y="76" width="560" height="42" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="258" y="94" font-size="12" font-weight="700" fill="var(--accent)">initialize 永久卡住 → 重试 1 次后即失败</text>
  <text x="258" y="110" font-size="11.5" fill="var(--text-secondary)">有界上限，不陷入无限重启循环</text>

  <rect x="242" y="128" width="560" height="42" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="258" y="146" font-size="12" font-weight="700" fill="var(--accent)">进入 session 请求后卡住 → 0 次重试，直接报错</text>
  <text x="258" y="162" font-size="11.5" fill="var(--text-secondary)">不在 _ACP_STARTUP_RETRY_STAGES 内，避免重复创建远端会话</text>

  <rect x="18" y="182" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="205" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">单测使用假 ACP 服务夹具验证三组边界，未运行真实外部 ACP 服务进程。</text>
</svg>`,
  sections: [
    {
      heading: '同一个超时，为什么有时重开进程，有时直接结束？',
      body: [
        '握手时进程没有回应，可以清理这次启动再尝试一次。到了 `session/new`，服务端却可能已经创建会话，只是响应没有送达。两次请求的错误类型相同，重复执行的后果却不同。',
        '`_start_acp_server_with_retry` 先按异常类型筛选，再检查当前阶段是否为 `initialize`。满足条件才清理并重建执行器。第二次直接调用启动函数，不会递归进入外层重试。',
        '用例检查子进程日志。握手连续失败会出现两次 initialize；在新建会话时超时，只看到同一进程的一次 initialize 和一次 session/new。',
      ],
      evidence: ['acp-startup-retry-stages', 'test-acp-startup-retry', 'retry'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content: '本轮未在本地安装 `openhands-sdk` 依赖运行 pytest，也未接入真实第三方 ACP 服务进程；结论基于固定提交 `27da2e74` 源码与单测静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `27da2e74` 的 `acp_agent.py` 与 `test_acp_startup_retry.py`：假 ACP 服务模拟 initialize 卡一次、initialize 永久卡住、session 阶段卡住三组场景。',
    assertion:
      '仅 `initialize` 阶段在 `TimeoutError`/`ConnectionError`/`EOFError` 下重试 1 次；永久卡死 1 次后失败；`session` 阶段卡住不重试。',
    result:
      '本轮未在本地安装 `openhands-sdk` 依赖运行 pytest；结论基于固定提交 `27da2e7455e58bf4d24d585f77a9e1cb2fadf7ee` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未验证真实外部 ACP 子进程僵尸清理或操作系统信号终止行为。',
    command:
      '在 software-agent-sdk 仓库安装测试依赖后运行：pytest -q tests/sdk/agent/test_acp_startup_retry.py',
  },
  invariants: [
    '启动重试仅限无状态的 `initialize` 握手阶段且有严格次数上限（1 次），不得覆盖已发送凭据或会话请求的后续阶段。',
  ],
  codeExcerpts: [
    {
      title: '显式白名单划定启动重试阶段',
      lang: 'python',
      code: `_ACP_STARTUP_RETRY_STAGES = frozenset({"initialize"})
_ACP_STARTUP_RETRIABLE_ERRORS = (TimeoutError, ConnectionError, EOFError)`,
      caption: '摘自 `acp_agent.py` L214-215：将启动重试严格限制在无状态握手阶段。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '27da2e7',
      url: 'https://github.com/OpenHands/software-agent-sdk/commit/27da2e7455e58bf4d24d585f77a9e1cb2fadf7ee',
      change: '在 `acp_agent.py` 中为 ACP 启动卡死加入仅限 `initialize` 首阶段的一次性重试，并补齐三组对照单测。',
    },
    {
      date: '2026.12.24',
      ref: '审校 27da2e74',
      url: 'https://github.com/OpenHands/software-agent-sdk/commit/27da2e7455e58bf4d24d585f77a9e1cb2fadf7ee',
      change: '初始化阶段错误白名单和一次重启入口都已定位。',
    },
  ],
  engineeringChecklist: [
    '给外部子进程或 RPC 握手加自动重试时，用阶段白名单把重试限制在无状态 `initialize` 之前，切勿对整个启动函数一锅端重试。',
    '写重试测试时至少配齐三组对照：瞬时故障恢复、永久故障按上限退出、越界阶段 0 次重试。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'agent-loop-protocol'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
