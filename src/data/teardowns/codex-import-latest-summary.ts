import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'codex-import-latest-summary',
  repo: "openai/codex",
  repoUrl: "https://github.com/openai/codex",
  language: "Python",
  subsystem: "compaction",
  commitSha: "c0b7c8fdf612027e34882661609362ea20bf42a6",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Codex 导入怎样兼容旧摘要与新压缩检查点",
  subtitle: "匹配已有前缀与重新估算当前窗口",
  domain: '上下文工程',
  mechanisms: ['检查点', '版本校验', '摘要压缩'],
  scenarios: ['运行中断后继续', '上下文超长'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "旧导入把摘要写成普通消息，新导入给同一摘要配压缩检查点。续导需要兼容前缀并按目的历史计量。",
  keyFindings: [
    "`matching_prefix_len` 在来源有已验证检查点时允许旧导入的普通摘要消息。",
    "另一提交对 rollout completion 投影丢弃 MCP 展示用结果和大部分参数，widget 请求账号例外。"
  ],
  sourceFiles: [
    {
      id: "compaction-pending-window",
      path: "codex-rs/external-agent-migration/src/sessions/append_tests.rs",
      symbol: "sync_counts_a_pending_request",
      lines: [80, 97],
      role: "摘要加待答消息构成当前预算",
      commitSha: "c0b7c8fdf612027e34882661609362ea20bf42a6",
    },
    {
      id: "compact-output-marker",
      path: "codex-rs/external-agent-migration/src/sessions/append_tests.rs",
      commitSha: "c0b7c8fdf612027e34882661609362ea20bf42a6",
      symbol: "imported_summary_is_marked_as_compaction_output",
      lines: [47, 76],
      role: "验证导入摘要带压缩输出标记和摘要内容类型",
    },
    {
      id: "e-1-1",
      path: "codex-rs/external-agent-migration/src/sessions/append.rs",
      symbol: "plan_append",
      lines: [
        175,
        195
      ],
      role: "从匹配的前缀求续导起点，并按目标历史重算末尾用量"
    },
    {
      id: "e-1-2",
      path: "codex-rs/external-agent-migration/src/sessions/append.rs",
      symbol: "matching_prefix_len",
      lines: [
        265,
        303
      ],
      role: "校验摘要对应的检查点，同时兼容缺少检查点的旧导入"
    },
    {
      id: "e-1-3",
      path: "codex-rs/external-agent-migration/src/sessions/append_tests.rs",
      symbol: "matches_only_the_original_imported_checkpoint",
      lines: [
        100,
        143
      ],
      role: "断言只接受原检查点，并对照旧导入窗口仍计入较早内容"
    },
    {
      id: "e-2-1",
      path: "codex-rs/rollout/src/model_context.rs",
      commitSha: "77ddaaf11869615f5ac5adcdd829a6bca12fecd8",
      symbol: "project_for_model_context",
      lines: [
        69,
        116
      ],
      role: "读取模型上下文时剥离完成事件的展示字段并保留组件账号"
    },
    {
      id: "e-2-2",
      path: "codex-rs/rollout/src/model_context_tests.rs",
      commitSha: "77ddaaf11869615f5ac5adcdd829a6bca12fecd8",
      symbol: "model_context_omits_only_arguments_and_results_for_non_widget_mcp_calls",
      lines: [
        28,
        49
      ],
      role: "对照长短和失败事件，验证非组件完成事件只丢参数与结果"
    },
    {
      id: "e-2-3",
      path: "codex-rs/rollout/src/model_context_tests.rs",
      commitSha: "77ddaaf11869615f5ac5adcdd829a6bca12fecd8",
      symbol: "model_context_preserves_the_requested_widget_account",
      lines: [
        97,
        111
      ],
      role: "断言组件调用投影仍保留请求的账号"
    }
  ],
  sections: [
    {
      heading: "验证位置后才承认旧表示",
      body: [
        "`matching_prefix_len` 在来源有已验证检查点时允许旧导入的普通摘要消息。目的已有检查点时要求同一位置的替换历史匹配。`plan_append` 只追加未导入后缀并重新计算尾部 TokenCount。旧没有检查点的前缀仍算入窗口。上游测试删掉已写检查点的替换历史就无法续导，另一夹具证明旧窗口额度更大。",
        "新导入的替换历史内，摘要的 `compaction_output` 标记为真，内容类是 `compaction_summary`。保存原始历史仍允许检查导入前缀，模型窗口则由替换历史决定。"
      ],
      evidence: [
        "e-1-1",
        "e-1-2",
        "e-1-3",
        "compact-output-marker"
      ]
    },
    {
      heading: "模型上下文读取另做投影",
      body: [
        "另一提交对 rollout completion 投影丢弃 MCP 展示用结果和大部分参数，widget 请求账号例外。模型响应条目中带给模型的工具数据仍保留。比如来源两次压缩后又接到一条追问，续导仍核验到最近一个已导入检查点，追加缺少的内容；对生成下一轮的预算则使用当前替换历史及其后的消息。上游另有一条含压缩后待答请求的用例，按摘要加追问计量，原来的问题和回答没有占当前窗口。这是单检查点回归，多检查点是用相同边界推导的读者案例。测试对不同大小与失败状态的完成事件检查投影，并单测 widget 账号。"
      ],
      evidence: [
        "compaction-pending-window",
        "e-2-1",
        "e-2-2",
        "e-2-3"
      ]
    }
  ],
  verification: {
    input: "旧摘要历史、新检查点、更改的替换历史，以及普通和 widget 展示事件。",
    assertion: "等价前缀能续导，计量依目的窗口，损坏检查点拒绝。MCP 投影只移除指定字段。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "投影来自另一提交，未运行外部导入 CLI。"
  },
  invariants: [
    "`matching_prefix_len` 在来源有已验证检查点时允许旧导入的普通摘要消息。",
    "另一提交对 rollout completion 投影丢弃 MCP 展示用结果和大部分参数，widget 请求账号例外。"
  ],
  engineeringChecklist: [
    "用无检查点旧历史和带替换历史的同源导入分别续导，核对窗口估值。",
    "MCP 展示行和模型工具响应分开保留，单测 widget 请求账号。"
  ]
};

export default article;
