import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'openai-agents-persistent-reasoning-checkpoint',
  repo: "openai/openai-agents-python",
  repoUrl: "https://github.com/openai/openai-agents-python",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "327449695e32d2f53447cd8795a6614aa58fba89",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Agents SDK 如何把持久推理暂停交给下一次运行",
  subtitle: "快照、续期和流式发布各自需要明确时点",
  domain: '会话与持久化',
  mechanisms: ['检查点', '断点恢复', '身份绑定'],
  scenarios: ['运行中断后继续', '审批后继续执行'],
  difficulty: "专家",
  readMinutes: 6,
  oneLiner: "模型检查点返回后，下一次运行可以从暂停状态继续，前提是输入、模型与提交边界仍有效。",
  keyFindings: [
    "`RunState.checkpoint_reason` 只从 `NextStepRunAgain` 读原因。",
    "`_DeadlineRenewal` 绑定输入 occurrence。",
    "流式检查点保存失败测试观察失败状态、没有公开 checkpoint reason，换到可读取已保存历史的 session 后续跑。"
  ],
  sourceFiles: [
    {
      id: "history-reasoning-wire-id",
      path: "tests/test_agent_runner.py",
      symbol: "test_resumed_session_reasoning_ids",
      commitSha: "850df2dc6112514f7373c058d9d036c57e55c12d",
      lines: [2364, 2451],
      role: "分别检查快照、已存历史和恢复后发出去的推理项 ID",
    },
    {
      id: "history-reasoning-second-approval",
      path: "tests/test_agent_runner.py",
      symbol: "test_resumed_session_reasoning_ids_survive_another_approval",
      commitSha: "850df2dc6112514f7373c058d9d036c57e55c12d",
      lines: [2455, 2483],
      role: "连续审批后完成快照不再保存历史推理 ID",
    },
    {
      id: "output-sent-cancel-guard",
      path: "src/agents/run_internal/run_loop.py",
      symbol: "has_function_calls or sent_function_output",
      commitSha: "8dd7314115148304a294c4597619f4549539d092",
      lines: [4018, 4044],
      role: "服务端已收到工具输出时立即取消仍可封闭恢复",
    },
    {
      id: "output-sent-recovery-test",
      path: "tests/test_cancel_streaming.py",
      symbol: "test_cancel_after_server_received_function_output",
      commitSha: "8dd7314115148304a294c4597619f4549539d092",
      lines: [126, 198],
      role: "两次真实派发与立即取消后恢复拒绝",
    },
    {
      id: "guardrail-budget",
      path: "tests/test_agent_runner.py",
      commitSha: "850df2dc6112514f7373c058d9d036c57e55c12d",
      symbol: "test_resumed_trip_preserves_accepted_turns_and_turn_budget",
      lines: [776, 883],
      role: "验证护栏拒绝后仍保留已接受记录和轮次，重试不再执行工具",
    },
    {
      id: "partial-terminal",
      path: "tests/test_persistent_reasoning.py",
      commitSha: "327449695e32d2f53447cd8795a6614aa58fba89",
      symbol: "test_deadline_with_partial_terminal_output",
      lines: [3745, 3815],
      role: "对照终帧缺项和内容冲突，检查可恢复条目的顺序与去重",
    },
    {
      id: "e-1-1",
      path: "src/agents/run_state.py",
      symbol: "_has_provider_items",
      lines: [
        4786,
        4821
      ],
      role: "扫描状态中的提供方条目和暂停原因以判断版本能力"
    },
    {
      id: "e-1-2",
      path: "tests/test_persistent_reasoning.py",
      symbol: "test_custom_adapter_continues_after_progress",
      lines: [
        127,
        144
      ],
      role: "自定义模型先报进度再回答，验证同一运行继续请求"
    },
    {
      id: "e-1-3",
      path: "src/agents/run_state.py",
      symbol: "checkpoint_reason",
      lines: [
        1144,
        1156
      ],
      role: "从待继续步骤读取暂停原因，并判断是否还有轮次额度"
    },
    {
      id: "e-1-4",
      path: "tests/test_persistent_reasoning.py",
      symbol: "test_checkpoint_is_a_normal_result_and_resumes_once",
      lines: [
        268,
        301
      ],
      role: "检查 yield 可序列化、无审批且跨运行只续一次"
    },
    {
      id: "e-2-1",
      path: "src/agents/run_internal/session_persistence.py",
      commitSha: "04e7ca0974d168efd4a88443931fbaede2aa8cf7",
      symbol: "_DeadlineRenewal",
      lines: [
        219,
        308
      ],
      role: "将续期绑定到已检查输入，并识别失败后缺失输出的已执行调用"
    },
    {
      id: "e-2-2",
      path: "tests/test_persistent_reasoning.py",
      commitSha: "04e7ca0974d168efd4a88443931fbaede2aa8cf7",
      symbol: "test_cancelled_renewal_append_is_saved_once_across_workers",
      lines: [
        1194,
        1229
      ],
      role: "在续期追加时取消并跨运行恢复，核对模型和会话各见一次续期"
    },
    {
      id: "e-2-3",
      path: "src/agents/run_internal/turn_preparation.py",
      commitSha: "d5880694c1e9abc9879ed9c833ac7908950a34e1",
      symbol: "RenewalWorker",
      lines: [
        160,
        201
      ],
      role: "保存所校验的模型适配器，执行已批准工具前验证选择仍一致"
    },
    {
      id: "e-2-4",
      path: "tests/test_persistent_reasoning.py",
      commitSha: "d5880694c1e9abc9879ed9c833ac7908950a34e1",
      symbol: "test_approved_renewal_uses_the_checked_worker",
      lines: [
        3129,
        3206
      ],
      role: "更换恢复模型或遇到不兼容适配器时拒绝，保留续期输入及轮次"
    },
    {
      id: "e-2-5",
      path: "src/agents/run_internal/session_persistence.py",
      commitSha: "850df2dc6112514f7373c058d9d036c57e55c12d",
      symbol: "confirm",
      lines: [
        358,
        409
      ],
      role: "将续期身份随待对账写入发布，并先处理未确认会话追加"
    },
    {
      id: "e-3-1",
      path: "tests/test_persistent_reasoning.py",
      symbol: "test_failed_stream_checkpoint_write_is_a_failure_not_a_pause",
      lines: [
        478,
        514
      ],
      role: "流式保存失败返回失败态，不公开可用的暂停原因"
    },
    {
      id: "e-3-2",
      path: "src/agents/run_internal/run_loop.py",
      commitSha: "8dd7314115148304a294c4597619f4549539d092",
      symbol: "_complete_stream_interruption",
      lines: [
        428,
        441
      ],
      role: "将审批列表和暂停原因发布到流结果，再放入完成信号"
    },
    {
      id: "e-3-3",
      path: "tests/test_cancel_streaming.py",
      commitSha: "8dd7314115148304a294c4597619f4549539d092",
      symbol: "test_consumer_cancellation_at_terminal_wait_propagates",
      lines: [
        641,
        715
      ],
      role: "消费者在终端等待中取消时传播取消并完成清理"
    }
  ],
  sections: [
    {
      heading: "把暂停原因记入下一步",
      body: [
        "`RunState.checkpoint_reason` 只从 `NextStepRunAgain` 读原因。夹具首轮得到 `yield`、无最终文本也无工具审批，序列化为支持 provider 项的 1.29。恢复后下一次模型调用完成结果，原因清空。另一测试给支持继续的自定义 adapter 模拟进度事件，两次调用正常产出，展示非终局模型响应可以在原运行中继续。",
        "同一供应商的 SSE 和 WebSocket 还有一组端到端格式夹具。终帧缺少加密内容、只含部分条目或只收了 commentary 的 done 消息时，从被接受的条目重建原顺序且各保留一次。若终帧与已完成事件的条目身份或内容冲突，则抛模型行为错误，回归没有把冲突帧当成可恢复状态。"
      ],
      evidence: [
        "e-1-1",
        "e-1-2",
        "e-1-3",
        "e-1-4",
        "partial-terminal"
      ]
    },
    {
      heading: "续约归属一次被审过的输入",
      body: [
        "`_DeadlineRenewal` 绑定输入 occurrence。恢复前存储入队可带发布过的续期 ID。在取消已经进入写入的续期后再次载入，夹具确认续约在 session 和后发模型输入中各一份，新消息仍在 pending。另一提交的 `RenewalWorker` 记住校验过的 adapter，请求侧身份改动或 provider 能力不符时提前失败，批准过的工具也没有执行。"
      ],
      evidence: [
        "e-2-1",
        "e-2-2",
        "e-2-3",
        "e-2-4",
        "e-2-5"
      ]
    },
    {
      heading: "成功输出和检查点发布要等交付条件",
      body: [
        "流式检查点保存失败测试观察失败状态、没有公开 checkpoint reason，换到可读取已保存历史的 session 后续跑。流式结束函数才把公开中断、原因和完成 sentinel 放到结果。终端消费者取消的另一回归让已生成输出停在等待阶段，取消要传播并完成清理。这个回归检查终端消费，无法额外证明存储提交。",
        "另有独立的审批恢复用例在第 3 轮工具输出护栏拒绝时保存状态。已接受的两个输出和审计留在快照，拒绝条目的敏感内容被排除。轮数仍为 3，重试不会重执行已到过的工具。"
      ],
      evidence: [
        "e-3-1",
        "e-3-2",
        "e-3-3",
        "guardrail-budget"
      ]
    }
    ,{"heading":"分别记录存储身份和已送达的工具输出","body":["恢复走本地 Session 时，存储里已有 `rs_history`，调用方和当前运行也可能各带一个 reasoning ID。新快照 1.31 显式记录来自 Session 历史的推理 ID。回归把存储里的条目与下一次请求拆开断言。`omit` 下历史仍留原 ID，下一次请求去掉 Session 和本轮推理的 ID，保留调用方 ID。`preserve` 路径则保留相应的原 ID。连续两次审批后，最终状态不再带历史推理 ID 列表。","另一版本用服务端管理的聊天链模拟模型已在第二次调用收到 `call_a` 的工具输出。执行器保留发出工具输出的标记，所以即使结束 hook 清掉手里的输入列表，立即取消后的原状态和反序列化状态都拒绝恢复，模型调用维持两次。`after_turn` 则等当前轮收完，结束结果为 `done`，最后响应 ID 是 `resp_answer`。"],"evidence":["history-reasoning-wire-id","history-reasoning-second-approval","output-sent-cancel-guard","output-sent-recovery-test"]}
  ],
  verification: {
    input: "模拟模型 yield、续约追加完成后取消、恢复时模型身份变化、流式保存和终端取消，以及 Session 推理 ID 投影、工具输出送达后取消。",
    assertion: "公开暂停状态、消费一次的续期与可接受 adapter 分别有断言。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "多个固定提交。未验证真实 provider 的 deadline 或进程间持久化可靠性。"
  },
  invariants: [
    "`RunState.checkpoint_reason` 只从 `NextStepRunAgain` 读原因。",
    "`_DeadlineRenewal` 绑定输入 occurrence。",
    "流式检查点保存失败测试观察失败状态、没有公开 checkpoint reason，换到可读取已保存历史的 session 后续跑。"
  ],
  engineeringChecklist: [
    "取消续期写入后重新载入快照，按此次发生的 `input_id` 确认模型只收一次。",
    "批准的工具要在确认目标 adapter 和续期后才执行，替换 adapter 验证零副作用。"
  ]
};

export default article;
