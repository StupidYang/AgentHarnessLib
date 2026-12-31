import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-interrupted-chat-outcome',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: 'fe28d80a3e9dbca57bd957c5dffc0d482d1b7e14',
  analyzedDate: '2026.12',
  sortOrder: 20261217,
  title: 'OpenClaw 聊天已经写出一半，用户中止后怎么同时保留正文又区分取消和成功？',
  subtitle: '拆解 `chat-send-agent-dispatch.ts` 对正常完成、失败与带部分输出的中断三类终态的分流投影。',
  domain: '执行循环',
  mechanisms: ['终止条件', '状态机', '取消传播'],
  scenarios: ['用户中途打断', '判断任务是否完成'],
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner:
    '模型已经往会话记录里写出了半段回复 `"Partial agent reply"`，此时运行被中止。如果网关只看“有没有助手正文”来判成功，就会把半截回复当成已完成；如果一刀切按失败抹掉记录，用户已经看到的正文又会消失。',
  keyFindings: [
    '在 `chat-send-agent-dispatch.ts` 中，`runtimeCancelled` 把“中止”从“正常完成”和“执行失败”中拆成独立分支：回写回复时传 `state: "aborted"` 而非 `"final"`，且不把中止再走一遍 `readCompletionError()` 误判成失败。',
    '在幂等去重表 `dedupe` 中，中止写入 `buildAbortedChatSendPayload()`（带 `stopReason: "aborted"`、状态为 `"timeout"`），既区别于正常完成的 `status: "ok"`，也区别于失败的 `status: "error"`。',
    '带部分输出的中止在会话记录（transcript）里依然保留那条助手消息，但 `agent.wait` 会回报 `status: "error"` 且携带 `stopReason: "aborted"`——“有正文”和“任务被取消”可以并存，不能互推。',
    "长度耗尽后的回顾正文与终态可同时保留。",
  ],
  sourceFiles: [
    {
      id: 'reply-state',
      path: 'src/gateway/server-methods/chat-send-agent-dispatch.ts',
      symbol: 'runtimeCancelled',
      lines: [692, 726],
      role: '根据 `runtimeCancelled` 将回复收尾状态设为 `"aborted"` 或 `"final"`，并在已取消时跳过 `readCompletionError()`，避免把取消误算作终端错误。',
    },
    {
      id: 'dedupe-outcome',
      path: 'src/gateway/server-methods/chat-send-agent-dispatch.ts',
      symbol: 'buildAbortedChatSendPayload',
      lines: [748, 785],
      role: '向 `context.dedupe` 写入三态终局载荷：失败写 error/timeout 错误载荷，取消走 `buildAbortedChatSendPayload`，正常完成写 ok/completed。',
    },
    {
      id: 'test-aborted-partial',
      path: 'src/gateway/server-methods/chat.directive-tags.test.ts',
      symbol: 'recorded interruption with partial output',
      lines: [3458, 3586],
      role: '参数化对照正常完成、失败与“带部分输出的已记录中断”：核对 `dedupe` 载荷、`agent.wait` 返回状态、广播事件与保留下来的助手记录。',
    },
    {
      "id": "length",
      "commitSha": "b92283591097a10dc9a8ccd0e164e3288f8a40de",
      "path": "src/auto-reply/reply/agent-lifecycle-terminal.ts",
      "symbol": "resolveDeferredLifecycleTerminal",
      "lines": [
        95,
        125
      ],
      "role": "按具体错误优先，再合成长度终止提示。"
    },
    {
      "id": "length-test",
      "commitSha": "b92283591097a10dc9a8ccd0e164e3288f8a40de",
      "path": "src/auto-reply/reply/agent-runner-execution-terminal-failures.test.ts",
      "symbol": "keeps the unfinished-work warning",
      "lines": [
        179,
        208
      ],
      "role": "回顾正文可显示，最终事件仍为 length/error。"
    },
  ],
  diagramTitle: '三类终态在回复收尾、去重表、agent.wait 与会话记录上的不同投影',
  diagramCaption: '中止与部分正文可以并存：transcript 留住已写文本，协议状态仍通过 aborted / stopReason 标明未正常完成。',
  diagramSvg: `<svg viewBox="0 0 820 254" width="820" height="254" role="img" aria-label="OpenClaw 三类聊天终态的不同投影">
  <rect x="1" y="1" width="818" height="252" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="16" y="18" width="248" height="170" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="140" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">正常完成（completed）</text>
  <text x="140" y="78" font-size="11.5" text-anchor="middle" fill="var(--text)">reply state: "final"</text>
  <text x="140" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">dedupe: ok=true, status="ok"</text>
  <text x="140" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">agent.wait: status="ok"</text>
  <text x="140" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">transcript: 保留完整助手回复</text>

  <rect x="286" y="18" width="248" height="170" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="410" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">带部分输出的中止（aborted）</text>
  <text x="410" y="78" font-size="11.5" font-weight="600" text-anchor="middle" fill="var(--text)">reply state: "aborted"</text>
  <text x="410" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">dedupe: status="timeout" + stopReason</text>
  <text x="410" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">agent.wait: error + stopReason</text>
  <text x="410" y="156" font-size="11.5" font-weight="600" text-anchor="middle" fill="var(--text)">transcript: 仍保留部分正文</text>

  <rect x="556" y="18" width="248" height="170" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="680" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">运行失败（failed / error）</text>
  <text x="680" y="78" font-size="11.5" text-anchor="middle" fill="var(--text)">广播 state: "error"</text>
  <text x="680" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">dedupe: ok=false, status="error"</text>
  <text x="680" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">agent.wait: status="error"</text>
  <text x="680" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">纯报错场景不写助手正文</text>

  <rect x="16" y="202" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="225" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">不要把 dedupe 的 ok=true 或 status="timeout" 当成业务成功或线上 SLA 指标：须结合 stopReason 判定。</text>
</svg>`,
  sections: [
    {
      heading: '中止不是“成功”，也不是“没有产出”',
      body: [
        '在 OpenClaw 网关的 `startChatDispatch()` 里，一次对话请求结束后要同步更新四个地方：已派发回复的收尾状态、网关幂等去重表（`context.dedupe`）、`agent.wait` 的等待结果以及持久化的会话记录（transcript）。如果系统只区分成功和失败两态，就会在“模型写了一半被中止”时左右为难——判成功会误导下游以为回答完整，判失败又容易把已经展示给用户的半段文本清掉或广播成报错。',
        '固定提交 `fe28d80a` 在 `chat-send-agent-dispatch.ts` 中把 `runtimeCancelled` 显式拉成第三条路径：调用 `finalizeChatSendDispatchedReplies()` 时把 `state` 设为 `runtimeCancelled ? "aborted" : "final"` 并透传 `stopReason`；随后在计算 `completionError` 时显式要求 `!runtimeCancelled`，防止中止事件被当成未捕获的完成异常而走入失败广播。',
      ],
      evidence: ['reply-state'],
    },
    {
      heading: '一组参数化测试对照：dedupe、agent.wait 与 transcript 各自记什么',
      body: [
        '往 `context.dedupe` 写终态载荷时，代码做了清晰的三分支：`hasTerminalAgentError` 写 `ok: false` 与错误摘要；`runtimeCancelled` 走 `buildAbortedChatSendPayload()`，带上 `endedAt` 和 `stopReason: runtimeOutcome?.stopReason ?? "aborted"`；其余正常路径才写 `status: "ok"`（或 `progressRefresh` 下的 `"completed"`）。',
        '上游单测 `projects agent-run terminal` 用同一套夹具直接对照了 `recorded interruption with partial output`、正常完成和失败：在中断且已有 `"Partial agent reply"` 的用例里，会话记录依然保留了这条助手消息（`assistantEntries` 长度为 1 且包含该正文），同时 `dedupe` 载荷记录 `status: "timeout"` 与 `stopReason: "aborted"`，`agent.wait` 返回 `status: "error"` 与 `stopReason: "aborted"`，既没有发 `state: "error"` 的报错广播，也没有把这次运行记成 `status: "ok"`。',
      ],
      evidence: ['dedupe-outcome', 'test-aborted-partial'],
    },
    {
      heading: '阅读状态字段时的常见误区与限制',
      body: [
        '这里有一个很容易踩坑的口径细节：在 `dedupe` 里，中止分支的 `ok` 字段是 `!hasTerminalAgentError`（即 `true`），而 `payload.status` 是 `"timeout"` 且附带 `stopReason: "aborted"`；到了 `agent.wait`，同一事件映射为 `status: "error"` + `stopReason: "aborted"`。',
        '如果你在监控看板或调用方代码里只看 `dedupe.ok === true`，就会把用户主动中止误算成业务成功；反过来，如果你只把 `status === "timeout"` 统计成模型超时，又会把用户中止混进线上 SLA 故障率。正确做法是始终联合检查 `stopReason` 与具体接口契约，不把传输/协议层的 `timeout` 占位状态直接等同于业务成败。',
      ],
      evidence: ['dedupe-outcome', 'test-aborted-partial'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `openclaw` 依赖运行 vitest；结论基于固定提交 `fe28d80a` 的 `chat-send-agent-dispatch.ts` 与 `chat.directive-tags.test.ts` 静态核对，未覆盖真实多端并发取消或 `hasAbortMarker(clientRunId)` 已提前置位时的另一条路径。',
      },
    },
    {
      "heading": "回顾说清了进展，终态仍然是未完成",
      "body": [
        "中止用例留住了已经发出的部分正文。另一固定版模拟模型因长度耗尽而结束，随后返回一条不调用工具的回顾：The first file was saved.。回归确认最后一次生命周期事件是 error，stopReason=length，另带未完成提示和 summaryAsTitle=true。回顾可以充当卡片标题，却不会让这一轮结束为成功。",
        "实现先保留更具体的压缩恢复错误。只有当前未另选错误、stopReason 为 length、元数据类型为 incomplete_turn、消息匹配内置未完成提示且还没有显式 notice 时，才合成这一组字段。换成已有具体错误，分支不改写为同一套提示。"
      ],
      "evidence": [
        "length",
        "length-test"
      ]
    },
  ],
  verification: {
    input: "基准用同一聊天回归对照中断后半条回复、正常完成与运行失败。续版让模型以 length 结束，再返回一条不调用工具的进展摘要。",
    assertion: "基准只持久化一条 Partial agent reply，dedupe 写 timeout/aborted，agent.wait 返回 error/aborted，无失败广播。续版保留 error/length、未完成提示和 summaryAsTitle，已选出的具体错误保留原信息。",
    result: "基准 fe28d80a 已静态核对，三条原引用曾通过 npm run check:sources；续版静态对应错误分支与事件断言。",
    limit: "未运行上游测试。基准主路径未覆盖客户端先写 abort marker 的竞态，也未验证真实供应商长度限制、回顾质量或线上延迟。",
    command: "# fe28d80a · 在上游仓库根目录运行\npnpm test src/gateway/server-methods/chat.directive-tags.test.ts -t \"recorded interruption with partial output\"",
  },
  invariants: [
    '运行时中止（`runtimeCancelled`）时，回复收尾状态为 `"aborted"` 而非 `"final"`，且不触发 `readCompletionError()` 失败分支。',
    '带部分输出的中止同时满足：持久化会话记录保留已输出正文，协议状态携带 `stopReason: "aborted"` 而不写成 `status: "ok"`。',
    '调用方不能仅凭 `dedupe.ok` 或助手正文存在就推断任务正常完成，必须检查 `stopReason`。',
  ],
  codeExcerpts: [
    {
      title: '三态终局写入去重表的分流结构',
      lang: 'typescript',
      code: `const payload = hasTerminalAgentError
  ? { runId, status: isTimeout ? 'timeout' : 'error', summary: errorMsg, stopReason }
  : runtimeCancelled
    ? buildAbortedChatSendPayload({ runId, endedAt, stopReason: stopReason ?? 'aborted' })
    : { runId, status: 'ok', stopReason };`,
      caption: '本站简化代码，展示 `chat-send-agent-dispatch.ts` 把失败、中止与正常完成拆成三种独立载荷。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.17',
      ref: 'fe28d80',
      url: 'https://github.com/openclaw/openclaw/commit/fe28d80a3e9dbca57bd957c5dffc0d482d1b7e14',
      change: '在聊天派发收尾中明确区分中止与正常完成/失败，使部分输出与 `stopReason: "aborted"` 可并存记录。',
    },
    {
      "date": "2026.12.31",
      "ref": "b9228359",
      "url": "https://github.com/openclaw/openclaw/commit/b92283591097a10dc9a8ccd0e164e3288f8a40de",
      "change": "补长度耗尽的回顾正文与未完成终态。"
    },
  ],
  engineeringChecklist: [
    '设计流式聊天网关的状态机时，把“已产出部分文本”与“运行是否正常结束”拆成两个正交维度，允许 `aborted` 与部分正文并存。',
    '在去重表、等待接口和前端事件流里统一透传 `stopReason`，避免前端或监控把用户中止误报成成功或系统超时。',
    '写回归测试时，用同一夹具同时断言持久化记录、去重表、等待接口与广播事件四处视图，防止某一层口径漂移。',
    "同时比对 length 回顾正文、errorNotice、summaryAsTitle 和生命周期 phase，避免正文存在被误算为成功。",
  ],
  relatedLessonIds: ['agent-loop-protocol', 'background-tasks'],
  relatedArticleIds: ['openai-unrolling-codex', 'anthropic-managed-workflow-runs'],
};

export default teardown;
