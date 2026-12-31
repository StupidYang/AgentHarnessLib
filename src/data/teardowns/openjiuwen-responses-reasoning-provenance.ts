import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openjiuwen-responses-reasoning-provenance',
  repo: 'openJiuwen-ai/agent-core',
  repoUrl: 'https://github.com/openJiuwen-ai/agent-core',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'e21ba59778b4c7a4b7a0bd8c20d10414b0579437',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'Responses 工具续跑时，openJiuwen 把历史推理还给谁？',
  subtitle: '同一条回复内先定位推理所属的工具调用，再判断下一次请求能带哪种表示。',
  domain: '上下文工程',
  mechanisms: ['事件重放', '调用配对', '协议适配'],
  scenarios: ['历史重复或丢失', '模型请求失败'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '模型第一轮先查巴黎，第二轮再查罗马，第三轮要看到两次工具结果。两段 provider 保存的推理都源自近几轮，但各自必须排在对应调用之前。如果第三轮切换模型，不兼容的密封副本不能直接跟过去。',
  keyFindings: [
    '按每条助手回复自己的保存项将推理放在对应工具调用或文本之前。',
    '判断来源一致时比较 provider、host 与实际回答模型，请求别名不总等于回答者。',
    '不同来源按照目标端点形状回退至可读文本。原调用已经被删，或没有可用的可读文本时丢弃关联项。',
  ],
  sourceFiles: [
    {
      id: 'arrangement',
      path: 'openjiuwen/core/foundation/llm/utils/responses_utils.py',
      symbol: 'placed_reasoning',
      lines: [277, 337],
      role: '逐条遍历助手历史，按计算出的文本与工具调用位置插入回放项。',
    },
    {
      id: 'match-anchors',
      path: 'openjiuwen/core/foundation/llm/utils/responses_utils.py',
      symbol: 'placed_reasoning',
      lines: [1775, 1820],
      role: '只匹配本条回复还存在的文本和工具调用 ID。',
    },
    {
      id: 'choose-shape',
      path: 'openjiuwen/core/foundation/llm/utils/responses_utils.py',
      symbol: '_same_origin',
      lines: [1822, 1869],
      role: '比较原 provider、host 和实际回答模型，选择密封原副本或可读表示。',
    },
    {
      id: 'rounds',
      path: 'tests/unit_tests/core/foundation/llm/test_responses_reasoning_replay.py',
      symbol: 'test_a_three_round_tool_loop_sends_each_reasoning_back_before_its_call',
      lines: [111, 139],
      role: '假 HTTP 模型的第三轮请求包含两组推理和正确顺序。',
    },
    {
      id: 'origin',
      path: 'tests/unit_tests/core/foundation/llm/test_responses_reasoning_replay.py',
      symbol: 'test_a_sealed_copy_goes_only_to_the_model_that_wrote_it',
      lines: [146, 208],
      role: '对模型、路由别名、API host 和 provider 变化做参数化对照。',
    },
    {
      id: 'removed-anchor',
      path: 'tests/unit_tests/core/foundation/llm/test_responses_reasoning_replay.py',
      symbol: 'test_reasoning_whose_text_or_call_is_gone_is_dropped_with_a_log',
      lines: [345, 364],
      role: '旧工具调用被替换、文本被删和保存结构版本不识别时均不回放推理。',
    },
    {
      id: 'builtin-anchor',
      path: 'tests/unit_tests/core/foundation/llm/test_responses_reasoning_replay.py',
      symbol: 'test_reasoning_that_led_to_a_built_in_tool_step_is_dropped_with_a_log',
      lines: [287, 299],
      role: '丢掉关联内置工具的推理，同时仍保留真正答复所关联的推理。',
    },
    {
      id: 'reused-call-id',
      path: 'tests/unit_tests/core/foundation/llm/test_responses_reasoning_replay.py',
      symbol: 'test_each_reply_s_reasoning_is_matched_to_that_reply_s_own_tool_calls',
      lines: [258, 284],
      role: '没有可读形式且不能传密封项时丢弃，重复工具 ID 仍保有回复自己的推理。',
    },
  ],
  sections: [
    {
      heading: '工具 ID 只在当前回复里找',
      body: [
        '第三轮的请求输入按历史逐条处理。每条助手消息先生成它仍存在的工具调用项，再读这条回复的 provider 保存项。读到连续的 reasoning 项先暂存，读到原来的 `function_call` 时，只匹配当前这一条回复内的 `call_id`，并把推理排到它前面。',
        '查询巴黎和罗马天气时，第三次请求应先带巴黎推理与其调用，再带罗马推理与其调用。假 Responses server 捕获的输入有这两组顺序。另一个夹具让两条历史回复都用 `get_weather:0`，第二条的推理仍紧跟第二组，因为匹配表按回复重建。',
      ],
      evidence: ['arrangement', 'match-anchors', 'rounds', 'reused-call-id'],
    },
    {
      heading: '实际回答者决定能否归还密封副本',
      body: [
        '密封项按保存的 provider 与 host、实际答复的模型和新请求目的地进行比较。即使两次请求都写同一个路由别名，第一次由其他模型实际回答时，再次发往别名也不带回密封项。缺少 `response_model` 时会用最初的请求模型补齐比较。部分模型名允许大小写、快照日期或路由变体归一化，具体取决于当前端点策略。',
        '测试同一条含 `Plan.` 的密封项，切到另一模型时转换为可读的 assistant 文本，另一些端点以普通 reasoning item 携带内容。未知端点或关闭回放时完全省略历史推理。没有可读内容且目的地不能接收密封项时，请求仍保留合法调用。关联文字或调用已经被压缩移除、或推理对应的是未被回放的内置工具时，也不带这段推理。',
      ],
      evidence: ['match-anchors', 'choose-shape', 'origin', 'removed-anchor', 'builtin-anchor', 'reused-call-id'],
    },
  ],
  verification: {
    input: '用假 HTTP 模型安排巴黎、罗马两次工具调用和末轮回答。分别更换模型、host 与 provider，另测试重复 call_id 和没有可读推理内容的副本。',
    assertion: '第三轮 input 中各推理紧靠自己所属调用，跨来源不会携带密封原副本，无法降级的项消失，合法调用仍在。',
    result: '仅静态核对固定提交的序列化逻辑和请求体断言，未本地执行。',
    limit: '本文跟踪的是适配器发送什么，对服务如何解释推理或是否提升结果质量，没有进行真实 provider 验证。',
    command: '在对应 agent-core 版本执行 `pytest -q tests/unit_tests/core/foundation/llm/test_responses_reasoning_replay.py`。',
  },
  invariants: [
    '先在本条历史回复内查证文本或调用归属，再选择回放格式。',
    '密封字段只允许在来源匹配且目标端点支持密封回放的路径重发。',
  ],
  engineeringChecklist: [
    '用两条都从零开始编号的助手回复检查下一次请求顺序，单独尝试裁掉某一个历史调用。',
    '将路由请求名保持固定，只更换实际回答模型，并检查新的请求体是否还包含上一模型的密封字段。',
  ],
};

export default teardown;
