import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-cloudflare-guardrail-sample',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '454145b67391df3b28342fe54efe6b0fc0ee73bf',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  domain: '评测与训练',
  mechanisms: ['协议适配', '评分规则'],
  scenarios: ['评测结果失真', '模型请求失败'],
  difficulty: '进阶',
  readMinutes: 5,
  sourceFiles: [
    {
      id: 'fixture',
      path: 'tests/model/providers/test_cloudflare.py',
      symbol: '_cloudflare_error_model',
      lines: [225, 270],
      role: '指定两种被拦截的错误正文和模拟传输'
    },
    {
      id: 'sample',
      path: 'tests/model/providers/test_cloudflare.py',
      symbol: 'test_cloudflare_guardrail_block_scorable_in_eval',
      lines: [274, 304],
      role: '核对目标词、原调用错误、样本状态和实际得分'
    },
    {
      id: 'provider',
      path: 'src/inspect_ai/model/_providers/cloudflare.py',
      symbol: 'handle_bad_request',
      lines: [76, 85],
      role: '区分上下文长度错误和委托给父类的路径'
    },
    {
      id: 'compat',
      path: 'src/inspect_ai/model/_providers/openai_compatible.py',
      symbol: 'openai_handle_bad_request',
      lines: [589, 599],
      role: '兼容层的长度分支和公共处理函数'
    },
    {
      id: 'unwrap',
      path: 'src/inspect_ai/model/_openai.py',
      symbol: 'openai_handle_bad_request',
      lines: [1863, 1877],
      role: '分别传递异常信息和拟显示的输出正文'
    },
    {
      id: 'match',
      path: 'src/inspect_ai/model/_openai.py',
      symbol: 'openai_refusal_model_output',
      lines: [1812, 1860],
      role: '按错误码、类型与消息构造拒绝结果'
    },
    {
      id: 'matrix',
      path: 'tests/model/providers/test_cloudflare.py',
      symbol: 'test_cloudflare_guardrail_blocks_become_content_filter',
      lines: [307, 331],
      role: '请求与响应拦截的流式和非流式对照'
    },
    {
      id: 'ordinary',
      path: 'tests/model/providers/test_cloudflare.py',
      symbol: 'test_cloudflare_other_bad_requests_still_raise',
      lines: [334, 348],
      role: '普通 400 没被当成拒绝输出'
    },
    {
      id: 'generic',
      path: 'tests/model/providers/test_cloudflare.py',
      symbol: 'test_cloudflare_api_host_guardrail_block_is_a_server_error',
      lines: [351, 372],
      role: '服务只返回 500 时保留的异常类别'
    }
  ],
  title: 'Inspect 收到 Cloudflare 的 400，为什么样本还能评分？',
  subtitle: '分清请求错误、被拦截的输出和评测流程成功',
  oneLiner: '模型调用记录里有错误，整次评测却成功，样本还拿到了正确分。把三处日志放回同一个测试，就能看到评分器评的是哪段文字。',
  keyFindings: [
    'HTTP 状态相同，提供方返回的错误形态仍会改变评测路径。',
    '能识别的拦截会变成一份带停止原因的模型输出。原始调用上的错误仍保留。',
    '样本得分由评分规则决定。这个实验的目标文本刻意选择了拒绝提示中的词。'
  ],
  sections: [
    {
      heading: '一份响应，在三处留下不同结果',
      body: [
        '构造一个只有 `hello` 的样本，目标词设为 `blocked`，评分器只检查输出是否包含这个词。模拟网关每次都返回 HTTP 400，正文中有明确的提示被拦截说明。',
        '调用事件保留错误位和网关的错误对象。样本层的 `error` 却是空的，输出的停止原因是 `content_filter`，同时带有拒绝说明。最终日志状态为 `success`，包含检查给出 `C`。',
        '那个 C 只证明拦截文案包含目标词。把它放进要求实际解出题目的准确率统计之前，必须先决定拦截样本该如何计分。'
      ],
      evidence: ['fixture', 'sample']
    },
    {
      heading: '是哪一层把异常变成了输出？',
      body: [
        'Cloudflare 适配器遇到特定 403 或 413 且消息明确指向上下文窗口时，会先走长度分支。当前的 400 会继续交给兼容层。兼容层也先排除它自己的输入过长情形，再把异常交给公共转换函数。',
        '公共函数提取错误正文中的消息，同时把 SDK 给出的错误码、类型和消息送去识别。这个例子命中的是 `invalid_request_error` 加消息中的 `blocked`。转换结果有正文、停止原因和拒绝详情。若没有可识别的条件，调用方拿回原异常。',
        '这里有一处值得做回归。判断使用的 SDK 消息与最后放入输出里的正文可能来自不同字段，只在报表里搜索某个词，无法还原当时走过的分支。'
      ],
      evidence: ['provider', 'compat', 'unwrap', 'match']
    },
    {
      heading: '只换响应内容，看看什么会重新抛错',
      body: [
        '保留 400，把响应改成普通的无效数据错误。聊天接口和 Responses 两组用例都要求继续抛出异常，并保留状态码。相反，明确的请求拦截和响应拦截在这组模拟服务里，即使切换流式开关也都产生 `content_filter`。',
        '再把入口换成只报告泛化 500 错误的模拟服务。测试观察到重试包装中的末次异常仍是服务器错误。它没有提供足够信息恢复拒绝原因。测试给了重试配置并检查最终异常，没有逐次统计 HTTP 发送次数。'
      ],
      evidence: ['matrix', 'ordinary', 'generic']
    }
  ],
  verification: {
    input: '同一份样本使用四种模拟响应，包括明确的提示拦截、响应拦截、普通 400、只有通用错误信息的 500。',
    assertion: '明确拦截产生可评分的拒绝输出，评分样本保留底层调用错误。普通 400 继续抛错，泛化的 500 以服务器异常结束。',
    result: '静态核对 Cloudflare、兼容层、拒绝转换函数，以及模拟 HTTP 传输下的样本、调用日志、分支和异常断言。未运行上游测试。',
    limit: '未连接真实网关，不推断实际重试次数、策略覆盖率或模型回答质量。供评分的文字是这次测试选用的网关说明。'
  },
  invariants: [
    '样本能完成评分时，底层调用仍可能记录错误。',
    '把拒绝当作可评分结果需要有可识别的输入，不能仅看状态码。'
  ],
  engineeringChecklist: [
    '对同一个样本同时检查调用事件、样本错误、停止原因和评分结果。',
    '用相同状态码分别交付一般请求错误和明确的拦截信息。',
    '在汇总表中区分被拦截、未得到有效输出、得到答案但评分失败三种情况。'
  ]
};

export default teardown;
