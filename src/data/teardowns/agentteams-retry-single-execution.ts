import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentteams-retry-single-execution',
  repo: 'agentscope-ai/AgentTeams',
  repoUrl: 'https://github.com/agentscope-ai/AgentTeams',
  language: 'Go / Python',
  subsystem: 'subagent',
  commitSha: '144174ad647cac19510eff8744789bc3ffe382b7',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'AgentTeams 怎样只换掉一个卡住的执行节点？',
  subtitle: '替换计划节点以后，旧 Worker 的提交和回调还会回来。',
  domain: '任务调度',
  mechanisms: ['版本校验', '并发控制', '幂等与去重'],
  scenarios: ['并发写入冲突', '子任务协作异常'],
  difficulty: '专家',
  readMinutes: 4,
  oneLiner: '开发和测试设计已经批准，测试节点卡住，复审还依赖它。重试测试应该使用同样的要求和负责人，让复审等替代节点的新结果。同时，旧 Worker 发来的提交必须失效。',
  keyFindings: [
    '重试批准绑定旧节点、当前代次和精确记录版本。',
    '同一请求可读回同一个替代节点，下游依赖改接它的提交。',
    '同进程也可能接到新代次，迟到回调不能只比进程 ID。',
  ],
  sourceFiles: [
    {
      id: 'retry',
      path: 'agentteams-controller/internal/server/task_retry_execution.go',
      symbol: 'applyTaskReplacement',
      lines: [96, 181],
      role: '检查归属、代次、待对账副作用，并按 ETag 写旧节点的 revision。',
    },
    {
      id: 'topology',
      path: 'agentteams-controller/internal/server/task_retry_execution_test.go',
      symbol: 'TestRetryExecutionTopology',
      lines: [68, 148],
      role: '保留已批准节点、只替换测试、接续复审并拒收旧提交。',
    },
    {
      id: 'retry-race',
      path: 'agentteams-controller/internal/server/task_retry_execution_test.go',
      symbol: 'TestRetryExecutionCompetingWrite',
      lines: [282, 328],
      role: '分别让 Worker 提交、取消或另一笔替换先写入，核对旧快照失效。',
    },
    {
      id: 'amend',
      path: 'agentteams-controller/internal/server/task_main_amend.go',
      commitSha: 'cedaa1ef1a6168456ec3ec6adf91cb865d583a29',
      symbol: 'conflictingCorrectionStep',
      lines: [173, 192],
      role: '按活跃步骤 ID 检测纠订中的重复派发。',
    },
    {
      id: 'amend-test',
      path: 'agentteams-controller/internal/server/task_main_amend_test.go',
      commitSha: 'cedaa1ef1a6168456ec3ec6adf91cb865d583a29',
      symbol: 'TestMainCorrectionCannotRedispatchActiveSteps',
      lines: [188, 210],
      role: '对照重用活跃 ID、同一扩充请求重放和不同请求冲突。',
    },
    {
      id: 'callback',
      path: 'shared/lib/task_recovery.py',
      commitSha: 'df7770d63680aa40a5da30dc82eb222671477454',
      symbol: 'prepare_reply',
      lines: [318, 393],
      role: 'final 和交付写入依赖运行身份与 checkpoint 快照。',
    },
    {
      id: 'late-test',
      path: 'tests/test_task_recovery.py',
      commitSha: 'df7770d63680aa40a5da30dc82eb222671477454',
      symbol: 'test_reclaim_during_reply_upload_prevents_checkpoint_write',
      lines: [473, 522],
      role: '旧回调只走 GET；上传中换代后禁止写检查点。',
    },
  ],
  sections: [
    {
      heading: '先让计划承认原执行已经退役',
      body: [
        '固定版本的重试 API 检查该执行确实属于指定团队和主任务、仍在运行且代次匹配；如果检查点有尚未对账的工具动作或已保存待投递的结果，就拒绝替换。它用原始记录的 ETag 抢占写，把旧执行记为 revision。若 Worker 抢先更新，管理者必须重新读状态再决定。',
        '完全相同的重试请求提交两次，只产生同一个替代 ID。旧执行晚到的 SUCCESS 被拒绝，原先三个已接受节点的 submission ID 完整保留，复审的新输入来自替代节点的提交。如果另一笔重试、Worker 提交或取消在写入关键段抢先，输掉的旧请求收到 409，获胜记录仍在。',
      ],
      evidence: ['retry', 'topology', 'retry-race'],
    },
    {
      heading: '维护计划和重写工作记录是两条路径',
      body: [
        '另一个版本里，amend 可以给运行中的任务增加新步骤，但重用活跃 ID 会报冲突。上游先尝试加入原步骤，然后换成新 extra，最后更改理由但沿用同一个活跃 extra，得到拒绝。',
        'Worker 的恢复客户端还会在 final 和 delivered 路径核对执行身份。即使同一个进程，也可能已领到下一代。上传最终文本时若所有权变更，夹具允许已发生一次文件上传，同时要求之后的请求全是 GET，不能更新替代节点的检查点。',
      ],
      evidence: ['amend', 'amend-test', 'callback', 'late-test'],
    },
  ],
  verification: {
    input: '构造带已接受前置依赖和一个复审节点的计划，给正在运行的测试步骤重试两次；另对活跃计划 amend，并在已上传回复时切换 generation。',
    assertion: '保留已验收节点，复审只接替代节点；拒收旧提交、冲突 amendment 和旧代次检查点回写。',
    result: '三个固定版本的实现与回归仅做静态核对，未运行上游测试。',
    limit: '没有真实对象存储、多 Worker 集群或停止旧进程的同步保证。已上传对象的后续回收不在引用测试范围。',
  },
  invariants: [
    '重试必须基于当前运行代次及记录版本。',
    '旧代次的回调需要在改写检查点之前重新校验。',
  ],
  engineeringChecklist: [
    '安排一次 Worker 提交与重试同时写旧节点，记录 ETag 冲突时谁成功。',
    '让同一进程领到下一代再送旧 final，分别核对象上传和任务元数据写入。',
  ],
};

export default teardown;
