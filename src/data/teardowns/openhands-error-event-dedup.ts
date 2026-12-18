import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openhands-error-event-dedup',
  repo: 'OpenHands/software-agent-sdk',
  repoUrl: 'https://github.com/OpenHands/software-agent-sdk',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '48ea02e209c0cc2a6271c8ac6e40b2af0dc021b8',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'OpenHands 一次运行失败，为什么事件流里不应出现两条错误事件？',
  subtitle: '拆解 `event_service.py` 的 `_error_events_emitted` 计数器：运行期已发 `ConversationErrorEvent` 时不再补发兜底错误，仅未发过时才合成一条。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    'Agent 运行失败时，内部代码往往先发出一条带具体类型的 `ConversationErrorEvent`，随后又把异常抛到外层 `EventService`。如果外层 `except` 分支不检查这次运行是否已经发过错误事件、一律再补发一条通用错误，前端事件流就会看到两条重复的失败卡片。OpenHands 用运行前后对比 `_error_events_emitted` 计数器彻底消除重复。',
  keyFindings: [
    '`EventService`（`event_service.py` L331, L923-945）维护实例级计数器 `_error_events_emitted`，每经过 `_count_error_event()` 观察到一条 `ConversationErrorEvent` 就递增。',
    '在启动运行前先拍快照 `error_events_before = self._error_events_emitted`（L1862）；捕获异常时仅当 `self._error_events_emitted == error_events_before`（说明运行内部尚未发出任何错误事件）才调用 `_publish_error_event_sync(exc)` 补发一条错误事件（L1947-1949）。',
    '`test_acp_startup_failure_yields_one_typed_error_event`（`test_conversation_service.py` L6166-6194）验证了运行已发类型化错误并抛异常时事件流只留 1 条对应错误（核对事件流而非 HTTP 状态码；未验证跨服务重放）。',
  ],
  sourceFiles: [
    {
      id: 'event-service-error-counter',
      path: 'openhands-agent-server/openhands/agent_server/event_service.py',
      symbol: '_count_error_event',
      lines: [923, 948],
      role: '统计流经服务的 `ConversationErrorEvent` 数量，并提供外层兜底发布入口 `_publish_error_event_sync`。',
    },
    {
      id: 'event-service-error-dedup-check',
      path: 'openhands-agent-server/openhands/agent_server/event_service.py',
      symbol: 'error_events_before',
      lines: [1860, 1952],
      role: '运行前记录 `error_events_before`，异常捕获时仅在计数未增长时才补发兜底 `ConversationErrorEvent`。',
    },
    {
      id: 'test-event-service-one-error',
      path: 'tests/agent_server/test_conversation_service.py',
      symbol: 'test_acp_startup_failure_yields_one_typed_error_event',
      lines: [6166, 6194],
      role: '验证 ACP 启动失败既发出类型化错误又抛异常时，回传事件流只出现 1 条错误事件而非 2 条。',
    },
  ],
  diagramTitle: 'OpenHands EventService 错误事件去重：用运行前后计数器判断是否补发',
  diagramCaption: '运行前拍下 _error_events_emitted 快照；异常时仅当计数未变才补发兜底错误，避免同一失败发两条错误事件。',
  diagramSvg: `<svg viewBox="0 0 820 236" width="820" height="236" role="img" aria-label="OpenHands EventService 错误事件去重">
  <rect x="1" y="1" width="818" height="234" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="194" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="115" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">运行前记录快照</text>
  <text x="115" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">before = _error_events_emitted</text>
  <text x="115" y="110" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">执行会话运行</text>
  <text x="115" y="134" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">运行抛出异常 exc</text>

  <path d="M216 62h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M216 130h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="248" y="24" width="554" height="62" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="264" y="46" font-size="12" font-weight="700" fill="var(--accent)">情况 A：内部已发 ConversationErrorEvent（计数 &gt; before）</text>
  <text x="264" y="68" font-size="11.5" fill="var(--text-secondary)">外层跳过 _publish_error_event_sync → 事件流仅留 1 条类型化错误</text>

  <rect x="248" y="102" width="554" height="62" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="264" y="124" font-size="12" font-weight="700" fill="var(--accent)">情况 B：运行直接抛异常未发错误（计数 == before）</text>
  <text x="264" y="146" font-size="11.5" fill="var(--text-secondary)">外层调用 _publish_error_event_sync(exc) → 补发 1 条兜底错误给 UI</text>

  <rect x="18" y="180" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="203" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">核对对象是会话事件流而非 HTTP 状态码；未验证跨服务重放或分布式去重。</text>
</svg>`,
  sections: [
    {
      heading: '一条轻量级单调计数器，解决“内部发错 + 外层兜底”的双重报错',
      body: [
        '在分层 Agent 服务中，底层（如 ACP 启动器）常常能构造最准确的类型化 `ConversationErrorEvent` 并在抛出异常前先推给事件流；而顶层 `EventService` 为了防止未知异常静默消失，又必须在 `except` 里提供兜底发布 `_publish_error_event_sync(exc)`。',
        '如果两层互不知情，一次失败就会在 UI 和事件日志里留下两条错误事件。`event_service.py` 的解法非常克制：通过 `_count_error_event()` 维护单调计数 `_error_events_emitted`，每次运行前记录 `error_events_before`，异常退出时仅当计数未变（说明本次运行还没发过任何错误事件）才补发兜底事件。`test_acp_startup_failure_yields_one_typed_error_event` 直接验证了事件流只出现 1 条精确的类型化错误。',
      ],
      evidence: ['event-service-error-counter', 'event-service-error-dedup-check', 'test-event-service-one-error'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `openhands-agent-server` 依赖运行 pytest；结论基于固定提交 `48ea02e2` 源码与单测静态核对，仅覆盖单服务事件流，未验证跨服务重放。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `48ea02e2` 的 `event_service.py` 与 `test_conversation_service.py`：对照运行期已发错误并抛异常与仅抛异常未发错误两种路径。',
    assertion:
      '已发类型化错误并抛异常时外层不补发，事件流只留 1 条错误；未发错误仅抛异常时外层补发 1 条兜底错误。',
    result:
      '本轮未在本地安装 `openhands-agent-server` 依赖运行 pytest；结论基于固定提交 `48ea02e209c0cc2a6271c8ac6e40b2af0dc021b8` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 3 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未覆盖并发多线程同时向同一会话发错误事件或跨服务重放场景。',
    command:
      '在 software-agent-sdk 仓库安装测试依赖后运行：pytest -q tests/agent_server/test_conversation_service.py -k "one_typed_error_event"',
  },
  invariants: [
    '外层异常兜底仅在本次运行期间 `ConversationErrorEvent` 计数未增长时才补发错误事件，避免单次失败产生双份错误。',
  ],
  codeExcerpts: [
    {
      title: '按运行前后错误事件计数决定是否补发',
      lang: 'python',
      code: `error_events_before = self._error_events_emitted
try:
    await run_conversation()
except Exception as exc:
    if self._error_events_emitted == error_events_before:
        await self.run_state_op(self._publish_error_event_sync, exc)
    raise`,
      caption: '本站伪代码，提炼 `event_service.py` 消除“内部已发错 + 外层再兜底”重复错误事件的核心模式。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '48ea02e',
      url: 'https://github.com/OpenHands/software-agent-sdk/commit/48ea02e209c0cc2a6271c8ac6e40b2af0dc021b8',
      change: '在 `event_service.py` 中通过 `_error_events_emitted` 快照比对避免单次运行失败产生两条重复错误事件。',
    },
  ],
  engineeringChecklist: [
    '分层事件流服务中，外层 `except` 兜底发错误事件前先检查本轮是否已经发过类型化错误，防止前端展示双倍报错。',
    '测试错误去重时直接断言事件流里的错误事件条数和类型，而不是只看 HTTP 返回码。',
  ],
  relatedLessonIds: ['evals-and-verification', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-demystifying-evals'],
};

export default teardown;
