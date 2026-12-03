import type { DeepDiveArticle } from '../types';

export const ANTHROPIC_ARTICLES: DeepDiveArticle[] = [
  {
    id: 'anthropic-building-effective-agents',
    vendor: 'anthropic',
    date: '2024.12',
    sortOrder: 202412,
    titleEn: 'Building effective agents',
    titleZh: '构建高效 Agent：Workflow 与自主循环的工程边界',
    url: 'https://www.anthropic.com/research/building-effective-agents',
    mustRead: true,
    difficulty: '入门',
    readMinutes: 10,
    tags: ['agent-loop', 'tools-mcp', 'multi-agent'],
    oneLiner: '划定确定性工作流（Workflow）与自主智能体（Agent）的工程边界，拆解 5 种基础编排模式，并提出面向模型的工具接口（ACI）防呆设计原则。',
    keyTakeaways: [
      '原文总结一线生产经验指出，稳定落地的系统通常基于简单、可组合的原生 API 调用模式，而非依赖层层封装的黑盒框架。',
      '**Workflow**（由预定义代码路径编排模型与工具）与 **Agent**（由模型根据环境反馈自主决定步数与工具调用）适用场景不同；只有任务步数无法预先穷举时，才值得承担自主循环带来的延迟与成本。',
      '原文提出 **ACI（Agent-Computer Interface，智能体-计算机接口）** 概念：在 SWE-bench 编码实践中，团队花在打磨工具规格与参数防呆上的时间甚至超过了优化主提示词。',
    ],
    diagramId: 'anthropic-workflow-vs-agent',
    diagramCaption: '图：Anthropic 归纳的 5 种预定义 Workflow 模式与基于环境反馈的自主 Agent 循环',
    sections: [
      {
        heading: '1. 架构选型起点：先分清 Workflow 与 Agent',
        body: [
          '原文将广义的“Agentic Systems（智能体系统）”严格拆分为两类：**Workflow（工作流）** 由确定性代码预先编排控制流，LLM 只负责特定节点的生成或分类；**Agent（自主智能体）** 则由模型在循环中读取工具执行的真实结果（Ground Truth），动态决定下一步动作与终止时机。',
          '工程选型应遵循最小复杂度原则：单次调用加检索能解决的问题就不拆多步；固定流水线能解决的问题就不交给开放式 Agent Loop。只有在软件缺陷修复这类路径高度依赖中间探索结果的场景中，才引入自主循环，并配套最大步数、预算上限与沙箱隔离。',
        ],
      },
      {
        heading: '2. 五种可组合的基础 Workflow 模式',
        body: [
          '原文归纳了五种在生产环境反复验证的原生编排原语，复杂系统大多由它们组合而成：',
        ],
        bullets: [
          '**Prompt Chaining（提示词链）**：将任务拆为固定顺序的子步骤，并在步骤之间插入确定性代码校验（Gate）拦截中间偏差。',
          '**Routing（意图路由）**：先对输入做分类，再分发给专门定制的下游提示词、工具子集或不同规格的模型，避免单套提示词顾此失彼。',
          '**Parallelization（并行化）**：包含 **Sectioning**（拆分为独立子任务并发执行）与 **Voting**（同一问题多路采样投票以提升高风险判断如代码漏洞审查的稳健性）。',
          '**Orchestrator-Workers（编排者-执行者）**：当子任务无法在写代码时静态预知（如跨多文件重构），由中心模型动态拆解任务并汇总多个 Worker 的结果。',
          '**Evaluator-Optimizer（评估-优化循环）**：一个模型负责生成，另一个模型依据明确评分准则给出修改反馈并循环迭代，适合存在清晰评估标准的改写或搜索任务。',
        ],
      },
      {
        heading: '3. 附录重点：打磨 ACI（智能体-计算机接口）',
        body: [
          '原文附录 2 以人机交互（HCI）类比模型与工具的交互（ACI），强调工具格式要顺应大语言模型的逐 Token 生成特性。例如，让模型直接输出标准 `diff` 很容易出错，因为模型必须在写出新代码之前就先在块头算准变更行数；避免行号依赖与多层 JSON 字符串转义后，机械格式错误显著减少。',
          '另一条核心经验是 **Poka-yoke（防呆设计）**：团队观察到模型一旦切换工作目录，极易传错相对路径；将文件工具参数改为**强制要求绝对路径**后，模型在该参数上的路径拼接错误被直接消除。',
        ],
        callout: {
          type: 'practice',
          title: '本站工程建议：像做可用性测试一样迭代工具规格',
          content:
            '不要凭直觉猜模型能不能看懂工具说明。把参数边界、默认行为与正反调用示例写进文档字串后，在工作台跑一批真实任务并检查原始调用记录：凡是模型反复传错的参数，优先改参数结构做防呆约束，而不是继续在 System Prompt 里堆警告。',
        },
      },
    ],
    engineeringChecklist: [
      '新需求立项时按“单次调用 → 5 种确定性 Workflow → 自主 Agent”的顺序评估，不无故引入动态循环。',
      '像给新入职工程师写文档一样补齐每个工具的用途边界、参数格式与调用示例。',
      '对高频出错参数实施 Poka-yoke 防呆改造（如强制绝对路径、用枚举替代自由拼接字符串、避免行号偏移计算）。',
      '为自主 Agent 配置明确的最大迭代轮次、单任务成本上限与高危操作人工确认门禁。',
    ],
    relatedLessonIds: ['what-is-harness', 'agent-loop-protocol', 'tools-and-mcp'],
  },
  {
    id: 'anthropic-writing-tools',
    vendor: 'anthropic',
    date: '2025.09',
    sortOrder: 202509,
    titleEn: 'Writing effective tools for agents — with agents',
    titleZh: '为 Agent 编写高效工具：契约设计原则与代理辅助迭代',
    url: 'https://www.anthropic.com/research/writing-tools-for-agents',
    difficulty: '进阶',
    readMinutes: 10,
    tags: ['tools-mcp', 'evals-observability'],
    oneLiner: '将工具定义为确定性软件与非确定性 Agent 之间的契约，系统阐述高杠杆工具合并、命名空间划分、返回体 Token 控制及基于评测轨迹的自动打磨闭环。',
    keyTakeaways: [
      '工具不是后端 REST API 的一比一薄封装：应围绕高频任务意图合并细粒度接口（如用 `schedule_event` 替代多次列表查询与写入），并用清晰的命名空间减少工具选型混淆。',
      '工具返回体直接消耗上下文预算：优先返回自然语言高信号字段而非生僻技术标识符，通过 `response_format`（`concise` / `detailed`）、分页与截断控制单次响应体积。',
      '评估工具优劣不能只看最终得分，必须审查原始调用轨迹（Raw Transcripts）中的冗余重试与参数报错，并可让编码 Agent 基于评测反馈迭代改写工具定义（需配合留出测试集防过拟合）。',
    ],
    diagramId: 'anthropic-mcp-code-exec',
    diagramCaption: '图：工具规模化引发的上下文膨胀痛点与收敛工具粒度、控制返回体 Token 的优化方向',
    sections: [
      {
        heading: '1. 面向任务意图合并工具，并用命名空间划清边界',
        body: [
          '原文指出，传统软件 API 面向确定性调用方设计，而 Agent 是非确定性调用方——直接把数十个底层接口全量塞给模型，只会增加选错工具的概率与多轮往返开销。例如，与其分别暴露 `list_users`、`list_events` 和 `create_event` 让模型串行拼装，不如提供聚合查询可用时段并预订的 `schedule_event`；与其返回整份日志让模型硬读，不如提供带上下文行过滤的 `search_logs`。',
          '当接入多个外部系统时，命名空间（Namespacing）直接影响路由准确率。原文建议按“服务前缀”或“服务 + 资源前缀”（如 `asana_projects_search`、`jira_projects_search`）统一命名，并在实测中观察不同前缀风格对模型误调率的影响。',
        ],
      },
      {
        heading: '2. 返回高信号内容，按需暴露底层标识符',
        body: [
          '模型处理自然语言名称和语义字段远比记忆 `uuid`、`256px_image_url` 或 `mime_type` 可靠，但串联下游写入工具时又往往离不开精确 ID。原文给出的折中方案是在工具 Schema 中显式提供枚举参数 `response_format: "concise" | "detailed"`：仅需阅读信息时选 `concise`（原文实测可节省约三分之二的返回 Token），后续仍需按 ID 操作资源时再选 `detailed`。',
          '同时，任何可能返回大体积数据的工具都必须内置分页、范围过滤与安全截断上限（例如原文提到 Claude Code 默认将单次工具响应限制在 25,000 Token 以内），并在截断或校验失败时返回具体可操作的引导提示，而非笼统的错误码。',
        ],
      },
      {
        heading: '3. 构建多步评测闭环，让 Agent 协助打磨工具',
        body: [
          '原文展示了一套数据驱动的工具迭代流程：先构造贴近真实业务的复杂多步评测任务（避免过于简单的单步沙箱题），用编程断言或模型裁判评估结果，同时采集完整执行轨迹（Transcript）、总调用轮次、Token 消耗与工具报错率。',
          '接着将失败或反复绕弯的原始轨迹连同工具代码一并交给 Claude 分析——模型能快速定位“某参数命名歧义导致传错格式”或“某接口描述缺失前置条件”，批量修正工具 Schema 与返回结构。原文特别提醒，必须拆分训练集与留出测试集（Held-out Test Set），防止工具描述针对特定测试题过拟合。',
        ],
        callout: {
          type: 'practice',
          title: '本站工程建议：重点排查轨迹中的“隐性成功”',
          content:
            '有些评测任务最终拿到了满分，但翻看原始 Trace 会发现模型先连撞三次参数校验错误才试出正确写法。统计各工具的首次调用成功率与重复调用率，往往比只看端到端任务通过率更容易揪出糟糕的工具契约。',
        },
      },
    ],
    engineeringChecklist: [
      '盘点现有工具列表，将总是固定成串调用的细粒度只读/写入接口合并为面向任务的复合工具。',
      '按服务与资源维度统一工具命名前缀（如 `github_prs_*`、`slack_channels_*`），消除同名或职责重叠的工具。',
      '为列表与详情查询工具补充 `response_format`（`concise` / `detailed`）、分页参数及单次最大返回体积截断提示。',
      '建立包含留出测试集的多步工具评测集，定期把高报错率工具的原始调用轨迹交给编码 Agent 诊断并修订 Schema 描述。',
    ],
    relatedLessonIds: ['tools-and-mcp'],
  },
  {
    id: 'anthropic-context-engineering',
    vendor: 'anthropic',
    date: '2025.09',
    sortOrder: 202509,
    titleEn: 'Effective context engineering for AI agents',
    titleZh: '面向 AI Agents 的高效上下文工程',
    url: 'https://www.anthropic.com/research/effective-context-engineering-for-ai-agents',
    mustRead: true,
    difficulty: '进阶',
    readMinutes: 12,
    tags: ['context-engineering', 'memory', 'multi-agent'],
    oneLiner: '从有限注意力预算出发，阐明提示词“合适高度（Goldilocks Zone）”、按需即时检索（JIT）以及应对长程上下文腐烂的三大机制。',
    keyTakeaways: [
      '上下文窗口本质上是稀缺的注意力预算：随着 Token 增长，模型检索与推理精度会出现 **Context Rot（上下文腐烂）**，核心目标是维护“最大化期望产出的最小高信号 Token 集合”。',
      '系统提示词应处于 **合适高度（Right Altitude / Goldilocks Zone）**：避开脆弱的硬编码 `if-else` 规则树，也不流于空泛口号，而是提供清晰启发式原则与少量典型示例。',
      '原文总结长程任务上下文治理的三大手段：**Compaction（压缩摘要与清理旧工具输出）**、**Structured Note-taking（外部结构化笔记）** 与 **Sub-agent Architectures（子代理隔离探索）**。',
    ],
    diagramId: 'anthropic-context-goldilocks',
    diagramCaption: '图：Anthropic 上下文工程核心框架——系统提示词合适高度（Goldilocks Zone）与抗上下文腐烂三大机制',
    sections: [
      {
        heading: '1. 从提示词工程到上下文工程：注意力预算是有限的',
        body: [
          '原文将上下文工程定义为单轮提示词工程在多轮动态循环中的自然演进：它不再只关心“一句话怎么写”，而是统筹系统指令、工具定义、Few-shot 示例、消息历史与外部数据在每一轮推理时的整体状态配置。',
          '受限于 Transformer 自注意力机制的成对计算特性与长序列训练分布，上下文并不是“塞得越满越好”。随着历史消息和冗余工具返回堆积，模型的有效召回率与指令遵循度会逐步衰减（即 **Context Rot**）。因此，静态预塞入（Pre-inference RAG）之外，编码类 Agent 更适合采用 **Just-in-Time（即时按需）检索**：只在上下文中保留文件路径、链接或查询句柄，待需要时再用 `glob`、`grep`、`head` 按需加载局部内容。',
        ],
      },
      {
        heading: '2. 系统提示词的“合适高度（Goldilocks Zone）”',
        body: [
          '原文指出了编写 Agent 系统提示词最常见的两个极端误区，并给出了折中准则：',
        ],
        bullets: [
          '**飞得太低（过度硬编码）**：把大量边缘情况写成繁琐死板的条件分支逻辑，规则越多越容易彼此冲突，后续稍改业务就会引发连锁失灵。',
          '**飞得太高（空泛笼统）**：只给类似“请提供准确且有帮助的回答”的宽泛口号，缺少具体行为信号，迫使模型自行猜测隐含约束。',
          '**合适高度（Right Altitude）**：用 XML 标签或 Markdown 标题清晰分块（如 `<background_information>`、`<instructions>`、`## Tool guidance`、`## Output description`），给出具体但不僵化的决策启发式；Few-shot 部分只放能代表期望行为模式的**典型示例（Canonical Examples）**，不把提示词当异常用例垃圾桶。',
        ],
      },
      {
        heading: '3. 支撑长程任务的三种上下文治理机制',
        body: [
          '当任务横跨数十轮乃至数小时，原文结合 Claude Code 与实验案例提炼出三种互补策略：',
        ],
        bullets: [
          '**Compaction（上下文压缩）**：逼近窗口上限时对历史记录提炼摘要（保留架构决策、未修 Bug 与实现细节，丢弃重复输出）。原文特别指出，最轻量安全的起步动作是 **Tool Result Clearing（清理历史深处的原始工具返回结果）**——多轮之前的庞大搜索日志一旦消费完毕，就无需每轮重复计费与抢占注意力。',
          '**Structured Note-taking（外部结构化笔记）**：让 Agent 将阶段目标、依赖和进度持续写入上下文之外的磁盘文件（如 `NOTES.md` 或待办列表）。原文以 Claude 玩《宝可梦》为例：即便经历多次上下文重置，Agent 仍能靠自建的地图笔记、升级计数和技能克制记录跨越数千步推进长线目标。',
          '**Sub-agent Architectures（子代理上下文隔离）**：主代理负责高层规划，将需要消耗数万 Token 翻阅代码或文献的深度调研派发给独立子代理；子代理在隔离窗口内完成探索后，仅向主代理回传约 `1,000–2,000` Token 的浓缩结论。',
        ],
      },
    ],
    engineeringChecklist: [
      '审视现有 System Prompt：删掉针对偶发 Bad Case 硬打补丁的碎规则，按背景、核心指令、工具指引与输出契约分块重写。',
      '优先落地低风险的 Tool Result Clearing，自动裁剪多轮之前已消费完毕的大段原始文件读取与搜索输出。',
      '为跨越单次窗口的长任务设计持久化的状态文件（如 `NOTES.md`），并在每次压缩或重置后引导 Agent 主动读回。',
      '将高噪声的广度搜索、日志排查拆给独立上下文的 Subagent，约束其回传摘要长度在 1–2K Token 量级。',
    ],
    relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  },
  {
    id: 'anthropic-claude-agent-sdk',
    vendor: 'anthropic',
    date: '2025.09',
    sortOrder: 202509,
    titleEn: 'Building agents with the Claude Agent SDK',
    titleZh: '使用 Claude Agent SDK 构建通用 Agent：给模型一台电脑',
    url: 'https://claude.com/resources/articles/building-agents-with-the-claude-agent-sdk',
    difficulty: '入门',
    readMinutes: 9,
    tags: ['agent-loop', 'context-engineering', 'evals-observability'],
    oneLiner: '解析 Claude Code SDK 更名为通用 Claude Agent SDK 背后的设计演进：以文件系统与终端为通用底座，围绕 Gather Context → Take Action → Verify Work 构建自检闭环。',
    keyTakeaways: [
      '核心设计原则是 **“给 Claude 一台电脑（Give Claude a computer）”**：文件系统与 Bash 不仅能写软件，同样支撑深度调研、财务分析、客服排障等通用数字工作。',
      '在上下文收集阶段，原文优先推荐基于目录层级与 `grep` / `tail` 的 **Agentic Search（代理主动检索）**，仅在确有必要时补充向量语义检索（Semantic Search）。',
      '可靠性的分水岭在 **Verify Work（验证产出）**：优先用确定性规则与类型/代码检查兜底，对 UI 或排版输出辅以截图视觉检查，最后才用独立子代理做主观判断。',
    ],
    diagramId: 'harness-anatomy',
    diagramCaption: '图：Claude Agent SDK 的计算机底座抽象与 Gather Context → Take Action → Verify Work 循环',
    sections: [
      {
        heading: '1. 从编码工具底座到通用 Agent 运行时',
        body: [
          '原文解释了为何将原 Claude Code SDK 更名为 **Claude Agent SDK**：Anthropic 内部与外部团队在构建深度研究、视频制作、个人助手和金融分析应用时，复用了同一套底层 Harness（上下文自动压缩、工具执行循环、权限与沙箱管理）。',
          '原因在于人类白领的绝大多数数字工作都可以映射到“文件读写 + 命令执行 + API 调用”。赋予 Agent 操作目录与运行脚本的能力后，它可以把外部邮件、CSV 报表或知识库挂载为本地文件树，用脚本做精确汇总计算，并将生成的图表或 Office 文档保存为持久化工件。',
        ],
      },
      {
        heading: '2. Gather Context 与 Take Action 的工程权衡',
        body: [
          '在 **Gather Context（收集上下文）** 环节，原文对比了两种检索路径：把文档整理成语义清晰的目录结构、让模型用 `grep` 和 `tail` 按需查找的 **Agentic Search** 更加透明、确定且零索引维护成本；而 **Semantic Search（向量语义检索）** 虽然召回快，但透明度低、切块与同步维护重，原文建议先从 Agentic Search 起步，仅在检索延迟或模糊匹配遇到瓶颈时再叠加语义检索。',
          '在 **Take Action（采取行动）** 环节，SDK 组合了四类手段：高频核心动作做成显式 **Tools** 以提高决策权重；长尾胶水操作交给 **Bash 与脚本**；需要精确逻辑、复杂格式组装（如生成 Excel/Word 多表联动）或反复复用的流程，直接让模型**编写代码执行**；外部 SaaS 鉴权与接入则统一走 **MCP**。',
        ],
      },
      {
        heading: '3. Verify Work：按确定性高低分层设计自检机制',
        body: [
          '原文强调，能否自我发现并修正错误决定了 Agent 的自主上限，并按反馈信号清晰度列出了三种验证方式：',
        ],
        bullets: [
          '**Defining Rules（确定性规则校验，最优先）**：代码 Linter、编译器和业务规则断言能给出最明确的报错定位。例如生成邮件草稿时用代码检查收件人地址合法性与历史往来上下文；生成前端代码时选用 **TypeScript** 而非纯 JavaScript，借助类型检查多拦截一层隐性错误。',
          '**Visual Feedback（视觉渲染反馈）**：针对 HTML 邮件、网页或海报生成任务，通过 Playwright MCP 自动渲染并截图回传给模型，检查布局错位、响应式缩放、元素遮挡与留白比例。',
          '**LLM-as-a-Judge（模型裁判辅助）**：对语气分寸等难以写死规则的软指标，可派生独立子代理打分；但原文同时指出该方式会增加延迟且可靠性不及确定性规则，需权衡收益后慎用。',
        ],
      },
    ],
    engineeringChecklist: [
      '评估非编程业务数据时，先尝试映射为层级清晰的文件目录供 Agent 用 `grep` / `glob` 探查，不盲目先搭重型向量库。',
      '区分核心动作与长尾操作：高频关键业务封装成专用 Tool，数据转换与格式校验开放受控脚本执行能力。',
      '在每次生成动作后补齐确定性 Verify 步骤（Schema 校验、类型检查或业务规则脚本），把详细报错行号回传给下一轮循环。',
      '涉及前端界面、富文本邮件或 PDF 报告产出时，接入无头浏览器截图做多模态视觉自检。',
    ],
    relatedLessonIds: ['what-is-harness', 'evals-and-verification'],
  },
  {
    id: 'anthropic-code-exec-mcp',
    vendor: 'anthropic',
    date: '2025.11',
    sortOrder: 202511,
    titleEn: 'Code execution with MCP: Building more efficient agents',
    titleZh: '基于代码执行的 MCP：按需工具加载与沙箱数据聚合',
    url: 'https://www.anthropic.com/research/code-execution-with-mcp',
    mustRead: true,
    difficulty: '进阶',
    readMinutes: 11,
    tags: ['tools-mcp', 'context-engineering'],
    oneLiner: '针对多 MCP Server 场景下工具定义膨胀与大结果反复过模型的开销瓶颈，提出将 MCP 映射为沙箱代码树，由模型编写脚本在运行时本地过滤与编排。',
    keyTakeaways: [
      '传统直连 MCP 在规模化时存在两项主要开销：成百上千个工具 JSON Schema 预先挤占上下文窗口；跨工具流转的大体积中间结果必须反复进出模型上下文。',
      '将 MCP Server 呈现为沙箱文件系统中的代码模块（TypeScript / Python）后，模型可通过目录浏览实现**渐进式披露（Progressive Disclosure）**，仅按需读取当前任务所需的少量接口定义。',
      '在原文给出的跨系统文档同步示例中，改用沙箱脚本执行循环、过滤与隐私脱敏后，单次任务消耗从约 `150,000` Token 降至 `2,000` Token（降幅 98.7%），但前提是配套安全的隔离执行环境。',
    ],
    diagramId: 'anthropic-mcp-code-exec',
    diagramCaption: '图：传统 MCP 逐次 JSON 往返与基于沙箱代码执行的渐进式工具加载及本地过滤对比',
    sections: [
      {
        heading: '1. 传统 MCP 直连为何在多工具场景下效率骤降？',
        body: [
          '当 Agent 同时挂载十余个企业级 MCP Server（如 Google Drive、Salesforce、Slack、GitHub）时，若在会话启动时将数百个工具 Schema 全量塞入 `tools` 参数，尚未开始推理便已消耗数万至十余万初始 Token。',
          '另一重损耗来自“中间数据被迫绕道模型”：原文举例，将一份两小时的会议纪要从 Google Drive 读取后写入 Salesforce 工单，传统工具调用模式下整篇数万字文本必须先进入模型上下文，再由模型逐字重新生成到下一个工具参数里——不仅推高延迟和计费，长文本复写还容易引入遗漏或格式损坏。',
        ],
      },
      {
        heading: '2. 把 MCP 工具树映射为沙箱代码库',
        body: [
          '原文提出的解法是不再把所有 MCP 工具直接暴露为函数调用 Schema，而是在沙箱中自动生成对应的客户端代码目录（如 `./servers/google-drive/getDocument.ts`、`./servers/salesforce/updateRecord.ts`），由此带来四项工程收益：',
        ],
        bullets: [
          '**按需渐进式加载**：模型先列出 `./servers/` 目录或调用轻量搜索定位相关服务，只打开本次所需的 2–3 个文件阅读类型签名，避免无关 Schema 污染上下文。',
          '**本地数据过滤与控制流下沉**：拉取 10,000 行电子表格后在脚本内完成筛选、聚合或轮询等待，只把最终匹配的 5 行摘要 `console.log` 回模型上下文，无需多轮模型推理串联 `for` 循环。',
          '**敏感字段脱敏（PII Tokenization）**：MCP 客户端层可在数据进入模型前将邮箱、电话等敏感信息替换为令牌（如 `[EMAIL_1]`），跨系统写入时再在宿主侧自动还原，使真实隐私数据全程不经过模型上下文。',
          '**状态持久化与沉淀为 Skills**：中间 CSV 或状态可保存在沙箱工作目录供后续步骤复用；经验证高频好用的组合脚本可加上 `SKILL.md` 保存为可复用的团队技能。',
        ],
      },
      {
        heading: '3. 工程权衡：沙箱隔离成本不容忽视',
        body: [
          '原文在结尾明确指出了该模式的代价：允许模型生成并执行任意代码，意味着基础设施团队必须提供具备资源配额限制、网络访问白名单、文件系统隔离与运行监控的安全沙箱（Execution Sandbox），这一运维复杂度是普通直接工具调用所不需要承担的。',
        ],
        callout: {
          type: 'warning',
          title: '本站工程建议：按工具数量与载荷体量决定是否引入代码模式',
          content:
            '如果业务总共只有不到 10 个轻量工具且返回值都很短，直接用原生 Tool Calling 更简单稳妥；只有当工具目录超过数十个、存在跨系统大文本搬运或批量循环操作时，引入沙箱代码执行才具备显著的综合收益。',
        },
      },
    ],
    engineeringChecklist: [
      '当接入的 MCP 工具规模超过 15–20 个时，将全量 Schema 预注入改为目录按需读取或轻量搜索工具发现。',
      '对大表筛选、长文档跨系统同步与批量分页拉取场景，引导模型在沙箱脚本内完成过滤聚合后再打印摘要。',
      '在沙箱宿主边界拦截敏感 PII 字段做双向令牌化映射，确保明文隐私不进入模型推理日志。',
      '上线代码执行模式前落实容器/微虚拟机级沙箱隔离，限制 CPU、内存、执行时长与外网出口权限。',
    ],
    relatedLessonIds: ['mcp-client', 'tools-and-mcp', 'context-engineering'],
  },
  {
    id: 'anthropic-long-running-harnesses',
    vendor: 'anthropic',
    date: '2025.11',
    sortOrder: 202511,
    titleEn: 'Effective harnesses for long-running agents',
    titleZh: '面向长程运行 Agent 的高效 Harness 设计',
    url: 'https://www.anthropic.com/research/effective-harnesses-for-long-running-agents',
    difficulty: '进阶',
    readMinutes: 10,
    tags: ['long-running', 'memory', 'context-engineering'],
    oneLiner: '剖析多窗口长程编码中的“换班失忆”与过早收工问题，通过 Initializer 与 Coding Agent 双阶段职责分离及四大外部工件实现增量接力。',
    keyTakeaways: [
      '原文在构建复杂 Web 应用实验时定位了两类典型失效：① 单次试图写完整个系统，半途耗尽上下文留下半成品；② 后续会话看到已有部分代码便过早宣布全部完工，或仅跑后端测试就误判前端功能通过。',
      '采用双提示词分阶段架构：**Initializer Agent** 在首个会话初始化环境与全量特性清单，后续每个 **Coding Agent** 会话只认领单一未完成特性，测试通过后提交 Git 并更新交接记录。',
      '原文实测表明，使用结构化 JSON（`feature_list.json`）而非 Markdown 维护验收项，能显著降低模型在多轮迭代中擅自删减或改写验收标准的概率。',
    ],
    diagramId: 'anthropic-long-running-relay',
    diagramCaption: '图：Initializer + Coding Agent 跨窗口接力架构——以磁盘文件与 Git 历史作为跨会话事实来源',
    sections: [
      {
        heading: '1. 跨上下文窗口的“换班问题（Shift-change Problem）”',
        body: [
          '即使支持上下文压缩（Compaction），单靠压缩历史仍不足以支撑跨越数小时的大型应用构建：模型往往在窗口后半程失去全局焦点，或因缺乏明确进度边界而仓促收尾。',
          '原文将每一次开启新上下文窗口类比为“轮班工程师换班”——新到岗的实例没有任何上一段会话的内存记忆。若缺少标准化的现场交接工件，新会话既不知道上一次停在哪个半成品上，也难以察觉前序提交留下的隐性破坏。',
        ],
      },
      {
        heading: '2. 双阶段分工与四项持久化交接工件',
        body: [
          '原文设计的 Harness 在底层使用同一套工具与运行时，但将首个窗口（Initializer）与后续窗口（Coding Agent）拆成两套职责明确的提示词，围绕四类磁盘工件协同：',
        ],
        bullets: [
          '**`feature_list.json`（全量端到端特性清单）**：Initializer 根据高层需求一次性拆解出上百条（原文案例中超过 200 条）细粒度用户可见特性，初始全部标记为 `"passes": false`。规则明确禁止后续会话删除或篡改条目描述，仅允许在端到端验证通过后修改 `passes` 字段。',
          '**`claude-progress.txt`（增量交接日志）**：每次会话收尾前记录本轮完成的特性、遇到的问题及下一步建议，供下一棒快速定位上下文。',
          '**`init.sh`（环境拉起脚本）**：统一封装启动开发服务器与依赖服务的命令，省去每个新窗口反复试探启动方式的轮次。',
          '**原子化 Git 提交**：每完成并验证通过一个独立特性立即创建干净提交；一旦后续某轮改坏代码，可直接利用 `git revert` / `git checkout` 退回已知正常基线。',
        ],
      },
      {
        heading: '3. 开工前基线自检与浏览器端到端验收',
        body: [
          '原文强调了两个容易被忽略的执行细节：第一，每个新 Coding Agent 会话启动后必须遵循固定序列——先确认工作目录（`pwd`），读取 `claude-progress.txt`、`feature_list.json` 和近期 `git log`，再执行 `init.sh` **对现有核心功能做一次冒烟回归**。如果发现上一班留下了损坏状态，必须先修复基线再开启新特性开发。',
          '第二，模型很容易仅凭单测或后端 `curl` 返回成功就将特性标为通过，忽略前端交互断裂。原文接入 **Puppeteer MCP** 让 Agent 以真实浏览器视角打开页面、操作 UI 并检查截图，显著提升了端到端交付可靠度（同时指出受限于当时的浏览器视觉局限，原生 `alert` 弹窗等盲区仍需留心）。',
        ],
      },
    ],
    engineeringChecklist: [
      '把跨多窗口的长程工程拆为“单次 Initializer 建档立基线 + 多轮单特性增量接力”，禁止单轮贪多并行改动多个特性。',
      '用 JSON Schema 固化验收清单（`passes: boolean`），并在提示词与校验脚本中拦截对原始题目条目的删改。',
      '在 Coding Agent 启动模板中强制要求“先跑 `init.sh` 校验上一轮基线健康度，再认领新任务”。',
      '对前后端联调任务接入浏览器自动化工具（Puppeteer / Playwright MCP），防止模型只测接口即宣称页面可用。',
    ],
    relatedLessonIds: ['memory-and-long-running'],
  },
  {
    id: 'anthropic-demystifying-evals',
    vendor: 'anthropic',
    date: '2026.01',
    sortOrder: 202601,
    titleEn: 'Demystifying evals for AI agents',
    titleZh: '拆解 AI Agents 评测体系：指标选择、评分器组合与排障实践',
    url: 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents',
    mustRead: true,
    difficulty: '进阶',
    readMinutes: 12,
    tags: ['evals-observability'],
    oneLiner: '系统梳理 Agent 评测工程方法论：从 20–50 条真实失败用例冷启动，协同三类 Grader，区分 pass@k 与 pass^k，并排查题面缺陷与单边触发偏差。',
    keyTakeaways: [
      '冷启动无需等待庞大题库：原文建议直接从开发或早期用户反馈中收集 **20–50 个真实失败案例** 搭建首版评测，并随能力成熟将高分 **Capability Evals（能力爬坡集）** 晋升为 **Regression Evals（防退化回归集）**。',
      '按场景组合三类评分器（Graders）：**Code-based**（快速确定性状态与单测断言）、**Model-based**（基于明确评分细则评估开放主观质量）与 **Human**（抽检复杂边缘样本并持续校准模型裁判）。',
      '分清非确定性统计指标 `pass@k` 与 `pass^k`；当前沿模型出现 **`0% pass@100`** 时，原文指出绝大多数情况是题面缺关键约束或评分器写错，而非模型完全无能为力。',
    ],
    diagramId: 'anthropic-evals-pyramid',
    diagramCaption: '图：三类 Grader 协同金字塔与基于真实失败轨迹的评测回归飞轮',
    sections: [
      {
        heading: '1. 非确定性系统的两个核心指标：pass@k 与 pass^k',
        body: [
          '多步自主 Agent 存在天然路径随机性，单次运行通过与否噪声极大。原文明确区分了两组互补指标的业务含义：',
        ],
        bullets: [
          '**`pass@k`（k 次独立运行至少成功 1 次的概率）**：衡量模型在允许重试或人工挑选候选结果时的能力上限（如辅助编码生成补丁、启发式方案探索）。',
          '**`pass^k`（k 次独立运行全部成功的概率）**：衡量生产环境的稳定一致性。若单次任务通过率为 `p`，独立运行 k 次全部成功的概率按 `p^k` 指数衰减（例如单次成功率 75%，连续 3 次全过的概率仅约 42%；即便单次达 90%，连续 5 次无差错也仅约 59%），面向终端客户直出的客服或交易 Agent 必须重点盯紧 `pass^k`。',
        ],
      },
      {
        heading: '2. 评结果（Outcome）而非锁死路径（Transcript）',
        body: [
          '原文将单次测试运行拆解为执行过程记录（Transcript / Trajectory）与沙箱最终环境状态（Outcome）。常见误区是在评分器里硬编码“必须依次调用工具 A → B → C”，这会把模型找到的合法替代解法误判为失败，导致评测脆弱易碎。',
          '稳健的做法是以检查最终环境状态为主（例如核对数据库中是否真正写入了符合要求的预订记录、补丁合入后测试套件是否全绿），仅在合规审计或工具成本约束确有要求时才对调用步数与禁止动作附加断言。',
        ],
      },
      {
        heading: '3. 排查两类高频失真：0% pass@100 与单边触发偏差',
        body: [
          '原文总结了团队在维护评测集时最常遇到的两类失真信号及应对办法：',
        ],
        bullets: [
          '**`0% pass@100` 往往意味着题目坏了**：如果前沿模型尝试 100 次仍无一次通过，通常是因为题面漏写了隐含约定（如测试脚本写死了输出文件路径，题干却未告知模型）或沙箱环境/评分器存在 Bug。原文建议为每道题配套一份可跑通的**参考解（Reference Solution）**以自证评分器有效，并坚持人工抽读原始 Transcript。',
          '**单边评测导致过度触发或漏触发（One-sided Evals）**：原文以 Claude.ai 联网搜索评测为例，若只测“需要联网查实时天气时是否触发搜索”，优化结果往往是模型对任何常识问题都盲目搜网页。必须同时构建正样本（该搜必搜）与负样本（如参数知识可直接回答的问题不该乱搜），双向平衡漏报与误报。',
        ],
      },
    ],
    engineeringChecklist: [
      '先整理 20–50 条真实线上或测试失败样本建立首版评测集，并为每道题编写参考解验证评分脚本可正常跑通。',
      '评分器优先断言沙箱最终状态（数据库记录、文件产物、测试通过情况），不无故写死中间工具调用顺序。',
      '涉及工具路由、检索触发或安全拦截的评测集，必须成对配置正样本（应触发）与负样本（不应触发）。',
      '按业务容错度选用指标：有人机协同兜底看 `pass@k`，全自动无人值守链路将 `pass^k` 纳入发布门禁，并对 `0%` 通过率题目强制人工复盘原始轨迹。',
    ],
    relatedLessonIds: ['evals-and-verification'],
  },
  {
    id: 'anthropic-harness-long-running-apps',
    vendor: 'anthropic',
    date: '2026.03',
    sortOrder: 202603,
    titleEn: 'Harness design for long-running application development',
    titleZh: '长程应用开发的 Harness 演进：三角色对抗分离与脚手架消融',
    url: 'https://www.anthropic.com/research/harness-design-long-running-apps',
    difficulty: '专家',
    readMinutes: 11,
    tags: ['long-running', 'evals-observability', 'multi-agent'],
    oneLiner: '借鉴 GAN 对抗思想拆分 Planner、Generator 与独立 Evaluator，用 Playwright 实机操作突破模型自测放水瓶颈，并展示模型升级后如何做 Harness 减法。',
    keyTakeaways: [
      '原文揭示长程全栈开发的两大障碍：**Context Anxiety（上下文焦虑，窗口渐满时模型急于草率收尾）** 与 **自评宽松偏差（Self-evaluation Bias，模型对自己刚生成的代码和粗糙设计过度宽容）**。',
      '引入类 GAN 的三角色分离架构：**Planner** 将简短提示词扩写为完整产品规格，**Generator** 负责编码实现，独立的 **Evaluator** 挂载 Playwright MCP 像真实用户一样点击验证并打回返工。',
      '每一层 Harness 组件都隐含着对当前模型能力短板的假设：原文以升级至 **Claude Opus 4.6** 为例，展示了如何通过消融实验拆掉不再必要的 Sprint 拆分脚手架。',
    ],
    diagramId: 'anthropic-planner-gen-eval',
    diagramCaption: '图：Planner → Generator → Independent Evaluator（Playwright MCP）三角色分离与缺陷打回闭环',
    sections: [
      {
        heading: '1. 为什么要把生成者与评估者拆进独立上下文？',
        body: [
          '在连续数小时从零构建全栈 Web 应用的实验中，原文观察到两类单代理难以自愈的现象：一是部分模型在上下文逐渐填满时会出现 **上下文焦虑（Context Anxiety）**，表现为未做完就提前打包收工（此时需要硬性上下文重置而不仅是摘要压缩）；二是严重的**自评放水**——即便提示词要求严格测试，生成代码的同一模型仍倾向于合理化自己的界面瑕疵或漏测坏路径。',
          '为此，原文借鉴生成对抗网络（GAN）的思路，将规划、实现与挑刺彻底隔离：**Planner** 把用户 1–4 句话的高层想法扩展成包含十余项特性的产品设计规格（刻意留白底层技术细节以防早期锁死错误实现）；**Generator** 与 **Evaluator** 在每轮开发前先协商一份明确的 **Sprint Contract（迭代验收契约）**，编码完成后再由无历史包袱的独立 Evaluator 逐项核验。',
        ],
      },
      {
        heading: '2. 四维评分细则与 Playwright 真实交互验收',
        body: [
          '为了让主观审美与客观可用性都可度量，原文为前端与全栈评测设定了四个明确维度：**Design quality（设计质量）**、**Originality（原创性）**、**Craft（工艺完成度）** 与 **Functionality（功能正确性）**。由于模型天生更擅长技术工艺与基础功能，却极易生成千篇一律的模板化界面（AI Slop），评分权重特意倾斜向设计质量与原创性，并配合 Few-shot 样本校准打分尺度。',
          '在验证手段上，Evaluator 不依赖静态读源码，而是通过 **Playwright MCP** 直接拉起真实浏览器点击按钮、填写表单、切换视口尺寸、检查接口与数据库状态并审阅页面截图，输出结构化缺陷列表驱动 Generator 定向修复。',
        ],
      },
      {
        heading: '3. 随底层模型演进主动给 Harness“做减法”',
        body: [
          '原文提出了一条关键架构判断：**Harness 中的每个组件，本质上都编码了一条“模型自己还做不到某件事”的假设**，而这些假设会随模型迭代迅速过时。',
          '具体而言，在早期模型（如 Sonnet 4.5 / Opus 4.5）上必需的细粒度 Sprint 拆解与频繁状态交接，到了长程规划与自调试能力显著增强的 **Claude Opus 4.6** 上反而成了多余开销。团队通过消融实验直接移除了 Sprint 分段结构，改为单次连续实现加末尾独立 Evaluator 验收，在简化架构的同时保持了高质量产出。',
        ],
        callout: {
          type: 'warning',
          title: '本站工程建议：每次主模型大版本升级后重跑脚手架消融',
          content:
            '保留一套端到端基准任务，在新一代模型上线时逐一关闭旧版强制拆步、冗余中间总结或过渡性提示词补丁。只保留经实测仍能带来净质量增益的护栏（如独立端到端验收与确定性安全权限边界）。',
        },
      },
    ],
    engineeringChecklist: [
      '在复杂前端或全栈生成流水线中，将 Generator 与 Evaluator 拆分为独立会话角色，消除自写自评偏差。',
      '为 Evaluator 挂载 Playwright MCP 等真实运行态工具，同步校验页面交互、控制台异常、接口返回与视觉截图。',
      '针对 UI 生成场景建立多维评分细则（功能、工艺、设计质量、反模板化原创性），设定明确打回重修阈值。',
      '记录当前 Harness 各组件所补偿的模型短板，每次切换新一代基座模型时执行一次简化消融评估。',
    ],
    relatedLessonIds: ['evals-and-verification', 'memory-and-long-running'],
  },
  {
    id: 'anthropic-agent-memory',
    vendor: 'anthropic',
    date: '2026.11',
    sortOrder: 202611,
    titleEn: 'The components of agent memory',
    titleZh: 'Agent 记忆架构的核心组件：面向未来的预测与“做梦”整理机制',
    url: 'https://www.anthropic.com/research/components-of-agent-memory',
    mustRead: true,
    difficulty: '专家',
    readMinutes: 12,
    tags: ['memory', 'context-engineering', 'auto-evolution'],
    oneLiner: 'Anthropic 研究团队系统拆解 Agent 记忆架构：将记忆界定为“对未来任务所需信息的预测”，并通过结构化持久目录与异步后台“做梦（Dreaming）”整理实现可审计的跨会话巩固。',
    keyTakeaways: [
      '重新界定记忆目标：记忆不是把过去所有对话全量塞进向量库，而是围绕“未来任务真正需要什么信息”构建可预测、可维护的索引。',
      '三部分协同结构：人类可读的结构化持久记忆目录、按需检索与注入机制，以及与在线执行解耦的异步后台整合流程。',
      '引入后台“做梦（Dreaming）”整理机制：在离线空闲时段回放近期轨迹，执行去重合并、淘汰过时假设，并在受控验证后沉淀可复用规则。',
    ],
    diagramId: 'anthropic-memory-dreaming',
    diagramCaption: '图：Anthropic 记忆与“做梦（Dreaming）”巩固闭环——从历史执行轨迹中提炼、验证并沉淀可复用规则',
    sections: [
      {
        heading: '1. 面向未来的预测，而非面向过去的无序归档',
        body: [
          '工程团队落地 Agent Memory 时最常见的问题，是把所有历史对话切片直接灌入向量数据库。运行数周后，记忆库往往堆积大量过期的报错、被推翻的方案与彼此矛盾的偏好，导致检索召回噪声反过来拖累当前推理。',
          '原文强调，评判记忆系统的核心标准不是存了多少历史，而是“在下一次相似任务到来时，能否以高信噪比预测并提前提供真正有用的上下文”。',
        ],
      },
      {
        heading: '2. 为什么需要离线“做梦（Dreaming）”整理机制？',
        body: [
          '在实时响应用户的在线会话里，Agent 既受限于延迟预算，也缺乏跨多条会话的全局视角。借鉴生物大脑的睡眠巩固过程，Harness 在后台异步运行整理循环：',
        ],
        bullets: [
          '**跨轨迹模式提炼：** 回放近期多条会话日志，识别反复出现的工程痛点、环境约束与隐性业务规则。',
          '**冲突消解与过时淘汰：** 合并重复条目，清理已经随代码重构或需求变更而失效的陈旧假设。',
          '**带门禁的规则晋升：** 对提炼出的候选规则做回归验证（例如对照历史失败样例核查是否有效且无副作用），通过后再写入持久记忆目录。',
        ],
        callout: {
          type: 'insight',
          title: '本站解读：可审计的文本目录优于不透明向量黑盒',
          content:
            '将长期记忆以人类可读的结构化文件（如 Markdown）保存在受版本控制的目录中，工程师可以像 Code Review 一样审阅、修改与回滚 Agent 沉淀下来的规则，显著降低错误记忆长期污染系统的风险。',
        },
      },
    ],
    engineeringChecklist: [
      '用结构化、可版本控制的文件记忆目录替代无过滤的全量对话向量归档。',
      '将在线任务执行（轻量记录观测草稿）与离线后台巩固（去重、消歧、淘汰过期条目）解耦。',
      '为自动提炼的新规则配置回归验证门禁，防止偶发巧合或错误归因被固化为长期规则。',
    ],
    relatedLessonIds: ['memory-and-long-running', 'evals-and-verification'],
  },
  {
    id: 'anthropic-claude-code-best-practices',
    vendor: 'anthropic',
    date: '2026.11 修订',
    sortOrder: 202611,
    titleEn: 'Best practices for Claude Code',
    titleZh: 'Claude Code 最佳实践：软性引导与确定性控制的职责分工',
    url: 'https://www.anthropic.com/engineering/claude-code-best-practices',
    officialZhUrl: 'https://code.claude.com/docs/zh-CN/best-practices',
    difficulty: '入门',
    readMinutes: 9,
    tags: ['agent-loop', 'context-engineering', 'evals-observability'],
    oneLiner: 'Claude Code 官方实践指南：划清软性指令（CLAUDE.md）与 Harness 确定性控制面（Hooks、Deny Rules、Managed Settings）的边界，并给出日常上下文卫生习惯。',
    keyTakeaways: [
      '分层分工：软性引导（Prompt / `CLAUDE.md`）适合传达代码风格、目录约定与领域偏好；凡属必须执行的检查或安全约束，应下沉至确定性控制层。',
      '三类确定性机制：`Hooks`（在工具调用前后或结束前强制执行校验脚本）、`Deny Rules`（显式拦截高危命令与敏感路径）与 `Managed Settings`（组织级托管策略）。',
      '日常上下文卫生：切换独立任务时及时用 `/clear` 重置窗口；复杂改动先探索再拟计划；将大范围检索委派给独立子代理，避免污染主对话。',
    ],
    diagramId: 'anthropic-deterministic-hooks',
    diagramCaption: '图：软性引导（CLAUDE.md）与 Harness 确定性控制面（Hooks / Deny Rules / Managed Settings）的分工',
    sections: [
      {
        heading: '1. 软性引导 vs 确定性控制：生产落地的分水岭',
        body: [
          '工程实践中常遇到这样的问题：明明在 `CLAUDE.md` 里醒目标注了“不要动 `.env`、每次改完代码必须跑 lint”，在长会话下模型依然偶尔会遗漏。',
          '原文指出，提示词本质上是概率性引导，无法提供强制执行保证；需要稳定执行的动作应配置在 Harness 的确定性控制层中（安全底线仍需配合底层 OS / 容器权限隔离）：',
        ],
        bullets: [
          '**Hooks（生命周期钩子）：** 在 `PreToolUse`、`PostToolUse` 或 `Stop` 节点挂载本地确定性脚本，例如改文件后自动格式化、结束前强制运行单测。',
          '**Deny Rules（显式拒绝规则）：** 在工具权限层前置拒绝访问敏感目录或执行高危命令，把高频误操作挡在执行前。',
          '**Managed Settings（组织托管配置）：** 由平台或安全团队统一锁定允许接入的 MCP 服务、模型路由与合规策略。',
        ],
      },
      {
        heading: '2. 上下文卫生习惯（Context Hygiene）',
        body: [
          '除了运行时机制，人机协作习惯同样直接影响输出质量：每切换一个不相关任务就用 `/clear` 清空无关历史；发现方向跑偏时，与其在已被噪声污染的长对话里反复拉扯，不如及时回退或开新会话重新给出清晰约束；将高频多步操作沉淀为可复用的 Slash Command 或 Skill。',
        ],
      },
    ],
    engineeringChecklist: [
      '定期裁剪 `CLAUDE.md` / `AGENTS.md`，只保留高信噪比的仓库约定与常用命令，移除冗长套话。',
      '将代码格式化、静态检查与必跑测试从提示词迁入确定性 `Hooks`。',
      '为敏感路径与破坏性命令配置显式 `Deny Rules`、容器/沙箱隔离及组织级 `Managed Settings`。',
    ],
    relatedLessonIds: ['project-context-skills', 'agent-loop-protocol', 'evals-and-verification'],
  },
  {
    id: 'anthropic-multi-agent-research',
    vendor: 'anthropic',
    date: '2025.06',
    sortOrder: 202506,
    titleEn: 'How we built our multi-agent research system',
    titleZh: 'Anthropic Research：什么时候值得拆成多个研究 Agent',
    url: 'https://www.anthropic.com/research/multi-agent-research-system',
    difficulty: '进阶',
    readMinutes: 7,
    tags: ['multi-agent', 'tools-mcp', 'long-running', 'evals-observability'],
    oneLiner: 'Anthropic 复盘多代理研究系统（Orchestrator-Worker）的工程实践：多 Agent 的核心收益在于并行探索彼此独立的子问题，而真正的工程复杂度集中在任务分工、证据溯源与部分失败恢复。',
    keyTakeaways: [
      '以任务可并行性决定是否拆分：多 Agent 适合按来源或子主题独立并行查证的广度探索任务，而非强串行依赖步骤。',
      '谨慎看待内部评测增幅：文中报告的领先幅度绑定特定模型组合与研究任务分布，并行分支通常会同步放大 Token 消耗，不能直接外推为通用提效。',
      '保留原始证据链：汇总层必须支持将最终结论追溯回一手来源，而非只依赖主 Agent 对子 Agent 摘要的二次转述。',
    ],
    sections: [
      {
        heading: '1. 由任务结构决定“拆不拆”',
        body: [
          '文章介绍了由主控 Agent 规划拆解、多个子 Agent 并行检索查证、最后由主控与引用模块汇总的多代理架构。这类结构最适合能够按维度或数据源切分、各分支可并行推进的广度研究；如果后一步强依赖前一步的推理结论，强行拆成多 Agent 只会把收益耗在通信同步与返工上。',
          '本站示例：横向对比三个开源框架时，可按项目拆出三个并行子任务，并统一约定每路交付版本、原文依据与未核实项；但如果只是排查单个 API 参数行为，先用单 Agent 往往更快更省。',
        ],
      },
      {
        heading: '2. 成本账与评测口径：避免拿内部跑分做通用承诺',
        body: [
          '多 Agent 并行往往伴随显著增长的 Token 与工具调用次数。落地选型时，应在自家真实任务集上同口径对比单 Agent 与多 Agent 的信息完整度、引用准确率、总成本与端到端耗时，而不是仅凭单篇案例的理想结果拍板。',
        ],
      },
      {
        heading: '3. 本站建议：用两类部分失败用例检验汇总与恢复层',
        body: [
          '原文将长程可靠性与故障恢复视为多 Agent 上线的关键难点。本站建议上线前至少构造两种可复现的故障演练：一是某个子任务超时失败，二是另一个子任务只交回了部分支撑结论的引文。合格的汇总层应显式标出缺失项、保留已成功分支的产出，并支持按子任务 ID 局部重试，而不必整批重跑。',
        ],
      },
    ],
    engineeringChecklist: [
      '为每个子 Agent 明确定义调研边界、返回结构、停止条件与 Token / 轮次预算上限。',
      '抽检最终报告中的关键论断，确认能够回溯到一手原文链接或片段，而非仅引用子代理的二次概括。',
      '在相同基准题集上先与单 Agent 对比成本收益，并补充子任务超时、来源重复与部分失败三类回归测试。',
    ],
    relatedLessonIds: ['multi-agent-and-harness2', 'background-tasks', 'evals-and-verification'],
  },
  {
    id: 'anthropic-managed-workflow-runs',
    vendor: 'anthropic',
    date: '官方文档 · 2026.12 核对',
    sortOrder: 202612,
    titleEn: 'Workflow runs',
    titleZh: 'Claude Managed Agents：工作流运行结束，不等于业务验收通过',
    url: 'https://platform.claude.com/docs/en/managed-agents/workflow-runs',
    officialZhUrl: 'https://platform.claude.com/docs/zh-CN/managed-agents/workflow-runs',
    difficulty: '进阶',
    readMinutes: 6,
    tags: ['multi-agent', 'long-running', 'evals-observability', 'protocol-runtime'],
    oneLiner: '对照 Claude Managed Agents 官方 Beta 文档，理清托管工作流的执行状态事件、阶段进度推导与应用层独立业务验收之间的边界。',
    keyTakeaways: [
      '动态工作流没有默认前置审批：由 Agent 动态编排启动的工作流在开跑前不自带人工审批门禁，强合规场景需在产品层自行把关。',
      '“执行器完成”不等价于“业务验收通过”：工作流可能在内部吞掉或绕过某个子代理失败后仍返回 `completed`，必须由应用层核对必交产物。',
      '以会话事件流为恢复依据：工作流进度事件可从会话历史中读取（不单独触发 webhook），应用层应妥善处理断线续读与重复事件幂等。',
    ],
    sections: [
      {
        heading: '1. 产品界面与状态机应拆成“执行态”与“验收态”',
        body: [
          '设计长程托管工作流时，建议明确区分两类状态：一类是执行器状态（运行中、暂停、已结束），另一类是应用层业务验收状态（必须产出的工件有哪些、哪些已核验通过、哪些仍缺失）。正如官方文档所提示的，工作流可能自行捕获某个子 Agent 的异常并继续收尾，最终整体仍上报 `completed`——如果产品仅凭执行器状态亮绿灯，就会把缺失产物的半成品放行给用户。',
        ],
      },
      {
        heading: '2. 进度是事件流投影，不要拿阶段名当业务主键',
        body: [
          '阶段开始、阶段结束与运行终止是彼此独立的事件信号。发生网络断开或进程重启时，应通过读取会话事件流重建进度，而不是假设实时推送百分百不丢不重；同时避免把可变阶段名称当作数据库主键——凡涉及人工审批过的工作流版本，应用层应维护独立的版本 ID、节点标识与验收记录。',
        ],
      },
      {
        heading: '3. 本站建议：用一条故障恢复用例验证幂等与产物门禁',
        body: [
          '可以设计一个最小集成测试：约定两个子任务各需产出 1 份文件，人为让第二个子任务重试后仍失败，但允许整体运行返回完成态；同时模拟客户端断线重连并重放重复事件。预期结果应满足三点：文件一完整保留、文件二明确标记缺失且整体验收不通过、任何下游通知或副作用在事件重放时最多触发一次。',
        ],
      },
    ],
    engineeringChecklist: [
      '需要“先审批后执行”的业务流程，在应用层维护独立审批状态与版本锁定，不把提示词当作权限控制。',
      '针对托管工作流至少覆盖三条异常测试：断线续读、重复事件幂等，以及“运行态 `completed` 但缺失关键产物”。',
      'Beta 接口行为以最新官方文档与目标环境实测为准，接入初期先用非敏感合成任务验证。',
    ],
    relatedLessonIds: [
      'agent-loop-protocol',
      'background-tasks',
      'multi-agent-and-harness2',
      'evals-and-verification',
    ],
  },
];
