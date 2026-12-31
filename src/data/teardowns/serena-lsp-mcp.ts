import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'serena-lsp-mcp',
  repo: 'oraios/serena',
  repoUrl: 'https://github.com/oraios/serena',
  language: 'Python',
  subsystem: 'retrieval',
  commitSha: '46f5dca7a0847be965bee988b4efa3ca14cedb3b',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'Serena 查到一个方法后，怎样只读需要的代码？',
  subtitle: '从符号概览缩小范围，再核对编辑诊断是否开启',
  domain: '工具调用',
  mechanisms: ['索引构建', '缓存复用', '版本校验'],
  scenarios: ['检索结果不准', '排查运行异常'],
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '一个文件里有多个同名方法。直接把几千行全部交给模型会增加阅读负担，只给一个方法名又可能选错类。',
  keyFindings: ['定位符号与读取实现可以分两次请求，编辑诊断还需核对独立开关。', '符号概览先缩小文件范围，读取具体实现时再指定名称路径。'],
  sourceFiles: [
    {
      path: 'src/serena/tools/symbol_tools.py',
      symbol: 'GetSymbolsOverviewTool',
      role: '文件概览、层级和返回长度',
      id: 'ref-1',
      lines: [45, 70],
    },
    {
      path: 'src/serena/tools/symbol_tools.py',
      symbol: 'FindSymbolTool',
      role: '按名称路径查找并选择是否包含正文',
      id: 'ref-2',
      lines: [73, 144],
    },
    {
      path: 'src/serena/tools/tools_base.py',
      symbol: 'ENABLE_DIAGNOSTICS',
      role: '编辑诊断的默认开关和上下文创建',
      id: 'ref-3',
      lines: [433, 455],
    },
    { id: 'symbol-cache-version', commitSha: '3e3504ad4398976d1a3ba84a73edce36cb31ab0f', path: 'src/solidlsp/ls.py', symbol: 'def _document_symbols_cache_version', lines: [3098, 3162], role: '高层符号与原始响应的版本合成' },
    { id: 'symbol-cache-envelope', commitSha: '3e3504ad4398976d1a3ba84a73edce36cb31ab0f', path: 'src/solidlsp/util/cache.py', symbol: 'saved_version != version', lines: [17, 34], role: '版本变化拒绝载入当前持久缓存' },
    { id: 'symbol-build-context-test', commitSha: '3e3504ad4398976d1a3ba84a73edce36cb31ab0f', path: 'test/solidlsp/test_document_symbol_cache.py', symbol: 'test_document_symbol_cache_respects_build_context', lines: [16, 44], role: '同设置重启命中，两种语言服务器更改设置后重新查询' },
    { id: 'symbol-full-prune', commitSha: '3d1d7aafe37d19269ca3fa65a0d7578fe6d01e54', path: 'src/solidlsp/ls.py', symbol: 'prune_stale_entries', lines: [2336, 2358], role: '全量分支把已扫描路径传给两层缓存' },
    { id: 'symbol-file-exists', commitSha: '3d1d7aafe37d19269ca3fa65a0d7578fe6d01e54', path: 'src/solidlsp/util/cache.py', symbol: 'def prune_stale_entries', lines: [124, 142], role: '扫描缺席并且磁盘缺失才剔除' },
    { id: 'symbol-prune-test', commitSha: '3d1d7aafe37d19269ca3fa65a0d7578fe6d01e54', path: 'test/solidlsp/test_document_symbol_cache.py', symbol: 'test_full_symbol_tree_prunes_only_deleted_files', lines: [48, 74], role: '对照未遍历文件命中与同内容恢复文件重查' },
  ],
  sections: [
    {
      heading: '把定位和读正文分成两次请求',
      body: [
        '先用 `GetSymbolsOverviewTool` 读取文件里的符号结构，用 depth 控制层级。确定所属类后，把名称路径交给 `FindSymbolTool`，需要源码时再显式开启 `include_body`。',
        '默认查询没有要求返回方法正文。只想核对符号位置时，不必让每个候选都携带完整实现。',
      ],
      evidence: ['ref-1', 'ref-2'],
    },
    {
      heading: '改完后一定能立即看到新的诊断吗？',
      body: [
        '编辑基类提供比较修改前后诊断的上下文，但固定版本把 `ENABLE_DIAGNOSTICS` 设为 False。多步重构可能暂时产生签名不匹配，源码注释也说明了为何没有默认开启逐次诊断。',
        '接入时要检查具体工具和实际配置。没有返回诊断不能证明代码已通过编译。',
      ],
      evidence: ['ref-3'],
    },
    {
      heading: '构建设置变化时，原文件的符号也要重新请求',
      body: [
        '文件没改过，却换了编译数据库目录或 Go 构建标签。Serena 的持久文档符号缓存版本把语言服务器提供的 fingerprint 并入原始响应的版本，并在加工后符号的版本中纳入原始响应版本。载入时版本必须与已落盘的相同，文件内容命中才有意义。',
        '测试用 C++ 和 Go 两组设置。第一次读取后落盘，同样设置重启时断言不发 `document_symbol` 请求。第三次只改设置，对未变文件断言发请求。符号名都含 main，断言重点是请求次数和失效条件。',
      ],
      evidence: ['symbol-cache-version', 'symbol-cache-envelope', 'symbol-build-context-test'],
    },
    {
      heading: '让全量扫描只清除确认删除的文档符号',
      body: [
        '无路径参数的完整遍历会收集在各工作区根实际发现的文件。扫描结束时把集合交给两层文档符号缓存。对于集合外的键，还要检查文件确实已经不在磁盘上才删除，避免把未扫描工作区外现存文件误判为删除。',
        '回归预热工作区内要删除的文件及扫描目录外的保留文件，删除后扫描并保存缓存。随后用原字节恢复被删的文件，重启后目录外文件仍命中，被恢复文件发出新的符号请求。',
      ],
      evidence: ['symbol-full-prune', 'symbol-file-exists', 'symbol-prune-test'],
    },
  ],
  invariants: ['工具没有附带诊断不代表编译成功。'],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: '46f5dca',
      url: 'https://github.com/oraios/serena/commit/46f5dca7a0847be965bee988b4efa3ca14cedb3b',
      change: '首次建立 Serena 符号级代码检索与原子重构 MCP 源码拆解：覆盖 `name_path` 寻址、编辑后诊断闭环与 `LSPFileBuffer` 版本同步机制。',
    },
    {
      date: '2026.12.14',
      ref: '4484201f (#2023)',
      url: 'https://github.com/oraios/serena/commit/4484201fa8b91416aacd88f49e7b713367fa4635',
      change: '【T-20-E1 演进】新增 `FindTypeHierarchyTool` 与 LSP 类型层级支持；按名称查询 `Class`/`Interface` 实现且普通结果为空时自动降级查 `subtypes`（非空原样返回，方法查空与按位置直查不降级）；不支持类型层级的服务器返回空而不报错，仓外类型以 `Path.is_relative_to` 过滤，且提示部分服务器含间接子类及“命中子类 ≠ 当前工作流已注册调用”。',
    },
    {
      date: '2026.12.15',
      ref: 'PR #2350 (9a6d5ad)',
      url: 'https://github.com/oraios/serena/pull/2350',
      change: '【T-20-E2 演进】REPL 与 MCP 显式诊断请求在文件系统同步前先做共享语言服务器适用性校验，拒绝不受支持的文件（防止误发给默认服务器吐无关解析错），明确区分无诊断、无合适服务器与失败。',
    },
    {
      date: '2026.12.24',
      ref: '审校 46f5dca7',
      url: 'https://github.com/oraios/serena/commit/46f5dca7a0847be965bee988b4efa3ca14cedb3b',
      change: '编辑诊断基类的 ENABLE_DIAGNOSTICS 默认为 False，原稿把可选能力写成了默认行为。',
    },
    {
      date: '2026.12.31',
      ref: '构建上下文与版本',
      url: 'https://github.com/oraios/serena/commit/3e3504ad4398976d1a3ba84a73edce36cb31ab0f',
      change: '缓存资格纳入语言服务器构建设置变化。',
    },
    {
      date: '2026.12.31',
      ref: '精准剔除删除项',
      url: 'https://github.com/oraios/serena/commit/3d1d7aafe37d19269ca3fa65a0d7578fe6d01e54',
      change: '完整遍历结束后按发现集合和磁盘存在性剪掉历史记录。',
    },
  ],
  engineeringChecklist: ['准备两个同名方法，比较文件概览与指定名称路径的结果。', '切换 include_body 并核对诊断开关，独立运行项目的编译检查。', '重启前后保持文件字节不变，对照设置是否变化及 LSP 调用次数。', '对工作区过滤保留文件，和删除后原样重建的文件分别做命中测试。'],
  relatedLessonIds: ['tools-and-mcp', 'context-engineering'],
  relatedArticleIds: ['anthropic-claude-code-best-practices', 'openai-harness-engineering'],
  verification: {
    input: "两个类含同名方法，先查概览再按名称路径请求正文。另对不改文件的 C++ 和 Go 变更构建设置，并删去一个已缓存文件后全量扫描再原样恢复。",
    assertion: "名称路径限定目标，include_body 控制是否返回正文，诊断默认关闭。相同设置重启仍命中，变更设置后重新请求符号。全量扫描剔除确实不存在的文件，扫描外文件继续命中。",
    result: "静态核对基准版工具入口、诊断配置和后续缓存机制及回归断言，未启动语言服务器或执行上游测试。",
    limit: "构建设置和删除回归只覆盖指定语言服务与工作区场景，其他语言依赖各自提供的 fingerprint。",
  },
};

export default teardown;
