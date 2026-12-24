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
  difficulty: '进阶',
  readMinutes: 2,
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
  ],
  verification: {
    input: '模型运行时切到 sibling；另在读取快照后给原分支追加消息。',
    assertion: '前者不应调用压缩接口，后者在写回时读到的窗口与原快照不同。',
    result: '已在固定版本 dd5cb12d 核对 _get_compaction_snapshot、replace_suffix、test_branch_switch_during_model_revokes_automatic_compaction。',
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
  ],
  engineeringChecklist: ['分别在模型运行中切换分支和在同一分支追加记录。', '分开检查压缩调用次数、替换返回值和两个分支的共享开头。'],
  relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  relatedArticleIds: ['openai-codex-platform'],
};

export default teardown;
