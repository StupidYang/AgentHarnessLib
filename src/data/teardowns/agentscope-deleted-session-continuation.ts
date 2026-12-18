import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentscope-deleted-session-continuation',
  repo: 'agentscope-ai/agentscope',
  repoUrl: 'https://github.com/agentscope-ai/agentscope',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'b57044c80d481a4a2ee235d7f826f74a356755b6',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'AgentScope 会话删除后，迟到的后台回调会不会把它重新建出来？',
  subtitle: '拆解 `_tool_offload_middleware.py` 与 `service_chat_locking_test.py`：用 `session_generation` 拦截迟到回调落盘，把在线客户端通知与持久层写入彻底分开。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '用户已经删掉了会话，但此前卸载到后台运行的工具刚刚完成并返回结果。如果后台回调直接往会话收件箱和持久层写回 `HintBlock` 并触发唤醒，被删的会话就会像僵尸一样被重新建出来。AgentScope 在 `_deliver_result()` 中核对会话存在性与 `session_generation`，对已删会话直接丢弃迟到事件，且只给在线客户端报状态而不写持久层。',
  keyFindings: [
    '`_tool_offload_middleware.py`（L143-215）为离线工具任务保存 `session_storage` 与 `session_generation`（启动该工具时的会话代次）；后台结果就绪进入 `_deliver_result()` 时，核对目标会话是否已被删除或代次已变化，若已失效则直接丢弃结果，绝不向持久层重建会话或写入旧事件。',
    '`test_deleted_continuation_only_notifies_live_clients`（`service_chat_locking_test.py` L252-295）验证了删除后的延续请求与迟到唤醒：返回 404/拒绝延续、不新建会话、不落旧事件，同时明确区分“给当前在线客户端推送终止状态”与“写入持久层”。',
    '单测使用内存/假存储夹具验证锁与删除边界，未覆盖多节点跨库复制延迟场景。',
  ],
  sourceFiles: [
    {
      id: 'agentscope-offload-generation',
      path: 'src/agentscope/app/middleware/_tool_offload_middleware.py',
      symbol: '_deliver_result',
      lines: [180, 220],
      role: '投递卸载工具结果前检查会话存在性与 `session_generation`，丢弃已删除会话的迟到回调，避免重建僵尸会话。',
    },
    {
      id: 'test-agentscope-deleted-session',
      path: 'tests/service_chat_locking_test.py',
      symbol: 'test_deleted_continuation_only_notifies_live_clients',
      lines: [252, 295],
      role: '验证会话删除后的延续与迟到回调不落持久层、不重建会话，仅通知在线客户端。',
    },
  ],
  diagramTitle: 'AgentScope 已删会话的迟到回调防复活：核对存在性与 session_generation',
  diagramCaption: '在线客户端状态通知与持久层写入分账：已删会话返回 404 且丢弃迟到结果，绝不因 upsert 重新建出旧会话。',
  diagramSvg: `<svg viewBox="0 0 820 236" width="820" height="236" role="img" aria-label="AgentScope 已删会话防迟到回调复活">
  <rect x="1" y="1" width="818" height="234" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="194" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="115" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">会话已被删除</text>
  <text x="115" y="84" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">后台卸载工具迟到完成</text>
  <text x="115" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">或延续请求迟到到达</text>

  <path d="M216 94h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="248" y="24" width="258" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="377" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">_deliver_result 代次核验</text>
  <text x="377" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">校验 session 存在性</text>
  <text x="377" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">比对 session_generation</text>
  <text x="377" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">不匹配 → 直接丢弃结果</text>

  <path d="M510 94h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="542" y="24" width="260" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="672" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">通知与落盘严格分账</text>
  <text x="672" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">持久层：不建新会话、不落旧事件</text>
  <text x="672" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">HTTP 延续：返回 404</text>
  <text x="672" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">在线客户端：仅广播状态通知</text>

  <rect x="18" y="180" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="203" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">后台回调写回必须带 session_generation 条件校验，绝不能盲目 upsert 复活已删会话。</text>
</svg>`,
  sections: [
    {
      heading: '为什么“会话删除 + 后台回调”最容易制造僵尸会话',
      body: [
        '只要系统允许异步卸载工具或延迟唤醒，删除会话与后台回调之间就必然存在时间窗。如果回调写回路径用的是无条件 `get_or_create_session` 或 `upsert`，晚到半秒的回调就会把刚刚删除的会话重新插回数据库。',
        '`_tool_offload_middleware.py` 在派发后台任务时绑定了 `session_storage` 和当前 `session_generation`，结果就绪后 `_deliver_result()` 先核对会话是否仍存在且代次一致，一旦会话已删或已重建便直接丢弃结果。`test_deleted_continuation_only_notifies_live_clients` 同时验证了删除后只向在线客户端发通知、绝不向持久层写入旧事件，也不会为迟到延续请求重新建出会话。',
      ],
      evidence: ['agentscope-offload-generation', 'test-agentscope-deleted-session'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `agentscope` 依赖运行 pytest；结论基于固定提交 `b57044c8` 源码与单测静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `b57044c8` 的 `_tool_offload_middleware.py` 与 `service_chat_locking_test.py`：模拟会话删除后的延续请求与迟到后台回调。',
    assertion:
      '迟到回调核对 `session_generation` 后丢弃，持久层无新会话、无旧事件，延续返回 404，仅通知在线客户端。',
    result:
      '本轮未在本地安装 `agentscope` 依赖运行 pytest；结论基于固定提交 `b57044c80d481a4a2ee235d7f826f74a356755b6` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未覆盖分布式跨机房异步复制延迟下的删除竞态。',
    command:
      '在 agentscope 仓库安装测试依赖后运行：pytest -q tests/service_chat_locking_test.py -k "deleted_continuation"',
  },
  invariants: [
    '后台回调写回前必须校验目标会话仍存在且 `session_generation` 一致，禁止通过 upsert 复活已删除会话。',
    '给在线客户端发送终止/状态通知不得伴随持久层事件写入。',
  ],
  codeExcerpts: [
    {
      title: '回调投递前核对会话代次',
      lang: 'python',
      code: `session = await self._session_storage.get(session_id)
if session is None or (
    self._session_generation is not None and session.generation != self._session_generation
):
    return  # 已删除或已重建：丢弃迟到回调，不写持久层`,
      caption: '本站伪代码，提炼 `_deliver_result()` 防止迟到后台结果复活已删会话的核心检查。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: 'b57044c',
      url: 'https://github.com/agentscope-ai/agentscope/commit/b57044c80d481a4a2ee235d7f826f74a356755b6',
      change: '在 `_tool_offload_middleware.py` 中引入 `session_generation` 校验，防止已删会话被迟到回调重建，并分离在线通知与持久层写入。',
    },
  ],
  engineeringChecklist: [
    '为每个会话分配单调或随机 `session_generation`，所有后台回调和唤醒消息必须携带并在写前比对。',
    '严禁在后台回调路径使用 `get_or_create` 创建会话；会话不存在一律丢弃或记审计日志。',
  ],
  relatedLessonIds: ['background-tasks', 'agent-loop-protocol'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
