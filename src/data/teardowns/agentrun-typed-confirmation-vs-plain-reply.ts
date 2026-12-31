import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentrun-typed-confirmation-vs-plain-reply',
  repo: "Parcha-ai/agentrun",
  repoUrl: "https://github.com/Parcha-ai/agentrun",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "9f3254c9ef5dc06e1cccee600e7f5c800cb01ee4",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "用户回复“是”，AgentRun 会把它记为设备确认吗？",
  subtitle: "设备回执与纯文本经过不同校验和投影",
  domain: '权限与审批',
  mechanisms: ['身份绑定', '参数校验', '人工审批'],
  scenarios: ['限制操作权限', '审批后继续执行'],
  difficulty: "进阶",
  readMinutes: 4,
  oneLiner: "Agent 可以从旧客户端收到「是」，也可以收到设备应用上报的结构化确认。两个输入都进入对话，只有通过校验的回执会生成确认记录。",
  keyFindings: [
    '用户输入的文字可以与按钮文案完全相同，仍然不能生成应用确认回执。',
    '回执要匹配当前待答的问题。另一道题、另一类工具授权都不能复用。',
    '未确认说明只加在模型读取的内容中，用户原话和学习记录保持原样。',
  ],
  sourceFiles: [
    {
      id: "kind",
      path: "packages/serve/src/device-kinds/confirm.ts",
      symbol: "export const confirm",
      lines: [
        6,
        26
      ],
      role: "设备回执仅接收 yes 为 true 和格式合规的时间，纯文字肯定产生未确认说明。"
    },
    {
      id: "first-test",
      path: "packages/serve/test/device-answers.test.mjs",
      symbol: "a yes in words to a question that wants confirm",
      lines: [
        746,
        791
      ],
      role: "肯定文字和仿回执文字都归为未确认，带有效 given 的答复不附未确认提示。"
    },
    {
      id: "pending",
      path: "packages/serve/src/question-answers.ts",
      symbol: "validateAnswers",
      lines: [
        69,
        91
      ],
      role: "仅接收绑定到仍在等待的同一道题的回答，并按所需设备类型校验 given 的结构。",
      commitSha: "2140e1f8b3bc236b62d34a518e06411e2daa62a7"
    },
    {
      id: "projection",
      path: "packages/serve/src/question-answers.ts",
      symbol: "plainOtherwise",
      lines: [
        99,
        148
      ],
      role: "只有结构化设备回执生成 Given 行，原始文字单独引用，缺少回执时由服务端生成未确认提示。",
      commitSha: "2140e1f8b3bc236b62d34a518e06411e2daa62a7"
    },
    {
      id: "projections-test",
      path: "packages/serve/test/device-answers.test.mjs",
      symbol: "learning keeps their words alone",
      lines: [
        947,
        990
      ],
      role: "普通客户端送来的肯定只在模型所读文本里附未确认提示，用户消息与学习记录保留原文。",
      commitSha: "2140e1f8b3bc236b62d34a518e06411e2daa62a7"
    }
  ],
  sections: [
    {
      heading: "先核实回执对应哪一道仍在等待的问题",
      body: [
        "`confirm` 的 `given` 只接收 `yes: true` 和一个符合格式的 `at`。应用声明在本机解锁后取得回执，服务端校验上报结构。页面已经推进到下一道题，或者 run 在等另一个工具审批时，`validateAnswers` 直接拒绝旧回执。",
        "回执只覆盖问题写出的操作。设备解锁由上报应用声明，服务端无法据此确定具体人的身份。工具审批仍由独立通道处理。"
      ],
      evidence: [
        "kind",
        "pending"
      ]
    },
    {
      heading: "模型读到的来源来自服务端",
      body: [
        "`answerText` 只有在 `given` 存在时生成 `Given:`。自然语言进带引号的 `Text:`，由服务端附加 `Not confirmed`。即使用户打出的内容长得像应用回执，来源依然按结构化字段判断。",
        "客户端只有普通消息接口时，`plainOtherwise` 也生成对应说明。相同原因可合并，避免向模型复述多次。"
      ],
      evidence: [
        "first-test",
        "projection"
      ]
    },
    {
      heading: "同一答复核对三处记录",
      body: [
        "回归分别读 provider 输入、用户消息行和供学习的命令记录。在纯文本输入中，模型读到未确认提示，用户与学习记录仍是原话。合法回执旁边即使另附文字，也只按回执本身判断。"
      ],
      evidence: [
        "projection",
        "projections-test"
      ]
    }
  ],
  verification: {
    input: "向等待 `confirm` 的问题发送合规回执、结构化文本与旧客户端的普通回复。再尝试回复已换掉的问题。",
    assertion: "核对模型输入的确认行、原始用户消息和学习记录。纯文本只有服务端附加的未确认提示，合法回执可生成 `Given:`。",
    limit: "核对了静态实现和回归断言，未运行上游测试或手机锁屏。服务端依赖应用所声明的本地检查。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "结构化回执必须绑定仍在等待的问题。",
    "服务端生成的来源字段与用户原文分别呈现。"
  ],
  engineeringChecklist: [
    "给同一个 confirm 问题分别发送回执和自然语言肯定，读取模型请求。",
    "重复提交上一道题的回执，验证新问题保留。",
    "比对用户消息记录和学习投影中的原话。"
  ]
};

export default teardown;
