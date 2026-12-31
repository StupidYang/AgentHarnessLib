import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'pydantic-conversation-search-memory-dedup',
  repo: "pydantic/pydantic-ai",
  repoUrl: "https://github.com/pydantic/pydantic-ai",
  language: "Python",
  subsystem: "memory",
  commitSha: "db064d96cf7a33747bd3735d369f59cf1496ce88",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Pydantic AI 何时可以少记一份对话事件",
  subtitle: "按实际检索覆盖生成记忆提示",
  domain: '记忆系统',
  mechanisms: ['上下文注入', '索引构建'],
  scenarios: ['记忆过期或串用', '检索结果不准'],
  difficulty: "入门",
  readMinutes: 6,
  oneLiner: "如果代理不另存“上次交付决定”，将来就要从对话搜索找回。Pydantic AI 只有确认索引覆盖当前存储保留的快照、也能跨对话查询时，才会给模型这样的建议。",
  keyFindings: [
    "指令只有在 `scope='all'` 且来源是保留全历史的 `SqliteIndexedHistorySource` 时附加无需另存一次性事件的提示。",
    "只改范围或者只给同类索引加快照上限，提示都会撤去。这个判断发生在发出模型请求前。"
  ],
  sourceFiles: [
    {
      id: "e-1-1",
      path: "src/pydantic_ai_harness/pydantic_ai_harness/conversation_search/_capability.py",
      symbol: "_WHOLE_HISTORY_NOTE",
      lines: [
        29,
        35
      ],
      role: "定义搜索已覆盖时可省下事件、决定和一次性细节的记忆提示"
    },
    {
      id: "e-1-2",
      path: "src/pydantic_ai_harness/pydantic_ai_harness/conversation_search/_capability.py",
      symbol: "_keeps_whole_history",
      lines: [
        237,
        259
      ],
      role: "只对全范围且保留全部快照的 SQLite 索引追加节省记忆的提示"
    },
    {
      id: "e-2-1",
      path: "tests/harness/conversation_search/test_conversation_search.py",
      symbol: "test_instructions_keep_events_out_of_memory_only_when_search_finds_everything",
      lines: [
        1032,
        1057
      ],
      role: "分别切换查询范围、快照上限和来源，断言何时出现省记提示"
    },
    {
      id: "sqlite-retention",
      path: "src/pydantic_ai_harness/pydantic_ai_harness/conversation_search/_fts.py",
      symbol: "_keeps_whole_history",
      lines: [1919, 1922],
      role: "按同一 SQLite 存储是否配置每次运行的快照上限判断",
    }
  ],
  sections: [
    {
      heading: "同时检查源和查询范围",
      body: [
        "生成指令时，`scope='all'` 会向模型说明工具能搜索同一存储中的过去运行与保存的对话。在这段搜索说明之外，代码还要求实际来源是 `SqliteIndexedHistorySource`，且每次运行的快照上限为 None，才附上无需另存事件、决定与一次性细节的建议。配置关闭指令时，入口直接返回 None。"
      ],
      evidence: [
        "e-1-1",
        "e-1-2",
        "sqlite-retention"
      ]
    },
    {
      heading: "索引和全范围都要满足",
      body: [
        "从完整 SQLite 索引与全范围起步，测试只把 scope 改成 conversation，提示就消失。再恢复全范围，但把 SQLite 改为每次运行最多两份快照，提示同样消失。把来源换成普通快照或自行定义的窗口搜索接口也一样。全范围无法补回已经裁剪的历史，完整存储也不能让单会话搜索看到另一场交付。",
        "可观察输出是发往模型的指令文字。测试检查其中是否出现‘无需保存事件’的提示，未执行搜索，也未请求模型。这条策略不会自动删除已写入的记忆。"
      ],
      evidence: [
        "e-2-1"
      ]
    }
  ],
  verification: {
    input: "切换查询范围与历史源。",
    assertion: "完整范围和完整索引同时存在才给出少存事件提示。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "测试未验证模型依从性或搜索召回。"
  },
  invariants: [
    "指令只有在 `scope='all'` 且来源是保留全历史的 `SqliteIndexedHistorySource` 时附加无需另存一次性事件的提示。",
    "搜索范围与数据保留是独立条件。默认对自定义或窗口化来源继续保留事件记录的选择。"
  ],
  engineeringChecklist: [
    "给来源设置短保留期限或扫描上限，检查记忆指令仍允许写事件。",
    "同一完整索引切换单会话和全范围，比较生成提示。"
  ]
};

export default article;
