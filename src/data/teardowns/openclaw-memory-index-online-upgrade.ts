import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'openclaw-memory-index-online-upgrade',
  repo: "openclaw/openclaw",
  repoUrl: "https://github.com/openclaw/openclaw",
  language: "TypeScript",
  subsystem: "memory",
  commitSha: "5c61ff9fe5cdd92dd91e0224201e5692f8956163",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "记忆目录改了，旧索引什么时候还能回答？",
  subtitle: "范围变动期间保留仍允许的结果，新来源仅追加需要重建的部分",
  domain: '记忆系统',
  mechanisms: ['索引构建', '版本校验', '数据隔离'],
  scenarios: ['检索结果不准', '记忆过期或串用'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "原来索引 `kept`、`removed` 两个笔记目录，现在改为 `kept`、`added`。OpenClaw 能在后台建新索引的同时继续查询，但必须当场阻止已移出范围的结果。",
  keyFindings: [
    "范围单独变化才可以使用带过滤的旧索引，格式与 provider 身份有单独的处理路径。",
    "新建 embedding 未完成前依旧查得到保留目录，同时查不到被移出或排除的路径。",
    "后续版本把新增 chats 视为来源增量，原笔记内容不重新嵌入。"
  ],
  sourceFiles: [
    {
      id: "rebuild",
      path: "extensions/memory-core/src/memory/manager-search-orchestration.ts",
      symbol: "repairInBackground",
      lines: [
        373,
        451
      ],
      role: "判断身份不匹配并按情况触发后台重建或同步修复"
    },
    {
      id: "scope",
      path: "extensions/memory-core/src/memory/manager-search-orchestration.ts",
      symbol: "excludedMemoryPaths",
      lines: [
        464,
        508
      ],
      role: "对仍在服务的旧索引增加新范围约束"
    },
    {
      id: "online",
      path: "extensions/memory-core/src/memory/manager-search-upgrade.test.ts",
      symbol: "stillInScope",
      lines: [
        445,
        509
      ],
      role: "阻塞 embedding 发布并对照切换前后路径"
    },
    {
      id: "identity",
      commitSha: "cb376d77a2220da3668c6926c1d1f09a83c576c4",
      path: "extensions/memory-core/src/memory/manager-reindex-state.ts",
      symbol: "canRepairIndexConfiguration",
      lines: [
        285,
        356
      ],
      role: "识别范围、来源变化和可自动修复的条件"
    },
    {
      id: "delta",
      commitSha: "cb376d77a2220da3668c6926c1d1f09a83c576c4",
      path: "extensions/memory-core/src/memory/manager-search-bootstrap.test.ts",
      symbol: "embeddedBatchTexts",
      lines: [
        42,
        81
      ],
      role: "核对来源 opt-out、tokenizer 变更与增量 embedding"
    }
  ],
  sections: [
    {
      heading: "哪些旧答案能先用",
      body: [
        "搜索首先确认发布索引与当前配置的身份关系。默认用途、启用 memory 且差异只在路径范围时，登记后台修复并沿旧索引继续。它会从已登记的 memory 来源行计算要排除的路径。若已有预取关键词结果且发现排除项，先丢掉这份预取结果再按新范围搜索。索引版本、向量身份等变化走另一组判断。"
      ],
      evidence: [
        "rebuild",
        "scope"
      ]
    },
    {
      heading: "把重建停在一半再发两次查询",
      body: [
        "夹具阻塞新 embedding，第一次查到 `kept` 和仍有效的日志笔记，等确认重建开始后再查，得到同样的路径。旧发布 scope hash 仍在，`removed`、私有路径和新增目录未进入这批结果。释放构建后，`added` 出现在结果中，发布 hash 换成新配置，索引身份有效。查询继续服务所保留的是两代范围的交集。"
      ],
      evidence: [
        "scope",
        "online"
      ]
    },
    {
      heading: "加一种来源，不代表笔记得再算一次",
      body: [
        "后续提交的夹具先建 notes，在追加含 Nebula 的 transcript 后打开跨对话 recall。关闭 embedding cache 后搜索 sessions，仍只记录到一批包含 Nebula 的 embedding 输入。反向 opt-out 会让 sessions 查询为空，恢复原配置仍能查到旧聊天。若现有索引仅含聊天，同时 opt-out 并改 tokenizer，笔记关键词查询直接返回空，也没有偷偷触发 embedding。"
      ],
      evidence: [
        "identity",
        "delta"
      ]
    }
  ],
  verification: {
    input: "kept/removed → kept/added，阻断 embedding，再比较启用和关停 sessions 以及 tokenizer 一起变化的用例。",
    assertion: "旧发布期间查询只有现有且仍在范围内的路径，发布后 added 可见；增加 chats 只记 Nebula 的嵌入输入；tokenizer 同改时返回空。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "用假 provider 与本地索引验证发布状态和筛选，未测语义召回或在线延迟。"
  },
  invariants: [
    "新范围生效不能以旧索引重建成功为前提。",
    "来源增量与索引格式、向量配置变化需要分别判定。"
  ],
  engineeringChecklist: [
    "阻塞新索引写入时查询刚退出范围的笔记，检查旧索引不能把它带出来。",
    "关闭 embedding cache，再统计开启 sessions 前后按来源发送给 embedding 的正文。",
    "将来源变更和 tokenizer 变化放在同一个配置更新里，验证默认查询的修复边界。"
  ]
};

export default article;
