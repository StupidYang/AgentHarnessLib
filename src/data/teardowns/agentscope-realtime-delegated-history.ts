import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentscope-realtime-delegated-history',
  repo: 'agentscope-ai/agentscope',
  repoUrl: 'https://github.com/agentscope-ai/agentscope',
  language: 'Python',
  subsystem: 'compaction',
  commitSha: '509aa98ff43db3d26c5ed69034d68a546efca2be',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '语音会话委派压缩后，AgentScope 怎样找回原来的对话？',
  subtitle: '同一个回复在模型窗口只有尾部，在 WebRTC 历史里仍然完整。',
  domain: '会话与持久化',
  mechanisms: ['历史裁剪', '检查点', '任务交接'],
  scenarios: ['历史重复或丢失', '子任务协作异常'],
  difficulty: '专家',
  readMinutes: 4,
  oneLiner: '语音 Agent 把一项工作交给文本 Agent。子任务压缩掉大块工具输出时，父 Agent 仍在接收用户的语音转写。持久化必须同时保住新增转写和已经离开推理窗口的历史，才不会让重连看到一段缺头的对话。',
  keyFindings: [
    '委派同步以初始消息和此前同步的委派消息为边界，父 Agent 新增的实时消息继续保留。',
    '检查点事件携带当时的状态和压缩标记，服务层据此保留旧消息前缀。',
    '被撤回的草稿仍会删除，和因窗口裁剪而移出的旧消息有不同处理。',
  ],
  sourceFiles: [
    {
      id: 'projection',
      path: 'src/agentscope/agent/_realtime/_agent.py',
      symbol: '_sync_delegation_state',
      lines: [2326, 2404],
      role: '同步摘要和委派拥有的消息，保留实时消息，为压缩的消息投影调整边界。',
    },
    {
      id: 'event-snapshot',
      path: 'src/agentscope/agent/_realtime/_agent.py',
      symbol: '_emit',
      lines: [2938, 2987],
      role: '检查点事件同时保存上下文快照和压缩标记。',
    },
    {
      id: 'store',
      path: 'src/agentscope/app/_service/_webrtc_session.py',
      symbol: '_persist_state',
      lines: [401, 509],
      role: '维护会话状态和完整消息两套视图，并在写入后按代次消化压缩标记。',
    },
    {
      id: 'delegation-test',
      path: 'tests/realtime_openai_live_test.py',
      symbol: 'test_compression_prunes_only_delegated_history',
      lines: [2299, 2410],
      role: '在压缩前后继续转写语音，同步两次检查压缩边界及现场消息。',
    },
    {
      id: 'history-test',
      path: 'tests/webrtc_audio_transport_test.py',
      symbol: 'test_delegated_compression_preserves_saved_history',
      lines: [2052, 2179],
      role: '以内存 SQLite 校验保存、重连、编辑后历史仍完整。',
    },
  ],
  sections: [
    {
      heading: '先知道哪条消息由子任务维护',
      body: [
        'Realtime Agent 派给后台 Agent 一项读文件任务。子 Agent 保存派发时的消息 ID，后来新产生的 `tool_reply` 只同步其中的工具块。压缩删掉该消息里的工具结果、只留文本尾部后，父侧已同步的工具投影就不再属于模型窗口，父摘要也替换成压缩后的摘要。',
        '委派期间用户继续说话，测试发入同一实时转写片段的两段增量。父侧新增的消息 ID 不在委派拥有的集合中，所以同步两次后仍能看到完整增量，同时旧工具结果没有回到父模型窗口。',
      ],
      evidence: ['projection', 'delegation-test'],
    },
    {
      heading: '检查点同时保存两个视图',
      body: [
        '模型下轮读的是精简会话状态。历史查询读取独立保存的消息。代理在产出回复结束等事件时给队列项附上一份深拷贝的状态和对应压缩标记，避免相邻事件取到新的尾部。只保留部分内容时，历史写入沿块类型和块 ID 找到切点，用原前缀加当前尾部重建完整消息。整条消息退出窗口且携带压缩标记时，仍保留原历史。',
        '内存 SQLite 夹具分别试了无额外前缀、普通文字前缀和工具调用加结果前缀。会话状态只含压缩尾部，历史仍含原消息。另移除一条普通草稿时，历史也删除那条草稿。重新装载后编辑可见尾部，历史保留原前缀并更新改写部分。',
      ],
      evidence: ['event-snapshot', 'store', 'history-test'],
    },
  ],
  verification: {
    input: '在内存 SQLite 保存原对话，再压缩旧回合、撤回普通 draft 并触发 WebRTC 事件检查点。并发转写由独立的委派夹具覆盖。',
    assertion: '保留摘要和裁剪后的模型上下文，消息列表保留原来的前缀和离开窗口的旧消息，移除草稿；重复同步及后续编辑不会引回工具投影或丢弃历史前缀。',
    result: '仅静态核对固定提交的同步、持久化和测试断言，未运行上游测试。',
    limit: '夹具不打开实际 WebRTC 通话，也不验证持久层与消息总线跨进程崩溃时的原子性。',
  },
  invariants: [
    '父 Agent 只用委派结果替换该委派所拥有的上下文消息。',
    '保存早先发出的快照时要使用随该快照排队的压缩边界。',
  ],
  engineeringChecklist: [
    '通过内部断点对照事件发出时和写入时的上下文，确认不会误用后续压缩的边界。',
    '将用户转写、旧工具输出和撤回草稿放入同一用例，重连后分别比较模型输入与历史列表。',
  ],
};

export default teardown;
