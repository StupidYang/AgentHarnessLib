import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentrun-tool-result-model-cut-receipt',
  repo: "Parcha-ai/agentrun",
  repoUrl: "https://github.com/Parcha-ai/agentrun",
  language: "TypeScript",
  subsystem: "evals-observability",
  commitSha: "f62a8c67570a77b21df04c6b33ec0eb02c9d4a31",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "时间线显示了工具输出，模型究竟收到了多少原文？",
  subtitle: "AgentRun 用结构化 `{kept, whole}` 表明模型输入裁剪，避免从界面预览推断",
  domain: '上下文工程',
  mechanisms: ['历史裁剪', '预算分配', '轨迹记录'],
  scenarios: ['上下文超长', '排查运行异常'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "长工具结果还保存在运行历史中，模型请求却只带前缀和一段裁剪提示。判断模型有没有看见后半段时，应读裁剪记录或实际模型请求，不能从时间线展开的内容长度倒推。",
  keyFindings: [
    "桥接层有裁剪时按调用 ID 保存原始长度与保留长度，重开可复用预算记录。",
    "Pi 的第二次裁剪保存第一次的原始长度，保留数不能超过第一次的原文字数。",
    "`kept=0` 表示只出提示也仍是正常的裁剪记录；文本里自行写的裁剪提示不得生成该字段。"
  ],
  sourceFiles: [
    {
      id: "bridge",
      path: "packages/run-adapters/src/process/tools.ts",
      symbol: "boundKey",
      lines: [
        177,
        204
      ],
      role: "到模型的输出被裁剪时写入可恢复日志，已有记录沿用"
    },
    {
      id: "limit",
      path: "packages/run-adapters/src/process/tools.ts",
      symbol: "boundTo",
      lines: [
        480,
        505
      ],
      role: "处理未裁剪、保留少量、完整拒绝和不切断代理对"
    },
    {
      id: "pi",
      path: "packages/serve/src/runner/adapters/pi.ts",
      symbol: "boundPiResult",
      lines: [
        1065,
        1084
      ],
      role: "Pi 二次裁剪握住最早的 whole，避免把裁剪提示计进原文"
    },
    {
      id: "journal",
      path: "packages/serve/src/store-reads/journal.ts",
      symbol: "boundKey",
      lines: [
        177,
        192
      ],
      role: "在非嵌套模型工具结果上读取裁剪记录"
    },
    {
      id: "view",
      path: "packages/serve/src/timeline/timeline.ts",
      symbol: "agentrunResultCut",
      lines: [
        1229,
        1240
      ],
      role: "结果正文、字节数与裁剪证据分别形成字段"
    },
    {
      id: "validator",
      path: "packages/serve/src/timeline/timeline.ts",
      symbol: "resultCut",
      lines: [
        12,
        17
      ],
      role: "只接纳合法、确有减少的结构化计数"
    },
    {
      id: "captured",
      path: "packages/serve/test/timeline-result-cut.test.mjs",
      symbol: "tool_result_size_bytes",
      lines: [
        60,
        103
      ],
      role: "从收到的实际模型请求独立计算保留前缀，覆盖接管及零保留"
    },
    {
      id: "test-controls",
      path: "packages/serve/test/timeline-result-cut.test.mjs",
      symbol: "agentrunResultCut",
      lines: [
        105,
        125
      ],
      role: "二次裁剪保留最初长度、外部文字伪迹负控"
    }
  ],
  sections: [
    {
      heading: "字节大小、原文字符和截断提示各算各的",
      body: [
        "假工具输出长串 `x`。桥接层根据本轮预算和模型窗口决定是否裁剪，并按调用 ID 记录原长、保留长度及配额。重新打开可读回裁剪记录。时间线结果大小用 UTF-8 字节数；裁剪的 `kept` 与 `whole` 来自 JavaScript 字符串长度，单位是 UTF-16 代码单元。供应商的 token 量需要另算。",
        "回归直接从录制的模型请求中数 `x` 前缀，和结果行上的 `kept` 比较。Codex 等样本的可展开正文仍是原始结果，Pi 样本显示模型实际收到的内容。将上下文窗口压到 100，测试要求原文完全不提供，结构化字段仍报告 `kept:0`。"
      ],
      evidence: [
        "bridge",
        "limit",
        "validator",
        "view",
        "captured"
      ]
    },
    {
      heading: "二次裁剪时保留第一个 whole",
      body: [
        "Pi 再次收窄已经截断的文本时，其中有先前生成的裁剪提示。新一轮以原先的 `whole` 为准，`kept` 不超过先前允许的原文长度。单独写在外部工具结果里的 `cut at 5 of ...` 无法生成裁剪字段。脚本内部接收的结果面向脚本，不应冒充模型那一行直接收到的结果。",
        "测试在常见适配器之外还核了替换 runner 读回一次结果。审批行展开时，字段也只属于具体工具结果，避免审批卡片被误解成首条模型结果。"
      ],
      evidence: [
        "pi",
        "test-controls",
        "journal"
      ]
    }
  ],
  verification: {
    input: "录制假模型的长、短、窗口不足、两次 Pi 截断和真实回复里包含裁剪样式文本的场景。",
    assertion: "从实际 payload 独立计数和 `tool_result_cut.kept` 相等；原长度保持，零原文正确记为 0，短文本和假提示无字段。",
    limit: "在固定适配器夹具中由 `x` 的连续前缀计数。未覆盖外部程序自己的裁剪、任意 provider tokenizer 或真实费用。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "`tool_result_cut` 只来自经过校验的结构化裁剪事实，不从结果文字猜测。",
    "二次裁剪的原始长度保持首次 whole，保留量不能增长。"
  ],
  engineeringChecklist: [
    "用可数长前缀比较工具原文、实际模型载荷和时间线长度。",
    "让原文留存量降到 0，再给一条外部输出的假裁剪提示，核字段确实按机制出现。",
    "同一个调用复跑、降窗口、接管三条路径，验证原长度及最多一行工具结果。"
  ]
};

export default teardown;
