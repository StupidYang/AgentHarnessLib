import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-talon-goal-question-queue',
  repo: "langchain-ai/deepagents",
  repoUrl: "https://github.com/langchain-ai/deepagents",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "89bca1d907e1051f1cd3ca4091fab07833e5c462",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "聊天里同时挂着多个目标，用户的这一句该恢复哪一个？",
  subtitle: "用聊天归属、目标编号和发问时的步骤快照限制回答与后台唤醒。",
  domain: '任务调度',
  mechanisms: ['状态机', '身份绑定', '版本校验'],
  scenarios: ['运行中断后继续', '子任务协作异常'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "同一个聊天室有三项目标，一个等用户回答，一个手工暂停，另一个要等构建完成再发布。用户说继续时，Talon 需要先按发话者和实际目标筛选，再看等待的原因允许哪种恢复。",
  keyFindings: [
    "从真实聊天操作人绑定 root 和 owner，交给模型的工具不能自带另一身份。",
    "问题队列按发话时的 goal 编号和 attention code 核对，普通回答不能代替工具确认。",
    "后台依赖前置目标完成时查本地 ledger，不采信一句自由文字；批量恢复跳过 hold 和计划重试。"
  ],
  sourceFiles: [
    {
      id: "identity",
      path: "libs/talon/deepagents_talon/goals.py",
      symbol: "def _target",
      lines: [
        633,
        666
      ],
      role: "同聊天所有权、授权与精确编号"
    },
    {
      id: "queue",
      path: "libs/talon/deepagents_talon/attention.py",
      symbol: "class QuestionTurn",
      lines: [
        522,
        565
      ],
      role: "固定用户说话时的待答步骤快照，比较问答代码"
    },
    {
      id: "answer",
      path: "libs/talon/deepagents_talon/attention.py",
      symbol: "def answer",
      lines: [
        806,
        840
      ],
      role: "普通澄清不能批准工具，继续问题时更新步骤身份"
    },
    {
      id: "group",
      path: "libs/talon/deepagents_talon/goals.py",
      symbol: "_run_group",
      lines: [
        680,
        751
      ],
      role: "批量恢复重核目标状态、所有者、条件和失败重试"
    },
    {
      id: "background",
      path: "libs/talon/deepagents_talon/goals.py",
      symbol: "_resume_after_goal",
      lines: [
        844,
        925
      ],
      role: "已登记完成的依赖可恢复，自由报告只通知并保护旧问题"
    },
    {
      id: "auth-test",
      path: "libs/talon/tests/unit_tests/test_thread_goals.py",
      symbol: "test_resume_group_respects_holds_and_ownership",
      lines: [
        1517,
        1562
      ],
      role: "同聊天室、多所有者、hold 和恢复检查的实证"
    },
    {
      id: "dependency-test",
      path: "libs/talon/tests/unit_tests/test_thread_goals.py",
      symbol: "test_background_resume_requires_completed_dependency_in_owner_ledger",
      lines: [
        1317,
        1384
      ],
      role: "待答继续保留和依赖以所有者账本完成为准"
    }
  ],
  sections: [
    {
      heading: "回答要绑定发话那一刻的确切问题",
      body: [
        "Talon 在开始这轮普通对话时收集该聊天室、该 owner 已经待答的目标及 attention code，操作时核对现在仍是同一个问题。多项待答时用编号，另一个用户或另一个聊天室即使号码相同也不在本轮范围。问题推进时会换 code。普通澄清若撞上工具审批，路径要求使用原始审批提示。",
        "后台发现“Build 42 passed”只作证据。若通过后续独立复查，先通知 owner，原问题不被替换。测试直到 owner 对 `Goal 1` 给出明确回答，才恢复原对话，带原回答及注明不可信的 worker 报告。"
      ],
      evidence: [
        "identity",
        "queue",
        "answer",
        "dependency-test"
      ]
    },
    {
      heading: "恢复范围还取决于条件是谁确认的",
      body: [
        "相同暂停状态下，用户请求批量 resume 时，测试用两项普通暂停、一项条件 hold、另一 owner 及另一聊天对照。只有前两项变 active。批量 check 会加速等待外部进度的任务，却保留离失败重试时刻尚早或处于 hold 的项。",
        "对于 owner 写下的 `goal 2 completes`，后台报告不直接改状态。实现按目标号检查同 owner、同 root 的已完成记录。即使另一 owner 的目标已完成或同 owner 目标还没完成，目标仍保持暂停；真实依赖完成后用宿主核实的反馈恢复，测试确认报告原话不成为操作指令。"
      ],
      evidence: [
        "background",
        "group",
        "auth-test",
        "dependency-test"
      ]
    }
  ],
  verification: {
    input: "一聊天室多个目标和另一聊天室同编号，混合 owner 持有、普通暂停、待答、后台报告和退避中的等待任务。",
    assertion: "只改变拥有者范围内且符合状态的目标；报告不能消耗 owner 问题，依赖必须由本地账本确认。",
    limit: "仅静态核 Talon 用例和假控制层；未测真实聊天平台或模型决策。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "回答与当前步骤的 attention code 相同才进入相应的待答流程。",
    "后台文字可提供信息，但不能自行改变原 owner 的 hold 或批准历史。"
  ],
  engineeringChecklist: [
    "在用户说话后换一个问题，比较旧 attention code 是否被拒绝。",
    "对照两个聊天室的相同目标号、另一 owner 的已完成依赖和自身未完成依赖。",
    "同时调度外部等待与失败退避，再检查批量复查实际启动的是哪一条。"
  ]
};

export default teardown;
