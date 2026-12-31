import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'google-adk-event-id-index',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'e8c8a136a6dc275cd537c458df10e99211702624',
  analyzedDate: '2026.12',
  sortOrder: 20261217,
  title: 'Google ADK 会话事件多了之后，去重是不是每次都要重扫整段历史？',
  subtitle: '拆解 `InMemorySessionService` 的 `IN_MEMORY_SESSION_SERVICE_EVENT_ID_INDEX` 缓存索引：O(1) 新事件短路、开关切换失效与原地篡改盲区。',
  domain: '会话与持久化',
  mechanisms: ['索引构建', '缓存复用', '幂等与去重'],
  scenarios: ['历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '内存会话里已经攒了上千条事件，每次 `append_event` 都要防止重试造成的重复写入。默认做法是线性扫一遍整段 `storage_session.events`；加一层私有 ID 集合索引后，新事件能直接短路，但特性开关切来切去或外部代码原地改列表时怎么保证不读到脏索引？',
  keyFindings: [
    '开启 `IN_MEMORY_SESSION_SERVICE_EVENT_ID_INDEX` 后，`_stored_event_ids()` 在 `storage_session._stored_event_ids` 缓存 `(events 引用, 长度, 尾元素引用, ids 集合)`；新事件 `event.id not in stored_ids.ids` 直接跳过全表扫描。',
    '命中 `event.id in stored_ids.ids` 时仍会执行 `any(e == event ...)` 相等比对，因此只在真正完全相等重投时去重，不会把恰好共用同一 ID 的不同事件误删。',
    '关闭该开关时会主动清空 `_stored_event_ids`，避免“关开关期间追加了事件、再开开关时旧缓存没更新”；但文档也明确写清盲区：若外部代码在保持同一列表对象、长度和尾元素不变的前提下原地替换了中间某项，缓存无法察觉。',
  ],
  sourceFiles: [
    {
      id: 'id-cache',
      path: 'src/google/adk/sessions/in_memory_session_service.py',
      symbol: '_stored_event_ids',
      lines: [99, 134],
      role: '按列表引用、长度与尾元素校验并按需重建会话事件 ID 集合缓存，并在 docstring 中明示原地替换中间元素的检测盲区。',
    },
    {
      id: 'append-dedupe',
      path: 'src/google/adk/sessions/in_memory_session_service.py',
      symbol: 'IN_MEMORY_SESSION_SERVICE_EVENT_ID_INDEX',
      lines: [440, 477],
      role: '在 `append_event` 中按开关分流：开启时先查 ID 集合短路新事件、追加后增量维护；关闭时清空旧缓存。',
    },
    {
      id: 'test-toggle',
      path: 'tests/unittests/sessions/test_session_service.py',
      symbol: 'test_append_event_reads_ids_again_after_event_id_index_was_off',
      lines: [5429, 5458],
      role: '在开关“开 → 关（追加并替换首元素）→ 再开”后重投副本，验证缓存被重建且去重结果一致。',
    },
  ],
  diagramTitle: 'InMemorySessionService.append_event 的事件去重路径对照',
  diagramCaption: '索引只改变读取路径（新事件 O(1) 短路），不改变去重语义（仍以完整相等性为准）。',
  diagramSvg: `<svg viewBox="0 0 820 246" width="820" height="246" role="img" aria-label="InMemorySessionService 事件 ID 索引去重路径">
  <rect x="1" y="1" width="818" height="244" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="16" y="18" width="212" height="164" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="122" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">append_event(event)</text>
  <text x="122" y="78" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">检查特性开关</text>
  <text x="122" y="104" font-size="11.5" text-anchor="middle" fill="var(--text)">EVENT_ID_INDEX</text>
  <text x="122" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">关闭 → 清空旧缓存</text>
  <text x="122" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">开启 → 校验/重建缓存</text>

  <path d="M232 62h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M232 142h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="260" y="18" width="544" height="74" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="276" y="42" font-size="12" font-weight="700" fill="var(--accent)">新事件（event.id 不在 stored_ids.ids）</text>
  <text x="276" y="64" font-size="11.5" fill="var(--text)">O(1) 短路跳过全历史扫描 → 追加副本 → 仅在长度恰 +1 时增量更新缓存</text>

  <rect x="260" y="106" width="544" height="76" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="276" y="130" font-size="12" font-weight="700" fill="var(--accent)">ID 命中或开关关闭</text>
  <text x="276" y="152" font-size="11.5" fill="var(--text)">进入 any(e == event for e in events if e.id == event.id) 精确比对</text>
  <text x="276" y="172" font-size="11.5" fill="var(--text-secondary)">完全相等则幂等返回；仅 ID 相同而内容不同仍按新事件追加</text>

  <rect x="16" y="196" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="219" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">仅适用于 InMemorySessionService；未测实际吞吐收益，也不能外推到 SQLite 或云端 SessionService。</text>
</svg>`,
  sections: [
    {
      heading: '为什么去重结果必须不变，只把“新事件”的读取路径变短',
      body: [
        '在 `InMemorySessionService.append_event()` 里，幂等去重的语义是“如果已经存过完全相等的同一事件（同一 ID 且字段全等），直接返回而不重复应用 `state_delta`”。在没有索引时，即便绝大多数追加的都是带着新 ID 的事件，每次也必须线性扫一遍 `storage_session.events`。',
        'commit `e8c8a136` 在 `IN_MEMORY_SESSION_SERVICE_EVENT_ID_INDEX` 开关下引入了挂载在 `storage_session._stored_event_ids` 上的私有集合索引。检查语句写成 `(stored_ids is None or event.id in stored_ids.ids) and any(e == event for e in storage_session.events if e.id == event.id)`：新事件在集合查找失败时直接短路跳过全表扫描；而重复 ID 或开关关闭时仍走完整的相等比对，保证结果与原路径完全一致。',
      ],
      evidence: ['id-cache', 'append-dedupe'],
    },
    {
      heading: '缓存何时失效、何时重建，以及它故意不防什么',
      body: [
        '内存索引最怕的不是慢，而是陈旧。`_stored_event_ids()` 每次用三项廉价守卫检查缓存：`stored_ids.events is not events`（列表被替换）、`stored_ids.length != len(events)`（长度变化）或 `events[-1] is not stored_ids.last`（尾元素变化），任一不符就重建集合。此外，在特性开关关闭的分支里，代码会主动重置 `storage_session._stored_event_ids = StoredEventIds()`——上游测试 `test_append_event_reads_ids_again_after_event_id_index_was_off` 专门在开关关闭期间把 `fourth` 替换进首元素（保持列表对象、长度和尾元素不变），再重新打开开关重投 `fourth` 副本，确认缓存因关闭时被清空而触发重建，去重依然准确。',
        '同时源码 docstring 也很诚实地写明了该优化的边界：如果外部代码在开关**一直开启**的状态下绕过 `append_event`，直接原地修改了中间某个元素的引用或 ID，同时保持列表对象、长度与尾元素不变，这套三项守卫不会察觉。另外，本轮仅做静态核对，未实测长会话吞吐提升，也不能将该内存索引外推到数据库或其他 `SessionService` 实现。',
      ],
      evidence: ['id-cache', 'append-dedupe', 'test-toggle'],
    },
  ],
  verification: {
    input:
      '固定提交 `e8c8a136` 的 `in_memory_session_service.py` 与 `test_session_service.py`：对照索引开关开/关切换后重投旧事件副本，以及无缓存会话对象的追加与去重。',
    assertion:
      '开关关闭再重开后重投 `fourth` 副本不产生重复事件（`[fourth.id, second.id, third.id]`）；开启开关时新事件通过集合查找短路扫描，重复 ID 仍做完整相等检查。',
    result:
      '本轮未在本地安装 `google-adk` 依赖运行 pytest，也未做吞吐基准测试；结论基于固定提交 `e8c8a136a6dc275cd537c458df10e99211702624` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 3 条引用路径、行号与符号文本。',
    limit:
      '未执行本地 pytest 与性能基准；仅涵盖 `InMemorySessionService`，不外推到 SQLite/Database/Vertex 等其他 `SessionService`。',
    command:
      '在 adk-python 仓库根目录安装测试依赖后运行：pytest -q tests/unittests/sessions/test_session_service.py -k event_id_index',
  },
  invariants: [
    '开启 `IN_MEMORY_SESSION_SERVICE_EVENT_ID_INDEX` 只缩短新事件的去重读取路径，不改变“ID 相同且事件全等才去重”的结果语义。',
    '关闭该开关时必须清空已挂在会话上的 `_stored_event_ids`，防止后续重新开启开关时沿用过期索引。',
    '索引附加在 `storage_session` 私有属性上，随会话删除而释放，不破坏会话相等性比较或 pickle 序列化。',
  ],
  codeExcerpts: [
    {
      title: '集合短路 + 完整相等兜底',
      lang: 'python',
      code: `if (stored_ids is None or event.id in stored_ids.ids) and any(
    e == event for e in storage_session.events if e.id == event.id
):
    return event  # 幂等跳过重复事件与重复 state_delta`,
      caption: '摘自 `in_memory_session_service.py` 的核心短路判断：新事件不扫列表，重复 ID 仍核对完整相等性。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.17',
      ref: 'e8c8a13',
      url: 'https://github.com/google/adk-python/commit/e8c8a136a6dc275cd537c458df10e99211702624',
      change: '在 `InMemorySessionService.append_event` 中引入开关门控的事件 ID 缓存索引，使新事件去重免于全历史扫描并在开关关闭时自动失效。',
    },
  ],
  engineeringChecklist: [
    '为内存列表加辅助哈希索引时，把索引挂在主对象生命周期内并在特性开关关闭时主动失效，防止切开关后读到过期集合。',
    '把索引仅当成“快速否定过滤器（bloom/set filter）”，命中后仍做业务相等性校验，避免 ID 复用或测试固定 UUID 导致误丢数据。',
    '在文档中明确写出缓存失活守卫覆盖不到哪些原地篡改路径，提醒调用方不要绕过服务接口直接改内部列表。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'agent-loop-protocol'],
  relatedArticleIds: ['google-adk-launch', 'google-adk-context-architecture'],
};

export default teardown;
