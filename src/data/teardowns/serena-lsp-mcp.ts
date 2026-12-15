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
  title: 'Serena 怎么给编码 Agent 装上 IDE 级的“语义手术刀”，告别狂读大文件和瞎改行号？',
  subtitle: '拆解 oraios/serena：先看目录骨架再精准切单个函数、改完当场回传编译报错，以及严格递增版本号的 LSP 同步',
  difficulty: '进阶',
  readMinutes: 9,
  oneLiner:
    '很多编码 Agent 干活像拿水果刀砍大树：先用 `grep` 搜一通，再把几千行文件整篇读进上下文，改代码还得数行号。Serena 把真正的语言服务器（LSP）封装成 MCP 工具：让模型先花很少 Token 看文件里有哪些类和方法，再按 `MyClass/my_method` 路径精准切出单个函数修改，改完同一轮就把编译器报错直接塞回结果里。',
  keyFindings: [
    '**两步精读代替整文件吞吐，按符号路径精准定位**：先调概览工具看清文件骨架，再按 `Class/method[0]` 路径只拉取目标函数体；跨文件找调用方、找接口实现、全库安全重命名都走编译器级类型系统，删除前只要还有地方引用就直接拦下。',
    '**改完代码当场回传编译报错，不用多跑一轮检查**：所有符号编辑工具都包在诊断上下文里，改完立刻把最新类型/语法错误按文件和符号分组附在返回结果里，甚至能顺手联动检查所有调用方有没有被你改崩。',
    '**底层 LSP 同步守住两条硬细节**：磁盘文件被外部改过时，同步给 `rust-analyzer` / `pyright` 的文档版本号必须严格 `+1`，否则新旧报错会串味；2026.12 新增了“查类/接口实现为空时自动降级查子类”的贴心兜底，但严格不污染正常结果、也不把方法查空混为一谈。',
  ],
  storyGuide: {
    scenario:
      '**Serena** 是一个给编码 Agent 装上“IDE 级语义能力”的开源 MCP 工具集。当你让 AI 在一个几千行的大文件或大型强类型项目（Java/TS/Rust/Python）里找引用、改方法、做全库重命名时，它能像 VS Code 一样真正懂代码结构。',
    problem:
      '大多数编码 Agent 还是靠 `grep` 搜文本 + 整文件读取 + 数行号打补丁：动辄一次吞几千行烧光上下文，遇到同名方法就搜错，改完还得专门再跑一轮编译才知道有没有把别人改崩。',
    options: [
      {
        name: '方案 A：纯文本 `grep` + 读整文件 + 行号补丁',
        how: '全靠正则搜索和行号替换改代码，改完再敲终端跑构建。',
        pros: '通用、零语言服务器依赖。',
        cons: '大文件狂烧 Token，同名字符串极易误改，行号一漂就打错补丁。',
      },
      {
        name: '方案 B：静态 AST 语法树切分',
        how: '用 Tree-sitter 解析单文件语法树，按函数边界切块读改。',
        pros: '冷启动快、不用常驻语言服务器进程。',
        cons: '只看懂单个文件语法，没法跨文件精准找类型引用、做全库重命名或实时给编译报错。',
      },
      {
        name: '方案 C：封装真实语言服务器（SolidLSP）+ 符号路径 + 编辑即诊断',
        how: '先看文件符号骨架，再按 `Class/method` 路径精准切单个函数读写，改完同一轮直接回传最新编译器报错。',
        pros: '狂省 Token、跨文件真类型导航、全库安全重命名、删除前零引用把关、改完即见报错。',
        cons: '需要为不同语言维护常驻 LSP 进程和严格的版本号同步。',
        chosen: true,
      },
    ],
    whyThis:
      '人类程序员写大型项目都离不开 IDE 的语言服务器，AI 同样如此。把 LSP 封装成高信噪比的符号级 MCP 工具，能让模型用手术刀而不是大砍刀改代码。',
    solutionSteps: [
      '**两步渐进读代码**：先调 `GetSymbolsOverviewTool` 低成本看文件骨架，再按 `Class/method[0]` 路径只拉目标函数体。',
      '**符号级原子重构与防误删**：替换/插入/全库重命名全部走 LSP；`SafeDeleteSymbol` 只要查到还有引用就拒绝删除。',
      '**改完同一轮直接回传编译报错**：所有编辑工具包在 `diagnostics_context` 里，改完顺手把最新类型报错按符号分组附回结果。',
      '**严格递增 `version` + 受控子类降级**：外部改文件时 `version += 1` 防 `rust-analyzer`/`pyright` 诊断串味；查类/接口实现为空时自动降级查子类（非空或方法查空不降级）。',
    ],
  },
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
      heading: '1. 先看骨架再切函数体：告别“动不动读几千行大文件”',
      body: [
        '大部分编码 Agent 读代码还是老三样：`grep` 搜关键词 → 一口气读几百上千行 → 按行号打文本补丁。遇到大文件或者跨文件重命名，既狂烧 Token，又动不动改错缩进和同名方法。',
        'Serena 在 `symbol_tools.py` 里把语言服务器的符号树包装成了一套对大模型极其友好的 `name_path` 寻址协议：',
      ],
      bullets: [
        '**两步渐进读代码**：模型先调 `GetSymbolsOverviewTool` 花极少 Token 扫一眼文件里有哪些顶层类和函数（Java/Kotlin 自动展开一层类方法），再用 `FindSymbolTool` 按 `Class/method` 或带重载下标的 `/Class/method[0]` 路径只拉取目标函数体（`include_body=True`），默认绝不整文件吞吐。',
        '**走编译器类型系统找调用方，而不是搜同名字符串**：找引用、找接口实现、跳定义全部走底层 LSP；全库改名直接调 LSP `rename`；删除符号前（`SafeDeleteSymbol`）只要还有任何地方引用它，直接拒绝删除并把引用清单甩回给模型。',
      ],
    },
    {
      heading: '2. 改完当场回传编译报错，以及 LSP 同步里一个极易踩坑的细节',
      body: [
        '光能按符号改代码还不够，Serena 在工程落地上做对了两个让它稳如老狗的细节（`tools_base.py` + `solidlsp/ls.py`）：',
      ],
      bullets: [
        '**编辑即诊断，省掉一整轮“再跑检查”**：所有替换、插入工具都包在 `diagnostics_context` 里，改完代码的同一轮就顺手收集最新编译/类型错误，按“文件 → 严重级别 → 符号路径”整理好附在结果里；还能顺便开启 `check_symbol_references=True`，改完函数签名后立刻检查所有调用方有没有报错。',
        '**外部改了文件，`version` 必须严格 `+1`**：`LSPFileBuffer` 盯着每个打开文件的修改时间（`mtime`）。一旦文件在磁盘上被别的工具改过，同步给语言服务器时不仅重读内容，还严格执行 `version += 1` 再发 `didChange`——因为 `rust-analyzer` 和 `pyright` 靠版本号区分新旧文本，偷懒复用旧版本号会让新旧报错混成一团。',
      ],
    },
    {
      heading: '3. 2026.12 演进：查类/接口实现为空时，怎么精准降级查子类？',
      body: [
        '以前用 `pyright` / `pyrefly` 对一个抽象基类或接口调用 `find_implementations`，经常直接返回空列表 `[]`——因为这些语言服务器的 `implementation` 请求只认“方法覆写”，不认“类的子类”，逼得 Agent 只能退回去全文 grep。2026-12 上游合入 `#2023`（固定提交 `4484201f`）补上了 LSP 类型层级（Type Hierarchy）支持，但降级规则定得非常克制：',
      ],
      bullets: [
        '**只在该降级时才降级，绝不乱混结果**：只有“按名称查实现（`find_implementing_symbols`）”返回空、且目标是 `Class` 或 `Interface` 时，才会降级查子类（`subtypes`）。如果原本就查到了实现，原样返回绝不混入；如果是**方法**查空，或者调用方直接走**按位置查询**，统统不走降级。',
        '**分清三种“空结果”与继承层数差异**：底层语言服务器不支持类型层级时静默返空不报错；仓外标准库/第三方类型用 `Path.is_relative_to()` 过滤掉（还顺手修了 Windows 跨盘符报错）；部分服务器（如 `pyrefly`）会连同**间接子类**一起返回，不能假设只有一层继承。',
        '**查到子类 ≠ 线上真的启用了它**：就算给接口 `IHandler` 查出了 `ProdHandler` 和 `LegacyStubHandler` 两个子类，也只说明代码里有定义，不代表业务工作流里真的注册或调用了它——还得顺手查一下引用或工厂注册表。',
        '**显式诊断请求必须“先判适用性，再同步文件”（`#2350` `9a6d5ad`）**：以前对不受支持的文件调诊断接口，可能会把文件发给默认语言服务器吐出一堆无关语法错。现在 `src/serena/repl/api/lsp_api.py` 在 REPL 与 MCP 诊断入口统一于文件同步前先跑共享适用性检查——明确区分“受支持干净文件（返回空诊断）”、“不受支持/无合适服务器（直接拒绝）”与“运行失败”，不再全都糊成空数组 `[]`。',
      ],
      callout: {
        type: 'insight',
        title: '核验范围说明',
        content:
          '上述逻辑基于 `#2023`（`4484201f`）与 `#2350`（`9a6d5ad`）源码与单测静态核验，上游合入不等同于已发布到稳定版本。',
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
    {
      date: '2026.12.15',
      ref: 'PR #2350 (9a6d5ad)',
      url: 'https://github.com/oraios/serena/pull/2350',
      change:
        '【T-20-E2 演进】REPL 与 MCP 显式诊断请求在文件系统同步前先做共享语言服务器适用性校验，拒绝不受支持的文件（防止误发给默认服务器吐无关解析错），明确区分无诊断、无合适服务器与失败。',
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
