import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'pydantic-harness-queue-delivery-ack',
  repo: "pydantic/pydantic-ai",
  repoUrl: "https://github.com/pydantic/pydantic-ai",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "88ea0951862ad6ce38f9b4b84e47d0e5e22dfbae",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Pydantic AI 在模型答复后确认后台通知",
  subtitle: "排队、送达模型和结束流式输出各有边界",
  domain: '执行循环',
  mechanisms: ['队列调度', '状态机', '幂等与去重'],
  scenarios: ['消息投递失败', '运行中断后继续'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "后台 Shell 作业报告已排进当前运行，模型调用却失败时，所有者还需要能在同一会话的下次运行重投。",
  keyFindings: [
    "关闭运行队列后，后续报告留给原所有者。",
    "模型响应完成后才确认本次注入的内容，失败保留下一轮重投机会。",
    "另一提交为流式文本区分输出承诺前已经排队的内容和承诺后入队的内容。"
  ],
  sourceFiles: [
    {
      id: "first-token-cancel",
      path: "tests/harness/shell/test_background_observation.py",
      symbol: "test_notice_a_run_cancelled_before_the_first_token",
      lines: [1298, 1383],
      role: "首 token 前取消时通知仍等待重投",
    },
    {
      id: "later-tool-failure",
      path: "tests/harness/shell/test_background_observation.py",
      symbol: "test_a_notice_the_model_answered_is_delivered",
      lines: [1550, 1573],
      role: "模型已经答复后的工具失败不使报告回队",
    },
    {
      id: "delivery",
      path: "src/pydantic_ai_harness/pydantic_ai_harness/_report_delivery.py",
      symbol: "answers_request",
      lines: [
        17,
        45
      ],
      role: "识别开放队列与模型答复确认点，覆盖流式最终节点"
    },
    {
      id: "requeue",
      path: "tests/harness/shell/test_background_observation.py",
      symbol: "test_in_flight_edge_cases_and_structured_settlement",
      lines: [
        1574,
        1616
      ],
      role: "模型异常后保留通知，下一轮收到同一作业通知并清空等待状态"
    },
    {
      id: "cut",
      path: "pydantic_ai_slim/pydantic_ai/agent/abstract.py",
      commitSha: "33cbcd6889cd3a2c8ee472f227301abdaa0e6cb7",
      symbol: "_text_waits_for_queued",
      lines: [
        434,
        475
      ],
      role: "根据输出类型和已排队内容决定是否推迟结束流式请求"
    },
    {
      id: "late",
      path: "tests/test_capability_pending_messages.py",
      commitSha: "33cbcd6889cd3a2c8ee472f227301abdaa0e6cb7",
      symbol: "test_run_stream_leaves_content_queued_after_it_committed_a_text_output",
      lines: [
        795,
        815
      ],
      role: "断言文本已经承诺后流末尾不发送新入队内容"
    }
  ],
  sections: [
    {
      heading: "报告的确认点随模型节点推进",
      body: [
        "`enqueue_while_open` 返回入队 ID，遇到运行队列关闭则返回空值。后台通知所有者可以继续保存它。请求确认点是完成模型节点，覆盖 `after_model_request` 已接受模型结果。普通流式运行跳过该节点的结束钩子，由 `SetFinalResult` 补足确认点。调用方起始历史已有该内容时可以直接确认。",
        "测试让模拟模型首次抛错，通知仍在 `conv-a` 等待；第二次运行收到指定作业 ID，等待状态才变空。首个 token 前取消也有独立用例，已经准备的请求里可以找到通知，但响应为 interrupted 且没有任何 part，作业仍在等下次发送。另一侧对照是模型已经答复而后续工具失败，确认点已经通过，作业报告无需再投。"
      ],
      evidence: [
        "delivery",
        "first-token-cancel",
        "later-tool-failure",
        "requeue"
      ]
    },
    {
      heading: "已承诺的流式文本有自己的时序",
      body: [
        "另一固定提交在 `FinalResultEvent` 时分类。已经排队的普通文本可继续走运行末尾排空，且通过持久执行补丁保护旧回放语义。最终文本已承诺后才到达的内容留在队列，当前模型请求不会再带上它。回归检查当前输出是 `part1 part2`，模型观测仍是两次 `Hello`，同时没有已送达的入队事件。"
      ],
      evidence: [
        "cut",
        "late"
      ]
    }
  ],
  verification: {
    input: "模型故障或首 token 前取消后在同一会话重跑，另设模型答复后工具失败。普通流式输入对照在最终文本承诺后才入队。",
    assertion: "前者重收通知并清空等待状态，后者不在当前运行交付通知。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "假模型覆盖进程内的消费时机，未观察进程崩溃及持久所有者的外部原子性。"
  },
  invariants: [
    "尝试入队和消费确认分别记录。",
    "流式输出承诺影响当前运行还有没有收件窗口。"
  ],
  engineeringChecklist: [
    "给排队、模型确认和历史已有副本各留可观察状态。",
    "复现请求抛错与最终文本承诺后到达两条路径。"
  ]
};

export default article;
