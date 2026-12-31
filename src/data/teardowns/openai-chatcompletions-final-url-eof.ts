import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'openai-chatcompletions-final-url-eof',
  repo: "openai/openai-agents-python",
  repoUrl: "https://github.com/openai/openai-agents-python",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "019ed25b050253a9a123420097a04b4270cfc320",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Agents SDK 如何区分流式 EOF 与完整答复",
  subtitle: "按实际响应地址决定是否要收到 Chat Completions 结束标志",
  domain: '模型路由',
  mechanisms: ['终止条件', '协议适配', '流式合并'],
  scenarios: ['流式输出不完整', '判断任务是否完成'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "重试或重定向后连到不同端点，同样的流尾可能代表截断或完成。",
  keyFindings: [
    "`_stream_requires_finish_reason` 以 `stream.response.url` 判断实际官方端点。",
    "官方流缺少 choice 0 的结束原因时会报错，工具参数已经是合法 JSON 也不能据此执行。",
    "响应实际来自兼容端点时可保留纯文本 EOF 完成行为。"
  ],
  sourceFiles: [
    {
      id: "e-1-1",
      path: "src/agents/models/openai_chatcompletions.py",
      symbol: "_stream_requires_finish_reason",
      lines: [
        443,
        454
      ],
      role: "用实际流响应地址选择严格终止规则，无可读 URL 时沿用派发判断"
    },
    {
      id: "e-1-2",
      path: "src/agents/models/openai_chatcompletions.py",
      symbol: "require_finish_reason",
      lines: [
        550,
        587
      ],
      role: "流处理器分别接收地址推导的终止条件与工具缓冲开关"
    },
    {
      id: "e-2-1",
      path: "tests/models/test_chatcompletions_stream_eof.py",
      symbol: "test_official_stream_rejects_eof_before_terminal_choice",
      lines: [
        200,
        285
      ],
      role: "对照直连和重试到官方域，缺终止原因时无完成事件、最终答复和工具执行"
    },
    {
      id: "e-2-2",
      path: "tests/models/test_chatcompletions_stream_eof.py",
      symbol: "test_third_party_stream_preserves_eof_completion",
      lines: [
        380,
        424
      ],
      role: "从官方区域域名重试或重定向到兼容域，仍能靠 EOF 完成纯文本答复"
    },
    {
      id: "early-eof-guard",
      path: "src/agents/models/chatcmpl_stream_handler.py",
      symbol: "missing_finish_reason",
      lines: [1221, 1251],
      role: "缺少结束原因时记录用量后抛错",
    },
    {
      id: "official-terminal-test",
      path: "tests/models/test_chatcompletions_stream_eof.py",
      symbol: "test_official_stream_accepts_terminal_choice_with_usage_trailer",
      lines: [338, 377],
      role: "官方流有结束原因且尾部有 usage 时发布一次完成",
    }
  ],
  sections: [
    {
      heading: "判定已返回的响应地址",
      body: [
        "`_stream_requires_finish_reason` 以 stream.response.url 判断实际响应端点；没有可读 URL 才回退到派发当时的判断。工具调用是否缓冲是单独传给流处理器的选项。处理器在流耗尽时查 choice 0 的 finish_reason，严格路径缺失便保留已知请求用量、抛出 ModelBehaviorError，不能凭工具 JSON 拼完整就发布完成。"
      ],
      evidence: [
        "e-1-1",
        "e-1-2",
        "early-eof-guard"
      ]
    },
    {
      heading: "观察流尾如何影响工具派发",
      body: [
        "第一次发到兼容域返回 429，重试的实际响应来自 eu.api.openai.com。哪怕服务发来的 lookup 参数已经是完整的 {}，没有结束原因时仍然无 output_item.done 或 response.completed、无最终输出、工具调用数为零。缓冲打开和关闭都跑这组夹具。",
        "如果初始发往区域官方域，实际响应经过 307 或重试落在兼容域，同样缺少结束原因的纯文本可以产生 Answer。另一个对照仍使用官方域，补 stop 或 length 以及用量尾部，两种缓冲选项均发布恰好一次完成事件。"
      ],
      evidence: [
        "e-2-1",
        "e-2-2",
        "official-terminal-test"
      ]
    }
  ],
  verification: {
    input: "两种工具缓冲配置，模拟直达、重试及重定向。",
    assertion: "官方流拒绝非法早停，兼容流可按旧行为收尾。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "HTTP 使用模拟传输。兼容域的跨域对照使用纯文本，不能据此推断任意未结束的工具调用都应派发。"
  },
  invariants: [
    "`_stream_requires_finish_reason` 以 `stream.response.url` 判断实际官方端点。",
    "官方流必须有 choice 0 的结束原因，工具增量与完成事件分开。"
  ],
  engineeringChecklist: [
    "跨兼容与官方端点做双向跳转，抓到实际返回 SSE 的 URL。",
    "截断带工具参数的流时查完成事件和工具副作用，分别跑缓冲与直接传递。"
  ]
};

export default article;
