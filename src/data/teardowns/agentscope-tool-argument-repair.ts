import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentscope-tool-argument-repair',
  repo: 'agentscope-ai/agentscope',
  repoUrl: 'https://github.com/agentscope-ai/agentscope',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '082d6006161f543e26e06f962c16387cb8322151',
  analyzedDate: '2026.12',
  sortOrder: 20261215,
  title: 'AgentScope 修好了 JSON，为什么仍然拒绝调用工具？',
  subtitle: '一个逗号混进了温度单位。沿着参数解析、类型校验、权限判断和工具执行追下去。',
  domain: '工具调用',
  mechanisms: ['参数校验', '结果校验'],
  scenarios: ['工具参数或结果异常'],
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner: '模型想调用温度工具，传来 `{"unit": celsius, "count": 3}`。少了一对引号。修复库交回一个字典，字段都在，类型也没错。如果你只看屏幕上的单词，很容易漏掉 celsius 后面多出的逗号和空格。',
  keyFindings: [
    '在本次复现中，直接修复得到的单位是 `"celsius, "`。这依然是合法字符串，单靠类型检查找不出问题。',
    'AgentScope 尝试只给原来出错的词补引号。能够建立对照、结果却和通用修复器不相同时，就拒绝这次修复。',
    '权限检查和实际执行都应使用通过校验的值。原始输出仍需保留，方便排障。',
  ],
  sourceFiles: [
    {
      id: 'reference',
      path: 'src/agentscope/_utils/_common.py',
      symbol: '_bare_value_reference',
      lines: [118, 133],
      role: '给第一个非法裸值加引号，尝试构造完整的对照对象。',
    },
    {
      id: 'compare',
      path: 'src/agentscope/_utils/_common.py',
      symbol: '_json_loads_with_repair',
      lines: [136, 236],
      role: '比对语法修复结果和参考对象，区分类型转换。',
    },
    {
      id: 'dropped',
      path: 'src/agentscope/_utils/_common.py',
      symbol: '_has_dropped_keys',
      lines: [98, 115],
      role: '检查嵌套字段丢失及列表缩短。',
    },
    {
      id: 'validate',
      path: 'src/agentscope/agent/_agent.py',
      symbol: '_check_permission',
      lines: [2678, 2727],
      role: '解析、校验失败时返回，成功才检查权限。',
    },
    {
      id: 'dispatch',
      path: 'src/agentscope/tool/_toolkit.py',
      symbol: '_json_loads_with_repair',
      lines: [296, 319],
      role: '按对应工具的 schema 准备实参。',
    },
    {
      id: 'bad',
      path: 'tests/tool_argument_repair_test.py',
      symbol: 'test_reject_bare_values_that_absorb_separators',
      lines: [95, 106],
      role: '拒绝修复时被串进字段值的分隔符。',
    },
    {
      id: 'good',
      path: 'tests/tool_argument_repair_test.py',
      symbol: 'test_keep_faithful_repairs',
      lines: [124, 151],
      role: '允许保留内容的截断修复和类型转换。',
    },
    {
      id: 'permission',
      path: 'tests/tool_argument_repair_test.py',
      symbol: 'test_repaired_arguments_reach_permission_and_execution',
      lines: [366, 404],
      role: '检查权限输入、实参及原始工具调用记录。',
    },
    {
      id: 'tool-base-dispatch',
      commitSha: 'a6a86d819ff5bee2f62bfec743f529ba8a58ff0d',
      path: 'src/agentscope/tool/_base.py',
      symbol: '_call_from_json',
      lines: [208, 240],
      role: '演进（a6a86d81）：在 JSON 语法修补之后，统一衔接 schema 验证、别名与 Python 类型转换以及中间件链调度。',
    },
    {
      id: 'test-tool-alias-coerce',
      commitSha: 'a6a86d819ff5bee2f62bfec743f529ba8a58ff0d',
      path: 'tests/tool_middleware_test.py',
      symbol: 'test_alias_ownership',
      lines: [337, 385],
      role: '演进（a6a86d81）：验证别名归属、嵌套值转换与校验失败时不进入实际工具执行。',
    },
  ],
  sections: [
    {
      heading: '把单位换个位置，结果就变了',
      body: [
        '在同一套 Python 环境里，我用 `json_repair 0.64.10` 的流式稳定模式处理两条输入。第一条把未加引号的 celsius 放在对象中间。直接修复得到 `{"unit": "celsius, ", "count": 3}`，AgentScope 却抛出了 `ToolJSONDecodeError`。',
        '再把单位放到最后，传入 `{"count": "7", "unit": celsius}`，并给 count 配上整数类型。修复库在无类型约束时返回两个字符串。AgentScope 最终接受了整数 7 和正确的单位。',
        '两条输入都缺引号。为什么一个能用，一个被拒绝？我们可以先把类型转换放在一边，看看修复时有没有额外字符进入原值。',
      ],
      evidence: ['bad', 'good'],
    },
    {
      heading: '只加两个引号，建立一个对照',
      body: [
        '标准 JSON 解析器指出了第一个非法值出现的位置。如果错误类型、词形和后面的分隔符都符合条件，辅助函数只给那个词补一对引号，再尝试解析整个对象。其他部分依然读不通时，就没有这份对照。',
        '第一条输入只补引号得到 `"celsius"`，通用修复却给出了 `"celsius, "`。这让拒绝调用有了可核对的理由。提供了 schema 时，比较阶段还会取一份不应用类型转换的结果，避免把正常的字符串转整数当成语义变化。',
      ],
      evidence: ['reference', 'compare'],
      callout: {
        type: 'warning',
        title: '不能建立对照时会怎样',
        content: '内容停在半个值、多个位置同时损坏，或遇到特定布尔与空值字面量时，未必能建立对照。程序仍可能走普通修复。例如 `{"value": tru` 在这套环境里能修复为字符串 `"tru"`，不能直接把它理解为布尔值。',
      },
    },
    {
      heading: '权限判断看到的 42，工具收到的也是 42 吗',
      body: [
        '主 Agent 先解析并验证参数，成功才调用权限检查。工具执行端也会按工具自己的 schema 准备参数。只测试解析函数返回整数，无法发现两个入口之间的差异。',
        '上游用一个只记录参数的假工具跑通这条链。模型传入字符串 `"42"`，权限检查记录整数 42，工具执行也记录整数 42。最后还要检查原始输入仍然带引号。',
        '还有一类输入本来合法，但经过类型修复后丢了字段或列表尾项。代码会检查嵌套键和数组长度，遇到丢失时保留原对象，让后续校验报告具体问题。',
      ],
      evidence: ['validate', 'dispatch', 'permission', 'dropped'],
    },
    {
      heading: '2026.12 演进（a6a86d81）：修复 JSON 之后，交给工具的是字符串还是有类型的 Python 对象？',
      body: [
        '语法修补只是第一关。提交 `a6a86d81` 在 `src/agentscope/tool/_base.py` 的 `_call_from_json()` 与工具中间件链中补齐了从 JSON 文本到验证、别名映射、Python 类型转换与最终调度的完整分层：模型传入的别名参数与嵌套值会先通过 schema 校验与类型转换，变成目标 Python 类型对象再进入工具函数；任何无效或越界参数都在校验层拦截，绝不进入底层工具执行（`tool_middleware_test.py` L337-385 静态核验，未覆盖全部第三方框架适配与自定义类型）。',
      ],
      evidence: ['tool-base-dispatch', 'test-tool-alias-coerce'],
    },
  ],
  verification: {
    input: '中间和末尾各放一次未加引号的 celsius，再加入字符串整数、半截数组和嵌套缺失字段。',
    assertion: '拒绝夹带分隔符的值。允许示例中的整数类型修复，确保权限输入与工具实参一致、调用原文不变。',
    result: '在上游根目录运行参数修复测试文件，12 个用例和 36 个子用例通过。另比较了 5 组输入在修复库和 AgentScope 中的结果。',
    limit: '结论对应固定提交和 json_repair 0.64.10。工具使用模拟实现，未验证其他提供方和版本。',
    command: 'python -m pytest -q tests/tool_argument_repair_test.py',
  },
  invariants: ['可建立最小对照时，语法修复不能改写字段的实际值。', '权限判断和执行要对同一组参数达成一致。', '拒绝错误输入时应保留原始信息。'],
  codeExcerpts: [
    {
      title: '在相同输入上比较两条路径',
      lang: 'python',
      code: 'from json_repair import repair_json\nfrom agentscope._utils._common import _json_loads_with_repair\nfrom agentscope.exception import ToolJSONDecodeError\n\ntext = \'{"unit": celsius, "count": 3}\'\nfixed = repair_json(text, stream_stable=True, return_objects=True)\nprint(repr(fixed["unit"]))\ntry:\n    print(_json_loads_with_repair(text))\nexcept ToolJSONDecodeError:\n    print("refused")',
      caption: '本站最小例子。用 repr 显示尾部空格，调用的是上游内部函数。',
    },
  ],
  crossRepoCompare: [
    {
      repo: 'UKGovernmentBEIS/inspect_ai',
      approach: '核对选择题答案里第一个字母之后是否还有其他标签。',
      tradeoff: '两者都要保留分隔符附近的信息。工具调用还要核对实参和获准内容是否一致。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.15',
      ref: '082d600',
      url: 'https://github.com/agentscope-ai/agentscope/commit/082d6006161f543e26e06f962c16387cb8322151',
      change: '增加最小修复对照，拒绝把分隔符吸收到裸值中的流式修复。',
    },
    {
      date: '2026.12.16',
      ref: 'a6a86d81',
      url: 'https://github.com/agentscope-ai/agentscope/commit/a6a86d819ff5bee2f62bfec743f529ba8a58ff0d',
      change: '【T-36-E1 演进】在 `tool/_base.py` 补齐语法修补后的验证、别名映射、Python 类型转换与中间件调度分层，无效参数不得进入工具函数（静态核验，未运行 pytest）。',
    },
  ],
  engineeringChecklist: ['把裸值放在首位、中间和末尾各测一次，打印值的完整表示。', '分别断言输入原文、权限参数和工具实际接收值。', '补测没有可靠对照时的行为，以及合法对象经修复后丢字段的情形。'],
  relatedLessonIds: ['tools-and-mcp', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-writing-tools', 'anthropic-claude-code-best-practices'],
};

export default teardown;
