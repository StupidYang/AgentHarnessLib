import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'grok-replay-buffer-flush',
  repo: 'xai-org/grok-build',
  repoUrl: 'https://github.com/xai-org/grok-build',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: '2bdd1d6a6369de0e8c68132ea4539e9abd9e14a8',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '取消一轮 Agent 时，哪条流事件要落盘，谁有权收尾',
  subtitle: 'Grok Build 的重放缓冲屏障和轮次结算租约',
  domain: '会话与持久化',
  mechanisms: ['流式合并', '事件重放', '锁与租约'],
  scenarios: ['用户中途打断', '流式输出不完整'],
  difficulty: '专家',
  readMinutes: 4,
  oneLiner: '取消会话要处理最后一段流式更新和还在运行的轮次，Grok Build 分别验证记录可交付和回调有结算权。',
  keyFindings: [
    '流式块先进入 Actor 缓冲，等待持久化前要先请求上游 flush。',
    '迟到的结束回调必须拿到当前任务的结算租约，即使 prompt ID 与 epoch 都相同也要核对真实任务身份。',
  ],
  sourceFiles: [
    {
      id: 'enqueue',
      path: 'crates/codegen/xai-grok-shell/src/session/acp_session_impl/updates.rs',
      symbol: 'send_update_full',
      lines: [251, 338],
      role: '流式块打标进入事件线',
    },
    {
      id: 'merged-chunk',
      path: 'crates/codegen/xai-grok-shell/src/session/acp_session_tests/replay_buffer_send_update_tests.rs',
      symbol: 'send_update_buffers_streaming_chunks_and_flush_sends_merged_notification',
      lines: [319, 368],
      role: '显式排空后才看到合并通知与持久化项',
    },
    {
      id: 'tail',
      path: 'crates/codegen/xai-grok-shell/src/session/acp_session_tests/replay_buffer_send_update_tests.rs',
      symbol: 'cancel_and_copyfile_handlers_flush_buffered_chunks_to_persistence',
      lines: [374, 427],
      role: '模拟取消或复制时排空，检查末段文本已经交给持久化通道',
    },
    {
      id: 'unflushed',
      path: 'crates/codegen/xai-grok-shell/src/session/acp_session_tests/replay_buffer_send_update_tests.rs',
      symbol: 'buffered_chunk_does_not_reach_persistence_without_explicit_flush',
      lines: [431, 468],
      role: '不排空时，末段不会自行进入持久化通道',
    },
    {
      id: 'ack',
      path: 'crates/codegen/xai-grok-shell/src/session/replay_events.rs',
      symbol: 'flush_replay_actor',
      lines: [102, 132],
      role: '重放事件队列有界应答',
    },
    {
      id: 'live-only',
      path: 'crates/codegen/xai-grok-shell/src/session/acp_session_tests/replay_buffer_send_update_tests.rs',
      symbol: 'available_commands_update_is_forwarded_but_not_persisted',
      lines: [470, 524],
      role: '直播可见与持久回放的直接反例',
    },
    {
      id: 'disk',
      path: 'crates/codegen/xai-grok-shell/src/session/acp_session_impl/updates.rs',
      symbol: 'flush_to_disk',
      lines: [548, 568],
      role: '重放 flush 后触发持久化屏障',
    },
    {
      id: 'finish',
      path: 'crates/codegen/xai-grok-shell/src/session/acp_session_impl/turn_end.rs',
      symbol: 'handle_completion',
      lines: [172, 205],
      role: '结算前领取租约',
    },
    {
      id: 'lease',
      path: 'crates/codegen/xai-grok-shell/src/session/acp_session_impl/turn_task.rs',
      symbol: 'claim_task_finalization',
      lines: [147, 224],
      role: '租约绑定和重查',
    },
    {
      id: 'wrong',
      path: 'crates/codegen/xai-grok-shell/src/session/acp_session_tests/turn_completion_emit_tests.rs',
      symbol: 'same_prompt_and_epoch_wrong_allocation_does_not_settle_successor',
      lines: [372, 430],
      role: '拒绝迟到的同键任务',
    },
  ],
  sections: [
    {
      heading: 'Ctrl+C 时，最后那段字可能仍在缓冲',
      body: [
        '测试先发 `he` 和 `llo`，Actor 把更新放到事件通道，立即没有发给客户端也未产生持久化项。合并缓冲被显式 flush 后，客户端看到 `hello`，持久化收到一次更新。另一个夹具在取消或复制快照的边界模拟 flush，不做这一步时最后一段仍留在 replay 缓冲。',
        '会话外部的 `flush_to_disk` 先用 `flush_replay_actor` 请求并等待应答，之后向持久化 Actor 发 `FlushAndAck`。重放应答最多等五秒，失败会被记录而持久化仍继续。因此磁盘应答不能单独证明重放缓冲的尾部也成功送达。',
        '可用命令列表更新是另一个直接反例。测试把它和一条文本通知一起发给客户端，前者有助 UI 刷新命令面板，但持久化通道明确只收到那条文本。即使后续 flush 成功，直播中的这条通知也不在重放范围里。',
      ],
      evidence: ['enqueue', 'merged-chunk', 'tail', 'unflushed', 'ack', 'disk', 'live-only'],
    },
    {
      heading: '结束回调还得证明自己在收哪一个任务',
      body: [
        '完成权的回归在相同 `prompt_id`、相同 epoch 下安装新的任务实例，再传入另一份分配身份的回调。`claim_task_finalization` 需要队首匹配且任务绑定匹配才发租约，结算过程中还可核对租约 token 与当前绑定。',
        '测试要求被拒绝的回调既不解决正在等的请求，也不取走继任任务，客户端及持久化都没有结束事件。测试流式重放的完整性与测试结算所有权需要分别走这两个阶段。',
      ],
      evidence: ['finish', 'lease', 'wrong'],
    },
  ],
  verification: {
    input: '发送可合并的流块后立刻取消或复制，另让旧任务以相同 ID 和 epoch 跨入继任者。',
    assertion: '显式 flush 后持久化接到最后一段文本；已转发的命令列表不进入重放；错误任务身份没有回执和结算副作用。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核读有无 flush 的控制组和同键不同身份回归。',
    limit: '静态读两个固定证据组，未执行端到端取消上传或模拟磁盘与网络故障。',
  },
  invariants: ['重放缓冲送达与磁盘 flush 各自提供一层应答。', '任务绑定包含轮次键和实际任务身份。'],
  engineeringChecklist: [
    '给流发送最后一块时马上触发取消，并核对客户端、磁盘和上传快照。',
    '为重放 flush 超时和持久化 Actor 断开分别检查可观测状态。',
    '用同 ID、同 epoch、不同任务身份触发旧回调，断言继任者还能正常结算。',
  ],
};

export default teardown;
