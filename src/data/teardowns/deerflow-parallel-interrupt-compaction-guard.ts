import type { SourceTeardown } from '../../types';

export default {
  id: 'deerflow-parallel-interrupt-compaction-guard',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'compaction',
  commitSha: '260786be602b8f7d18c5d65103ef6109feb74391',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '两个并行中断只恢复了一个，显式压缩该看哪份状态？',
  subtitle: '用任务级 pending writes 判断检查点里还有没有可恢复工作',
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '检查点', '结果校验'],
  scenarios: ['运行中断后继续', '历史重复或丢失'],
  difficulty: '专家',
  readMinutes: 4,
  oneLiner: '一轮并行调用分别暂停等待 A、B 输入。用户只回复 A，这时线程已经出现过 resume。若压缩凭这一个标志放行，B 的未完成任务可能随历史一起消失。DeerFlow 按任务检查可恢复状态，完整恢复前拒绝显式压缩。',
  keyFindings: [
    "同一检查点上的 resume 控制写入不能清掉同一任务后续出现的 pause。",
    "压缩同时读取快照、pending writes 与父链，识别仍未完成的中断、待发送节点或未处理触发。",
    "并行模式中一个任务的正常输出不能替兄弟任务完成结算。"
  ],
  sourceFiles: [
    {
      id: 'interpret',
      path: 'backend/packages/harness/deerflow/runtime/context_compaction.py',
      symbol: '_analyze_checkpoint_interrupt_writes',
      lines: [
        30,
        81
      ],
      role: '按任务区分中断、控制写入和有效结果'
    },
    {
      id: 'two-prompts',
      path: 'backend/tests/test_compact_interrupted_thread.py',
      symbol: 'test_compact_rejects_second_sequential_interrupt_in_same_task',
      lines: [
        413,
        450
      ],
      role: '顺序两次中断时旧答复不够放行'
    },
    {
      id: 'guard',
      path: 'backend/packages/harness/deerflow/runtime/context_compaction.py',
      symbol: '_inspect_tuple',
      lines: [
        430,
        498
      ],
      role: '沿当前父链分析，发现可恢复工作即拒绝'
    },
    {
      id: 'parallel',
      path: 'backend/tests/test_compact_interrupted_thread.py',
      symbol: 'test_compact_rejects_partially_resumed_parallel_interrupts',
      lines: [
        358,
        409
      ],
      role: '检验部分恢复与完整恢复的 HTTP 和状态差异'
    }
  ],
  sections: [
    {
      heading: '收到 resume 与任务产出是两条记录',
      body: [
        "运行图并行启动 A、B，两条分支都调用 interrupt。用户通过 A 的 interrupt ID 提交答复后，A 产出消息，B 还留在 pending writes。压缩实现按 `task_id` 收集中断与实际输出，使用非控制频道输出或较新检查点中匹配的任务级 resume 来消除旧的中断。全局 resume 只参与确定历史边界。",
        "同一个任务还可能连问两次。它处理第一次答复后立刻第二次 interrupt，同一检查点会见到旧 resume。代码仍保留该任务的最新暂停，因为同一检查点上的控制写入不能作为完成证明。"
      ],
      evidence: [
        "interpret",
        "two-prompts"
      ]
    },
    {
      heading: '在改写检查点之前退回 HTTP 409',
      body: [
        "主函数沿检查点父链查找历史暂停，引用中的 `expected_checkpoint_id` 防止把其他历史分支当作当前链。出现未结算中断、快照仍声明中断、待发送消息或特定待处理触发时，在创建压缩中间件之前抛错。",
        "回归检查 full 与 delta 两种状态后端夹具，只恢复 A 后调用 `force=true` 仍是 409，checkpoint ID 完全相同。再恢复 B 后，返回数据里能看到 A、B 两条回复，下一次压缩返回 `compacted=true`。"
      ],
      evidence: [
        "guard",
        "parallel"
      ]
    }
  ],
  verification: {
    input: '两条并行任务各触发 interrupt，按 A、B 的 ID 依次恢复，并在两次恢复之间各调用一次显式压缩。',
    assertion: '只恢复 A 时 409 且 checkpoint 不变。恢复 B 后两条工具分支结果均可见，压缩返回成功。',
    result: '静态核对固定提交的实现与测试断言，未运行上游测试。',
    limit: '上游测试使用内存 checkpointer 和假摘要，未验证远程状态存储并发与生产模型输出。',
    command: 'uv run pytest tests/test_compact_interrupted_thread.py -k \'partially_resumed_parallel or second_sequential_interrupt\''
  },
  invariants: [
    "待恢复工作仍存在时 force 不绕过守卫。",
    "合法完成证据按任务归属，不能从全局 resume 推导所有分支已结束。"
  ],
  engineeringChecklist: [
    "在只恢复一个并行中断后同时查 HTTP 状态及 checkpoint ID。",
    "在同一任务中嵌两个连续暂停，验证第一次 resume 不会放行第二次。"
  ]
} satisfies SourceTeardown;
