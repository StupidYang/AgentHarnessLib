import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-optional-schedule-card-gate',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "824fe725d1c51cd700fd1ca56b127466a1e3a9b1",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "一张建议卡和一张命令卡同时等待，谁拿到“批准”？",
  subtitle: "先选待答请求，再按原卡片冻结的目的地保存任务",
  domain: '权限与审批',
  mechanisms: ['人工审批', '身份绑定'],
  scenarios: ['审批后继续执行'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "上一轮建议创建两个日程，用户还没回答。下一轮却在等一个必须批准的命令。同一句批准该给命令卡，但指定第二个日程时要精确选择旧建议卡。",
  keyFindings: [
    "可选日程不计入阻塞重启的必答请求。",
    "不带目标的审批选择必答项，明确输入日程编号则只处理对应建议。",
    "回合结束后的保存使用原建议中的发起位置与交付方式。"
  ],
  sourceFiles: [
    {
      id: "required",
      path: "approval/gate.py",
      symbol: "pending_gateway_approval_count",
      lines: [
        359,
        364
      ],
      role: "排除不会阻塞运行的可选日程"
    },
    {
      id: "route",
      path: "approval/schedule_card.py",
      symbol: "typed_answer_targets",
      lines: [
        28,
        62
      ],
      role: "按优先级及显式 job 目标取对应待答 ID"
    },
    {
      id: "reply",
      path: "tests/gateway/test_approve_command_names_kept_jobs.py",
      symbol: "test_a_suggestion_left_open_never_takes_an_answer_meant_for_a_required_approval",
      lines: [
        160,
        189
      ],
      role: "调换回答顺序以及只有建议时的普通用户文本"
    },
    {
      id: "replay",
      commitSha: "f66b0db61095a7520957e46386b4b9d3915c10ec",
      path: "tools/cronjob_turn_proposals.py",
      symbol: "_save",
      lines: [
        105,
        117
      ],
      role: "按原提议校验执行时间并重放所选 job"
    },
    {
      id: "kept",
      commitSha: "f66b0db61095a7520957e46386b4b9d3915c10ec",
      path: "tools/cronjob_turn_proposals.py",
      symbol: "finish",
      lines: [
        156,
        180
      ],
      role: "回合结算后按批准编号保存"
    },
    {
      id: "target",
      commitSha: "f66b0db61095a7520957e46386b4b9d3915c10ec",
      path: "tests/tools/test_cronjob_create_approval.py",
      symbol: "test_kept_jobs_deliver_where_their_card_said_without_the_tool_calls_context",
      lines: [
        301,
        335
      ],
      role: "只保留第二个 job，且离开工具上下文后仍沿原交付信息"
    }
  ],
  sections: [
    {
      heading: "回答的是某个请求 ID",
      body: [
        "建议卡为 `schedule` 类型且用可选创建规则。系统统计仍阻塞后台工作的批准时将它排除。文本回复无 job 目标时，待答队列中必答项优先。测试让 `/approve` 只给命令卡，建议保持未答，随后用 `/approve 2` 只选择第二个日程，新的命令继续等待。`/deny jobs not now` 也只取消建议。唯一待答是可选建议时，聊天中下一句普通的 yes 不会被吞成批准。"
      ],
      evidence: [
        "required",
        "route",
        "reply"
      ]
    },
    {
      heading: "保存时不要再按当前入口猜交付目标",
      body: [
        "另一版把一轮提出的 Check-in 与 Pack 放同一张卡，编号二保留时测试只写入 Pack。工具调用结束后保存的上下文可能与提议时不同。测试在 Telegram 聊天 4242 内提出，再清掉工具上下文让回合收尾，仍验证保存作业的 origin 与 deliver 和展示时一致。等待过久、任务首个执行时间已经过去时，保存入口也可拒绝这个提议。"
      ],
      evidence: [
        "replay",
        "kept",
        "target"
      ]
    }
  ],
  verification: {
    input: "同一聊天先留建议再加入必答命令，分别发无参数批准与明确日程编号。另在清除工具上下文后提交作业。",
    assertion: "每次只处理指定类型的卡，按编号挑的 job 数量正确，最终目的地与原卡片一致。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "使用假的聊天网关和本地作业仓库，未运行真实渠道审批发送。"
  },
  invariants: [
    "待答卡片的存在不总表示运行被阻塞。",
    "批准身份、所选 job 编号和最终目的地都需从原请求取得。"
  ],
  engineeringChecklist: [
    "调换建议和必答卡的出现顺序，比较各自 ID 的 settlement。",
    "让同一条建议的发起和保存进入不同上下文，核对最终交付目的地。",
    "场景没有必答时使用普通聊天 yes，对照显式 /approve jobs。"
  ]
};

export default article;
