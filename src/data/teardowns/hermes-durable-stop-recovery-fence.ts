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
  title: 'Hermes 按下停止后，怎样避免当场重试和重启后续跑？',
  subtitle: '把停止放在请求缩减中途和持久化写入中途',
  difficulty: '专家',
  readMinutes: 3,
  oneLiner: '请求缩减后要重新检查停止信号，后台保存完成后也要核对当前修订。前者防止多发一次请求，后者防止重启后继续旧任务。',
  keyFindings: [
    '候选状态写盘时仍可能被停止动作抢先，发布前需要重新核对修订号。',
    '若旧候选已经写入，下一次对账应以当前运行状态为准。',
    '另一组 413 用例检查请求缩减后是否依然尊重停止。',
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
    {
      id: 'case-72-0',
      path: 'agent/turn_overflow.py',
      symbol: '_try_shrink_413_images',
      lines: [343, 369],
      role: '缩图返回后的中断检查',
      commitSha: '76b6726636dfcb3e3e2f22be4022b4fe88c01349',
    },
    {
      id: 'case-72-1',
      path: 'agent/turn_overflow.py',
      symbol: '_try_strip_image_parts_from_tool_messages',
      lines: [436, 447],
      role: '去除视觉内容后先检查中断',
      commitSha: '76b6726636dfcb3e3e2f22be4022b4fe88c01349',
    },
    {
      id: 'case-72-2',
      path: 'tests/agent/test_overflow_stop_and_safe_exhaustion.py',
      symbol: 'test_stop_during_a_413_request_shrink_ends_interrupted_without_another_request',
      lines: [333, 358],
      role: '两条处理路径和两个缩减结果的交叉用例',
      commitSha: '76b6726636dfcb3e3e2f22be4022b4fe88c01349',
    },
  ],
  sections: [
    {
      heading: 'Stop 返回了，磁盘上为什么还能有待恢复标记？',
      body: [
        '保存候选状态时，Hermes 在锁内分配修订号，再到锁外写入。此时用户按下停止，内存已经撤销恢复意图，较早发出的保存却可能刚写完磁盘。仅丢弃过期回调，下一次启动仍可能读到旧标记。',
        '`_persist_entry_candidate` 回到锁内检查当前键的修订号和快照代次。若先前尝试可能已经把过期候选写入存储，就需要按当前状态再做一次对账。',
        '验证时应该重新打开存储，检查 `active_turn_token` 和 `resume_pending`，还要让另一轮取得所有权，确认旧停止请求没有把新回合也清除。',
      ],
      evidence: ['hermes-persist-candidate-fence', 'test-hermes-durable-stop-fence'],
    },
    {
      heading: '另一个时间窗口：图片正在缩小',
      body: [
        '另看 `76b67266` 的请求处理路径。模型服务返回 413 后，框架可能缩小图片，也可能去掉工具消息里的图像部分。两个操作都需要时间，用户可以在这期间按下停止。',
        '测试把两种处理路径分别与“有缩减”和“没有缩减”组合。模拟函数先设置中断标志，再返回处理结果。四种情况下都要求 `interrupted` 为真，也不能带 `compression_exhausted`。如果先检查处理结果，就可能把用户停止误报成预算耗尽，或者多发一次请求。',
      ],
      evidence: ['case-72-0', 'case-72-1', 'case-72-2'],
    },
  ],
  verification: {
    input: '停止与后台保存交错；另在 413 图片缩减中途设置停止标志。',
    assertion: '重开存储后没有旧恢复标记。图片缩减的四种组合都返回 interrupted，且没有 compression_exhausted。',
    result: '本轮未在本地安装 Hermes 测试依赖运行 pytest；结论基于固定提交 `1022d5a2` 源码与 4 组单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。 另核对 76b67266。413 处理期间收到停止，无论缩图是否有效都应中断。',
    limit: '未运行本地 pytest，且控制面停止栅栏不代表外部工具调用已撤销。',
    command: '在 hermes-agent 仓库根目录安装依赖后运行：pytest -q tests/gateway/test_active_turn_recovery.py -k "stop or durable_active_turn"',
  },
  invariants: ['停止旧回合不能清掉后来取得所有权的新回合。', '请求处理过程中到达的停止信号优先于重试决定。'],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: '1022d5a',
      url: 'https://github.com/NousResearch/hermes-agent/commit/1022d5a2e7b3b53d95bcf5d7a76b2f5e7001c829',
      change: '【T-187 首次建立】拆解 Hermes Stop 后的修订号栅栏与孤儿候选对账机制（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '并稿 hermes-stop-during-413-shrink',
      url: 'https://github.com/NousResearch/hermes-agent/commit/76b6726636dfcb3e3e2f22be4022b4fe88c01349',
      change: '413 处理期间收到停止，无论缩图是否有效都应中断。',
    },
    {
      date: '2026.12.24',
      ref: '审校 1022d5a2',
      url: 'https://github.com/NousResearch/hermes-agent/commit/1022d5a2e7b3b53d95bcf5d7a76b2f5e7001c829',
      change: '停止要在当前请求和重启后的恢复状态上分别生效。',
    },
  ],
  engineeringChecklist: [
    '把 SQLite/磁盘 I/O 移出内存锁时，配套 key 级修订号校验和 `abort` 时的磁盘 `reconcile`，防止未发布候选残留在磁盘。',
    '为“Stop 后迟到旧写”与“新拥有者接管”分别写并发回归测试。',
    '让停止发生在图片处理过程中，检查结束原因和后续请求数。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'memory-and-long-running'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
