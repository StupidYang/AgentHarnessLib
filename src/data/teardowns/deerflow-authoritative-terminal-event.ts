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
  title: 'DeerFlow 谁能在运行真正落账后发唯一 `run.end`？',
  subtitle: '拆解 `runtime/runs/worker.py` 与 `test_run_event_stream_contract.py`：把 `run.end` 绑定到单次权威终态确认（`confirm_terminal`），防止旧 owner、重放或验证失败伪造终态。',
  difficulty: '专家',
  readMinutes: 7,
  oneLiner:
    '主链执行结束后，如果最终校验失败、或者旧租约 owner 与重复投递同时存在，谁才有资格发出唯一的 `run.end`？DeerFlow 在 `worker.py` 中把 `run.end` 收口到单一权威 `confirm_terminal` 确认点，确保事件流终态与持久存储记录一致，但同样明确不承诺外部订阅者“恰好一次”收件。',
  keyFindings: [
    '`runtime/runs/worker.py`（`aa404a61` L2660-2690）通过 `confirm_terminal()` 将终态确认收口为单一权威入口：只有在持久存储完成终态 ACK 且当前 worker 仍持有有效租约时，才发出权威 `run.end`。',
    '当根链跑完但最终验证失败时，不会抢先发成功 `run.end`；对照暂停（paused）、重新恢复（resumed）、重复投递与失租旧 owner，避免同一运行产生两条互相矛盾的终态事件。',
    '`test_run_event_stream_contract.py` 中的 `test_run_end_backend_storage_semantics_match_contract` 校验数据库与非数据库后端的 `run.end` 存储契约一致性；注意持久化唯一终态不等同于外部网络投递“恰好一次”。',
  ],
  sourceFiles: [
    {
      id: 'deerflow-worker-confirm-terminal',
      path: 'backend/packages/harness/deerflow/runtime/runs/worker.py',
      symbol: 'confirm_terminal',
      lines: [2658, 2690],
      role: '权威终态确认入口：以持久化终态 ACK 作为唯一 `run.end` 发布门控，拦截旧 owner 与未落账抢发。',
    },
    {
      id: 'test-deerflow-run-end-contract',
      path: 'backend/tests/test_run_event_stream_contract.py',
      symbol: 'test_run_end_backend_storage_semantics_match_contract',
      lines: [263, 320],
      role: '校验 `run.end` 在后端存储层与事件流契约中的终态一致性及不可重复语义。',
    },
  ],
  sections: [
    {
      heading: '为什么根链结束不能直接发 `run.end`，必须等 `confirm_terminal` 落账？',
      body: [
        '在可暂停、可恢复且带租约续期的长程 Agent 运行里，执行线程跑完根图并不等于本次运行已经权威终结：后续最终验证可能失败，或者该 worker 的租约早已被新 owner 接管。如果根链一结束就发 `run.end`，前端或下游就会先看到“成功结束”，随后又撞上持久化失败或新 owner 续跑的矛盾状态。',
        'DeerFlow 在 `worker.py`（L2658-2690）中通过 `confirm_terminal()` 把终态落账与权威 `run.end` 绑定在一起：先由后端存储确认终态持久化，再发布对应的权威终态事件（`test_run_event_stream_contract.py` L263-320 静态核验）。同时必须区分“后端事件日志里只有一条权威 `run.end`”与“外部客户端网络投递恰好一次”——后者仍需订阅端按事件 ID 幂等消费。',
      ],
      evidence: ['deerflow-worker-confirm-terminal', 'test-deerflow-run-end-contract'],
    },
  ],
  verification: {
    input: '固定提交 `aa404a61` 的 `worker.py` 与 `test_run_event_stream_contract.py`：对照根链结束后最终验证失败、暂停/恢复、重复投递与旧 owner 场景的终态存储契约。',
    assertion: '`run.end` 仅在权威终态持久化确认后发出，终态与存储一致；旧 owner 或未通过终验路径不产生伪造终态。',
    result: '本轮未在本地安装 DeerFlow 测试依赖运行 pytest；结论基于固定提交 `aa404a61` 源码与契约测试静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且不承诺外部网络推送或客户端接收层面的“恰好一次”。',
    command: '在 deer-flow/backend 目录安装依赖后运行：pytest -q tests/test_run_event_stream_contract.py',
  },
  invariants: [
    '权威 `run.end` 必须以持久化存储的终态确认（`confirm_terminal`）为前提，禁止根链结束或失租旧 owner 抢先发布。',
    '事件存储层的唯一终态契约不等同于外部网络投递的恰好一次，消费端仍须幂等去重。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'aa404a6',
      url: 'https://github.com/bytedance/deer-flow/commit/aa404a61ce8a20e2a8bc853604d2445cb4a3a471',
      change: '【T-111 首次建立】拆解 DeerFlow 权威 `run.end` 终态落账确认与存储契约边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '把终态事件发布放在持久化终态事务提交并校验租约归属之后，而不是放在业务循环 `return` 之前。',
    '为最终验证失败、暂停后恢复、旧 owner 迟到写入分别设计终态回归测试。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'multi-agent-and-harness2'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
