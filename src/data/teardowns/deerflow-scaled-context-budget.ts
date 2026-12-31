import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-scaled-context-budget',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'compaction',
  commitSha: '324c90a578429c51a684521891d6a7b2ddd2f7f0',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'DeerFlow 裁剪历史后，为什么仍可能超出上下文窗口？',
  subtitle: '分别核算消息、工具声明和系统提示占用',
  domain: '上下文工程',
  mechanisms: ['预算分配', '历史裁剪', '摘要压缩'],
  scenarios: ['上下文超长'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '假设总预算 1000，系统提示和工具说明用了 800。历史只能用剩余的 200，不能把整份 1000 都交给裁剪器。',
  keyFindings: ['系统提示和工具可能已经占满预算，这条路径会记录告警并原样返回。', '默认估算只给适配器实际重放的 reasoning 留出额度，自定义消息计数器仍由调用者控制。', '动态项目指令变化后，Responses 出站请求会断开原续链，持久状态中的 ID 保留。'],
  sourceFiles: [
    {
      id: 'ref-1',
      path: 'backend/packages/harness/deerflow/agents/middlewares/context_budget_middleware.py',
      symbol: 'use_usage_metadata_scaling',
      lines: [62, 80],
      role: '默认消息计数与工具声明的估算方式',
    },
    {
      id: 'ref-2',
      path: 'backend/packages/harness/deerflow/agents/middlewares/context_budget_middleware.py',
      symbol: 'trim_messages_to_budget',
      lines: [115, 148],
      role: '计算剩余预算和无法裁剪时的出口',
    },
    {
      id: 'test-deerflow-scaled-budget',
      path: 'backend/tests/test_context_budget_middleware.py',
      symbol: 'test_usage_metadata_scaling_trims_singleton_history_without_tool_calls',
      lines: [428, 495],
      role: '验证基于供应商 usage 缩放后的裁剪判定以及普通 callable counter 携带工具 schema 时的安全计数。',
    },
    {
      id: 'replay-counter',
      path: 'backend/packages/harness/deerflow/agents/middlewares/summarization_middleware.py',
      symbol: '_reasoning_counter',
      lines: [192, 245],
      role: '按绑定参数和传输模式选择推理计数规则',
      commitSha: 'b69b156f89f6674421e7da8d35477c5e4fddab2f',
    },
    {
      id: 'payload-reasoning',
      path: 'backend/tests/test_summarization_middleware.py',
      symbol: 'test_compaction_counts_only_the_reasoning_content_sent_to_chat_completions',
      lines: [1518, 1576],
      role: '四类适配器 payload 与 v1 去重计数',
      commitSha: 'b69b156f89f6674421e7da8d35477c5e4fddab2f',
    },
    {
      id: 'custom-counter',
      path: 'backend/tests/test_summarization_middleware.py',
      symbol: 'test_compaction_leaves_custom_token_counter_in_charge_of_reasoning',
      lines: [1579, 1636],
      role: 'Responses、丢失的 fallback 与自定义 counter 的对照',
      commitSha: 'b69b156f89f6674421e7da8d35477c5e4fddab2f',
    },
    {
      id: 'context-match',
      path: 'backend/packages/harness/deerflow/agents/middlewares/dynamic_context_middleware.py',
      symbol: '_replay_request_if_context_precedes_chain',
      lines: [139, 229],
      role: '指纹不匹配、缺失或边界变化时移除出站续链 ID',
      commitSha: '399b0f1881f0317c8a08b7831021b670cdf57bc7',
    },
    {
      id: 'record-context',
      path: 'backend/packages/harness/deerflow/agents/middlewares/dynamic_context_middleware.py',
      symbol: '_with_recorded_context_fingerprint',
      lines: [232, 264],
      role: '绑定返回的 response ID 和临时上下文证据',
      commitSha: '399b0f1881f0317c8a08b7831021b670cdf57bc7',
    },
    {
      id: 'changed-project',
      path: 'backend/tests/test_project_context_injection.py',
      symbol: 'test_responses_continuation_replays_request_when_project_context_changes_or_clears',
      lines: [430, 495],
      role: '比较项目上下文被替换和删除的实际 payload',
      commitSha: '399b0f1881f0317c8a08b7831021b670cdf57bc7',
    },
    {
      id: 'same-project',
      path: 'backend/tests/test_project_context_injection.py',
      symbol: 'test_responses_continuation_keeps_project_context_when_unchanged',
      lines: [498, 557],
      role: '相同有效上下文的差量续链对照',
      commitSha: '399b0f1881f0317c8a08b7831021b670cdf57bc7',
    },
    {
      id: "fallback-budget",
      path: "backend/packages/harness/deerflow/agents/middlewares/context_budget_middleware.py",
      symbol: "_resolve_window_and_reserve",
      lines: [
        145,
        211
      ],
      role: "按当前请求模型选择预算",
      commitSha: "23fee44f27d53d1c0026496a67bf63e881c4ccee"
    },
    {
      id: "fallback-probe",
      path: "backend/tests/test_context_budget_middleware.py",
      symbol: "test_fallback_model_uses_its_own_window_and_output_cap",
      lines: [
        690,
        733
      ],
      role: "主模型、小备用和未知窗口备用",
      commitSha: "23fee44f27d53d1c0026496a67bf63e881c4ccee"
    },
    {
      id: "fraction-trigger",
      path: "backend/packages/harness/deerflow/agents/middlewares/summarization_middleware.py",
      symbol: "_resolve_fraction_clauses",
      lines: [
        1379,
        1435
      ],
      role: "按运行模型窗口和输入预算确定触发门槛",
      commitSha: "5ee04537c66bdcddfeb24e49f38f6aaef71a02b6"
    },
    {
      id: "assembled-budget",
      path: "backend/tests/test_lead_agent_model_resolution.py",
      symbol: "test_context_budget_leaves_room_for_the_configured_output_cap",
      lines: [
        1882,
        1898
      ],
      role: "实际请求和摘要阈值对照",
      commitSha: "5ee04537c66bdcddfeb24e49f38f6aaef71a02b6"
    }
  ],
  sections: [
    {
      heading: '先确定在数什么',
      body: [
        '默认消息计数器启用实际用量校准，调用方传入自定义计数器时使用传入的实现。工具声明另行估算，因此只支持消息列表的计数函数也可以工作。',
        '上游用相同历史对照两种计数方式。校准后只发两条，最新问题仍在；普通计数下还保留那段很长的旧文本。',
      ],
      evidence: ['ref-1', 'test-deerflow-scaled-budget'],
    },
    {
      heading: '两个无法继续裁剪的出口',
      body: ['预算扣除系统提示与工具后若已经不大于零，删光旧消息也解决不了问题。另一种情况是必须丢掉当前回合才能继续缩小。代码在这两种情况下都会记录警告并返回原请求。'],
      evidence: ['ref-2'],
    },
    {
      heading: '算窗口时，只计当前模型会重放的历史推理',
      body: [
        '在 `b69b156f` 中，同一条 AIMessage 可能同时有展示用的 `reasoning` 与出站重放的 `reasoning_content`。摘要中间件沿 RunnableBinding 取实际参数。DeepSeek、MiMo、MiniMax、StepFun 的 Chat Completions 路径只额外计实际重放的 `reasoning_content`，DeepSeek 丢弃的 fallback 消息无需再计其推理。切到不回放该字段的 Responses 路径时沿用基础计数。显式提供的 `token_counter` 仍由调用方控制。',
        '测试抓实际 HTTP 请求，Chat Completions 里有 `reasoning_content` 而没有仅显示用的别名。v1 格式的消息还可能有 reasoning 块，估算仍按重放正文只加一次。摘要请求本身的消息里不含这段长推理。这些估算帮助决定何时压缩和保留哪段，不能代替供应商计费。',
      ],
      evidence: ['replay-counter', 'payload-reasoning', 'custom-counter'],
    },
    {
      heading: '差量续链还需要证明动态上下文没有变化',
      body: [
        '在 `399b0f18` 中，Responses 差量请求会复用供应商持有的历史，轮次间动态项目提示的替换或移除也会改变输入。DeerFlow 把仅用于模型请求的上下文块按生产者与正文计算指纹，并关联返回的 response ID 保存到 checkpoint。出站前若续链边界以前的历史被改写，或其中包含仅服务本次请求的上下文块，就回放完整输入。未找到上一响应的指纹或指纹有变化也同样回放。',
        '回放只在出站请求副本删掉续链标识。回归用 fake Responses transport 连发旧项目说明、新说明、移除说明三轮，每次变化时没有 `previous_response_id`，不再继承旧说明，但保留各轮用户问题。对照全程用同一说明，第二与第三轮可继续带前一个响应 ID，当前说明在请求里各出现一次。',
      ],
      evidence: ['context-match', 'record-context', 'changed-project', 'same-project'],
    },
    {
      heading: "Fallback 在实际发送时采用自己的窗口",
      body: [
        "`23fee44f` 核对同一次运行里主模型切到备用的真实出站请求。主模型能接下原消息，备用模型可能只有更小的窗口。预算中间件辨认请求实际模型，读取该模型已声明的窗口与输出预留。测试一次调用依次经过主模型、1,200 窗口与 200 输出预留的小备用，以及未声明窗口的备用；第一、第三者拿全消息，第二个请求被裁到估算不超 1,000。",
        "缺模型窗口时无充分输入上限可裁，不能拿主模型窗口做假设。这个断言用于防止依次发给多个不同模型时把同一份已裁剪请求往下传。"
      ],
      evidence: [
        "fallback-budget",
        "fallback-probe"
      ]
    },
    {
      heading: "摘要应在出站保护被迫裁剪之前触发",
      body: [
        "在有窗口、有最大触发上限的设置中，fraction 子句保留，同时补入一个适合实际输入预算的 token 门槛。两种子句任一先到便可以压缩。由于实际输入还需给系统提示、工具和输出留空间，等完整窗口的 fraction 才摘要可能太晚。`5ee04537` 还处理窗口未知的配置。删除无法计算的比例条件，保留已有的绝对 token 或消息数条件。若没有其余条件才补 token 门槛，比例形式的保留量则改回默认的消息数。",
        "装配测试对照出站请求的输出 cap、ContextBudget 的输入预算及实际配置的摘要阈值。例如输入预算 62,464，比例 0.8，新增限额是 49,971。这组断言检查装配出的阈值，摘要何时真正发生仍取决于后续运行。显式选择的摘要模型保持自己的输出 cap；主 Agent 缩小输出空间的配置应驱动主运行的输入保护。"
      ],
      evidence: [
        "fraction-trigger",
        "assembled-budget"
      ]
    }
  ],
  verification: {
    input: "给相同历史分别使用校准计数和普通计数，再让固定部分独占预算。 追加带双重 reasoning 字段的历史，并让项目提示变更、移除或持续相同。 此次还核对主模型依次切换到小窗口备用和未知窗口备用，并更改主模型输出预算。",
    assertion: "上游对照分别发出两条和三条消息；没有正的消息预算时实现返回原请求。 估算与请求真正重放的内容匹配；动态提示改变时移除 continuation，保持原 checkpoint 中的消息。 此次还核对小备用单独裁剪；摘要触发阈值随真实输入预算变化，摘要模型保有其配置。",
    result: "静态核对固定版本实现与回归断言，未运行上游测试。",
    limit: "按各自提交的本地装配与模型替身断言，未验证真实供应商容量和分词。",
  },
  invariants: ['只能从允许丢弃的历史中回收额度，不能假设所有请求都可以裁到目标大小。', '自动 reasoning 计数跟随所选适配器的出站重放契约。', '请求级动态上下文证据不足时回放完整输入，旧响应 ID 仍留在会话状态。'],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: '324c90a',
      url: 'https://github.com/bytedance/deer-flow/commit/324c90a578429c51a684521891d6a7b2ddd2f7f0',
      change: '【T-105 首次建立】拆解 DeerFlow 基于供应商 usage 缩放的整窗 token 重算与工具 schema 预算守卫（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 324c90a5',
      url: 'https://github.com/bytedance/deer-flow/commit/324c90a578429c51a684521891d6a7b2ddd2f7f0',
      change: '系统提示和工具可能已经占满预算，这条路径会记录告警并原样返回。',
    },
    {
      date: '2026.12.29',
      ref: 'b69b156f',
      url: 'https://github.com/bytedance/deer-flow/commit/b69b156f89f6674421e7da8d35477c5e4fddab2f',
      change: '补充以实际 Chat Completions 出站字段为准的历史 reasoning 估算，以及 Responses 和自定义计数器对照。',
    },
    {
      date: '2026.12.29',
      ref: '399b0f18',
      url: 'https://github.com/bytedance/deer-flow/commit/399b0f1881f0317c8a08b7831021b670cdf57bc7',
      change: '补入动态项目上下文的响应指纹和请求级断续链，补变更、删除和不变三组回归。',
    },
    {
      date: "2026.12.31",
      ref: "23fee44f",
      url: "https://github.com/bytedance/deer-flow/commit/23fee44f27d53d1c0026496a67bf63e881c4ccee",
      change: "fallback 请求按自己的窗口和输出预留重新计算。"
    },
    {
      date: "2026.12.31",
      ref: "5ee04537",
      url: "https://github.com/bytedance/deer-flow/commit/5ee04537c66bdcddfeb24e49f38f6aaef71a02b6",
      change: "摘要 fraction 门槛兼顾运行模型真正可用的输入预算。"
    }
  ],
  engineeringChecklist: [
    '让工具声明占满预算，检查返回的消息和告警。', '在同一历史上切换计数方式，确认最新用户问题仍在。', '对照 Chat Completions 与 Responses 两份真实序列化的假请求，逐项核对应计 reasoning。', '比较项目说明先变更再移除和始终相同两组连贯请求，核对续链 ID、历史与正文。',
    "捕获主、备用和摘要请求及其各自输出上限，核对裁剪与摘要触发。"
  ],
  relatedLessonIds: ['context-engineering', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-context-engineering'],
};

export default teardown;
