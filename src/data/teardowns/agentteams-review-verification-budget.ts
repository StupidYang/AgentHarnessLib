import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentteams-review-verification-budget',
  repo: 'agentscope-ai/AgentTeams',
  repoUrl: 'https://github.com/agentscope-ai/AgentTeams',
  language: 'Go',
  subsystem: 'subagent',
  commitSha: '89d01b83df50fee09a8e9956ded2ef306e250458',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'AgentTeams 换了 Worker 进程，复核还有多少次机会？',
  subtitle: '不确定的外部操作需要原操作的预算，无法靠重启刷新次数。',
  domain: '多智能体协作',
  mechanisms: ['重试与退避', '版本校验', '预算分配'],
  scenarios: ['工具回执丢失', '子任务协作异常'],
  difficulty: '专家',
  readMinutes: 4,
  oneLiner: '工具动作可能已经发生，Worker 却没有留下一份足够确认的回执。团队试着对账三次，卡在第四次。换一个容器继续核验，也要接着原操作剩下的预算。',
  keyFindings: [
    '预算绑定操作 ID 与负责人，序列化在执行记录里。',
    '三次接纳与四分钟期限共同约束复核。',
    '到期后扫描仍要检查回执和当前任务身份，才能提交阻塞报告。',
  ],
  sourceFiles: [
    {
      id: 'admit',
      path: 'agentteams-controller/internal/server/task_verification.go',
      symbol: 'admitVerification',
      lines: [17, 45],
      role: '按操作 ID、负责人初始化预算，再检查退避、次数和 deadline。',
    },
    {
      id: 'reconcile',
      path: 'agentteams-controller/internal/server/task_verification.go',
      symbol: 'reconcileVerification',
      lines: [47, 125],
      role: '到期后核计划及原任务版本，再条件写 BLOCKED。',
    },
    {
      id: 'budget-test',
      path: 'agentteams-controller/internal/server/task_verification_test.go',
      symbol: 'TestVerificationBudgetSurvivesRestartAndFencesNewWork',
      lines: [9, 35],
      role: '每轮重建执行对象并推进代次，检查假时钟和新操作额度。',
    },
    {
      id: 'reconcile-test',
      path: 'agentteams-controller/internal/server/task_verification_test.go',
      symbol: 'TestVerificationReconciliation',
      lines: [37, 108],
      role: '比较 started、unknown、晚回执、重分派或取消状态下的提交。',
    },
  ],
  sections: [
    {
      heading: '同一个不确定动作的次数跟着记录走',
      body: [
        '在第 0、60、180 秒允许发起复核；第 5、120 秒尚在等待窗口。到第 240 秒，或已经接纳三次，继续请求会被拒绝。每次接纳后，下一次间隔以已使用次数为分钟数。',
        '测试每次把执行记录序列化并读回来，另外增加代次，三个可用机会仍只出现在原时刻。换成新 operation ID 才重新获得一次尝试；源码也将负责人变化作为新预算边界。',
      ],
      evidence: ['admit', 'budget-test'],
    },
    {
      heading: '超时报告仍须属于现在这件事',
      body: [
        '到期后，控制器只在任务仍进行、没有已有提交、保留需要复核的未确认操作时尝试提交 BLOCKED。它先从主任务核对计划成员，再基于相同记录版本作条件写。',
        '夹具让同一旧快照在有迟到回执、被分派给他人和已取消三种情况下继续被扫描。之前的不确定记录不能覆盖新的任务状态。真正停在 started/unknown 的任务则得到需要核对既有回执而非重复外部动作的报告。',
      ],
      evidence: ['reconcile', 'reconcile-test'],
    },
  ],
  verification: {
    input: '使用假时钟设置首次复核时刻，再逐次重建执行记录并变更代次；另让到期扫描读到未确认或已变化状态。',
    assertion: '核对三次接纳、四分钟截止、新操作获得新预算，以及过期旧扫描没有写入新执行。',
    result: '仅静态核对固定 Go 代码与回归断言，未执行上游测试。',
    limit: '未连接生产对象存储或真实模型，也未证明该期间外部动作是否已经发生。',
  },
  invariants: [
    '进程与容器代次不作为预算重置键。',
    '过期后的报告仍须通过当前任务及计划检查。',
  ],
  engineeringChecklist: [
    '连续序列化重启执行记录，核对允许时间与累计次数。',
    '在超时扫描与迟到回执间制造 ETag 冲突，确认报告没有覆盖后来的结算。',
  ],
};

export default teardown;
