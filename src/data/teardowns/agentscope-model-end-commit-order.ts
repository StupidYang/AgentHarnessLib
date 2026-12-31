import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentscope-model-end-commit-order',
  repo: 'agentscope-ai/agentscope',
  repoUrl: 'https://github.com/agentscope-ai/agentscope',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '9028e8c62cbf01cc305a5276d1fc97a1bddbe4cc',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '收到模型结束事件就断开，AgentScope 的回复还能留在历史里吗？',
  subtitle: '把异步流的每个 yield 当成客户端可能终止读取的位置。',
  domain: '会话与持久化',
  mechanisms: ['流式合并', '结果校验'],
  scenarios: ['流式输出不完整', '历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '客户端拿到 `ModelCallEndEvent` 后主动关闭流。此时回复中的 `Hello` 必须已写入会话上下文，否则客户端已经看到终态，下一个模型请求却缺少同一条回复。',
  keyFindings: [
    '模型响应先进入会话上下文，之后才发出模型调用结束事件。',
    '截断或中断的工具块保留在诊断元数据中，未作为可执行工具请求写入历史。',
    '流中没有最后一块时进入错误出口，不能发出同一结束事件。',
  ],
  sourceFiles: [
    {
      id: 'context',
      path: 'src/agentscope/agent/_agent.py',
      symbol: '_save_to_context',
      lines: [1955, 2020],
      role: '先处理正常、过滤和截断回复，再保存能回到上下文的内容。',
    },
    {
      id: 'end',
      path: 'src/agentscope/agent/_agent.py',
      symbol: 'ModelCallEndEvent',
      lines: [2043, 2076],
      role: '守住完成响应门槛，发出事件后仍可能有其他工具提示事件。',
    },
    {
      id: 'disconnect',
      path: 'tests/agent_interrupt_test.py',
      symbol: 'test_closing_stream_at_model_call_end_keeps_reply',
      lines: [439, 505],
      role: '覆盖流式和非流式回复，接到事件立即关闭并比对上下文和回复 ID。',
    },
  ],
  sections: [
    {
      heading: '关闭流是一个可以确定触发的故障点',
      body: [
        '用假模型回复 `Hello`，消费端读到模型调用结束事件后立刻对迭代器 `aclose()`，不会继续索要下一条事件。测试随后读内存会话，发现用户问题 `Hi` 和使用该结束事件 ID 的助手消息均已存在。流式和非流式响应都走这个检查。',
        '实现的先后顺序让这种结果可预测。完成响应先写入内存会话，随后迭代器才发文本、工具等块结束事件，最后发模型结束事件。回复流的收尾代码可能继续运行；消费者能依赖的是这个模型结果已进入当前 Agent 的会话。',
      ],
      evidence: ['context', 'end', 'disconnect'],
    },
    {
      heading: '响应不完整时，历史要表达什么？',
      body: [
        '把 Hello 换成一条可读的回复文字和一个截断的工具调用。文字会写回会话。工具调用的 ID、名称和未完整入参进入该回复的诊断元数据，即使这一回复只有工具块也会创建可承载诊断的消息。消费者在模型结束事件后立即关闭迭代器时，历史已有这份诊断，后面的工具截断提示却还没发给它。',
        '将响应改成始终没有 is_last=true 的流，块结束等事件可能已发出，但收尾抛错，模型调用结束事件始终不发。传输本身抛错也走类似末段。正常回复的断流回归和这两条源码分支要分别验证。',
      ],
      evidence: ['context', 'end'],
    },
  ],
  verification: {
    input: '对 `Hello` 分别使用流式和非流式返回，收到 `ModelCallEndEvent` 后立即关闭迭代器。',
    assertion: '内存上下文中用户输入及同 reply ID 的 `Hello` 可读；截断流按源码应保留文字及诊断，缺末块拒绝生成正常结束事件。',
    result: '仅静态核对固定版本源码和关闭流的回归断言，未运行测试；截断诊断顺序由实现支持。',
    limit: '回归夹具只覆盖本地内存上下文，没有验证跨进程持久化或真实网络断开。',
    command: '在 agentscope 源码根目录执行 `pytest -q tests/agent_interrupt_test.py -k closing_stream_at_model_call_end`。',
  },
  invariants: [
    '正常模型响应在模型结束事件之前写入当前 Agent 上下文。',
    '截断分支不会将截断工具调用写成可执行历史内容。',
  ],
  engineeringChecklist: [
    '消费端在模型结束的第一个 yield 立刻关闭，并用同一 reply ID 核对新请求带回的历史内容。',
    '分别注入截断工具参数和缺少末块的流，比较诊断、可执行请求和结束事件是否出现。',
  ],
};

export default teardown;
