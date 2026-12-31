import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jiuwen-interrupt-resume-evolution-gate',
  repo: 'openJiuwen-ai/agent-core',
  repoUrl: 'https://github.com/openJiuwen-ai/agent-core',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'ad1c9e006dae8f110560a40085d0779376e9bd85',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '人工确认后任务已经做完，openJiuwen 从哪里补上自检？',
  subtitle: '人工中断与续跑走不同的循环出口，但共享同一轮的轨迹和触发门。',
  domain: '执行循环',
  mechanisms: ['断点恢复', '幂等与去重', '队列调度'],
  scenarios: ['审批后继续执行', '判断任务是否完成'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: 'Agent 处理六个文件时暂停询问用户。用户确认继续后，恢复路径给出最终答复，但这次没有走普通任务迭代的收尾回调。如果自检只挂在那个回调上，恢复后就少一次该有的检查。',
  keyFindings: [
    '中断半轮没有计为完成轮次，自检队列也保持空。',
    '恢复调用保留原任务轨迹窗口，通过 `after_invoke` 补做公共的轮次收尾。',
    '补入自检提示后，恢复路径按原请求身份与剩余循环预算构造下一工作项。',
  ],
  sourceFiles: [
    {
      id: 'resume-context',
      path: 'openjiuwen/harness/rails/evolution/manager/unified_rail.py',
      symbol: '_on_before_invoke',
      lines: [385, 404],
      role: '重置本次调用的处理标志，并为恢复保留 INVOKE_LOCAL 轨迹。',
    },
    {
      id: 'gate',
      path: 'openjiuwen/harness/rails/evolution/manager/unified_rail.py',
      symbol: '_finalize_turn_and_gate',
      lines: [471, 575],
      role: '正常迭代和恢复出口调用同一个收尾函数，统一判断是否触发。',
    },
    {
      id: 'enqueue',
      path: 'openjiuwen/harness/rails/evolution/manager/unified_rail.py',
      symbol: '_enqueue_unified_fallback_follow_up',
      lines: [669, 708],
      role: '有控制器和路由配置时，带自检 source 把提示放入后续队列。',
    },
    {
      id: 'next-work',
      path: 'openjiuwen/harness/deep_agent.py',
      symbol: '_build_resume_follow_up_work',
      lines: [5175, 5215],
      role: '提取队列，根据中断与循环条件构造原请求下的工作项。',
    },
    {
      id: 'tests',
      path: 'tests/unit_tests/harness/rails/evolution/test_evolution_manager.py',
      symbol: 'test_unified_rail_interrupt_resume_runs_trigger_gate_and_enqueues_fallback',
      lines: [1475, 1600],
      role: '先中断半轮再恢复，并单测队列从空到可消费的自检工作。',
    },
  ],
  sections: [
    {
      heading: '什么时候才算一轮完成？',
      body: [
        '用户要求处理六个文件，Agent 因人工确认暂停。第一次迭代和调用都收到中断结果，轨迹模块不把当前工作算作完成。假控制器看到轮次计数为零，待执行自检队列为空。',
        '用户传入 `InteractiveInput` 时，调用开头重置本次是否已由迭代收尾的标志，保留原任务的本地轨迹窗口。恢复绕过常规迭代收尾，因此调用结束后进入补偿分支。它与正常出口使用同一个轮次汇总与触发门。若本次已走过迭代收尾，调用结束分支跳过。',
      ],
      evidence: ['resume-context', 'gate', 'tests'],
    },
    {
      heading: '决定入队之后，还要能接着取出来',
      body: [
        '用户确认继续后，完成轮次汇总先通知已启用的演进模块，再看触发门是否发现需要复查的信号。模块已经派出的静默工作会先投影到汇总，减少同一轮重复安排。需要额外自检且本次尚未排队时，使用注册模块的配置生成提示，队列保存自检来源。没有循环控制器或没有可用模块配置时，不会产生这项工作。',
        '一个夹具预设模块报告信号，确认续跑说六个文件已处理时，完成轮数从零变一，控制器收到一条自检。另一个夹具预先排入自检提示，恢复消费逻辑生成与原 `request_id` 关联的后续工作。循环中止、请求仍是中断或队列已空时，不会再生成后续工作。这两组分别观察入队和领取，不将脚本结果写成真实自检已经执行。',
      ],
      evidence: ['gate', 'enqueue', 'next-work', 'tests'],
    },
  ],
  verification: {
    input: '用问答中断切成两个调用。第一段结果是 `interrupt`，第二段用户确认后给出 `answer`。另对中断的原请求直接注入一条自检 follow-up。',
    assertion: '第一次完成计数零且队列空，恢复后完成计数一且有一条带自检来源的工作，消费后队列为空。',
    result: '仅静态核对固定版本源码和两个回归夹具，未运行测试。',
    limit: '测试用预设信号和假控制器，验证时序与排队，未覆盖真实模型是否改善结果，也未将两段夹具当作端到端的任务执行。',
    command: '在对应 agent-core 版本执行 `pytest -q tests/unit_tests/harness/rails/evolution/test_evolution_manager.py -k \'interrupt_resume or resume_follow_up\'`。',
  },
  invariants: [
    '同一次调用已经由迭代分支完成处理时，调用结束的回退分支不重复结算。',
    '中断未解除时不触发轮次结束自检，允许继续的恢复工作仍沿用原请求 ID。',
  ],
  engineeringChecklist: [
    '给轨迹轮次增加计数夹具，将正常完成、中断和人工恢复三个路径放在同一会话对照。',
    '在触发门通过的情况下把循环预算耗尽，单独核对已入队和已排入下一轮的差异。',
  ],
};

export default teardown;
