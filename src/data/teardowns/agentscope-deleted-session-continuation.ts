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
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '延续请求已经启动，删除却先完成了。观察在线通知、持久日志和收件箱，可以区分三条不同的写入路径。',
  keyFindings: ['初始响应为 started，在线错误由后续事件传达。', '旧代次的结果在带存储和代次的投递路径上被拦截。'],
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
  ],
  diagramTitle: '收到了错误通知，不代表写入了历史',
  diagramCaption: '删除后的延续请求和后台结果投递是两个入口。',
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
  ],
  verification: {
    input: '延续已经启动，但处理时会话不存在；另考察带有旧 generation 的结果。',
    assertion: '响应为 started，在线通道收到错误，日志为空且消息写入未调用。带存储的旧代次投递提前返回。',
    result: 'b57044c8 的测试明确检查 started、结束事件和空日志。代次不符的提前返回由 _deliver_result 实现推导。',
    limit: '本次未运行上游测试。两条路径分别取证，未模拟跨节点锁失效。',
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
  ],
  engineeringChecklist: ['延续请求已启动后删除会话，再单独让旧工具向重建的同名会话返回。', '同时观察在线错误事件、持久日志、消息写入和收件箱投递。'],
  relatedLessonIds: ['background-tasks', 'agent-loop-protocol'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
