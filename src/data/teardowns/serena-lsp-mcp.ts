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
  ],
  engineeringChecklist: ['准备两个同名方法，比较文件概览与指定名称路径的结果。', '切换 include_body 并核对诊断开关，独立运行项目的编译检查。'],
  relatedLessonIds: ['tools-and-mcp', 'context-engineering'],
  relatedArticleIds: ['anthropic-claude-code-best-practices', 'openai-harness-engineering'],
  verification: {
    input: '同名方法位于两个类里，先查概览，再限定名称路径并要求返回正文。',
    assertion: '是否返回方法正文受 include_body 控制；编辑基类的诊断开关默认关闭。',
    result: '已在固定版本 46f5dca7 核对 GetSymbolsOverviewTool、FindSymbolTool、ENABLE_DIAGNOSTICS。',
    limit: '本次未运行上游测试。未启动语言服务器，具体语言支持程度取决于相应实现。',
  },
};

export default teardown;
