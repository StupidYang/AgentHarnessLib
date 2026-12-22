import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'hermes-tui-compaction-carry',
  repo: 'NousResearch/hermes-agent',
  repoUrl: 'https://github.com/NousResearch/hermes-agent',
  language: 'Python',
  subsystem: 'compaction',
  commitSha: '9815f5c5f1dee343fa42a90b70798cbf5238ce07',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'Hermes 原地压缩时，刚发但尚未落盘的消息会消失或重复吗？',
  subtitle: '拆解 `tui_gateway/session_registry.py` 的 `_reconcile_display_with_live`：按持久 ID 锚定实时尾部，保留新发输入并过滤已展示的携带提示。',
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner:
    'TUI 网关在合并持久化展示记录（`db_display`）与内存实时历史（`in_memory`）时，原地压缩会把旧提示携带到新窗口里，同时用户刚发的新消息可能还没落盘。如果只按 `(role, text)` 匹配锚点，重复文本会吞掉未落盘的新消息；如果不去重携带副本，既有提示又会在界面里出现两遍。',
  keyFindings: [
    '`_reconcile_display_with_live()`（`session_registry.py` L810-840）以持久化的 `db_display` 为基座，通过 `_durable_ids()` 查找 `db_display[-1]` 在内存历史里的锚点 `last_shared`，只拼接锚点之后的内存尾部（`tail = in_memory[last_shared + 1:]`）。',
    '针对压缩携带出来的副本，代码先收集 `displayed = {_carried_text_key(msg) for msg in db_display}`，仅过滤尾部中精确命中 `displayed` 的携带副本，绝不误删用户新发出的同文本消息或无 ID 轮次。',
    '两笔固定提交（`9815f5c5` 与 `c87f5990`）及 `test_tui_gateway_server_live_history.py` 对照了 DB 未追上/已追上、以及热恢复与分支中的携带提示不混入实时尾部；但该机制仅管单网关内存与 DB 视图对齐，不是跨进程落盘保证。',
  ],
  sourceFiles: [
    {
      id: 'hermes-reconcile-live-history',
      path: 'tui_gateway/session_registry.py',
      symbol: '_reconcile_display_with_live',
      lines: [810, 845],
      role: '合并 DB 展示历史与内存实时历史：按持久 ID 找共享锚点并只过滤已展示的携带副本，保留未落盘的新发尾部。',
    },
    {
      id: 'test-hermes-live-history-carry',
      path: 'tests/tui_gateway/test_tui_gateway_server_live_history.py',
      symbol: 'test_in_place_carry_keeps_a_fresh_send_only_while_the_db_is_not_ahead',
      lines: [105, 175],
      role: '对照热恢复/分支中的携带提示不混入实时尾部，以及原地压缩时 DB 未追上 vs 已追上的新发输入去重边界。',
    },
    {
      id: 'hermes-carried-text-key',
      commitSha: 'c87f5990cd8c02baeb2813759cedf49a59309789',
      path: 'tui_gateway/session_registry.py',
      symbol: '_carried_text_key',
      lines: [780, 822],
      role: '演进（c87f5990）：通过 `_carried_text_key` 精确识别携带提示键，避免复制既有提示同时保留新发同文本消息。',
    },
    {
      id: 'hermes-uid-carry-timestamps',
      commitSha: '54ef35800906cc22402d6ca481aeba4532da06b3',
      path: 'persistence/sqlite/conversation/_store/uid_carry.py',
      symbol: '_carry_uid_timestamps',
      lines: [10, 65],
      role: '演进（T-74-E1）：按消息 UID 而非纯文本继承压缩后时间戳，保证多轮相同文本压缩后各自逐 UID 写入一次且原时间不变。',
    },
    {
      id: 'test-hermes-uid-carry',
      commitSha: '54ef35800906cc22402d6ca481aeba4532da06b3',
      path: 'tests/persistence_sqlite/conversation_store/test_compaction_carry_timestamp.py',
      symbol: '_active',
      lines: [30, 90],
      role: '令多轮返回相同文本并连续压缩两次，逐 UID 验证写入一次且原始时间戳保持不变。',
    },
  ],
  diagramTitle: 'Hermes TUI 网关合并 DB 展示历史与内存实时尾部',
  diagramCaption: '先以持久 ID 锚定最后一条共享记录，再对内存尾部滤除已展示的压缩携带副本，保留真正未落盘的新输入。',
  diagramSvg: `<svg viewBox="0 0 820 238" width="820" height="238" role="img" aria-label="Hermes TUI 原地压缩实时尾部合并流程">
  <rect x="1" y="1" width="818" height="236" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="190" height="142" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="113" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">输入两份视图</text>
  <text x="113" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">db_display（完整基座）</text>
  <text x="113" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">可能滞后一次 flush</text>
  <text x="113" y="132" font-size="11.5" text-anchor="middle" fill="var(--text)">in_memory（最新尾部）</text>

  <path d="M212 95h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="244" y="24" width="268" height="142" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="378" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">_reconcile_display_with_live</text>
  <text x="378" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">1. 按 _durable_ids 找 last_shared</text>
  <text x="378" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">2. 切出 tail = in_memory[last_shared+1:]</text>
  <text x="378" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">3. 过滤 _carried_text_key 在 DB 已显项</text>

  <path d="M516 95h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="548" y="24" width="254" height="142" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="675" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">最终展示列表</text>
  <text x="675" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">DB 未追上 → 保留未落盘新发</text>
  <text x="675" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">DB 已追上 → 不重复显示旧提示</text>
  <text x="675" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">热恢复/分支携带提示不混尾部</text>

  <rect x="18" y="182" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="205" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">仅解决单网关内存与持久化展示视图的一致性合并，不构成跨进程落盘保证。</text>
</svg>`,
  sections: [
    {
      heading: '为什么按文本找锚点会吞掉重复新消息，而粗暴拼接又会复制压缩携带提示',
      body: [
        '在 Hermes TUI 网关里，持久化表 `db_display` 保留了完整的展示谱系（含验证候选行），但可能滞后于最新一次未 flush 的用户发送；而内存里的 `in_memory` 持有最新轮次，却是经过压缩折叠后的模型视图。',
        '`_reconcile_display_with_live()` 先用持久 ID（`_durable_ids(db_display[-1])`）在内存历史中定位最后一条共享消息 `last_shared`（而不是按 `(role, text)` 盲匹配，否则用户连续发两次 `"ok"` 时会误锚到最后一条而把未落盘的新 `"ok"` 吞掉）。切出共享点之后的内存尾部后，再借助 `_carried_text_key()` 滤除压缩携带过来且已经在 `db_display` 里出现过的副本，只保留真正尚未落盘的新发消息。',
      ],
      evidence: ['hermes-reconcile-live-history', 'hermes-carried-text-key', 'test-hermes-live-history-carry'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `hermes-agent` 依赖运行 pytest；结论基于固定提交 `9815f5c5`、`c87f5990` 与 `54ef3580` 的源码与单测静态核对，不代表跨进程落盘或旧数据库迁移保证。',
      },
    },
    {
      heading: '演进（T-74-E1）：压缩后相同文本为何不能据此认成同一条？',
      body: [
        '衔接原地压缩的未落盘携带行为，在 SQLite 持久化层如果按消息文本去匹配压缩前后的时间戳，一旦连续八轮出现相同短文本（例如多次回复同一指令）并压缩两次，后几轮就会错认成第一轮而覆盖时间戳或吞掉写入。提交 `54ef3580` 在 `uid_carry.py` 的 `_carry_uid_timestamps` 中严格按消息 UID 继承原时间戳，确保每条消息逐 UID 仅写入一次且原时间不变（`test_compaction_carry_timestamp.py` 静态核验，不泛化旧数据库迁移）。',
      ],
      evidence: ['hermes-uid-carry-timestamps', 'test-hermes-uid-carry'],
    },
  ],
  verification: {
    input:
      '固定提交 `9815f5c5` 与 `c87f5990` 的 `session_registry.py` 与 `test_tui_gateway_server_live_history.py`：模拟 DB 未追上、DB 已追上、重复文本未落盘以及热恢复/分支携带提示场景。',
    assertion:
      'DB 未追上时保留刚发但未落盘的新消息；DB 已追上时不重复展示携带提示；热恢复与分支中的携带提示不混入实时尾部。',
    result:
      '本轮未在本地安装 `hermes-agent` 依赖运行 pytest；结论基于两笔固定提交源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 3 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未覆盖多进程并发写同一 SQLite 库或进程崩溃断电时的落盘持久性。',
    command:
      '在 hermes-agent 仓库安装测试依赖后运行：pytest -q tests/tui_gateway/test_tui_gateway_server_live_history.py',
  },
  invariants: [
    '合并持久化展示历史与内存实时尾部必须优先按持久 ID 锚定，禁止用纯文本匹配覆盖未落盘的同文本新输入。',
    '压缩携带的既有提示仅按精确携带键过滤，不得误删新发消息，也不得让携带提示混入热恢复或分支的实时尾部。',
  ],
  codeExcerpts: [
    {
      title: '按持久 ID 锚定并过滤已展示的压缩携带副本',
      lang: 'python',
      code: `anchor_ids = _durable_ids(db_display[-1])
last_shared = max((i for i, m in enumerate(in_memory) if _durable_ids(m) & anchor_ids), default=-1)
displayed = {k for m in db_display if (k := _carried_text_key(m)) is not None}
tail = in_memory[last_shared + 1 :]
return db_display + [m for m in tail if _carried_text_key(m) not in displayed]`,
      caption: '本站伪代码，提炼 `_reconcile_display_with_live()` 的锚定与去重核心逻辑。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '9815f5c / c87f599',
      url: 'https://github.com/NousResearch/hermes-agent/commit/9815f5c5f1dee343fa42a90b70798cbf5238ce07',
      change: '在 `tui_gateway/session_registry.py` 中用持久 ID 锚定与 `_carried_text_key` 过滤，保证原地压缩与热恢复/分支切换时不丢未落盘新发、不重复展示既有提示。',
    },
    {
      date: '2026.12.20',
      ref: '54ef358',
      url: 'https://github.com/NousResearch/hermes-agent/commit/54ef35800906cc22402d6ca481aeba4532da06b3',
      change: '【T-74-E1 演进】`uid_carry.py` 的 `_carry_uid_timestamps` 改按 UID 继承压缩后时间戳，多轮相同文本连续压缩两次仍逐 UID 写一次且原时间不变（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '展示历史与内存实时历史合并时，务必给消息赋予持久 ID 作为对齐锚点，避免用户发两次相同短文本触发误去重。',
    '对原地压缩携带到新窗口的旧提示加独立标记键，区分“系统携带副本”和“用户重新发出的同文本消息”。',
  ],
  relatedLessonIds: ['context-engineering', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-context-engineering'],
};

export default teardown;
