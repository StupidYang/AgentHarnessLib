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
  domain: '会话与持久化',
  mechanisms: ['摘要压缩', '幂等与去重', '身份绑定'],
  scenarios: ['历史重复或丢失', '上下文超长'],
  difficulty: '专家',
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
      role: '按消息 UID 而非纯文本继承压缩后时间戳，保证多轮相同文本压缩后各自逐 UID 写入一次且原时间不变。',
    },
    {
      id: 'test-hermes-uid-carry',
      commitSha: '54ef35800906cc22402d6ca481aeba4532da06b3',
      path: 'tests/persistence_sqlite/conversation_store/test_compaction_carry_timestamp.py',
      symbol: '_active',
      lines: [30, 90],
      role: '令多轮返回相同文本并连续压缩两次，逐 UID 验证写入一次且原始时间戳保持不变。',
    },
    {
      id: "carry-submit",
      commitSha: "a931b0f4cfdf78f50cd88a7180f45c1de18613a0",
      path: "session_rules/turns.py",
      symbol: "submission_fields",
      lines: [
        1090,
        1110
      ],
      role: "合并行保留每次发送身份"
    },
    {
      id: "carry-submit-test",
      commitSha: "a931b0f4cfdf78f50cd88a7180f45c1de18613a0",
      path: "tests/agent/test_compaction_inflight_restatement_display.py",
      symbol: "test_a_request_folded_into_carriers_keeps_naming_its_send",
      lines: [
        192,
        211
      ],
      role: "两轮压缩都保有 send ID"
    },
    {
      id: "copy-number",
      commitSha: "d7b26cd3e20459e66c348f208a279c3d897bbf62",
      path: "persistence/sqlite/conversation/_store/removed_copies.py",
      symbol: "self.next_free",
      lines: [
        34,
        54
      ],
      role: "在实际出现副本的分段保留编号"
    },
    {
      id: "copy-number-test",
      commitSha: "d7b26cd3e20459e66c348f208a279c3d897bbf62",
      path: "tests/persistence_sqlite/conversation_store/test_retry_display_copies.py",
      symbol: "test_retry_keeps_a_new_equal_exchange_stored_before_the_carried_one",
      lines: [
        161,
        184
      ],
      role: "保留文字时间相同的新对话"
    },
    {
      id: "page-row-id",
      commitSha: "7cc97ea7350a834371e3744e0aa15c27bcc770bc",
      path: "apps/desktop/src/app/chat/transcript-backfill-overlap.ts",
      symbol: "durableRowIds",
      lines: [
        1,
        13
      ],
      role: "按持久行号计算重叠"
    },
    {
      id: "page-overlap",
      commitSha: "7cc97ea7350a834371e3744e0aa15c27bcc770bc",
      path: "apps/desktop/src/app/chat/transcript-backfill-overlap.ts",
      symbol: "extendRefreshPageToOverlap",
      lines: [
        246,
        330
      ],
      role: "回读重叠窗口并定位 pending send"
    },
    {
      id: "page-overlap-test",
      commitSha: "7cc97ea7350a834371e3744e0aa15c27bcc770bc",
      path: "apps/desktop/src/app/chat/transcript-backfill.compaction-order.test.ts",
      symbol: "keeps a compaction re-saved prompt ahead of its answer",
      lines: [
        87,
        108
      ],
      role: "旧页交界处仍有真实前后顺序"
    }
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
          '该夹具验证单次恢复的行集合和 UID。跨进程落盘与旧库迁移仍未实测。',
      },
    },
    {
      heading: '压缩后相同文本为何不能据此认成同一条？',
      body: [
        '衔接原地压缩的未落盘携带行为，在 SQLite 持久化层如果按消息文本去匹配压缩前后的时间戳，一旦连续八轮出现相同短文本（例如多次回复同一指令）并压缩两次，后几轮就会错认成第一轮而覆盖时间戳或吞掉写入。提交 `54ef3580` 在 `uid_carry.py` 的 `_carry_uid_timestamps` 中严格按消息 UID 继承原时间戳，确保每条消息逐 UID 仅写入一次且原时间不变（`test_compaction_carry_timestamp.py` 静态核验，不泛化旧数据库迁移）。',
      ],
      evidence: ['hermes-uid-carry-timestamps', 'test-hermes-uid-carry'],
    },
    {
      heading: "发送身份随承载正文的消息一起迁移",
      body: [
        "`a931b0f4` 合并多条消息时，保留承载原文的每次发送 ID。首个进入 `submission_id`，有多项时再带完整 `submission_ids`。测试把同一请求经两次压缩写入两个会话，两个版本的本地回读都只有一条携带 `send-1` 的请求。"
      ],
      evidence: [
        "carry-submit",
        "carry-submit-test"
      ]
    },
    {
      heading: "有相同文案的孩子和父代副本要分开",
      body: [
        "`d7b26cd3` 的 Retry 展示按已知 UID 在各个出现该 UID 的代际保留对应编号。完全相同的问题和答案可同秒出现，子代新发内容有不同 UID，取回旧回合时保留它。测试同时比较全量和分页结果。"
      ],
      evidence: [
        "copy-number",
        "copy-number-test"
      ]
    },
    {
      heading: "分页窗口也要能放回给还没有落盘行号的请求",
      body: [
        "`7cc97ea` 回读更旧页时以持久行号确定是否和屏幕已有窗口重合。若旧页已定位待匹配的发送，继续寻找重叠，无更多页时也保留已定位的结果。在较新页和旧页有重叠、而请求被重新分配更大行 ID 的测试中，仍按请求、答复顺序显示。"
      ],
      evidence: [
        "page-row-id",
        "page-overlap",
        "page-overlap-test"
      ]
    }
  ],
  verification: {
    input:
      '构造存储未追上或已追上、重复文本和两次压缩、继承分页重叠，以及未落盘请求与已持久旧页配对。',
    assertion:
      '实时尾部保留新消息。按 UID 保留同文发送的各自时间戳与 ID；压缩两代后同一发送在一份视图中只有一个承载行。全量与分页都保留子代自己的新同文交互。',
    result:
      '已分版本静态核对未落盘尾部合并、按 UID 继承时间戳、发送 ID 跨两代合并、回放中新旧实例及分页重叠的实现和上游断言。未运行相应 pytest 或桌面测试。',
    limit:
      '未运行本地 pytest，未覆盖多进程并发写同一 SQLite 库或进程崩溃断电时的落盘持久性。',
    command: "# 9815f5c5 · 在上游仓库根目录运行\npytest -q tests/tui_gateway/test_tui_gateway_server_live_history.py",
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
    {
      date: "2026.12",
      ref: "a931b0f4",
      url: "https://github.com/NousResearch/hermes-agent/commit/a931b0f4cfdf78f50cd88a7180f45c1de18613a0",
      change: "合并进承载行的用户请求保留发送 ID。"
    },
    {
      date: "2026.12",
      ref: "d7b26cd3",
      url: "https://github.com/NousResearch/hermes-agent/commit/d7b26cd3e20459e66c348f208a279c3d897bbf62",
      change: "压缩继承副本与同秒新增消息按 UID 匹配。"
    },
    {
      date: "2026.12",
      ref: "7cc97ea7",
      url: "https://github.com/NousResearch/hermes-agent/commit/7cc97ea7350a834371e3744e0aa15c27bcc770bc",
      change: "桌面翻页优先保住已找到的发送位置。"
    }
  ],
  engineeringChecklist: [
    '展示历史与内存实时历史合并时，务必给消息赋予持久 ID 作为对齐锚点，避免用户发两次相同短文本触发误去重。',
    '对原地压缩携带到新窗口的旧提示加独立标记键，区分“系统携带副本”和“用户重新发出的同文本消息”。',
    "让载着已知发送 ID 的新行比答复有更大的行号，核对双页重叠时两者的显示顺序。"
  ],
  relatedLessonIds: ['context-engineering', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-context-engineering'],
};

export default teardown;
