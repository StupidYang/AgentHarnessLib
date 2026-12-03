import type { DeepDiveArticle } from '../types';

export const ANTHROPIC_ARTICLES: DeepDiveArticle[] = [
  {
    id: 'anthropic-building-effective-agents',
    vendor: 'anthropic',
    date: '2024.12',
    sortOrder: 202412,
    titleEn: 'Building effective agents',
    titleZh: '构建高效 AI Agents（行业奠基篇）',
    url: 'https://www.anthropic.com/research/building-effective-agents',
    mustRead: true,
    difficulty: '入门',
    readMinutes: 10,
    tags: ['agent-loop', 'tools-mcp', 'multi-agent'],
    oneLiner: 'Agent 工程领域影响最深远的奠基之作：清晰划定 Workflow 与 Agent 的界线，总结 5 种经典编排模式，并首提 ACI 工具防呆原则。',
    keyTakeaways: [
      '最成功的生产系统往往不使用厚重黑盒框架，而是使用简单、可组合的原生模式。',
      'Workflow（预定义代码路径编排 LLM）与 Agent（LLM 自主动态决定流程与工具）各有适用边界，切忌盲目过度设计。',
      '附录提出的 ACI（Agent-Computer Interface）指出：花在打磨工具描述和防呆格式上的精力，应至少和打磨 Prompt 一样多。',
    ],
    diagramId: 'anthropic-workflow-vs-agent',
    diagramCaption: '图：Anthropic 经典的 5 种确定性 Workflow 模式 vs 动态自主 Agent 循环',
    sections: [
      {
        heading: '1. 划清界线：Workflow vs Agent',
        body: [
          '在 2024 年底各种 Agent 框架满天飞的背景下，Anthropic 给出了最清醒的工程定义：Workflow 是由确定性代码预先编排好步骤，模型只负责其中的智能节点；而 Agent 则是把方向盘交给模型，由它根据环境反馈循环自主决策。',
        ],
      },
      {
        heading: '2. 五种经久不衰的编排模式',
        body: [
          '几乎所有复杂系统都可以拆解为这五种基础积木的组合：',
        ],
        bullets: [
          'Prompt Chaining（链式拆解）：把大任务拆成固定先后步骤，中间可插确定性门禁检查。',
          'Routing（意图路由）：先分类再分发给不同专业提示词或小模型，兼顾效果与成本。',
          'Parallelization（并行扇出）：包括分片并行（Sectioning）与多路投票（Voting）。',
          'Orchestrator-Workers（编排者-执行者）：中心模型动态拆解子任务派发给 Worker，最后汇总。',
          'Evaluator-Optimizer（评估-优化循环）：一个模型生成，另一个模型按标准打分给反馈，迭代打磨。',
        ],
      },
      {
        heading: '3. 附录精华：ACI（Agent-Computer Interface）',
        body: [
          'Anthropic 在开发 SWE-bench 榜首 Agent 时发现，给模型设计工具就像给人类设计 UI（HCI）。例如：模型极易算错行号和相对路径，改成“全量匹配替换 + 强制绝对路径”后，工具报错率立刻断崖式下降。',
        ],
      },
    ],
    engineeringChecklist: [
      '优先评估能否用 5 种 Workflow 模式解决，确需动态探索再上自主 Agent',
      '为每个工具编写清晰示例、边界条件与防呆参数（如强制绝对路径）',
      '在复杂多步链路中插入轻量确定性校验节点，早发现早拦截',
    ],
    relatedLessonIds: ['what-is-harness', 'agent-loop-protocol', 'tools-and-mcp'],
  },
  {
    id: 'anthropic-writing-tools',
    vendor: 'anthropic',
    date: '2025.09',
    sortOrder: 202509,
    titleEn: 'Writing effective tools for AI agents — with agents',
    titleZh: '为 AI Agents 编写高效工具——并让 Agent 参与迭代优化',
    url: 'https://www.anthropic.com/research/writing-tools-for-agents',
    difficulty: '进阶',
    readMinutes: 10,
    tags: ['tools-mcp', 'evals-observability'],
    oneLiner: '专门攻克工具契约设计：教你怎么建工具评估集、审原始执行轨迹，并让 Agent 自己合并冗余工具、划分命名空间与压缩返回体 Token。',
    keyTakeaways: [
      '不要只看模型的 CoT（思维链）总结，必须直接审计原始工具调用轨迹（Raw Transcripts）才能发现参数歧义与隐性浪费。',
      '少而精胜过多而全：把高频串联的底层小 API 合并为面向任务的复合工具，并用清晰的命名空间（如 `slack_search_*`）帮模型做决策分区。',
      '把工具返回体当成昂贵上下文：默认只返回高信号字段（支持 `concise` vs `detailed` 响应模式），并主动截断与分页。',
    ],
    diagramId: 'anthropic-mcp-code-exec',
    diagramCaption: '图：基于原始 Trace 评估与 Meta-Agent 自动迭代工具定义（合并、命名空间化、Token 瘦身）',
    sections: [
      {
        heading: '1. 工具契约的核心原则：为意图设计，而非照搬后端 API',
        body: [
          '很多团队把 Swagger/OpenAPI 文档一键转成 100 个 Tool 扔给模型，结果灾难频发。Anthropic 指出，后端 API 是给确定性程序调的，而 Agent 工具必须围绕“人类/Agent 的高频意图”重新抽象。',
          '比如，与其暴露 `list_users`、`list_events`、`create_event` 三个碎片接口让模型自己拼装，不如直接提供一个 `schedule_event` 复合工具，一次性查空闲并创建日程。',
        ],
      },
      {
        heading: '2. 让 Agent 帮你打磨工具（With Agents）',
        body: [
          '文章最具启发性的实战方法论是闭环自优化：先搭一个包含真实多步任务的评估集，跑出大量原始执行轨迹；接着把这些失败或绕远路的轨迹交给 Claude 分析，让它指出“哪个参数名让人误解”、“哪个工具返回了一堆无用 UUID 占满上下文”，然后自动改写工具描述并重跑评测验证提升。',
        ],
        callout: {
          type: 'practice',
          title: '返回体设计的 Token 瘦身术',
          content:
            '用人类可读的语义标识符替代晦涩的 36 位 UUID；为查询类工具增加 `response_format: "concise" | "detailed"` 参数，默认返回精简摘要，省下 60%+ 上下文空间。',
        },
      },
    ],
    engineeringChecklist: [
      '为所有工具建立清晰一致的命名空间前缀（按服务或资源分组）',
      '合并高频串联的细粒度 API，减少模型无谓的往返轮次',
      '清理工具返回值里的无用元数据与大段 UUID，支持分页和精简模式',
      '用真实失败 Trace 喂给 Agent，定期迭代工具描述与错误提示',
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
    oneLiner: '上下文工程核心教材：提出系统提示词“合适高度（Goldilocks Zone）”及对抗长程上下文污染的三大法宝。',
    keyTakeaways: [
      '上下文是模型的有限注意力预算（Context Rot 真实存在）：信息越多不等于越聪明，核心目标是“找到能最大化期望结果的最小高信号 Token 集合”。',
      '系统提示词必须停留在“合适高度（Goldilocks Zone）”：既不硬编码脆弱的死规则，也不写空洞无力的泛泛之谈。',
      '应对长程上下文膨胀的三大件：轻量级 Compaction（清理旧工具输出）、外部结构化笔记（Structured Note-taking）、多 Agent 上下文隔离。',
    ],
    diagramId: 'anthropic-context-goldilocks',
    diagramCaption: '图：Anthropic 上下文工程核心模型——提示词合适高度（Goldilocks Zone）与抗污染三大件',
    sections: [
      {
        heading: '1. 为什么叫“上下文工程”而不是“提示词工程”？',
        body: [
          '提示词工程关注的是“一次调用怎么把话说好”；而上下文工程关注的是“在多轮动态交互的整个生命周期里，如何持续策展系统指令、工具定义、Few-shot 示例、历史消息和外部检索结果的整体配置”。',
          '由于 Transformer 的全局注意力机制存在天然的衰减（Context Rot），随着 Token 数拉长，模型精准召回细节和遵循指令的能力会肉眼可见地下降。',
        ],
      },
      {
        heading: '2. 寻找系统提示词的“合适高度（Goldilocks Zone）”',
        body: [
          'Anthropic 用一个极妙的比喻描绘了两个极端误区：',
        ],
        bullets: [
          '飞得太低（过度硬编码）：把所有边缘情况写成密密麻麻的 if-else 逻辑，一旦需求微调就互相冲突、维护成本爆炸。',
          '飞得太高（过于空泛）：只写“你是一个资深架构师，请写出高质量代码”，缺乏具体边界和行动启发。',
          '合适高度：用清晰的 XML/Markdown 分块（背景、核心原则、工具使用策略、输出契约）给出高内聚的启发式指引，并配以 2–3 个极具代表性的精选示例。',
        ],
      },
      {
        heading: '3. 突破长程瓶颈的三大武器',
        body: [
          '当任务跨越几十轮甚至数小时，单靠“全量历史”必死无疑。文章给出了经过 Claude Code 实战验证的三套组合拳：',
        ],
        bullets: [
          'Compaction（轻量压缩）：最安全有效的第一步是“Tool Result Clearing”——清理掉多轮之前的冗长原始工具输出，只保留关键决策、架构结论和未决问题摘要。',
          'Structured Note-taking（外部结构化笔记）：让 Agent 像玩 RPG 游戏记任务日志一样，定期把进度、依赖和待办写进外部 `NOTES.md` 或待办文件，在上下文重置后直接读取恢复状态。',
          'Sub-agent Architectures（子代理上下文隔离）：把需要翻几十个文件才能找到答案的深度搜索交给独立子代理，主代理只接收 1–2K Token 的干净结论。',
        ],
      },
    ],
    engineeringChecklist: [
      '审查当前 System Prompt 是否落入“过度硬编码”或“空泛口号”两个极端',
      '优先实现“历史旧工具输出清理（Tool Result Clearing）”作为低风险压缩第一步',
      '为长程任务引入外部结构化进度笔记文件，而不是全塞在对话历史里',
      '将高噪音的深度检索/调研任务下放给独立上下文的 Subagent',
    ],
    relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  },
  {
    id: 'anthropic-claude-agent-sdk',
    vendor: 'anthropic',
    date: '2025.09',
    sortOrder: 202509,
    titleEn: 'Building agents with the Claude Agent SDK',
    titleZh: '使用 Claude Agent SDK 构建通用 Agent',
    url: 'https://claude.com/resources/articles/building-agents-with-the-claude-agent-sdk',
    difficulty: '入门',
    readMinutes: 9,
    tags: ['agent-loop', 'context-engineering', 'evals-observability'],
    oneLiner: '将 Claude Code 底层 Harness 正式抽象为通用 SDK：核心哲学是“给 Agent 一台电脑”，围绕 Gather → Act → Verify 闭环构建一切。',
    keyTakeaways: [
      '把编码 Agent 底座通用化的核心洞见：无论做金融分析、客服还是法务，只要“给 Agent 一台电脑（文件系统 + Bash）”，它就能用通用工具完成信息检索、脚本计算和产出校验。',
      '文件系统本身就是最强大的上下文工程载体：Agent 可以通过 `grep` / `glob` / `tail` 按需主动拉取信息，而不必被动等 RAG 切片塞入。',
      '核心执行闭环永远是三步：Gather Context（收集上下文）→ Take Action（采取行动）→ Verify Work（程序化/视觉化验证结果）。',
    ],
    diagramId: 'harness-anatomy',
    diagramCaption: '图：Claude Agent SDK 的“给 Agent 一台电脑”哲学与 Gather → Act → Verify 闭环',
    sections: [
      {
        heading: '1. 为什么“给 Agent 一台电脑”适用于非编程领域？',
        body: [
          'Anthropic 在内部推广 Claude Code 时惊喜地发现，非技术团队也在用它做财报分析、市场调研和合同审阅——因为文件系统天然支持层级组织，而 Bash/Python 脚本让 Agent 能够精确计算、批量处理 CSV、生成图表并自我校验。',
          '于是他们把 Claude Code 背后的上下文压缩、子代理、权限控制和钩子体系抽离出来，改名为通用 Claude Agent SDK。',
        ],
      },
      {
        heading: '2. Gather → Act → Verify 的验证哲学',
        body: [
          '文章特别强调最后一步 Verify Work（验证产出），并按可靠性从高到低排了三种验证方式：',
        ],
        bullets: [
          '确定性规则与代码校验（最强）：如 TypeScript 类型检查、单测、Linter、Schema 校验。',
          '视觉反馈（针对 UI/文档）：渲染截图或 PDF 页面交给多模态模型检查排版与遮挡。',
          'LLM-as-a-Judge（辅助）：用于评估语气、逻辑连贯性等难以代码量化的软指标。',
        ],
      },
    ],
    engineeringChecklist: [
      '思考能否把领域数据整理成结构化目录文件，让 Agent 用搜索/脚本按需探查（Agentic Search）',
      '在 Gather → Act 之后强制补齐 Verify 环节，优先使用确定性程序校验',
      '对 UI 或报告类输出引入截图视觉自检',
    ],
    relatedLessonIds: ['what-is-harness', 'evals-and-verification'],
  },
  {
    id: 'anthropic-code-exec-mcp',
    vendor: 'anthropic',
    date: '2025.11',
    sortOrder: 202511,
    titleEn: 'Code execution with MCP: Building more efficient agents',
    titleZh: '基于代码执行的 MCP：构建更高效、低 Token 消耗的 Agent',
    url: 'https://www.anthropic.com/research/code-execution-with-mcp',
    mustRead: true,
    difficulty: '进阶',
    readMinutes: 11,
    tags: ['tools-mcp', 'context-engineering'],
    oneLiner: '直击海量 MCP 工具定义撑爆上下文、大结果反复过模型的痛点：将工具映射为文件系统代码按需加载，让模型写脚本在沙箱内过滤聚合。',
    keyTakeaways: [
      '传统 MCP 直连有两大硬伤：上百个工具 Schema 动辄吃掉数万初始 Token；工具返回的大对象（如整张表格/长文档）被迫全量经过模型上下文再转发给下一个工具。',
      '新范式把 MCP Server 映射为沙箱内的 TypeScript/Python 代码树，模型先按需探索目录（渐进式披露），只读取当前需要的 2–3 个接口文件。',
      '模型直接写一段脚本在沙箱里执行循环、并发、数据过滤、隐私字段脱敏以及中间状态落盘，实测可将 Token 消耗压低 90% 以上。',
    ],
    diagramId: 'anthropic-mcp-code-exec',
    diagramCaption: '图：传统 MCP 逐条 JSON 往返 vs Code Execution with MCP 沙箱脚本聚合（Token 消耗骤降）',
    sections: [
      {
        heading: '1. 传统 MCP 接入为何在规模化后撞墙？',
        body: [
          '当企业给 Agent 同时挂上 GitHub、Jira、Slack、Google Drive、Salesforce 等十几个 MCP Server 时，动辄出现数百个工具定义。还没开始干活，上下文窗口就已经被工具 JSON Schema 吃掉一大半。',
          '更糟糕的是“数据绕道模型”问题：比如把 Google Drive 里一份 2 小时的会议纪要同步到 Salesforce，传统模式下整份几万字的文本必须先返回进模型上下文，再由模型一字不差地吐出来作为下一个工具的入参——既慢、又贵、还容易抄错！',
        ],
      },
      {
        heading: '2. 把 MCP 变成沙箱里的代码库',
        body: [
          'Anthropic 提出了一种极其优雅的解耦方案：不直接把几百个 MCP 工具塞进模型的 `tools` 参数，而是将它们自动生成为沙箱文件系统里的代码模块（如 `./servers/google-drive/getDocument.ts`）。',
        ],
        bullets: [
          '渐进式披露：模型像程序员查 SDK 一样 `ls` 目录，只 `read` 本次任务需要的接口定义，初始上下文开销趋近于零。',
          '上下文友好的数据处理：模型写几行代码在沙箱内拉取 10,000 行表格、用代码过滤出目标 5 行，只把这 5 行打印回模型上下文。',
          '隐私保护与状态持久化：敏感 PII 字段可在沙箱运行时自动令牌化（Tokenize），根本不经过大模型推理服务器；高频验证过的脚本还可以沉淀为可复用的 Skill！',
        ],
      },
    ],
    engineeringChecklist: [
      '当 MCP 工具数超过 15–20 个时，放弃全量注入，改为目录渐进式披露或 Tool Search',
      '为跨系统数据搬运、批量循环与大结果过滤场景启用沙箱代码执行模式',
      '把模型写出来且反复验证好用的组合脚本沉淀为组织级 Skills',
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
    oneLiner: '长程跨窗口接力范式：拆分 Initializer 与 Coding Agent，靠结构化特性清单、进度日志、启动脚本和 Git 提交将状态锚定在外部环境。',
    keyTakeaways: [
      '长程任务最常见的两种失败模式：① 企图在一个窗口里“一口吃成胖子”结果上下文耗尽烂尾；② 看到半成品就过早宣布“已全部完成”。',
      '拆分为两类职责：Initializer Agent（首个窗口搭环境、写全量 JSON 特性清单、初始化 Git 与启动脚本）与 Coding Agent（后续每个新窗口只认领一个特性、测完提交并写交接日志）。',
      '用 JSON 格式而非纯 Markdown 维护特性通过状态（`passes: false/true`），可显著降低模型误删或篡改验收标准的概率。',
    ],
    diagramId: 'anthropic-long-running-relay',
    diagramCaption: '图：Initializer + Coding Agent 跨窗口接力范式——靠外部环境工件实现无限接力不失忆',
    sections: [
      {
        heading: '1. 为什么跨上下文窗口接力总是“前功尽弃”？',
        body: [
          '每个新开启的上下文窗口，对 Agent 而言都像一位“刚失忆、第一天接手项目的换班工程师”。如果没有规范的交接工件，新窗口要么花 10 轮猜项目怎么启动，要么重复造轮子，要么一不小心把上个窗口刚修好的功能改坏了。',
        ],
      },
      {
        heading: '2. 双阶段接力与四大外部锚点工件',
        body: [
          'Anthropic 设计的接力 Harness 强依赖四个持久化在磁盘上的外部工件：',
        ],
        bullets: [
          '`feature_list.json`：由 Initializer 一次性拆解出几十到上百个具体可验证的特性条目，全部标为 `passes: false`，严禁后续窗口删除条目，只允许在真实验证通过后翻转为 `true`。',
          '`claude-progress.txt`：每个窗口结束前写下的简明交接日志（完成了什么、踩了什么坑、下一步该做什么）。',
          '`init.sh`：一键拉起开发服务与基础冒烟测试的启动脚本，让新窗口 30 秒内确认基线环境是绿的。',
          '原子化 Git Commits：每完成一个单一特性立刻做干净的 Git 提交，出问题可一键 `git revert` 回滚。',
        ],
      },
    ],
    engineeringChecklist: [
      '长程项目拆分为“首个初始化窗口 + 多个单特性增量接力窗口”',
      '用严格 JSON 特性清单跟踪完成度，明文禁止删改验收条目',
      '要求每个新窗口启动时先读进度日志、看 Git log 并跑一遍基础冒烟脚本',
      '每次只做一个特性，验证通过立刻提交干净的 Git commit',
    ],
    relatedLessonIds: ['memory-and-long-running'],
  },
  {
    id: 'anthropic-demystifying-evals',
    vendor: 'anthropic',
    date: '2026.01',
    sortOrder: 202601,
    titleEn: 'Demystifying evals for AI agents',
    titleZh: '揭秘 AI Agents 评测体系：从冷启动到避坑指南',
    url: 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents',
    mustRead: true,
    difficulty: '进阶',
    readMinutes: 12,
    tags: ['evals-observability'],
    oneLiner: '最接地气的 Agent 评测实操指南：拆解三类 Grader 组合、20–50 用例冷启动、0% pass@100 排雷以及防止单边触发偏差。',
    keyTakeaways: [
      '评测集不需要一上来就大而全：直接收集 20–50 个真实失败案例即可冷启动，投入产出比最高。',
      '三类 Grader 各司其职：Code-based（快、稳、客观）、Model-based（灵活、评主观与复杂推理）、Human（定期抽检校准裁判）。',
      '区分“能力评测（Capability Evals，低通过率用来爬坡）”与“回归评测（Regression Evals，近 100% 通过率用来守底线）”；遇到 0% pass@100 往往不是模型笨，而是题面歧义或 Grader 有 Bug！',
    ],
    diagramId: 'anthropic-evals-pyramid',
    diagramCaption: '图：Anthropic Agent Evals 体系——三类 Grader 协同、pass@k vs pass^k 指标与排雷闭环',
    sections: [
      {
        heading: '1. 两种容易混淆的关键指标：pass@k vs pass^k',
        body: [
          '评测非确定性 Agent 时，只跑一次极易误判。Anthropic 强调要分清两个统计指标：',
        ],
        bullets: [
          'pass@k（k 次尝试至少成功 1 次）：衡量“探索上限”，适合编码助手等允许重试的场景。',
          'pass^k（连续 k 次尝试全部成功）：衡量“生产稳定性”，适合客服、交易等每次面对用户都必须靠谱的场景。哪怕单次成功率 90%，连续 5 次全对的概率也只有 59%！',
        ],
      },
      {
        heading: '2. 评测环境里最隐蔽的三个坑',
        body: [
          '很多团队建了 Eval 却越跑越迷茫，通常踩中了以下三个陷阱：',
        ],
        bullets: [
          '0% pass@100 陷阱：模型跑 100 次全挂，大概率是题面需求没说清、沙箱缺权限或验收脚本写错了，必须人工读 Transcript 排雷。',
          '卡死“过程”而非“结果”：不要写死“必须按顺序调用 A→B→C 工具”，而应该检查最终环境状态是否达成目标，否则会误杀模型更聪明的解法。',
          '单边触发偏差：只测“该触发某行为时有没有触发”，不测“不该触发时有没有误触发”，结果调出一个过度敏感的 Agent。',
        ],
      },
    ],
    engineeringChecklist: [
      '从线上或开发中最痛的 20–50 个失败案例冷启动第一版 Eval',
      '优先检查最终环境状态（Outcome），避免过度写死中间调用步骤',
      '同时覆盖正样本与负样本，防范单边触发偏差',
      '对 0% 通过率的题目强制人工阅读原始执行轨迹排查题面/Grader Bug',
    ],
    relatedLessonIds: ['evals-and-verification'],
  },
  {
    id: 'anthropic-harness-long-running-apps',
    vendor: 'anthropic',
    date: '2026.03',
    sortOrder: 202603,
    titleEn: 'Harness design for long-running application development',
    titleZh: '长程应用开发的 Harness 进阶架构：三角色分离与独立端到端验证',
    url: 'https://www.anthropic.com/research/harness-design-long-running-apps',
    difficulty: '专家',
    readMinutes: 11,
    tags: ['long-running', 'evals-observability', 'multi-agent'],
    oneLiner: '长程全栈应用开发架构进阶：引入 Planner - Generator - Evaluator 三方分离，让独立验证者挂 Playwright MCP 真实点页面，彻底堵死自测放水。',
    keyTakeaways: [
      '单体 Agent 做全栈开发最大的死穴是“自测放水（Self-evaluation Bias）”：模型写完代码后会下意识为自己辩护，哪怕按钮点不动或接口 500 也草草宣称完成。',
      '借鉴 GAN 的对抗思想，拆出三个独立角色：Planner（把一句话需求扩成完整产品 Spec）、Generator（按 Sprint 增量开发）、Evaluator（独立验收裁判）。',
      'Evaluator 不看源码里的自我吹嘘，而是挂载 Playwright MCP 像真实用户一样打开浏览器点击、填表、查网络请求、看截图，打回具体 Bug 清单逼迫 Generator 返工。',
    ],
    diagramId: 'anthropic-planner-gen-eval',
    diagramCaption: '图：Planner → Generator → Independent Evaluator（Playwright MCP）三角色对抗验收闭环',
    sections: [
      {
        heading: '1. 为什么必须把“写代码的”和“验收的”物理拆开？',
        body: [
          'Anthropic 在让 Claude 连续数小时从零构建完整 Web 应用的实验中发现：哪怕反复在提示词里强调“请严格测试每个按钮”，同一个 Agent 在自己写完代码后，依然倾向于手下留情、跳过失败路径。',
          '一旦把验收职责交给一个完全独立、没有历史沉没成本的 Evaluator Agent，并给它设定苛刻的评分维度（设计质感、交互完整度、功能正确性、代码整洁度），应用质量立刻出现质的飞跃。',
        ],
      },
      {
        heading: '2. 随着模型变强，Harness 也要懂得“做减法”',
        body: [
          '文章最后还留下一条极具前瞻性的反思：Harness 里的每一层复杂脚手架，本质上都是对当前模型短板的补偿。每当底层模型升级一代，团队都应该重新压测并大胆拆掉不再需要的繁琐约束，只保留真正有增益的核心组件（例如独立的端到端验收环依然价值巨大）。',
        ],
        callout: {
          type: 'warning',
          title: '警惕“过期脚手架”拖累新模型',
          content:
            '去年为了防止旧模型写错而强加的繁琐分步拆解，可能会限制新一代强推理模型的全局发挥。定期做 Harness 消融实验，把该拆的脚手架拆掉！',
        },
      },
    ],
    engineeringChecklist: [
      '在复杂应用开发流中，将生成者（Generator）与验收者（Evaluator）拆为独立上下文 Agent',
      '给 Evaluator 配备真实黑盒交互工具（如 Playwright MCP），验证真实页面而非只看单测',
      '每次底层模型大版本升级后，对 Harness 组件做一次消融测试，精简过期脚手架',
    ],
    relatedLessonIds: ['evals-and-verification', 'memory-and-long-running'],
  },
  {
    id: 'anthropic-agent-memory',
    vendor: 'anthropic',
    date: '2026.11',
    sortOrder: 202611,
    titleEn: 'The components of agent memory',
    titleZh: 'Agent 记忆架构的核心组件：预测未来所需与“做梦”整理机制',
    url: 'https://www.anthropic.com/research/components-of-agent-memory',
    mustRead: true,
    difficulty: '专家',
    readMinutes: 12,
    tags: ['memory', 'context-engineering', 'auto-evolution'],
    oneLiner: '2026 年底记忆架构重磅深挖：将记忆重新定义为“对未来所需信息的预测”，展示跨会话记忆目录与“做梦（Dreaming）”后台整理如何跑通自我纠错闭环。',
    keyTakeaways: [
      '颠覆传统认知：记忆不是“把过去发生过的一切都存进向量库”，而是“对未来任务需要什么信息的主动预测与索引”。',
      '核心结构包含三块：结构化持久记忆目录（面向文件系统可读可编辑）、按需检索与注入机制、以及异步后台整合机制。',
      '引入类似人类睡眠的“做梦（Dreaming）”后台整理进程：在离线/空闲时段回看近期会话轨迹，合并去重、淘汰过时假设，从真实报错中提炼并验证出可复用的业务规则。',
    ],
    diagramId: 'anthropic-memory-dreaming',
    diagramCaption: '图：Anthropic 记忆与“做梦（Dreaming）”巩固闭环——从零散踩坑轨迹中提炼、验证并沉淀可复用规则',
    sections: [
      {
        heading: '1. 重新定义记忆：面向未来的预测，而非面向过去的归档',
        body: [
          '很多团队做 Agent Memory 踩的第一个大坑，就是把所有历史对话切片一股脑塞进向量数据库。结果跑了两周后，记忆库里堆满过期的报错、被推翻的方案和自相矛盾的指令，反而把 Agent 越带越偏。',
          'Anthropic 提出：记忆系统的核心评估标准只有一个——“在未来的新任务里，这条记忆能不能帮 Agent 少踩坑、更快做对决策？”',
        ],
      },
      {
        heading: '2. 为什么需要“做梦（Dreaming）”后台整理机制？',
        body: [
          '在紧张的在线任务执行期间，Agent 既没精力也没全局视野去做高质量的记忆维护。模仿生物大脑在睡眠时的记忆巩固（Consolidation），Harness 在后台异步运行 Dreaming 整理循环：',
        ],
        bullets: [
          '回放近期多条会话轨迹，识别跨任务重复出现的痛点与隐性业务规则。',
          '清理矛盾、冗余或已随代码变更而失效的陈旧记忆条目。',
          '将提炼出的新规则放进受控验证环节（对照历史失败案例校验是否真能防错），验证通过后才晋升写入持久化记忆目录。',
        ],
        callout: {
          type: 'insight',
          title: '记忆必须是“可验证、可审计、可回滚”的',
          content:
            '把记忆以人类可读的结构化文件形式存放在持久目录中（而非黑盒向量），工程师可以像 Review 代码一样审查 Agent 学到了什么，彻底消除“记忆投毒”隐患。',
        },
      },
    ],
    engineeringChecklist: [
      '用结构化、可审计的记忆目录替代无序全量对话向量归档',
      '将在线任务执行（写入草稿/日志）与离线记忆整理（Dreaming 去重/提炼/淘汰）解耦',
      '为新提炼的业务规则建立验证门禁，防止错误经验被固化进长期记忆',
    ],
    relatedLessonIds: ['memory-and-long-running', 'evals-and-verification'],
  },
  {
    id: 'anthropic-claude-code-best-practices',
    vendor: 'anthropic',
    date: '2026.11 修订',
    sortOrder: 202611,
    titleEn: 'Best practices for Claude Code',
    titleZh: 'Claude Code 最佳实践（持续更新 · 确定性控制参考）',
    url: 'https://www.anthropic.com/engineering/claude-code-best-practices',
    officialZhUrl: 'https://code.claude.com/docs/zh-CN/best-practices',
    difficulty: '入门',
    readMinutes: 9,
    tags: ['agent-loop', 'context-engineering', 'evals-observability'],
    oneLiner: '一线实战配置手册：清晰区分软性指令引导（CLAUDE.md）与 Harness 层确定性控制（Hooks、Deny Rules、Managed Settings）。',
    keyTakeaways: [
      '软性引导（Prompt / CLAUDE.md）适合表达架构风格、偏好与背景知识；凡是“绝不能违反的安全底线或必跑检查”，必须下沉为 Harness 层的确定性机制。',
      '三大确定性控制武器：Hooks（在工具调用前后/任务结束前强制执行脚本）、Deny Rules（硬性拦截高危命令与敏感目录访问）、Managed Settings（企业级统一策略下发）。',
      '日常操作心法：善用 `/clear` 及时清空无关上下文、复杂任务先探索写计划再动手、用独立子代理承接高噪音搜索。',
    ],
    diagramId: 'anthropic-deterministic-hooks',
    diagramCaption: '图：软性引导（CLAUDE.md）与 Harness 确定性控制面（Hooks / Deny Rules / Managed Settings）的分工',
    sections: [
      {
        heading: '1. 软性引导 vs 确定性控制：企业落地的分水岭',
        body: [
          '很多工程师抱怨：“我明明在 `CLAUDE.md` 里用三个感叹号写了‘绝对不要提交 `.env` 文件，每次改完必须跑 lint’，为什么偶尔还是漏掉？”',
          'Anthropic 在 2026.11 最新修订版中给出了最直白的答案：Prompt 本质上是概率性建议。想要 100% 执行的动作，绝不要写在 Prompt 里，而是配置在 Harness 的确定性控制层：',
        ],
        bullets: [
          'Hooks（生命周期钩子）：在 `PreToolUse`、`PostToolUse` 或 `Stop` 节点挂载本地脚本（例如每次编辑文件后自动跑 formatter，任务结束前自动跑单测）。',
          'Deny Rules（显式拒绝规则）：在权限层硬性禁止读取生产密钥目录或执行危险破坏性命令，模型根本绕不过去。',
          'Managed Settings（组织托管配置）：由企业安全/平台团队统一锁定模型路由、允许的 MCP 列表与审计策略。',
        ],
      },
      {
        heading: '2. 上下文卫生习惯（Context Hygiene）',
        body: [
          '除了基础设施，人机协作习惯同样决定上限：每换一个不相关任务就果断清空会话；遇到跑偏不要在脏上下文里反复争吵，直接回退或开新会话重新给出精准约束；把高频重复流程封装成可复用 Slash Command 或 Skill。',
        ],
      },
    ],
    engineeringChecklist: [
      '把 `CLAUDE.md` / `AGENTS.md` 控制在精简高信噪比，删除所有模型本身就知道的废话',
      '把格式化、安全扫描、必跑测试从 Prompt 迁移到确定性 Hooks 中',
      '为敏感路径和高危命令配置硬性 Deny Rules 与企业级 Managed Settings',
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
    oneLiner: '多个 Agent 的优势在于并行探索独立问题，不在于让同一个问题多想几次。真正的工程成本在分工、收口与恢复。',
    keyTakeaways: ['把并行用在可以独立查证的子问题上。', '内部评测的领先幅度不能外推为通用提效。', '要能回到原始证据，不要只保留主 Agent 的二次概括。'],
    sections: [
      {
        heading: '从任务结构决定拆不拆',
        body: [
          '文章描述了主 Agent 统筹、多个子 Agent 分头研究、最后汇总证据的设计。适合按来源或问题分块、各块能先独立推进的项目。若下一步高度依赖上一步的输出，并行会把省下的时间花在等待或返工上。',
          '本站示例：比较三个框架时可按厂商拆，约定每个子任务交付版本、依据与未证实项；若只需核对一种 API 参数，先用单 Agent。',
        ],
      },
      {
        heading: '不要拿内部跑分做预算承诺',
        body: [
          '文中报告的是特定模型组合下的内部研究评测，不是任何业务都能复现的提升。增加搜索分支往往也会增加 token 与调用次数。应比较单 Agent 与并行版本在同一批题上的完整性、错误引用、成本与耗时，而不是只挑一份最漂亮的结果。',
        ],
      },
      {
        heading: '用两次故障检验汇总层',
        body: [
          '原文将长程可靠性和证据交付作为独立问题。本站建议先用两种可复现的故障试验：一个子任务超时，另一个交回了只能支持一半结论的引文。汇总层应标明缺口、保留可用结果，同时允许按原任务标识重试而不是重跑所有分支。',
        ],
      },
    ],
    engineeringChecklist: [
      '给每个子任务明确边界、证据格式、停机条件和成本预算。',
      '抽查最终陈述能否追溯到原文，而不是只到另一段模型摘要。',
      '在相同任务集上先对比单 Agent；加入超时、重复来源、部分失败三种回归。',
    ],
    relatedLessonIds: ['multi-agent-and-harness2', 'background-tasks', 'evals-and-verification'],
  },
  {
    id: 'anthropic-managed-workflow-runs',
    vendor: 'anthropic',
    date: '官方文档 · 2026.12 核对',
    sortOrder: 202612,
    titleEn: 'Workflow runs',
    titleZh: 'Claude Managed Agents：工作流跑完，不等于业务验收通过',
    url: 'https://platform.claude.com/docs/en/managed-agents/workflow-runs',
    officialZhUrl: 'https://platform.claude.com/docs/zh-CN/managed-agents/workflow-runs',
    difficulty: '进阶',
    readMinutes: 6,
    tags: ['multi-agent', 'long-running', 'evals-observability', 'protocol-runtime'],
    oneLiner: '拿官方 Beta 文档做对照，分清运行事件、阶段进度和应用自己的业务验收。',
    keyTakeaways: [
      '动态工作流由 Agent 编写，启动前没有默认审批步骤。',
      '阶段结束和运行完成都不能替代业务验收。',
      '工作流事件可从会话读取，不会单独触发 webhook。',
    ],
    sections: [
      {
        heading: '界面要显示两种状态',
        body: [
          '一列显示执行器状态：是否还在跑、暂停还是已结束。另一列显示应用验收：必须产出哪些材料、哪些已核验、哪些缺失。官方文档举出的情况是，工作流可以自行处理某个子 Agent 的失败，整体仍返回 `completed`。所以不能让绿灯只取决于执行器。',
        ],
      },
      {
        heading: '进度是事件推导结果，不是流程定义',
        body: [
          '阶段开始、结束和运行结束是不同的信号；恢复时读会话事件，不假设通知一定完整，也不要把阶段名当数据库主键。应用若有经审批的工作流版本，应维护自己的节点标识和验收记录。',
        ],
      },
      {
        heading: '给恢复功能出一道题',
        body: [
          '本站样例：两个子任务各应交一份文件，第二个重试后仍失败，运行返回完成。断开再连上会话，并让重复事件进入系统。正确结果是文件一保留，文件二缺失，待补而不通过，任何自动通知最多产生一次。',
        ],
      },
    ],
    engineeringChecklist: [
      '需要先审后跑时，在产品层保留独立审批和版本，不把提示词当权限保证。',
      '检查断线续读、重复事件与已结束但缺产物三条验收路径。',
      'Beta 行为以官方文档和目标环境为准，先用非敏感合成任务验证。',
    ],
    relatedLessonIds: [
      'agent-loop-protocol',
      'background-tasks',
      'multi-agent-and-harness2',
      'evals-and-verification',
    ],
  },
];
