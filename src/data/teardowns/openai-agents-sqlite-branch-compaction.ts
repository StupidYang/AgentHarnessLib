import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-sqlite-branch-compaction',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'compaction',
  commitSha: 'dd5cb12d6ed466555b23a5ea15ae32c82649e9ec',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenAI Agents SDK 压缩 SQLite 会话时切换分支，旧摘要会写到哪？',
  subtitle: '用快照、代次与消息行对照区分调用前撤销和写回拒绝',
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '版本校验', '并发控制'],
  scenarios: ['并发写入冲突', '上下文超长'],
  difficulty: '专家',
  readMinutes: 5,
  oneLiner: '读取主分支的历史后，用户切到了 sibling。即使两个分支开头完全相同，后台工作也不能直接覆盖当前会话。',
  keyFindings: ['切换分支和同一分支追加记录是两类失效条件，需分别验证。', '消息可能在不改变分支名称的情况下发生变化，因此写回时还要比较实际行。'],
  sourceFiles: [
    {
      id: 'ref-1',
      path: 'src/agents/extensions/memory/advanced_sqlite_session.py',
      symbol: '_get_compaction_snapshot',
      lines: [591, 633],
      role: '读取分支、代次、消息窗口和完整性',
    },
    {
      id: 'ref-2',
      path: 'src/agents/extensions/memory/advanced_sqlite_session.py',
      symbol: 'replace_suffix',
      lines: [644, 661],
      role: '重新读取消息和代次，失配就拒绝替换',
    },
    {
      id: 'ref-3',
      path: 'tests/memory/test_compaction_suffix.py',
      symbol: 'test_branch_switch_during_model_revokes_automatic_compaction',
      lines: [786, 808],
      role: '模型执行时切换分支，检查压缩接口未被调用',
    },
    {
      id: 'snapshot-check',
      path: 'src/agents/memory/openai_responses_compaction_session.py',
      commitSha: '74e6551db5c1575f403327e94558f47721b8ccb9',
      symbol: 'snapshot.complete',
      lines: [377, 412],
      role: '检查扫描完整性、回滚上限及手动请求所见窗口',
    },
    {
      id: 'after-append',
      path: 'tests/memory/test_openai_responses_compaction_session.py',
      commitSha: '74e6551db5c1575f403327e94558f47721b8ccb9',
      symbol: 'test_manual_compaction_uses_retained_history_after_append',
      lines: [468, 529],
      role: '追加后使用保留消息作为输入，不复用上一次的响应 ID',
    },
    {
      id: 'encrypted-scan',
      path: 'tests/memory/test_compaction_model_visibility.py',
      commitSha: 'a5c9c90380becbdc8f5a882e08f911b6a845918f',
      symbol: 'test_manual_encrypted_compaction_requires_complete_scan',
      lines: [857, 902],
      role: '读取上限由 2 调至 3 后才证明扫描完整，最终只提交未过期的一条',
    },
  ],
  sections: [
    {
      heading: '读取时要带走哪些证据？',
      body: [
        '快照包含分支、代次和实际读到的记录。写回时重新检查代次和窗口。如果中间有人追加内容，即使分支名称未变，观察到的行也已经不同。',
        '失配时替换函数回绝这次提交。通过检查后，它针对所选分支的结构链接操作，避免清空共享消息。',
      ],
      evidence: ['ref-1', 'ref-2'],
    },
    {
      heading: '切换发生得更早，会看到什么？',
      body: [
        '上游测试在模型运行时切到 sibling，检查自动压缩接口根本没有被调用，并确认共享开头仍存在。',
        '这个测试覆盖调用前撤销，不能把它当成一个已经返回的摘要在写库阶段被拒绝的实测。',
      ],
      evidence: ['ref-3'],
    },
    {
      heading: '追加后，到底把哪一段历史交给压缩接口？',
      body: [
        '在 `74e6551d`，手动压缩先取得分支快照。扫描不完整或超出回滚上限，都会在模型请求前抛错。策略没有选出候选时也可以直接返回，选出后还要确认作用域没换，候选所见的窗口与快照吻合。',
        '测试第一次传入 `resp-old`，策略没有触发压缩。接着追加消息再试，断言请求模式变成 `input`，`response_id` 已清空。窗口会淘汰旧消息时，传入的完整输入只有 `retained` 和 `saved` 两项，候选中却只有 `retained`。只检查候选，无法证明模型实际读到了什么。',
      ],
      evidence: ['snapshot-check', 'after-append'],
    },
    {
      heading: '读到了最新一条，能证明更早的消息都已过期吗？',
      body: [
        '另一提交 `a5c9c903` 让加密会话先写一条寿命为 10 秒的消息，时钟推进 11 秒，再写 `latest`。检索窗口只取一条，策略拒绝时读一条就够了。策略放行后，最多扫描两条恰好读满，尚不能证明已到历史开头。此时压缩调用数仍是零，存储内容不变。',
        '只把扫描上限改成 3。两条记录已经读不满这个上限，可以确认范围完整，旧消息也确已过期。模型这时才收到仅含 `latest` 的一次请求。这个测试覆盖的是扫描完整性，与前面的 SQLite 分支切换分别验证。',
      ],
      evidence: ['encrypted-scan'],
    },
  ],
  verification: {
    input: '模型运行时切到 sibling；另在读取快照后给原分支追加消息，或把加密扫描上限从 2 改到 3。',
    assertion: "前者不应调用压缩接口，后者在写回时读到的窗口与原快照不同。手动压缩追加后的历史时应放弃旧响应 ID，快照扫描不完整时无压缩调用也无替换。",
    result: '已在固定版本 dd5cb12d 核对 _get_compaction_snapshot、replace_suffix、test_branch_switch_during_model_revokes_automatic_compaction。另核对 74e6551d 的追加后请求内容及 a5c9c903 的加密扫描用例。',
    limit: '本次未运行上游测试。未验证多进程下的锁等待和性能。',
  },
  invariants: ['只比较分支名不能排除同一分支上发生的新写入。'],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'dd5cb12',
      url: 'https://github.com/openai/openai-agents-python/commit/dd5cb12d6ed466555b23a5ea15ae32c82649e9ec',
      change: '【T-220 首次建立】拆解 OpenAI Agents SDK SQLite 分支会话压缩快照的代际失效与防覆写机制（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 dd5cb12d',
      url: 'https://github.com/openai/openai-agents-python/commit/dd5cb12d6ed466555b23a5ea15ae32c82649e9ec',
      change: '切换分支和同一分支追加记录是两类失效条件，需分别验证。',
    },
    {
      date: "2026.12",
      ref: "74e6551db5c1",
      url: "https://github.com/openai/openai-agents-python/commit/74e6551db5c1575f403327e94558f47721b8ccb9",
      change: "核对手动压缩时的快照完整性，追加后按实际保留窗口组装输入。",
    },
    {
      date: "2026.12",
      ref: "a5c9c90380be",
      url: "https://github.com/openai/openai-agents-python/commit/a5c9c90380becbdc8f5a882e08f911b6a845918f",
      change: "加密读取用未满一页证明扫描完整，未能确认时不调用压缩。",
    },
  ],
  engineeringChecklist: ['分别在模型运行中切换分支和在同一分支追加记录。', '分开检查压缩调用次数、替换返回值和两个分支的共享开头。'],
  relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  relatedArticleIds: ['openai-codex-platform'],
};

export default teardown;
