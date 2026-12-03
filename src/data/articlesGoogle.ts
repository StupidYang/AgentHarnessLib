import type { DeepDiveArticle } from '../types';

export const GOOGLE_ARTICLES: DeepDiveArticle[] = [
  {
    id: 'google-adk-launch',
    vendor: 'google',
    date: '2025.04',
    sortOrder: 202504,
    titleEn: 'Agent Development Kit (ADK): Easy to build multi-agent applications',
    titleZh: 'Google Agent Development Kit（ADK）：代码优先的多 Agent 运行时框架',
    url: 'https://developers.googleblog.com/en/agent-development-kit-easy-to-build-multi-agent-applications/',
    difficulty: '入门',
    readMinutes: 9,
    tags: ['multi-agent', 'protocol-runtime', 'evals-observability'],
    oneLiner: 'Google 开源的代码优先多 Agent 运行时框架，提供确定性工作流与模型自主路由混合编排、结构化会话状态、双向音视频流及内置轨迹评测（Trajectory Eval）。',
    keyTakeaways: [
      '采用代码优先（Code-first）的工程范式，将多 Agent 系统纳入标准软件的版本管理、本地调试（`adk web`）与自动化测试流程。',
      '同时提供确定性工作流原语（`SequentialAgent` / `ParallelAgent` / `LoopAgent`）与模型驱动的动态委派（`LlmAgent`），收敛纯模型路由的不确定性。',
      '原生支持双向低延迟音视频流，并在 CLI（`adk eval`）中内置对工具调用轨迹（Trajectory）与最终回复的双维度回归评测。',
    ],
    diagramId: 'google-adk-compiled-view',
    diagramCaption: '图：Google ADK 运行时分层架构——编排原语、状态与工件服务、内置评估与部署解耦',
    sections: [
      {
        heading: '1. 为什么 Google 从软件工程视角设计 ADK？',
        body: [
          'ADK 源自 Google 内部多款 Agent 产品（如 Agentspace）沉淀的运行时设计理念，于 2025 年 4 月以 Python 版首发开源，随后逐步扩展至 Java、Go、TypeScript 与 Kotlin 等语言生态，并通过 LiteLLM 兼容多种第三方模型。',
          '与早期偏重原型拼接的链式脚本不同，ADK 把多 Agent 应用拆成职责分明的模块化接口：编排控制器、会话与工件存储、工具协议（含 MCP 与 OpenAPI）以及本地评测闭环彼此解耦，便于团队独立测试并平滑部署至容器或托管运行时。',
        ],
      },
      {
        heading: '2. 确定性工作流 + 模型自主委派的混合编排',
        body: [
          '纯靠大模型自由跳转容易出现循环失控或职责越界，纯写死状态机又难以应对开放输入。ADK 将控制器拆成两类原语组合使用：确定性的 Workflow Agents（顺序 `Sequential`、并行 `Parallel`、循环 `Loop`）负责锁住主干执行次序与退出条件；模型驱动的 `LlmAgent` 则在局部节点内做动态规划，并按子 Agent 的能力声明完成任务转交（Transfer）。',
        ],
      },
      {
        heading: '3. 把路径评测（Trajectory Evaluation）放进日常回归',
        body: [
          '在多步工具调用场景下，“最终回答碰巧说对、但中间调错接口或漏查数据”是常见的线上隐患。ADK 将评测集成进本地 CLI 与 Web 调试界面：除了核对最终回复质量，还会比对实际工具调用序列与预期轨迹（Trajectory）是否匹配，让开发者在修改提示词或工具定义后立即运行回归测试。',
        ],
      },
    ],
    engineeringChecklist: [
      '用 `Sequential` / `Parallel` / `Loop` 等确定性工作流节点包裹局部自主 `LlmAgent`，限制动态路由的爆炸半径。',
      '为关键业务用例同时建立“最终回复质量”与“预期工具调用轨迹（Trajectory）”双维度回归测试。',
      '通过框架统一的 `SessionService` 与工件接口读写状态，避免把会话变量散落在进程内全局对象中。',
    ],
    relatedLessonIds: ['what-is-harness', 'multi-agent-and-harness2'],
  },
  {
    id: 'google-adk-context-architecture',
    vendor: 'google',
    date: '2025.12',
    sortOrder: 202512,
    titleEn: 'Architecting efficient context-aware multi-agent framework for production',
    titleZh: '构建生产级上下文感知多 Agent 框架：存储与编译视图分离',
    url: 'https://developers.googleblog.com/architecting-efficient-context-aware-multi-agent-framework-for-production/',
    mustRead: true,
    difficulty: '专家',
    readMinutes: 14,
    tags: ['context-engineering', 'multi-agent', 'protocol-runtime'],
    oneLiner: 'Google ADK 团队系统拆解生产级上下文架构：将持久化会话存储与单轮推理的编译视图（Working Context）分离，并通过前后缀分区、大对象句柄化与最小作用域委派控制成本与噪声。',
    keyTakeaways: [
      '存储与视图分离：`Session` 作为追加写入的地面真值（Ground Truth）完整保留事件流；`Working Context` 则是每轮调用模型前经有序 `Processors` 管道动态编译出的临时视图。',
      '面向前缀缓存（Prefix Caching）的上下文布局：系统指令、身份声明与静态工具定义固定在稳定前缀，近期对话与可变状态追加在动态后缀，避免高频变动击穿 KV-Cache。',
      '大负载外置与子代理作用域隔离：大文件与长输出存为带版本的外部 `Artifacts` 按需加载；多 Agent 转交默认只传递当前子任务所需的最小上下文（Scoped Handoff）。',
    ],
    diagramId: 'google-adk-compiled-view',
    diagramCaption: '图：Google ADK 上下文编译器架构——Sessions 存储 → Processor 管道 → 稳定前缀（KV-Cache）+ 动态后缀 + Artifact 卸载',
    sections: [
      {
        heading: '1. 上下文不是字符串缓冲区，而是按轮编译的系统视图',
        body: [
          '文章指出，把所有历史消息与工具返回原样塞进同一个可变 `messages` 数组，在生产多 Agent 系统中会迅速触发三重瓶颈：首字延迟（TTFT）与 Token 成本随轮次线性攀升、中间冗余日志稀释模型注意力（Lost in the Middle），以及直接删改数组导致的审计记录丢失。',
          'ADK 借鉴数据库“基表与视图分离”及编译器流水线的思路：底层 `Session` 持久化保存完整的原始事件序列；每当某个 Agent 发起单轮推理时，框架运行一条有序的 `Processors` 中间件管道（执行过滤、历史折叠、记忆检索与指令注入），为当前调用专门编译出一份精简的 `Working Context`。',
        ],
      },
      {
        heading: '2. 保护前缀缓存：稳定前缀与动态后缀分区',
        body: [
          '在高频多轮工具调用中，底层推理引擎的 KV-Cache 命中率直接决定延迟与账单。如果把每次请求的实时时间戳、变化的会话摘要或动态拼装的临时状态插在系统提示词开头，整段前缀缓存就会在每一轮全部失效。',
          '因此，上下文编译管道将布局严格划分为两段：静态系统指令、角色约束与不变的工具声明固定在最前面的稳定前缀；随轮次演进的对话增量、注入的检索片段与临时状态统一放置在动态后缀，使多轮推理尽可能复用已计算的缓存前缀。',
        ],
      },
      {
        heading: '3. 大对象 Artifact 句柄化与多 Agent 最小作用域转交',
        body: [
          '针对多 Agent 系统中最容易撑爆窗口的两类负载，原文给出了明确的工程边界：',
        ],
        bullets: [
          '**外部工件（Artifacts）按需挂载：** 大体积 CSV、PDF、图像或完整代码文件不直接塞入对话流，而是交由外部存储管理并生成轻量引用句柄（URI / 版本号）。Agent 仅在当前步骤需要读取时通过工具或 Processor 拉取摘要或局部切片，用完后不滞留在后续轮次的 `Working Context` 中。',
          '**最小作用域委派（Scoped Context）：** 不同子 Agent 所需的上下文范围截然不同（例如代码审查子 Agent 只需要整理后的需求说明与目标代码，不需要上游头脑风暴的冗长聊天记录）。在委派子任务时，为子 Agent 编译全新的受限视图，既防止角色混淆，也避免父级历史在多层调用间成倍复制。',
        ],
        callout: {
          type: 'practice',
          title: '本站工程建议：拆开事件存储与上下文编译管道',
          content:
            '自研 Agent 运行时时，建议不要让业务代码直接增删发给模型的 `messages[]`。先落地只追加的 `EventStore`（持久层），再用可插拔的 `ContextProcessor[]` 组装单次模型输入，并为每个阶段打点统计输入输出 Token 数与前缀缓存命中率。',
        },
      },
    ],
    engineeringChecklist: [
      '将持久化会话事件流（`Session`）与单轮模型输入（`Working Context`）解耦，禁止通过就地删改历史记录来省 Token。',
      '检查提示词组装顺序：确保系统指令与静态工具声明位于稳定前缀，不在前缀混入动态时间戳或易变状态。',
      '为超过阈值的大文件与工具输出引入外部 `Artifact` 引用句柄，按需读取局部内容并在后续轮次及时卸载。',
      '多 Agent 委派默认构造受限的新上下文视图，仅传入目标子任务说明与必要工件引用，不透传全量父会话历史。',
    ],
    relatedLessonIds: ['context-engineering', 'multi-agent-and-harness2'],
  },
  {
    id: 'google-cloud-whitepapers',
    vendor: 'google',
    date: '2025.11 / 2026.09 更新',
    sortOrder: 202609,
    titleEn: '5-Day AI Agents Intensive Course & Production-Ready Whitepapers',
    titleZh: 'Google Cloud 生产级 AI Agents 五本白皮书合集（Harness 核心精讲）',
    url: 'https://cloud.google.com/blog/products/ai-machine-learning/a-devs-guide-to-production-ready-ai-agents',
    extraUrl: { label: 'Kaggle 5-Day 实战课程', url: 'https://www.kaggle.com/learn-guide/5-day-agents' },
    difficulty: '进阶',
    readMinutes: 13,
    tags: ['tools-mcp', 'memory', 'evals-observability', 'multi-agent'],
    oneLiner: 'Google Cloud 结合 Kaggle 5-Day Intensive 发布的五本生产级 Agent 白皮书体系，系统覆盖总体架构、MCP 与异步长耗时工具、三级记忆作用域、可观测评测与 A2A 生产部署。',
    keyTakeaways: [
      '工具与协议层（《Agent Tools & Interoperability with MCP》）：梳理工具契约设计、长耗时异步操作（Long-Running Operations）状态管理与企业级 MCP 安全治理。',
      '上下文与记忆层（《Context Engineering: Sessions & Memory》）：明确区分静态客观的 RAG 引擎与动态演化的 Memory 管理器，划分 User / Session / Application 三级记忆作用域。',
      '质量与投产层（《Agent Quality》与《Prototype to Production》）：建立 Logs / Traces / Metrics 可观测体系与校准评测闭环，并通过 A2A 协议、灰度发布与身份鉴权推进上线。',
    ],
    diagramId: 'google-cloud-memory-scopes',
    diagramCaption: '图：Google Cloud 白皮书核心体系——RAG 与 Memory 职责解耦 + User / Session / Application 三级作用域',
    sections: [
      {
        heading: '1. 架构总览与工具互操作：处理真实业务中的异步长耗时调用',
        body: [
          '该系列由《Introduction to Agents》开篇，将 Agent 定义为围绕“思考—行动—观察（Think → Act → Observe）”循环运行的系统，把底层模型、编排层与运维治理（AgentOps）划清职责。',
          '随后的《Agent Tools & Interoperability with MCP》直面企业集成的常见痛点：真实生产工具并非都在百毫秒内返回，触发离线计算、外部工单或人工审批往往耗时数分钟。白皮书给出基于异步任务句柄、状态轮询与回调恢复的 Long-Running Operations 模式，并在接入 MCP 时强调工具权限边界、认证凭据隔离与输入输出校验。',
        ],
      },
      {
        heading: '2. Sessions & Memory：解耦 RAG 与三级记忆作用域',
        body: [
          '由 Kimberly Milam 与 Antonio Gulli 等撰写的《Context Engineering: Sessions & Memory》重点厘清了“外部检索”与“长期记忆”的工程边界：',
        ],
        bullets: [
          '**RAG 引擎 vs Memory 管理器：** RAG 面向静态、客观、全员共享的权威知识（如产品文档、制度规范），核心流水线是分块与索引；Memory 面向从交互中动态提炼的主观上下文与经验，核心流水线是由模型驱动的提取、去重合并与冲突消解（Extraction & Consolidation），并在后台异步压缩以避开前台响应路径。',
          '**三级记忆作用域（Memory Scope）：** `Session` 级聚焦单次对话内的阶段性摘要，防止长对话腐化；`User` 级绑定具体 `user_id`，跨会话沉淀个人偏好与历史背景；`Application` 级面向全局共享的流程经验（SOP），写入前必须脱敏清洗以严防跨用户隐私泄露。',
        ],
      },
      {
        heading: '3. Agent Quality 与 Prototype to Production：可观测、评测与跨框架上线',
        body: [
          '《Agent Quality》指出不能仅凭零散人工抽检判断好坏，需将分布式系统的三大支柱——日志（Logs）、分布式追踪（OpenTelemetry Traces）与健康指标（Metrics）——引入 Agent 运行时，并结合代码校验、校准后的 LLM-as-a-Judge 与人工反馈评估完整执行轨迹。',
          '《Prototype to Production》则覆盖上线前的工程收口：通过沙箱验证、金丝雀灰度发布、基于 mTLS / OIDC 的服务间鉴权，以及 A2A（Agent-to-Agent）开放协议实现异构框架 Agent 之间的受控协作。',
        ],
      },
    ],
    engineeringChecklist: [
      '为耗时超过数秒或需人工审批的工具设计异步任务状态机（返回任务 ID + 轮询或回调），避免同步阻塞推理循环。',
      '在存储层明确拆开共享静态知识库（RAG）与按 `Session` / `User` / `Application` 隔离的记忆库，并对全局记忆执行脱敏过滤。',
      '接入统一的 OpenTelemetry Trace，串联记录每轮提示词编译、模型耗时、工具参数及异常栈。',
      '跨团队多 Agent 互调时显式配置身份鉴权（如 OIDC / mTLS）与标准通信契约（MCP / A2A），配合灰度门禁上线。',
    ],
    relatedLessonIds: ['mcp-client', 'memory-and-long-running', 'multi-agent-and-harness2'],
  },
  {
    id: 'google-harness2',
    vendor: 'google',
    date: '2026.10',
    sortOrder: 202610,
    titleEn: 'Harness²: Recursive Agent Harnessing for an Open World',
    titleZh: 'Harness²：面向开放世界的双层递归 Agent Harness 自动演进',
    url: 'https://arxiv.org/abs/2610.14224',
    readingHtmlUrl: 'https://arxiv.org/html/2610.14224v1',
    extraUrl: { label: 'GitHub 开源仓库', url: 'https://github.com/google-research/harness2' },
    mustRead: true,
    difficulty: '专家',
    readMinutes: 13,
    tags: ['auto-evolution', 'agent-loop', 'memory'],
    oneLiner: 'Google Cloud AI Research 与西北大学联合提出的自动 Harness 优化框架：在保持模型权重冻结的前提下，将外围执行环境拆解为 8 类可编辑组件，通过任务级与元级双层递归在无标准验证器的开放任务中持续演进。',
    keyTakeaways: [
      '固定模型权重、优化外围脚手架：开源框架可挂载在 OpenCode 与 Codex 等真实宿主之上，验证了优化后的外围 Harness 能显著抬升同模型在复杂专业基准上的表现。',
      '将执行层（Execution Harness）拆解为 8 类声明式组件：System Prompt、Guardrails、Memory、Tool Guidance、Subagents、Skills、Scripts 与 Plugins。',
      '提出双层递归架构（也是标题“平方”的由来）：内层通过对比式的 Propose → Probe → Compose 改进单任务执行 Harness；外层跨任务提炼通用改写经验，迭代“持续改进器”本身。',
    ],
    diagramId: 'google-harness2-loop',
    diagramCaption: '图：Harness² 架构——8 类可编辑执行组件 + 任务级（Propose → Probe → Compose）与跨任务双层递归演进环',
    sections: [
      {
        heading: '1. 为什么传统自动提示词调优难以直接搬进开放世界？',
        body: [
          '以往的自动提示词优化或单任务自我修正通常依赖两个前提：一是只调整局部 Prompt 文本，二是拥有明确的黄金答案或单元测试验证器（Ground-Truth Verifier）来提供即时打分。',
          '然而在真实的开放世界办公、分析与工程任务中，决定 Agent 成败的往往是包含工具说明、护栏、脚本与子代理分工在内的整套执行脚手架（Execution Harness）；同时，大量新任务在运行前既没有现成标注集，也没有确定性判分脚本，单次任务上的修补还很容易过拟合而无法迁移。',
        ],
      },
      {
        heading: '2. 执行 Harness 的 8 类模块化可编辑组件',
        body: [
          '为了让外围脚手架能够被程序化审阅、对比与局部改写，论文将模型周围的可变配置按运行时职责划分为两大组共 8 类文件化组件：',
        ],
        bullets: [
          '**上下文构建组件（Context Construction）：** `System Prompt`（每次调用加载的角色与顶层流程）、`Guardrails`（跨轮次始终生效的硬性行为约束）以及 `Memory`（跨任务持久化的领域事实与经验）。',
          '**工具接口与扩展组件（Tool Interface & Delegation）：** `Tool Guidance`（指导何时与如何组合调用既有工具），以及按需加载或委派的 `Skills`（结构化工作流）、`Scripts`（确定性辅助脚本）、`Subagents`（专职子代理配置）和 `Plugins`（外部扩展插件）。',
        ],
      },
      {
        heading: '3. 为什么叫 Harness²：任务级与元级的双层递归循环',
        body: [
          '框架在冻结底座模型权重的前提下，构建了相互衔接的两层递归机制：第一层是**任务级递归（Task-Level Recursion）**，面对没有标准答案的新任务时，运行对比式的 **Propose（提议候选改写）→ Probe（设计探针观察行为差异）→ Compose（合并经行为证据验证的改动）** 循环，支持并行探索多路候选或串行逐步精炼。',
          '第二层是**改进级递归（Harnessing-Level Recursion）**，在跨任务运行过程中从历史成败改写里提炼可泛化的策略，持续更新外层的“持续改进 Harness”，使系统在后续遇到陌生任务时能以更少试探更快收敛。论文在 WorkBuddy-Bench、JobBench 与 LAB 等基准上验证了该机制随递归预算增长的收益。',
        ],
        callout: {
          type: 'insight',
          title: '本站解读：先做到组件化拆分，再谈自动化演进',
          content:
            '对大多数工程团队而言，不必一开始就上线全自动自改写循环；更现实的第一步是参照这 8 类职责，把散落在代码字符串里的规则、工具防呆说明、确定性脚本与子代理定义拆成受 Git 管控的独立文件。只有边界清晰且可回滚，人工迭代与后续自动化评测才有着力点。',
        },
      },
    ],
    engineeringChecklist: [
      '对照 8 类组件（`System Prompt` / `Guardrails` / `Memory` / `Tool Guidance` / `Subagents` / `Skills` / `Scripts` / `Plugins`）盘点现有项目，消除硬编码在业务代码中的隐式规则。',
      '把高频重复的模型推理步骤下沉为确定性的 `Scripts` 或可按需加载的 `Skills`，缩小单次改动的受影响面。',
      '对任何自动或半自动的 Harness 配置改写保留对比探针记录与 Git 版本快照，确保线上退化时可按组件粒度回滚。',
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
    oneLiner: 'Google ADK 官方文档授权中文译文：用一页篇幅厘清当前对话记录（Session）、会话内临时状态（State）与跨会话长期检索知识库（Memory）的职责边界与管理服务。',
    keyTakeaways: [
      '先按数据生命周期划分边界：单次对话内的交互序列与临时变量归 `Session` / `State`，跨对话复用的知识归 `Memory`。',
      '按时间顺序追加的交互事件流（`Events`）与供多步流程读写的键值状态（`session.state`）各司其职，均由 `SessionService` 管理生命周期。',
      '本地内存实现仅适用于快速开发测试，重启即清空；验证生产持久性时必须切换到数据库或云端存储实现。',
    ],
    sections: [
      {
        heading: '会话上下文',
        body: [
          'ADK 支持：Python、TypeScript、Go、Java、Kotlin（v0.1.0）。',
          '要实现有意义的多轮对话，Agent 必须理解上下文。就像人类交流一样，它们需要记住此前说过的话和做过的事，才能保持对话连贯并避免重复。Agent Development Kit（ADK）通过 `Session`、`State` 和 `Memory` 提供了结构化的上下文管理机制。',
        ],
      },
      {
        heading: '核心概念',
        body: ['可以把你与 Agent 的不同次对话看作彼此独立的**会话线程**，同时它们也可能会借用**长期积累的知识**。'],
        bullets: [
          '**1. 当前会话线程** `Session`：表示用户与 Agent 系统之间一段持续进行的独立交互。它按时间顺序保存这段交互中的消息与动作序列（称为 `Events`）。`Session` 还可以持有仅在本次对话期间相关的临时数据（即 `State`）。',
          '**2. 当前对话内的数据** `State`（`session.state`）：保存在特定 `Session` 中的数据，用于管理仅与当前活跃对话线程相关的信息（例如本次聊天期间购物车里的商品，或用户在当前会话中刚提到的偏好）。',
          '**3. 可搜索的跨会话信息** `Memory`：跨越多次历史会话或接入外部数据源的信息存储库。它充当可供 Agent 检索的知识库，用于召回超出当前对话范围的信息或背景上下文。',
        ],
      },
      {
        heading: '通过服务管理上下文',
        body: ['ADK 提供了一组核心服务来管理上述概念：'],
        bullets: [
          '1. `SessionService` **——管理各个会话线程（**`Session` **对象）：** 负责处理单个 `Session` 的完整生命周期，包括创建、读取、更新（追加 `Events`、修改 `State`）与删除。',
          '2. `MemoryService` **——管理长期知识库（**`Memory`**）：** 负责将信息（通常来自已完成的 `Session`）摄入长期存储，并提供按查询检索已存知识的方法。',
          '**实现选项：** ADK 为 `SessionService` 和 `MemoryService` 均提供了多种不同实现，便于你根据应用需求选择合适的存储后端。两类服务都内置了专为本地测试与快速开发设计的**内存（In-Memory）实现**，但需要注意：**使用内存实现保存的所有信息在应用重启后都会丢失**。当应用需要超越本地测试的持久化与横向扩展能力时，ADK 也提供了云服务与数据库存储选项。',
        ],
      },
      {
        heading: '小结',
        body: [],
        bullets: [
          '`Session` **与** `State` **聚焦当下：** 负责单次活跃对话的历史记录与临时数据，主要由 `SessionService` 管理。',
          '`Memory` **连接过去与外部：** 充当跨会话的可搜索归档库，由 `MemoryService` 管理。',
        ],
      },
      {
        heading: '接下来读什么？',
        body: ['在后续章节中，我们将分别深入介绍以下组件：'],
        bullets: [
          '`Session`：**理解其内部结构与** `Events`。',
          '`State`：**如何高效读取、写入并管理单次会话数据。**',
          '`SessionService`：**如何为会话选择合适的存储后端。**',
          '`MemoryService`：**探讨存储与检索更广泛上下文的不同方案。**',
        ],
      },
      {
        heading: '为什么理解这些概念很重要',
        body: ['掌握上述概念，是构建能够应对复杂交互、具备状态保持能力且真正感知上下文的 Agent 的基础。'],
      },
    ],
    engineeringChecklist: [
      '编写双会话隔离测试：确认新建第二个独立 `Session` 时，不会直接串读到第一个 `Session` 内部的临时 `session.state`。',
      '用带标记的合成对话做端到端追踪：明确哪些历史会话字段被摄入 `MemoryService`、如何被检索召回，以及如何按用户请求删除。',
      '在模拟进程重启的集成测试中验证数据库或云端后端能完整恢复 `Events` 与 `State`，并禁止在生产配置中回退到内存实现。',
    ],
    relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  },
];
