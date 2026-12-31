import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'octop-native-checkpoint-retry',
  repo: 'TencentCloud/octop-harness',
  repoUrl: 'https://github.com/TencentCloud/octop-harness',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'a0150d3c244c249f2cb066e683ec80e2e2ce205f',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '工具已经写入，Octop 的模型重试能否只跑失败节点？',
  subtitle: '用最新检查点核对恢复位置，并扣除这一轮已经消耗的步骤',
  domain: '执行循环',
  mechanisms: ['检查点', '断点恢复', '版本校验'],
  scenarios: ['模型请求失败', '运行中断后继续'],
  difficulty: '专家',
  readMinutes: 7,
  oneLiner: '工作流先把数据写入，再去请求模型。模型超时后用原用户输入重跑可能再调用写工具。Octop 允许继续最新失败模型节点，但只有检查点仍确切指向本轮同一个待处理模型任务时才可用。',
  keyFindings: [
    '恢复只接受最新、同一回合且唯一的失败模型节点；旧检查点、工具任务或被中断任务不符合。',
    '提交 None 进入 LangGraph 最新状态，主动避免传历史 checkpoint_id。',
    '重试等待前后复查同一点，并扣除已有步骤花费。',
  ],
  sourceFiles: [
    {
      id: 'checkpoint-identity',
      path: 'src/octop_harness/protocols/langgraph.py',
      symbol: '_pending_model',
      lines: [208, 252],
      role: '决定何时可以复用最新 graph 状态',
    },
    {
      id: 'resume-loop',
      path: 'src/octop_harness/protocols/langgraph.py',
      symbol: 'resume_model_step',
      lines: [297, 323],
      role: '等待前后复查恢复点并扣原有 step 预算',
    },
    {
      id: 'resume-test',
      path: 'tests/test_protocols/test_turn_resume.py',
      symbol: 'test_native_resume_preserves_prior_write',
      lines: [41, 90],
      role: '自动、手工、非模型错误及旧点变动的对照',
    },
    {
      id: 'budget-test',
      path: 'tests/test_protocols/test_turn_resume.py',
      symbol: 'test_recovery_consumes_original_step_budget',
      lines: [102, 114],
      role: '原 step 预算耗尽后仍未重放 write',
    },
  ],
  sections: [
    {
      heading: '检查点描述当前失败点，也可能已经过期',
      body: [
        '协议先读最新 graph 状态，调用必须有 checkpointer 和 thread_id，且请求不带旧 checkpoint_id 或 checkpoint namespace。检查点内需要唯一 pending 出边 model、一个 model task、匹配 turn ID 和整数 step，以及错误证据。手工恢复还要求没有新消息，当前点与上次交还的记录一致。',
        '模型失败后可由策略决定等待时间。等待以后重新读最新状态，比较 checkpoint、任务、回合和 step 均未改变，然后以 None 续跑。不能把读取到的 snapshot.config 原样交回，因为其中固定 checkpoint_id 会从历史重放。已消耗的步数从原 recursion_limit 扣减，预算耗尽也结束。',
      ],
      evidence: [
        'checkpoint-identity',
        'resume-loop',
      ],
    },
    {
      heading: '看实际调用列表，不靠最终文本猜有没有重放',
      body: [
        '图先执行 write、随后模型两次。无论模型失败后自动重试，还是把第一次返回的点带给手工重试，断言都是 [write, model, model]，检查点消息是 work、written、done。工具节点自己的错误只留下 [write, tools]。另一个用例让图在读取旧凭据后先继续执行，再请求按旧点恢复，协议报告 ValueError。',
        '原限额为两步的用例观察到 GraphRecursionError，并核 write 只发生一次。这里的 write 是测试节点，三份断言分别说明续模型、拒绝工具重跑及耗尽预算，无法推出外部写入具有幂等承诺。',
      ],
      evidence: [
        'resume-test',
        'budget-test',
      ],
    },
  ],
  verification: {
    input: '做一个 write 后模型超时的图，分别自动与手工续接，替换为工具失败、推进旧检查点或压低 recursion_limit。',
    assertion: '正常只重复模型，工具失败或旧点不继续，预算耗尽返回递归错误而未多写。',
    result: '仅静态核对固定版源码和本地图测试，未执行。',
    limit: '没有测真实外部工具、checkpoint 多写者或供应商成本。',
  },
  invariants: [
    '恢复使用最新确认匹配的位置，而不是固定历史快照配置。',
    '重试预算继承原图步骤消耗。',
  ],
  engineeringChecklist: [
    '在自动重试 sleep 期间改变检查点，确认原失败重新显现。',
    '比较正常续模型与工具节点报错的调用列表。',
  ],
};

export default article;
