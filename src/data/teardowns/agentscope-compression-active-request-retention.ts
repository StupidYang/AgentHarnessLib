import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentscope-compression-active-request-retention',
  repo: 'agentscope-ai/agentscope',
  repoUrl: 'https://github.com/agentscope-ai/agentscope',
  language: 'Python',
  subsystem: 'compaction',
  commitSha: 'e34d690d9d1466b01fad7c812e38ca77e17a496c',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '压缩 Agent 上下文时，保住当前请求和它的执行证据',
  subtitle: '同一 token 切点影响请求回填、块间配对和工具缓存',
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '调用配对', '缓存复用'],
  scenarios: ['上下文超长', '历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '系统提示已经挤满保留配额时，AgentScope 仍尝试把当前请求放回摘要之后。另两个固定版本分别说明如何切分关联工具块及据保留消息清理读取缓存。',
  keyFindings: [
    '原请求是否可回填由请求 ID 与实际候选模型输入决定。',
    '切点可能同时穿过思考与响应、调用与结果、仍未完成的调用。',
    '工具 Read 缓存的有效性取决于保留消息能否支持后续去重。',
  ],
  sourceFiles: [
    {
      id: 'active-request',
      path: 'src/agentscope/agent/_compression.py',
      symbol: '_reserve_latest_request',
      lines: [26, 59],
      role: '计算活跃请求与摘要组合的 token 成本',
    },
    {
      id: 'active-request-test',
      path: 'tests/compress_context_test.py',
      symbol: 'test_request_is_kept_when_fixed_input_fills_reserve',
      lines: [3442, 3519],
      role: '固定开销以及后续每次模型调用的输入',
    },
    {
      id: 'archived-request',
      path: 'src/agentscope/agent/_compression.py',
      symbol: '_messages_to_offload',
      lines: [62, 77],
      role: '按消息和块的 ID 记录归档',
    },
    {
      id: 'archive-once',
      path: 'tests/compress_context_test.py',
      symbol: 'test_restored_request_is_archived_once',
      lines: [3602, 3659],
      role: '同一请求还原后只归档一次',
    },
    {
      id: 'block-pair',
      path: 'src/agentscope/agent/_compression.py',
      commitSha: 'a431d917b880536d6fa936cbe13ba1efe0204df0',
      symbol: '_adjust_compression_split_index',
      lines: [190, 251],
      role: '沿工具与思考块的依赖调整切点',
    },
    {
      id: 'block-pair-test',
      path: 'tests/compress_context_test.py',
      commitSha: 'a431d917b880536d6fa936cbe13ba1efe0204df0',
      symbol: 'test_split_acting_keeps_thinking_with_unfinished_calls',
      lines: [2214, 2289],
      role: '配对和未完成调用两组夹具',
    },
    {
      id: 'read-proof',
      path: 'src/agentscope/agent/_agent.py',
      commitSha: '96754ea83d6738471319f51a4cec385280417a55',
      symbol: '_clear_unreserved_read_cache',
      lines: [3772, 3829],
      role: '根据保留消息检查文件缓存',
    },
    {
      id: 'read-proof-test',
      path: 'tests/compress_context_test.py',
      commitSha: '96754ea83d6738471319f51a4cec385280417a55',
      symbol: 'test_context_compression_clears_failed_read_cache',
      lines: [1535, 1594],
      role: '同路径失败 Read 无法为旧缓存背书',
    },
  ],
  sections: [
    {
      heading: '系统提示占满保留配额',
      body: [
        '用户刚发“请提取这份文档的约束”，处理仍在继续。即使首次切分把原句送去生成摘要，接续模型仍需要原来的任务措辞。实现用 `reply_context.request_ids` 在原上下文找回活跃用户消息。手动压缩先于首次推理时，才从待处理消息推导请求。回填会把同 ID 的已保留部分换成原始请求，并把系统提示、摘要、工具、候选消息一起计入模型预算。达到阈值就沿用原切分。',
        '同一请求可以在下一次压缩再次进入摘要输入。归档按 `(msg.id, block.id)` 去重，曾归档的前缀与本次新进入归档的后缀可以分别处理。',
      ],
      evidence: ['active-request', 'active-request-test', 'archived-request', 'archive-once'],
    },
    {
      heading: '保留集合要覆盖配对和副作用证据',
      body: [
        '另两个提交分别处理保留切点与文件缓存。切点一旦穿过思考段和随后的响应、工具调用与结果，便按配对关系重选边界。遇到还在执行的工具时，切点只能退到未完成的调用及其相关块之前，避免待续调用被摘要吞掉。',
        '如果旧的成功 Read 离开上下文，保留区只有同一路径的失败 Read，就不能继续用旧缓存抑制实际读取。实现从后往前在同一段 assistant 消息内按代理名与调用 ID 匹配 Read 结果，已知错误、拒绝和中断均不能保住缓存，成功的 Write 则可以。缺失 Read 结果不等同于已知失败。',
      ],
      evidence: ['block-pair', 'block-pair-test', 'read-proof', 'read-proof-test'],
    },
  ],
  verification: {
    input: '分三个固定提交核对高系统开销、未完成工具和同路径失败 Read 夹具。',
    assertion: '查看下一步模型看到的请求 ID、切点两侧的块顺序以及压缩后的文件缓存。',
    result: '确认各夹具的输入和断言。检查了已归档原请求再压缩的断言。',
    limit: '静态阅读实现及测试，未运行三个版本或评估摘要生成质量。',
  },
  invariants: [
    '原文无法与摘要一起放进压缩阈值时不能强行恢复。',
    '工具缓存的保留证据需要与模型实际保留的内容同步。',
  ],
  engineeringChecklist: [
    '给压缩测试加入占用 reserve 的长系统提示和多步工具调用。',
    '构造成功 Read 被淘汰、同路径已拒绝 Read 被保留的反例。',
  ],
};

export default teardown;
