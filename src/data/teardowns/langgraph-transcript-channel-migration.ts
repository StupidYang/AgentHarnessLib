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
  subtitle: "保持完整消息读写，同时检查哪些内容进入搜索投影。",
  domain: '会话与持久化',
  mechanisms: ['检查点', '协议适配', '索引构建'],
  scenarios: ['历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '同一线程切换消息通道时，历史的底层表示可以变化。空历史和首次写入空列表也可能留下不同记录。',
  keyFindings: [
    '`libs/langgraph/langgraph/channels/transcript.py`（`a17c5dc0` L29-180）定义的 `TranscriptChannel` 在 `from_checkpoint` 恢复时兼容既有消息列表快照，使同一 `thread_id` 在新旧消息通道间双向切换时不会清空已有对话。',
    '`test_pregel_transcript.py` 同时覆盖同步与异步执行路径：`test_a_thread_keeps_its_messages_when_the_channel_changes` 与 `test_async_a_thread_keeps_its_messages_when_the_channel_changes` 验证双向切换后历史条数一致；`test_a_thread_whose_writes_are_all_empty_loads_without_its_history` 与 `test_a_new_thread_whose_first_write_is_empty_writes_a_transcript` 明确空写入边界。',
    '单测使用内存/测试 checkpointer 验证同步与异步 Pregel 路径，不能直接代表所有第三方持久化 checkpointer 后端。',
    "默认检索文本只来自有非空文本的人类与 AI 消息，完整存储的消息值不受这一投影限制。",
  ],
  sourceFiles: [
    {
      id: 'langgraph-transcript-channel',
      path: 'libs/langgraph/langgraph/channels/transcript.py',
      symbol: 'def from_checkpoint',
      lines: [154, 184],
      role: '实现 `TranscriptChannel` 及其 `from_checkpoint` 检查点恢复逻辑，兼容旧消息通道快照。',
    },
    {
      id: 'test-langgraph-transcript-migration',
      path: 'libs/langgraph/tests/test_pregel_transcript.py',
      symbol: 'test_a_thread_keeps_its_messages_when_the_channel_changes',
      lines: [1567, 1650],
      role: '覆盖同步/异步双向切换保留历史，以及全空写入旧线程与首次空写入新线程的边界对照。',
    },
    {
      id: "text-projection",
      path: "libs/langgraph/langgraph/channels/transcript.py",
      symbol: "_message_text",
      lines: [
        30,
        34
      ],
      role: "默认只提取非空的 Human/AI 文本",
      commitSha: "d9823258bfff1f807a42bf864e3d39280e2319c8"
    },
    {
      id: "entry-projection",
      path: "libs/langgraph/langgraph/channels/transcript.py",
      symbol: "_TranscriptEntry",
      lines: [
        265,
        285
      ],
      role: "转录条目分别保存消息值与派生检索文本",
      commitSha: "d9823258bfff1f807a42bf864e3d39280e2319c8"
    },
    {
      id: "search-test",
      path: "libs/langgraph/tests/test_channels_transcript.py",
      symbol: "test_entries_carry_search_text",
      lines: [
        186,
        209
      ],
      role: "对照默认文本、禁止生成及按 ID 自定义映射",
      commitSha: "d9823258bfff1f807a42bf864e3d39280e2319c8"
    },
  ],
  sections: [
    {
      heading: '换通道时，应该比消息内容还是底层表示？',
      body: [
        '给同一个线程保存几条消息，切换通道后再次读取。迁移需要保持的是消息的内容和顺序，持久层可以从普通列表变成转录引用。只比较底层对象类型，会把正常迁移也判成失败。',
        '`from_checkpoint` 遇到 `_DeltaSnapshot` 先取出里面的值。如果读到列表，就标为 `_plain`，把原列表作为通道内容。若只拿到 `_TranscriptRef` 指针，它会抛出 `TypeError`，要求保存器先取回转录。真正交给它的是 `_Transcript` 时，才逐项读取 `entry.value` 并记录基准长度。测试既覆盖同步切换也覆盖异步切换，还把只有空写入的旧线程与第一次写入空值的新线程分开。',
        '旧线程可以没有可遍历的消息历史，而新线程首次空写入仍可能得到 `_TranscriptRef`。因此“读取内容为空”与“从未保存过通道”需要两个断言。',
      ],
      evidence: ['langgraph-transcript-channel', 'test-langgraph-transcript-migration'],
    },
    {
      heading: "完整读得回的消息，未必有索引文字",
      evidence: [
        "text-projection",
        "entry-projection",
        "search-test"
      ],
      body: [
        "后续版本把每个消息条目的完整 `value` 和 `search_text` 同时写入。默认生成规则只读人类消息或 AI 消息的非空文本。因此测试里带 tool call 的 AI 回答若仍有 `found it`，会带该文本。纯工具调用无文字时回 `None`，`ToolMessage('raw rows')` 也是 `None`，这两种消息仍可保存并用于完整恢复。",
        "把 `search_text` 设置为 `None` 可让三个消息都不带索引文字，定制成大写 ID 则包括工具回执。测试比较的是实际条目字段，未调用生产检索后端。老线程走 plain list 的路径不会为兼容而强行生成转录条目。"
      ]
    },
  ],
  verification: {
    input: "旧通道双向迁移、空写入；后续检查用户文本、带文字工具请求和 tool result 的条目。",
    assertion: "迁移仍可读到历史。索引投影可得到默认用户/AI 文本、全 None 或自定义 ID，但消息仍保存。",
    result: "本次仅静态核对固定提交源码与测试，未本地执行上游测试。",
    limit: "未测第三方 checkpointer、全文匹配算法和已建搜索索引后的结果。",
    command: "# 两组命令分别对应不同提交，请在各自的检出目录中单独运行。\n# a17c5dc0 · 在 libs/langgraph 目录运行\npytest -q tests/test_pregel_transcript.py -k 'channel_changes or empty'\n\n# d9823258 · 在 libs/langgraph 目录运行\npytest -q tests/test_channels_transcript.py -k entries_carry_search_text"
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
    {
      date: "2026.12.31",
      ref: "d9823258",
      url: "https://github.com/langchain-ai/langgraph/commit/d9823258bfff1f807a42bf864e3d39280e2319c8",
      change: "补充完整消息值与检索文本分离，覆盖默认文本、禁用与定制映射。"
    },
  ],
  engineeringChecklist: [
    '升级状态通道存储格式时，同时验证“旧→新”升级和“新→旧”回滚两条路径，确认已有 thread 不丢历史。',
    '在迁移测试中补齐“全空写入”与“首次空写入”用例，并分别覆盖同步和异步执行器。',
    "同时读取默认、禁用和自定义 `search_text` 的条目内容，用纯工具调用与有文字的 AI 调用核清完整历史与搜索字段。",
  ],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['anthropic-agent-memory'],
};

export default teardown;
