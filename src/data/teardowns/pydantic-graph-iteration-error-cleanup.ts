import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'pydantic-graph-iteration-error-cleanup',
  repo: 'pydantic/pydantic-ai',
  repoUrl: 'https://github.com/pydantic/pydantic-ai',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'f0d07d47c119248ed4e600fa28c298536294f2f0',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'Pydantic Graph 报错后，为什么有时等重试，有时等退出才取消？',
  subtitle: '区分未决重投、不可恢复错误与兄弟任务退出',
  domain: '执行循环',
  mechanisms: ['取消传播', '并发控制', '队列调度'],
  scenarios: ['判断任务是否完成', '子任务协作异常'],
  difficulty: '专家',
  readMinutes: 3,
  oneLiner: '并行输入 [0,1]。0 等在一个永远不会来的信号上，1 报错。该先让调用者选择重试，再取消 0，还是立刻让任务组收尾？',
  keyFindings: [
    '调用者可在迭代器内覆写失败后的任务批次，参与恢复。',
    '终止错误已抛出时，退出上下文有显式的兄弟任务收尾路径。',
    '相同 task ID 重投时先结束旧登记再注册新的尝试，join 才会看见在途工作。',
  ],
  sourceFiles: [
    {
      id: 'exit',
      path: 'pydantic_graph/pydantic_graph/graph_builder.py',
      symbol: '_iterator_context',
      lines: [540, 554],
      role: '退出时显式关闭流，在生成器已经失败时取消剩余任务。',
    },
    {
      id: 'failed',
      path: 'pydantic_graph/pydantic_graph/graph_builder.py',
      symbol: 'self.failed',
      lines: [730, 774],
      role: '区别调用者重投入口、正常结果、提前关闭与真正抛出的错误。',
    },
    {
      id: 'terminal-test',
      path: 'tests/graph/builder/test_graph_iteration.py',
      symbol: 'test_iter_exit_cancels_waiting_task_after_run_ending_error',
      lines: [653, 712],
      role: '步或 reducer 报错，断言退出前后兄弟任务的取消状态。',
    },
    {
      id: 'retry',
      commitSha: '1262550e896032bc57594897a1b5137b66dcc5f6',
      path: 'pydantic_graph/pydantic_graph/graph_builder.py',
      symbol: '_apply_task_result',
      lines: [783, 812],
      role: '先撤销旧任务登记，随后把可能同 ID 的替代任务交给调度。',
    },
    {
      id: 'join',
      commitSha: '1262550e896032bc57594897a1b5137b66dcc5f6',
      path: 'pydantic_graph/pydantic_graph/graph_builder.py',
      symbol: '_ready_reducers',
      lines: [849, 878],
      role: 'join 收尾取决于活跃任务及上游 fork 时机。',
    },
    {
      id: 'retry-test',
      commitSha: '1262550e896032bc57594897a1b5137b66dcc5f6',
      path: 'tests/graph/builder/test_graph_iteration.py',
      symbol: 'test_join_waits_for_resubmitted_task',
      lines: [724, 758],
      role: '步骤首错重试，验证两种 API 均得到 [1] 与两次尝试。',
    },
    {
      id: 'map-test',
      commitSha: '1262550e896032bc57594897a1b5137b66dcc5f6',
      path: 'tests/graph/builder/test_graph_iteration.py',
      symbol: 'test_join_waits_for_every_item_of_a_resubmitted_map',
      lines: [761, 809],
      role: 'map 首错重投后等第一个元素被 reduce 再产第二个。',
    },
  ],
  sections: [
    {
      heading: '错误被处理之后，谁负责关掉还在等的分支',
      body: [
        '第一组测试输入 0 后使该任务 sleep_forever。输入 1 在 step 或 reducer 里报错。错误传播时调用者可能还在 graph.iter() 块内，并需要记录错误或查看状态。运行器记下生成器已进入失败路径，块内仍允许调用代码运行。若 caller 接到 step 错误后不选择 override 而继续推进，错误重新抛出。',
        '退出块时即使调用 aclose，已经抛错的生成器也不会重跑清理，因此外层根据失败状态逐任务取消。上游用兄弟分支 finally 设置事件，证明在块内接住错误时仍未取消，离开上下文后已经取消。把 catch 移到块外也不会卡死。',
      ],
      evidence: [
        'failed',
        'exit',
        'terminal-test',
      ],
    },
    {
      heading: '重投沿用任务 ID，这时 join 该看见哪一份',
      body: [
        '另一个固定版让 [1] 的步骤第一次抛 TimeoutError，调用者保留初始 batch，在 next(batch) 或 override_next(batch) 交回同一个任务。这样 task ID 复用。如果新任务先登记、旧任务随后删除同一 ID，join 会把队列看成已经空了。实现先结束来源任务登记，再提交替代任务，待 join 查询 active_tasks 时，新的尝试可见。',
        'map 测试把问题放大。第一个值 1 被 reduce 后才允许上游产出 2，运行器要在两者之间一直知道 map 还活着。回归同时要求输出 [1,2] 和源迭代器只尝试两次。仅断言最终没抛错会漏掉过早结束的空或不完整集合。',
      ],
      evidence: [
        'retry',
        'join',
        'retry-test',
        'map-test',
      ],
    },
  ],
  verification: {
    input: '失败 step/reducer 和永久等待兄弟分支；另用同 ID 任务 TimeoutError 重投，暂停 map 直到首项 reduce。',
    assertion: '失败上下文离开后兄弟分支 finally 触发，重投 join 结果为 [1] 或 [1,2]，尝试次数为二。',
    result: '仅静态核对两个固定版本的实现和参数化用例，未本地执行。',
    limit: '未覆盖离开 Python task group 后的子进程处置、跨进程任务与外部写入幂等性。',
  },
  invariants: [
    '终止后的取消与可恢复步骤重投由不同状态触发。',
    '新尝试沿用 ID 时，旧任务完成登记先于新提交。',
  ],
  engineeringChecklist: [
    '在 async with 内捕获失败，给兄弟任务留一次调度机会，在块内外分别查取消信号。',
    '让重投 map 的第二项等待第一项 reduce 后才出现，断言 [1,2] 及尝试数。',
  ],
};

export default teardown;
