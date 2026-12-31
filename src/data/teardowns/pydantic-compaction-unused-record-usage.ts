import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'pydantic-compaction-unused-record-usage',
  repo: 'pydantic/pydantic-ai',
  repoUrl: 'https://github.com/pydantic/pydantic-ai',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '052566caef816bda2c739cc3315749fe213aa123',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'Pydantic AI 丢掉压缩候选时，什么仍应写入运行记录？',
  subtitle: '分别核对已发生的模型用量与被替换历史的工作区来源',
  domain: '成本与预算',
  mechanisms: ['用量统计', '预算分配', '摘要压缩'],
  scenarios: ['控制调用成本', '上下文超长'],
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '一次自动压缩先收到坏摘要，再由后一个处理器成功。最后历史只显示成功摘要，运行记录仍得讲清前一次模型调用的消耗。',
  keyFindings: [
    '被拒的 fallback 响应有用量时归入这次运行，和发出的框架请求次数分开计。',
    '未被采用的摘要没有 CompactionResult 携带成本，该分支仍要把响应记入结果和运行 span。',
    '另一个固定版本处理成功替换历史的来源，摘要载体在缺引用时继承原历史的工作区。',
  ],
  sourceFiles: [
    {
      id: 'selection',
      path: 'src/pydantic_ai_harness/pydantic_ai_harness/compaction/_in_context_compaction.py',
      symbol: '_count_unused',
      lines: [290, 322],
      role: '自动压缩输出不可用或不够小时，记录未采用的响应，再移交后续策略。',
    },
    {
      id: 'attempts',
      path: 'src/pydantic_ai_harness/pydantic_ai_harness/compaction/_in_context_compaction.py',
      symbol: '_count_attempts',
      lines: [397, 434],
      role: '释放请求预留，计入失败尝试，并处理摘要响应状态。',
    },
    {
      id: 'charge',
      path: 'src/pydantic_ai_harness/pydantic_ai_harness/compaction/_in_context_compaction.py',
      symbol: 'def _count_unused',
      lines: [471, 500],
      role: '归入失败及未使用候选报告的 token 和可得成本，检查本次运行上限。',
    },
    {
      id: 'attribution',
      path: 'pydantic_ai_slim/pydantic_ai/_usage_attribution.py',
      symbol: 'def record_usage',
      lines: [69, 77],
      role: '同步更新传入计数和当前归属的运行计数。',
    },
    {
      id: 'span-test',
      path: 'tests/harness/compaction/test_in_context_compaction.py',
      symbol: 'test_rejected_record_attempts_are_on_the_run_span',
      lines: [698, 739],
      role: '比较有拒绝 fallback 以及未使用记录时 span 和 result 值。',
    },
    {
      id: 'workspace-commit',
      commitSha: '56cf3e81c8e0e9b37edaa43547492c9cde8c7a43',
      path: 'pydantic_ai_slim/pydantic_ai/_agent_graph.py',
      symbol: '_keep_workspace_ref(holder',
      lines: [6643, 6668],
      role: '结果通过检查后，找到压缩 part 的实际载体并保留工作区来源。',
    },
    {
      id: 'workspace',
      commitSha: '56cf3e81c8e0e9b37edaa43547492c9cde8c7a43',
      path: 'pydantic_ai_slim/pydantic_ai/_agent_graph.py',
      symbol: 'def _keep_workspace_ref',
      lines: [7379, 7384],
      role: '缺失引用的响应取原历史最近 ModelResponse 的工作区字段。',
    },
    {
      id: 'workspace-test',
      commitSha: '56cf3e81c8e0e9b37edaa43547492c9cde8c7a43',
      path: 'tests/test_compact_history.py',
      symbol: 'test_a_compaction_keeps_the_workspace_of_the_history_it_replaces',
      lines: [326, 373],
      role: '压缩主体只含摘要，对照同一工作区与显式切换工作区。',
    },
  ],
  sections: [
    {
      heading: '候选筛选发生在调用之后',
      body: [
        '第一个处理器向模型索要结构化压缩记录。返回中没有合格 summary，或自动压缩出来的历史没变小，就把机会留给下一处理器。这次响应已经取得，必须把用量以及可估成本记进去。成功采用时，CompactionResult 携带这部分用量；没采用时，代码走 _count_unused，更新本次运行及当前归属的运行计数并触发额度检查。',
        '若模型本身由 fallback 封装，先被拒的响应也可能带 token。代码逐项把其中有用量的尝试归账，即使最终整个 fallback 失败也检查异常中的尝试。它们的 token 会进账，但单个候选响应不会额外占一次这个层面的框架请求次数。',
        '使用 Logfire 的参数化测试分别拒绝第一份摘要响应与拒绝全部摘要响应，再用另一条测试直接返回 no record。前两项运行 span 的聚合输入与输出均为 (1901, 121)，第三项为 (1001, 61)。三个样本同时核对 span 与 result.usage，数值来自假响应，验证了用量沿运行归属传递。',
      ],
      evidence: [
        'selection',
        'attempts',
        'charge',
        'attribution',
        'span-test',
      ],
    },
    {
      heading: '真正替换成功时，还要保留被替换历史的来源',
      body: [
        '在另一个固定版本，用工作区 A 运行原对话，随后临时指定 B 来执行原生压缩。压缩结果只含 CompactionPart，原响应可能被替换掉。若把执行压缩的 B 当成原对话的工作区，历史归属就变了。实现找到放置压缩片段的消息，如果它是 ModelResponse 且工作区字段为空，就取旧历史中最近一条 ModelResponse 的工作区字段，已有值则保留。',
        '两个回归分别用同工作区以及 A 历史、B 压缩，后一条仍检查结果指向 A。该字段是引用，代码未在这里复制目录。用量记录回答谁消耗了模型资源，摘要引用回答被保留的历史从哪来，两份状态需要分别跟踪。',
      ],
      evidence: [
        'workspace-commit',
        'workspace',
        'workspace-test',
      ],
    },
  ],
  verification: {
    input: '假模型的阈值压缩包含 rejected fallback 与 no record；原生压缩另取 A 历史并切换到 B。',
    assertion: '前者分别得到 (1901, 121) 和 (1001, 61)，span 与 result.usage 一致；后者摘要输出继续引用 A。',
    result: '仅静态核对两个固定版本的压缩流程和测试，未本地执行。',
    limit: '没有调用供应商，也没有对账真实账单、验证遥测导出服务或读取工作区文件。',
  },
  invariants: [
    '是否采用候选摘要与是否记录已返回的模型用量是独立状态。',
    '原生摘要载体保留已有 workspace_ref，缺值时才读原历史。',
  ],
  engineeringChecklist: [
    '用不合法与不够小的摘要触发丢弃后，比较运行 span、result.usage 和实际采用的 handler。',
    '切换到不同工作区执行压缩，检查产物的消息类型、工作区引用和该 run 的配置是否各自正确。',
  ],
};

export default teardown;
