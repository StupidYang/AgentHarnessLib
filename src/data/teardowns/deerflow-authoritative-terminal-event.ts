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
  subtitle: '从运行终态确认，到 SSE 缺口和持久证据分页',
  difficulty: '专家',
  readMinutes: 6,
  oneLiner: '模型最后一段正文、持久终态和客户端看到的最后一帧各有自己的确认时机。SSE 已清理时，缺口告诉消费者哪些进度不能重放。仍保存在数据库里的证据有一条单独的快照读取路径。',
  keyFindings: ['发布失败会记录警告并继续确认，确认失败才使本次证据收尾报错。', '按游标重放遇到已清理的流，客户端会收到回放缺口。', '持久证据分页优先把放不下的完整事件留到下一页，只有单独一页也放不下时才考虑预览。', '周期回收只会把线程投影为 error，前提是最新运行确实被回收且线程还在显示 running。'],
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
    {
      id: 'evidence-seal-terminal',
      path: 'backend/packages/harness/deerflow/runtime/runs/worker.py',
      symbol: 'seal_completed_evidence',
      lines: [2707, 2757],
      role: '日志缓冲排空后确认 run.end，生成回执并封存运行证据',
      commitSha: '66625ffdbcd1f726883ddb01c504315fe8d3eb44',
    },
    {
      id: 'evidence-sse-gap',
      path: 'backend/app/gateway/services.py',
      symbol: 'missing_stream_frame',
      lines: [3849, 3870],
      role: 'SSE 缺口只通知消费者重载持久状态，无证据快照游标转换',
      commitSha: '66625ffdbcd1f726883ddb01c504315fe8d3eb44',
    },
    {
      id: 'evidence-snapshot',
      path: 'backend/packages/harness/deerflow/extensions/completed_run_evidence.py',
      symbol: 'get_snapshot',
      lines: [171, 220],
      role: '基于运行和证据修订生成固定序号上界的快照',
      commitSha: '66625ffdbcd1f726883ddb01c504315fe8d3eb44',
    },
    {
      id: 'evidence-resolve',
      path: 'backend/packages/harness/deerflow/extensions/completed_run_evidence.py',
      symbol: '_resolve_snapshot',
      lines: [247, 255],
      role: '每次分页重查快照作用域、所属运行和保留版本',
      commitSha: '66625ffdbcd1f726883ddb01c504315fe8d3eb44',
    },
    {
      id: 'evidence-page',
      path: 'backend/packages/harness/deerflow/extensions/completed_run_evidence.py',
      symbol: 'read_events',
      lines: [303, 350],
      role: '读取快照内的事件，按序列化页面大小延后或截短候选，游标推进到实际返回的序号',
      commitSha: '66625ffdbcd1f726883ddb01c504315fe8d3eb44',
    },
    {
      id: 'evidence-body',
      path: 'backend/packages/harness/deerflow/extensions/completed_run_evidence.py',
      symbol: '_read_event',
      lines: [265, 301],
      role: '按正文和元数据字节长度限制读取，估算结构化内容紧凑序列化后的大小',
      commitSha: '66625ffdbcd1f726883ddb01c504315fe8d3eb44',
    },
    {
      id: 'evidence-boundary-test',
      path: 'backend/tests/test_completed_run_evidence.py',
      symbol: 'test_event_pages_preserve_structured_results_across_byte_boundary',
      lines: [406, 429],
      role: '验证 4096 字节分页结果、普通第二页完整值和比该页实际少一字节时的预览',
      commitSha: '66625ffdbcd1f726883ddb01c504315fe8d3eb44',
    },
    {
      id: 'evidence-next-test',
      path: 'backend/tests/test_completed_run_evidence.py',
      symbol: 'test_giant_event_preview_fits_envelope_and_advances',
      lines: [432, 450],
      role: '核对多字节正文或转义膨胀后的截断预览与下一事件仍可读取',
      commitSha: '66625ffdbcd1f726883ddb01c504315fe8d3eb44',
    },
    {
      id: 'periodic-projection',
      path: 'backend/app/gateway/deps.py',
      symbol: '_project_periodic_recovered_thread_statuses',
      lines: [858, 918],
      role: '按最新运行和线程当前状态更新，同时保护并发线程操作',
      commitSha: '63687c48e8da66de7158206b81a7830fccdad7ac',
    },
    {
      id: 'periodic-retry',
      path: 'backend/app/gateway/deps.py',
      symbol: '_retry_pending',
      lines: [939, 980],
      role: '暂未取得线程锁时保留重试队列',
      commitSha: '63687c48e8da66de7158206b81a7830fccdad7ac',
    },
    {
      id: 'periodic-test',
      path: 'backend/tests/test_gateway_run_recovery.py',
      symbol: 'test_periodic_recovery_terminalizes_stream_and_projects_thread_error',
      lines: [268, 325],
      role: '对照结束标志与线程状态投影',
      commitSha: '63687c48e8da66de7158206b81a7830fccdad7ac',
    },
    {
      id: 'newer-run-test',
      path: 'backend/tests/test_gateway_run_recovery.py',
      symbol: 'test_periodic_recovery_does_not_project_older_run_over_newer_run',
      lines: [355, 436],
      role: '较新成功、较新活跃和非 running 线程的对照',
      commitSha: '63687c48e8da66de7158206b81a7830fccdad7ac',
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
    {
      heading: '流的缺口之后，哪些证据还有地方可查？',
      body: [
        '在 `66625ffd` 中，日志缓冲先排空，确认持久 `run.end` 后才有证据回执。若执行未开始或持久封存失败，终态依旧能存在，证据封存有自己的失败状态。同一提交的 SSE 缺口帧提供运行 ID、请求的事件 ID 和 `reload_durable_state`。读持久证据时，获授权的宿主插件用 thread ID 和 run ID 另取快照，从该快照的第一页开始。每次翻页重查该快照的权限范围与保留修订，分页游标也绑定快照。SSE 的 Last-Event-ID 在这个接口没有对应位置。',
        '测试插入三个结构化工具结果，一页给 4096 字节。第一页拿到序号 1、2；序号 3 放不进剩余空间，游标仍停在 2。第二页有足够空间，返回完整的第 3 条，内容与原 JSON 相等。再把第二页上限设为比它完整序列化后的实际大小少一字节，单条事件就会带 `truncated=true`。相差的一字节来自整个页面预算，正文之外的字段、分隔符与 `has_more` 也占空间。',
        '读取器先由正文和元数据的字节长度限制数据库读取，再检查序列化页面的实际大小。当前事件连空页都放不下时，先尝试有限正文预览和空元数据，再尝试空预览。连事件标识等固定信息也放不下时，报告 `LIMIT_EXCEEDED`。巨型中文或需要转义的引号是另一组测试。第一页返回第一条预览，仍报告原正文的字节长度，游标已经越过这条事件。第二页接着返回完整的 `last`。预览截去的字节不会在下一页续传。',
      ],
      evidence: ['evidence-seal-terminal', 'evidence-sse-gap', 'evidence-snapshot', 'evidence-resolve', 'evidence-body', 'evidence-page', 'evidence-boundary-test', 'evidence-next-test'],
    },
    {
      heading: '孤儿运行的终态还有一份线程展示要修',
      body: [
        '在提交 `63687c48` 中，worker 心跳停止，run 已过租约，临时流此前还发过一帧。周期回收的夹具把结束流和线程状态更新接在同一回调：订阅最后收到结束标志，清理被安排在 60 秒后，线程状态写成 error。线程投影单独登记 `(thread_id, user_id)` 与本次回收的 run ID。',
        '线程投影先取得持久线程操作锁，再读取当前最新 run 和 thread 状态。只有最新 run 属于本批回收、线程仍显示 running，才写 error。较新的成功或运行中请求以及已显示 idle 的线程都保留。锁发生暂时冲突时，如果最新 run 仍为本批孤儿运行，或连最新 run 也暂时读不到，投影留待重试。锁内的普通读写异常记录警告并结束该待处理项。',
      ],
      evidence: ['periodic-projection', 'periodic-retry', 'periodic-test', 'newer-run-test'],
    },
  ],
  verification: {
    input: '缺失最终提交、成功后首次读流前清理临时流，以及过期 owner 留下仍显示 running 的线程。另用三条结构化事件和巨型正文检查持久证据分页。',
    assertion: '持久终态、SSE gap、证据页是否截断和线程状态分别检查。4096 字节以 1、2 / 3 分页；单事件整页少一字节时预览；预览首事件后仍可读下一条。孤儿回收仅修正与其匹配的最新 running 线程。',
    result: '按 aa404a61、02c70793、66625ffd 和 63687c48 分别静态核对实现与对应回归断言。未运行上游测试。',
    limit: '未验证真实网络投递次数、SSE 客户端到宿主证据的端到端衔接或真实插件消费质量。临时流和数据库证据有各自的可读取范围。',
  },
  invariants: ['持久终态和过程帧是否仍可重放必须独立判断。', '周期回收的 error 投影以最新运行与当前 thread 状态为双重前提。'],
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
    {
      date: '2026.12.29',
      ref: '66625ffd',
      url: 'https://github.com/bytedance/deer-flow/commit/66625ffdbcd1f726883ddb01c504315fe8d3eb44',
      change: '合入 T-532。区分 SSE 缺口与独立的数据库证据快照，核对完整事件延至下一页、单页预览和序号推进。',
    },
    {
      date: '2026.12.29',
      ref: '63687c48',
      url: 'https://github.com/bytedance/deer-flow/commit/63687c48e8da66de7158206b81a7830fccdad7ac',
      change: '补充周期孤儿回收时 run/流与线程投影的收敛条件，增加新运行与已 idle 线程对照。',
    },
  ],
  engineeringChecklist: ['分别模拟没有终态、发布异常和最终确认失败。', '核对回调返回、错误记录与内存事件数量，避免只检查正文。', '让临时流在首次读取前消失，对照带游标和不带游标的最后一帧。', '将第 3 条事件放不进上一页但能装入新页，再把单事件页缩小一字节；检查完整结果、预览及序号推进。', '回收一个过期运行后分别查 run、结束帧和 thread，另插入较新运行与 idle 线程做对照。'],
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
