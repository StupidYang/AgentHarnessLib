import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-subagent-completion-delivery-reconciliation',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'subagent',
  commitSha: 'a1268eb4cc2a70d76830620a63e3269f291351f5',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'OpenClaw 完成提醒已写入但待办未结清，重试会不会再发？',
  subtitle: '一次提醒经过入队、消费与结清三个阶段',
  domain: '多智能体协作',
  mechanisms: ['原子写入', '幂等与去重', '任务交接'],
  scenarios: ['消息投递失败', '子任务协作异常'],
  difficulty: '专家',
  readMinutes: 2,
  oneLiner: '父会话已经收到子任务结果，结清标记却没写完。恢复时先查原作用域里的消费记录，才能判断是否需要再次投递。',
  keyFindings: [
    '提交请求一起携带队列项、预期状态与子任务信息。', '已消费结果可用于结清原来的交付记录。', '相同提交重放时，测试检查了队列和所有者是否保持不变。',
    "未消费的通知在网关排空时留待续投；摘要超时后仍可从已写入的子结果继续。",
  ],
  sourceFiles: [
    {
      id: 'openclaw-completion-admission',
      path: 'src/agents/subagents/completion/subagent-completion-admission.store.ts',
      symbol: 'canSettleChildStatus',
      lines: [207, 228],
      role: '核对运行归属与已消费状态',
    },
    {
      id: 'test-openclaw-completion-admission',
      path: 'src/agents/subagents/completion/subagent-completion-admission.store.test.ts',
      symbol: 'reconciles an already-consumed pending history result',
      lines: [202, 260],
      role: '已消费对账和重复提交',
    },
    {
      id: 'admit',
      path: 'src/agents/subagents/completion/subagent-completion-admission.store.ts',
      symbol: 'admitSubagentCompletion',
      lines: [448, 469],
      role: '队列与子任务记录共同提交',
    },
    {
      "id": "drain",
      "commitSha": "efb26001eef730f36103c53d8fbeacbb71c21182",
      "path": "src/agents/subagents/announce/subagent-announce.requester-settle-wake.ts",
      "symbol": "resolveRequesterDeliveryOutcome",
      "lines": [
        630,
        664
      ],
      "role": "排空时未交付跳过批次结清。"
    },
    {
      "id": "drain-test",
      "commitSha": "efb26001eef730f36103c53d8fbeacbb71c21182",
      "path": "src/agents/subagents/announce/subagent-announce.requester-settle-wake.test.ts",
      "symbol": "leaves an unconsumed dispatch pending",
      "lines": [
        161,
        180
      ],
      "role": "无重启原因的交付拒绝，第二次才结清。"
    },
    {
      "id": "detach",
      "commitSha": "e992964fd719ca2493a1b1f9784dc137c3f6df2c",
      "path": "src/agents/subagents/registry/subagent-registry-lifecycle-cleanup.ts",
      "symbol": "runWithSubagentCleanupWorkAdmission",
      "lines": [
        63,
        76
      ],
      "role": "清理脱开父聊天准入。"
    },
    {
      "id": "detach-test",
      "commitSha": "e992964fd719ca2493a1b1f9784dc137c3f6df2c",
      "path": "src/gateway/server-plugin-in-process-dispatch.caller-lifetime.test.ts",
      "symbol": "assertCallerAdmissionCurrent",
      "lines": [
        119,
        174
      ],
      "role": "父许可关闭后仍能读接纳回合的目标存储。"
    },
    {
      "id": "late",
      "commitSha": "f14804c27c92fa117f8386a44a961cd88143dcaa",
      "path": "src/agents/embedded-agent-runner/run/attempt-transcript-helpers.ts",
      "symbol": "normalizeCompactionRecoveryTranscriptTail",
      "lines": [
        92,
        115
      ],
      "role": "删除不能继续的尾行并使用持久历史建模型视图。"
    },
    {
      "id": "commit",
      "commitSha": "f14804c27c92fa117f8386a44a961cd88143dcaa",
      "path": "src/agents/embedded-agent-runner.compaction-timeout-result.test.ts",
      "symbol": "commitBackgroundResultToSession",
      "lines": [
        90,
        114
      ],
      "role": "摘要调用窗口中持久提交子结果。"
    },
    {
      "id": "late-test",
      "commitSha": "f14804c27c92fa117f8386a44a961cd88143dcaa",
      "path": "src/agents/embedded-agent-runner.compaction-timeout-result.test.ts",
      "symbol": "await resultSaved",
      "lines": [
        158,
        176
      ],
      "role": "超时后重开持久历史和发下一轮模型请求，各仅见一次结果。"
    },
  ],
  sections: [
    {
      heading: '提醒已经入队，为什么重试还要先查原记录？',
      body: [
        '设父会话已经消费了子任务结果，但负责结清待办的进程随后退出。恢复时看到未结清标记就再发一次，会在父会话里制造重复提醒。',
        '提交路径把预期状态、子任务信息和队列项放入同一份写请求，回执按写入标识和运行标识解析。决定能否结算时还要检查当前记录是否仍属于预期的运行。',
        '测试分别覆盖历史结果已经消费和相同请求再次到达。前者应能把交付状态对账为已送达，后者确认已有结果且不重写队列或所有者记录。',
      ],
      evidence: ['openclaw-completion-admission', 'test-openclaw-completion-admission', 'admit'],
    },
    {
      "heading": "网关正排空，未送达的待办仍欠一次交付",
      "body": [
        "派发先准备好，网关开始关停，发送返回 delivered=false，错误只说 Gateway is shutting down，没带 restart 字段。收尾回读批次，确认未交付且网关处于 drain，直接返回 false，暂不 completeBatch。测试第一次结清零次，复位网关后从同一批次续投才成功。两次调用最终只结清一次。"
      ],
      "evidence": [
        "drain",
        "drain-test"
      ]
    },
    {
      "heading": "父聊天离开后，要用子回合自己的存储许可",
      "body": [
        "生命周期清理入口脱开请求工具身份以及父聊天的存储上下文。夹具先让父聊天接纳目标回合，暂停目标，再撤销父许可。目标恢复后没有继承旧绑定，按自身目标读取 storage-child。存储准入结束与子结果可投递范围分开，测试只验证前者不扼杀已接纳的子回合。"
      ],
      "evidence": [
        "detach",
        "detach-test"
      ]
    },
    {
      "heading": "压缩超时后重开，下一轮还能见到迟到结果",
      "body": [
        "在另一固定版里，主回合等摘要时给该会话持久提交一条子任务 finding，提交返回 ok。主轮随后超时，收尾删的是不能继续的消息尾部，并以存储历史重建模型视图。夹具在超时后重开会话读到一条 finding，关闭压缩再发一轮，在实际请求中也只看到它一次。判断超时的对象应该是上一轮请求；结果的存储和放置继续核对。"
      ],
      "evidence": [
        "late",
        "commit",
        "late-test"
      ]
    },
  ],
  verification: {
    input: "基准对照已消费待办、暂时数据库失败、重放与清理。续版在网关排空时拒送，撤销父聊天的存储许可，以及在摘要即将超时时持久写入一条子任务结果。",
    assertion: "已消费结果可以结清，重交确认不改写已有队列和所有者。排空时未消费待办保留，复位后重投才结清一次。父许可撤销后子回合仍读取自己的存储。重开后的下一轮模型请求只含一次已持久化 finding。",
    result: "基准 a1268eb4 已静态核对，原引用曾通过 npm run check:sources。续版各自静态核对派发、存储准入与模型输入断言。",
    limit: "未运行上游 Vitest。未验证外部通知的端到端恰好一次、远端 worker 重启或接收方重新授权。",
    command: "# a1268eb4 · 在上游仓库根目录运行\npnpm vitest run src/agents/subagents/completion/subagent-completion-admission.store.test.ts",
  },
  invariants: [
    '完成提醒队列与原生 owner 必须原子提交，重放时先在原作用域对账已消费待办再确认，不得重复写入。',
    '暂时数据库失败时必须保留未送达状态，不得提前标记完成或静默丢弃。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'a1268eb',
      url: 'https://github.com/openclaw/openclaw/commit/a1268eb4cc2a70d76830620a63e3269f291351f5',
      change: '【T-156 首次建立】拆解 OpenClaw 子任务完成提醒准入存储的原作用域对账与重放防重机制（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 a1268eb4',
      url: 'https://github.com/openclaw/openclaw/commit/a1268eb4cc2a70d76830620a63e3269f291351f5',
      change: '重放确认不重写队列，补充提交入口的实际写入参数。',
    },
    {
      "date": "2026.12.31",
      "ref": "efb26001",
      "url": "https://github.com/openclaw/openclaw/commit/efb26001eef730f36103c53d8fbeacbb71c21182",
      "change": "补 drain 没有明确重启字段时保留待办。"
    },
    {
      "date": "2026.12.31",
      "ref": "e992964f",
      "url": "https://github.com/openclaw/openclaw/commit/e992964fd719ca2493a1b1f9784dc137c3f6df2c",
      "change": "补已接纳子回合脱离父存储许可。"
    },
    {
      "date": "2026.12.31",
      "ref": "f14804c2",
      "url": "https://github.com/openclaw/openclaw/commit/f14804c27c92fa117f8386a44a961cd88143dcaa",
      "change": "补摘要超时后恢复迟到子结果。"
    },
  ],
  engineeringChecklist: [
    '将“写入通知队列”与“记录 owner/待办进度”纳入同一原子事务，并对重试入口增加已消费对账。',
    '为暂时数据库失败与重放分别写测试，区分本地存储防重与外部通道幂等。',
    "在主摘要流挂起时提交子结果，超时后重开，分别核对已存结果次数和下一次模型请求。",
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
