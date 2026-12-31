import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jiuwen-restart-last-completed-step',
  repo: 'openJiuwen-ai/agent-core',
  repoUrl: 'https://github.com/openJiuwen-ai/agent-core',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '95c422f47d7f42334933ec00f66d57792b095d97',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'openJiuwen 如何从最后一个完成的工具步骤恢复会话？',
  subtitle: '用独立检查点实例重新打开 SQLite，检验原问题和上次工具结果如何回到模型。',
  domain: '会话与持久化',
  mechanisms: ['检查点', '事件重放', '断点恢复'],
  scenarios: ['运行中断后继续'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '新会话让工具先算 1+2，再算 3+4。第二次工具分派进入包装器后，测试在调用工具函数前抛异常。接手 Agent 从同一个 SQLite 库恢复时，第一条工具结果已经在它的新模型输入里，第二条工具请求由新一轮模型返回。',
  keyFindings: [
    '步骤记录包含迭代号、原问题及上下文和状态增量。',
    '重建进程用相同 session ID 和 Agent ID 找到记录，最后一条 `step` 决定恢复标记。',
    '夹具验证第一次结果留在模型输入里，也验证最终会话提交后步骤记录被清掉。',
  ],
  sourceFiles: [
    {
      id: 'append',
      path: 'openjiuwen/core/session/checkpointer/step_storage.py',
      symbol: 'append',
      lines: [266, 290],
      role: '同一记录轨迹的写入受本地锁保护，state-only 刷新不推进已完成迭代。',
    },
    {
      id: 'snapshot',
      path: 'openjiuwen/core/session/checkpointer/step_storage.py',
      symbol: '_append_locked',
      lines: [292, 362],
      role: '写入记录后才更新基线、序号和最近迭代。',
    },
    {
      id: 'recover',
      path: 'openjiuwen/core/session/checkpointer/step_storage.py',
      symbol: 'recover',
      lines: [373, 456],
      role: '从当前会话及 Agent 的前缀读取、重放增量，用最后一种记录构造恢复标记。',
    },
    {
      id: 'e2e',
      path: 'tests/unit_tests/core/session/checkpointer/test_step_resume_e2e.py',
      symbol: 'test_killed_process_resumes_from_last_completed_step',
      lines: [50, 112],
      role: '在第二个工具函数启动前中断，重建会话并检查历史、最终响应及清除。',
    },
  ],
  sections: [
    {
      heading: '断点是一次完整的步骤写入',
      body: [
        '记录键包含会话、Agent 和记录序号。每次新增记录先比较当前状态和上一次成功基线，形成上下文与状态增量，并随迭代号和 query 持久化。等 KV 写入返回后才移动内存基线和下一个序号。若写失败，后一次追加仍然以原基线为起点。',
        '假模型先请求 add(1,2) 得到 3，再请求 add(3,4)。测试在第二次分派进入工具体之前抛出模拟退出的异常，并屏蔽通常会清理记录的结束回调。此时 SQLite 只留下第一步的记录，第二次工具调用这时还没有结果可写。',
      ],
      evidence: ['append', 'snapshot', 'e2e'],
    },
    {
      heading: '重新打开 SQLite 后，历史里已有第一步的结果',
      body: [
        '在同一测试进程新建检查点提供器，打开同一个 SQLite，按相同会话和 Agent ID 顺序折叠增量。最近记录是 `step` 时，恢复标记带回迭代号与原问题。夹具看到的是 `StepResume(iteration=0, query=QUERY)`，说明恢复界线位于第一步完成处。',
        '接手模型收到的第一批消息中，原问题只出现一次，而且工具消息带有 `3`。假模型随后按预置脚本请求 add(3,4)，返回回答时调用 `commit`，该步骤前缀下的 SQLite 记录被清理。恢复夹具只观察模型输入及数据库，没有在接手后统计 add(1,2) 的工具体调用次数。',
      ],
      evidence: ['recover', 'e2e'],
    },
  ],
  verification: {
    input: '同一 SQLite 文件、会话和 Agent ID，两个工具参数依次为 `(1,2)` 和 `(3,4)`，第二次工具体前模拟中断。',
    assertion: '持久层剩余一个步骤，恢复标记为迭代 0，接手模型上下文原问题只一份且包含结果 3，会话提交后相应步骤键清理。',
    result: '仅静态核对固定版本源码及 SQLite 回归测试，未本地执行。',
    limit: '夹具在同一测试进程通过 BaseException 模拟中断，第二个模型已有脚本。外部写成功后响应丢失、真实掉电以及跨进程并发写入均未覆盖。',
    command: '在该版本的 agent-core 仓库配置测试依赖后执行 `pytest -q tests/unit_tests/core/session/checkpointer/test_step_resume_e2e.py`。',
  },
  invariants: [
    '只有成功写入 KV 的记录才推进进程内基线和序号。',
    '从存储重建时，最后的 `step` 记录提供迭代和 query 供会话恢复。',
  ],
  engineeringChecklist: [
    '在工具函数上分别对两组参数累计调用次数，独立核对恢复前后的执行差额和模型输入。',
    '把中断移到外部副作用已经发生的位置，再用独立回执判定此前的副作用能否复用。',
  ],
};

export default teardown;
