import type { FundamentalLesson } from '../types';

export const FUNDAMENTAL_LESSONS: FundamentalLesson[] = [
  {
    id: 'what-is-harness',
    number: '01',
    title: '什么是 Agent Harness？',
    subtitle: '大模型只是“发动机”，Harness 才是决定 Agent 能否上路跑通的“整车与控制系统”',
    duration: '8 分钟',
    difficulty: '入门',
    coreQuestion: '同样是调用最强的推理模型，为什么有的 Agent 只能写 Demo，有的却能连续跑几小时交付生产级 PR？',
    summary:
      'Harness 原意是“挽具 / 线束 / 测试架”。在 AI Agent 工程领域，Agent Harness 指的是包裹在大语言模型之外的完整运行时软件系统——它负责组装上下文、管理执行循环、约束工具与沙箱权限、持久化记忆与状态、执行机械化校验，并把人类审批与评测闭环接入其中。',
    diagramId: 'harness-anatomy',
    diagramCaption: '图 1.1：Agent Harness 全景解剖——模型只负责单步推理，外围 6 大控制层共同决定真实产出质量',
    concepts: [
      {
        term: '模型（Model）',
        en: 'Foundation Model',
        explanation: '无状态的“下一 Token 预测器”。它具备推理与规划潜能，但本身没有持久化内存、没有权限边界、也不会自动重试或验证结果。',
      },
      {
        term: '挽具 / 运行时底座（Harness）',
        en: 'Agent Harness',
        explanation: '让模型在真实环境中稳定干活的外骨骼系统：包含 Prompt 组装、工具接口（ACI）、沙箱、状态机、上下文压缩、记忆与验证器。',
      },
      {
        term: '确定性控制 vs 概率性推理',
        en: 'Deterministic vs Probabilistic',
        explanation: 'Harness Engineering 的核心心法：把“必须遵守的底线”（权限、格式、构建测试、代码规范）下沉到确定性代码层，把“开放式决策”留给模型。',
      },
    ],
    deepExplain: [
      {
        heading: '为什么 2025–2026 年行业重心从“Prompt 调优”转向了“Harness 工程”？',
        paragraphs: [
          '早期做 Agent，大家习惯把所有规矩都塞进一段几千字的系统提示词（Prompt）里。但在真实长程任务中，这套做法会迅速崩塌：提示词越写越长、前后矛盾、极易“腐烂”（Prompt Rot）；模型在多轮工具调用后注意力被海量日志淹没，开始遗忘规则、反复犯错甚至“谎称测试已通过”。',
          'OpenAI 在 2026 年 8 月公布的一组实测数据极具说服力：在 ARC-AGI-3 基准测试中，不换模型，仅靠 Codex Harness 层的“推理链保留 + 上下文压缩”，就把 GPT-5.6 Sol 的得分从 13.3% 拉升到了 38.3%，同时把输出 Token 压低了 6 倍。这证明了：好 Harness 带来的增益，常常不亚于换一代模型。',
        ],
      },
      {
        heading: '三家顶级实验室对 Harness 的不同隐喻',
        paragraphs: [
          '虽然都在做 Harness，但 OpenAI、Anthropic 和 Google 切入视角各有侧重，恰好拼出了一套完整的知识版图：',
        ],
        bullets: [
          'OpenAI（工程协议与机械约束视角）：把循环抽象为 Item / Turn / Thread 标准协议，并用仓库级 Linter 和架构测试把约束写死在环境里。',
          'Anthropic（方法论与操作系统视角）：提出“给 Agent 一台电脑”，让文件系统本身承载上下文，并用独立验证器与记忆整理闭环解决长程衰减。',
          'Google（编译器与自演进视角）：在 ADK 中把上下文当成“持久存储 → 编译视图”的流水线，并在 Harness² 中让系统自己递归改写外围组件。',
        ],
      },
    ],
    antiPatterns: [
      {
        bad: '把所有安全规范、代码风格、审批流程都写成一段超长 System Prompt，祈祷模型每次都听话。',
        good: '用 Harness 层的确定性机制（Hooks、Deny Rules、Linter、架构测试、审批状态机）兜底，Prompt 只保留高价值、恰到好处的方向性指引。',
      },
      {
        bad: '换模型之前从不分析执行轨迹（Trace），把所有失败都归咎于“模型不够聪明”。',
        good: '先看原始 Trace，区分是工具报错信息不清、上下文被塞爆，还是缺少验证反馈环——80% 的线上故障其实出在 Harness 层。',
      },
    ],
    relatedArticleIds: ['openai-harness-engineering', 'openai-codex-platform', 'anthropic-claude-agent-sdk'],
  },
  {
    id: 'agent-loop-protocol',
    number: '02',
    title: '执行循环与运行时协议',
    subtitle: '从 20 行 while 循环到支持流式事件、暂停审批与会话分叉的生产级 App Server',
    duration: '10 分钟',
    difficulty: '入门',
    coreQuestion: '一个教学 Demo 里的 while 循环，离能在 IDE、CLI、Web 和云端同时稳定运行的工业级运行时还差什么？',
    summary:
      'Agent 的心跳是“组装输入 → 调用模型 → 解析工具调用 → 在沙箱执行 → 写回观察结果”的循环。但一旦进入生产，你必须处理流式渲染、人机审批中断与恢复、多客户端并发、崩溃续跑与会话分叉。这就是协议层原语（Thread / Turn / Item）存在的意义。',
    diagramId: 'openai-app-server',
    diagramCaption: '图 2.1：从底层循环升级为跨端 App Server——Thread / Turn / Item 三级原语与人机审批暂停流',
    concepts: [
      {
        term: '工作流 vs 自主代理',
        en: 'Workflow vs Agent',
        explanation: 'Anthropic 的经典划分：Workflow 是代码预定义控制流，适合确定性高的步骤；Agent 由模型动态决定下一步调用什么工具，适合开放探索。',
      },
      {
        term: '三级运行时原语',
        en: 'Thread / Turn / Item',
        explanation: 'OpenAI Codex App Server 的核心抽象：Thread 是可恢复/分叉的持久会话；Turn 是一次用户请求驱动的完整任务周期；Item 是工具调用、推理块、消息等原子流式事件。',
      },
      {
        term: '退出条件与熔断',
        en: 'Exit Conditions & Guardrails',
        explanation: '防止死循环和天价账单的关键：最大步数限制、重复工具调用检测、Token 预算熔断，以及高危操作强制挂起等待人工审批。',
      },
    ],
    deepExplain: [
      {
        heading: '把 Agent 循环拆开看：每一轮到底发生了什么？',
        paragraphs: [
          '在 OpenAI《Unrolling the Codex agent loop》中，一轮执行并不是简单地把聊天记录塞给模型，而是严格按照角色优先级组装 instructions（系统指令 + 沙箱权限模板）、tools（当前可用工具定义）和 input（历史消息 + 最新工具观察结果）。',
          '当模型返回流式事件时，Harness 一边把文本/推理增量推送给 UI，一边拦截工具调用请求：检查权限策略 → 命中高危规则时挂起等待用户审批 → 批准后在沙箱执行 → 将结果封装成新的 Item 追加进上下文，开启下一轮推理。',
        ],
      },
      {
        heading: '为什么需要把 Harness 协议化（如双向 JSON-RPC）？',
        paragraphs: [
          '如果你把循环逻辑写死在某个前端页面或 CLI 脚本里，很快就会面临“IDE 插件要重写一遍、Web 端要重写一遍、CI 后台又要重写一遍”的噩梦。将循环封装成无界面、事件驱动的 App Server 协议层，所有客户端只需订阅统一的 Item 生命周期事件，就能天然获得断线重连、历史回放和审批弹窗能力。',
        ],
      },
    ],
    antiPatterns: [
      {
        bad: '把所有业务全做成高度自主的多 Agent 自由对话，连简单的“提取字段→查库→发邮件”也交给 Agent 自由发挥。',
        good: '遵循“能用简单确定性 Workflow 解决，就不要上复杂自主 Agent”的原则，只在需要动态规划的环节引入 Agent 循环。',
      },
      {
        bad: '工具执行和模型推理紧耦合在同步 HTTP 请求里，审批超时或页面刷新就丢失全部状态。',
        good: '用事件溯源（Event Log / Thread）持久化每一个 Item，把人机审批设计为显式的状态挂起与恢复原语。',
      },
    ],
    relatedArticleIds: ['openai-practical-guide', 'openai-unrolling-codex', 'openai-unlocking-codex', 'anthropic-building-effective-agents'],
  },
  {
    id: 'context-engineering',
    number: '03',
    title: '上下文工程与 KV-Cache 治理',
    subtitle: '把上下文窗口当成稀缺的“注意力内存”与“编译产物”，而不是无限堆积的日志垃圾桶',
    duration: '12 分钟',
    difficulty: '进阶',
    coreQuestion: '为什么很多 200K/1M 上下文窗口的模型，塞到 50K Token 时就已经开始变笨、变慢且成本暴涨？',
    summary:
      '上下文工程（Context Engineering）不是“写更好的提示词”，而是研究在每一步推理时，如何用最少的、信噪比最高的 Token 精准填充模型的工作记忆。它的核心支柱包括：合适高度的指令、KV-Cache 前缀稳定性、自动压缩（Compaction），以及 Google ADK 提出的“持久存储与编译视图分离”。',
    diagramId: 'google-adk-compiled-view',
    diagramCaption: '图 3.1：上下文编译视图架构——持久化存储与单次推理的工作视图彻底解耦，保 KV-Cache 且控噪',
    concepts: [
      {
        term: '合适高度（金发姑娘区）',
        en: 'Goldilocks Zone',
        explanation: 'Anthropic 提出的概念：指令太死板（硬编码大量 if-else）会脆化，太笼统（“请写好代码”）又没约束力，必须停留在清晰的启发式原则与边界之间。',
      },
      {
        term: '上下文压缩（Compaction）',
        en: 'Context Compaction',
        explanation: '当会话拉长时，优先清理早期冗长的原始工具输出（如几千行日志），把历史阶段提炼为高密度状态摘要，腾出工作空间。',
      },
      {
        term: '稳定前缀与 KV-Cache 命中',
        en: 'Stable Prefix & KV-Cache',
        explanation: '大模型推理极度依赖前缀缓存。一旦你在 System Prompt 开头插入时间戳、随机 ID 或频繁变动的工具列表，整条 KV-Cache 就会失效，延迟和费用瞬间飙升。',
      },
    ],
    deepExplain: [
      {
        heading: '从“消息数组”升级为“存储 + 编译视图”',
        paragraphs: [
          '初学者的做法是维护一个不断 append 的 `messages[]` 数组，每次原封不动传给模型。这会导致两个致命问题：第一，几十轮前的报错日志和整页 HTML 永远留在上下文里干扰注意力；第二，一旦想做摘要或裁剪，就会破坏原始审计记录。',
          'Google ADK 在 2025 年底的架构文章给出了优雅解法：把原始事件完整存入持久化的 Sessions 存储中，而每次调模型前，通过一条有序的 Processor 管道动态“编译”出本次的 Working Context——前半段保持严格不变的 Stable Prefix 以吃满硬件级 KV-Cache，后半段注入精炼后的近期状态与按需加载的 Artifact 引用。',
        ],
      },
      {
        heading: '对抗上下文腐烂（Context Rot）的三大武器',
        paragraphs: [
          '综合 Anthropic 与 OpenAI 的生产实践，长会话保鲜主要靠三招：',
        ],
        bullets: [
          '轻量级 Compaction：工具返回的大文本只保留最近 1-2 轮原文，更早的工具输出自动替换为“已执行某命令，关键结论为 X，完整内容见路径 Y”。',
          '结构化外部笔记 / 文件系统：把计划书、进度表、架构决策写进仓库或工作区文件，需要时再 `read`，不常驻上下文窗口。',
          '子 Agent 上下文隔离：把耗费大量搜索和试错的子任务丢给独立上下文窗口的 Subagent，主 Agent 只回收一段干净的最终结论。',
        ],
      },
    ],
    antiPatterns: [
      {
        bad: '在系统提示词顶部动态注入当前秒级时间、用户实时余额或不断增删的 100 个 MCP 工具定义。',
        good: '保持系统提示词和基础工具声明完全静态以锁住 KV-Cache；动态信息放到后缀消息里，海量工具走按需 Tool Search 懒加载。',
      },
      {
        bad: '把 50KB 的日志文件或数据库查询结果直接拼进对话历史，让模型自己“肉眼翻找”。',
        good: '大对象落盘为 Artifact 或临时文件，只给模型摘要和引用句柄，或者让模型写代码在沙箱里过滤后再返回精简结果。',
      },
    ],
    relatedArticleIds: ['anthropic-context-engineering', 'google-adk-context-architecture', 'openai-agents-api'],
  },
  {
    id: 'tools-and-mcp',
    number: '04',
    title: '工具契约与代码化执行',
    subtitle: '设计面向 AI 的防呆接口（ACI），并用“代码执行 + 渐进式披露”驯服海量 MCP 工具',
    duration: '10 分钟',
    difficulty: '进阶',
    coreQuestion: '接入了 50 个 MCP Server 之后，为什么不仅 Token 费暴涨，模型连选对工具都变难了？',
    summary:
      '人类看 UI，Agent 看工具定义与返回值——这就是 Anthropic 提出的 ACI（Agent-Computer Interface）。优秀工具设计的铁律是：少而精、命名空间清晰、错误信息能直接指导下一步修正。当工具数量庞大或数据量巨大时，最佳实践已从“逐条 JSON 工具调用”演进为“代码化工具调用（Programmatic Tool Calling）”。',
    diagramId: 'anthropic-mcp-code-exec',
    diagramCaption: '图 4.1：传统工具调用 vs 代码化执行（Code Execution with MCP）——把循环、过滤与大结果留在沙箱内',
    concepts: [
      {
        term: '代理-计算机接口（ACI）',
        en: 'Agent-Computer Interface',
        explanation: '像打磨人类 UX 一样打磨给模型看的工具参数名、默认值、返回格式和报错提示。比如要求传绝对路径而非易错的相对路径，或直接在报错里给出合法枚举值。',
      },
      {
        term: '渐进式披露 / 按需搜索',
        en: 'Progressive Disclosure / Tool Search',
        explanation: '不要把几百个 MCP 工具的完整 JSON Schema 一次性塞进上下文，而是暴露目录或 Tool Search 入口，让模型按需检索并加载当前任务所需的 3-5 个工具。',
      },
      {
        term: '代码化工具调用',
        en: 'Programmatic Tool Calling',
        explanation: 'Anthropic（2025.11）与 OpenAI Agents API（2026.09）不约而同收敛到同一方案：把工具封装成沙箱内可调用的函数/SDK，让模型写一段脚本并发拉取、过滤、聚合数据，只把最终小结果传回模型上下文。',
      },
    ],
    deepExplain: [
      {
        heading: '传统 JSON 工具调用的两大瓶颈',
        paragraphs: [
          '想象一个常见场景：让 Agent 从 CRM 拉取 200 条客户记录，筛选出本月续费高风险的 5 家，再分别查它们的工单记录。',
          '如果走传统“模型吐一个 JSON → 调一次工具 → 结果全量塞回上下文”的模式，200 条原始 JSON 会瞬间吃掉数万 Token，而且每查一次工单都要多一轮昂贵的 LLM 推理往返（高延迟 + 易漏项）。',
        ],
      },
      {
        heading: '让 Agent 自己帮你优化工具（Meta-Tooling）',
        paragraphs: [
          'Anthropic 在《Writing effective tools for AI agents — with agents》中分享了一个极其实用的工程技巧：不要靠人拍脑袋写工具文档，而是先建一个小评估集跑出真实执行轨迹，再把失败的 Trace 喂给 Agent，让它自己诊断“哪些工具功能重叠该合并”、“哪些返回字段纯属噪音该裁掉”、“哪些参数描述有歧义”。',
        ],
      },
    ],
    antiPatterns: [
      {
        bad: '直接把公司内部 80 个微服务 REST API 一对一机械翻译成 80 个 Tool 暴露给模型。',
        good: '按高频任务意图合并成高内聚的粗粒度工具，或映射为沙箱内的轻量 SDK 供模型写代码组合调用。',
      },
      {
        bad: '工具报错只返回一句 `500 Internal Error` 或 `Invalid parameter`。',
        good: '返回可行动的诊断信息（例如：“参数 `start_date` 格式应为 YYYY-MM-DD，当前收到 `2026/10/1`”），让模型一轮内自愈。',
      },
    ],
    relatedArticleIds: ['anthropic-writing-tools', 'anthropic-code-exec-mcp', 'openai-agents-api', 'google-cloud-whitepapers'],
  },
  {
    id: 'memory-and-long-running',
    number: '05',
    title: '记忆架构与长程任务接力',
    subtitle: '突破单次上下文窗口极限：用外部状态锚定、跨会话“做梦”巩固与仓库级机械护栏防止熵增',
    duration: '12 分钟',
    difficulty: '进阶',
    coreQuestion: '为什么 Agent 写 20 分钟代码还像模像样，连续干 3 小时跨 5 个上下文窗口就开始“失忆、烂尾、改坏旧功能”？',
    summary:
      '长程可靠性不能靠“更大的上下文窗口”硬扛，必须靠外部环境锚定与分层记忆系统。Anthropic 用“初始化者 + 编码者”双阶段接力配合特性清单/Git 提交记录解决跨窗口失忆，并提出带“做梦（Dreaming）”机制的记忆纠错闭环；Google Cloud 则严格划分了 RAG（世界事实）与 Memory（用户与经验认知）及三级作用域；OpenAI 则通过代码库机械化约束防止 Agent 制造架构熵增。',
    diagramId: 'anthropic-long-running-relay',
    diagramCaption: '图 5.1：长程任务跨窗口接力与记忆巩固——用外部结构化状态与后台“做梦”整理取代易逝的对话历史',
    concepts: [
      {
        term: 'RAG vs Agent Memory',
        en: 'World Facts vs Experience Memory',
        explanation: 'Google Cloud 白皮书强调的解耦：RAG 存的是静态、共享的外部知识（文档/规范）；Memory 存的是动态演化、个性化的交互经验、用户偏好与踩坑教训。',
      },
      {
        term: '初始化者与接力工作流',
        en: 'Initializer & Coding Relay',
        explanation: '首个窗口专门负责搭脚手架、写清结构化 Feature List、启动脚本和基线测试；后续每个新窗口启动时先读进度日志和 Git log，只认领一个明确特性，做完测试并提交。',
      },
      {
        term: '记忆“做梦”机制',
        en: 'Memory Dreaming / Consolidation',
        explanation: 'Anthropic 2026.11 提出的前沿设计：把记忆定义为“对未来所需信息的预测”，通过类似睡眠整理（dreaming）的后台任务，从历史错误中提炼、去重并验证出可复用的业务规则。',
      },
    ],
    deepExplain: [
      {
        heading: '把状态锚定在外部环境，而不是模型的脑子里',
        paragraphs: [
          '人类工程师换班交接靠的不是“把过去三天说过的每句话录音听一遍”，而是看看板（Feature List）、看变更日志（Git commits）、跑一遍启动脚本和测试套件。',
          'OpenAI《Harness engineering》更进一步：把执行计划（Plans）作为一等公民提交进代码仓库，同时配合自定义 Linter 和架构依赖测试。这样即便 Agent 换了十个新窗口，只要违反分层规范或破坏接口契约，CI/Linter 立刻机械化打回，彻底杜绝代码库熵增。',
        ],
      },
      {
        heading: '三级记忆作用域（User / Session / Application）',
        paragraphs: [
          '在企业级多租户场景下，记忆绝不能混为一谈。Google Cloud 明确将其分为三层：Session 级（当前任务的短期工作状态）、User 级（某位用户的偏好、常用项目与风格）以及 Application 级（整个团队沉淀下来的通用排障规则与组织经验）。',
        ],
      },
    ],
    antiPatterns: [
      {
        bad: '让同一个长会话无限聊下去，指望模型记得 30 轮之前定下的架构约定。',
        good: '把约定写成仓库里的架构测试/Linter 规则与结构化计划文件，主动开启干净的新窗口接力执行。',
      },
      {
        bad: '把每次对话的原始记录不加筛选地全量写入向量库当作“长期记忆”，导致旧错误反复污染新任务。',
        good: '引入异步提炼与验证机制（如 Dreaming），只把经过验证的高价值经验沉淀为结构化记忆，并支持过期淘汰。',
      },
    ],
    relatedArticleIds: [
      'anthropic-long-running-harnesses',
      'anthropic-agent-memory',
      'openai-harness-engineering',
      'google-cloud-whitepapers',
    ],
  },
  {
    id: 'evals-and-verification',
    number: '06',
    title: '评测、可观测性与独立验证器',
    subtitle: '堵死模型“自己写、自己测、自己打满分”的放水漏洞，用 Trace + Evals 驱动闭环进化',
    duration: '10 分钟',
    difficulty: '进阶',
    coreQuestion: '怎么知道你改完 Prompt、换了工具或加了压缩算法之后，Agent 到底是变强了还是暗中退化了？',
    summary:
      '没有评测（Evals）和轨迹追踪（Traces），Harness 工程就只是盲人摸象。行业已形成清晰共识：用 Code-based / Model-based / Human 三类 Grader 组合评测，从 20–50 个真实失败案例冷启动；在长程开发场景中，必须把“干活的 Generator”与“验收的 Evaluator”物理拆离，让独立验证器拿真实浏览器（如 Playwright MCP）做端到端黑盒交互测试。',
    diagramId: 'anthropic-planner-gen-eval',
    diagramCaption: '图 6.1：Planner → Generator → Independent Evaluator 分离架构，用真实交互验证彻底堵死自测放水',
    concepts: [
      {
        term: '三类评分器（Graders）',
        en: 'Code / Model / Human Graders',
        explanation: 'Code-based 速度快且确定（单测、正则、AST 检查）；Model-based 适合主观质量与 rubric 评分；Human 用于定期校准前两者，防止指标漂移。',
      },
      {
        term: '独立验证器（Independent Evaluator）',
        en: 'Separated Evaluator',
        explanation: '模型极易对自己的产出产生“确认偏误”（哪怕页面报错也说已完成）。把验收交给没有写代码历史包袱的独立 Agent，并接入 Playwright 等真实交互工具，检出率会质变。',
      },
      {
        term: 'Trace 驱动的改进闭环',
        en: 'Trace → Eval → Improve Loop',
        explanation: 'OpenAI Cookbook 演示的工业闭环：收集线上执行 Trace → 聚类失败模式 → 转化为自动化 Eval 用例 → 让编码 Agent 自动修 Harness/Prompt → 回归验证放行。',
      },
    ],
    deepExplain: [
      {
        heading: '冷启动评测集：别等攒够 1000 道题再开始',
        paragraphs: [
          'Anthropic《Demystifying evals for AI agents》给出了一条极其务实的建议：直接从你线上或日常开发中最痛的 20–50 个真实失败用例起步。',
          '同时一定要盯紧“0% pass@100”现象——如果最强模型跑 100 次都过不了某道题，十有八九不是模型太差，而是你的题目描述有歧义、测试环境缺依赖，或者 Grader 本身写出了 Bug。',
        ],
      },
      {
        heading: '区分“软性引导”与“确定性卡点”',
        paragraphs: [
          '在 Claude Code 最佳实践中，Anthropic 明确指出：提示词里的“请在提交前跑测试”只是软性建议；真正可靠的工程实践，是把它配成 Harness 层的确定性 Hook（比如在 `PreCommit` 或 `Stop` 钩子里强制跑测试套件，不通过就不允许结束任务）。',
        ],
      },
    ],
    antiPatterns: [
      {
        bad: '只看模型的思维链（CoT）总结来判断它干得好不好，不看原始工具调用 Trace 和真实运行结果。',
        good: '强制记录完整执行 Trace（含每次工具入参、出参、耗时、Token），并由独立的确定性测试或黑盒 Evaluator 验收。',
      },
      {
        bad: '只在正样本上测触发率（比如“该调用工具时调没调”），从不测负样本（“不该调用时有没有乱调”）。',
        good: '平衡正负用例，防止出现“单边触发偏差”（比如为了提召回率导致 Agent 动不动乱改文件或乱调 API）。',
      },
    ],
    relatedArticleIds: [
      'anthropic-demystifying-evals',
      'anthropic-harness-long-running-apps',
      'anthropic-claude-code-best-practices',
      'openai-improvement-loop',
    ],
  },
  {
    id: 'multi-agent-and-harness2',
    number: '07',
    title: '多 Agent 隔离与递归自演进',
    subtitle: '从人工手写 Harness，迈向最小作用域多 Agent 协作与 Harness² 自动优化外骨骼',
    duration: '10 分钟',
    difficulty: '专家',
    coreQuestion: '当单个 Agent 撑不住复杂任务，且人工调优 Harness 越来越耗时，下一代架构长什么样？',
    summary:
      '现代多 Agent 系统不再是“几个机器人围坐一桌闲聊”，而是严格的上下文作用域隔离（父历史默认不污染子 Agent）与标准化跨框架协议（A2A）。而在最前沿，Google Research 2026 年 10 月提出的 Harness² 把 Harness 本身变成了可被 AI 递归优化的对象——在没有标准答案的开放世界里，自动提出改写方案、探针验证并组合沉淀。',
    diagramId: 'google-harness2-loop',
    diagramCaption: '图 7.1：Google Research Harness²——将外围抽象为 8 大可编辑组件，通过 Propose-Probe-Compose 自动演进',
    concepts: [
      {
        term: '最小化作用域委派',
        en: 'Minimal-Scope Delegation',
        explanation: 'Google ADK 的核心原则：主 Agent 派活给子 Agent 时，默认只传任务目标和必要工件引用，绝不把父会话冗长的历史全盘拷贝给子 Agent，既省 Token 又防思维污染。',
      },
      {
        term: 'A2A 互操作协议',
        en: 'Agent-to-Agent Protocol',
        explanation: '让不同团队、甚至不同框架（ADK、LangGraph、Codex 等）构建的 Agent 能以标准契约发现彼此能力、异步委派任务并回传状态。',
      },
      {
        term: '递归 Harness 演进（Harness²）',
        en: 'Recursive Agent Harnessing',
        explanation: '将外围抽象为 System Prompt、Guardrails、Memory、Tool Guidance、Subagents、Skills、Scripts、Plugins 共 8 个可编辑组件，用 Propose → Probe → Compose 循环在开放任务中持续自优化。',
      },
    ],
    deepExplain: [
      {
        heading: '多 Agent 什么时候真有用，什么时候纯属添乱？',
        paragraphs: [
          '多 Agent 最大的工程价值并不是“模拟人类公司里的 CEO、PM 和程序员吵架”，而是两点极其务实的系统收益：第一，上下文隔离（把高噪音的检索/探索关在子窗口里）；第二，并行加速与职责对抗（比如并发调研 5 个模块，或让独立 Evaluator 对抗审查 Generator）。',
        ],
      },
      {
        heading: '企业级自研 Agent 平台的“终极拼图”',
        paragraphs: [
          '把三家 2026 年底的成果横向拉齐后，一套高水准企业级 Agent 平台的参考架构已经非常清晰：',
        ],
        bullets: [
          '运行时协议层：借鉴 OpenAI App Server（Thread / Turn / Item + 审批暂停恢复）。',
          '上下文与状态层：借鉴 Google ADK（持久存储 + 编译视图 + KV-Cache 前缀锁死 + 子 Agent 作用域隔离）。',
          '工具与验证层：借鉴 Anthropic（Code Execution with MCP + 独立 Playwright Evaluator + 确定性 Hooks）。',
          '记忆与进化层：借鉴 Anthropic Memory Dreaming + OpenAI Trace/Eval 闭环 + Google Harness² 组件化演进。',
        ],
      },
    ],
    antiPatterns: [
      {
        bad: '盲目把完整对话历史广播给所有子 Agent，导致 5 个子 Agent 消耗 5 倍 Token 还互相干扰。',
        good: '默认最小作用域传参，只传递精准任务书 + Artifact 引用句柄，子 Agent 仅返回结构化结果摘要。',
      },
      {
        bad: '把 Harness 逻辑硬编码散落在几十个业务文件里，既无法灰度实验也无法自动调优。',
        good: '像 Harness² 一样把 Prompt、Guardrails、Skills、Tool Guidance、Memory 显式模块化、配置化与版本化。',
      },
    ],
    relatedArticleIds: ['google-harness2', 'google-adk-launch', 'google-adk-context-architecture', 'google-cloud-whitepapers'],
  },
];
