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
  title: 'OpenAI Agents SDK 开始压缩后用户切分支，摘要能否落到新分支？',
  subtitle: '拆解 `advanced_sqlite_session.py` 与 `test_compaction_suffix.py`：把分支与代际原子发布，用后缀事务防旧分支摘要覆盖新分支或较新写入。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '当 SQLite 会话在后台压缩开始后用户突然切换分支、或新写入抢先落盘时，旧分支拍下的压缩快照绝不能覆盖新分支或较新状态。OpenAI Agents SDK 在 `advanced_sqlite_session.py` 中原子发布分支与代际并校验压缩快照失效，保证并发切分支和缓行提交都不会写串。',
  keyFindings: [
    '`src/agents/extensions/memory/advanced_sqlite_session.py`（`dd5cb12d` L29-95）引入 `_CompactionSnapshot` / `_CompactionTail` 并将 `branch` 与 `generation` 一起发布（注释指出防止调用线程快照把已清空分支与新代际拼在一起）。',
    '`tests/memory/test_compaction_suffix.py`（L44-210）覆盖普通压缩、后缀事务失败回滚、后端新写入使旧快照失效（`test_new_backend_write_invalidates_snapshot`）、部分响应模式保历史，以及被取消的后缀事务在较新追加前结算完毕。',
    '上述行为依赖 `AdvancedSQLiteSession` 的 SQLite 事务与分支代际模型，不能直接推广到非 SQLite 会话后端。',
  ],
  sourceFiles: [
    {
      id: 'oa-sqlite-branch-compaction',
      path: 'src/agents/extensions/memory/advanced_sqlite_session.py',
      symbol: '_CompactionSnapshot',
      lines: [29, 95],
      role: '结合 `_CompactionSnapshot` 与分支/代际原子发布，防止压缩进行中切分支或并发写入时旧快照覆盖新状态。',
    },
    {
      id: 'test-oa-sqlite-branch-compaction',
      path: 'tests/memory/test_compaction_suffix.py',
      symbol: 'test_new_backend_write_invalidates_snapshot',
      lines: [91, 210],
      role: '对照后缀事务回滚、后端新写入使旧压缩快照失效以及取消事务在较新追加前结算。',
    },
  ],
  sections: [
    {
      heading: '分支 + 代际原子发布：旧分支摘要绝不落到新分支',
      body: [
        '长会话触发异步摘要压缩耗时可能长达数秒；如果期间用户切到了另一条分支，或者原分支上又落盘了新消息，压缩任务完成后若直接覆盖会话表，就会把旧分支的摘要写进新分支、甚至抹掉刚追加的新对话。',
        'OpenAI Agents SDK 在 `advanced_sqlite_session.py` 中把 `branch` 与 `generation` 绑定发布，并用 `_CompactionSnapshot` 在提交后缀事务前校验快照是否仍有效：一旦后端发生新写入或分支切换，旧快照自动失效（`test_compaction_suffix.py` L91-210 静态核验；结论限于 SQLite 后端，不推广至其他存储）。',
      ],
      evidence: ['oa-sqlite-branch-compaction', 'test-oa-sqlite-branch-compaction'],
    },
  ],
  verification: {
    input: '固定提交 `dd5cb12d` 的 `advanced_sqlite_session.py` 与 `test_compaction_suffix.py`：对照普通压缩、运行中切分支、后端新写入与取消后缓行提交。',
    assertion: '分支与代际原子发布；后端新写入或切分支使旧快照失效，不覆盖原分支快照及较新状态。',
    result: '本轮未在本地安装 `openai-agents` 依赖运行 pytest；结论基于固定提交 `dd5cb12d` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且不推广到非 SQLite 会话存储后端。',
    command: '在 openai-agents-python 仓库根目录安装依赖后运行：uv run pytest -q tests/memory/test_compaction_suffix.py',
  },
  invariants: [
    '压缩快照必须绑定 `(branch, generation)` 原子视图，任何并发新写入或分支切换都必须使旧快照失效。',
    '被取消或失败的压缩后缀事务必须在较新追加前完成结算或回滚，不得覆盖较新状态。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'dd5cb12',
      url: 'https://github.com/openai/openai-agents-python/commit/dd5cb12d6ed466555b23a5ea15ae32c82649e9ec',
      change: '【T-220 首次建立】拆解 OpenAI Agents SDK SQLite 分支会话压缩快照的代际失效与防覆写机制（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '异步摘要提交必须校验写入时的 `(branch, generation)` 与拍照时一致，不一致即放弃落盘。',
    '为“压缩中途切分支”和“压缩中途新消息追加”编写并发冲突测试。',
  ],
  relatedLessonIds: ['compaction-and-summarization', 'memory-and-long-running'],
  relatedArticleIds: ['openai-codex-platform'],
};

export default teardown;
