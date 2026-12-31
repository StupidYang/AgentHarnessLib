import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openjiuwen-browser-query-invocation-identity',
  repo: 'openJiuwen-ai/agent-core',
  repoUrl: 'https://github.com/openJiuwen-ai/agent-core',
  language: 'Python',
  subsystem: 'subagent',
  commitSha: 'a683d896dacaef29b17f2011184aaad37005ad53',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'openJiuwen 怎么区分新浏览器查询和显式续跑？',
  subtitle: '查询身份让同轮的读任务独立运行，可能生效的写操作仍需要核对。',
  domain: '工具调用',
  mechanisms: ['身份绑定', '断点恢复', '结果校验'],
  scenarios: ['运行中断后继续', '工具回执丢失'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '同一轮接连读取两个网页标题，两项任务各有自己的结果和恢复句柄。换成“加入购物车”后断开、只留下尚未核对的回执，再提交一条新描述时，整个轮次仍受前一个操作的风险约束。',
  keyFindings: [
    '查询记录在父会话内，首项可以沿用轮次 ID，后续不同描述使用不同查询 ID。',
    '显式恢复必须指向该父会话里存在的子会话，不从新描述自动猜续跑对象。',
    '同一轮尚有可能发生的业务写操作时，新描述返回核对指引，不启动不确定的新工作。',
  ],
  sourceFiles: [
    {
      id: 'identity',
      path: 'openjiuwen/harness/tools/subagent/task_tool.py',
      symbol: '_find_browser_query_record',
      lines: [478, 506],
      role: '区分显式子会话 ID 查找、独立新任务和重复文本。',
    },
    {
      id: 'front-gate',
      path: 'openjiuwen/harness/tools/subagent/task_tool.py',
      symbol: '_prepare_browser_query',
      lines: [723, 806],
      role: '查父会话活跃任务、查询身份与同轮写入风险，然后建立新任务或走显式恢复。',
    },
    {
      id: 'resume-eligibility',
      path: 'openjiuwen/harness/tools/subagent/task_tool.py',
      symbol: '_browser_resume_denial',
      lines: [580, 597],
      role: '按剩余时限、次数和旧结果状态判断显式续跑条件。',
    },
    {
      id: 'reconcile',
      path: 'openjiuwen/harness/tools/subagent/task_tool.py',
      symbol: '_existing_browser_query_output',
      lines: [611, 650],
      role: '构造拒绝状态、恢复句柄和核对指导。',
    },
    {
      id: 'queries-test',
      path: 'tests/unit_tests/harness/tools/browser_move/test_browser_query_identity.py',
      symbol: 'test_two_sites_then_repeated_calls_and_explicit_corrections',
      lines: [53, 83],
      role: '假浏览器对照两个独立任务、重复文本、传句柄恢复与恢复次数上限。',
    },
    {
      id: 'write-test',
      path: 'tests/unit_tests/harness/tools/browser_move/test_browser_query_identity.py',
      symbol: 'test_unresolved_write_does_not_silently_resume_on_new_work',
      lines: [391, 405],
      role: '未确认操作拦住新描述，也不会暗中增加旧任务的恢复次数。',
    },
  ],
  sections: [
    {
      heading: '从查询记录找出续跑对象',
      body: [
        '同一父轮次中的第一条查询可以沿用轮次 ID。第二条不同描述使用带该轮前缀的稳定 ID，因而它有自己的结果、预算和子会话。把首项描述前后加空格再发一次，归一化之后还是旧记录，由当前记录状态判断能否恢复。',
        '测试把 A、B 各做一次，两个结果的查询 ID 和子会话句柄均不同。向已完成的 A 重发原描述会得到 `browser_query_resume_not_allowed`，假浏览器的调用数维持二次。显式传 A 的 `resume_task_id` 才查找本父会话中的原记录，续跑时保留原查询 ID 和子会话；对 B 做相同操作也互不占用预算。再次用完同一条记录可用的续跑次数，回执为 `resume_limit_exhausted`。',
      ],
      evidence: ['identity', 'front-gate', 'queries-test'],
    },
    {
      heading: '新 ID 仍可能被前一个写入挡住',
      body: [
        '假设前一条记录保留了可能生效的购物车动作，且最终结果仍为 partial。新任务描述通过了查询身份检查，接下来却不能获得工作许可。启动新任务前，程序会检查同一轮中的记录。有这种写风险时，回执的 code 为 `browser_query_resume_not_allowed`，细项 `resume_denial_reason` 是 `browser_write_requires_reconciliation`。',
        '拒绝结果携带原子会话句柄。若原记录仍可显式恢复，文本建议用只读检查确认其状态。测试构造这条路径，请求准备阶段拒绝新任务且原恢复计数为零，接下来的显式核对请求通过准备阶段。这里还未执行浏览器动作，不能从通行结论推断购物车当前内容。',
      ],
      evidence: ['front-gate', 'resume-eligibility', 'reconcile', 'write-test'],
    },
  ],
  verification: {
    input: '相同父会话先读 A 再读 B，重复描述，并针对各自句柄显式恢复；将旧记录替换成带 unresolved 的写动作后再提交新描述。',
    assertion: 'A/B 有不同查询与子会话，显式恢复命中各自旧记录。未确认写拦下新任务，且旧恢复次数没有增加。',
    result: '仅静态核对固定版本实现和假浏览器断言，未运行测试。',
    limit: '断言定位的是流程边界，不判断真实网页写入是否已发生或能否反向撤销。',
  },
  invariants: [
    '显式恢复查找以当前父会话持有的子会话记录为准。',
    '同轮可能生效的业务写可以阻止不同描述启动新任务。',
  ],
  engineeringChecklist: [
    '同一会话送入两个不同只读任务，再更换父会话尝试使用其旧句柄，分别记录 dispatch 次数和查错结果。',
    '为写动作安排一次已派发但结果未知的回执，核对新描述、显式读取修复和重复写入三个请求的差异。',
  ],
};

export default teardown;
