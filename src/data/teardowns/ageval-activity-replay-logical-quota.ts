import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'ageval-activity-replay-logical-quota',
  repo: 'ZJU-REAL/ageval',
  repoUrl: 'https://github.com/ZJU-REAL/ageval',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '025df3b368f8717b8b445b41232c3403b4045e8a',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  domain: '成本与预算',
  mechanisms: ['事件重放', '用量统计', '队列调度'],
  scenarios: ['控制调用成本', '运行中断后继续'],
  difficulty: '专家',
  readMinutes: 5,
  sourceFiles: [
    {
      id: 'entry',
      path: 'src/ageval/runtime/parent_agent.py',
      symbol: 'replay_completed_invoke',
      lines: [268, 315],
      role: '回放先于准入，终止的凭证不再交给执行器'
    },
    {
      id: 'replay',
      path: 'src/ageval/runtime/activity_bridge.py',
      symbol: 'is_fatal_invoke_payload',
      lines: [76, 117],
      role: '只把同一会话的可回放结果交还给调用者'
    },
    {
      id: 'alignment',
      path: 'src/ageval/runtime/activity_bridge.py',
      symbol: 'invoke_inputs_match',
      lines: [119, 137],
      role: '对比最近一次在途记录和实际输入'
    },
    {
      id: 'counter',
      path: 'src/ageval/runtime/activity_bridge.py',
      symbol: 'invoke_is_replayable',
      lines: [149, 160],
      role: '在途和可回放状态提供已计入判据'
    },
    {
      id: 'count',
      path: 'src/ageval/evidence/activity_log.py',
      symbol: 'admitted_run_invoke_count',
      lines: [187, 209],
      role: '排除继承和封存后调用，按请求号取最后记录'
    },
    {
      id: 'fatal',
      path: 'src/ageval/model/errors.py',
      symbol: 'is_fatal_invoke_payload',
      lines: [172, 180],
      role: '从明确标记或旧错误识别致命完成状态'
    },
    {
      id: 'fifo',
      path: 'src/ageval/runtime/quota_gate.py',
      symbol: '_is_ready',
      lines: [316, 331],
      role: '同会话队首、全局并发与排队终止'
    },
    {
      id: 'wait',
      path: 'src/ageval/runtime/quota_gate.py',
      symbol: 'wait_turn',
      lines: [173, 211],
      role: '先看取消和运行资格，再决定是否扣额度'
    },
    {
      id: 'cancel',
      path: 'src/ageval/runtime/quota_gate.py',
      symbol: 'cancel_request',
      lines: [228, 262],
      role: '唤醒等待者并等待完成信号'
    },
    {
      id: 'drain',
      path: 'src/ageval/runtime/quota_gate.py',
      symbol: 'try_consume',
      lines: [54, 65],
      role: '计数器的扣减和恢复是不同操作'
    },
    {
      id: 'queued-test',
      path: 'tests/runtime/test_agent_concurrency.py',
      symbol: 'test_queued_cancel_does_not_spend_quota_or_call_the_executor',
      lines: [198, 230],
      role: '排队取消后用一次后端调用和余额交叉判断'
    },
    {
      id: 'overlap',
      path: 'tests/runtime/test_agent_concurrency.py',
      symbol: 'test_distinct_sessions_overlap_up_to_the_cap',
      lines: [118, 144],
      role: '不同会话在并发上限内可以重叠'
    },
    {
      id: 'no-send',
      path: 'tests/runtime/test_activity_replay.py',
      symbol: 'test_completed_invoke_is_not_sent_again',
      lines: [26, 53],
      role: '重新打开日志后第二个执行器未被调用'
    },
    {
      id: 'spent',
      path: 'tests/runtime/test_activity_replay.py',
      symbol: 'test_completed_invoke_replay_does_not_spend_another_slot',
      lines: [56, 76],
      role: '旧调用可回放，余额为零的新调用被拒'
    },
    {
      id: 'repeated',
      path: 'tests/runtime/test_activity_replay.py',
      symbol: 'test_repeated_fatal_retries_keep_one_logical_quota_slot',
      lines: [133, 184],
      role: '两次致命结束后恢复成功，仍保留三次完成记录'
    },
    {
      id: 'changed',
      path: 'tests/runtime/test_activity_replay.py',
      symbol: 'test_conflicting_prompt_is_alignment_mismatch',
      lines: [352, 369],
      role: '同一请求号换提示发生对齐冲突'
    }
  ],
  title: 'Ageval 只给一次调用额度，为什么能看到三条完成记录？',
  subtitle: '从排队、开始执行到重启回放，分别数请求、执行和逻辑额度',
  oneLiner: '一个评测任务最多调用一次 Agent。打开日志，同一个请求却有三条 completed，前两次失败，第三次成功。要判断有没有超额，先找出计数的是哪一层。',
  keyFindings: [
    '拿到排队凭证不扣额度。请求等到本会话队首、有并发位置并通过检查，才可能消耗一个新名额。',
    '恢复时按请求 ID 取有效的最后状态。已确认的致命失败允许重新尝试，成功回放则绕过一次新的执行。',
    '一份逻辑额度可以对应多次尝试。用量和费用要另外核算。'
  ],
  sections: [
    {
      heading: '排在第二位的请求，先取消再数一次',
      body: [
        '先给两次额度。同一会话的 A 已经进入执行器，B 也拿到凭证，却只能等在 A 后面。即使还有全局并发位置，B 也得等自己排到该会话的队首。',
        '等待循环先看取消标记。命中时把请求从队列移走，填入 `invoke_cancelled` 并唤醒等待方。只有队首和并发条件同时满足、运行权校验通过，且这是运行阶段尚未计入的调用，才会尝试扣减额度。',
        '上游的双线程用例先等 B 确实处于 `queued` 再取消。要求得到 `drained=true`，执行器总共只被调用一次，余额还有 1。把 B 换成另一个会话，在并发上限允许时就能和 A 同时运行。'
      ],
      evidence: ['fifo', 'wait', 'cancel', 'drain', 'queued-test', 'overlap']
    },
    {
      heading: '额度归零，旧请求为什么还拿得到回答？',
      body: [
        '把上限改为 1。请求 R 提交 `hello` 并成功。重启后从日志还原额度，余额为 0。`invoke` 在排队之前先找完成记录。会话匹配且记录可回放，就用完成记录构造回执。文本最多保留末尾 4000 个字符，继承回执也不会带用量。用新请求号再提问，则得到 `agent_invocation_limit`。',
        '保留 R，只把提示换成 `different`。当日志里有当时发出的记录时，代码会比较脱敏后的提示、工具和消息摘要。对不上时返回 `session_alignment_mismatch`。这里有一个容易漏掉的边界，历史里若根本找不到对应的在途记录，输入检查会直接放行，不能宣称任一旧日志都做过完整比对。'
      ],
      evidence: ['entry', 'replay', 'alignment', 'no-send', 'spent', 'changed']
    },
    {
      heading: '把三次 completed 折回一个逻辑请求',
      body: [
        '回到开头的三条记录。重建计数时，先排除封存之后的调用和继承来的记录，再按请求号保留最后一条在途或已完成状态。在途占一个。已完成且被识别为致命失败的调用暂不占用恢复后的额度。新记录可以带明确的错误类别，旧记录仍可能通过错误文本分类。这个处理发生在日志重建时，运行中的计数器没有因为一次异常就立即退款。',
        '测试让相同的 R 连续两次以模型配置错误结束。每次重新打开日志计数都得到 0。第三次重新执行返回成功，余额才固定为 0。三次完成记录的成功标记仍按顺序保留 `false、false、true`。',
        '如果只数 completed 行，第二次就会错误阻止恢复。如果见失败就一概退还，又会让普通失败变成没有消耗。区分二者的是已记录的失败类别。这个逻辑也没有替你向外部服务核实某次请求究竟产生了多少费用。'
      ],
      evidence: ['count', 'fatal', 'replay', 'repeated', 'counter']
    }
  ],
  verification: {
    input: '同一会话排入 A 和 B，A 运行时取消 B，再允许不同会话取得位置。另用同一个请求号构造在途、两次带明确致命标记的完成记录、最后一次成功，再添加继承记录与封存后的调用。',
    assertion: 'B 取消后余额仍为 1。另一个会话取得最后位置后，新请求被拒。按日志顺序重新计数得到 1、0、0、1。成功重放不再调用执行器，修改提示会触发对齐错误。',
    result: 'Windows、Python 3.12.3 下提取该版队列、额度与日志计数的原始定义，用等待线程核对取消，从两个会话的 running 状态及随后被拒的新请求核对并发准入与额度耗尽，再用合成日志核对四次计数，断言均符合。成功回放、提示冲突及完整服务链只静态核对上游测试，未运行 pytest。',
    limit: '本地使用固定的准入返回值和合成记录，未启动套接字服务、模型或计费系统。逻辑额度不保证外部请求只发生一次。'
  },
  invariants: [
    '同一会话中，后一个请求尚在排队时不应消耗执行额度。',
    '重建逻辑额度以有效请求的最后状态为准，不能按完成记录行数累加。'
  ],
  engineeringChecklist: [
    '取消前检查第二个请求确已排队，再分别核等待方结果、执行器次数和额度。',
    '用同一个请求号分别提交原提示和修改后的提示，确保重复请求与输入冲突可以区分。',
    '在只允许一次调用的尝试中连续写入两次致命失败，再恢复成功，分别报出完成记录数与逻辑使用数。'
  ]
};

export default teardown;
