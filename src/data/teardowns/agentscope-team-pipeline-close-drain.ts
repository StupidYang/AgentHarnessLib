import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentscope-team-pipeline-close-drain',
  repo: 'agentscope-ai/agentscope',
  repoUrl: 'https://github.com/agentscope-ai/agentscope',
  language: 'Python',
  subsystem: 'subagent',
  commitSha: 'caceab8f5e9e2d4c93ca998dcddba80a87942760',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'AgentScope 关闭团队回复时，为什么要等已经启动的成员清理完？',
  subtitle: '关闭输出，也要结算正在跑的委派和还没出队的任务。',
  domain: '多智能体协作',
  mechanisms: ['取消传播', '资源回收', '队列调度'],
  scenarios: ['用户中途打断', '子任务协作异常'],
  difficulty: '专家',
  readMinutes: 4,
  oneLiner: '组长连续分派两件工作给同一成员。第一件刚进入工具，客户端关闭团队输出。团队需要清理第一件，同时不能把排在后面的第二件也启动。',
  keyFindings: [
    '同一个成员的工作串行，同轮不同成员可并行。',
    '结束外层流会取消该轮并等待成员任务退出。',
    '第二次取消也不能绕过清理屏障。',
  ],
  sourceFiles: [
    {
      id: 'runner',
      path: 'src/agentscope/pipeline/_team_pipeline.py',
      symbol: 'stop_assignments',
      lines: [443, 475],
      role: '失败或关流取消兄弟任务，并屏蔽重复取消直到全部退出。',
    },
    {
      id: 'close',
      path: 'src/agentscope/pipeline/_team_pipeline.py',
      symbol: 'gather_task',
      lines: [477, 516],
      role: '按取消、成员异常和退出统一回收运行。',
    },
    {
      id: 'queued',
      path: 'tests/pipeline_team_cleanup_test.py',
      symbol: 'test_close_skips_queued_assignments',
      lines: [78, 113],
      role: '第一份已启动，关流后第二份未出队。',
    },
    {
      id: 'repeat',
      path: 'tests/pipeline_team_cleanup_test.py',
      symbol: 'test_repeated_cancellation_joins_member_cleanup',
      lines: [162, 192],
      role: '清理期间第二次取消由屏障防护。',
    },
    {
      id: 'inner',
      path: 'tests/pipeline_team_cleanup_test.py',
      symbol: 'test_close_awaits_active_participant_cleanup',
      lines: [268, 313],
      role: '显式关闭时真实等待被代理参与者的清理。',
    },
  ],
  sections: [
    {
      heading: '第一项还在清理，第二项还没有启动',
      body: [
        '测试用同一成员处理 first、second，第一项刚启动工具就关闭生成器。夹具核工具清理完成且成员模型只调用一次。若只是停止往外 yield，后台已经持有的工作仍有机会继续消耗工具。',
        '实现把一轮的任务收在同一个协调器里。取消或异常时，先取消所有仍在执行的成员工作，然后 gather 等待清理，队列最后才收束。',
      ],
      evidence: ['runner', 'close', 'queued'],
    },
    {
      heading: '第二次取消发生在清理里面',
      body: [
        '测试将成员的清理锁住，发一次取消，等到清理开始再发第二次。屏障捕获第二次取消，仍等待已经触发的退出。清理释放后，成员的清理标识成立，组长已没有等待结果的工具调用。',
        '另一夹具直接关闭外层流，用参与者自己的 finally 标识检查外层 aclose 返回时确实已经清理。这样还能避免把一条消息的结束误认为底层流生命周期的结束。',
      ],
      evidence: ['runner', 'repeat', 'inner'],
    },
  ],
  verification: {
    input: '两条发给同一成员的委派，第一条工具进入后主动关流。另在清理栅栏暂停后发第二次 cancel。',
    assertion: '只发生一次成员模型请求，工具清理完成，组长无悬挂工具；显式关闭等待内层清理。',
    result: '仅静态核对实现及回归断言，未运行上游测试。',
    limit: '假工具没有不可取消的外部副作用，未测试远端回滚和生产网络。',
  },
  invariants: [
    '一轮退出前等待本轮已启动成员的清理。',
    '同一成员的后续排队工作不应因关闭而新启动。',
  ],
  engineeringChecklist: [
    '把第一次取消放在工具内部、第二次放在 finally，确认上层只有在清理后才结束。',
    '同时记录第二项的模型调用数与组长等待工具的数量。',
  ],
};

export default teardown;
