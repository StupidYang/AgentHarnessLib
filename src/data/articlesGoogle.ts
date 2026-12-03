import type { DeepDiveArticle } from '../types';

export const GOOGLE_ARTICLES: DeepDiveArticle[] = [
  {
    id: 'google-adk-launch',
    vendor: 'google',
    date: '2025.04',
    sortOrder: 202504,
    titleEn: 'Agent Development Kit (ADK): Easy to build multi-agent applications',
    titleZh: 'Google Agent Development Kit (ADK)：开源多 Agent 运行时框架',
    url: 'https://developers.googleblog.com/en/agent-development-kit-easy-to-build-multi-agent-applications/',
    difficulty: '入门',
    readMinutes: 9,
    tags: ['multi-agent', 'protocol-runtime', 'evals-observability'],
    oneLiner: 'Google 开源的多 Agent 运行时框架（支持 Python / Java），提供分层编排、结构化状态管理、双向音视频流以及内置路径与结果评估体系。',
    keyTakeaways: [
      '采用代码优先（Code-first）的工程化范式，把多 Agent 应用当作可测试、可版本控制的标准软件来构建。',
      '同时内置确定性编排原语（Sequential / Parallel / Loop Agent）与 LLM 自主路由，兼顾可控性与灵活性。',
      '原生支持双向低延迟音视频流（Live API）以及内置的轨迹（Trajectory）与最终结果双维度评估工具。',
    ],
    diagramId: 'google-adk-compiled-view',
    diagramCaption: '图：Google ADK 运行时分层架构——编排原语、状态与工件服务、内置评估与部署解耦',
    sections: [
      {
        heading: '1. 为什么 Google 要从系统工程视角做 ADK？',
        body: [
          'ADK 是 Google 内部多款旗舰产品（包括 Agentspace 等）背后同一套运行时理念的开源版本。与早期偏重原型演示的链式框架不同，ADK 从第一天起就瞄准生产多 Agent 系统：原生支持 Python 与 Java 两大企业主力语言，把编排逻辑、会话状态、工具插件与评估体系做成清晰的模块化接口。',
        ],
      },
      {
        heading: '2. 确定性组合 + 自主委派的混合编排',
        body: [
          'ADK 提供了两类一等公民：一类是确定性的 Workflow Agents（顺序、并行、循环），保证主干流程严格可控；另一类是 LLM-driven Agents，负责动态规划和按能力描述自动将子任务路由给下级专家 Agent。',
        ],
      },
      {
        heading: '3. 内置路径评估（Trajectory Evaluation）',
        body: [
          'ADK 把评估直接集成进 CLI 和开发闭环，不仅比对最终回复是否正确，还支持校验 Agent 在执行过程中的工具调用路径（Trajectory）是否合理，让开发者像跑单元测试一样跑 Agent 回归测试。',
        ],
      },
    ],
    engineeringChecklist: [
      '用 Sequential / Parallel / Loop 等确定性外壳包裹自主 LLM Agent，收敛不可控范围',
      '同时对最终答案与工具调用轨迹（Trajectory）建立自动化单元测试',
      '利用框架自带的状态与工件服务接口，避免把会话状态散落在内存全局变量里',
    ],
    relatedLessonIds: ['agent-loop-protocol', 'multi-agent-and-harness2'],
  },
  {
    id: 'google-adk-context-architecture',
    vendor: 'google',
    date: '2025.12',
    sortOrder: 202512,
    titleEn: 'Architecting efficient context-aware multi-agent framework for production',
    titleZh: '构建生产级高效上下文感知多 Agent 框架（编译器视角神作）',
    url: 'https://developers.googleblog.com/architecting-efficient-context-aware-multi-agent-framework-for-production/',
    mustRead: true,
    difficulty: '专家',
    readMinutes: 14,
    tags: ['context-engineering', 'multi-agent', 'protocol-runtime'],
    oneLiner: '最硬核的系统架构文章：把上下文工程当成“编译器 + 存储系统”设计，彻底解耦持久化存储与单次编译视图，锁死稳定前缀保 KV-Cache。',
    keyTakeaways: [
      '核心思想“存储与视图分离”：Sessions 是不可变、可审计的持久化事件存储；Working Context 是每次调用 LLM 前通过有序 Processor 管道动态编译出的轻量视图。',
      '强制分区上下文布局以最大化硬件级 KV-Cache 命中：系统指令、静态工具定义与不变背景放“稳定前缀”；近期对话、动态状态放“动态后缀”。',
      '大对象走 Artifact 句柄化（按需加载、用完即卸）；多 Agent 委派默认最小化作用域（Scoped Handoff），严防父历史污染子 Agent。',
    ],
    diagramId: 'google-adk-compiled-view',
    diagramCaption: '图：Google ADK 上下文编译器架构——Sessions 存储 → Processor 管道 → 稳定前缀（KV-Cache）+ 动态后缀 + Artifact 卸载',
    sections: [
      {
        heading: '1. 上下文不是字符串拼接，而是一次“编译过程”',
        body: [
          '这篇文章把上下文工程从“手艺活”提升到了真正的计算机系统架构高度。Google 团队指出：绝大多数 Agent 框架把“历史存储”和“模型输入”混为一谈（直接把同一个 `messages` 列表不断塞给模型），导致裁剪历史会丢审计、不裁剪又爆窗口且击穿缓存。',
          'ADK 的解法如同数据库里的“基表 vs 视图”：底层 Sessions 完整保留所有原始事件；每次推理前，Context Compiler 运行一条有序、可观测的 Processor 管道（过滤、裁剪、摘要、注入记忆、装配前缀），编译出本次专用的 Working Context。',
        ],
      },
      {
        heading: '2. 硬件级 KV-Cache 优化：稳定前缀 vs 动态后缀',
        body: [
          '在大规模生产环境中，KV-Cache 命中率直接决定 TTFT（首字延迟）与推理账单。ADK 强制规定：绝不在前缀中混入高频变化数据（如实时时间戳、动态增删的临时笔记）；任何变化量一律后置到动态后缀中，让前缀在多轮调用甚至多请求之间保持字节级稳定。',
        ],
      },
      {
        heading: '3. 大对象 Artifact 卸载与多 Agent 作用域隔离',
        body: [
          '针对生产中最容易失控的两个内存黑洞，文章给出了教科书级方案：',
        ],
        bullets: [
          'Artifact（外部工件）按需加载：几 MB 的 CSV、PDF、代码仓库快照绝不常驻上下文，而是存为带版本号的 Artifact，只在当前轮需要查阅时加载进视图，用完下一轮立刻卸载。',
          '最小作用域委派（Scoped Context）：当父 Agent 把子任务派给子 Agent 时，默认不传递父会话冗长的历史对话，只传递精简的任务目标与必要的 Artifact 引用，从根源上杜绝“上下文污染”和 Token 指数级爆炸。',
        ],
        callout: {
          type: 'practice',
          title: '自研平台必抄作业',
          content:
            '把你项目里的 `messages[]` 改造成 `EventStore (持久层)` + `ContextPipeline (编译视图层)`，并给每个 Processor 加上耗时与 Token 变化监控。这是迈向生产级 Agent 平台最关键的一步。',
        },
      },
    ],
    engineeringChecklist: [
      '将持久化会话事件流（Sessions）与单次推理上下文（Working Context）彻底解耦',
      '用有序 Processor 管道实现上下文变换，并记录每步变换前后的 Token 数',
      '强制划分稳定前缀（锁死 KV-Cache）与动态后缀，严禁在前缀插时间戳等易变字段',
      '大文件/长日志走 Artifact 引用按需加载、用完即卸；多 Agent 委派默认最小作用域',
    ],
    relatedLessonIds: ['context-engineering', 'multi-agent-and-harness2'],
  },
  {
    id: 'google-cloud-whitepapers',
    vendor: 'google',
    date: '2025.11 / 2026.09 更新',
    sortOrder: 202609,
    titleEn: '5-Day AI Agents Intensive Course & Production-Ready Whitepapers',
    titleZh: 'Google Cloud 生产级 AI Agents 五大白皮书合集（四本 Harness 核心精讲）',
    url: 'https://cloud.google.com/blog/products/ai-machine-learning/a-devs-guide-to-production-ready-ai-agents',
    extraUrl: { label: 'Kaggle 5-Day 实战课程', url: 'https://www.kaggle.com/learn-guide/5-day-agents' },
    difficulty: '进阶',
    readMinutes: 13,
    tags: ['tools-mcp', 'memory', 'evals-observability', 'multi-agent'],
    oneLiner: 'Google Cloud 官方出品的五本生产级白皮书体系（2026.09 更新），系统打通异步 MCP、Sessions/Memory 三级作用域、质量评测与 A2A 生产部署。',
    keyTakeaways: [
      '《Tools & MCP》：系统梳理工具抽象规范、长耗时异步操作（Long-Running Operations）以及企业 MCP 安全治理。',
      '《Context Engineering: Sessions & Memory》：严格解耦 RAG（世界事实）与 Memory（用户与经验认知），提出 User / Session / Application 三级记忆作用域与后台异步递归摘要。',
      '《Agent Quality》与《Prototype to Production》：补全 OpenTelemetry Trace 可观测性、系统化评测与基于 A2A 协议的跨框架托管部署。',
    ],
    diagramId: 'google-cloud-memory-scopes',
    diagramCaption: '图：Google Cloud 白皮书核心体系——RAG 与 Memory 职责解耦 + User / Session / Application 三级作用域',
    sections: [
      {
        heading: '1. 白皮书一：Agent Tools & Interoperability with MCP',
        body: [
          '重点解决企业接入真实业务系统时的硬骨头：当一个工具不是 100ms 返回，而是要跑 5 分钟（如触发大数据任务、等待人工审批或调用慢速外部工单）时，如何通过异步任务句柄、状态轮询/回调机制优雅处理 Long-Running Operations，而不把整个推理线程卡死。',
        ],
      },
      {
        heading: '2. 白皮书二：Context Engineering — Sessions & Memory',
        body: [
          '这是全系列中与 Harness 结合最紧密的一本。它把“记忆”拆解得清清楚楚：',
        ],
        bullets: [
          '会话事件流与异步递归压缩：会话历史按事件流追加，后台异步执行递归摘要压缩，不阻塞用户前台响应延迟。',
          'RAG vs Memory 解耦：RAG 负责检索客观、共享、相对静态的世界知识（产品手册、代码库、法规）；Memory 负责沉淀动态演化、个性化或组织级的交互经验与偏好。',
          '三级记忆作用域：Session 级（单次任务工作态）、User 级（跨会话个人偏好与习惯）、Application 级（全应用共享的组织知识与排障经验）。',
        ],
      },
      {
        heading: '3. 白皮书三 & 四：Agent Quality 与 Prototype to Production',
        body: [
          '《Agent Quality》强调把传统分布式系统的可观测性（Logs / Metrics / OpenTelemetry Traces）完整搬到 Agent 运行时，做到每一次推理和工具调用都可追踪、可归因、可量化评估。',
          '《Prototype to Production》则聚焦“最后一公里”：如何用 A2A（Agent-to-Agent）协议打通不同框架构建的异构 Agent，并结合灰度发布、安全网关与托管运行时把原型真正推上生产。',
        ],
      },
    ],
    engineeringChecklist: [
      '为耗时超过数秒的工具设计异步任务状态机，而非同步长连接死等',
      '在系统设计中明确分离 RAG 知识库与 User / Session / Application 三级记忆存储',
      '接入 OpenTelemetry 标准 Trace，统一监控模型耗时、工具成功率与 Token 分布',
      '跨团队多 Agent 协作优先采用标准契约（如 A2A + MCP），避免点对点私有耦合',
    ],
    relatedLessonIds: ['tools-and-mcp', 'memory-and-long-running', 'multi-agent-and-harness2'],
  },
  {
    id: 'google-harness2',
    vendor: 'google',
    date: '2026.10',
    sortOrder: 202610,
    titleEn: 'Harness²: Recursive Agent Harnessing for an Open World',
    titleZh: 'Harness²：面向开放世界的递归 Agent Harness 自动演进',
    url: 'https://arxiv.org/abs/2610.14224',
    readingHtmlUrl: 'https://arxiv.org/html/2610.14224v1',
    extraUrl: { label: 'GitHub 开源仓库', url: 'https://github.com/google-research/harness2' },
    mustRead: true,
    difficulty: '专家',
    readMinutes: 13,
    tags: ['auto-evolution', 'agent-loop', 'memory'],
    oneLiner: '2026 年底最前沿的自动 Harness 优化研究：将模型外围抽象为 8 大可编辑组件，在无标准答案的开放世界中通过 Propose-Probe-Compose 递归自改写。',
    keyTakeaways: [
      '首次把“手写 Harness”系统化升级为“可递归自动优化的元架构（Meta-Harness）”：开源仓库直接支持挂载 OpenCode 与 Codex 跑真实实验。',
      '提出外围 Harness 的 8 大标准可编辑组件：System Prompt、Guardrails、Memory、Tool Guidance、Subagents、Skills、Scripts、Plugins。',
      '在没有 Ground-Truth 标准答案的开放世界任务里，通过 Propose（提议改写）→ Probe（探针验证）→ Compose（择优组合）的并行/串行递归循环持续演进，并将有效经验跨任务沉淀。',
    ],
    diagramId: 'google-harness2-loop',
    diagramCaption: '图：Google Research Harness² 架构——8 大可编辑组件 + Propose → Probe → Compose 开放世界递归演进环',
    sections: [
      {
        heading: '1. 为什么传统自动 Prompt 优化（DSPy 等）不够用了？',
        body: [
          '过去的自动化优化研究主要集中在两个狭窄前提下：一是只改一小段 Prompt，二是在有明确标准答案（Ground Truth）的封闭数据集上刷分。',
          '但在真实开放世界（如复杂软件工程、科研探索、企业运维）中，决定成败的远远不只是 Prompt——而是整套外围 Harness；而且很多开放任务根本没有现成的标准答案可以打分！Harness² 正是为了攻克这一前沿难题而生。',
        ],
      },
      {
        heading: '2. 把外围 Harness 抽象为 8 个可编辑组件',
        body: [
          'Harness² 给整个行业提供了一份极具指导意义的“Harness 标准组件清单”，证明任何复杂 Agent 外壳都可以被拆解为以下 8 个独立演进单元：',
        ],
        bullets: [
          'System Prompt（核心指令与角色原则）与 Guardrails（安全与行为护栏）',
          'Memory（跨任务经验记忆）与 Tool Guidance（工具使用策略与防呆说明）',
          'Subagents（专职子代理配置）与 Skills（结构化领域工作流技能）',
          'Scripts（确定性辅助脚本）与 Plugins（外部能力扩展插件）',
        ],
      },
      {
        heading: '3. Propose → Probe → Compose 递归演进循环',
        body: [
          '面对无标准答案的开放任务，Harness² 不靠一次性猜中，而是驱动元循环：先基于当前执行失败或瓶颈提出多路 Harness 组件改写假设（Propose）；接着通过受控探针任务与多维度代理信号检验改写是否真正提升稳健性与效率（Probe）；最后将经过验证的局部优胜改动组合成新版 Harness 并跨任务沉淀（Compose）。',
        ],
        callout: {
          type: 'insight',
          title: '给今天工程师的立即可落地启发',
          content:
            '即便你现在还不准备上全自动递归优化，也应该立刻按这 8 个维度把自家项目的 Harness 配置显式模块化、文件化和版本化。只要结构清晰了，未来随时可以接入自动化 Eval 与 Harness² 演进引擎！',
        },
      },
    ],
    engineeringChecklist: [
      '对照 8 大组件清单（Prompt/Guardrails/Memory/Tool Guidance/Subagents/Skills/Scripts/Plugins）梳理自家项目结构',
      '将原本硬编码在业务逻辑里的 Harness 规则抽离为独立可版本控制的声明式组件',
      '在 GitHub 试用 google-research/harness2，结合 Codex 或 OpenCode 体验开放任务自动优化',
    ],
    relatedLessonIds: ['multi-agent-and-harness2', 'what-is-harness'],
  },
  {
    id: 'google-adk-conversational-context',
    vendor: 'google',
    date: '2026.06',
    sortOrder: 202606,
    titleEn: 'Conversational Context: Session, State, and Memory',
    titleZh: 'Google ADK：会话、状态与记忆',
    url: 'https://adk.dev/sessions/',
    licensedTranslation: {
      sourceUrl: 'https://github.com/google/adk-docs/blob/ab05846d29bb7c0b72e52f96e4daccd365eb2695/docs/sessions/index.md',
      credit: '原作：Google Agent Development Kit 文档贡献者。本站依据所链接版本翻译为简体中文，并将原版语言徽章改为文字。此译文不是 Google 官方中文版。',
      licenseName: 'Apache License 2.0',
      licenseFile: 'licenses/google-adk-docs-apache-2.0.txt',
    },
    difficulty: '入门',
    readMinutes: 5,
    tags: ['memory', 'context-engineering', 'protocol-runtime'],
    oneLiner: '用一页官方文档分清聊天记录、当前会话的工作数据，以及供其他会话检索的长期信息。',
    keyTakeaways: ['先为每类数据定作用域，再选存储介质。', '审计事件历史与当前状态不是一回事。', '验证持久性时不要用进程内实现代替真实存储。'],
    sections: [
      {
        heading: '会话上下文',
        body: [
          'ADK 支持：Python、TypeScript、Go、Java、Kotlin（v0.1.0）。',
          '要让多轮对话有意义，Agent 必须理解上下文。就像人一样，它需要记得之前说过什么、做过什么，才能把对话接下去，避免重复。Agent Development Kit（ADK）通过 `Session`、`State` 和 `Memory` 提供了结构化的上下文管理方式。',
        ],
      },
      {
        heading: '核心概念',
        body: ['你与 Agent 的不同对话可以看作彼此独立的**会话线程**，它们也可能用到**长期积累的知识**。'],
        bullets: [
          '**1. `Session`：当前会话线程。** 它表示用户与你的 Agent 系统之间一段持续进行的独立交互。它按时间顺序保存这次交互中的消息与 Agent 的动作，这些记录称为 `Events`。`Session` 也能保存只在这段对话期间有用的临时数据，即 `State`。',
          '**2. `State`（`session.state`）：当前对话中的数据。** 这类数据保存在某个 `Session` 中，用来管理仅与当前活跃会话线程相关的信息。例如，在这次聊天中加入购物车的商品，或者只在这次会话里提过的用户偏好。',
          '**3. `Memory`：可搜索的跨会话信息。** 它是一处信息存储，可以覆盖多段过去的会话，也可以包含外部数据源的资料。Agent 可以搜索这个知识库，找回超出眼前对话范围的信息或上下文。',
        ],
      },
      {
        heading: '用服务管理上下文',
        body: ['ADK 提供了相应的服务来管理这些概念。'],
        bullets: [
          '**1. `SessionService`：管理各个会话线程（`Session` 对象）。** 它负责单个 `Session` 的整个生命周期：创建、读取、更新（追加 `Events`、修改 `State`）和删除。',
          '**2. `MemoryService`：管理长期知识库（`Memory`）。** 它负责将信息写入长期存储，这些信息往往来自已结束的 `Session`；也提供按查询搜索已存知识的方法。',
          '**实现方式。** ADK 对 `SessionService` 和 `MemoryService` 都提供了不同实现，便于按应用需要选择存储后端。两类服务都有专用于本地测试和快速开发的内存实现。请注意：使用这些内存实现保存的会话、状态或长期知识，会在应用重启时全部丢失。如果需要超出本地测试的持久化和扩展能力，ADK 也提供云端与数据库服务选项。',
        ],
      },
      {
        heading: '小结',
        body: [],
        bullets: [
          '**`Session` 与 `State`** 面向眼前的交互：它们关注单个活跃会话的历史和数据，主要由 `SessionService` 管理。',
          '**`Memory`** 面向过去与外部信息：它是一个可以跨会话的可搜索资料库，由 `MemoryService` 管理。',
        ],
      },
      {
        heading: '接下来读什么？',
        body: ['在接下来的小节里，我们会进一步了解这些组件。'],
        bullets: [
          '**`Session`：**理解它的结构和 `Events`。',
          '**`State`：**如何有效读取、写入并管理某次会话的数据。',
          '**`SessionService`：**如何为会话选择适合的存储后端。',
          '**`MemoryService`：**探讨存储和检索更广泛上下文的选项。',
        ],
      },
      {
        heading: '理解这些概念的意义',
        body: ['弄懂这些概念，是构建能应对复杂情况、保存状态，并能感知上下文的 Agent 的基础。'],
      },
    ],
    engineeringChecklist: [
      '用两次独立会话测试：第二次会话不会直接读到第一次的会话内状态。',
      '用一组可追踪的合成数据检查：哪些字段进入长期记忆、由谁读取、如何删除。',
      '在重启后验证持久实现能恢复事件和状态；为内存实现单独写一个数据丢失的测试。',
    ],
    relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  },
];
