import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'loom-recoverable-working-memory-archive',
  repo: 'ClickHouse/loom',
  repoUrl: 'https://github.com/ClickHouse/loom',
  language: 'Python',
  subsystem: 'compaction',
  commitSha: 'b0cc30cbddf693949240b4e541832587f1ae1b66',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '压缩工作记忆后，旧正文还能用书签找回来吗？',
  subtitle: '先归档原文，再提交指针，重试时重新核对块',
  difficulty: '进阶',
  readMinutes: 5,
  oneLiner: '工作记忆里有已完成的步骤和仍需保留的假设。Loom 可用书签替代已完成的原文。两次写入之间若块内容发生变化，会按最新内容重新计算切片。',
  keyFindings: ['块的切片计划在当前 head 重新确认后才引用已经持久化的原文。', '共享相同文本的归档按所有者隔离，同所有者重复使用不会缩短先前的到期时间。'],
  sourceFiles: [
    {
      id: 'plan',
      path: 'server/memory/app/working_memory.py',
      symbol: 'handle_working_memory_compact',
      lines: [1240, 1365],
      role: '预选切片和尾部内容，校验权限和长度',
    },
    {
      id: 'permission',
      path: 'server/memory/app/working_memory.py',
      symbol: '_refuse_labelled_compaction',
      lines: [896, 909],
      role: '存档端无法承载块标签时拒绝原文转移',
    },
    {
      id: 'archive',
      path: 'server/memory/app/working_memory.py',
      symbol: '_offload_slice',
      lines: [920, 973],
      role: '按所有者归档键复用正文并检查生命周期',
    },
    {
      id: 'scope-key',
      path: 'server/memory/app/context_offload.py',
      symbol: 'content_key',
      lines: [41, 48],
      role: '同文本不同所有者产生不同归档键',
    },
    {
      id: 'commit',
      path: 'server/memory/app/working_memory.py',
      symbol: '_write_block_with_offload',
      lines: [976, 1025],
      role: '释放块锁后归档，重读 head 并按新计划重试',
    },
    {
      id: 'roundtrip',
      path: 'tests/unit/test_working_memory_compact.py',
      symbol: 'test_compact_replace_prefix_chars_and_fetch_roundtrip',
      lines: [120, 157],
      role: '对照热块文本、外部书签及取回原文',
    },
    {
      id: 'label-test',
      path: 'tests/unit/test_working_memory_compact.py',
      symbol: 'test_compact_and_overflow_append_refuse_labelled_content_without_writing_blob',
      lines: [558, 625],
      role: '有标签的显式归档与溢出归档零写入，未溢出的普通追加照常写',
    },
    {
      id: 'narrow-test',
      path: 'tests/unit/test_working_memory_compact.py',
      symbol: 'test_a_narrow_token_can_keep_the_block_but_cannot_archive_it',
      lines: [1294, 1321],
      role: '窄作用域拒绝归档，未归档的无操作与普通追加仍可返回',
    },
    {
      id: 'race',
      path: 'tests/unit/test_working_memory_compact.py',
      symbol: 'test_compact_retries_when_block_changes_between_offload_and_commit',
      lines: [507, 554],
      role: '改 head 后存两份归档，块只指向新原文',
    },
    {
      id: 'ttl',
      path: 'tests/unit/test_working_memory_compact.py',
      symbol: 'test_compact_preserves_longest_ttl_in_both_orders',
      lines: [671, 726],
      role: '两种顺序核对相同键的有效期保留',
    },
    {
      id: 'ack',
      path: 'tests/unit/test_working_memory_compact.py',
      symbol: 'test_compact_lost_ack_keeps_stored_bookmark_fetchable',
      lines: [894, 918],
      role: '模拟写落库但未应答并按书签取回',
    },
    {
      id: 'ownership',
      path: 'tests/unit/test_working_memory_compact.py',
      symbol: 'test_erasing_one_archive_owner_preserves_the_other_copy',
      lines: [1225, 1248],
      role: '模拟清理一个所有者后还能取回另一个',
    },
  ],
  sections: [
    {
      heading: '把已经完成的步骤移出去',
      body: [
        '工作记忆块里前两段记录已完成的步骤，尾部是一条活跃假设。选择给定字符数的前缀后，先核对合并标签及由书签、摘要、尾部形成的新块长度。归档表无法保留分开存储的标签或受众移除记录，遇到这两类约束会拒绝压缩。已收窄作用域的请求也会在写归档前被拒，原因是回取归档需要 namespace 范围。',
        '非受限块把前缀存成归档 blob，工作块保留书签、可选摘要和尾部。返回给调用者的书签只含归档键、字节数和行数，摘要保留在块中。夹具从 `archived_blob_key` 调 `context.fetch`，逐字比对前缀，并确认尾部保持原样。',
      ],
      evidence: ['plan', 'permission', 'archive', 'roundtrip', 'label-test', 'narrow-test'],
    },
    {
      heading: '两个客户端压缩同一块时，要重做切片计划',
      body: [
        '第一次计划压缩 `old1`，已存归档时块却被另一写者改成 `new1`。代码不在块锁里写独立归档；提交时重新读块并计算计划，旧归档的切片和摘要匹配不上，就存新归档再提交。夹具观察到两份归档，最后工作块只引用 `new1` 的键。',
        '过时的归档留到其 TTL。另一个块可能已经共享它，或者刚才的写已经落地但回执丢失。模拟 ClickHouse 在块写入后抛超时，客户端得到 `outcome_unknown`，但实际落地书签仍能取回旧原文。删除疑似孤儿会在这个时序里破坏已经成功的引用。',
      ],
      evidence: ['commit', 'race', 'ack'],
    },
    {
      heading: '相同前缀能复用到什么范围？',
      body: [
        '同一 namespace 内，同一个人两个块的前缀相同，可共用一份归档。先写一天再请求 60 秒会保留原期限，反过来会扩展期限。相同正文归属 Alice 和 Bob 时使用不同归档键。测试人工删掉 Alice 在假存储中的记录后，Bob 凭自己的键仍可恢复原文。',
      ],
      evidence: ['archive', 'scope-key', 'ttl', 'ownership'],
    },
  ],
  verification: {
    input: '压缩有明确前缀和尾部的块，归档后并发改写 head；随后模拟存储确认丢失、同文重复 TTL 和不同 owner。',
    assertion: '书签能够恢复原前缀，并发后只引用基于新 head 的正确切片，归档不因确定性未知或他人的清理而失效。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核对了精确原文回取、重试选择新版本、确认丢失、TTL 和所有者隔离的断言。',
    limit: '假 ClickHouse/PG 使用预设回执模拟；所有者场景为人工移除，不代表已端到端验证实际擦除任务。',
  },
  invariants: ['块提交前必须对当前切片存在匹配的已写归档。', '同所有者和内容的重复压缩不会用更短的期限替换仍有效的长归档。'],
  engineeringChecklist: ['让第二次读取保存不同前缀，检查两份归档与最终书签实际指向。', '制造块写后失联，再从实际 head 的书签恢复旧正文。', '用相同前缀服务两个所有者，清掉其中一份后用另一份书签恢复。'],
};

export default teardown;
