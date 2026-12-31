import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agno-company-approval-resume',
  repo: 'agno-agi/agno',
  repoUrl: 'https://github.com/agno-agi/agno',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '85e5fae95b7f67fb959c0325a4282808e34a99c2',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'Agno 的审批先到，怎么续跑并执行批准后的参数？',
  subtitle: '排队凭证的可领取状态与工具获批输入分别落账。',
  domain: '权限与审批',
  mechanisms: ['人工审批', '状态机', '参数校验'],
  scenarios: ['审批后继续执行'],
  difficulty: '专家',
  readMinutes: 4,
  oneLiner: '公司任务停下来等待确认。审批人在 Worker 尚未把凭证改成暂停时就批准了。之后要能唤醒原任务；如果审批人改了正文或清空抄送，续跑还要用获批版本。',
  keyFindings: [
    '决定先写入时，仍被 Worker 持有的凭证不能立刻重排；写入暂停后再查看决定。',
    '编辑按 tool call ID 应用，保留没有修改的字段和原始审批记录。',
    '没有编辑、显式清空可选字段、清空必填字段是不同输入。',
  ],
  sourceFiles: [
    {
      id: 'park',
      path: 'libs/agno/agno/os/job_queue.py',
      symbol: '_acontinue_decided_task',
      lines: [3338, 3347],
      role: '在暂停结算后重新检查已落地审批。',
    },
    {
      id: 'early',
      path: 'libs/agno/tests/unit/os/test_company_task_approval.py',
      symbol: 'test_a_decision_made_before_the_ticket_parks_continues_the_run_when_it_parks',
      lines: [249, 273],
      role: '决定先到时首次启动失败，凭证停靠后自动排队。',
    },
    {
      id: 'edited',
      path: 'libs/agno/agno/run/approval.py',
      commitSha: 'c8f2137c1a7f97d4722198020be43c0fd27156db',
      symbol: 'edited_tool_args',
      lines: [429, 452],
      role: '仅简单确认接受针对该调用且原参数已有的编辑键。',
    },
    {
      id: 'edit-test',
      path: 'libs/agno/tests/unit/os/test_approval_edited_args.py',
      commitSha: 'c8f2137c1a7f97d4722198020be43c0fd27156db',
      symbol: 'test_the_call_runs_with_the_edited_argument_and_keeps_the_rest',
      lines: [72, 114],
      role: '实收改值、原始记录、不改、第二次审批不重复及类型校验。',
    },
    {
      id: 'clear-test',
      path: 'libs/agno/tests/unit/os/test_approval_edited_args.py',
      commitSha: '5de7870a8269ba1dba3702dca754a0ca111bad2b',
      symbol: 'test_a_null_edit_of_a_required_argument_does_not_run_the_tool',
      lines: [185, 222],
      role: '空或 null 的可选项被清空，必填 null 不进入工具。',
    },
    {
      id: 'blank-user',
      path: 'libs/agno/agno/agent/_tools.py',
      commitSha: '5de7870a8269ba1dba3702dca754a0ca111bad2b',
      symbol: 'refuse_blank_answer',
      lines: [814, 852],
      role: '区分人机问答必填空白与模型原先自己提供的值。',
    },
  ],
  sections: [
    {
      heading: '先批准也不必再点一次',
      body: [
        '测试把批准插在运行输出已经停下、凭证尚由该执行持有的窗口。批准后的第一次续跑请求返回 False。写入暂停状态之后，队列又核过同一任务的决定，凭证回到 queued。测试再领一次，读到任务输出 published。',
        '提前保存审批和正确领取工作是两个动作。仅观察审批 API 成功还看不到原执行是否放弃持有权；凭证状态改变时再查已有审批，就能处理这种交错。',
      ],
      evidence: ['park', 'early'],
    },
    {
      heading: '对同一次调用逐字段核对实参',
      body: [
        '另一版本里，批准编辑只给普通确认用，按调用 ID 取候选并只接受原调用已有的字段。假工具原定向 a@b.c 发 draft；审批人改正文为 edited，收件人保持原值，审批记录仍能读到 draft 与对应编辑。之后第二处暂停不会让已做过的第一封重发。',
        '补充版本里，可选抄送填空后工具收到空字符串，传 null 会让可选项使用默认值。若审批把必填收件人改成 null，工具不执行。另有独立的人机问答分支检查必填答案留白，不能把该规则泛化为所有工具输入的空字符串都是非法。',
      ],
      evidence: ['edited', 'edit-test', 'clear-test', 'blank-user'],
    },
  ],
  verification: {
    input: '一份公司任务在结算暂停前被批准；另对假发信工具分别做未改、改正文、清空可选项与清空必填项。',
    assertion: '审批先到也能重新排队。工具实参反映获批编辑，缺省字段保留。必填 null 的实调次数为零。',
    result: '按固定提交分别静态核对队列与参数测试，未在本地执行。',
    limit: '三个版本与两种实验分别举证；不保证外部邮件的幂等性或所有队列故障的恢复。',
  },
  invariants: [
    '恢复触发点需要兼顾审批结果和持久化凭证状态。',
    '审批编辑只针对它所绑定的工具调用。',
  ],
  engineeringChecklist: [
    '把批准分别放在队列凭证暂停前后，记录实际领取次数和运行 ID。',
    '在工具函数上记录实际参数，分别给未传、空串、null 与必填无效类型。',
  ],
};

export default teardown;
