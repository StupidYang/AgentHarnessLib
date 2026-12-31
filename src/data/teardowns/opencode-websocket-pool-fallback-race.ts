import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'opencode-websocket-pool-fallback-race',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'e8252515bcc75349643d2fe00748b319ad90a380',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '最后一帧已到，WebSocket 却还不能安全地借给下一轮',
  subtitle: '区分交换完成、socket 退役与会话回退的发布顺序',
  domain: '模型路由',
  mechanisms: ['并发控制', '流式合并', '模型回退'],
  scenarios: ['流式输出不完整', '模型请求失败'],
  difficulty: '专家',
  readMinutes: 8,
  oneLiner: '连接池的后台 reader 已把 completed 放入缓冲，自己又拿到下一帧，因额度用尽卡在入队前。消费者此时应立即收到 completed。它还要在释放会话锁前决定下一轮能否继续用这条连接。',
  keyFindings: [
    '双工 reader 认领的帧数可见于共享生命周期状态。队列里尚未出现的额外帧也会让 socket 退役。',
    '终态后排队的是连接错误时，仍正常发 Terminal 并重置连续失败；需要退役的 socket 不应复用。',
    '允许 1009 回退且请求被判定为拒绝时，sticky HTTP 状态必须先于会话解锁发布。',
  ],
  sourceFiles: [
    {
      id: 'sync-settlement',
      path: 'packages/ai-rs/crates/opencode-ai/src/transport/websocket.rs',
      symbol: 'settle_sync_core',
      lines: [2252, 2346],
      role: '关闭信箱并比较认领与已消费帧，区分尾随数据和排队错误',
    },
    {
      id: 'sync-close',
      path: 'packages/ai-rs/crates/opencode-ai/src/transport/websocket.rs',
      symbol: 'settle_sync',
      lines: [2348, 2365],
      role: '先决定退役，异步关传输，再释放会话许可',
    },
    {
      id: 'terminal-path',
      path: 'packages/ai-rs/crates/opencode-ai/src/transport/websocket.rs',
      symbol: 'process_duplex_frame',
      lines: [2391, 2407],
      role: '终帧同步结算并马上产出',
    },
    {
      id: 'stray-reader-test',
      path: 'packages/ai-rs/crates/opencode-ai/src/websocket_pool_unit_tests.rs',
      symbol: 'duplex_stray_frame_after_terminal_retires_socket_instead_of_leaving_zombie',
      lines: [1947, 2012],
      role: '让下一轮在停住的 reader 之前运行，要求立即使用新 socket',
    },
    {
      id: 'queued-close-test',
      path: 'packages/ai-rs/crates/opencode-ai/src/websocket_pool_unit_tests.rs',
      symbol: 'queued_close_after_terminal_frame_emits_terminal_and_resets_stream_failures',
      lines: [2293, 2393],
      role: '终态后排队 close 时仍发布 Terminal 并重置失败累计',
    },
    {
      id: 'delivery-guard',
      path: 'packages/ai-rs/crates/opencode-ai/src/transport/websocket.rs',
      symbol: 'is_1009_rejected',
      lines: [2453, 2513],
      role: '只将可识别的拒绝交给 fallback，第一帧后清掉工厂',
    },
    {
      id: 'idle-read',
      path: 'packages/ai-rs/crates/opencode-ai/src/transport/websocket.rs',
      symbol: 'idle_armed',
      lines: [2534, 2578],
      role: '挂起时触发 timer，并记录接受状态',
    },
    {
      id: 'fallback-lock',
      path: 'packages/ai-rs/crates/opencode-ai/src/transport/websocket.rs',
      symbol: 'handle_1009_fallback',
      lines: [2618, 2653],
      role: '会话锁内发布 sticky HTTP 模式，交出许可后创建 HTTP 结果流',
    },
    {
      id: 'fallback-test',
      path: 'packages/ai-rs/crates/opencode-ai/src/websocket_pool_unit_tests.rs',
      symbol: 'sticky_1009_fallback_transitions_before_releasing_session_lock',
      lines: [2153, 2234],
      role: '回调在锁内看见新模式，同会话下次请求无额外 socket',
    },
  ],
  sections: [
    {
      heading: '队列空了，还要看 reader 是否已经认领别的帧',
      body: [
        '如果结算时只轮询缓冲队列，刚拿到下一帧但没等到 credit 的 reader 会暂时不可见。源码在生命周期锁内结束交换并拿到已经认领的数量，随后关闭 credit 和接收队列，将它与消费者读到的帧数比较，再排空已在队列中的条目。认领数量更大就意味着有尾随数据，该 socket 在解锁前被标为退役。',
        '最后一帧经同步路径返回给消费者，实际关闭动作可以交给 Tokio。回归卡住双工 reader，要求缓冲帧立即可读，还在 reader 没有机会先被唤醒时立即启动下一次交换。下一次打开第二条连接，旧 socket 的 close 计数最终是一。',
        '队列若只是尾随一个关闭错误而无额外数据，完成原因仍成立。测试先累计三次流故障，再排入 completed 与 1006，收到 Terminal(completed) 且无 Cancellation。下一次单独失败仍留在 WebSocket，因为故障次数已经重置。',
      ],
      evidence: [
        'sync-settlement',
        'sync-close',
        'terminal-path',
        'stray-reader-test',
        'queued-close-test',
      ],
    },
    {
      heading: '允许回退时，先改变粘性路由再释放会话',
      body: [
        'WebSocket 尚未交付响应就因 1009 关闭，在错误被判定为 Rejected、配置允许且仍持有回退工厂时才可以在这一交换中发 HTTP。双工快路径一旦交付一帧便丢掉回退工厂。等待下一帧的 idle timer 只在接收队列还未就绪时检查，超时记录传输是已被对端观察还是仍不确定。',
        '进入粘性回退时，先完成同步结算并切到 HttpFallback，在持锁阶段处理需要的 socket 关闭，随后发布 Fallback 事件。半双工与双工夹具都在该事件的观察回调中检查，看到会话许可仍被持有，路由已经是 HTTP。发布后才交出许可并启动 HTTP 请求工厂。下一次执行也沿 HTTP 路由，不会再打开 WebSocket。',
      ],
      evidence: [
        'delivery-guard',
        'idle-read',
        'fallback-lock',
        'fallback-test',
      ],
    },
  ],
  verification: {
    input: '暂停 Tokio 时钟，用模拟双工和半双工 connector 注入终帧后的额外帧、排队 close，以及可回退的 1009。',
    assertion: '缓冲终态立即返回、尾随帧时换 socket、仅尾随 close 时仍发 Terminal。Fallback 事件发出时 session lock 仍在且状态已为 HTTP。',
    result: '仅静态核对 Rust 连接池和回归断言，未执行上游测试。',
    limit: '模拟传输验证本地时序，不能推断真实供方执行或已付费请求的重放安全性。',
  },
  invariants: [
    'socket 能否复用依赖已认领帧与已交付帧的差，队列是否为空不足以判断。',
    'Sticky 模式下，HTTP 路由状态在释放同会话许可前已经可见。',
  ],
  engineeringChecklist: [
    '构造一个已认领但没入队的尾随帧，在 reschedule reader 之前立即发下一轮，检查连接数。',
    '在终帧后只注入连接错误，核对 Terminal、Cancellation 和下一次失败是否触发回退。',
    '在 fallback 回调同时读到锁与路由状态，随后检查第二次请求是否重开 WebSocket。',
  ],
};

export default article;
