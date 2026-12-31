import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'openai-agents-skill-read-vs-delivery-trace',
  repo: "openai/openai-agents-python",
  repoUrl: "https://github.com/openai/openai-agents-python",
  language: "Python",
  subsystem: "evals-observability",
  commitSha: "1df99d59a655625b93b5a55336d5e22e10270652",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "Skill 工具已经读完，哪一轮才能记为送达模型？",
  subtitle: "在输入过滤之后，按调用 ID 与内容指纹核对派发",
  domain: '可观测性',
  mechanisms: ['轨迹记录', '调用配对', '结果校验'],
  scenarios: ['排查运行异常'],
  difficulty: "进阶",
  readMinutes: 7,
  oneLiner: "假模型第一轮要求读退款规则，工具成功返回原文。输入过滤器把第二轮中的结果替换成一段不同文本，第三轮回放时才带上原文。SDK 的技能 trace 只把这次读取归到第三轮。",
  keyFindings: [
    "读工具输出当场只登记调用 ID 和内容指纹，运行停止时可能始终没有模型派发。",
    "下一请求中同一调用的结果内容必须匹配，结构化文本作用相同。",
    "turn trace 可以暴露送达方式而隐藏名称，嵌套运行的相同调用 ID 分开记账。"
  ],
  sourceFiles: [
    {
      id: "match-result",
      path: "src/agents/skills/_tracing.py",
      symbol: "_matches_document",
      lines: [
        42,
        63
      ],
      role: "对比原文指纹并登记待匹配项"
    },
    {
      id: "dispatch",
      path: "src/agents/skills/_tracing.py",
      symbol: "trace_skill_delivery",
      lines: [
        71,
        103
      ],
      role: "归因到当前 turn 且仅记第一次全文匹配"
    },
    {
      id: "late-or-stopped",
      path: "tests/skills/test_scoped_skills.py",
      symbol: "test_first_delivery_after_structuring_a_tool_result",
      lines: [
        349,
        385
      ],
      role: "结构化文本、延迟归因和工具结束的断言"
    },
    {
      id: "scoped",
      path: "src/agents/skills/_tracing.py",
      symbol: "track_skill_deliveries",
      lines: [
        28,
        39
      ],
      role: "按运行建立和回收观察上下文"
    },
    {
      id: "filtered-paths",
      path: "tests/skills/test_scoped_skills.py",
      symbol: "test_trace_only_skills_present_at_dispatch",
      lines: [
        306,
        346
      ],
      role: "核对流式和非流式的真实模拟模型输入及 span"
    },
    {
      id: "scope-and-redaction",
      path: "tests/skills/test_scoped_skills.py",
      symbol: "test_nested_runs_do_not_consume_each_others_reads",
      lines: [
        388,
        444
      ],
      role: "相同调用 ID 的嵌套归属与敏感字段测试"
    }
  ],
  sections: [
    {
      heading: "正文何时进入下一请求",
      body: [
        "运行上下文持有待匹配项，读取成功只记技能名和正文摘要。派发处逐个检查 `function_call_output`，从同一 `call_id` 找待匹配项；字符串或结构化结果内某个 `input_text` 的内容摘要吻合，才把技能归入当轮的 `read_skill`，同时移除该待匹配项。调用 ID 相同但内容被替换时，记录继续等待首次匹配。",
        "上游回归第二个请求把工具输出改成结构化文本。保留原文字时第二轮就出现归因，替换文字时第三轮才归因，因为后者重新带来原输出。另一用例在读取工具后立刻结束，最终输出带整份文档，所有 trace 仍没有模型送达记录。"
      ],
      evidence: [
        "match-result",
        "dispatch",
        "late-or-stopped"
      ]
    },
    {
      heading: "预先选择的技能走 instructions",
      body: [
        "预选技能按当前请求 instructions 是否仍包含登记的片段计算，每次检查之后清理本批登记。读取来源与 instructions 来源分开记。对照流式和非流式回归，过滤器同时替换指令和工具输出时两个 turn 都没有技能字段；保留时首轮只有 instructions，第二轮同时出现两条路径。",
        "每个 run 设置自己的上下文，退出时还原并清除本 run 待匹配项。父子运行即便都使用 `same` 作为调用 ID，也分别归到 inner 和 outer。关闭敏感数据后，路径仍然可统计，名称值写成 `None`。这种观测只说明 SDK 准备派发的请求里带有内容，不能推断模型遵循程度。"
      ],
      evidence: [
        "scoped",
        "filtered-paths",
        "scope-and-redaction"
      ]
    }
  ],
  verification: {
    input: "固定的三轮假模型，第二轮分别给原文、结构化原文或替换正文；另启用停止在工具结果和名称隐藏。",
    assertion: "原文归因到第二轮，替换后原文第一次回放归第三轮，停止在工具结果无送达；名称隐藏但路径仍在。",
    result: "仅静态核对固定版本源码与对应测试断言，未本地执行上游测试。",
    limit: "未验证真实模型效果、网络请求最终接收或第三方 trace 后端的数据收集行为。",
    command: "在上游固定提交的仓库根目录运行 `pytest tests/skills/test_scoped_skills.py`，使用已安装 SDK 测试依赖。"
  },
  invariants: [
    "读取诊断与模型派发是两个可观察事件。",
    "仅对送达检测首次配对成功的 read 归因，带替换内容的相同调用 ID 不消耗待匹配项。"
  ],
  engineeringChecklist: [
    "用过滤器分别替换 instructions 与 read 工具正文，按 model.calls 和 turn.skills 交叉检查。",
    "把工具结束、原文再次出现、嵌套相同 call_id 三种输入加入送达指标验证。"
  ]
};

export default article;
