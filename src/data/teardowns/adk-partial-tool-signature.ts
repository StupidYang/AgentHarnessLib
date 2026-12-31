import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'adk-partial-tool-signature',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '671d97114bdfded7ce34af99e0723f841a47d67c',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'Python 函数工具的三道参数契约',
  subtitle: 'Google ADK 对导出 Schema、绑定参数和调用类型的处理',
  domain: '工具调用',
  mechanisms: ['参数校验', '协议适配'],
  scenarios: ['工具参数或结果异常'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '同一个工具经过模型声明、MCP 导出和 Python 调用时，每一层都要明确哪些值由模型填、哪些值可以为空、何时变成原生类型。',
  keyFindings: [
    '绑定参数从声明和运行时入参同时移除，确认回调也只看到公开参数。',
    'MCP 保持顶层参数对象，允许 Schema 定义的嵌套 null 和联合类型。',
    '日期时间在描述里是字符串，另有版本在进入 Python 参数前按类型注解转换。',
  ],
  sourceFiles: [
    {
      id: 'prepare',
      path: 'src/google/adk/tools/function_tool.py',
      symbol: '_prepare_invocation_args',
      lines: [396, 405],
      role: '过滤已经绑定的关键字',
    },
    {
      id: 'partial',
      path: 'tests/unittests/tools/test_function_tool.py',
      symbol: 'test_partial_keyword_arguments_are_not_exposed_to_the_model',
      lines: [2989, 3026],
      role: '双声明路径与运行时测试',
    },
    {
      id: 'export',
      path: 'src/google/adk/tools/mcp_tool/conversion_utils.py',
      symbol: 'adk_to_mcp_tool_type',
      lines: [50, 99],
      role: '标准化 MCP schema',
      commitSha: '62c207772d13c789eeaf63d9a7058fdcb2f96a28',
    },
    {
      id: 'nullable',
      path: 'tests/unittests/tools/mcp_tool/test_conversion_utils.py',
      symbol: 'test_function_tool_nullable_arguments_remain_valid',
      lines: [45, 93],
      role: 'null 和联合类型导出测试',
      commitSha: '62c207772d13c789eeaf63d9a7058fdcb2f96a28',
    },
    {
      id: 'convert',
      path: 'src/google/adk/utils/_schema_utils.py',
      symbol: '_ISO_8601_TYPES',
      lines: [1015, 1029],
      role: '按 ISO 类型转换或原样传递',
      commitSha: '3a4b783ab83b2f9a549faae62718694ddc9227cc',
    },
    {
      id: 'iso',
      path: 'tests/unittests/tools/test_function_tool.py',
      symbol: 'test_run_async_parses_iso_8601_date_and_time_args',
      lines: [1090, 1154],
      role: 'Python 原生类型调用断言',
      commitSha: '3a4b783ab83b2f9a549faae62718694ddc9227cc',
    },
  ],
  sections: [
    {
      heading: '先划清哪些值能由工具调用者填写',
      body: [
        '固定提交的夹具把 `from_account=alice-checking` 绑定到 `functools.partial`。两条声明生成路径都只暴露 `amount`、`to_account`；工具收到多余的 `from_account` 后也从调用参数中剔除。确认回调看到同样两个公开参数，真正调用使用绑定的账户。',
        '只在 JSON Schema 隐藏字段会让标准客户端少填一个值。框架的运行时过滤还要兜住提前升级与能传额外字段的调用方，否则同一工具会产生两套参数所有权。',
      ],
      evidence: ['prepare', 'partial'],
    },
    {
      heading: 'MCP 导出保留函数允许表达的值',
      body: [
        '独立的 Schema 导出版本把 `FunctionTool` 导成 MCP 工具时，根参数要求是对象，根上的 nullable 被移去。子项里 `query: str | None` 和 `related_queries: list[str | None]` 仍允许空值，嵌套列表里的数字会被拒绝。另一组验证 `str | int` 的两种值都能传递，缺失必填项与显式填 null 均不能通过。',
      ],
      evidence: ['export', 'nullable'],
    },
    {
      heading: '字符串到 Python 对象放在执行入口',
      body: [
        '日期转换的独立版本把 `datetime` 和 `date` 声明为带格式的字符串，在执行前用对应 `TypeAdapter` 解析 ISO 8601。成功时 Python 函数得到带时区的 datetime、date、time 和 timedelta。无效输入用例证明原值 `next tuesday` 仍到达函数，日志另记解析失败。强类型声明本身不会在这条执行链把非法日期挡在工具外。',
      ],
      evidence: ['convert', 'iso'],
    },
  ],
  verification: {
    input: '固定来源账户、允许嵌套 null 的查询函数，以及有时区日期和 ISO 时长的工具输入。',
    assertion: '调用方只控制声明字段；MCP 声明接受合法的子项 null 并拒绝错误类型；执行入口将合法 ISO 字符串转成原生日期类型。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核对两种声明模式的绑定测试、MCP JSON Schema 校验与 ISO 参数调用结果。',
    limit: '三个证据组来自对应提交，各自核验自己的路径。未运行真实模型与 MCP 客户端联调。',
  },
  invariants: ['声明和执行各自保护工具参数的所有权。', '根对象约束、字段可空性和原生类型转换分别在各自的协议边界落实。'],
  engineeringChecklist: [
    '用一条带额外固定字段的调用验证声明、确认回调、实际函数三者一致。',
    '对 MCP 对象根、嵌套 null 和联合类型分别造合法与非法样例。',
    '核看有效及错误的时区字符串进入实际 Python 函数前后的观测。',
  ],
};

export default teardown;
