import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'openai-agents-live-input-queue',
  repo: "openai/openai-agents-python",
  repoUrl: "https://github.com/openai/openai-agents-python",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "e74a6f7b38a534690ebb48394ef95dff280f4f73",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Agents SDK 怎样在当前运行接住新的用户输入",
  subtitle: "steering、追问和真正派发的时序",
  domain: '执行循环',
  mechanisms: ['队列调度', '取消传播', '幂等与去重'],
  scenarios: ['用户中途打断', '运行中断后继续'],
  difficulty: "专家",
  readMinutes: 6,
  oneLiner: "客户端显式交给 `RunInputQueue` 的新输入会根据当前模型请求进度选择改派发或留到下一轮。",
  keyFindings: [
    "`RunConfig` 默认没有输入队列。",
    "另一版本迟到的 steering 可以在模型开始回调提起。",
    "夹具分别卡在准备、检查与 session 写入。"
  ],
  sourceFiles: [
    {
      id: "e-1-1",
      path: "src/agents/run.py",
      symbol: "_prepare_next_input",
      lines: [
        1223,
        1259
      ],
      role: "根据当前轮是否已有答复，选择何时送追问进入准入流程"
    },
    {
      id: "e-1-2",
      path: "tests/test_run_input_queue.py",
      symbol: "test_only_the_configured_run_can_receive_live_input",
      lines: [
        72,
        97
      ],
      role: "未给运行绑定队列时，模型保持原回答且队列未被消费"
    },
    {
      id: "e-1-3",
      path: "tests/test_run_input_queue.py",
      symbol: "test_steering_drops_unread_output_and_retains_completed_work",
      lines: [
        122,
        219
      ],
      role: "转向会抛掉未读旧答复，已完成工具调用和结果仍在历史"
    },
    {
      id: "e-2-1",
      path: "src/agents/run_internal/run_loop.py",
      commitSha: "3c8538c1937d1a5f0455bd96d39e7409d2ed3312",
      symbol: "report_dispatch",
      lines: [
        3182,
        3230
      ],
      role: "先发模型开始回调，再根据适配器能力确认派发并结算用量"
    },
    {
      id: "e-2-2",
      path: "tests/test_agent_run_callbacks.py",
      commitSha: "3c8538c1937d1a5f0455bd96d39e7409d2ed3312",
      symbol: "test_steer_at_model_start_keeps_the_first_turn",
      lines: [
        149,
        174
      ],
      role: "在模型开始回调发转向，断言修正内容只发一次"
    },
    {
      id: "e-3-1",
      path: "tests/test_run_input_queue.py",
      symbol: "test_cancel_during_live_input_preserves_one_message_for_resume",
      lines: [
        2551,
        2625
      ],
      role: "按追问取消点对照队列和会话，再恢复验证只发送一次"
    }
  ],
  sections: [
    {
      heading: "只有绑定到本运行的队列才可消耗",
      body: [
        "`RunConfig` 默认没有输入队列。显式绑定后，`_prepare_next_input` 区分正在计算的首轮与上一答复完成后的新轮，把候选输入送进 `check_pending_input`。回归让未绑定队列收到一条输入，模型保持原回答，队列内容仍在。另一测试 steering 抛弃尚未读取的旧回答，但已执行工具的调用与输出仍保留。"
      ],
      evidence: [
        "e-1-1",
        "e-1-2",
        "e-1-3"
      ]
    },
    {
      heading: "开始回调执行了，派发可能还没发生",
      body: [
        "另一版本迟到的 steering 可以在模型开始回调提起。派发适配器支持报告时按实际派发扣数，其余路径先走开始回调再确认。回归只观察一次模型调用和一个 request，发送的是修正输入。"
      ],
      evidence: [
        "e-2-1",
        "e-2-2"
      ]
    },
    {
      heading: "取消后按写入位置恢复下一条",
      body: [
        "夹具分别卡在准备、检查与 session 写入。已经写入的输入消耗队列名额，其余留在 pending。恢复后模型输入和 session 里都恰好一份 `Later`，已完成首问不会重派发。"
      ],
      evidence: [
        "e-3-1"
      ]
    }
  ],
  verification: {
    input: "未绑定队列、已完成部分工具时 steering、模型开始回调 steering、追问期间取消。",
    assertion: "只消耗绑定输入，已接受的工具和追问保留一次，未派发的尝试不额外计量。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "未使用真实外部模型。追问取消验证使用测试存储。"
  },
  invariants: [
    "`RunConfig` 默认没有输入队列。",
    "另一版本迟到的 steering 可以在模型开始回调提起。",
    "夹具分别卡在准备、检查与 session 写入。"
  ],
  engineeringChecklist: [
    "在派发回调内发 steering 并统计真正触发的模型请求数。",
    "分别在准备、检查和追加时取消，恢复后核对同一追问出现一次。"
  ]
};

export default article;
