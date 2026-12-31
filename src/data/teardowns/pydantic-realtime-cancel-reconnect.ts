import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'pydantic-realtime-cancel-reconnect',
  repo: "pydantic/pydantic-ai",
  repoUrl: "https://github.com/pydantic/pydantic-ai",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "ca2f0015bdc2d6abeba5b8bc3878d37210b50e0c",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Pydantic AI 重连时怎样判断实时响应是否需重发",
  subtitle: "被打断的响应有队列身份，也可被撤回",
  domain: 'MCP与外部协议',
  mechanisms: ['断线重连', '取消传播', '队列调度'],
  scenarios: ['用户中途打断', '流式输出不完整'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "旧 WebSocket 掉线时，在途响应请求只有在仍有发送者时才重排。",
  keyFindings: [
    "`_defer_request_in_flight` 取走旧记录，再检查用户插话的标志与撤回的输入序列。",
    "回归在 `response.create` 发送已经开始、发送仍阻塞时取消发起者，随后让客户端接上新套接字。新连接报告 `state_restored=False`，发送帧里只有 `session.update`。如果仅凭「旧连接未确认」重发，此处就会多出一条 `response.create`，让已离开的调用者仍有一次模型响应。旁边的可重发判断来自源码，这条用例隔离的是取消分支。"
  ],
  sourceFiles: [
    {
      id: "e-1-1",
      path: "pydantic_ai_slim/pydantic_ai/realtime/openai.py",
      symbol: "_defer_request_in_flight",
      lines: [
        1579,
        1604
      ],
      role: "旧连接掉线后只把未被插话中断或撤回的响应重新入队"
    },
    {
      id: "e-2-1",
      path: "tests/realtime/test_openai.py",
      symbol: "test_a_response_request_the_caller_cancelled_is_not_asked_for_again",
      lines: [
        5321,
        5354
      ],
      role: "发送阻塞时取消调用者，验证新连接只发会话配置"
    }
  ],
  sections: [
    {
      heading: "重连处理旧在途记录",
      body: [
        "设旧连接已经在处理一次响应，用户又提交新的文字请求。接着连接断开，本地尚未收到新请求自己的 `response.created`。SDK 得区分仍有人在等待的请求与已被撤回的请求。`_defer_request_in_flight` 取走旧记录，只有未被用户插话截断、输入序列也不等于撤回序列时，才把关联输入和工具答复重新放回等待队首。重连先释放旧连接的确认状态，再清空只在原连接有效的工具项 ID。"
      ],
      evidence: [
        "e-1-1"
      ]
    },
    {
      heading: "取消已经阻塞的发起者",
      body: [
        "回归在 `response.create` 发送已经开始、发送仍阻塞时取消发起者，随后让客户端接上新套接字。新连接报告 `state_restored=False`，发送帧里只有 `session.update`。如果仅凭「旧连接未确认」重发，此处就会多出一条 `response.create`，让已离开的调用者仍有一次模型响应。旁边的可重发判断来自源码，这条用例隔离的是取消分支。"
      ],
      evidence: [
        "e-2-1"
      ]
    }
  ],
  verification: {
    input: "模拟发送阻塞、调用取消和重连。",
    assertion: "调用返回取消，新连接未重发 `response.create`。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "未观察真实连接对旧帧的确认。"
  },
  invariants: [
    "`_defer_request_in_flight` 取走旧记录，再检查用户插话的标志与撤回的输入序列。",
    "回归在 `response.create` 发送已经开始、发送仍阻塞时取消发起者，随后让客户端接上新套接字。新连接报告 `state_restored=False`，发送帧里只有 `session.update`。如果仅凭「旧连接未确认」重发，此处就会多出一条 `response.create`，让已离开的调用者仍有一次模型响应。旁边的可重发判断来自源码，这条用例隔离的是取消分支。"
  ],
  engineeringChecklist: [
    "复现旧套接字发送阻塞后取消，抓取新连接的完整出站帧。",
    "分别设置撤回输入和用户插话状态，检查哪些请求返回队列。"
  ]
};

export default article;
