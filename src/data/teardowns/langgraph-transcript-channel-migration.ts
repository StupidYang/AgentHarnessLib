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
  subtitle: '拆解 `channels/transcript.py` 与 `test_pregel_transcript.py`：同一 thread 在两种 channel 间双向切换与空写入的兼容边界。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '把既有 thread 从旧消息通道（`add_messages` / `BinaryOperatorAggregate`）迁到新的 `TranscriptChannel`，或因灰度回滚再切回旧通道时，LangGraph 经 `from_checkpoint` 保持消息历史条数完整不丢；同时对全空写入线程与新线程首次空写入划分了清晰边界。',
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
      heading: '双向切换兼容与“空写入”的细微边界',
      body: [
        '线上图编排升级消息存储通道时，最怕两件事：一是升级后老用户的 thread 历史瞬间归零，二是升级出问题想回滚到旧通道时却读不回新格式。`TranscriptChannel`（`a17c5dc0`）通过 `from_checkpoint` 兼容旧列表格式，并在 `test_pregel_transcript.py` 中分别对同步与异步 Pregel 跑通了同一 thread 在两种 channel 间的双向切换。',
        '同样值得关注的是“空写入”边界：`test_a_thread_whose_writes_are_all_empty_loads_without_its_history` 与 `test_a_new_thread_whose_first_write_is_empty_writes_a_transcript` 区分了全空写入的旧线程加载行为与新线程首次空写入落盘行为，避免迁移测试只测非空对话而漏掉边界。该验证覆盖同步与异步 Pregel 路径，但不自动覆盖所有第三方 checkpointer 后端。',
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
  ],
  engineeringChecklist: [
    '升级状态通道存储格式时，同时验证“旧→新”升级和“新→旧”回滚两条路径，确认已有 thread 不丢历史。',
    '在迁移测试中补齐“全空写入”与“首次空写入”用例，并分别覆盖同步和异步执行器。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['anthropic-agent-memory'],
};

export default teardown;
