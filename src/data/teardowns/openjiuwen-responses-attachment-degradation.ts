import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openjiuwen-responses-attachment-degradation',
  repo: 'openJiuwen-ai/agent-core',
  repoUrl: 'https://github.com/openJiuwen-ai/agent-core',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '7d8f7bb1079ac419e21da94c4a2b0d95211a6b0a',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '工具附件发给模型前，按能力选择本体、后续消息或文字',
  subtitle: '让失败重试保留调用归属，并给诊断入口移除附件本体',
  domain: '模型路由',
  mechanisms: ['协议适配', '调用配对', '敏感信息处理'],
  scenarios: ['模型请求失败'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: 'openJiuwen 对工具 PDF、音视频保留文字回退和可选原始内容。按 Responses 端点能力构建请求时，重新判断哪些附件能随工具结果就地发送、哪些放到紧邻的消息。',
  keyFindings: [
    '工具结果持久化保留可读文字，对支持的端点另保存附件数据。',
    '附件可以在调用结果中就地提交，也可以在连续工具结果后补发并标示来源调用。',
    '提供方拒收视频时，重试可仅舍弃视频，继续提交支持的音频。',
  ],
  sourceFiles: [
    {
      id: 'store-and-log',
      path: 'openjiuwen/core/foundation/llm/utils/message_attachments.py',
      symbol: 'add_tool_attachments',
      lines: [146, 221],
      role: '回退文本、可选媒体元数据与观测投影',
    },
    {
      id: 'file-and-followup',
      path: 'openjiuwen/core/foundation/llm/utils/message_attachments.py',
      symbol: 'tool_output_with_followup',
      lines: [224, 308],
      role: '按端点策略构造原生部分或后续消息',
    },
    {
      id: 'invoke-input',
      path: 'openjiuwen/core/foundation/llm/model_clients/responses_model_client.py',
      symbol: 'without_tool_attachments',
      lines: [645, 697],
      role: '请求正文与日志、LLM_INPUT 消息投影',
    },
    {
      id: 'diag-layout-tests',
      path: 'tests/unit_tests/core/foundation/llm/test_responses_files_audio_video.py',
      symbol: 'test_tool_files_reach_the_model_but_stay_out_of_llm_input',
      lines: [652, 716],
      role: '假服务收到 PDF，诊断回调省略本体并验证布局重试',
    },
    {
      id: 'capability-retry-tests',
      path: 'tests/unit_tests/core/foundation/llm/test_responses_files_audio_video.py',
      symbol: 'test_only_the_kind_refused_goes_back_to_its_note',
      lines: [757, 798],
      role: '按媒体种类降级并覆盖后续模型范围',
    },
  ],
  sections: [
    {
      heading: '同一个工具调用返回 PDF 和语音',
      body: [
        '工具先记录文字说明，再按能力把附件保存到单独元数据里。构建请求时，接受 `function_call_output` 数组的端点可以收到 PDF 本体；只在用户消息中支持的语音会在连续工具输出之后追加，标签写明来源 call ID。上下文处理器如果已经去掉对应回退说明，该附件也不会悄悄送去模型。',
      ],
      evidence: ['store-and-log', 'file-and-followup'],
    },
    {
      heading: '拒收时只降级相应类型',
      body: [
        '如果端点拒绝工具结果的数组布局，假服务测试断言第二次请求保留原 `call_id`，将原生 PDF 改放下一条消息。另一夹具用同一结果同时带音频和视频，端点拒收视频后只保留它的说明，音频本体照常发送。对该模型后续调用也使用记住的回退，其他模型仍能得到附件。',
      ],
      evidence: ['diag-layout-tests', 'capability-retry-tests'],
    },
    {
      heading: '诊断回调拿到另一个消息视图',
      body: [
        '实际请求可以包含二进制内容的 data URL。`LLM_INPUT` 和这条成功日志里的 messages 会移除工具附件元数据，保留可读说明及其余元数据，原消息仍可重用。源码另有可选请求记录接收构建后的 body，不能把这个字段删除规则推断为所有 tracing 出口的统一脱敏。',
      ],
      evidence: ['store-and-log', 'invoke-input', 'diag-layout-tests'],
    },
  ],
  verification: {
    input: '核对固定提交使用的 PDF、音频和视频测试，fake server 模拟布局错误及单一媒体拒绝。',
    assertion: '对比请求 JSON 的 call ID、媒体所在消息与 LLM_INPUT 回调内容。',
    result: '已静态核对请求构建、观测投影及上游假服务断言。',
    limit: '未运行测试，未验证真实提供方兼容性或其他遥测接收端。',
  },
  invariants: [
    '诊断投影与发送给模型的请求体需要独立验收。',
    '降级保留原调用的文本和来源，只更改无法交付的表示。',
  ],
  engineeringChecklist: [
    '同一调用返回两个媒体种类，端点只拒其中一种时检查第二个请求。',
    '验收诊断回调与网络请求的字段差异。',
  ],
};

export default teardown;
