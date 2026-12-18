import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openhands-chat-reasoning-replay',
  repo: 'OpenHands/software-agent-sdk',
  repoUrl: 'https://github.com/OpenHands/software-agent-sdk',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '16c325b2c821f8bcc8af601d3838ddf04b8a5a60',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'OpenHands 换模型路由时，历史推理字段还能原样重发吗？',
  subtitle: '拆解 `llm/chat_replay.py` 的 `chat_route()`：同路由保留结构化推理详情与工具调用 ID，跨路由绝不移植厂商专用字段。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '多轮对话中途切换模型提供方或 `base_url` 时，上一轮保存在历史里的厂商专用推理字段（如 `reasoning_details`）如果照搬发给另一条路由，轻则被拒绝报错、重则破坏工具调用对齐。OpenHands 用 `(provider, model, base_url)` 构造规范化路由键 `chat_route()`，只在命中同一路由且具备能力时重放推理字段。',
  keyFindings: [
    '`chat_replay.py`（L29-72）用 `chat_route(provider, model, base_url)` 生成路由标识，并提供 `read_details()` 与 `merge_reasoning_details()` 聚合流式分片中的结构化推理详情。',
    '`test_chat_replay.py`（L133-244）用本地 HTTP 夹具对照同路由与不同路由（含 OpenRouter 环境变量切换 `base_url`、会话关闭后重启恢复）：同路由在第二次请求体中保留结构化推理字段与工具调用 ID，不同路由则剥离专用推理字段，不跨路由移植。',
    '单测核验的是发出的 HTTP request body 契约，不代表也不声称下游模型真正“延续”了上一轮的内部思维链。',
  ],
  sourceFiles: [
    {
      id: 'openhands-chat-route',
      path: 'openhands-sdk/openhands/sdk/llm/chat_replay.py',
      symbol: 'chat_route',
      lines: [25, 72],
      role: '计算 `(provider, model, base_url)` 规范路由键，并提取、合并流式响应中的 `reasoning_details` 结构化字段。',
    },
    {
      id: 'test-openhands-chat-replay',
      path: 'tests/sdk/llm/test_chat_replay.py',
      symbol: 'test_openrouter_env_endpoint_switch',
      lines: [133, 244],
      role: '通过本地 HTTP 夹具对照同路由保留、跨路由剥离、能力校验与跨重启持久化重放的请求体。',
    },
  ],
  diagramTitle: 'OpenHands 历史推理字段重放：按 chat_route(provider, model, base_url) 隔离',
  diagramCaption: '仅验证出站 request body 是否保留/剥离厂商专用推理字段，不外推模型内部推理延续效果。',
  diagramSvg: `<svg viewBox="0 0 820 236" width="820" height="236" role="img" aria-label="OpenHands 跨路由推理字段重放边界">
  <rect x="1" y="1" width="818" height="234" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="206" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="121" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">历史带 reasoning_details</text>
  <text x="121" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">计算当前 chat_route()</text>
  <text x="121" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">(provider, model, base_url)</text>
  <text x="121" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">对比历史记录的源路由</text>

  <path d="M228 62h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M228 130h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="260" y="24" width="542" height="62" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="276" y="46" font-size="12" font-weight="700" fill="var(--accent)">命中同一路由且路由支持重放（含会话关闭再恢复）</text>
  <text x="276" y="68" font-size="11.5" fill="var(--text-secondary)">出站 request body 保留结构化 reasoning_details 与对应工具调用 ID</text>

  <rect x="260" y="102" width="542" height="62" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="276" y="124" font-size="12" font-weight="700" fill="var(--accent)">切换模型 / 提供方 / base_url 路由不同</text>
  <text x="276" y="146" font-size="11.5" fill="var(--text-secondary)">不移植专用推理字段，避免另一路由拒收或解析错乱</text>

  <rect x="18" y="180" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="203" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">本篇核验的是客户端请求体字段契约，不声称上游模型必然延续先前思维链。</text>
</svg>`,
  sections: [
    {
      heading: '为什么推理字段必须绑定 `(provider, model, base_url)` 路由键',
      body: [
        '各家推理模型与聚合网关（如 OpenRouter）对历史思维链字段的编码各不相同，甚至带签名或加密块。一旦用户在长会话中途切了模型或改了 `base_url` 环境变量，把旧路由的 `reasoning_details` 原样塞给新路由，往往直接触发 400 schema 校验失败。',
        '`openhands/sdk/llm/chat_replay.py` 用 `chat_route(provider, model, base_url)` 为每条推理记录打上来源路由标签，并在流式接收时由 `merge_reasoning_details()` 合并分片。`test_chat_replay.py` 用本地 HTTP 夹具对照验证：同路由第二次请求（以及会话关闭持久化再恢复后）完整保留结构化字段与工具调用 ID；一旦路由或能力不匹配（含切换 OpenRouter endpoint），出站请求体立即剥离专用字段。',
      ],
      evidence: ['openhands-chat-route', 'test-openhands-chat-replay'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `openhands-sdk` 依赖运行 pytest；结论基于固定提交 `16c325b2` 的源码与单测静态核对，且仅核验出站 request body，不外推模型内部推理质量。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `16c325b2` 的 `chat_replay.py` 与 `test_chat_replay.py`：本地 HTTP 夹具对照同路由、跨路由切换、能力检查及重启恢复。',
    assertion:
      '同路由且具备能力时在 request body 保留结构化推理字段与工具调用 ID；换模型或 `base_url` 后不移植专用推理字段。',
    result:
      '本轮未在本地安装 `openhands-sdk` 依赖运行 pytest；结论基于固定提交 `16c325b2c821f8bcc8af601d3838ddf04b8a5a60` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未接入真实 OpenRouter 或各厂商线上端点检验实际推理延续效果。',
    command:
      '在 software-agent-sdk 仓库安装测试依赖后运行：pytest -q tests/sdk/llm/test_chat_replay.py',
  },
  invariants: [
    '厂商专用推理字段必须绑定 `(provider, model, base_url)` 路由标识，禁止跨路由直接移植重发。',
    '同路由重放必须保持推理字段与对应工具调用 ID 的结构完整性，并支持跨会话持久化恢复。',
  ],
  codeExcerpts: [
    {
      title: '按路由键决定是否重放历史推理字段',
      lang: 'python',
      code: `origin_route = stored_message.chat_route
current_route = chat_route(provider, model, base_url)
if origin_route == current_route and route_supports_replay(current_route):
    payload["reasoning_details"] = stored_message.reasoning_details`,
      caption: '本站伪代码，提炼 `chat_replay.py` 跨路由隔离专用推理字段的核心守卫。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '16c325b',
      url: 'https://github.com/OpenHands/software-agent-sdk/commit/16c325b2c821f8bcc8af601d3838ddf04b8a5a60',
      change: '新增 `llm/chat_replay.py`，按 `(provider, model, base_url)` 路由键控制结构化推理字段的保留与跨路由剥离。',
    },
  ],
  engineeringChecklist: [
    '保存模型返回的 `reasoning_details` / `thinking` 签名块时，同时记录产生它的 `(provider, model, base_url)`。',
    '支持会话中途切换模型时，对不匹配源路由的历史消息自动剥离专用推理块，只保留标准文本与工具调用。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'context-engineering'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
