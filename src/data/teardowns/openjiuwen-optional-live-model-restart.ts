import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openjiuwen-optional-live-model-restart',
  repo: 'openJiuwen-ai/agent-core',
  repoUrl: 'https://github.com/openJiuwen-ai/agent-core',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'a778201ace8287703907e681f65c3a1af6a0d23c',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '模型流重启后怎样替换已展示的半句',
  subtitle: '恢复当前答案段，并承认冷恢复时可能没有可靠的偏移',
  domain: '模型路由',
  mechanisms: ['流式合并', '重试与退避', '协议适配'],
  scenarios: ['模型选择与切换', '流式输出不完整'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: 'openJiuwen 把当前模型尝试的重启作为明确输出事件，终态投影再按工具边界与已展示文本重建本段答案。',
  keyFindings: [
    '重启帧在输出流中保留顺序，宿主能撤销上一次尝试的增量。',
    '工具调用切开答案段。终态能够利用可靠偏移恢复已完成的文字。',
    '冷恢复或重启后跨工具边界时保守使用本段增量，避免复述旧段。',
  ],
  sourceFiles: [
    {
      id: 'opt-in-native',
      path: 'openjiuwen/harness_providers/native/harness.py',
      symbol: 'MODEL_STREAM_OBSERVATION',
      lines: [319, 362],
      role: '声明 capability 后才设置原生观察状态与事件通路。',
    },
    {
      id: 'opt-in-test',
      path: 'tests/unit_tests/harness_providers/test_native_model_stream.py',
      symbol: 'test_a_host_that_does_not_ask_sees_the_events_it_saw_before',
      lines: [537, 572],
      role: '无声明时即使 Agent 开启原生更新，宿主仍看不到模型项。',
    },
    {
      id: 'project',
      path: 'openjiuwen/harness_providers/io_adapter.py',
      symbol: '_project_turn_answer',
      lines: [510, 577],
      role: '重启分发与终态答案投影',
    },
    {
      id: 'tool-boundary',
      path: 'openjiuwen/harness_providers/io_adapter.py',
      symbol: '_project_item',
      lines: [645, 657],
      role: '工具事件分隔答案段',
    },
    {
      id: 'restart-frame',
      path: 'openjiuwen/harness_providers/io_adapter.py',
      symbol: '_project_stream_restart',
      lines: [692, 700],
      role: '输出有序的重启帧',
    },
    {
      id: 'restart-replay',
      path: 'tests/unit_tests/harness_providers/test_io_adapter.py',
      symbol: 'test_a_restart_leaves_the_partial_answer_out_of_the_turn_answer',
      lines: [497, 559],
      role: '覆盖观察模式和普通模式',
    },
    {
      id: 'native-replay',
      path: 'tests/unit_tests/harness_providers/test_io_adapter.py',
      symbol: 'test_native_restart_keeps_completed_text_in_the_closing_segment',
      lines: [643, 704],
      role: '回放原生事件以及不可靠偏移',
    },
  ],
  sections: [
    {
      heading: '宿主先声明是否消费模型项',
      body: [
        'Native Harness 根据宿主的 MODEL_STREAM_OBSERVATION 声明启用模型流事件并为回合建立观察状态。声明后，函数调用和正文分别有自己的 item 生命周期，工具开始前会先关闭模型输出的函数调用项。没有声明的宿主依旧接收既有工具和文本投影，即使 Agent 自己已请求模型原生更新，也不会冒出模型项。',
      ],
      evidence: ['opt-in-native', 'opt-in-test'],
    },
    {
      heading: '接收端见过半个答案',
      body: [
        '用户已经看到 `First reply. `，下一次模型尝试只渲染了 `Second` 的部分片段便断开。Provider 事件被投影为 `llm_stream_restart`，使宿主能丢弃当前尝试的增量。用同一套测试序列切换宿主观察模式后，终态仍应得到完整的 `First reply. Second reply.`。',
      ],
      evidence: ['project', 'restart-frame', 'restart-replay'],
    },
    {
      heading: '工具调用把已有文字留在上一段',
      body: [
        '原生序列里先出 `Before tool. `，工具完成后又出 `Done. `。若后来一段 `Lost` 失败并在重试后给出 `OK`，宿主保留的全文为 `Before tool. Done. OK`，结束帧只交付 `Done. OK`，供宿主替换工具之后的当前段。适配器有可靠偏移时从终态文本截取本段。冷恢复缺少本地历史时，或工具越过刚发生重启的旧段后，仅用已知的当前段文字。',
      ],
      evidence: ['project', 'tool-boundary', 'native-replay'],
    },
  ],
  verification: {
    input: '重放有/无观察事件的帧序列，再加入工具、重启和暂停冷恢复。',
    assertion: '同时核对宿主累计文字、重启帧序号和末尾 answer 段，确认只替换当前段。',
    result: '静态核对 fake Harness 与原生帧回放夹具。',
    limit: '未运行测试，未接入实际宿主或网络重试。',
  },
  invariants: [
    '重启之前已完成的答案段不能被重试的第一帧抹掉。',
    '边界不可靠时不要从整轮文本猜测当前段起点。',
  ],
  engineeringChecklist: [
    '将已经输出的旧答案、未完成的新尝试和工具调用放进同一事件轨迹。',
    '观察端、普通宿主和冷恢复分别断言最后可见文本。',
  ],
};

export default teardown;
