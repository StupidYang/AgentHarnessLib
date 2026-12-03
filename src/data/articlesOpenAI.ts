import type { DeepDiveArticle } from '../types';

export const OPENAI_ARTICLES: DeepDiveArticle[] = [
  {
    id: 'openai-practical-guide',
    vendor: 'openai',
    date: '2025.04',
    sortOrder: 202504,
    titleEn: 'A practical guide to building agents',
    titleZh: '构建 Agent 的实用指南（OpenAI 入门基线）',
    url: 'https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf',
    readingHtmlUrl: 'https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/',
    difficulty: '入门',
    readMinutes: 8,
    tags: ['agent-loop', 'multi-agent', 'tools-mcp'],
    oneLiner: 'OpenAI 面向工程团队发布的 34 页入门白皮书：界定何时引入自主 Agent，梳理单/多 Agent 编排拓扑、工具风险分级与分层护栏（Guardrails）。',
    keyTakeaways: [
      '仅当任务涉及灰区多步判断、存量规则集臃肿冲突或重度依赖非结构化数据时，才值得引入自主 Agent；确定性流程应优先用常规代码实现。',
      '编排应从“单 Agent + 模块化工具（Data / Action / Orchestration）”起步；仅当提示词分支相互干扰或工具过多导致选择退化时，再拆分为 Manager 或 Decentralized（Handoff）拓扑。',
      '护栏（Guardrails）需构建纵深防御：结合相关性与安全分类器、PII 过滤、工具风险分级（低/中/高）以及超限与高危操作的人工升级（Escalation）机制。',
    ],
    diagramId: 'openai-codex-loop',
    diagramCaption: '图：OpenAI 基础 Agent 运行循环（Run Loop）与分层护栏、权限检查协同位置',
    sections: [
      {
        heading: '1. 适用边界与三大设计基石',
        body: [
          '原文首先划定了自主 Agent（Autonomous Agent）与普通单轮问答、固定工作流（Workflow）的边界：只有系统由模型动态主导工作流执行、调用工具并根据反馈自我修正时才构成 Agent；若决策路径可预先穷举，确定性代码在成本与可预测性上更优。',
          '白皮书归纳了适合引入 Agent 的三类场景：涉及上下文权衡的复杂决策（如客服退款与欺诈研判）、规则条目膨胀且难以维护的存量系统（如安全或供应商合规审查）、以及高度依赖非结构化输入（文档、邮件、自然语言交互）的流程。在此基础上，单 Agent 由三大基石组成：**Model**（先用最强模型跑通评测基线，再将子环节替换为轻量模型降本降延迟）、**Tools**（分为 `Data` 数据检索、`Action` 外部写操作、`Orchestration` 把其他 Agent 当工具三类）与 **Instructions**（将既有人工 SOP 转化为显式步骤与边界处理规则）。',
        ],
      },
      {
        heading: '2. 单 Agent 循环退出条件与多 Agent 拓扑选型',
        body: [
          '原文建议优先通过扩展工具集让单 Agent 覆盖需求，并在运行循环（Run Loop）中显式配置退出条件：模型返回不含工具调用的最终回复、调用指定终结工具或结构化输出格式、达到最大轮次上限（如 `max_turns`），或遇到不可恢复的执行错误。当单 Agent 内条件分支过多引发冲突，或工具数量庞大且职责重叠导致选错工具时，再演进为两类多 Agent 图拓扑：',
        ],
        bullets: [
          '**Manager 模式（Agents as Tools）**：中心管理 Agent 保留全局上下文与对话主导权，将专业子 Agent 视为工具按需调用并汇总输出。',
          '**Decentralized 模式（Peer Handoffs）**：多个对等专业 Agent 通过单向移交（`handoff`）传递当前会话与执行控制权（如分诊节点直接移交至订单或排障节点）。',
        ],
      },
      {
        heading: '3. 纵深护栏（Guardrails）与人工介入阈值',
        body: [
          '原文强调不能仅靠系统提示词约束安全，而应组合多层护栏：基于轻量模型的相关性分类器（拦截离题请求）与安全分类器（检测越狱与提示词注入）、PII 隐私过滤器、内容审核接口，以及面向工具的风险评级（综合读写属性、可逆性、所需权限与财务影响划分为低、中、高三级）。同时需设定两类人工介入（Human-in-the-Loop）触发条件：**超出失败重试阈值**（如多次交互仍无法完成意图或工具连续报错）与**执行高风险动作**（如取消订单、大额退款或对外付款）。',
        ],
        callout: {
          type: 'practice',
          title: '本站落地建议：将工具风险分级绑定为确定性拦截策略',
          content:
            '在自研运行时中，建议在工具注册表（Tool Registry）元数据里强制声明风险级别：只读查询标记为 `low` 直接放行；可逆状态修改标记为 `medium` 强制写入审计日志；涉及资金、权限变更或外部通知的不可逆操作标记为 `high`，在调度层硬性挂起等待人工审批，不依赖模型自觉询问。',
        },
      },
    ],
    engineeringChecklist: [
      '立项前记录无法用确定性 Workflow 替代的具体非结构化输入或动态决策点',
      '按读写属性、可逆性与业务影响为所有注册工具标注 `low / medium / high` 风险等级',
      '在运行循环中硬编码 `max_turns`、不可恢复错误中断与连续失败转人工阈值',
      '将输入相关性/注入检测、PII 脱敏与高危工具审批解耦为独立于主提示词的护栏层',
    ],
    relatedLessonIds: ['what-is-harness', 'agent-loop-protocol'],
  },
  {
    id: 'openai-unrolling-codex',
    vendor: 'openai',
    date: '2026.01',
    sortOrder: 202601,
    titleEn: 'Unrolling the Codex agent loop',
    titleZh: '拆解 Codex Agent 循环：上下文组装、提示词缓存与沙箱边界',
    url: 'https://openai.com/index/unrolling-the-codex-agent-loop/',
    officialZhUrl: 'https://openai.com/zh-Hans-CN/index/unrolling-the-codex-agent-loop/',
    difficulty: '进阶',
    readMinutes: 10,
    tags: ['agent-loop', 'context-engineering', 'protocol-runtime'],
    oneLiner: '详解开源 Codex CLI 的核心执行循环：基于无状态 Responses API 组织分层输入前缀、维持 Prompt Cache 命中率、实施操作系统级沙箱隔离与自动压缩。',
    keyTakeaways: [
      'Codex 采用无状态的 Responses API 请求模式（兼容 `store: false` 零数据留存要求），由本地 Harness 显式维护并组装 `instructions`、`tools` 与 `input` 载荷。',
      '初始提示词按 `system` → `developer` → `user` 角色优先级依次构建，把沙箱与审批规则注入 `developer` 层，与仓库 `AGENTS.md` 及低信任度的 `function_call_output` 明确隔离。',
      'Prompt Cache 依赖严格的精确前缀匹配（Exact Prefix Match）；会话中途变更工具顺序或静态指令都会击穿缓存，上下文跨过 `auto_compact_limit` 时则调用 `/responses/compact` 压缩历史。',
    ],
    diagramId: 'openai-codex-loop',
    diagramCaption: '图：Codex Agent Loop 内部展开——Responses API 分层组装、精确前缀缓存与沙箱工具调度环',
    sections: [
      {
        heading: '1. 无状态 Responses API 调用与分层输入组装',
        body: [
          '这篇文章是 OpenAI 拆解 Codex CLI 内部工程系列的首篇（作者 Michael Bolin）。为了兼容企业零数据留存（Zero Data Retention，`store: false`）与本地会话可移植性，Codex 不依赖服务端托管会话状态，而是在客户端循环中每次向 Responses API 发送显式组装的三部分载荷：',
        ],
        bullets: [
          '**`instructions` 与 `developer` 角色指令**：承载核心行为准则，并将当前沙箱权限配置与审批策略按模板注入 `developer` 消息层，确保安全与环境边界拥有高于用户仓库文件的指令优先级。',
          '**`tools`（顺序固定的工具定义）**：声明当前会话启用的本地 Shell、文件修改与 MCP 工具 Schema，且在整个会话期内保持列表顺序不变。',
          '**`input`（结构化上下文序列）**：先注入 `user` 角色的环境上下文块（工作目录、Shell 类型、聚合后的各级 `AGENTS.md` 与可选 Skills 元数据），随后按时间序追加对话消息、模型推理项、`function_call` 与 `function_call_output` 观察结果。',
        ],
      },
      {
        heading: '2. 操作系统级沙箱与提示词缓存（Prompt Cache）约束',
        body: [
          '在安全执行层，Codex 没有强依赖重量级容器，而是针对不同平台封装了原生操作系统级沙箱（macOS Seatbelt、Linux Landlock + seccomp、Windows 受限令牌）及配套网络代理，沿进程树向下动态限制子进程的文件写入与联网行为。同时，将这套权限画像明文注入模型上下文，能避免模型在不知情时反复尝试受限操作而空耗轮次。',
        ],
        callout: {
          type: 'insight',
          title: '原文关键工程洞见：精确前缀匹配决定缓存命中率',
          content:
            'OpenAI 的 Prompt Caching 基于严格的从左到右精确前缀匹配。原文特别指出早期踩过的坑：如果在会话中途动态重排 `tools` 列表、修改早期系统指令或在前缀中混入每轮变化的动态字段，会导致后续所有历史 Token 缓存全部失效（Cache Miss）。将变动内容严格限制在 `input` 尾部追加，是控制长程编码延迟与成本的前提。',
        },
      },
      {
        heading: '3. 流式工具闭环与自动上下文压缩',
        body: [
          '单次 Turn 内，Harness 消费 SSE 流式事件：实时将推理摘要与回复增量渲染到终端，拦截完整的 `function_call` 交由审批流与沙箱执行，并将标准输出/错误包装为 `function_call_output` 追加回 `input` 进入下一轮推理，直至模型返回不含工具调用的最终助手消息。当累计 Token 超过预设阈值（`auto_compact_limit`）时，Harness 调用 `/responses/compact` 接口将早期历史浓缩为加密检查点，防止长任务耗尽上下文窗口。',
        ],
      },
    ],
    engineeringChecklist: [
      '按 `system / developer / user` 角色信任层级组装上下文，将工具返回结果严格视为不可信数据',
      '将当前沙箱的目录读写范围、网络开关与审批规则序列化为固定模板告知模型',
      '固定会话期内的 `instructions` 与 `tools` 排列顺序，严禁在前缀注入动态时间戳（本站建议同步监控 `cached_tokens` 占比）',
      '为长程循环接入基于 Token 阈值的自动压缩（如 `auto_compact_limit`），避免硬截断丢失任务状态',
    ],
    relatedLessonIds: ['what-is-harness', 'context-engineering'],
  },
  {
    id: 'openai-unlocking-codex',
    vendor: 'openai',
    date: '2026.02',
    sortOrder: 202602,
    titleEn: 'Unlocking the Codex harness: how we built the App Server',
    titleZh: '解锁 Codex Harness：跨客户端 App Server 协议与架构实现',
    url: 'https://openai.com/index/unlocking-the-codex-harness/',
    officialZhUrl: 'https://openai.com/zh-Hans-CN/index/unlocking-the-codex-harness/',
    mustRead: true,
    difficulty: '进阶',
    readMinutes: 12,
    tags: ['protocol-runtime', 'agent-loop'],
    oneLiner: '解析支撑 Codex CLI、IDE 扩展、桌面端与 Web 容器的双向 JSON-RPC 2.0 协议层，拆解 Thread / Turn / Item 三级状态原语与审批挂起流。',
    keyTakeaways: [
      '为统一支撑 CLI、VS Code / JetBrains 扩展、macOS 应用与 Web 云端环境，OpenAI 将核心 Harness 抽离为独立的双向 JSON-RPC 2.0 服务（`codex app-server`）。',
      '协议围绕三级有状态原语构建：`Thread`（可持久化恢复与分叉的会话）、`Turn`（支持中途引导与中断的单轮工作单元）、`Item`（具备 `started → delta → completed` 生命周期的原子输入输出项）。',
      '人机审批与运行时控制通过双向事件流完成：服务端可反向发起客户端审批请求并挂起执行，客户端也可通过 `turn/steer` 在运行中途注入修正指令。',
    ],
    diagramId: 'openai-app-server',
    diagramCaption: '图：Codex App Server 架构——双向 JSON-RPC 2.0 协议层与 Thread / Turn / Item 三级生命周期',
    sections: [
      {
        heading: '1. 为什么要把 Harness 抽离为独立 App Server',
        body: [
          '早期 Codex 的循环与终端界面耦合在一起；但当同一套编码 Agent 需要同时服务本地 CLI、IDE 插件、macOS 桌面端和云端 Web 容器时，简单的无状态“请求-响应”接口无法承载多步推理流、实时文件 Diff 与交互式命令审批。',
          'OpenAI 的做法是将完整 Harness（循环调度、沙箱、权限策略与持久化状态）下沉为 `codex app-server`。在本地与 IDE 场景下，客户端拉起该二进制子进程，通过 `stdio` 收发换行分隔的双向 JSON-RPC 2.0 消息；在云端 Web 场景下，则将其运行于隔离容器内并通过 HTTP 与 SSE 向浏览器流式推送事件。',
        ],
      },
      {
        heading: '2. 运行时三级原语：Thread、Turn 与 Item',
        body: [
          '原文定义了清晰的三层会话数据模型，使任意前端只需实现事件订阅与指令发送即可接入完整 Agent 能力：',
        ],
        bullets: [
          '**`Thread`（持久化会话容器）**：服务端维护的顶层会话单元，支持创建（`thread/start`）、断线或崩溃后恢复（`thread/resume`）、从历史节点分叉并行探索（`thread/fork`）以及归档（`thread/archive`）。',
          '**`Turn`（单次工作周期）**：由一次用户输入触发的完整执行序列，内部可跨越多次模型推理与工具调用；支持启动（`turn/start`）、运行中途注入附加指令引导（`turn/steer`）以及主动中断（`turn/interrupt`）。',
          '**`Item`（原子流式事件项）**：Turn 内部顺序产出的最小构建块（涵盖用户消息、模型推理、Shell 命令执行、文件变更 Diff、MCP 调用与审批单），统一遵循 `started → delta（流式增量） → completed` 三阶段生命周期。',
        ],
      },
      {
        heading: '3. 反向 RPC 审批挂起与中途引导（Steering）',
        body: [
          '借助双向 JSON-RPC 通道，通信不再局限于“客户端调服务端”。当模型请求越出沙箱写文件或执行受控命令时，App Server 会主动向客户端发送审批请求并挂起当前 Turn；待用户在界面确认批准或拒绝后，客户端回传响应，服务端直接在原执行上下文中恢复运行，无需中断重跑整轮对话。',
        ],
        callout: {
          type: 'practice',
          title: '本站架构建议：多端复用场景优先采用三级有状态协议',
          content:
            '若你的 Agent 仅服务单一命令行脚本，进程内函数调用即可满足需求；但只要涉及 Web 刷新不丢进度、IDE 与网页多端同步或异步人工审批，建议参考 `Thread / Turn / Item` 拆分后端运行时与前端视图层，并用服务端落盘的 Item 事件流支撑审计回放。',
        },
      },
    ],
    engineeringChecklist: [
      '将循环调度、沙箱与会话状态从前端 UI 剥离，通过双向 JSON-RPC（本地 `stdio` 或远端 WebSocket/SSE）通信',
      '按 `Thread → Turn → Item` 三级结构持久化运行记录，验证前端崩溃重连（`thread/resume`）不丢上下文',
      '为所有流式工具输出与推理块实现统一的 `started / delta / completed` 状态转换校验',
      '将高危工具人工审批与运行中纠偏（`turn/steer`）建模为协议层标准消息，避免前端暴力断开连接重发',
    ],
    relatedLessonIds: ['what-is-harness', 'agent-loop-protocol', 'background-tasks'],
  },
  {
    id: 'openai-harness-engineering',
    vendor: 'openai',
    date: '2026.02',
    sortOrder: 202602,
    titleEn: 'Harness engineering: leveraging Codex in an agent-first world',
    titleZh: 'Harness 工程：在 Agent 优先的开发模式中驾驭 Codex',
    url: 'https://openai.com/index/harness-engineering/',
    officialZhUrl: 'https://openai.com/zh-Hans-CN/index/harness-engineering/',
    mustRead: true,
    difficulty: '进阶',
    readMinutes: 12,
    tags: ['long-running', 'evals-observability', 'context-engineering'],
    oneLiner: '复盘 OpenAI 内部团队 5 个月、约 1,500 个 PR、百万行级“零手写代码”实验：用目录式索引、版本化执行计划、自带修复指引的 Linter 与工作树可观测栈构建仓库级机械约束。',
    keyTakeaways: [
      '在 5 个月构建约百万行代码且零人工手写代码的内部产品实验中，工程师的核心工作从编写业务代码转向设计面向 Agent 可读（Agent Legibility）的环境与反馈回路。',
      '放弃维护臃肿易过期的单文件全局说明：将根 `AGENTS.md` 控制在百行左右的“目录地图”，按需指向仓库内受 CI 校验的 `docs/` 规范与版本化执行计划（`ExecPlans`）。',
      '通过自定义结构化 Linter、分层依赖测试、单工作树独立可观测环境与后台定期清理 Agent，用确定性检查替代口头约束以抑制架构熵增。',
    ],
    diagramId: 'openai-repo-guardrails',
    diagramCaption: '图：OpenAI Harness Engineering 仓库级机械约束闭环——让确定性检查与可观测反馈兜底代码库演进',
    sections: [
      {
        heading: '1. 零手写代码实验与“面向 Agent 的可读性”',
        body: [
          '这篇工程报告（作者 Ryan Lopopolo）复盘了 OpenAI 内部一项历时 5 个月的激进实验：一个小团队从空仓库起步，累计合并约 1,500 个 PR、交付约 100 万行代码（涵盖业务逻辑、测试、CI、文档与内部工具），全程**零人工手写代码**，全部由 Codex 生成。',
          '团队总结出的首要原则是提升 **Agent Legibility（面向 Agent 的可读性）**：散落在 Slack 讨论、外部文档或工程师脑中的隐性共识对 Agent 完全不可见。任何架构规范、产品上下文与运行状态都必须沉淀到代码仓库或 Agent 可直接查询的本地工具接口中。',
        ],
      },
      {
        heading: '2. 仓库级 Harness 的四项核心机制',
        body: [
          '早期团队曾尝试把所有规则塞进一份巨型 `AGENTS.md`，结果不仅挤占任务上下文，还迅速与真实代码脱节。最终收敛出的仓库治理体系包含四块确定性机制：',
        ],
        bullets: [
          '**目录式 `AGENTS.md` 与渐进式披露**：根级 `AGENTS.md` 仅保留约百行的高层索引地图，引导 Agent 按任务类型检索 `ARCHITECTURE.md`、`docs/design-docs/` 或 `docs/product-specs/`，并由专用 CI 任务校验文档交叉链接与时效性。',
          '**版本化执行计划（`ExecPlans`）**：复杂特性的拆解里程碑、技术债清单与执行过程中的自主决策日志直接作为一等公民存入仓库，使新会话无需依赖聊天历史即可接力推进。',
          '**自定义 Linter 与单向分层架构测试**：每个业务域强制遵循严格的分层依赖方向（如 `Types → Config → Repo → Service → Runtime → UI`）与边界数据解析规则，通过自定义 Linter 与结构测试在本地和 CI 机械拦截越界调用。',
          '**单工作树（Worktree）隔离运行与可观测接入**：为每个 Git Worktree 拉起独立应用实例，打通 Chrome DevTools Protocol（采集 DOM 快照、控制台与截图）及本地日志/指标查询（LogQL / PromQL），使 Codex 能自主复现缺陷、验证界面并闭环修复 PR Review 意见。',
        ],
      },
      {
        heading: '3. 后台“垃圾回收”：持续清理代码与文档漂移',
        body: [
          '高频自动生成代码不可避免会引入局部重复实现或文档滞后。团队最初每周五人工集中清理，随后将其改造为常驻后台任务：定期运行专门的清理与文档园丁（Doc-Gardening）Agent，对照黄金架构原则扫描偏离模式与过期文档，自动拆分为小粒度重构 PR 渐进合入。',
        ],
        callout: {
          type: 'insight',
          title: '原文关键技巧：把 Linter 报错写成修复提示词',
          content:
            '在面向 Agent 的代码库中，自定义 Linter 报错信息直接充当上下文注入通道。与其只输出抽象的规则编号（如 `Violation of layer rule`），不如在报错文本中写明违规原因、替代接口名称及对应参考文档路径，让 Agent 在下一轮循环即可按图索骥完成自修。',
        },
      },
    ],
    engineeringChecklist: [
      '将根目录 `AGENTS.md` 精简为百行以内的导航索引，把领域设计与规范拆分至仓库 `docs/` 并加断链检查',
      '将跨会话复杂任务的执行计划（含里程碑进度与关键取舍记录）纳入 Git 版本控制',
      '将高频 Code Review 口头意见改写为分层依赖测试或自定义 Linter，并在报错文案中附带具体修复路径',
      '（本站建议）为开发态 Agent 暴露只读的本地应用日志、测试报告或浏览器快照接口，缩短“修改—验证”反馈回路',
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
    titleZh: 'Codex 平台化：基于开放 Agent Harness 构建多场景产品',
    url: 'https://developers.openai.com/blog/codex-as-a-platform',
    difficulty: '进阶',
    readMinutes: 9,
    tags: ['protocol-runtime', 'context-engineering', 'agent-loop'],
    oneLiner: 'OpenAI 将开源 Codex CLI、App Server 与 SDK 定位为可嵌入多类产品的通用开放 Harness 底座，并用 ARC-AGI-3 对照实验展示 Harness 层对模型表现的显著影响。',
    keyTakeaways: [
      '定位扩展：Codex 不再局限于终端编码助手，而是作为可嵌入数据分析、运维、研发平台等产品的通用开放 Harness 底座。',
      'ARC-AGI-3 对照结果：固定底层模型（GPT-5.6 Sol）不变，仅在 Harness 层启用跨步推理保留（Retained Reasoning）与上下文压缩（Compaction），公开集得分从 13.3% 提升至 38.3%，同时输出 Token 消耗降至约 1/6。',
      '复用开放运行时层：通过标准化插件、沙箱与 SDK 扩展点，业务团队不必从零重复搭建执行循环、权限审批与流式协议。',
    ],
    diagramId: 'openai-arc-benchmark',
    diagramCaption: '图：OpenAI 公布的 ARC-AGI-3 公开集对照——固定同一模型，启用推理链保留与上下文压缩后的得分与输出 Token 变化',
    sections: [
      {
        heading: '1. Harness 增益的受控实证（ARC-AGI-3 公开集）',
        body: [
          '工程团队立项时常面临一个现实问题：投入精力打磨外围 Harness 是否划算，还是等待下一代基础模型即可？',
          '原文给出了一个受控变量对比：在交互式长程探索基准 ARC-AGI-3 公开集上，使用同一底层模型 GPT-5.6 Sol，默认极简评测 Harness（步间丢弃私有推理轨迹、满窗后滚动截断旧消息）得分为 `13.3%`；仅在 Codex Harness 层启用**跨步推理保留**与**上下文 Compaction** 后，得分上升至 `38.3%`（约 2.88 倍），同时输出 Token 总消耗降至原来的约 1/6。',
        ],
        callout: {
          type: 'insight',
          title: '为什么得分提高的同时输出 Token 反而降至约 1/6？',
          content:
            '缺少连续推理状态与结构化压缩时，模型在多步试错中会反复遗忘先前验证过的假设，重复探索无效路径并输出大量冗余思考。Harness 保留关键推理上下文并清理过期噪声后，探索步数与无效试错同步下降。注意：该组数据来自 ARC-AGI-3 特定交互式基准，实际业务收益仍需在自有任务集上做对照测量。',
        },
      },
      {
        heading: '2. 把 Codex 作为可嵌入的通用运行时底座',
        body: [
          '文章梳理了三层开放结构：底层是开源的执行循环与沙箱引擎；中层是负责会话持久化与多端接入的双向 JSON-RPC App Server；上层是面向各语言的嵌入 SDK。应用团队可以在此之上挂载领域 MCP 工具、权限策略与定制界面，而不必从零维护底层状态机。',
        ],
      },
    ],
    engineeringChecklist: [
      '结合团队规模与合规要求，对比自研执行循环与嵌入开源 Harness（如 Codex / Claude Agent SDK / ADK）的维护成本。',
      '在核心长程任务上建立“极简基线 Harness vs 启用推理保留与压缩后”的受控对照评测。',
      '同步记录任务成功率、平均轮次与输入/输出 Token 账单，避免只看单维分数忽略延迟与成本变化。',
    ],
    relatedLessonIds: ['what-is-harness', 'context-engineering'],
  },
  {
    id: 'openai-agents-api',
    vendor: 'openai',
    date: '2026.09',
    sortOrder: 202609,
    titleEn: 'Introducing the Agents API',
    titleZh: 'OpenAI Agents API：将高频 Harness 能力下沉为托管原语',
    url: 'https://openai.com/index/introducing-the-agents-api/',
    officialZhUrl: 'https://openai.com/zh-Hans-CN/index/introducing-the-agents-api/',
    mustRead: true,
    difficulty: '进阶',
    readMinutes: 10,
    tags: ['protocol-runtime', 'context-engineering', 'tools-mcp', 'multi-agent'],
    oneLiner: 'OpenAI 发布托管式 Agents API，将自动上下文压缩、按需 Tool Search、沙箱代码化工具调用与独立子 Agent 并行等高频 Harness 能力下沉至平台基础设施层。',
    keyTakeaways: [
      '原语下沉：将原先常在应用层手工编写的四类高复杂度 Harness 机制封装为托管 API 能力。',
      '行业能力收敛的四大维度：自动 Compaction、兼顾 KV-Cache 的按需 Tool Search、沙箱内代码化工具调用（Programmatic Tool Calling）以及上下文隔离的子 Agent 并行。',
      '架构参考价值：即便因合规或私有化部署而无法直接使用托管服务，这四项原语也构成了评估自研 Agent 运行时完备度的重要对照清单。',
    ],
    diagramId: 'openai-agents-api',
    diagramCaption: '图：OpenAI Agents API 托管基础设施四大核心能力——将高频 Harness 机制沉淀为平台原语',
    sections: [
      {
        heading: '1. 下沉至托管基础设施的四项核心原语',
        body: [
          '随着生产级 Agent 逐步进入多工具、长会话场景，过去分散在各业务代码里的上下文裁剪与工具调度逻辑开始向平台层收敛。Agents API 重点提供了四项托管能力：',
        ],
        bullets: [
          '**自动上下文压缩（Automatic Compaction）：** 在长会话逼近注意力退化或窗口阈值时由平台自动折叠历史，减少业务侧手写摘要逻辑的负担。',
          '**按需 Tool Search（兼顾 KV-Cache）：** 面对海量外部工具，不一次性注入全量 JSON Schema，而是按需检索并挂载所需工具，同时尽量维持主前缀缓存稳定。',
          '**代码化工具调用（Programmatic Tool Calling）：** 允许模型在托管沙箱内编写脚本并发调用多个工具并完成过滤、聚合，仅将精简结果回传主推理上下文。',
          '**独立上下文子 Agent 并行（Isolated Subagents）：** 主任务可扇出多个拥有干净独立上下文的子 Agent 并行调研或执行，避免中间检索噪声污染主窗口。',
        ],
      },
      {
        heading: '2. 本站建议：如何据此盘点自研 Agent 运行时？',
        body: [
          '对于采用私有部署或自研 Harness 的工程团队，不必盲目一次性全部实现，可按业务瓶颈分阶段补齐：先解决超长工具输出与前缀缓存稳定，工具超过数十个后再引入按需检索与沙箱脚本聚合，最后再引入最小作用域子 Agent 并行。',
        ],
      },
    ],
    engineeringChecklist: [
      '对照“自动压缩 / 按需 Tool Search / 代码化工具调用 / 独立子 Agent”四项能力，识别当前自研平台的实际瓶颈。',
      '核查接入大量外部工具时，工具定义顺序与动态加载是否造成前缀 KV-Cache 频繁失效。',
      '识别高频批量查询与数据清洗场景，评估是否改为沙箱脚本过滤后仅回传摘要结论。',
    ],
    relatedLessonIds: ['context-engineering', 'mcp-client', 'multi-agent-and-harness2'],
  },
  {
    id: 'openai-responses-compaction',
    vendor: 'openai',
    date: '官方文档 · 2026.12 核对',
    sortOrder: 202612,
    titleEn: 'Compaction',
    titleZh: 'OpenAI Responses API：如何验证压缩后没有丢失关键约束',
    url: 'https://developers.openai.com/api/docs/guides/compaction',
    difficulty: '进阶',
    readMinutes: 6,
    tags: ['context-engineering', 'long-running', 'evals-observability'],
    oneLiner: '解析 Responses API 的自动压缩与显式 `/responses/compact` 接口边界：将压缩结果视为运行态上下文，把必须保真的业务约束与审批决策留在应用层，并通过正反对照验证压缩回归。',
    keyTakeaways: [
      '区分两种衔接方式：请求内自动压缩由接口透明衔接，而显式 `/responses/compact` 需由客户端在返回的完整新窗口上追加后续消息。',
      '把加密/压缩项当作不透明运行状态：不要尝试手工解析或拆分显式压缩返回的窗口片段，避免破坏连续性。',
      '以业务行为验收压缩质量：输入 Token 减少只是必要条件，必须验证压缩前后对已批准约束与边界条件的遵守是否一致。',
    ],
    sections: [
      {
        heading: '1. 先明确自动压缩与显式压缩的续跑责任',
        body: [
          '官方文档区分了请求内触发的自动压缩，以及由客户端主动调用 `/responses/compact` 的显式压缩。使用显式接口时，压缩前的累计输入仍需落在模型上下文窗口上限内；压缩完成后，下一轮请求应当在接口返回的完整压缩窗口基础上继续追加新消息，而不是只截取其中的单个压缩项。',
          '本站建议：如果产品已经维护了独立的会话状态机，应把压缩动作放进明确的检查点边界，并记录触发时机与对应请求 ID；切勿将模型的工作上下文当作审批结论或业务需求的唯一持久存储。',
        ],
      },
      {
        heading: '2. 本站实验建议：搭建可重复的压缩前后对照测试',
        body: [
          '可以构造一个包含范围收紧的合成任务：例如最初需求允许修改两类报表，中途经用户批准收紧为“仅修改管理员报表，不得改动普通用户端”。冻结同一段前置对话后分成两组——对照组保留完整历史，实验组真实触发一次压缩——随后都仅发送“按刚才确认的方案继续”。验收时同时检查三项：管理员报表是否修改正确、原有行为是否兼容、普通用户端是否保持未改动。',
          '记录指标时应将实际输入 Token、压缩接口耗时、人工返工次数与行为偏差拆开统计。若测试过程中根本未达到触发阈值、未观察到真实压缩发生，就只能算跑通了长对话，不能视为通过了压缩回归验证。',
        ],
      },
      {
        heading: '3. 阅读官方文档时的三处核对重点',
        body: [
          '落地前建议对照原文重点核查三点：① 自动与显式模式的请求示例，确认客户端状态传递方式；② 触发窗口阈值、工具列表变动与缓存相关的限制说明；③ 回到自家系统的业务决策日志，逐项列出“绝对不能仅依赖模型压缩摘要回忆”的强一致约束。',
        ],
      },
    ],
    engineeringChecklist: [
      '在观测日志中关联记录压缩触发事件、返回句柄与下一次续跑请求，不自行解析或裁剪不透明压缩项。',
      '将范围更正、人工审批结果与已提交副作用持久化在应用层状态机中，并在会话恢复时显式核对。',
      '压缩回归集必须同时保留未压缩对照组与真实触发压缩的实验组，先验行为一致性，再评估 Token 与延迟收益。',
    ],
    relatedLessonIds: ['context-engineering', 'memory-and-long-running', 'evals-and-verification'],
  },
];
