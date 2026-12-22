import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'hermes-durable-stop-recovery-fence',
  repo: 'NousResearch/hermes-agent',
  repoUrl: 'https://github.com/NousResearch/hermes-agent',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '1022d5a2e7b3b53d95bcf5d7a76b2f5e7001c829',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'Hermes 用户 Stop 后，迟到的运行标记能不能复活旧回合？',
  subtitle: '拆解 `gateway/session_persistence.py` 的 `_persist_entry_candidate`：用“先落盘后发布 + 修订号栅栏 + 孤儿候选对账”拦截迟到的旧 worker 标记。',
  difficulty: '专家',
  readMinutes: 7,
  oneLiner:
    '当用户在活跃回合或恢复准备期按下 Stop 后，旧 worker 可能仍在异步把“正在运行”标记写进 SQLite；Hermes 通过 `_persist_entry_candidate` 的 key 级修订号栅栏与 `reconcile` 对账机制中止迟到旧写并补偿在途保存，确保旧回合绝不复活、新拥有者也不被误清。',
  keyFindings: [
    '`gateway/session_persistence.py`（`1022d5a2` L1128-1177）通过 `_persist_entry_candidate` 实现“持锁准备 → 无锁落盘 → 持锁核验 `key_revisions` 与全量快照代际后再发布”的 durable-before-publish 协议；若准备阶段转为 `abort` 且前一轮已写入未发布候选，先执行 `reconcile` 把磁盘对齐当前活状态，杜绝孤儿运行标记残留。',
    '`tests/gateway/test_active_turn_recovery.py`（L664-795）覆盖四组对照：运行中 Stop 清除活跃回合与待恢复标记、空闲 Stop 清除待恢复但保留投递交接令牌、独立校验各 owner 条件防误清新拥有者，以及 `test_mark_durable_active_turn_cancellation_aborts_late_worker_and_compensates_inflight_save` 验证中止迟到 worker 并补偿在途写入。',
    '需明确边界：持久停止栅栏拦住的是控制面会话状态复活，不等同于已经发出的外部工具调用被撤销或回滚。',
  ],
  sourceFiles: [
    {
      id: 'hermes-persist-candidate-fence',
      path: 'gateway/session_persistence.py',
      symbol: '_persist_entry_candidate',
      lines: [1128, 1176],
      role: '共享的 durable-before-publish 写入栅栏：结合 `key_write_lock`、`bump_key_revision_locked` 与 `reconcile` 阻止迟到候选写入复活已停止回合。',
    },
    {
      id: 'test-hermes-durable-stop-fence',
      path: 'tests/gateway/test_active_turn_recovery.py',
      symbol: 'test_mark_durable_active_turn_cancellation_aborts_late_worker_and_compensates_inflight_save',
      lines: [664, 795],
      role: '验证 Stop 后清除活跃/待恢复状态、按 owner 独立守卫不误清新拥有者，以及中止迟到旧标记并补偿在途保存。',
    },
  ],
  sections: [
    {
      heading: '为什么 Stop 之后必须用修订号栅栏 + 磁盘对账防旧标记复活？',
      body: [
        '在异步网关里，为了不把 SQLite 磁盘 I/O 放进内存大锁，运行标记常采用“读快照 → 无锁写盘 → 更新内存”的模式。一旦用户在无锁写盘间隙点了 Stop，迟到落盘的旧标记就会留在磁盘上，下次进程恢复时把本已停止的旧回合重新拉活，甚至覆盖新启动回合的拥有者。',
        'Hermes 在 `session_persistence.py`（L1128-1177）用 `_persist_entry_candidate` 给每个 `session_key` 维护递增 `revision` 与全量快照代际校验：发现并发写入或 Stop 后，立刻中止发布；若前次迭代已把未发布候选写进 SQLite，强制走一次 `reconcile` 把磁盘恢复成当前活状态（`test_active_turn_recovery.py` L664-795 静态核验；控制面停机栅栏不等同外部工具副作用已撤销）。',
      ],
      evidence: ['hermes-persist-candidate-fence', 'test-hermes-durable-stop-fence'],
    },
  ],
  verification: {
    input: '固定提交 `1022d5a2` 的 `gateway/session_persistence.py` 与 `tests/gateway/test_active_turn_recovery.py`：活跃/待恢复期间 Stop 并注入延迟旧标记写入与新拥有者对照。',
    assertion: '迟到旧标记被中止且在途写入被对账补偿，旧回合不复活；按 owner 独立校验确保新拥有者不被清掉。',
    result: '本轮未在本地安装 Hermes 测试依赖运行 pytest；结论基于固定提交 `1022d5a2` 源码与 4 组单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且控制面停止栅栏不代表外部工具调用已撤销。',
    command: '在 hermes-agent 仓库根目录安装依赖后运行：pytest -q tests/gateway/test_active_turn_recovery.py -k "stop or durable_active_turn"',
  },
  invariants: [
    '无锁落盘的会话候选状态必须在持锁核验 `key_revisions` 与全量快照代际一致后才可发布，否则重试或对账回滚。',
    'Stop 清理必须按 owner 条件独立守卫，禁止迟到旧 worker 复活旧回合或误清后续新拥有者。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: '1022d5a',
      url: 'https://github.com/NousResearch/hermes-agent/commit/1022d5a2e7b3b53d95bcf5d7a76b2f5e7001c829',
      change: '【T-187 首次建立】拆解 Hermes Stop 后的修订号栅栏与孤儿候选对账机制（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '把 SQLite/磁盘 I/O 移出内存锁时，配套 key 级修订号校验和 `abort` 时的磁盘 `reconcile`，防止未发布候选残留在磁盘。',
    '为“Stop 后迟到旧写”与“新拥有者接管”分别写并发回归测试。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'memory-and-long-running'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
