import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentscope-shared-memory-retrieval-isolation',
  repo: 'agentscope-ai/agentscope',
  repoUrl: 'https://github.com/agentscope-ai/agentscope',
  language: 'Python',
  subsystem: 'memory',
  commitSha: '6aba52df839f5fb015f2c7dbb069418d6c06f51a',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'AgentScope 共享记忆中间件时，检索结果和写回材料各归谁？',
  subtitle: 'Agentic Memory 用实例隔离查询，ReMe 用会话识别写回并保留本轮消息。',
  domain: '记忆系统',
  mechanisms: ['数据隔离', '上下文注入', '记忆更新'],
  scenarios: ['记忆过期或串用', '上下文超长'],
  difficulty: '专家',
  readMinutes: 4,
  oneLiner: '同一个记忆中间件同时收到两位 Agent 的查询。B 的提示先返回，A 还在等自己的结果。另一条链路里，用户早先输入的时区偏好已经被上下文压缩。一个正确的记忆链路要同时处理检索结果的消费归属和写回材料的来源。',
  keyFindings: [
    'Agentic Memory 用 Agent 实例和当前任务对象约束读取及清理。',
    'ReMe 在回复开始时从已接纳的消息中保存本轮输入，再合并新增上下文。',
    '检索注入的合成消息不进入 ReMe 的写回材料。',
  ],
  sourceFiles: [
    {
      id: 'retrieval',
      path: 'src/agentscope/middleware/_longterm_memory/_agentic_memory/_middleware.py',
      symbol: 'on_reply',
      lines: [585, 657],
      role: '按 Agent 实例替换检索任务，退出时只删除自己登记的任务。',
    },
    {
      id: 'consume',
      path: 'src/agentscope/middleware/_longterm_memory/_agentic_memory/_middleware.py',
      symbol: 'on_reasoning',
      lines: [659, 702],
      role: '只获取当前 Agent 已完成的查询，消费后插入 HintBlock。',
    },
    {
      id: 'concurrency',
      path: 'tests/middleware_filesystem_memory_test.py',
      symbol: 'test_shared_retrieval_is_isolated_per_agent',
      lines: [461, 560],
      role: '两 Agent 共用实例，B 先结束也不会向 A 注入提示。',
    },
    {
      id: 'overlap',
      path: 'tests/middleware_filesystem_memory_test.py',
      symbol: 'test_overlapping_replies_only_cancel_their_own_lookup',
      lines: [562, 603],
      role: '同一 Agent 的旧回复关闭后，仍能消费新的查询。',
    },
    {
      id: 'reme-session',
      path: 'src/agentscope/middleware/_longterm_memory/_reme/_middleware.py',
      commitSha: 'b31a4e667d07a4a25f118ec8267346879559f9dd',
      symbol: '_session_id_of',
      lines: [307, 345],
      role: 'ReMe 在 hook 起点从 agent.state 取 session_id，接受真正的用户查询文本。',
    },
    {
      id: 'capture',
      path: 'src/agentscope/middleware/_longterm_memory/_reme/_middleware.py',
      commitSha: 'b31a4e667d07a4a25f118ec8267346879559f9dd',
      symbol: 'turn_inputs',
      lines: [337, 404],
      role: '在首轮推理前保存输入，最后按 ID 获取新增上下文并过滤合成消息。',
    },
    {
      id: 'serialization',
      path: 'src/agentscope/middleware/_longterm_memory/_reme/_middleware.py',
      commitSha: 'b31a4e667d07a4a25f118ec8267346879559f9dd',
      symbol: '_write_back',
      lines: [513, 546],
      role: '将增量消息序列化，按调用时的 session ID 投递。',
    },
    {
      id: 'compaction-test',
      path: 'tests/reme_middleware_test.py',
      commitSha: 'b31a4e667d07a4a25f118ec8267346879559f9dd',
      symbol: 'test_write_back_keeps_compressed_user_input',
      lines: [872, 924],
      role: '压缩掉时区偏好后仍用原消息 ID 和内容写回。',
    },
  ],
  sections: [
    {
      heading: 'Agentic Memory 只从本实例的查询取提示',
      body: [
        'A 询问部署约束，B 查询出差偏好。两者用同一个文件记忆中间件对象，各自的异步任务却以 Agent 对象 ID 登记。B 先返回时，A 进入 reasoning 仍没有提示，因为它只查看自己的任务位。A 的检索完成以后，再分别触发 A、B 的 reasoning，两个上下文各新增一条 HintBlock，没有交叉。',
        '在同一 Agent 上把两轮回复重叠，规则更细。第二轮开始时先取消前一个未完成查询，再登记新任务。第一轮此时关闭，只有槽位仍指向第一轮任务才有权删除记录。测试让第一轮关闭，然后完成第二轮的 future，验证第二轮仍能向上下文注入提示。这依赖对象同一性，而 Agent 名称是否重合不参与键选取。',
      ],
      evidence: ['retrieval', 'consume', 'concurrency', 'overlap'],
    },
    {
      heading: 'ReMe 写回当前会话里的原始交流',
      body: [
        '这是另一套中间件、另一份提交。ReMe 取 Agent 当前的 `session_id` 随写回递交。用户本轮先说偏好 UTC，再贴很长的一段发布说明，最后请助手记住时区。进入回复前它记录已有消息 ID，收到 `ReplyStartEvent` 才抓 Agent 已接纳的新消息，因此抓到原时区偏好和原发布说明。后续推理压缩到只剩摘要或尾部时，仍从最初的捕获材料写回，不再次收取同一个 ID 的截短文本。',
        '回复退出时按 ID 找当轮新增的消息，与开始时抓到的材料相接。只有有查询文本和新产生的非空助手文本才提交提取任务；没有 session ID 时告警跳过。夹具压缩后验证 UTC 消息已从当前会话窗口移除，发往提取器的三条用户 ID、报告内容和助手答复仍在，名为 memory 的合成记录没有出现在批次。',
        '这两个回归分别解决异步结果归属和写回内容来源。ReMe 的查询按 session 取槽位，本稿中的同 Agent 并发清理断言仅验证 Agentic Memory。写回夹具能证明提交给提取器的材料正确，是否提取成功、是否持久保存要看其后端。',
      ],
      evidence: ['reme-session', 'capture', 'serialization', 'compaction-test'],
    },
  ],
  verification: {
    input: '先在共享 Agentic Memory 中人为控制两条查询完成顺序，再在另一提交的 ReMe 中放入足以触发压缩的三条用户输入。',
    assertion: '第一个夹具核对提示归属与旧回复收尾；第二个核对去掉最早输入后仍写回其原 ID、消息内容及回答，排除注入提示。',
    result: '在两个固定提交上分别静态核对源码和测试断言，未本地运行。',
    limit: '实例键约束进程内检索任务归属，不能代替存储层租户访问控制。ReMe 夹具检查发往提取器的消息内容，不测提取质量和持久层结果。',
  },
  invariants: [
    '相同文件记忆中间件的异步结果由发起查询的 Agent 消费。',
    'ReMe 写回要求真实用户输入与至少一条非空助手输出，以当前回合输入快照加上下文增量构造材料。',
  ],
  engineeringChecklist: [
    '先让 B 的查询完成，再观察 A 第一次 reasoning 的空提示；加一轮同 Agent 重叠关闭，核对后启动任务仍可被消费。',
    '让当前轮首条用户消息在第一次推理前被压缩，再按消息 ID 核对发送给记忆提取器的原始文本。',
  ],
};

export default teardown;
