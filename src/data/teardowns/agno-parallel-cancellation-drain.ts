import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agno-parallel-cancellation-drain',
  repo: 'agno-agi/agno',
  repoUrl: 'https://github.com/agno-agi/agno',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '2da8bc5d861ed297dc218139cded9fdb2b2b707e',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'Agno 取消并行步骤后，为什么还会发出完成事件？',
  subtitle: '流消费层要收到明确中止消息并等待所有活跃任务退场',
  domain: '任务调度',
  mechanisms: ['并行派发', '取消传播', '资源回收'],
  scenarios: ['用户中途打断', '判断任务是否完成'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '一条取消请求之后，消费者依次收到 `WorkflowCancelledEvent` 和 `WorkflowCompletedEvent`。只取最后一条，会漏掉取消。还要检查另一个正在等待的步骤有没有真正退出。',
  keyFindings: [
    '普通执行用 gather 收集结果，但会重新抛出要求停止工作流的错误。',
    '流式执行中控制错误走单独的 abort 队列消息，避免消费者继续等缺席的 complete。',
    '消费者自身被取消或生成器关闭也进入清理分支。',
  ],
  sourceFiles: [
    {
      id: 'normal',
      path: 'libs/agno/agno/workflow/parallel.py',
      symbol: 'RunCancelledException',
      lines: [776, 814],
      role: '普通执行保留取消语义',
    },
    {
      id: 'stream',
      path: 'libs/agno/agno/workflow/parallel.py',
      symbol: 'execute_step_stream_async_with_index',
      lines: [898, 1005],
      role: '生产者报告 abort，消费者统一清理',
    },
    {
      id: 'plain-test',
      path: 'libs/agno/tests/unit/workflow/test_parallel_cancellation.py',
      symbol: 'test_parallel_cancellation_stops_non_streaming_workflow',
      lines: [16, 42],
      role: '取消不进入后续步骤',
    },
    {
      id: 'stream-test',
      path: 'libs/agno/tests/unit/workflow/test_parallel_cancellation.py',
      symbol: 'test_cancel_parallel_stream_stops_sibling_before_terminal_events',
      lines: [45, 107],
      role: '取消请求与消费任务取消两种入口',
    },
  ],
  sections: [
    {
      heading: '取消不是一条失败输出',
      body: [
        '工作流有并行组 `Finish`、`Cancel`，后面还有 `Next`。普通执行的 `gather` 会把异常收成返回值，再区分控制错误和普通步骤异常。`RunCancelledException` 与不可解析 callable 的错误继续抛给工作流，后面的 `Next` 不执行。这里会先等待 gather 汇总。',
      ],
      evidence: ['normal', 'plain-test'],
    },
    {
      heading: '工作流在所有同批步骤收尾之后发布终态',
      body: [
        '流式工作者按队列上报事件与完成消息。遇到取消时会入队 `abort`，消费者收到后抛出对应异常，取消所有子任务并等 `gather` 返回，再让异常向上走。这样一个正在等待的慢步骤有机会通过 `finally` 完成清理。若消费者任务本身被取消，或迭代生成器收到退出信号，同一清理分支依然适用。',
        '流式回归把 `Slow` 挂在一个不会主动唤醒的事件上。另一个步骤报出 `Started`，消费者随即请求取消，再放开这个步骤。回归断言收到的终态事件依次是 `WorkflowCancelledEvent`、`WorkflowCompletedEvent`，并且两次读取时 `sibling_stopped` 都已置位。把清理延后到终态之后，哪怕最终也退出了，这个断言仍会失败。',
      ],
      evidence: ['stream', 'stream-test'],
    },
  ],
  verification: {
    input: '普通组一条抛取消，流式组一条发进度另一条阻塞，以及外部取消消费者任务。',
    assertion: '普通运行结果为 cancelled 且 `Next` 未运行。流式先发取消再发完成，两个事件到达之前慢步骤都已设置退出标记。',
    result: '已读三组上游测试及分支实现。流式夹具也断言先发取消再发完成事件。',
    limit: '未运行测试，未验证忽略取消的自定义步骤、外部副作用或同步执行。',
  },
  invariants: [
    '能终止流程的取消信号应有消费者可识别的消息。',
    '流式消费者要等待同批任务退出。测试中，工作流先后发出 WorkflowCancelledEvent 和 WorkflowCompletedEvent 时，慢步骤的清理已经完成。',
  ],
  engineeringChecklist: [
    '让终态测试断言慢步骤的 finally 已执行。',
    '独立取消消费者，验证子任务完成清理。',
  ],
};

export default teardown;
