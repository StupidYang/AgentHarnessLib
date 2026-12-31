import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'pydantic-native-tool-history-portability',
  repo: "pydantic/pydantic-ai",
  repoUrl: "https://github.com/pydantic/pydantic-ai",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "dd9d9d0c98e49c02d0f71e752978ede3a7ebeba5",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Pydantic AI 怎样跨模型厂商携带原生工具历史",
  subtitle: "把旧提供商原生搜索拆成可传输的历史调用和结果",
  domain: '模型路由',
  mechanisms: ['协议适配', '调用配对', '事件重放'],
  scenarios: ['模型选择与切换', '历史重复或丢失'],
  difficulty: "进阶",
  readMinutes: 4,
  oneLiner: "从 OpenAI 切到 Bedrock Nova 时，旧 `web_search` 仍需要以目标模型能读懂的格式出现在请求里。",
  keyFindings: [
    "转换把原生调用和结果放进函数工具历史，已存在的普通工具调用留到最后一段。",
    "缺调用或缺结果时由转换器补齐结构，结果缺失仍明确记录。",
    "Temporal 活动通过序列化边界后只为该历史调用声明占位工具。"
  ],
  sourceFiles: [
    {
      id: "pick",
      path: "pydantic_ai_slim/pydantic_ai/_native_tool_history.py",
      symbol: "native_tool_parts_as_tool_calls",
      lines: [
        251,
        284
      ],
      role: "选择需要转换的原生工具片段，保留无需转换的响应"
    },
    {
      id: "split",
      path: "pydantic_ai_slim/pydantic_ai/_native_tool_history.py",
      symbol: "_ResponseSplit",
      lines: [
        288,
        366
      ],
      role: "按调用与返回的配对关系切分消息，补全只有结果或只有调用的历史"
    },
    {
      id: "wire",
      path: "tests/durable_exec/temporal/test_model_and_serialization.py",
      symbol: "test_temporal_request_activity_declares_stubs_for_another_providers_native_tool_calls",
      lines: [
        2587,
        2672
      ],
      role: "跨 Temporal 序列化后拦截发送前的请求，检查历史搜索工具的声明"
    }
  ],
  sections: [
    {
      heading: "把原生响应拆成配对消息",
      body: [
        "`native_tool_parts_as_tool_calls` 挑选要转换的原生片段，按响应顺序交给 `_ResponseSplit`。每段先写模型工具调用，再跟一个工具结果请求。原普通工具调用的真实结果在旧响应之后的请求中，因而它们留在最后一段。原生结果独存时先补一个同 ID 的合成调用。调用独存时则写入无结果记录。",
        "例如一条响应依次包含文字 A、一次搜索、文字 B、另一次搜索。拆开后，先给出 A 和第一次调用，接上它的结果，再出现 B 和第二次调用及结果。若两个原生调用紧邻，中间没有普通文字，就可以共享一对响应和请求。这个差别决定了下一家模型看到文字 B 时，能否知道第一次搜索已经结束。"
      ],
      evidence: [
        "pick",
        "split"
      ]
    },
    {
      heading: "切到 Nova 后，历史中的搜索工具还能调用吗？",
      body: [
        "回归先让目标模型准备含 OpenAI 原生搜索的历史，再把 `_RequestParams` 做一轮序列化与校验。传过去的历史调用是 `ToolCallPart`。测试截获 Bedrock 活动准备发送的请求体，验证 `toolConfig` 为历史用的 `web_search` 声明占位描述。声明里的参数是空属性对象，描述明确指出本轮不可用。这样，即使历史里有 `toolUse`，也不会把上一家提供的原生搜索误当作本轮可执行的服务。测试从发包前取证，没有请求真实 Nova。"
      ],
      evidence: [
        "wire"
      ]
    }
  ],
  verification: {
    input: "OpenAI 的原生搜索调用和返回，经过 Bedrock Nova 消息准备与 Temporal 请求参数转换。",
    assertion: "传输后历史元素是普通 `ToolCallPart`，Bedrock 请求体声明历史占位工具。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "活动测试用假网络，不证明真实 Bedrock 接受所有历史形状，也没有实际执行搜索。"
  },
  invariants: [
    "一个转换后的调用配一个历史返回。",
    "目标提供商的能力声明区分历史占位与可执行工具。"
  ],
  engineeringChecklist: [
    "覆盖原生调用独存和返回独存。",
    "在活动网络发送之前抓取目标 provider 的工具配置。"
  ]
};

export default article;
