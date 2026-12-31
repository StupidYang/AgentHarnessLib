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
  subtitle: "对照 Talon 自有路由与 LangChain 调度，追踪工具可见性、参数校验和目标审批。",
  domain: 'MCP与外部协议',
  mechanisms: ['工具发现', '人工审批', '缓存复用'],
  scenarios: ['限制操作权限', '控制调用成本'],
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    'MCP 服务器经常动态增删或重载工具。如果把几十上百个动态工具直接铺平塞进每次请求的 `tools` 定义，目录一变提示词前缀就抖动；但如果粗暴套一层通用代理工具，原本按工具名配置的人工审批又可能失效。DeepAgents Talon 用 `DeferredMCPMiddleware` 将“稳定入口声明”“当前可见目录”和“目标工具审批”分成三层。',
  keyFindings: [
    '`bind_request()`（`mcp_middleware.py` L226-242）记录本轮可见的 MCP 工具集合到 `DEFERRED_MCP_TURN`，并把这些动态工具从模型请求的 `tools` 数组中抽离，只留稳定的 MCP 调度入口，并通过 `_restore_dispatch_history()` 保持压缩/历史回放后的调度上下文。',
    '`guard_approval()`（L209-224）包装目标工具原有的审批配置（`InterruptOnConfig`）：对合法路由后的目标工具调用，继续执行目标工具自身的 `when(request)` 审批谓词；而未经过稳定入口路由的直接调用会被 `_is_unrouted()` 拦截并在 `awrap_tool_call()` 返回错误提示。',
    '重载 MCP 目录时，测试 `test_reload_keeps_inflight_tools_callable` 与 `test_dispatch_only_exposes_visible_mcp_tools` 验证了入口声明稳定、调度按当前可见目录生效，且在途工具不因重载突然不可调用。',
    '后续轮次时钟附在开场消息的持久元数据上，构造模型请求时再写入消息副本，避免时间改写共享系统提示。',
    "迁移后 LangChain 接管搜索和派发，Talon 仍检查本轮可见性、实际派发身份和目标审批。",
  ],
  sourceFiles: [
    {
      id: "clock-capture",
      path: "libs/talon/deepagents_talon/clock.py",
      symbol: "bind_turn_time",
      lines: [
        69,
        81
      ],
      role: "捕获每轮时间并为开场消息提供持久元数据",
      commitSha: "fef7771d4c022d2aacff577db014c94b75ddedc0"
    },
    {
      id: "clock-opener",
      path: "libs/talon/deepagents_talon/runtime.py",
      symbol: "_invoke_until_unblocked",
      lines: [
        1768,
        1798
      ],
      role: "真实开场消息带该轮时间，内部消息的路径不同",
      commitSha: "fef7771d4c022d2aacff577db014c94b75ddedc0"
    },
    {
      id: "clock-summary",
      path: "libs/talon/deepagents_talon/clock.py",
      symbol: "_summary_time",
      lines: [
        84,
        105
      ],
      role: "恢复持久摘要对应开场消息的时间",
      commitSha: "fef7771d4c022d2aacff577db014c94b75ddedc0"
    },
    {
      id: "clock-model",
      path: "libs/talon/deepagents_talon/clock.py",
      symbol: "_with_turn_time",
      lines: [
        107,
        140
      ],
      role: "生成模型消息副本，给文本或多模态内容追加时间",
      commitSha: "fef7771d4c022d2aacff577db014c94b75ddedc0"
    },
    {
      id: "clock-worker",
      path: "libs/talon/deepagents_talon/subagents.py",
      symbol: "_worker_task",
      lines: [
        439,
        444
      ],
      role: "worker 开场的消息副本附带该轮时间元数据",
      commitSha: "fef7771d4c022d2aacff577db014c94b75ddedc0"
    },
    {
      id: "clock-provider",
      path: "libs/talon/tests/unit_tests/test_model_selection.py",
      symbol: "test_worker_cache_prefix_and_usage",
      lines: [
        889,
        939
      ],
      role: "从本地记录的模型载荷核对时间位置、前缀同一性和 metadata 剥离",
      commitSha: "fef7771d4c022d2aacff577db014c94b75ddedc0"
    },
    {
      id: "clock-image",
      path: "libs/talon/tests/unit_tests/test_media_blobs.py",
      symbol: "test_inbound_image_is_stored_once_as_a_blob",
      lines: [
        48,
        81
      ],
      role: "图像模型请求含时间，持久用户纯文本保持原样",
      commitSha: "fef7771d4c022d2aacff577db014c94b75ddedc0"
    },
    {
      id: 'talon-guard-approval',
      path: 'libs/talon/deepagents_talon/mcp_middleware.py',
      symbol: 'guard_approval',
      lines: [196, 225],
      role: '识别未路由的调用并保留审批条件',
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
    {
      id: 'route-reject',
      path: 'libs/talon/deepagents_talon/mcp_middleware.py',
      symbol: 'awrap_tool_call',
      lines: [251, 267],
      role: '拒绝未路由的调用',
    },
    {
      id: 'visible',
      path: 'libs/talon/tests/unit_tests/test_mcp_adapter.py',
      symbol: 'test_dispatch_only_exposes_visible_mcp_tools',
      lines: [388, 443],
      role: '对照有无读取权限的工具列表',
    },
    {
      id: "langchain-discovery",
      path: "libs/talon/deepagents_talon/mcp_middleware.py",
      symbol: "deferred_mcp_middleware",
      lines: [
        43,
        110
      ],
      role: "按规模选择即时声明或统一调度，并保留服务器可用性列表",
      commitSha: "25f5984f8b066c5ee6ed5ba6e1a8e574f0e6d9ae"
    },
    {
      id: "langchain-guard",
      path: "libs/talon/deepagents_talon/mcp_middleware.py",
      symbol: "guard_approval",
      lines: [
        124,
        164
      ],
      role: "按本轮过滤后的目录和实际调用归属，保留目标审批",
      commitSha: "25f5984f8b066c5ee6ed5ba6e1a8e574f0e6d9ae"
    },
    {
      id: "langchain-capture",
      path: "libs/talon/deepagents_talon/mcp_middleware.py",
      symbol: "capture",
      lines: [
        166,
        205
      ],
      role: "在父类重写之前保存 dispatch ID 与名字匹配，检查非法直接调用",
      commitSha: "25f5984f8b066c5ee6ed5ba6e1a8e574f0e6d9ae"
    },
    {
      id: "langchain-dispatch-test",
      path: "libs/talon/tests/unit_tests/test_skill_mcp.py",
      symbol: "test_mcp_dispatch_uses_target_approval",
      lines: [
        167,
        249
      ],
      role: "目录、隐藏工具、稳定绑定、审批及执行的联合断言",
      commitSha: "25f5984f8b066c5ee6ed5ba6e1a8e574f0e6d9ae"
    },
    {
      id: "langchain-worker-test",
      path: "libs/talon/tests/unit_tests/test_skill_mcp.py",
      symbol: "test_worker_catalog_uses_only_attached_tools",
      lines: [
        634,
        714
      ],
      role: "主代理或 Planner 发起的 worker 只用附带工具",
      commitSha: "25f5984f8b066c5ee6ed5ba6e1a8e574f0e6d9ae"
    },
    {
      id: "langchain-unavailable",
      path: "libs/talon/tests/unit_tests/test_mcp_search.py",
      symbol: "test_discovery_reports_unavailable_servers",
      lines: [
        29,
        67
      ],
      role: "eager 下服务器不可用列表仍可见，开关关闭则无中间件",
      commitSha: "25f5984f8b066c5ee6ed5ba6e1a8e574f0e6d9ae"
    },
  ],
  diagramTitle: "基准版本的稳定入口、可见目录与目标审批",
  diagramCaption: "基准版本的自有调度把实时目录放在模型工具声明之后。后文另核 LangChain middleware 迁移版本。",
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
      heading: '模型每次都能看到同一组发现入口吗？',
      body: [
        '假设远端有 `remote_lookup` 和 `remote_write`，本轮只允许查询。测试确认写工具没有直接出现在模型定义里，通过描述入口去查也只返回 unavailable。没有授予读取权限时，测试连发现入口也不期望看到。',
        '`bind_request` 记录这一轮可见的名称，并把动态工具从请求中抽离。恢复历史时，`_restore_dispatch_history` 负责把经由调度入口的调用和结果对应起来。稳定入口减少了目录变化带来的声明变化，但并不保证所有轮次的工具列表相同。',
      ],
      evidence: ['talon-bind-request', 'talon-restore-history', 'test-talon-eager-limit', 'visible'],
    },
    {
      heading: '转发后，目标工具自己的审批条件还在吗？',
      body: [
        '`guard_approval` 先判断请求是否按预期路由，再使用目标工具原有的审批条件。猜出隐藏名称直接调用，并不会因此获得合法调用身份，包装层可以返回错误工具消息。',
        '目录重载是另一类问题。上游让一个工具调用先开始，再刷新目录，最后检查原来的调用和更新后的工具都正常返回。这个用例检查的是在途引用，不代表已经测得缓存收益。',
      ],
      evidence: ['talon-guard-approval', 'test-talon-reload', 'route-reject'],
      callout: {
        type: 'warning',
        title: '静态核对与边界说明',
        content: '本轮未在本地安装 `deepagents_talon` 依赖运行 pytest，也未在线上模型上实测提示词缓存命中率或费用变化；结论基于固定提交 `aff24311` 源码与单测静态核对。',
      },
    },
    {
      heading: "工具前缀稳定以后，每轮的时间放在哪里？",
      body: [
        "Talon 后续遇到另一种前缀波动。Main、Planner 和 Worker 都要知道本轮开始时间。把时间放进共享系统提示会让变化扩散到后续每个请求。固定版本 `fef7771` 把时间保存在开场用户消息的 `talon_turn_time` 元数据中，发送时移除该内部键，对模型消息副本追加文本。图像等多块消息则在原块之后追加一个文本块。检查点中的用户原文不会被这一步改写。",
        "Worker 分派 `Check A` 和 `Check B` 时分别准备开场消息。使用模拟 Anthropic、OpenAI、Gemini 序列化的测试检查各开场文本出现时间，内部元数据不出现在载荷。Anthropic 用例还核工具排序一致、同一 worker 回合的首次 payload 与续调用首消息相同。另一个夹具保存图像，模型请求里有图像和时钟，读回的消息文字仍是 `what is this?`。",
        "重放已有开场消息时沿用其元数据。若第一条是与持久事件对应的压缩摘要，则在事件覆盖的历史中倒序查找时间标记；同一时间若在请求消息里已出现，就不再给摘要重复追加。这里只核对请求前缀和内部字段处理，服务商实际会缓存哪一段仍需独立观测。"
      ],
      evidence: [
        "clock-capture",
        "clock-opener",
        "clock-summary",
        "clock-model",
        "clock-worker",
        "clock-provider",
        "clock-image"
      ]
    },
    {
      heading: "把搜索交给 LangChain 后，谁验证工具真的能调用？",
      evidence: [
        "langchain-discovery",
        "langchain-guard",
        "langchain-capture",
        "langchain-dispatch-test",
        "langchain-worker-test",
        "langchain-unavailable"
      ],
      body: [
        "在迁移版本，父类 `ToolSearchMiddleware` 负责 `search_tools` 和 dispatcher。Talon 仍从本轮经过 Skill 等过滤的 `request.tools` 构建 `available`，在父类把调用改写成目标名之前记录唯一 dispatch call ID 和目标。审批包装要求本轮可见、ID 对上实际路由且参数有效，再执行该目标原有条件。只猜出隐藏目标名，或脱离 dispatcher 试图调用延迟工具，都会被拒绝。",
        "测试只把 `records_search` 和归档查询放进可见目录， `hidden_search` 不进入描述。绑定保持稳定，审批挂在带默认值后的目标参数上，批准才产生一次效果。eager 模式可以直接带已可见工具，另给不可用服务器留列表；关闭发现时不会偷偷创建该 middleware。另用已配置 read_file 的 Worker 对照按任务附带 worker_records 的 Worker，只有后者获得并执行目标工具。"
      ]
    },
  ],
  verification: {
    input: "基准目录重载、工具权限与阈值。后续模型载荷中的开场时钟和图像原文。迁移版本再放入隐去工具、服务器不可用、目标审批和局部 Worker 工具目录。",
    assertion: "基准和迁移各按自己的调度实现核路径；迁移中合法路由才过目标审批，隐藏名不可查，worker 只用附带工具。时钟只在模型输入副本渲染。",
    result: "本次仅静态核对固定提交源码与测试，未本地执行上游测试。",
    limit: "未测真实模型缓存和费用，版本各自单独断言。",
    command: "# 25f5984f · 在上游仓库根目录运行\npytest -q libs/talon/tests/unit_tests/test_mcp_search.py libs/talon/tests/unit_tests/test_skill_mcp.py"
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
    {
      date: '2026.12.24',
      ref: '审校 aff24311',
      url: 'https://github.com/langchain-ai/deepagents/commit/aff24311fe2eaa076bccbc452f3cc6506fb85010',
      change: '稳定入口也受可见性控制，补入未授权读、隐藏写工具和路由拒绝实现。',
    },
    {
      date: "2026.12.29",
      ref: "fef7771",
      url: "https://github.com/langchain-ai/deepagents/commit/fef7771d4c022d2aacff577db014c94b75ddedc0",
      change: "补入每轮时间的写入与模型输入渲染，核内部元数据、工具前缀、图像归档及摘要重放的边界。"
    },
    {
      date: "2026.12.31",
      ref: "25f5984f",
      url: "https://github.com/langchain-ai/deepagents/commit/25f5984f8b066c5ee6ed5ba6e1a8e574f0e6d9ae",
      change: "新增 LangChain ToolSearchMiddleware 迁移后的目录、派发身份、目标审批和 Worker 可见范围验证。"
    },
  ],
  engineeringChecklist: [
    '引入通用 MCP 路由/调度代理工具以稳定提示词前缀时，务必把底层目标工具的审批谓词桥接到路由后的目标调用上。',
    '把“模型可见的入口声明”和“运行时允许调用的当前目录”分开维护，禁止模型绕过入口直调隐藏工具。',
    '目录热重载时保留在途工具句柄，不要在执行中途直接替换销毁正在运行的客户端映射。',
    '两次派发不同用户输入，对比供应商序列化载荷中的 system、tools、开场消息和工作区存档；在含图片及摘要恢复时各核对一次时钟落点。',
    "用同一目录对照 eager 与 discovery。给合法目标发起批准，再试隐藏名、直接调用以及 Worker 未附带工具时的绑定。",
  ],
  relatedLessonIds: ['tools-and-mcp', 'context-engineering'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
