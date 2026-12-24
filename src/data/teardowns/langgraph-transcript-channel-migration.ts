import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'langgraph-transcript-channel-migration',
  repo: 'langchain-ai/langgraph',
  repoUrl: 'https://github.com/langchain-ai/langgraph',
  language: 'Python',
  subsystem: 'memory',
  commitSha: 'a17c5dc0f228aeec0306ff935080b1a8479b1ea2',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'LangGraph 已有线程在 `TranscriptChannel` 和旧消息渠道之间切换会丢历史吗？',
  subtitle: '把消息顺序、存储类型和空写入分别验收',
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '同一线程切换消息通道时，历史的底层表示可以变化。空历史和首次写入空列表也可能留下不同记录。',
  keyFindings: [
    '`libs/langgraph/langgraph/channels/transcript.py`（`a17c5dc0` L29-180）定义的 `TranscriptChannel` 在 `from_checkpoint` 恢复时兼容既有消息列表快照，使同一 `thread_id` 在新旧消息通道间双向切换时不会清空已有对话。',
    '`test_pregel_transcript.py` 同时覆盖同步与异步执行路径：`test_a_thread_keeps_its_messages_when_the_channel_changes` 与 `test_async_a_thread_keeps_its_messages_when_the_channel_changes` 验证双向切换后历史条数一致；`test_a_thread_whose_writes_are_all_empty_loads_without_its_history` 与 `test_a_new_thread_whose_first_write_is_empty_writes_a_transcript` 明确空写入边界。',
    '单测使用内存/测试 checkpointer 验证同步与异步 Pregel 路径，不能直接代表所有第三方持久化 checkpointer 后端。',
  ],
  sourceFiles: [
    {
      id: 'langgraph-transcript-channel',
      path: 'libs/langgraph/langgraph/channels/transcript.py',
      symbol: 'TranscriptChannel',
      lines: [29, 175],
      role: '实现 `TranscriptChannel` 及其 `from_checkpoint` 检查点恢复逻辑，兼容旧消息通道快照。',
    },
    {
      id: 'test-langgraph-transcript-migration',
      path: 'libs/langgraph/tests/test_pregel_transcript.py',
      symbol: 'test_a_thread_keeps_its_messages_when_the_channel_changes',
      lines: [1567, 1650],
      role: '覆盖同步/异步双向切换保留历史，以及全空写入旧线程与首次空写入新线程的边界对照。',
    },
  ],
  sections: [
    {
      heading: '换通道时，应该比消息内容还是底层表示？',
      body: [
        '给同一个线程保存几条消息，切换通道后再次读取。迁移需要保持的是消息的内容和顺序，持久层可以从普通列表变成转录引用。只比较底层对象类型，会把正常迁移也判成失败。',
        '`from_checkpoint` 负责从已有状态构造通道。测试既覆盖同步切换也覆盖异步切换，还把只有空写入的旧线程与第一次写入空值的新线程分开。',
        '旧线程可以没有可遍历的消息历史，而新线程首次空写入仍可能得到 `_TranscriptRef`。因此“读取内容为空”与“从未保存过通道”需要两个断言。',
      ],
      evidence: ['langgraph-transcript-channel', 'test-langgraph-transcript-migration'],
    },
  ],
  verification: {
    input: '固定提交 `a17c5dc0` 的 `transcript.py` 与 `test_pregel_transcript.py`：同一 thread 在 `TranscriptChannel` 与旧消息通道间同步/异步双向切换，以及全空写入对照。',
    assertion: '双向切换后历史条数完整保留；同步与异步路径行为一致；空写入边界符合两项专项测试。',
    result: '本轮未在本地安装 LangGraph 测试依赖运行 pytest；结论基于固定提交 `a17c5dc0` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且不代表所有第三方 checkpointer 存储后端的兼容表现。',
    command: '在 langgraph/libs/langgraph 目录安装依赖后运行：pytest -q tests/test_pregel_transcript.py -k "channel_changes or empty"',
  },
  invariants: [
    '同一 thread 在 `TranscriptChannel` 与旧消息通道间双向切换时，已落盘的消息历史条数必须保持一致。',
    '同步与异步 Pregel 路径必须共享一致的通道迁移与空写入语义。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'a17c5dc',
      url: 'https://github.com/langchain-ai/langgraph/commit/a17c5dc0f228aeec0306ff935080b1a8479b1ea2',
      change: '【T-122 首次建立】拆解 LangGraph `TranscriptChannel` 与旧消息通道双向切换及空写入边界（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 a17c5dc0',
      url: 'https://github.com/langchain-ai/langgraph/commit/a17c5dc0f228aeec0306ff935080b1a8479b1ea2',
      change: '用旧线程和新线程两种空写入对照，避免把空列表当成没有存储记录。',
    },
  ],
  engineeringChecklist: [
    '升级状态通道存储格式时，同时验证“旧→新”升级和“新→旧”回滚两条路径，确认已有 thread 不丢历史。',
    '在迁移测试中补齐“全空写入”与“首次空写入”用例，并分别覆盖同步和异步执行器。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['anthropic-agent-memory'],
};

export default teardown;
