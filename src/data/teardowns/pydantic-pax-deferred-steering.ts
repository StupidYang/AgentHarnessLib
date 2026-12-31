import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'pydantic-pax-deferred-steering',
  repo: "pydantic/pydantic-ai",
  repoUrl: "https://github.com/pydantic/pydantic-ai",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "d7dffe327d9875ee3fcde2d7b37b4db337e80b66",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "PAX 怎么恢复审批暂停时收到的输入",
  subtitle: "暂存 steering、会话取消归属与同伴队列时序",
  domain: '会话与持久化',
  mechanisms: ['检查点', '取消传播', '版本校验'],
  scenarios: ['审批后继续执行', '用户中途打断'],
  difficulty: "专家",
  readMinutes: 6,
  oneLiner: "工具请求暂停等待审批时，紧跟的 steering 应当能从持久化会话中恢复一次。",
  keyFindings: [
    "`PendingDeferred` 记录暂停工具请求及其消息。",
    "`send_message` 看当前 turn 自己的取消操作。",
    "另一提交的会话写入另起任务。"
  ],
  sourceFiles: [
    {
      id: "e-1-1",
      path: "src/pydantic_ai_pax/pydantic_ai_pax/runtime/pending_deferred.py",
      symbol: "EnqueuedMessagesEvent",
      lines: [
        279,
        301
      ],
      role: "同一暂停运行接收排队消息时重存待审批记录和历史"
    },
    {
      id: "e-1-2",
      path: "tests/pax/test_interrupt_batching.py",
      symbol: "test_resuming_a_saved_deferred_pause_sends_the_steering_recorded_at_it",
      lines: [
        1246,
        1319
      ],
      role: "重新载入已保存暂停，验证转向消息随恢复请求只出现一次"
    },
    {
      id: "e-2-1",
      path: "src/pydantic_ai_pax/pydantic_ai_pax/runtime/session_runtime.py",
      commitSha: "21f9e9b2410e14d00268e1af1273cb9e27dfd5f7",
      symbol: "send_message",
      lines: [
        1916,
        1936
      ],
      role: "按当前轮自己的取消状态决定是否唤醒下一轮"
    },
    {
      id: "e-2-2",
      path: "tests/pax/test_interrupts.py",
      commitSha: "21f9e9b2410e14d00268e1af1273cb9e27dfd5f7",
      symbol: "test_interruption_is_about_its_owner_s_operation_not_the_newest",
      lines: [
        95,
        129
      ],
      role: "并发操作各自持有自己的取消状态，旁路命令不会改写轮次归属"
    },
    {
      id: "e-2-3",
      path: "src/pydantic_ai_harness/pydantic_ai_harness/peers/_capability.py",
      commitSha: "60f345c63017ed262750e3c9677d463691fc0ea5",
      symbol: "_receive",
      lines: [
        417,
        460
      ],
      role: "把空闲优先通知暂存，释放接收位置以便紧急通知先送"
    },
    {
      id: "e-2-4",
      path: "tests/harness/peers/test_networks.py",
      commitSha: "60f345c63017ed262750e3c9677d463691fc0ea5",
      symbol: "test_held_when_idle_messages_leave_room_for_asap",
      lines: [
        663,
        700
      ],
      role: "用有限批次证明暂存空闲通知后紧急通知仍可先送"
    },
    {
      id: "e-3-1",
      path: "src/pydantic_ai_pax/pydantic_ai_pax/runtime/session.py",
      commitSha: "1ccf2ec7b809d3c13a7b10590ab68385240ec83f",
      symbol: "_committed",
      lines: [
        2758,
        2792
      ],
      role: "取消时等已开始的持久化结算，保留成功提交的修订号"
    },
    {
      id: "e-3-2",
      path: "tests/pax/test_sessions.py",
      commitSha: "1ccf2ec7b809d3c13a7b10590ab68385240ec83f",
      symbol: "test_esc_while_a_history_replacement_saves_keeps_the_conversation_saveable",
      lines: [
        505,
        558
      ],
      role: "替换历史提交后触发 Esc，验证内存与存储修订号一致且仍可保存"
    }
  ],
  sections: [
    {
      heading: "暂停中的输入更新同一条待办",
      body: [
        "`PendingDeferred` 记录暂停工具请求及其消息。相同 run 的排队消息确认后重存最新历史，恢复时已持久化的 steering 随待审批记录送入下一轮。回归重开会话后发现 `mid` 恰好出现一次，并且保留用户的拒绝。"
      ],
      evidence: [
        "e-1-1",
        "e-1-2"
      ]
    },
    {
      heading: "取消与同伴唤醒看自己的操作",
      body: [
        "`send_message` 看当前 turn 自己的取消操作。如果它已不再接收或正取消，将 peer 数据排到下轮，用户设置了挂起唤醒时保留 queue。另一个提交的 peer 能力在运行中暂存 `when_idle`，继续读取以便 `asap` 先投递，接近结束才排空暂存。"
      ],
      evidence: [
        "e-2-1",
        "e-2-2",
        "e-2-3",
        "e-2-4"
      ]
    },
    {
      heading: "提交成功的修订号可能先于取消到达",
      body: [
        "会话历史替换时的写入另起任务。外层取消时通过 scope 请求停止，等待已进存储线程的提交结束，从结果接回 revision，随后仍向上抛取消。夹具在替换历史提交后按 Esc，断言内存与库 revision 对齐并可保存下一轮。"
      ],
      evidence: [
        "e-3-1",
        "e-3-2"
      ]
    }
  ],
  verification: {
    input: "暂停后的 steering、两种同伴优先级以及提交结束时取消。",
    assertion: "恢复只带一份 steering，紧急同伴先行，取消后仍可正常保存下一轮。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "多提交分别举证，不推断各输入队列共用一个持久化对象。"
  },
  invariants: [
    "`PendingDeferred` 记录暂停工具请求及其消息。",
    "`send_message` 看当前 turn 自己的取消操作。",
    "会话历史替换时的写入另起任务。"
  ],
  engineeringChecklist: [
    "在排空但未正常结束时中断审批会话，重开后检查 steering 文本次数。",
    "同伴消息用短批次读入，验证 `when_idle` 不挤掉同批的 `asap`。"
  ]
};

export default article;
