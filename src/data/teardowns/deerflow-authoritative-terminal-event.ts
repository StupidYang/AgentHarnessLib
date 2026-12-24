import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-authoritative-terminal-event',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'aa404a61ce8a20e2a8bc853604d2445cb4a3a471',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'DeerFlow 怎样确认运行结束？旧事件无法重放时客户端会看到什么？',
  subtitle: '从生产者的最终确认追到消费者的 SSE 缺口报告',
  difficulty: '专家',
  readMinutes: 3,
  oneLiner: '模型返回最后一段正文时，网关仍可能缺少最终提交回执。若先发送成功，下游会把尚未确认的结果当成最终状态。',
  keyFindings: ['发布失败会记录警告并继续确认，确认失败才使本次证据收尾报错。', '消费者要求按游标重放时，历史缺失要单独通知，不能只回答任务成功。'],
  sourceFiles: [
    {
      id: 'ref-1',
      path: 'backend/packages/harness/deerflow/runtime/runs/worker.py',
      symbol: 'confirm_terminal',
      lines: [2660, 2686],
      role: '先读取可归属的终态，再尝试发布',
    },
    {
      id: 'ref-2',
      path: 'backend/packages/harness/deerflow/runtime/runs/worker.py',
      symbol: 'confirm_terminal_event',
      lines: [2687, 2699],
      role: '再次校验状态并要求确认成功',
    },
    {
      id: 'ref-3',
      path: 'backend/tests/test_run_event_stream_contract.py',
      symbol: 'test_authoritative_terminal_producer_matches_contract',
      lines: [587, 595],
      role: '内存事件存储中的确认与记录数量',
    },
    {
      id: 'case-49-0',
      path: 'backend/app/gateway/services.py',
      symbol: '_orphan_recovery_observed_after_heartbeat',
      lines: [450, 479],
      role: '回查 store_only 的记录并检测流缺失',
      commitSha: '02c707933b2713740dccc223509de36372b7b37f',
    },
    {
      id: 'case-49-1',
      path: 'backend/tests/test_redis_stream_cleanup_gap.py',
      symbol: 'test_sse_rechecks_store_only_run_after_cleanup_before_first_read',
      lines: [438, 509],
      role: '有无游标时比较 gap 和 end',
      commitSha: '02c707933b2713740dccc223509de36372b7b37f',
    },
  ],
  sections: [
    {
      heading: '拿不到有效状态就不要发布',
      body: [
        '`confirm_terminal` 先向运行管理器读取可归属的终态。若返回 None，回调会记录缺少最终提交确认并抛错。取得状态后，才把运行标识、状态与根输出交给 `publish_run_end`。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '发布动作失败与最终确认失败有何不同？',
      body: [
        '发布抛出异常时，代码会记警告，然后继续调用 `confirm_terminal_event`。确认函数接收一个重新读取状态的授权条件。若最终没有确认，回调就抛出异常，不会默默签发完整回执。',
        '内存测试从空存储开始，确认后读取事件列表并检查只有一条记录。',
      ],
      evidence: ['ref-2', 'ref-3'],
    },
    {
      heading: '消费者迟到，完成事件还能重放吗？',
      body: [
        '另看提交 `02c70793` 的 SSE 测试。另一台机器拿到只读运行记录时，缓存状态仍是 running。真正的生产者已经成功并清除了临时流。心跳路径重新查询存储，使用更新后的记录检查流是否缺失。',
        '如果请求带有 `Last-Event-ID`，或者启用了缺失流报告，最后一帧是 `gap`，包含 `stream_replay_gap`，不会再发 `end`。两者都没有时，测试预期是普通 `end`。持久记录可以证明运行结束，却无法补出已经删除的进度帧。',
      ],
      evidence: ['case-49-0', 'case-49-1'],
    },
  ],
  verification: {
    input: '缺失最终提交状态，或持久状态已成功但首次读流前事件被清理。',
    assertion: '无状态时中止发布；流已清理时，携带游标返回 gap，无游标且未开启缺口报告时返回 end。',
    result: '已在固定版本 aa404a61 核对 confirm_terminal、confirm_terminal_event、test_authoritative_terminal_producer_matches_contract。 另核对 02c70793。首读前流被清理，携带游标时要报告缺口，不能只返回完成。',
    limit: '本次未运行上游测试。一次内存确认不能证明跨进程或网络投递只发生一次。',
  },
  invariants: ['持久终态和过程帧是否仍可重放必须独立判断。'],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'aa404a6',
      url: 'https://github.com/bytedance/deer-flow/commit/aa404a61ce8a20e2a8bc853604d2445cb4a3a471',
      change: '【T-111 首次建立】拆解 DeerFlow 权威 `run.end` 终态落账确认与存储契约边界（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '并稿 deerflow-sse-store-only-first-read',
      url: 'https://github.com/bytedance/deer-flow/commit/02c707933b2713740dccc223509de36372b7b37f',
      change: '首读前流被清理，携带游标时要报告缺口，不能只返回完成。',
    },
    {
      date: '2026.12.24',
      ref: '审校 aa404a61',
      url: 'https://github.com/bytedance/deer-flow/commit/aa404a61ce8a20e2a8bc853604d2445cb4a3a471',
      change: '发布失败会记录警告并继续确认，确认失败才使本次证据收尾报错。',
    },
  ],
  engineeringChecklist: ['分别模拟没有终态、发布异常和最终确认失败。', '核对回调返回、错误记录与内存事件数量，避免只检查正文。', '让临时流在首次读取前消失，对照带游标和不带游标的最后一帧。'],
  relatedLessonIds: ['agent-loop-protocol', 'multi-agent-and-harness2'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
  diagramTitle: '任务完成后，客户端还能收到什么？',
  diagramCaption: '持久记录已成功、临时流已被清理，且在首次读取前发生。',
  diagramSvg: `<svg viewBox="0 0 820 208" width="820" height="208" role="img" aria-label="任务完成后，客户端还能收到什么？">
<rect x="1" y="1" width="818" height="206" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
<text x="26" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">携带游标</text>
<text x="299" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">开启流缺口报告</text>
<text x="551" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">最后一帧</text>
<path d="M16 48H804" stroke="var(--border)" />
<text x="26" y="79" font-size="15" font-weight="500" fill="var(--text)">否</text>
<text x="299" y="79" font-size="15" font-weight="500" fill="var(--text)">否</text>
<text x="551" y="79" font-size="15" font-weight="650" fill="var(--accent)">end</text>
<path d="M16 96H804" stroke="var(--border)" />
<text x="26" y="127" font-size="15" font-weight="500" fill="var(--text)">否</text>
<text x="299" y="127" font-size="15" font-weight="500" fill="var(--text)">是</text>
<text x="551" y="127" font-size="15" font-weight="650" fill="var(--accent)">gap</text>
<path d="M16 144H804" stroke="var(--border)" />
<text x="26" y="175" font-size="15" font-weight="500" fill="var(--text)">是</text>
<text x="299" y="175" font-size="15" font-weight="500" fill="var(--text)">任意</text>
<text x="551" y="175" font-size="15" font-weight="650" fill="var(--accent)">gap</text>
</svg>`,
};

export default teardown;
