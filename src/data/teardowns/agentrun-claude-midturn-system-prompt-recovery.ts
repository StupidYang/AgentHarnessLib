import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentrun-claude-midturn-system-prompt-recovery',
  repo: "Parcha-ai/agentrun",
  repoUrl: "https://github.com/Parcha-ai/agentrun",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "04e27ec0d136cdfb8f5ae2ca095cf1d4b0641eb5",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "AgentRun 重启后又压缩历史，怎样保住还没拿到结果的工具调用？",
  subtitle: "Claude 的系统提示快照、未决工具恢复说明与 ACP 的整条消息",
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '断点恢复', '幂等与去重'],
  scenarios: ['工具回执丢失', '运行中断后继续'],
  difficulty: "专家",
  readMinutes: 5,
  oneLiner: "测试里的 `pay` 工具收到调用后进程退出，执行记录没留下结果。接手进程压缩了一次历史，又在 `book` 工具执行时中断。下一次模型请求需要同时看到两笔未决调用，还得避免把同一笔算两次。",
  keyFindings: [
    'Claude 在下一次恢复时沿用原系统提示，动态的未决调用说明从执行记录重新生成。',
    '压缩后仍未确认的操作要出现在摘要之后，避免被归入已经完成的历史。',
    '没有原生会话时，ACP 用有限字节容纳历史，按整条消息选择和省略。',
  ],
  sourceFiles: [
    {
      id: "snapshot",
      path: "packages/run-adapters-claude-agent/src/harness.ts",
      symbol: "snapshot: options.systemSnapshot",
      lines: [
        1078,
        1088
      ],
      role: "默认让 Claude Code 保留原生系统提示快照，并在已有会话记录时使用原 ID 恢复。"
    },
    {
      id: "notes",
      path: "packages/run-adapters-claude-agent/src/harness.ts",
      symbol: "lostCallsNote",
      lines: [
        939,
        947
      ],
      role: "压缩前补充摘要生成说明，压缩后只为主会话从记录重建未决调用提示。"
    },
    {
      id: "recovery",
      path: "packages/run-adapters-claude-agent/test/compact-real.test.mjs",
      symbol: "the call with no known outcome",
      lines: [
        68,
        118
      ],
      role: "再次压缩后未决的 pay 只在摘要之后出现一次，再断一次后 pay 和 book 各一次且恢复标记不出现在终端投影。"
    },
    {
      id: "acp-context",
      path: "packages/run-adapters-acp/src/harness.ts",
      symbol: "contextNote(ctx.state()",
      lines: [
        1465,
        1477
      ],
      role: "创建 ACP 新会话时从持久状态生成上下文便笺，在已有未完轮次时选用专门预算并将未交付便笺记为 owed。",
      commitSha: "79e8d839f9adb6ae319f1e12e81a6a9d838a2dbb"
    },
    {
      id: "acp-limit",
      path: "packages/run-adapters-acp/test/state.test.mjs",
      symbol: "bounded whole, in bytes",
      lines: [
        889,
        920
      ],
      role: "多字节历史在便笺预算内保留完整首条与近期消息，逐条计入省略数且不截断字符。",
      commitSha: "79e8d839f9adb6ae319f1e12e81a6a9d838a2dbb"
    },
    {
      id: "acp-long",
      path: "packages/run-adapters-acp/test/state.test.mjs",
      symbol: "a fresh start is told a long first message whole",
      lines: [
        923,
        952
      ],
      role: "无法加载原会话时，假 ACP 新开和接管中断轮次后的请求都完整包含长用户输入一次。",
      commitSha: "79e8d839f9adb6ae319f1e12e81a6a9d838a2dbb"
    }
  ],
  sections: [
    {
      heading: "恢复会话用原生提示快照承载稳定规则",
      body: [
        "Claude adapter 启动 SDK 时，`systemPrompt.snapshot` 默认为真。每次切断后重新生成的未决调用说明不塞回这份固定提示。`PreCompact` 给摘要请求附加说明。摘要接回会话时，`SessionStart` 的 `compact` 钩子从 journal 重读 `lostCallsNote`，把仍未知的结果放在摘要后面。子 Agent 的摘要不会带入主对话未决清单。"
      ],
      evidence: [
        "snapshot",
        "notes"
      ]
    },
    {
      heading: "切两次进程，查看 provider 收到的请求",
      body: [
        "fixture 先让 `pay` 卡住，切断后接手并用大量只读结果触发原生 CLI 压缩，再让 `book` 卡住。第一次恢复请求有一条 `pay` 未知结果。压缩后旧恢复说明不在消息中，`pay` 的一条新说明排列在摘要之后。再次恢复时，`pay` 和 `book` 各出现一条。测试还检查终端投影里没有恢复标记。"
      ],
      evidence: [
        "notes",
        "recovery"
      ]
    },
    {
      heading: "ACP 新会话按整条用户消息组织便笺",
      body: [
        "没有原生 session 可用时，ACP 在 `session/new` 后准备 `contextNote`，已有 open turn 时另给便笺预算。测试填入英语、日语和多码元字符的长历史，验证首条及最新几条完整，其余条目整体省略并计数。另一组用超过旧裁剪长度的首条和中断轮当前输入，分别验证重开与恢复都送出完整原文一次。",
        "这里核对的是 ACP 给本地 Agent 的 prompt 和便笺字节限制。模型所能容纳的上下文仍受自身限制。"
      ],
      evidence: [
        "acp-context",
        "acp-limit",
        "acp-long"
      ]
    }
  ],
  verification: {
    input: "固定 Claude CLI 的假 provider 中途切两次。另一条假 ACP 历史分别输入多字节字符和超长首条与当前轮。",
    assertion: "Claude 检查摘要前后未决调用的位置和出现次数。ACP 检查完整文本、字节预算和被省略计数。",
    limit: "静态核对固定 SHA 的代码和 fixture。未运行 pinned CLI、模型服务或 ACP 测试。Claude fixture 的显式断言聚焦恢复说明，系统提示快照取自实现。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "恢复说明从持久事实重建，保留原调用身份。",
    "用户消息在上下文便笺里的截取单位可观测。"
  ],
  engineeringChecklist: [
    "同时记录摘要请求及摘要后的第一条完整 provider 请求。",
    "进程在两个工具待回包时分别中断，按调用 ID 对照恢复提示。",
    "把多字节历史推到 ACP 便笺预算边界，统计完整保留和省略的条目。"
  ]
};

export default teardown;
