import type { DeepDiveArticle } from '../types';

export const OPENAI_ARTICLES: DeepDiveArticle[] = [
  {
    id: 'openai-practical-guide',
    vendor: 'openai',
    date: '入门基准',
    sortOrder: 202504,
    titleEn: 'A practical guide to building agents',
    titleZh: '构建 AI Agents 的工程实战指南（OpenAI 入门基准）',
    url: 'https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf',
    readingHtmlUrl: 'https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/',
    difficulty: '入门',
    readMinutes: 8,
    tags: ['agent-loop', 'multi-agent', 'tools-mcp'],
    oneLiner: 'OpenAI 官方入门工程基线：系统梳理单/多 Agent 编排选型、分层护栏（Guardrails）、工具边界与循环退出条件。',
    keyTakeaways: [
      '只有当传统规则引擎难以穷举决策、且输入高度非结构化时，才值得引入自主 Agent。',
      '优先用“单 Agent + 清晰工具集”把问题吃透；只有在指令严重冲突或工具过多导致选择退化时，再拆成 Manager 模式或 Handoff 移交模式。',
      'Guardrails 必须分层设防（输入相关性/安全检测、工具风险分级审批、输出合规校验），绝不能只靠一句 System Prompt。',
    ],
    diagramId: 'openai-codex-loop',
    diagramCaption: '图：OpenAI 基础 Agent 运行循环与分层护栏（Input/Tool/Output Guardrails）协同位置',
    sections: [
      {
        heading: '1. 核心定位与何时该用 Agent',
        body: [
          '这份 PDF 是 OpenAI 面向企业工程团队的“零基础对齐手册”。它首先泼了一盆冷静水：如果你的业务流程步骤固定、决策树明确，直接写确定性代码或常规 Workflow 更快更稳。',
          'Agent 真正擅长的三类场景是：复杂多步决策（如客服退款与欺诈综合研判）、难以维护的庞大规则集（如合规审查），以及高度依赖非结构化数据（文档、邮件、日志）的任务。',
        ],
      },
      {
        heading: '2. 单 Agent vs 多 Agent 编排选型',
        body: [
          '指南把编排演进清晰分成两步：起步永远是单 Agent，把核心循环跑通并建立评测基线；当单一 Prompt 里塞满互相打架的条件分支、或者工具列表膨胀导致模型选错工具时，再引入多 Agent。',
        ],
        bullets: [
          'Manager（中心调度）模式：一个总控 Agent 把其他专业 Agent 当作“工具”来调用，适合需要统一口径汇总结果的场景。',
          'Decentralized（去中心化移交 / Handoff）模式：当前 Agent 识别到专业边界后，把对话控制权整体移交给下一个专业 Agent（如分诊→账单→技术支持）。',
        ],
      },
      {
        heading: '3. 工具边界、护栏与循环退出条件',
        body: [
          '指南强调任何生产 Agent 都必须显式定义“什么时候停下来”：正常终结（模型给出最终回答）、安全中断（命中高危工具触发人工审批）、以及异常熔断（超过最大步数或连续报错）。',
        ],
        callout: {
          type: 'practice',
          title: '工程落地金律：按风险分级给工具上锁',
          content:
            '将工具分为只读（低风险，直接放行）、状态修改（中风险，记录审计或二次确认）与不可逆外部操作（高风险，如发钱、删库、发外部邮件，必须硬性挂起等待人工批准）。',
        },
      },
    ],
    engineeringChecklist: [
      '明确写下当前场景为什么不能用普通 Workflow 解决',
      '给每个工具标注风险等级（只读 / 可逆写 / 不可逆高危）',
      '配置硬性循环退出条件：max_turns、超时阈值、连续错误熔断',
      '为输入和输出分别挂接独立于主模型的 Guardrail 校验',
    ],
    relatedLessonIds: ['what-is-harness', 'agent-loop-protocol'],
  },
  {
    id: 'openai-unrolling-codex',
    vendor: 'openai',
    date: '2026.01',
    sortOrder: 202601,
    titleEn: 'Unrolling the Codex agent loop',
    titleZh: '拆解 Codex Agent 核心执行循环',
    url: 'https://openai.com/index/unrolling-the-codex-agent-loop/',
    officialZhUrl: 'https://openai.com/zh-Hans-CN/index/unrolling-the-codex-agent-loop/',
    difficulty: '进阶',
    readMinutes: 10,
    tags: ['agent-loop', 'context-engineering', 'protocol-runtime'],
    oneLiner: '把 Codex Harness 最核心的执行循环彻底摊开：详解 Responses API 输入组装、角色优先级、沙箱权限模板注入与流式事件驱动。',
    keyTakeaways: [
      'Codex 的单轮执行基于 Responses API，严格区分 instructions、tools 与 input 三大段。',
      '指令遵循严格的角色优先级链（System → Developer → User → Tool Output），防止仓库里的恶意文本或工具输出劫持系统行为。',
      '沙箱权限边界不是藏在后端黑盒里，而是通过结构化 Markdown 模板显式注入给模型，让模型在规划时就知道“什么能做、什么会触发审批”。',
    ],
    diagramId: 'openai-codex-loop',
    diagramCaption: '图：Codex Agent Loop 内部展开——instructions / tools / input 组装与流式工具调度环',
    sections: [
      {
        heading: '1. 把黑盒循环摊开：Responses API 的三段式组装',
        body: [
          '这篇文章是理解 OpenAI 内部 Harness 实现的“解剖图”。Codex CLI 并不是把聊天记录一股脑塞进数组，而是每一轮都围绕 Responses API 精确组装三块内容：',
        ],
        bullets: [
          'instructions：模型行为基线、编码哲学与工具使用总则。',
          'tools：当前会话启用的 shell、patch、MCP 等工具 Schema，并严格保持顺序稳定以最大化提示词缓存（Prompt Cache）命中率。',
          'input：按时间序排列的历史消息、沙箱环境声明、仓库 AGENTS.md 规范以及历次工具调用的输入与输出项。',
        ],
      },
      {
        heading: '2. 沙箱权限模板与角色优先级',
        body: [
          '一个极易被忽视的工程细节是：如果沙箱禁止联网或只读挂载了某些目录，而模型不知道，它就会反复撞墙浪费十几轮 Token。Codex 把当前沙箱模式（只读 / 工作区可写 / 全权限）和审批策略渲染成简洁的 Markdown 模板注入 Developer 角色层，让模型提前对齐现实约束。',
        ],
        callout: {
          type: 'insight',
          title: '为什么保持工具列表与前缀稳定至关重要？',
          content:
            '在长程编码任务里，同一会话会反复触发几十次模型调用。Codex 在循环中刻意避免动态篡改前缀指令和工具顺序，使绝大部分历史上下文都能命中服务端 KV-Cache，大幅降低首字延迟与调用成本。',
        },
      },
      {
        heading: '3. 流式事件如何驱动多轮工具调用',
        body: [
          '在流式响应（SSE）到达期间，Harness 实时消费增量事件：遇到推理摘要或回复文本立即渲染到终端；一旦检测到完整的 `function_call` 项，便交由执行器做权限检查与沙箱运行，把输出包装为 `function_call_output` 追加到下一轮 `input`，直到模型不再请求工具且产出最终结论为止。',
        ],
      },
    ],
    engineeringChecklist: [
      '将系统指令、工具定义、环境权限模板分层组装，严格区分信任等级',
      '把沙箱限制（网络、目录写权限、审批策略）明文告知模型以减少无效撞墙',
      '确保每轮调用的前缀字节级稳定，持续监控 Prompt Cache 命中率',
    ],
    relatedLessonIds: ['what-is-harness', 'context-engineering'],
  },
  {
    id: 'openai-unlocking-codex',
    vendor: 'openai',
    date: '2026.02',
    sortOrder: 202602,
    titleEn: 'Unlocking the Codex harness: how we built the App Server',
    titleZh: '解锁 Codex Harness：我们如何构建跨端 App Server 协议层',
    url: 'https://openai.com/index/unlocking-the-codex-harness/',
    officialZhUrl: 'https://openai.com/zh-Hans-CN/index/unlocking-the-codex-harness/',
    mustRead: true,
    difficulty: '进阶',
    readMinutes: 12,
    tags: ['protocol-runtime', 'agent-loop'],
    oneLiner: '将底层 Agent 循环封装为跨客户端通用的双向 JSON-RPC 协议层，提出 Thread / Turn / Item 三大核心原语与审批挂起流。',
    keyTakeaways: [
      '为了同时支撑 CLI、VS Code 扩展、桌面端和 Web 客户端，必须把 Harness 逻辑抽离为独立的双向 JSON-RPC App Server。',
      '三大核心原语奠定运行时数据模型：Item（原子事件与流式生命周期）、Turn（单轮任务）、Thread（可持久化恢复与分叉的会话）。',
      '人机审批不再是前端硬编码弹窗，而是协议层的一等公民：服务器主动发起挂起请求，客户端回传决策后无缝恢复执行。',
    ],
    diagramId: 'openai-app-server',
    diagramCaption: '图：Codex App Server 架构——双向 JSON-RPC 协议层与 Thread / Turn / Item 三级生命周期',
    sections: [
      {
        heading: '1. 为什么必须把 Harness 抽象成 App Server？',
        body: [
          '早期的 Codex 逻辑紧耦合在命令行终端里。当 OpenAI 需要把同一套 Agent 能力同时接入 IDE 插件、桌面应用和云端界面时，如果每个端各自维护一套循环和状态机，体验必然撕裂。',
          '解法是构建无头（Headless）的 Codex App Server：核心 Harness 作为常驻进程运行，通过双向 JSON-RPC 协议与任意客户端通信。前端彻底退化为“渲染事件流 + 发送用户指令/审批决策”的薄壳。',
        ],
      },
      {
        heading: '2. 运行时三大原语：Thread、Turn、Item',
        body: [
          '这是全网最值得企业级 Agent 平台直接借鉴的状态模型设计：',
        ],
        bullets: [
          'Thread（线程/会话）：顶层持久化容器，支持随时保存、断线恢复、时间点回滚，以及从某个历史节点分叉（Fork）出并行探索路径。',
          'Turn（轮次/任务）：由一次用户输入触发的完整工作周期，内部可能包含十几次模型往返与工具执行，拥有明确的 started / completed / interrupted 状态。',
          'Item（原子事件项）：最小粒度的状态单元（用户消息、推理过程、命令执行、文件 Diff、审批请求等），每个 Item 都有 `started → delta(流式增量) → completed` 的清晰生命周期。',
        ],
      },
      {
        heading: '3. 人机审批（Human-in-the-Loop）的暂停与恢复',
        body: [
          '当 Agent 试图执行沙箱外命令或修改敏感文件时，App Server 不会粗暴报错，而是发射一个审批请求事件并挂起当前 Turn。客户端收到后向人类展示命令与影响范围；用户点击批准或拒绝（甚至附带修改意见）后，协议层将决策回传给挂起的协程，Agent 立即从断点继续执行。',
        ],
        callout: {
          type: 'practice',
          title: '架构选型建议',
          content:
            '如果你正在自研公司内部 Agent 平台，强烈建议直接采用 Thread / Turn / Item 的三级事件模型。它天然支持多端同步、刷新不丢状态、以及事后审计回放。',
        },
      },
    ],
    engineeringChecklist: [
      '将 Agent 执行引擎与前端 UI 解耦，通过事件流协议（JSON-RPC / WebSocket / SSE）通信',
      '用 Thread → Turn → Item 三级结构落库持久化，支持断点续跑与会话分叉',
      '为每个 Item 定义明确的 started / delta / completed 状态机',
      '把人工审批设计为协议层的挂起-恢复原语，而非阻塞式超时轮询',
    ],
    relatedLessonIds: ['what-is-harness', 'agent-loop-protocol', 'background-tasks'],
  },
  {
    id: 'openai-harness-engineering',
    vendor: 'openai',
    date: '2026.02',
    sortOrder: 202602,
    titleEn: 'Harness engineering: leveraging Codex in an agent-first world',
    titleZh: 'Harness 工程：在 Agent 优先的世界里驾驭 Codex',
    url: 'https://openai.com/index/harness-engineering/',
    officialZhUrl: 'https://openai.com/zh-Hans-CN/index/harness-engineering/',
    mustRead: true,
    difficulty: '进阶',
    readMinutes: 12,
    tags: ['long-running', 'evals-observability', 'context-engineering'],
    oneLiner: '将“Harness Engineering”推向工程圈核心视野的里程碑文章：用 Plan-as-Code、自定义 Linter 和架构测试构建机械化代码库约束。',
    keyTakeaways: [
      '拒绝维护动辄上万字、极易腐烂的巨型全局 Prompt；把上下文和规范拆散、下沉到代码仓库本身。',
      '将执行计划（Execution Plans）作为一等公民提交进代码库，随着开发实时更新状态，成为跨会话的单一事实来源。',
      '用自定义 Linter、结构化架构依赖测试和自动化 CI 形成“机械化护栏”，让 Agent 自己在闭环里开 PR、修构建、回应 Review。',
    ],
    diagramId: 'openai-repo-guardrails',
    diagramCaption: '图：OpenAI Harness Engineering 仓库级机械约束闭环——让环境规则而非长提示词兜底代码质量',
    sections: [
      {
        heading: '1. 范式转移：从“教模型写好代码”到“改造环境让模型写不出烂代码”',
        body: [
          '这篇文章记录了 OpenAI 内部团队在“几乎全由 Codex 编写代码”的真实仓库中的血泪总结。他们发现：只要靠口头 Prompt 叮嘱 Agent“不要跨层调用、记得写单测、遵循命名规范”，随着代码量增长，Agent 必然会逐步制造难以收拾的“架构熵增”。',
          '破局之道是把工程师的角色从“手写业务代码”转变为“设计 Harness 环境”：把每一条口头规范都翻译成机器可自动校验的规则。',
        ],
      },
      {
        heading: '2. 仓库级 Harness 的四大支柱',
        body: [
          'OpenAI 团队把这套防熵增工程体系拆解为四个非常具体的抓手：',
        ],
        bullets: [
          '极简入口文档 + 渐进式地图：根目录 `AGENTS.md` 只做短小精悍的目录索引（类似地图），详细规范按模块就近放在 `docs/` 中，避免每次会话都塞入过时大段文字。',
          '计划即代码（Plans as First-Class Citizens）：复杂需求的拆解方案、决策记录和进度清单直接入库受 Git 版本管理，新启动的 Agent 一读即懂上下文。',
          '自定义 Linter 与架构依赖测试：直接写代码检查“UI 层禁止 import 数据库层”“所有外部输入必须过 Schema 校验”。更巧妙的是，Linter 报错信息本身就是写给 Agent 看的修复指南。',
          '端到端自主闭环：赋予 Agent 查日志、跑本地服务、查 CI 状态和读取 PR Review 评论的能力，让它自己把 PR 修到全绿再交给人做最终把关。',
        ],
      },
      {
        heading: '3. 垃圾回收思维：定期对抗代码库熵增',
        body: [
          '就像内存需要 GC 一样，高速产出的 AI 代码库也需要定期的“架构垃圾回收”——运行专门的后台 Agent 扫描重复逻辑、过期文档和偏离规范的模式，持续提交小型清理 PR。',
        ],
        callout: {
          type: 'insight',
          title: '写给 Agent 看的报错信息',
          content:
            '在 Harness Engineering 中，一条优秀的自定义 Lint 报错不应该只写 `Violation of rule #42`，而应该写明：`禁止在 services/ 中直接调用 repo_internal，请改用 DomainGateway.fetch()，参考 docs/arch.md#gateway`。报错即实时上下文注入！',
        },
      },
    ],
    engineeringChecklist: [
      '把超长全局 Prompt 瘦身为“目录索引”，详细文档按域拆分进仓库',
      '把核心架构边界写成自动化依赖测试或自定义 Linter 规则',
      '优化 Linter / CI 报错文案，使其包含明确的修复路径与参考文件',
      '把复杂任务的执行计划纳入 Git 仓库管理，而非停留在聊天窗口里',
    ],
    relatedLessonIds: ['project-context-skills', 'memory-and-long-running', 'evals-and-verification'],
  },
  {
    id: 'openai-improvement-loop',
    vendor: 'openai',
    date: '2026.05',
    sortOrder: 202605,
    titleEn: 'Build an Agent Improvement Loop with Traces, Evals, and Codex',
    titleZh: '用 Traces、Evals 与 Codex 搭建 Agent 自动化改进闭环（Cookbook）',
    url: 'https://developers.openai.com/cookbook/examples/agents_sdk/agent_improvement_loop',
    difficulty: '进阶',
    readMinutes: 9,
    tags: ['evals-observability', 'auto-evolution'],
    oneLiner: '实操代码教程：手把手演示如何串联线上执行 Trace、自动化 Evals 评测集与编码 Agent，形成持续迭代调优飞轮。',
    keyTakeaways: [
      '不要靠体感改 Prompt：把每次线上执行轨迹（Trace）结构化落盘，聚焦高频失败切片。',
      '把真实失败 Trace 自动化转化为可复现的 Eval 测试用例，作为后续任何改动的回归防线。',
      '直接让 Codex 读取失败 Trace 和当前 Harness 代码，提出针对性修复（改 Prompt、补工具校验或修编排），再由 Eval 套件自动裁决是否合入。',
    ],
    diagramId: 'openai-improvement-loop',
    diagramCaption: '图：Traces → Evals → Codex 自动改写 → 回归验证的工程改进飞轮',
    sections: [
      {
        heading: '1. 从“人工玄学调参”到“数据驱动闭环”',
        body: [
          '这篇 OpenAI Cookbook 把抽象的“评测驱动开发”落成了可运行的代码模板。核心思路非常直接：既然 Agent 擅长读日志和改代码，为什么不让 Codex 来帮我们诊断并修复生产 Agent 的 Harness？',
        ],
      },
      {
        heading: '2. 闭环的四步流水线',
        body: [
          '整个改进循环由四个自动化环节串联而成：',
        ],
        bullets: [
          'Step 1 采集 Traces：通过 Agents SDK 自动记录每一次工具调用、上下文快照、延迟与用户反馈信号。',
          'Step 2 诊断与切片：对低分或失败 Trace 做聚类归因（是指令歧义、工具参数缺失，还是边界情况未覆盖）。',
          'Step 3 固化为 Evals：将典型失败案例抽成最小可复现 Eval，写好确定性断言或 LLM-as-a-Judge 评分标准。',
          'Step 4 Codex 自动修复与回归：把失败报告与源码交给 Codex 生成补丁，自动跑全量 Eval 验证“旧问题已修复且无回归”后提 PR。',
        ],
      },
    ],
    engineeringChecklist: [
      '在 Agents 运行时开启全链路 Trace 记录（含工具入参、原始输出与错误栈）',
      '每周挑出 Top 10 失败 Trace 固化进自动化 Eval 回归集',
      '在 CI 中接入 Eval 门禁，任何 Prompt 或工具改动必须跑过回归基准',
    ],
    relatedLessonIds: ['evals-and-verification'],
  },
  {
    id: 'openai-codex-platform',
    vendor: 'openai',
    date: '2026.08',
    sortOrder: 202608,
    titleEn: 'Codex as a platform: build on the open agent harness',
    titleZh: 'Codex 平台化：基于开放 Agent Harness 构建任意产品',
    url: 'https://developers.openai.com/blog/codex-as-a-platform',
    difficulty: '进阶',
    readMinutes: 9,
    tags: ['protocol-runtime', 'context-engineering', 'agent-loop'],
    oneLiner: '将开源 Codex CLI、App Server 与 SDK 正式定位为可嵌入任意产品的通用 Harness 底座，并公布 ARC-AGI-3 震撼实测数据。',
    keyTakeaways: [
      'Codex 不再只是一个写代码的终端工具，而是定位为任何垂直产品（数据分析、运维、法务、研发平台）都可直接嵌入的通用开放 Harness。',
      '实测数据力证 Harness 价值：在 ARC-AGI-3 上，仅靠保留推理链和上下文压缩，就把 GPT-5.6 Sol 的分数从 13.3% 拉升至 38.3%，同时把输出 Token 压低了 6 倍。',
      '通过标准化插件、沙箱与 SDK 扩展点，开发者无需从零重复造执行循环、权限审批和流式协议的轮子。',
    ],
    diagramId: 'openai-arc-benchmark',
    diagramCaption: '图：OpenAI 公布的 ARC-AGI-3 实测对比——同一模型，仅靠 Harness 层推理链保留与上下文压缩实现跨越式提分与降本',
    sections: [
      {
        heading: '1. 极具说服力的 Harness 实测增益（ARC-AGI-3）',
        body: [
          '很多团队在立项时总会被质疑：“花精力做 Harness 值得吗？等下一代更强模型不就行了？”',
          'OpenAI 在这篇博客中甩出了一组硬核对照实验：面对高难度长程推理基准 ARC-AGI-3，使用同一个底层模型 GPT-5.6 Sol，仅通过在 Codex Harness 层引入“跨轮推理链保留 + 精准上下文压缩”，得分直接从 13.3% 跃升到 38.3%（接近 3 倍提升），与此同时输出 Token 消耗反而骤降了 6 倍！',
        ],
        callout: {
          type: 'insight',
          title: '为什么分数暴涨的同时 Token 反而少了 6 倍？',
          content:
            '没有良好上下文管理时，模型在长程任务中会频繁“失忆”，反复重新探索已经走过的死胡同并输出大量冗余思考。Harness 保留了关键推理状态并清除了噪音，让模型少走弯路、一击命中。',
        },
      },
      {
        heading: '2. 把 Codex 当作可嵌入的通用底座',
        body: [
          '文章清晰勾勒了三层开放生态：底层是经过大规模实战检验的开源执行循环与沙箱引擎；中层是双向 JSON-RPC App Server；上层是面向不同语言的 SDK。企业只需注入自己的领域工具（MCP）、安全策略和前端交互壳，就能快速获得顶级 Harness 能力。',
        ],
      },
    ],
    engineeringChecklist: [
      '评估自研循环 vs 直接嵌入成熟开源 Harness（如 Codex / Claude Agent SDK / ADK）的 ROI',
      '为你的核心基准任务建立“纯模型基线 vs 加 Harness 压缩后”的对照评测',
      '在长程推理任务中验证跨轮推理状态保留对准确率与 Token 成本的双重影响',
    ],
    relatedLessonIds: ['what-is-harness', 'context-engineering'],
  },
  {
    id: 'openai-agents-api',
    vendor: 'openai',
    date: '2026.09',
    sortOrder: 202609,
    titleEn: 'Introducing the Agents API',
    titleZh: '推出 Agents API：官方托管版 Codex Harness 基础设施',
    url: 'https://openai.com/index/introducing-the-agents-api/',
    officialZhUrl: 'https://openai.com/zh-Hans-CN/index/introducing-the-agents-api/',
    mustRead: true,
    difficulty: '进阶',
    readMinutes: 10,
    tags: ['protocol-runtime', 'context-engineering', 'tools-mcp', 'multi-agent'],
    oneLiner: 'OpenAI 官方托管版 Harness 架构揭秘：把自动上下文压缩、按需 Tool Search、代码化工具调用与独立子 Agent 并行下沉到基础设施层。',
    keyTakeaways: [
      '将过去需要应用层手写的四大高难度 Harness 能力直接做进官方托管 API 基础设施中。',
      '四大核心原语高度代表了 2026 年底行业收敛方向：自动 Compaction、保 KV-Cache 的 Tool Search、沙箱内 Programmatic Tool Calling、独立上下文子 Agent 并行。',
      '标志着 Agent 架构正式从“应用层胶水框架”步入“云原生托管运行时”阶段。',
    ],
    diagramId: 'openai-agents-api',
    diagramCaption: '图：OpenAI Agents API 托管基础设施四大核心支柱——把高频 Harness 能力下沉为平台原语',
    sections: [
      {
        heading: '1. 四大能力下沉基础设施层',
        body: [
          '如果说 2025 年大家还在手写各种上下文裁剪脚本和 MCP 胶水代码，2026 年 9 月的 Agents API 则直接把行业公认最有效的四套机制标准化为了云端托管能力：',
        ],
        bullets: [
          '跨长会话的自动上下文压缩（Automatic Compaction）：平台在检测到上下文逼近注意力退化阈值时自动触发无损/低损压缩，无需业务代码手写总结逻辑。',
          '按需加载的 Tool Search（保 KV-Cache）：面对成百上千个工具，不把全量 Schema 塞进前缀，而是按需检索加载，同时保证主上下文前缀缓存不被频繁击穿。',
          '代码化工具调用（Programmatic Tool Calling）：允许模型在托管沙箱里编写代码并发调用多个工具、做数据清洗和聚合，只把过滤后的精简结论送回主推理窗口。',
          '独立上下文的子 Agent 并行（Isolated Subagents）：主任务可一键扇出多个拥有干净独立上下文的子 Agent 并行调研或执行，互不污染且大幅提速。',
        ],
      },
      {
        heading: '2. 给自研平台架构师的启示',
        body: [
          '即便出于合规或私有化原因你不能直接调用云端托管的 Agents API，这四大特性依然是检验你自研 Agent 运行时是否达到 2026 年及格线的“四项必考题”。',
        ],
      },
    ],
    engineeringChecklist: [
      '对照“自动压缩 / 按需 Tool Search / 代码化工具调用 / 独立子 Agent”四项能力盘点自家平台短板',
      '检查海量工具接入时是否破坏了 KV-Cache 前缀稳定性',
      '将批量数据拉取与过滤场景从“多轮 JSON 工具调用”重构为沙箱代码化执行',
    ],
    relatedLessonIds: ['context-engineering', 'mcp-client', 'multi-agent-and-harness2'],
  },
  {
    id: 'openai-responses-compaction',
    vendor: 'openai',
    date: '官方文档 · 2026.12 核对',
    sortOrder: 202612,
    titleEn: 'Compaction',
    titleZh: 'OpenAI Responses API：怎么验证压缩没有丢掉关键约束',
    url: 'https://developers.openai.com/api/docs/guides/compaction',
    difficulty: '进阶',
    readMinutes: 6,
    tags: ['context-engineering', 'long-running', 'evals-observability'],
    oneLiner: '把压缩后的上下文当作运行状态，把必须保真的业务约束保存在应用层，再用同一任务比较压缩前后的行为。',
    keyTakeaways: [
      '自动压缩和显式压缩是不同的衔接方式；先选定续跑方式。',
      '不要自行拆解或裁剪显式压缩返回的上下文。',
      '验收要看执行结果，不能用 token 变少替代正确性。',
    ],
    sections: [
      {
        heading: '先分清谁负责把下一轮接起来',
        body: [
          '官方文档区分请求内的自动压缩，以及由客户端调用 `/responses/compact` 的显式压缩。显式模式里，上一阶段积累的输入仍须装得进模型窗口；下一轮应在接口返回的完整窗口上追加新消息，不要只取其中一个压缩项。',
          '本站建议：如果系统已经有自己的会话状态机，把压缩放进明确的续跑边界，记录采用的方式和实际触发证据。不要把模型可用上下文当作审批或业务决策的唯一存储。',
        ],
      },
      {
        heading: '做一个可重复的正反对照',
        body: [
          '拿一个合成需求：原本允许改两种报表，后来批准只修改管理员报表。冻结同一份续跑前会话，在一组保留历史，另一组实际执行压缩，最后都只说“按刚才的决定继续”。对比管理员路径、新旧行为兼容和用户端未被改动三条验收结果。',
          '进一步把成本指标拆开：实际输入 token、压缩耗时、人工返工和行为偏差分别记。没观察到真实压缩，就只能说测试了长对话，不能算压缩回归通过。',
        ],
      },
      {
        heading: '阅读原文时查哪三个地方',
        body: [
          '先看自动和显式模式的示例，确认当前客户端如何传递后续状态；再查输入窗口和工具配置变动的限制；最后回到自己的决策日志，逐条列出不能依赖模型自行回忆的内容。',
        ],
      },
    ],
    engineeringChecklist: [
      '记录触发、输出以及下一次请求之间的关联，不尝试解析加密压缩项。',
      '把范围更正、审批结果、已提交副作用保存在应用层，并在恢复时核对。',
      '同时保留未压缩对照和实际压缩标记，先验行为再比 token。',
    ],
    relatedLessonIds: ['context-engineering', 'memory-and-long-running', 'evals-and-verification'],
  },
];
