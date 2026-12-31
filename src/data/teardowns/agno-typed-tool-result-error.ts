import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agno-typed-tool-result-error',
  repo: 'agno-agi/agno',
  repoUrl: 'https://github.com/agno-agi/agno',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '37773b489cf242333176eab145b486e10df21f99',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'Agno 工具返回“等会再试”，为什么第三次才命中缓存？',
  subtitle: '区分工具返回的业务失败与运行时抛异常。',
  domain: '工具调用',
  mechanisms: ['缓存复用', '结果校验'],
  scenarios: ['工具参数或结果异常', '控制调用成本'],
  difficulty: '入门',
  readMinutes: 4,
  oneLiner: '同参调用同一个工具三次。第一次正常返回带 is_error 的结果，第二次真正成功，第三次收到相同成功内容。工具函数只执行了两次。',
  keyFindings: [
    '工具返回 is_error 时，调用状态显式为 failure。',
    '预期业务失败不写缓存，已有错误缓存也会被拒绝。',
    '是否自动操作由实际调用分支决定，不能从“try later”文字推断重试。',
  ],
  sourceFiles: [
    {
      id: 'status',
      path: 'libs/agno/agno/tools/function.py',
      symbol: '_execution_result',
      lines: [2749, 2760],
      role: '转换工具类型化错误为调用失败状态。',
    },
    {
      id: 'cache-read',
      path: 'libs/agno/agno/tools/function.py',
      symbol: '_StaleCacheEntry',
      lines: [2228, 2244],
      role: '拒绝缓存中携带 is_error 的结果。',
    },
    {
      id: 'cache-write',
      path: 'libs/agno/agno/tools/function.py',
      symbol: '_save_to_cache',
      lines: [2258, 2284],
      role: '保存合法工具结果时排除 is_error。',
    },
    {
      id: 'tests',
      path: 'libs/agno/tests/unit/tools/test_functions.py',
      symbol: 'test_tool_error_is_not_cached_or_retried',
      lines: [4788, 4816],
      role: '同步、异步重复同参数只执行两次。',
    },
  ],
  sections: [
    {
      heading: '返回值并没有异常，也可以表示失败',
      body: [
        '假工具第一次返回 `ToolResult(content=\'try later\', is_error=True)`。调用层读取标识，把状态写为 failure，并向外提供原错误说明。测试在这次请求结束后核到仅一次函数调用，因此当前调用没有自动重做。',
        '连续再执行两次同参调用，两次均返回成功，但工具的总调用次数变为二。于是第二次调用确实到达工具体，第三次才复用成功结果。',
      ],
      evidence: ['status', 'tests'],
    },
    {
      heading: '同时守住缓存入口和读取路径',
      body: [
        '缓存写入分支拒绝错误对象，读取路径也把此前遗留的错误对象当作不可复用项。否则一笔临时失败可能变成对后续相同输入的固定回答。',
        '实际工程中还需要分别检查返回错误对象、直接抛异常和上层调度器的重试。此用例能确定工具调用与文件缓存之间的交互，无法说明模型收到失败后是否会自主另发一个请求。',
      ],
      evidence: ['cache-read', 'cache-write', 'tests'],
    },
  ],
  verification: {
    input: '同步、异步分别三次执行同参数 save，脚本首调标错、后续返回 ok。',
    assertion: '第一轮错误文本可见且计数一，随后两次成功且总执行次数二。',
    result: '仅静态核对固定版本实现和回归断言，未执行 pytest。',
    limit: '测试只覆盖 FunctionCall 和本地缓存，未运行真实模型、调度重试或外部工具服务。',
  },
  invariants: [
    '业务结果失败不会成为可复用的成功缓存。',
  ],
  engineeringChecklist: [
    '记录工具体计数和返回状态，区别首次调用内部重试与下一次显式工具调用。',
    '预存错误型缓存后重复同调用，验证会进入真实工具路径。',
  ],
};

export default teardown;
