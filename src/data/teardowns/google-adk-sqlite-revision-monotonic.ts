import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'google-adk-sqlite-revision-monotonic',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'dfb5a2d85ef3f78845101f69aa8e40bc7d3e0524',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'Google ADK 乱序时间戳为何不能成为 SQLite 会话版本？',
  subtitle: '拆解 `sqlite_session_service.py`：把原始事件时间戳与严格递增的存储版本号（`revision`）解耦，并原子拒绝非有限浮点时间戳。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '如果直接拿事件自带的 `timestamp` 当作 SQLite 会话乐观锁版本号，只要遇到同秒事件、时钟回拨或乱序补传，版本号就不会前进甚至倒退；ADK 在 `sqlite_session_service.py` 中让每个新写入事件严格推进存储 `revision`，同时保留事件原始时间戳，并对 `inf`/`nan` 非有限时间原子拒写。',
  keyFindings: [
    '`sqlite_session_service.py`（`dfb5a2d8` L472-560）在 `append_event` 与 `append_events` 中先用 `math.isfinite(update_time)` 拦截 `inf`/`nan` 非有限时间并原子失败，再保证每次写入都会让存储 `revision` 严格大于前值，即使事件携带相同或更旧的时间戳。',
    '`test_session_service.py` 用四组对照测试验证该契约：`test_sqlite_revision_advances_for_delayed_or_equal_event`（迟到或同秒事件仍严格推进版本且保留原时间戳）、`test_sqlite_append_events_tied_or_out_of_order_matches_single`（批量与单条结果一致）、`test_sqlite_append_events_rejects_infinite_update_time`（无穷时间整批原子失败）以及旧会话复制与并发提交前的版本读取。',
    '该结论限定于 `SqliteSessionService` 本地实现，不同数据库方言或其他会话服务后端需单独核对。',
  ],
  sourceFiles: [
    {
      id: 'adk-sqlite-revision',
      path: 'src/google/adk/sessions/sqlite_session_service.py',
      symbol: 'append_events',
      lines: [472, 560],
      role: '校验 `math.isfinite(update_time)` 并在同秒或乱序事件写入时保证会话存储 `revision` 严格单调递增。',
    },
    {
      id: 'test-adk-sqlite-revision',
      path: 'tests/unittests/sessions/test_session_service.py',
      symbol: 'test_sqlite_revision_advances_for_delayed_or_equal_event',
      lines: [3007, 3120],
      role: '对照同秒/迟到事件、批量与单条一致性，以及 `inf` 非有限时间戳的原子失败行为。',
    },
  ],
  sections: [
    {
      heading: '保留事件原始时间，但版本推进必须严格单调且拒绝非有限浮点',
      body: [
        '在多节点或异步事件补传场景里，新追加事件的 `timestamp` 经常与上一条事件相同，甚至早于上一条事件。如果直接拿 `update_time = event.timestamp` 当作会话版本号，乐观锁和增量同步就会失灵——读端看到的“最新版本”停滞不前，误以为没有新事件。',
        'ADK 在 `sqlite_session_service.py`（L472-560）里把“事件业务时间戳”与“存储版本递增”拆开：事件本身保留原 `timestamp`，而会话的 `revision` / `update_time` 推进保证严格大于前值；同时通过 `math.isfinite(update_time)` 在提交前拦截 `inf`/`nan`，确保批量追加遇到非法时间时整批原子回滚（`test_session_service.py` L3007-3120 静态核验）。',
      ],
      evidence: ['adk-sqlite-revision', 'test-adk-sqlite-revision'],
    },
  ],
  verification: {
    input: '固定提交 `dfb5a2d8` 的 `sqlite_session_service.py` 与 `test_session_service.py`：追加同秒或更旧事件、批量 vs 单条写入、以及含 `inf` 时间戳的批量写入对照。',
    assertion: '事件原始时间保持不变，会话存储版本严格递增；批量与单条结果一致；非有限时间戳整批原子失败。',
    result: '本轮未在本地安装 Google ADK 测试依赖运行 pytest；结论基于固定提交 `dfb5a2d8` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且结论仅限 `SqliteSessionService`，不外推其他持久化会话后端。',
    command: '在 adk-python 仓库根目录安装依赖后运行：pytest -q tests/unittests/sessions/test_session_service.py -k "sqlite_revision or sqlite_append_events"',
  },
  invariants: [
    '会话存储版本必须随每次成功追加严格单调递增，不得因乱序或同秒事件时间戳停滞或回退。',
    '非有限浮点时间戳（`inf`/`nan`）必须在事务提交前被拦截并使整批写入原子失败。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'dfb5a2d',
      url: 'https://github.com/google/adk-python/commit/dfb5a2d85ef3f78845101f69aa8e40bc7d3e0524',
      change: '【T-118 首次建立】拆解 Google ADK SQLite 会话版本的严格单调推进与非有限时间戳原子拒写（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '永远不要把客户端或事件自带的墙钟时间戳直接当作存储乐观锁版本；改用单调递增值或服务端推进的水位。',
    '在浮点时间入库前检查 `math.isfinite`，防止 `inf`/`nan` 污染比较逻辑。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'agent-loop-protocol'],
  relatedArticleIds: ['google-adk-context-architecture'],
};

export default teardown;
