import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-talon-cache-stable-mcp',
  repo: 'langchain-ai/deepagents',
  repoUrl: 'https://github.com/langchain-ai/deepagents',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'aff24311fe2eaa076bccbc452f3cc6506fb85010',
  analyzedDate: '2026.12',
  sortOrder: 20261216,
  title: 'DeepAgents Talon 工具目录变化时，如何保留稳定入口又不丢工具审批？',
  subtitle: '拆解 `DeferredMCPMiddleware`：把面向模型的稳定调度入口与实时 MCP 工具目录分离，同时守住目标工具的审批谓词。',
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner:
    'MCP 服务器经常动态增删或重载工具。如果把几十上百个动态工具直接铺平塞进每次请求的 `tools` 定义，目录一变提示词前缀就抖动；但如果粗暴套一层通用代理工具，原本按工具名配置的人工审批又可能失效。DeepAgents Talon 用 `DeferredMCPMiddleware` 将“稳定入口声明”“当前可见目录”和“目标工具审批”分成三层。',
  keyFindings: [
    '`bind_request()`（`mcp_middleware.py` L226-242）记录本轮可见的 MCP 工具集合到 `DEFERRED_MCP_TURN`，并把这些动态工具从模型请求的 `tools` 数组中抽离，只留稳定的 MCP 调度入口，并通过 `_restore_dispatch_history()` 保持压缩/历史回放后的调度上下文。',
    '`guard_approval()`（L209-224）包装目标工具原有的审批配置（`InterruptOnConfig`）：对合法路由后的目标工具调用，继续执行目标工具自身的 `when(request)` 审批谓词；而未经过稳定入口路由的直接调用会被 `_is_unrouted()` 拦截并在 `awrap_tool_call()` 返回错误提示。',
    '重载 MCP 目录时，测试 `test_reload_keeps_inflight_tools_callable` 与 `test_dispatch_only_exposes_visible_mcp_tools` 验证了入口声明稳定、调度按当前可见目录生效，且在途工具不因重载突然不可调用。',
  ],
  sourceFiles: [
    {
      id: 'talon-guard-approval',
      path: 'libs/talon/deepagents_talon/mcp_middleware.py',
      symbol: 'guard_approval',
      lines: [209, 225],
      role: '保留被延迟隐藏的目标 MCP 工具原有审批谓词，仅对经稳定入口合法路由的调用触发目标审批。',
    },
    {
      id: 'talon-bind-request',
      path: 'libs/talon/deepagents_talon/mcp_middleware.py',
      symbol: 'bind_request',
      lines: [226, 243],
      role: '从模型请求工具列表中隐去动态 MCP 工具，只保留稳定入口并恢复调度历史。',
    },
    {
      id: 'talon-restore-history',
      path: 'libs/talon/deepagents_talon/mcp_middleware.py',
      symbol: '_restore_dispatch_history',
      lines: [293, 320],
      role: '在历史或压缩后的消息序列中还原调度映射，确保延迟工具调用链不断裂。',
    },
    {
      id: 'test-talon-reload',
      path: 'libs/talon/tests/unit_tests/test_mcp_adapter.py',
      symbol: 'test_reload_keeps_inflight_tools_callable',
      lines: [485, 509],
      role: '验证 MCP 工具目录重载期间，在途工具仍可被正常调度调用。',
    },
    {
      id: 'test-talon-eager-limit',
      path: 'libs/talon/tests/unit_tests/test_mcp_adapter.py',
      symbol: 'test_deferred_mcp_middleware_respects_eager_limit',
      lines: [664, 685],
      role: '验证 `DEEPAGENTS_TALON_MCP_EAGER_TOOL_LIMIT` 阈值控制何时启用延迟路由中间件，并拒绝非法环境变量值。',
    },
  ],
  diagramTitle: 'DeepAgents Talon：稳定入口声明、实时可见目录与目标审批三层解耦',
  diagramCaption: '模型只看到稳定的 MCP 入口工具（list/describe/call），运行时按当前目录路由并沿用目标工具的审批策略。',
  diagramSvg: `<svg viewBox="0 0 820 246" width="820" height="246" role="img" aria-label="DeepAgents Talon 稳定入口与实时 MCP 目录解耦">
  <rect x="1" y="1" width="818" height="244" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="188" height="148" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="112" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">模型请求侧</text>
  <text x="112" y="82" font-size="11.5" text-anchor="middle" fill="var(--text)">bind_request()</text>
  <text x="112" y="106" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">抽离动态 MCP 工具</text>
  <text x="112" y="128" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">仅暴露稳定入口声明</text>
  <text x="112" y="150" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">+ 恢复调度历史</text>

  <path d="M210 98h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="242" y="24" width="268" height="148" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="376" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">中间件路由与可见性校验</text>
  <text x="376" y="82" font-size="11.5" text-anchor="middle" fill="var(--text)">DEFERRED_MCP_TURN.available</text>
  <text x="376" y="106" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">仅放行当前可见集合内的工具</text>
  <text x="376" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">未走入口的直调 → 报错拒绝</text>
  <text x="376" y="152" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">重载时不破坏在途工具调用</text>

  <path d="M514 98h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="546" y="24" width="256" height="148" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="674" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">目标工具审批与执行</text>
  <text x="674" y="82" font-size="11.5" text-anchor="middle" fill="var(--text)">guard_approval(config)</text>
  <text x="674" y="106" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">保留目标原有 when(request)</text>
  <text x="674" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">校验参数 schema 后真正执行</text>

  <rect x="18" y="188" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="211" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">声明稳定有助于保护提示词前缀，但本文未实测线上供应商的缓存命中率或费用降幅。</text>
</svg>`,
  sections: [
    {
      heading: '为什么动态 MCP 目录需要把“入口声明”与“当前目录”拆开',
      body: [
        '与 `deepagents-missing-mcp-tools` 处理历史已撤工具的占位兼容不同，Talon 面向的是工具数量超过 `DEEPAGENTS_TALON_MCP_EAGER_TOOL_LIMIT` 且可能频繁重载的场景。`DeferredMCPMiddleware.bind_request()` 会把当前轮次可见的 MCP 工具名记录进上下文变量 `DEFERRED_MCP_TURN`，然后把这些动态工具从发往模型的 `request.tools` 中过滤掉，模型始终只看到一组固定的发现与调用入口（`list` / `describe` / `call`）。',
        '同时，`_restore_dispatch_history()` 会在模型调用前还原调度记录，确保即使会话经历压缩或长历史回放，后续轮次依然能识别哪些工具调用是通过稳定入口分发出去的。',
      ],
      evidence: ['talon-bind-request', 'talon-restore-history', 'test-talon-eager-limit'],
    },
    {
      heading: '套了一层稳定入口后，为什么目标工具的人工审批不会失效',
      body: [
        '用统一入口转发工具调用的最大安全隐患是“绕过审批”：如果审批策略只绑在原工具名上，或者所有调用都变成对通用 `call` 工具的审批，用户既看不到真实意图，策略粒度也会退化。',
        '`guard_approval()` 专门解决这一断层：它把目标工具原有的 `InterruptOnConfig` 包成新的 `required(request)` 谓词——先检查 `not self._is_unrouted(request.tool_call["name"], request)`（必须是经稳定入口合法路由且位于当前可见集合内的调用），再调用目标工具自己的 `when(request)`。如果模型绕过入口直接猜测调用某个隐藏工具，`_is_unrouted()` 会拦截并由 `awrap_tool_call()` 直接返回错误消息，既不会误弹审批窗，也不会绕过权限执行。`test_reload_keeps_inflight_tools_callable` 还验证了目录重载时在途调用不会被破坏。',
      ],
      evidence: ['talon-guard-approval', 'test-talon-reload'],
      callout: {
        type: 'warning',
        title: '静态核对与边界说明',
        content:
          '本轮未在本地安装 `deepagents_talon` 依赖运行 pytest，也未在线上模型上实测提示词缓存命中率或费用变化；结论基于固定提交 `aff24311` 源码与单测静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `aff24311` 的 `mcp_middleware.py` 与 `test_mcp_adapter.py`：包含目录重载在途调用、可见性隔离及 eager 阈值测试。',
    assertion:
      '`bind_request()` 隐藏动态 MCP 工具并保留稳定入口；`guard_approval()` 为合法路由调用保留目标审批谓词；重载目录不破坏在途工具调用。',
    result:
      '本轮未在本地安装 `deepagents_talon` 测试环境运行 pytest；结论基于固定提交 `aff24311fe2eaa076bccbc452f3cc6506fb85010` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 5 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未实测真实 LLM 提供方的 prompt cache 命中率或成本变化。',
    command:
      '在 deepagents 仓库安装依赖后运行：pytest -q libs/talon/tests/unit_tests/test_mcp_adapter.py',
  },
  invariants: [
    '超过 eager 阈值时，动态 MCP 工具从模型 `tools` 声明中隐去，仅通过稳定入口按当前可见集合路由。',
    '所有经稳定入口路由的目标 MCP 工具必须继续经过目标自身的 `guard_approval()` 审批谓词；未路由直调一律报错拒绝。',
  ],
  codeExcerpts: [
    {
      title: '路由校验与目标审批谓词组合',
      lang: 'python',
      code: `def guard_approval(self, *, config):
    when = policy.get("when")
    def required(request):
        # 仅对经稳定入口路由且当前可见的目标工具触发原审批谓词
        return not self._is_unrouted(request.tool_call["name"], request) and (
            when is None or when(request)
        )
    policy["when"] = required
    return policy`,
      caption: '本站伪代码，提炼 `DeferredMCPMiddleware.guard_approval()` 兼顾稳定入口与细粒度审批的实现方式。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.16',
      ref: 'aff2431',
      url: 'https://github.com/langchain-ai/deepagents/commit/aff24311fe2eaa076bccbc452f3cc6506fb85010',
      change: '在 Talon 中通过 `DeferredMCPMiddleware` 分离稳定入口声明与动态 MCP 目录，并保留目标工具审批谓词与重载在途兼容性。',
    },
  ],
  engineeringChecklist: [
    '引入通用 MCP 路由/调度代理工具以稳定提示词前缀时，务必把底层目标工具的审批谓词桥接到路由后的目标调用上。',
    '把“模型可见的入口声明”和“运行时允许调用的当前目录”分开维护，禁止模型绕过入口直调隐藏工具。',
    '目录热重载时保留在途工具句柄，不要在执行中途直接替换销毁正在运行的客户端映射。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'context-engineering'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
