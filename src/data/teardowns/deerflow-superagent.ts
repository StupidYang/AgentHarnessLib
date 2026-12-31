import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-superagent',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'subagent',
  commitSha: '830027f1d03d0bd3c107395f21b0f25a3a7253ed',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'DeerFlow 批量子任务没有环，为什么还会被拒绝？',
  subtitle: '从依赖与名额检查，到回执、用量和供应商请求的身份校验',
  domain: '多智能体协作',
  mechanisms: ['队列调度', '调用配对', '用量统计'],
  scenarios: ['子任务协作异常', '控制调用成本'],
  difficulty: '专家',
  readMinutes: 10,
  oneLiner: "资料收集与核对任务都合法，汇总任务仍需等待名额。子任务进入执行后，父任务还要把完成回执、用量和取消对到正确的派发消息。",
  keyFindings: [
    '依赖合法只代表任务可以进入调度，等待执行名额又有独立的失败路径。', '等待者刚接到名额就取消时，需要把已经转交的名额释放给下一个任务。',
    "执行中的回执和用量必须绑定到实际派发位置。",
    "本地 gate 的派发身份、Gemini 请求临时身份及 OpenAI 兼容签名槽各有自己的边界。"
  ],
  sourceFiles: [
    {
      path: 'backend/packages/harness/deerflow/subagents/batch_dependencies.py',
      symbol: 'batch_dependencies',
      role: '依赖名称、去重与环检测',
      id: 'ref-1',
      lines: [8, 24],
    },
    {
      path: 'backend/packages/harness/deerflow/subagents/capacity.py',
      symbol: '_acquire',
      role: '运行上限、拒绝策略和排队等待',
      id: 'ref-2',
      lines: [72, 95],
    },
    {
      path: 'backend/packages/harness/deerflow/subagents/capacity.py',
      symbol: '_remove_abandoned_waiter',
      role: '处理名额交接与取消的竞争',
      id: 'ref-3',
      lines: [97, 117],
    },
    {
      id: "todo-attribution",
      path: "backend/packages/harness/deerflow/agents/middlewares/token_usage_middleware.py",
      symbol: "_attribute_completed_subagent_usage",
      lines: [
        296,
        360
      ],
      role: "相邻游标、去重标记和迟到计量入口",
      commitSha: "94864e4bf8e337c7af204de7dee225f99084285a"
    },
    {
      id: "todo-budget",
      path: "backend/tests/test_lead_token_budget.py",
      symbol: "test_lead_budget_counts_subagent_batch_across_todo_reminder",
      lines: [
        125,
        184
      ],
      role: "两种调用模式的用量和停止原因",
      commitSha: "94864e4bf8e337c7af204de7dee225f99084285a"
    },
    {
      id: "gemini-pair",
      path: "backend/packages/harness/deerflow/models/gemini.py",
      symbol: "_assign_reused_id_results",
      lines: [
        85,
        148
      ],
      role: "按历史位置与工具名匹配",
      commitSha: "eb8aa890540b704f9942c351700d45396e04c85b"
    },
    {
      id: "gemini-occurrences",
      path: "backend/packages/harness/deerflow/models/gemini.py",
      symbol: "_isolate_tool_call_occurrences",
      lines: [
        149,
        220
      ],
      role: "仅打包视图隔离发生位置",
      commitSha: "eb8aa890540b704f9942c351700d45396e04c85b"
    },
    {
      id: "gemini-restore",
      path: "backend/packages/harness/deerflow/models/gemini.py",
      symbol: "_restore_tool_call_ids",
      lines: [
        221,
        276
      ],
      role: "还原真实请求标识",
      commitSha: "eb8aa890540b704f9942c351700d45396e04c85b"
    },
    {
      id: "gemini-test",
      path: "backend/tests/test_setup_wizard_script.py",
      symbol: "test_native_gemini_pairs_tool_results_by_occurrence_when_call_ids_repeat",
      lines: [
        242,
        321
      ],
      role: "两轮结果顺序与签名",
      commitSha: "eb8aa890540b704f9942c351700d45396e04c85b"
    },
    {
      id: "gate",
      path: "backend/packages/harness/deerflow/runtime/runs/input_control.py",
      symbol: "_reserve_child",
      lines: [
        103,
        138
      ],
      role: "派发作用域和执行绑定",
      commitSha: "a2b5fd8c217d8451a21c344a2bd488790074a5c5"
    },
    {
      id: "steer",
      path: "backend/packages/harness/deerflow/runtime/runs/input_control.py",
      symbol: "wait_tool",
      lines: [
        197,
        233
      ],
      role: "在输入边界保留流中的执行",
      commitSha: "a2b5fd8c217d8451a21c344a2bd488790074a5c5"
    },
    {
      id: "stop-kids",
      path: "backend/packages/harness/deerflow/runtime/runs/input_control.py",
      symbol: "stop_children",
      lines: [
        263,
        298
      ],
      role: "区分被 steer 中断与全部",
      commitSha: "a2b5fd8c217d8451a21c344a2bd488790074a5c5"
    },
    {
      id: "gate-test",
      path: "backend/tests/test_delegation_reused_call_ids.py",
      symbol: "test_reused_call_id_after_steer_keeps_distinct_gates_executions_messages_and_usage",
      lines: [
        208,
        300
      ],
      role: "迟到用量和取消归属",
      commitSha: "a2b5fd8c217d8451a21c344a2bd488790074a5c5"
    },
    {
      id: "openai-capture",
      path: "backend/packages/harness/deerflow/models/patched_openai.py",
      symbol: "_coalesce_tool_signature_events",
      lines: [
        280,
        335
      ],
      role: "合并流式片段和索引槽",
      commitSha: "86099b02c72fcde62b9181826e1e29a53d681fe7"
    },
    {
      id: "openai-match",
      path: "backend/packages/harness/deerflow/models/patched_openai.py",
      symbol: "sync_openai_tool_signature_metadata",
      lines: [
        654,
        714
      ],
      role: "匹配参数及调用元数据",
      commitSha: "86099b02c72fcde62b9181826e1e29a53d681fe7"
    },
    {
      id: "openai-retained",
      path: "backend/tests/test_patched_openai.py",
      symbol: "test_retaining_second_duplicate_id_and_name_call_preserves_its_own_signature",
      lines: [
        536,
        596
      ],
      role: "裁剪后参数 34 的非流出站签名",
      commitSha: "86099b02c72fcde62b9181826e1e29a53d681fe7"
    },
    {
      id: "openai-stream",
      path: "backend/tests/test_patched_openai.py",
      symbol: "stream_payload",
      lines: [
        666,
        687
      ],
      role: "流式路径裁剪后相同归属",
      commitSha: "86099b02c72fcde62b9181826e1e29a53d681fe7"
    }
  ],
  sections: [
    {
      heading: '先把依赖写错一次',
      body: [
        '将 C 的依赖写成 A、A、B，构图函数会在保持顺序的同时去重。改成不存在的 D 则会报错。如果 A 又依赖 C，拓扑准备阶段就会发现环。',
        '这里有个容易漏掉的前提。完全没有依赖时，函数直接返回空字典，不能靠它校验所有批次的键是否唯一。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '再让等待者恰好在得到名额时取消',
      body: [
        '运行数未满可以直接取得名额。达到上限后，不愿等待、策略要求拒绝或队列已满，都会立即失败。允许等待时，调用方得到一个 future。',
        '释放者会把名额直接转交给等待者，运行数不变。此时若等待者取消，清理逻辑发现它已离开队列且确实接到了名额，就再释放一次。若只做移出队列，名额会永久少一个。',
      ],
      evidence: ['ref-2', 'ref-3'],
    },
    {
      heading: "计划提醒穿插时，实际子任务用量仍记到派发者",
      body: [
        "在 `94864e4b` 的记账路径中，子代理完成后把 token 用量附在工具回执。父模型下一次回复时，中间件往回跨过内部持久上下文与待办提醒，再扫过相邻工具结果。对带未归属用量的结果找对应派发消息，合并到父消息并标记结果已归属；同批多条结果可以累加。真正的用户输入结束相邻扫描，steer 后晚到的用量由另一路延迟记账显式交付。",
        "测试子任务回报 900，父模型两条消息各 100，另有待办提醒。同步和异步图都断言原历史确有提醒、累计为 1100、末条显示预算超限且终止原因是 `token_capped`。仅扫紧挨父回复的工具消息会漏掉中间被提醒隔开的 900。"
      ],
      evidence: [
        "todo-attribution",
        "todo-budget"
      ]
    },
    {
      heading: "原生 Gemini 请求为重复调用分配临时身份",
      body: [
        "`eb8aa890` 验证原生 Gemini 的出站数据。两次模型回复都给 `lookup` 发出 `call-0`、`call-1`，第二轮结果反序返回。如果把整个请求的结果按一个全局 ID 表关联，第二批数据会与第一批互相覆盖。原生 Gemini 适配器在打包请求前建立每次出现的身份，先约束结果必须出现在调用之后，具名回执优先占匹配槽，再分配无名结果。打包完成后恢复协议原 ID，保留各轮已有的思考签名和正确结果。",
        "固定夹具捕获发出的 Gemini 请求。第一轮结果里是 first-a、first-b，第二轮是 second-b、second-a，模型各轮签名也分别保留。改成后一轮才带结果的历史时，夹具另检查较早轮不会凭空获得 functionResponse。"
      ],
      evidence: [
        "gemini-pair",
        "gemini-occurrences",
        "gemini-restore",
        "gemini-test"
      ]
    },
    {
      heading: "Steer 以后同一 call ID 仍有两个子任务",
      body: [
        "`a2b5fd8c` 处理本地输入控制。第一次派发被 steer 暂停时，控制器保留原 gate、子执行 ID 与 pending ToolMessage。第二次派发即使沿用 `call_0`，本地仍按派发消息与调用 ID 的组合找门闩，回执使用各自持久消息 ID。默认停止只取消被输入打断的项，明确停止全部才覆盖两个执行。",
        "回归让第一项停在输入边界、第二项用无效 `context_mode` 形成工具回执；两个 gate 和消息 ID 必须不同。取消请求用替身按执行 ID 计数，随后放行第一项，迟到的 500 token 计到 `ai-1`，`ai-2` 的用量仍为空。"
      ],
      evidence: [
        "gate",
        "steer",
        "stop-kids",
        "gate-test"
      ]
    },
    {
      heading: "OpenAI 兼容适配器按实际出现对齐签名",
      body: [
        "`86099b02` 处理经 OpenAI 兼容接口接入 Gemini 时的出站请求。流式分片先收集元数据，随后按调用出现位置合并。写入消息时，工具 ID、工具名相同的两条记录可能仍有不同参数、签名或保留位置。构造出站请求时按各自匹配到的记录恢复 provider 元数据。",
        "测试把同 ID、同名、参数分别含 12 和 34 的调用裁成只剩第二条。非流和流式都只保留参数 34 的那条并携带签名 def。若只按同 ID 或同名取首次签名，会把第一条的字节送给第二条。"
      ],
      evidence: [
        "openai-capture",
        "openai-match",
        "openai-retained",
        "openai-stream"
      ]
    }
  ],
  verification: {
    input: "先构造环，再让合法任务在刚接到执行名额时取消。 此次还核对带提醒和子任务计量的真实中间件组装；两类供应商重复调用；同 ID 子任务 steer 后重复派发。",
    assertion: "构图发现环会报错。已接到名额的等待者放弃执行时需要再次释放名额。 此次还核对预算超限、出站请求的函数响应和签名、持久回执 ID、取消目标及延迟用量归属。",
    result: "逐一静态核对基准和各新提交的实作及测试断言，未运行上游用例。",
    limit: "依赖图和容量论证来自基准；计量、两种协议适配及输入控制取自各自提交。供应商请求由测试替身捕获，未联调外部端点。",
  },
  invariants: ['名额从一个等待者转给另一个时，总运行数应保持不变。'],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: '830027f',
      url: 'https://github.com/bytedance/deer-flow/commit/830027f1d03d0bd3c107395f21b0f25a3a7253ed',
      change: '首次建立字节跳动 Deer-Flow 2.0 Subagent 执行内核源码拆解：覆盖抗压缩流式证据链、护栏封顶契约、DAG 批依赖与清理栅栏。',
    },
    {
      date: '2026.12.09',
      ref: '79448fc (#8938)',
      url: 'https://github.com/bytedance/deer-flow/commit/79448fc35096cf49acc97427cd42c67fafbc9083',
      change: '【T-18-E1 演进】异步批处理在提交期固定主代理 Skill 视图版本，经 `ThreadSkillViewPin` 在 `OpenSandbox` 上跨父任务结束持续共享至 `execution_done_event` 清理栅栏打开；启动前无 await 复检 pin 活性、防卡顿心跳复活过期 pin，其他未覆盖提供方或 pin 失效时安全回退隔离路径。',
    },
    {
      date: '2026.12.14',
      ref: 'd127ddb7 / 2d7d8f24 (#9102/#9236)',
      url: 'https://github.com/bytedance/deer-flow/commit/2d7d8f24eb5eda7bfeee1163aa1c2dc66e4dcdcf',
      change: '【T-18-E2 演进】自动摘要失败后经 `ContextBudgetMiddleware` 与 `LLMErrorHandlingMiddleware` 仅对出站副本裁剪（预留系统提示与输出上限，超窗仅重试一次，普通 400 不触发，持久历史不变）；裁剪后经 `without_response_chain_id` 清除链式 ID，使预算裁剪与超窗重试的最终 Responses 请求省略 `previous_response_id`、重放保留历史（未裁剪照常沿用，检查点与原响应 ID 保留）。',
    },
    {
      date: '2026.12.14',
      ref: '0e4afd8b (#9020)',
      url: 'https://github.com/bytedance/deer-flow/commit/0e4afd8b1cf6cd07b75e33035ad7b9544abc4ab6',
      change: '【T-18-E3 演进】断点恢复场景（区别于 E1 批处理）将 Skill 名称与投影版本成对存入检查点私有通道；恢复复用前经 `task_tool` 校验并 pin 住同版本，同名同版本才共享沙箱，版本变更/缺失/校验失败一律 Fail-Closed 隔离运行。',
    },
    {
      date: '2026.12.14',
      ref: 'd34d8618 (#9235)',
      url: 'https://github.com/bytedance/deer-flow/commit/d34d8618d9e9a4e13cd638ea973e58018a4615be',
      change: '【T-18-E4 演进】`SubagentTokenCollector` 将子任务模型调用计入父 `RunJournal`（按实际模型归桶）：运行中不提前结算待定项，迟到用量可覆盖缺省记录，明确报零不标缺失，终态缺失记 `missing_usage_calls` 且不编造 Token，重复终态回报按 `source_run_id` 去重不双计（仅本地归集，不推断账单）。',
    },
    {
      date: '2026.12.15',
      ref: 'PR #9261 / #9166 / #9245 / #9022 / #9135 / #9272',
      url: 'https://github.com/bytedance/deer-flow/pull/9261',
      change: '【T-18-E5/E6/E7/E8 演进】跨回合重用工具 ID 时优先按工具名归位最新回合并区分请求路径与历史快照配对差异（#9261）；关停时未启动已领批任务按原 owner 退租保 `attempt`，供应商暂时故障走退避且按 `on_tool_end` 决定是否计次（#9166/#9245/#9022）；主 Agent 问澄清时暂停旧排队输入防抢答，兼容终态退出与未进图失败（#9135）；补充控制台按本地日历日/DST 归日与命名时区 422 回退固定偏移，不把日报口径当计费或 Token 遗失（#9272）。',
    },
    {
      date: '2026.12.17',
      ref: '4e1441f',
      url: 'https://github.com/bytedance/deer-flow/commit/4e1441fe3710c8380d804cb9dddfb5e872f3bd65',
      change: '【T-18-E9 演进】压缩前经 `is_todo_reminder_message` 仅丢弃匹配的内部待办提醒，保留同名调用方消息作为普通历史，避免按名称误删用户输入。',
    },
    {
      date: '2026.12.17',
      ref: 'e01ac22',
      url: 'https://github.com/bytedance/deer-flow/commit/e01ac221afee55d64d1d39d717a92964ac788a97',
      change: '【T-18-E10 演进】在单次模型调用采集时即对 `cache_read` 按 `[0, input_tokens]` 限幅再汇总，防止单条越界记录污染其他调用统计（不代表供应商账单）。',
    },
    {
      date: '2026.12.20',
      ref: '64f6d83',
      url: 'https://github.com/bytedance/deer-flow/commit/64f6d83e43893e6af8abfe3590905537ebe5095c',
      change: '【T-18-E11 演进】`dangling_tool_call_middleware.py` 引入 `_unnamed_result_slots`，具名工具结果优先占槽，剩余才按位置配给早到无名结果，缺证不乱补（静态核验）。',
    },
    {
      date: '2026.12.21',
      ref: '2ca766d',
      url: 'https://github.com/bytedance/deer-flow/commit/2ca766d2c2f745391a2063721ec99ed80fb28aa9',
      change: '【T-18-E12 演进】`journal.py` 将真正完成但缺 Token 的调用记入 `missing_usage_calls`、排除空/失败响应，补报实际 0 时修订同一调用不重复计次（静态核验，不等同外部账单）。',
    },
    {
      date: '2026.12.22',
      ref: 'f8fa22e',
      url: 'https://github.com/bytedance/deer-flow/commit/f8fa22e2e23adef1ad27a17b9a006b7f39b56f8f',
      change: '【T-18-E13 演进】`context_window.py` 的 `_has_tool_calls` 同时覆盖普通、无效与原始工具调用，收紧预算时与对应 `ToolMessage` 成组裁剪不拆散（静态核验，仅测中间件）。',
    },
    {
      date: '2026.12.22',
      ref: '1389653',
      url: 'https://github.com/bytedance/deer-flow/commit/13896534e833fff52022f63ffd7ff44147958351',
      change: '【T-18-E14 演进】`token_collector.py` 在批次存在缺报用量调用时保留 `usage_missing` 状态，与实报 0 区分且不把部分金额当完整成本（静态核验，不是账单对账）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 830027f1',
      url: 'https://github.com/bytedance/deer-flow/commit/830027f1d03d0bd3c107395f21b0f25a3a7253ed',
      change: '依赖合法只代表任务可以进入调度，等待执行名额又有独立的失败路径。',
    },
    {
      date: "2026.12.31",
      ref: "94864e4b",
      url: "https://github.com/bytedance/deer-flow/commit/94864e4bf8e337c7af204de7dee225f99084285a",
      change: "跨内部待办提醒归属完成回执用量，保留用户消息边界。"
    },
    {
      date: "2026.12.31",
      ref: "eb8aa890",
      url: "https://github.com/bytedance/deer-flow/commit/eb8aa890540b704f9942c351700d45396e04c85b",
      change: "原生 Gemini 按调用出现次序绑定结果并还原每轮请求签名。"
    },
    {
      date: "2026.12.31",
      ref: "a2b5fd8c",
      url: "https://github.com/bytedance/deer-flow/commit/a2b5fd8c217d8451a21c344a2bd488790074a5c5",
      change: "Steer 后复用 call ID 仍分开 gate、执行、消息与迟到用量。"
    },
    {
      date: "2026.12.31",
      ref: "86099b02",
      url: "https://github.com/bytedance/deer-flow/commit/86099b02c72fcde62b9181826e1e29a53d681fe7",
      change: "OpenAI 兼容适配器跨分片和历史裁剪保留实际调用的签名。"
    }
  ],
  engineeringChecklist: [
    '分别构造重复依赖、未知依赖和循环依赖。', '在名额移交时取消等待者，检查后来的任务能否取得该名额。',
    "分别插入真实内部待办提醒和新的用户输入。前者核对累计预算，后者核对不跨轮扫描及延迟用量的归属。",
    "把两次相同 call ID 的派发都留在本地历史，分别检查输入打断时的取消目标和延迟用量归属。使用原生 Gemini 与 OpenAI 兼容请求各做一次独立的签名及回执对照。"
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-harness-long-running-apps', 'openai-harness-engineering'],
};

export default teardown;
