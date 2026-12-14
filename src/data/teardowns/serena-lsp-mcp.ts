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
  title: 'oraios/serena 符号级代码检索与原子重构 MCP 深拆：Name-Path 寻址、诊断闭环与 SolidLSP 缓冲区同步',
  subtitle: '直读 src/serena/tools/symbol_tools.py 与 src/solidlsp/ls.py：看 Serena 如何用真实语言服务器替代脆弱的正则搜索和行号替换',
  difficulty: '进阶',
  readMinutes: 10,
  oneLiner:
    'Serena 封装了跨语言 `SolidLanguageServer`（SolidLSP）并将其暴露为一套高信噪比的符号级 MCP 工具集：用文件内符号树路径 `name_path`（含重载下标 `[i]`）取代脆弱行号定位，用 `EditingToolWithDiagnostics` 在每次符号级编辑后自动回传按符号分组的编译器诊断，并用 `LSPFileBuffer` 严格递增文档版本号保证 `rust-analyzer` / `pyright` 等严格语言服务器诊断不串味。',
  keyFindings: [
    '**符号树 `name_path` 寻址协议（`symbol_tools.py`）**：将文件内 AST/LSP 符号抽象为统一路径（如 `MyClass/my_method[0]`），支持简单名、相对后缀与 `/绝对路径` 三种匹配模式；先调 `GetSymbolsOverviewTool`（Java/Kotlin 默认 `depth=1`，其他语言 `depth=0`）只花极少 Token 看清骨架，再按需用 `FindSymbolTool(include_body=True)` 精确拉取单个函数体，避免整文件吞吐浪费上下文。',
    '**引用图 + 原子安全重构 + 诊断上下文闭环**：除 `FindReferencingSymbolsTool` / `FindImplementationsTool` / `FindDeclarationTool` 外，提供 `ReplaceSymbolBodyTool`、`InsertAfterSymbolTool`、`InsertBeforeSymbolTool`、`RenameSymbolTool`（全库 LSP 重命名）和 `SafeDeleteSymbol`（存在任何引用时拒绝删除并返回引用清单）；所有符号编辑工具均继承 `EditingToolWithDiagnostics`，在 `with self.diagnostics_context(relative_path):` 内自动采集并格式化最新类型/语法诊断，且 `GetDiagnosticsForSymbolTool` 支持 `check_symbol_references=True` 联动检查所有调用方是否被改坏。',
    '**`LSPFileBuffer` 严格版本递增与 `mtime` 缓存失效（`solidlsp/ls.py`）**：当磁盘文件被外部工具或编辑器修改导致 `mtime` 变化时，`LSPFileBuffer._open_in_ls()` 自动递增 `VersionedTextDocumentIdentifier.version` 并发送 `didChange` 通知，防止 `rust-analyzer`、`pyright` 等按版本号索引诊断结果的严格语言服务器返回过期报错。',
  ],
  sourceFiles: [
    {
      path: 'src/serena/tools/symbol_tools.py',
      symbol: 'GetSymbolsOverviewTool / FindSymbolTool / FindReferencingSymbolsTool / ReplaceSymbolBodyTool / RenameSymbolTool / SafeDeleteSymbol',
      role: '12 个符号级读写与重构 MCP 工具定义：统一 `name_path` 寻址、按符号分组的诊断查询与 `EditingToolWithDiagnostics` 自动诊断反馈',
    },
    {
      path: 'src/solidlsp/ls.py',
      symbol: 'SolidLanguageServer / LSPFileBuffer._open_in_ls / _invalidate_cached_data / ReferenceInSymbol',
      role: '跨语言 LSP 客户端内核：管理 stdio 语言服务器生命周期、文件缓冲区 `mtime` 失效、单调 `version` 递增同步与安全持久化缓存',
    },
    {
      path: 'src/serena/tools/tools_base.py',
      symbol: 'EditingToolWithDiagnostics / ToolMarkerSymbolicRead / ToolMarkerSymbolicEdit',
      role: '工具分类标记与编辑后自动采集 LSP 诊断的上下文管理器基类',
    },
  ],
  diagramTitle: 'oraios/serena · SolidLSP 符号寻址、安全重构与编辑后诊断闭环（commit 46f5dca）',
  diagramCaption:
    '模型先通过低 Token 的符号概览与 name_path 精确定位目标函数及调用方，再执行符号级原子编辑或全库重命名，LSPFileBuffer 自动同步版本号并即时回传编译诊断。',
  diagramSvg: `<svg viewBox="0 0 820 318" width="820" height="318" role="img" aria-label="Serena SolidLSP 符号检索与原子重构闭环">
  <defs>
    <marker id="sr-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="sr-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="290" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">oraios/serena · SolidLSP Symbol Addressing + Atomic Refactor + Diagnostics Loop</text>

  <!-- Step 1: Symbolic Read -->
  <rect x="34" y="58" width="222" height="118" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="145" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">1. 渐进式符号检索</text>
  <text x="145" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">GetSymbolsOverview 扫骨架</text>
  <text x="145" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">name_path: Class/method[0]</text>
  <text x="145" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">FindReferencing / Impl / Decl</text>
  <text x="145" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">按需 include_body 省 80% Token</text>

  <line x1="256" y1="116" x2="292" y2="116" stroke="var(--accent)" stroke-width="2" marker-end="url(#sr-accent)" />

  <!-- Step 2: Symbolic Edit -->
  <rect x="298" y="58" width="226" height="118" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="411" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">2. 符号级原子重构</text>
  <text x="411" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">ReplaceSymbolBody 换整定义</text>
  <text x="411" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">InsertBefore / InsertAfter</text>
  <text x="411" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">RenameSymbol 全库重命名</text>
  <text x="411" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">SafeDelete 有引用则拒删</text>

  <line x1="524" y1="116" x2="560" y2="116" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#sr-ok)" />

  <!-- Step 3: SolidLSP Buffer & Diagnostics -->
  <rect x="566" y="58" width="220" height="118" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="676" y="80" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="700">3. SolidLSP 同步与诊断</text>
  <text x="676" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">mtime 检测 + version++ 同步</text>
  <text x="676" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">EditingToolWithDiagnostics</text>
  <text x="676" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">file → severity → name_path</text>
  <text x="676" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">可选联动检查全部引用方诊断</text>

  <!-- Bottom: Why LSP beats Regex -->
  <rect x="34" y="196" width="752" height="88" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="220" fill="var(--warn-text)" font-size="12.5" font-weight="700">为什么编码 Agent 必须把“符号级 LSP 工具”作为一等检索/编辑原语？</text>
  <text x="52" y="242" fill="var(--text-secondary)" font-size="11.5">• 避免整文件读取与脆弱行号漂移：只传目标符号 body，并在编辑后零额外轮次内直接拿到真实编译器级报错</text>
  <text x="52" y="262" fill="var(--text-secondary)" font-size="11.5">• version 单调递增细节至关重要：rust-analyzer 与 pyright 依赖版本号区分新旧文本，复用旧版本号会导致诊断错乱</text>
</svg>`,
  sections: [
    {
      heading: '1. 符号树 `name_path`：如何把整文件读取压成精准手术刀？',
      body: [
        '大多数编码 Agent 仍然依赖 `grep` + `read_file(1..500)` + 文本 patch，一旦遇到几千行的大文件或跨文件重命名，既狂烧 Token 又容易改错缩进和同名符号。`src/serena/tools/symbol_tools.py` 把语言服务器的 `DocumentSymbol` 树包装成了模型极其友好的 `name_path` 协议：',
      ],
      bullets: [
        '**两步渐进加载**：模型先调 `GetSymbolsOverviewTool` 按类型分组查看文件顶层符号（自动为 Java/Kotlin 设 `depth=1` 展开类方法，其他语言 `depth=0`），再用 `FindSymbolTool` 按简单名、`Class/method` 后缀或 `/Class/method[0]` 绝对路径+重载下标精确拉取目标 `include_body=True`，默认不读整文件。',
        '**语义级跨文件导航**：通过 `FindReferencingSymbolsTool`、`FindImplementationsTool` 与 `FindDeclarationTool`（单捕获组正则定位调用点再走 LSP 跳定义），直接沿编译器级类型系统追踪调用链与接口实现，彻底摆脱同名字符串误匹配。',
        '**全库安全重构与防误删**：`RenameSymbolTool` 直接调用 LSP `textDocument/rename` 跨全仓库同步改名；`SafeDeleteSymbol` 在删除前检查引用图，只要还存在引用就拒绝删除并把引用列表回传给模型。',
      ],
    },
    {
      heading: '2. 编辑即诊断闭环与 `LSPFileBuffer` 版本同步铁律',
      body: [
        'Serena 在工程落地上的两个细节让它比普通 LSP 封装稳定得多：',
      ],
      bullets: [
        '**`EditingToolWithDiagnostics` 零额外轮次反馈**：`ReplaceSymbolBodyTool`、`InsertAfterSymbolTool`、`InsertBeforeSymbolTool` 全部包裹在 `with self.diagnostics_context(relative_path):` 中，改完立刻把最新诊断按 `relative_path -> severity -> name_path` 归类附回工具结果；配合 `GetDiagnosticsForSymbolTool(check_symbol_references=True)`，改完函数签名后可直接联动检查所有调用方有没有类型报错。',
        '**`LSPFileBuffer` 单调递增 `version`**：`src/solidlsp/ls.py` 维护打开文件的 `mtime` 与 `version`。当检测到文件在磁盘上被改动时，`_open_in_ls()` 不仅重读内容，还严格执行 `self.version += 1` 再发 `didChange`——注释明确指出，`rust-analyzer` 和 `pyright` 等语言服务器以 `VersionedTextDocumentIdentifier.version` 区分新旧诊断，若复用旧版本号会让新旧报错混在一起。',
      ],
    },
    {
      heading: '4. 2026.12 演进（T-20-E1）：`find_implementations` 查空时的类型层级降级与边界（#2023）',
      body: [
        '此前版本中，针对 Python 的 `pyright` / `pyrefly` 等语言服务器调用 `find_implementations` 查询某个抽象基类或接口本身时，因为这些 LSP 服务器的 `textDocument/implementation` 只回答“方法覆写”而不回答“类的子类”，工具往往直接返回空列表 `[]`，迫使 Agent 退回全文 grep。',
        '2026-12 上游合入 `#2023`（固定提交 `4484201f`）后，SolidLSP 新增 `textDocument/prepareTypeHierarchy` + `typeHierarchy/subtypes|supertypes` 支持（同步暴露可选工具 `FindTypeHierarchyTool`），并在 `src/serena/symbol.py` 中为实现查询建立了严格受控的降级路径：',
      ],
      bullets: [
        '**何时降级、何时不降级：** 仅在按名称查询实现（`find_implementing_symbols()`）且普通 `find_implementing_symbols_by_location()` 返回为空、并且目标符号种类满足 `symbol.symbol_kind in (SymbolKind.Class, SymbolKind.Interface)` 时，才降级调用 `find_subtype_symbols_by_location()` 查子类。如果普通实现结果**非空**则原样返回绝不混入；如果是**方法**查空，或者调用方直接走**按位置查询** `find_implementing_symbols_by_location()`，均**不走**该类型层级降级。',
        '**区分三类空结果与间接子类差异：** ① 若底层语言服务器不支持 `typeHierarchyProvider`（如 `typescript-language-server 5.1.3` 抛出 `MethodNotFound`），SolidLSP 静默返回空列表而非报错；② 项目范围过滤使用 `Path.is_relative_to()` 跳过仓外类型（如 `typeshed` / 标准库，且修复了 Windows 跨盘符下 `os.path.commonpath` 抛 `ValueError` 的隐患），因此仓外子类不会出现在结果里；③ 按 LSP 规范 `subtypes` 应返回直接子类，但部分服务器（如 `pyrefly`）也会包含**间接子类**，调用方不能假设返回结果必然只有一层继承。',
        '**合成候选警示（命中类型 ≠ 工作流已启用）：** 即使接口 `IHandler` 下通过类型层级查到两个实现类 `ProdHandler` 与 `LegacyStubHandler`，类型继承命中只说明代码里定义了该子类，绝不等于当前业务工作流实际注册或调用了它——仍需配合引用查询核对工厂注册表或调用点。',
      ],
      callout: {
        type: 'insight',
        title: '核验范围说明',
        content:
          '上述逻辑基于 `#2023`（`4484201f`）中 `src/serena/symbol.py`、`src/serena/tools/symbol_tools.py`、`src/solidlsp/ls.py` 与 `test/serena/test_type_hierarchy.py` 源码核验，上游合入不等同于已发布到稳定版本。',
      },
    },
  ],
  invariants: [
    '`LSPFileBuffer` 在检测到磁盘文件 `mtime` 变更发送 `didChange` 时必须严格递增 `self.version`，否则 `rust-analyzer` / `pyright` 等严格语言服务器的诊断状态将与实际代码失步。',
    '`SafeDeleteSymbol` 必须在确认零引用时才执行删除；存在引用时只返回引用清单绝不强删。',
    '所有检索与诊断工具均受 `max_answer_chars` 字符预算限制，超长时拒吐整块噪声并提示模型缩小 `relative_path` 或 `name_path_pattern`。',
    '`ReplaceSymbolBodyTool` 明确约束模型仅在先以 `include_body=True` 读取过符号完整定义后才执行替换，防止遗漏注解/签名边界。',
  ],
  crossRepoCompare: [
    {
      repo: 'volcengine/OpenViking',
      approach: '静态 AST 骨架提取（`extract_skeleton_result`）生成 L1 `overview` 文本，无常驻语言服务器进程',
      tradeoff: 'OpenViking 零 LSP 运维成本、毫秒级冷启动；Serena 需要维护各语言 LSP 进程，但换来了跨文件真实类型解析、全库安全重命名与实时编译器诊断。',
    },
    {
      repo: 'openai/codex',
      approach: '默认依赖 `ripgrep` + `apply_patch` 文本 diff 补丁 + 沙箱内运行编译器/测试验证',
      tradeoff: 'Codex 通用性强、不挑语言环境；Serena 接入 MCP 后可作为强语义外挂，在大型强类型仓库（Java/TS/Rust/Python）里大幅减少无效读文件和盲改轮次。',
    },
  ],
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
      change:
        '【T-20-E1 演进】新增 `FindTypeHierarchyTool` 与 LSP 类型层级支持；按名称查询 `Class`/`Interface` 实现且普通结果为空时自动降级查 `subtypes`（非空原样返回，方法查空与按位置直查不降级）；不支持类型层级的服务器返回空而不报错，仓外类型以 `Path.is_relative_to` 过滤，且提示部分服务器含间接子类及“命中子类 ≠ 当前工作流已注册调用”。',
    },
  ],
  engineeringChecklist: [
    '给编码 Agent 暴露“先看文件符号概览 → 再按 `Class/method` 路径精读单个函数体”的两步工具，替代动辄读取整个大文件。',
    '把编辑工具与 LSP 诊断收集包进同一个上下文管理器，让模型在改完代码的同一轮就拿到按符号归类的类型/语法错误。',
    '封装 LSP 客户端时务必跟踪文件 `mtime` 并在每次 `didChange` 严格递增 `version`，同时为高风险删除提供“零引用才删”的 `SafeDelete` 原语。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'context-engineering'],
  relatedArticleIds: ['anthropic-claude-code-best-practices', 'openai-harness-engineering'],
};

export default teardown;
