import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentscope-deleted-session-continuation',
  repo: 'agentscope-ai/agentscope',
  repoUrl: 'https://github.com/agentscope-ai/agentscope',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'b57044c80d481a4a2ee235d7f826f74a356755b6',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'AgentScope 删除会话后，为什么客户端还能收到一条错误？',
  subtitle: '沿启动响应、在线通知、事件日志和收件箱追踪一次删除',
  domain: '会话与持久化',
  mechanisms: ['版本校验', '锁与租约', '幂等与去重'],
  scenarios: ['消息投递失败', '并发写入冲突'],
  difficulty: '专家',
  readMinutes: 8,
  oneLiner: '延续请求已经启动，删除却先完成了。观察在线通知、持久日志和收件箱，可以区分三条不同的写入路径。',
  keyFindings: [
    '初始响应为 started，在线错误由后续事件传达。', '旧代次的结果在带存储和代次的投递路径上被拦截。',
    '活会话的空 inbox 唤醒应短路，显式续跑有独立入口。',
    '续租和登记恢复只能推进自身令牌，迟到的续租不能延长接班者的租约。',
  ],
  sourceFiles: [
    {
      id: 'agentscope-offload-generation',
      path: 'src/agentscope/app/middleware/_tool_offload_middleware.py',
      symbol: '_deliver_result',
      lines: [185, 212],
      role: '核对存储、代次和投递共用的锁范围',
    },
    {
      id: 'test-agentscope-deleted-session',
      path: 'tests/service_chat_locking_test.py',
      symbol: 'test_deleted_continuation_only_notifies_live_clients',
      lines: [252, 297],
      role: '核对 started、错误通知和持久写入次数',
    },
    {
      id: 'empty-wake',
      path: 'src/agentscope/app/_service/_chat.py',
      commitSha: '7b7bc29a079020c4e2ade5d830766f285856d987',
      symbol: 'if wakeup',
      lines: [1468, 1493],
      role: '空 inbox 的入口短路',
    },
    {
      id: 'empty-wake-test',
      path: 'tests/service_chat_channel_delivery_test.py',
      commitSha: '7b7bc29a079020c4e2ade5d830766f285856d987',
      symbol: 'test_drained_wake_skips_model_and_channel_delivery',
      lines: [488, 541],
      role: '两次唤醒只交付一次和显式续跑反例',
    },
    {
      id: 'renew-token',
      path: 'src/agentscope/app/_bus_ops.py',
      commitSha: '3d03194b59cc1b2928e876f17bab137dc8ea14b6',
      symbol: '_renew_inbox_consumer',
      lines: [1967, 2010],
      role: 'CAS 续租确认标记仍属于本运行',
    },
    {
      id: 'registration-handoff',
      path: 'src/agentscope/app/_bus_ops.py',
      commitSha: '3d03194b59cc1b2928e876f17bab137dc8ea14b6',
      symbol: 'registry_del_if',
      lines: [2042, 2097],
      role: '疑似落盘的登记按自有 token 移交并收尾',
    },
    {
      id: 'late-renew',
      path: 'tests/service_inbox_consumer_lease_test.py',
      commitSha: '3d03194b59cc1b2928e876f17bab137dc8ea14b6',
      symbol: 'test_late_renewal_never_recreates_or_extends_marker',
      lines: [100, 145],
      role: '迟到写和吞掉取消的收尾测试',
    },
    {
      id: 'register-ack-test',
      path: 'tests/service_inbox_consumer_lease_test.py',
      commitSha: '3d03194b59cc1b2928e876f17bab137dc8ea14b6',
      symbol: 'test_registration_ack_error_hands_off_only_own_work',
      lines: [253, 355],
      role: '比对队列为空、有待办和已有接班者三种情况',
    },
  ],
  diagramTitle: '收到了错误通知，不代表写入了历史',
  diagramCaption: '图示基准版本的删除场景。后文另有活会话唤醒与消费租约的后续对照。',
  diagramSvg: `<svg viewBox="0 0 820 256" width="820" height="256" role="img" aria-label="收到了错误通知，不代表写入了历史">
<rect x="1" y="1" width="818" height="254" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
<text x="26" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">观察点</text>
<text x="299" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">看到的结果</text>
<text x="551" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">能说明什么</text>
<path d="M16 48H804" stroke="var(--border)" />
<text x="26" y="79" font-size="15" font-weight="500" fill="var(--text)">延续请求</text>
<text x="299" y="79" font-size="15" font-weight="500" fill="var(--text)">started</text>
<text x="551" y="79" font-size="15" font-weight="650" fill="var(--accent)">请求已启动</text>
<path d="M16 96H804" stroke="var(--border)" />
<text x="26" y="127" font-size="15" font-weight="500" fill="var(--text)">在线通道</text>
<text x="299" y="127" font-size="15" font-weight="500" fill="var(--text)">结束原因为 error</text>
<text x="551" y="127" font-size="15" font-weight="650" fill="var(--accent)">客户端得知失败</text>
<path d="M16 144H804" stroke="var(--border)" />
<text x="26" y="175" font-size="15" font-weight="500" fill="var(--text)">事件历史</text>
<text x="299" y="175" font-size="15" font-weight="500" fill="var(--text)">空列表</text>
<text x="551" y="175" font-size="15" font-weight="650" fill="var(--accent)">通知没有追加到日志</text>
<path d="M16 192H804" stroke="var(--border)" />
<text x="26" y="223" font-size="15" font-weight="500" fill="var(--text)">后台工具投递</text>
<text x="299" y="223" font-size="15" font-weight="500" fill="var(--text)">发现会话代次不符</text>
<text x="551" y="223" font-size="15" font-weight="650" fill="var(--accent)">不向新会话投递</text>
</svg>`,
  sections: [
    {
      heading: '先看在线客户端看到什么',
      body: [
        '测试先断言响应状态是 `started`，随后检查会话事件通道只发布一次。结束原因是 `error`，提示会话已不存在。这个顺序解释了为什么只检查初始响应会误判操作成功。',
        '同一测试还检查事件日志为空，`upsert_message` 没有被调用。在线订阅者可以收到失败通知，而下次打开历史时不会读到一条凭空补写的消息。',
      ],
      evidence: ['test-agentscope-deleted-session'],
    },
    {
      heading: '同名会话重建时，旧工具该往哪里投递？',
      body: [
        '后台工具走另一条路径。配置了存储时，`_deliver_result` 在会话配置锁内读取会话，找不到就返回。如果启动工具时还记录了代次，当前代次不同也会返回。只有通过这些检查才调用 `deliver_to_inbox`。',
        '检查与投递放在同一个锁范围内，可以避免检查刚通过就被同样遵守这把锁的删除操作打断。没有配置存储时这里不会查询会话，也就不能依赖这层检查。',
      ],
      evidence: ['agentscope-offload-generation'],
    },
    {
      heading: '会话还活着，重复 wake 也可能没有工作',
      body: [
        '两个工具结果产生两次后台唤醒，而第一次运行已经一起取走两条消息。后来的 wake 在进入模型和渠道交付前读取 inbox，空时直接返回。测试断言两次 wake 只执行一次模型和交付，然后无 inbox 输入的显式续跑仍可执行第二次。',
      ],
      evidence: ['empty-wake', 'empty-wake-test'],
    },
    {
      heading: '旧消费者迟到续租时要比对所有权',
      body: [
        '另一个版本用会话消费令牌做条件续租。旧消费者释放后，正在等待的续租即使恢复，也无法重建标记或延长新消费者的 TTL。登记可能已写入却未返回确认时，恢复逻辑持 inbox 锁检查待办并尝试移除自己的令牌，随后在锁外补发唤醒。测试只有“有待办且没有接班者”收到新唤醒，已有接班者时保留新令牌。结束续租时同时设置停止事件和取消任务，驱动即使吞掉本次取消，循环也会退场。',
      ],
      evidence: ['renew-token', 'registration-handoff', 'late-renew', 'register-ack-test'],
    },
  ],
  verification: {
    input: "基准在续跑已启动后删除会话，另检查带旧 generation 的投递。续版让同一会话收到两次 wake、追加显式续跑，并在旧消费者释放后才恢复续租。",
    assertion: "基准先返回 started，随后在线发错误，事件日志为空且不写消息；旧 generation 提前返回。续版两次 wake 只执行并交付一次，显式续跑仍可再次执行。旧续租不重建令牌也不延长新 owner 的 TTL，确认丢失后只在有待办且没有接班者时补 wake。",
    result: "基准 b57044c8 的 started、错误事件与空日志来自上游断言，代次分支来自源码。续版静态比对 wake 与租约用例。",
    limit: "未运行上游测试，未模拟跨节点锁失效、生产消息总线或 Redis 延迟。",
  },
  invariants: ['核对会话与写入收件箱之间不能放开双方共用的会话配置锁。'],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: 'b57044c',
      url: 'https://github.com/agentscope-ai/agentscope/commit/b57044c80d481a4a2ee235d7f826f74a356755b6',
      change: '在 `_tool_offload_middleware.py` 中引入 `session_generation` 校验，防止已删会话被迟到回调重建，并分离在线通知与持久层写入。',
    },
    {
      date: '2026.12.24',
      ref: '审校 b57044c8',
      url: 'https://github.com/agentscope-ai/agentscope/commit/b57044c80d481a4a2ee235d7f826f74a356755b6',
      change: '删除后的延续测试返回 started，随后发送错误事件，原文声称直接返回 404。',
    },
    {
      date: '2026.12.31',
      ref: '7b7bc29a',
      url: 'https://github.com/agentscope-ai/agentscope/commit/7b7bc29a079020c4e2ade5d830766f285856d987',
      change: '补充活会话中重复后台 wake 已无工作时的入口短路。',
    },
    {
      date: '2026.12.31',
      ref: '3d03194b',
      url: 'https://github.com/agentscope-ai/agentscope/commit/3d03194b59cc1b2928e876f17bab137dc8ea14b6',
      change: '补充 inbox 消费令牌交接以及迟到续租的所有权检查。',
    },
  ],
  engineeringChecklist: [
    '延续请求已启动后删除会话，再单独让旧工具向重建的同名会话返回。', '同时观察在线错误事件、持久日志、消息写入和收件箱投递。',
    '让旧续租挂起，分别释放和换主后再放行。',
  ],
  relatedLessonIds: ['background-tasks', 'agent-loop-protocol'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
