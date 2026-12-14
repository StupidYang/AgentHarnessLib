# 多 AI 并行源码拆解任务看板（零冲突协作 SOP）

本仓库采用**插件式自动发现架构** + **90 天活跃度硬淘汰机制**：
- 新增一篇源码拆解，**只需新建 1 个文件**：`src/data/teardowns/<id>.ts`（`export default teardown`）；
- **无需修改** `index.ts`、`types.ts`、`DiagramRenderer.tsx` 或任何页面文件；
- 多个 AI（Codex / Claude Code / Cursor / Antigravity）可各自在独立分支或 `git worktree` 中并行认领不同任务，合回 `main` **零文件冲突**；
- **只拆当前仍在高速迭代的真·前沿项目**：所有入库仓库经 2026-12-03 实时验活；凡超过 **90 天无实质提交** 的项目一律由 `npm run watch:repos` 标红淘汰（例如 `letta-ai/letta` 已降级移出核心高频队列）。

---

## 一、给任意 AI 领单的通用指令（直接复制发送）

把 `<TASK_ID>` 换成下表中的任务编号（如 `T-02`、`T-06`、`T-11`）即可发给任意 AI：

> 请阅读 `docs/TEARDOWN-TASK-BOARD.md` 与 `src/types.ts` 中的 `SourceTeardown` 类型定义，并参考标杆样板 `src/data/teardowns/codex-compaction.ts`。
> 认领任务 **`<TASK_ID>`**：
> 1. 将目标 GitHub 仓库浅克隆（`git clone --depth 1`）到本机临时目录（**切勿克隆到 `AgentHarnessLib` 仓库内部**），记录精确的 `HEAD` Commit SHA（40 位）。
> 2. 逐行阅读目标子系统的真实源码，只写源码中实际存在的文件路径、函数/结构体名、数据结构与边界处理，严禁看 README 瞎编。
> 3. **只新建 1 个文件**：`src/data/teardowns/<id>.ts`（`id` 必须与文件名一致），包含：钉死 `commitSha`、`sourceFiles`、`diagramSvg`（可选，使用 CSS 变量，严禁写死 `#fff`/`#000` 或 `<script>`）、结构化 `sections`、`invariants`、`crossRepoCompare` 与 `engineeringChecklist`。不要修改仓库中其他共享文件。
> 4. 本地运行 `npm run check:data`、`npm run lint`、`npm run build`，全部 0 error / 0 warning 后汇报完成并给出可合并的 commit。

---

## 二、前沿活跃任务认领看板（T-01 ～ T-20，2026-12-03 实时验活）

### 赛道 A：全栈 Harness 与上下文引擎
| 任务 ID | 状态 | 目标仓库（活跃度） | 子系统 | 唯一新建文件 | 核心拆解问题 |
| --- | --- | --- | --- | --- | --- |
| **T-01** | ✅ 已上线 | `openai/codex` 🔥0d | `compaction` | `src/data/teardowns/codex-compaction.ts` | 本地/远端 V2/Token-Budget 三引擎 + 投机式异步预压缩 + 持锁 `prefix+suffix` 原子替换 |
| **T-02** | ✅ 已上线 | `openai/codex` 🔥0d | `memory` | `src/data/teardowns/codex-memories.ts` | `codex-rs/memories/` Phase 1 Rollout 抽取 → Phase 2 Git Diff 驱动巩固写入 `MEMORY.md` → Read 注入 |
| **T-03** | ✅ 已上线 | `openai/codex` 🔥0d | `subagent` | `src/data/teardowns/codex-subagent.ts` | `core/src/agent/control/` RAII 派生守卫、权限交集、可卸载 `Mailboxes` 与共享预算 |
| **T-04** | ✅ 已上线 | `openai/codex` 🔥0d | `runtime-protocol` | `src/data/teardowns/codex-app-server.ts` | `codex-rs/app-server/` 多传输双向 JSON-RPC、细粒度串行化与反向审批回调通道 |
| **T-05** | ✅ 已上线 | `openai/codex` 🔥0d | `sandbox` | `src/data/teardowns/codex-sandbox.ts` | macOS Seatbelt / Linux Bubblewrap+Seccomp / Windows Restricted Token 与托管网络代理 |
| **T-06** | ✅ 已上线 | `anomalyco/opencode` 🔥0d | `subagent` | `src/data/teardowns/opencode-subagent.ts` | 全后台异步 Subagent、事务 Outbox 回报、子树活跃度感知与动态权限注入 |
| **T-06B** | ✅ 已上线 | `anomalyco/opencode` 🔥0d | `compaction` | `src/data/teardowns/opencode-compaction.ts` | 护缓存后台预计算、五级渐进降解、Native 双引擎、子代理快照与字素安全 `ToolOutput` 落盘 |
| **T-06C** | ✅ 已上线 | `anomalyco/opencode` 🔥0d | `sandbox` | `src/data/teardowns/opencode-permission-sandbox.ts` | `PermissionPolicy` 代数树、`ManagedPolicy`、双拒绝通道、Worktree 隔离与 Rust `process-daemon` 热移交 |
| **T-06D** | ✅ 已上线 | `anomalyco/opencode` 🔥0d | `runtime-protocol` | `src/data/teardowns/opencode-runtime-protocol.ts` | Doorbell `SessionRunCoordinator`、三级 `SessionInbox`、事务 `Bus` 与背压 SSE `EventFeed` |
| **T-07** | ✅ 已上线 | `deepseek-ai/deepseek-harness` 🔥4d | `compaction` | `src/data/teardowns/deepseek-compaction.ts` | 不可变日志 + `surfaceOp` 替换检查点、括号事务锁与 `ToolResultPruner` Unicode 剪枝 |
| **T-08** | ✅ 已上线 | `google-gemini/gemini-cli` 🔥1d | `compaction` | `src/data/teardowns/gemini-cli-context.ts` | 检索豁免折叠（64 KB）、2026 文件级四态批量路由、20/80 保结构截断与 Git 双锚点检查点 |
| **T-09** | ✅ 已上线 | `badlogic/pi-mono` 🔥0d | `runtime-protocol` | `src/data/teardowns/pi-minimal-harness.ts` | 双层极简主循环、双队列（`steering`/`followUp`）、动态工具增量声明与 `ExtensionRunner` 钩子 |

### 赛道 B：专职记忆与上下文基础设施（含字节 / 腾讯前沿开源）
| 任务 ID | 状态 | 目标仓库（活跃度） | 子系统 | 唯一新建文件 | 核心拆解问题 |
| --- | --- | --- | --- | --- | --- |
| **T-10** | ✅ 已上线 | `volcengine/OpenViking` 🔥0d | `memory` | `src/data/teardowns/openviking-context-db.ts` | 字节火山引擎：四级分层装配（`uri/abstract/overview/full`）、Fail-Closed 密钥封存与保缓存 Gateway |
| **T-11** | ✅ 已上线 | `TencentCloud/TencentDB-Agent-Memory` 🔥0d | `memory` | `src/data/teardowns/tencentdb-agent-memory.ts` | 腾讯云：宿主机无关 `TdaiCore`、双轴存储 Fail-Fast 解析与 9 锚点预热注入代理 |
| **T-12** | ✅ 已上线 | `getzep/graphiti` 🔥1d | `memory` | `src/data/teardowns/graphiti-bitemporal.ts` | 双时间轴知识图谱（`valid_at` / `invalid_at`）双向乱序失效、将来时归一化与四作用域混合检索 |
| **T-13** | ✅ 已上线 | `mem0ai/mem0` 🔥5d | `memory` | `src/data/teardowns/mem0-fact-update.ts` | V3 五阶段单调用增量抽取、UUID 整型防幻觉映射、批内外 MD5 去重与作用域防越权 |
| **T-14** | ✅ 已上线 | `ultracontext/ultracontext` 🟡49d | `compaction` | `src/data/teardowns/ultracontext-versioning.ts` | 双层 `prev_id` 链表、写时复制（CoW）更新、三维度 Fork 与多级补偿回滚 |

### 赛道 C：自进化（Self-Evolving Harness & Skill 学习）
| 任务 ID | 状态 | 目标仓库（活跃度） | 子系统 | 唯一新建文件 | 核心拆解问题 |
| --- | --- | --- | --- | --- | --- |
| **T-15** | ✅ 已上线 | `NousResearch/hermes-agent` 🔥0d | `memory` | `src/data/teardowns/hermes-self-evolution.ts` | `MEMORY/USER` 冻结快照、自进化 `SKILL.md` 基线安全扫描、SHA-256 审计账本与 `_StuckCallGate` 熔断 |
| **T-16** | ✅ 已上线 | `openclaw/openclaw` 🔥0d | `runtime-protocol` | `src/data/teardowns/openclaw-skill-workshop.ts` | 7 级多通道路由索引、强校验 `agent:<id>:<rest>` 会话键与零导入 Manifest 插件激活规划面 |
| **T-17** | ✅ 已上线 | `google-research/harness2` 🟡31d | `runtime-protocol` | `src/data/teardowns/harness2-recursion.ts` | 三轴解耦、构造期防作弊禁词红线、隔离提案采收与确定性匿名选择池 |

### 赛道 D：多 Agent 协作与语义代码检索
| 任务 ID | 状态 | 目标仓库（活跃度） | 子系统 | 唯一新建文件 | 核心拆解问题 |
| --- | --- | --- | --- | --- | --- |
| **T-18** | ✅ 已上线 | `bytedance/deer-flow` 🔥0d | `subagent` | `src/data/teardowns/deerflow-superagent.ts` | 抗压缩流式 `bash_executions` 证据链、`stop_reason` 封顶契约、DAG 批依赖与清理栅栏 |
| **T-19** | ✅ 已上线 | `agentscope-ai/AgentTeams` 🔥1d | `subagent` | `src/data/teardowns/agentteams-collab-os.ts` | 10 种异构 Agent 运行时 K8s 控制器编排、Finalizer 防脑裂移交与零密钥凭据绑定 |
| **T-20** | ✅ 已上线 | `oraios/serena` 🔥5d | `retrieval` | `src/data/teardowns/serena-lsp-mcp.ts` | SolidLSP `name_path` 符号寻址、安全重构、编辑后诊断闭环与 `LSPFileBuffer` 版本递增同步 |

> 补充高频活跃候选（可随时追加 `T-21+`）：`google/adk-python`（🔥0d）、`openai/openai-agents-python`（🔥0d）、`agno-agi/agno`（🔥0d）、`didi/helixharness`（🔥5d）、`topoteretes/cognee`（🔥4d）。

---

## 三、近几日雷达转入待认领（2026-12-05 至 12-08）

只收有明确行为变化、能拿固定版本和测试讲清楚的题。认领与上线状态以下表为准，不改变上面 23 项的已上线状态；上游合入不等于对应版本已发布。编号 `-E1` 为原拆解的演进单，`T-21+` 为独立新拆解。首批优先 **T-03-E1、T-06B-E1、T-21**。**12 月 9 日补充**：新增 T-01-E1、T-12-E1、T-24。本批先派 **T-12-E1、T-01-E1**；T-06B-E1 和 T-10-E1 已认领则继续由原负责人处理新增验收点。

- **演进单**：独立分支 `teardown/<任务号小写>`，只改该行指定的已有文件，追加 `evolutionLog`。围绕「以前怎样 → 为什么改 → 现在怎样 → 仍有哪些边界」写；旧版正文和原始 `commitSha` 不动，演进链接指向对应的上游证据。一个目标文件同一时间只安排一个认领者。
- **新拆解**：按本看板原有 SOP，只新建指定文件。表中 PR、commit 或 release 是起点，不代替直读源码；核验选定提交上每个引用路径与符号，区分源码、发布和复现实测。两类任务都跑 `check:data`、`lint`、`build`，提 PR，不直接推 `main`。

### 已有拆解：补演进记录

12 月 9 日存量复核：比对 23 篇、111 条 `sourceFiles` 引用，固定提交和本轮上游主分支都能找到对应路径；14 篇至少一处引用内容有差异。下表只为行为变化开单或补验收，不因文件变动一律重写。

| 任务 ID | 状态 | 目标文件（位于 `src/data/teardowns/`） | 核心拆解问题与验收 | 上游证据 |
| --- | --- | --- | --- | --- |
| **T-01-E1** | ✅ 已上线 | `codex-compaction.ts` | **强制压缩遇到断网时，哪些能等、哪些必须停？** 对照本地压缩、前台远端压缩和回合后的远端压缩：前台复用模型请求重试，回合后仍有每种传输最多两次重试的上限。用短暂断线、WebSocket 转 HTTP、等待期间取消三种场景说明重试预算及原始输入如何保留。 补两个独立条件：线程关闭自动压缩后，验证不再发起或等待后台压缩；历史音频总量被拒时，区分按音频裁剪重试和断网重试，核对裁剪结果跨检查点恢复。 | [Codex #66419](https://github.com/openai/codex/pull/66419) · [后台开关 #65473](https://github.com/openai/codex/pull/65473) · [音频总量 #66469](https://github.com/openai/codex/pull/66469) |
| **T-03-E1** | ✅ 已上线 | `codex-subagent.ts` | **子 Agent 的资源授权和并发额度是两条边界。** 对比默认继承、只授一个环境、显式空授权；核对多 Agent V2 配置门控、后续轮次、再派子任务与冷恢复。另说明临时并发下调怎样计入已加载及已预留槽位。 | [环境授权 #66257](https://github.com/openai/codex/pull/66257) · [临时并发 #65897](https://github.com/openai/codex/pull/65897) |
| **T-04-E1** | ✅ 已上线 | `codex-app-server.ts` | **初始化并发时通知过滤何时生效？** 对照连接注册、初始化和广播的顺序；验证选择过滤的客户端收不到被屏蔽事件，同时未过滤的客户端不受影响。 另核对同一回合出现两条并行审批时，回复如何按各自的句柄交付；反序答复及撤回后重连均不得投到另一条或重放已撤回请求。 | [Codex #65730](https://github.com/openai/codex/pull/65730) · [独立审批句柄 #66206](https://github.com/openai/codex/pull/66206) |
| **T-06-E1** | ✅ 已上线 | `opencode-subagent.ts` | **定时任务能否为子 Agent 单独选模型？** 从运行目标的 `model` 字段追到子会话创建：对照显式模型、带 variant、未指定模型三种情况。检验创建与每次运行都检查模型；旧配置仍按 Agent 配置或创建者会话回退。不把自动化专用行为当成普通子 Agent 工具的默认行为。 | [OpenCode #68503](https://github.com/anomalyco/opencode/pull/68503) |
| **T-06B-E1** | ✅ 已上线 | `opencode-compaction.ts` | **媒体占用怎么算，服务端拒绝后怎么恢复？** 对照内联音视频与直接引用、请求字节与模型 token；分开媒体数量、请求大小、上下文溢出。核对有限重试、先裁请求媒体、压缩降级，以及已存历史不变。用新增实验接口对照用量估算与请求内容索引；说明索引不等于完整请求录包，估算不等于服务端计费。 | [媒体估算 #68645](https://github.com/anomalyco/opencode/commit/38432afcdf7a66ad7827cad26cbcf11c8b53ba92) · [超限恢复 #68824](https://github.com/anomalyco/opencode/commit/a0992364c5d033fb7130d35cc92cadebbbd6864c) · [上下文只读接口 #68429](https://github.com/anomalyco/opencode/pull/68429) |
| **T-06D-E1** | ✅ 已上线 | `opencode-runtime-protocol.ts` | **旧回合收尾、排队消息和后台子任务怎样跨恢复衔接？** 用一条时间线画清何时恢复旧回合、何时消耗新消息、何时等待子任务回报；验收不丢、不重、没有空回报。 | [新输入排队 #67880](https://github.com/anomalyco/opencode/pull/67880) · [后台等待 #68385](https://github.com/anomalyco/opencode/pull/68385) · [收尾期间恢复 #68568](https://github.com/anomalyco/opencode/commit/0d0dd1997bf62a4b77427a44836e28f0811b8bb4) |
| **T-07-E1** | ✅ 已上线 | `deepseek-compaction.ts` | **压缩检查点和重启续跑如何衔接？** 从实验性续跑入口追到持久化会话，区分自动续跑和确认后续跑；核对保存了什么、恢复后哪些状态会重建、哪些旧接口已弃用。没有源码或测试佐证，不宣称外部副作用恰好执行一次。 | [DeepSeek Harness v0.2.3-alpha.4](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.2.3-alpha.4) |
| **T-09-E1** | ✅ 已上线 | `pi-minimal-harness.ts` | **工具声明怎么按需展开，扩展自己花的 Token 又怎么算？** 对照原有增量声明与 Code Mode 的固定工具描述、命名空间和按需 `api()` 查询；用两轮相同工具集和第三轮新增工具，区分提示前缀保持与实际缓存命中。另验证扩展显式 `pi.appendUsage()` 如何把子任务用量计入会话及按模型统计，不把账本估算当服务商账单。 | [Code Mode 发现机制](https://github.com/earendil-works/pi/commit/4d1a0f0fa4e9ecec85faea66b16ece3cda8914f9) · [扩展用量入账](https://github.com/earendil-works/pi/commit/49e0b00656404b90b61583c89fd6df13b5fd84f0) |
| **T-10-E1** | ✅ 已上线 | `openviking-context-db.ts` | **压缩摘要没按预期产出时怎么退？** 核对对工具输出的检查、重试和退避，验证两次失败后走哪条路径、是否可能发完整历史，以及为什么这不是硬 token 上限。另加独立小节：会话提交时合并重复记忆目录，核对写入前快照复验；模拟一张卡片并发变动、其余写入继续，检查保留结果和 `memory_diff.json` 记录。 | [OpenViking 压缩降级 #8907](https://github.com/volcengine/OpenViking/commit/104af1ba9ab72870bc58839d2f60210192a7276c) · [记忆目录合并 #8521](https://github.com/volcengine/OpenViking/pull/8521) |
| **T-12-E1** | ✅ 已上线 | `graphiti-bitemporal.ts` | **Graphiti 1.0 RC 的组作用域怎么迁移？** 对照 0.32.x 与 RC：写入/按 UUID 读取需指定 `group_id`，列表和搜索需非空 `group_ids`；核对节点、边的新接口及查询过滤是否下推。用双组数据分别验证单组、多组及空输入；已有双时间轴正文保留，区分 RC 合入和正式发布。 | [Graphiti 1.0 RC #2305](https://github.com/getzep/graphiti/pull/2305) · [RC 迁移说明](https://github.com/getzep/graphiti/blob/73499b82056de97cb3359e1bd84c98696c7ef39b/MIGRATION.md) |
| **T-15-E1** | ✅ 已上线 | `hermes-self-evolution.ts` | **巡检跑了但没发简报，要不要写记忆？** 追静默、空回复和仅含兜底解释的判定，再查三个记忆交接点；对照有实质回复的 cron 和普通会话，不把最终回复判定当成消息送达回执。 增补 v1.0 迁移：区分已有用户切换与新用户安装，核对 ByteRover／RetainDB 从内置移到 Labs 时配置和已存记忆的边界；不把第三方提供方移出核心当成核心记忆移除。 | [Hermes 静默任务记忆判定](https://github.com/NousResearch/hermes-agent/commit/624927802491ea34470da4127f9f0de9e3b27e0b) · [Hermes v1.0.0](https://github.com/NousResearch/hermes-agent/releases/tag/v1.0.0) · [提供方迁移 #159622](https://github.com/NousResearch/hermes-agent/pull/159622) |
| **T-18-E1** | ✅ 已上线 | `deerflow-superagent.ts` | **异步批处理如何保持父子 Agent 看到同一套 Skill？** 追 Skill 视图版本何时固定，父任务结束后能否继续共享，以及提供方不支持保留视图时如何处理；验收区分 OpenSandbox 已支持与其他提供方未覆盖。 | [DeerFlow #8938](https://github.com/bytedance/deer-flow/commit/79448fc35096cf49acc97427cd42c67fafbc9083) |
| **T-19-E1** | ✅ 已上线 | `agentteams-collab-os.ts` | **Worker 换容器后，工具如何留住？** 对照容器重建和命名卷复用；验证 CLI/缓存仍在、创建卷失败有 Warning 但启动可继续，以及持久卷没有放宽任务或工具权限。只讲受支持的托管 Docker Worker，不泛化到 Kubernetes。 另核对工作区 `AGENTS.md` 成为用户可编辑指令的权威来源后，角色指令如何继续单独下发，以及两个编辑者用旧 ETag 保存和旧配置迁移时如何避免覆盖。区分支持该协议的 Harness 版本与未验证部署。 | [AgentTeams #1800](https://github.com/agentscope-ai/AgentTeams/pull/1800) · [工作区指令 #1797](https://github.com/agentscope-ai/AgentTeams/pull/1797) |

### 新拆解：单独开篇

| 任务 ID | 状态 | 仓库 · 子系统 | 唯一新建文件（位于 `src/data/teardowns/`） | 核心拆解问题与验收 | 上游证据 |
| --- | --- | --- | --- | --- | --- |
| **T-21** | ✅ 已上线 | `openai/openai-agents-python` · runtime-protocol | `openai-agents-run-boundaries.ts` | **Agent 调度边界：什么能并行，什么要等检查？** 对照流式下一轮、`Agent.as_tool()` 子 Agent 首次模型调用和普通首轮工具，写清阻塞模式的差异。可把会话持久化的精确 ID 快路径作为第二节：普通批次怎么走快路，部分已保存或更复杂的批次何时回退。 | [输入检查 #6524](https://github.com/openai/openai-agents-python/pull/6524) · [会话保存 #6249](https://github.com/openai/openai-agents-python/commit/a63c6112882b1c6d9bee9a74b057208d6dd10d92) |
| **T-22** | ✅ 已上线 | `google/adk-python` · compaction / cache | `google-adk-context-cache.ts` | **首跳输入大小和累计用量不能混用。** 用多跳合成用例检验缓存准入取首跳值、指标保留累计值；对照同一运行、内存会话与持久会话重载后可能回退的边界。不把本地估算解释成账单。 | [ADK 缓存估算修正](https://github.com/google/adk-python/commit/4f9780792182156887ad2b3e6dbd4cac73d17073) |
| **T-23** | ✅ 已上线 | `TelegramMessenger/Dictator` · sandbox / runtime-protocol | `telegram-dictator-host-vm.ts` | **复用 Hermes 时，宿主自己负责哪些边界？** 只拆其原创的 macOS 宿主、Linux VM 和模型代理；画出密钥留在宿主、代理向上游认证的路径，区分宿主权限、VM 隔离与 Hermes 自身运行时。源码能证明的与尚未运行验证的分开写。 | [固定版本 HarnessCore 源码](https://github.com/TelegramMessenger/Dictator/tree/7072a275de4740284926bfccee569442425f2500/Sources/HarnessCore) |
| **T-24** | ✅ 已上线 | `National-Compute/allen` · runtime-protocol | `allen-durable-run-resume.ts` | **执行器崩了，接手的人凭什么续跑？** 从租约接手、已提交会话到 `resume_from_store`，对照用户消息已保存、工具有未完成项、外部操作结果不明、末尾已有最终答复四条路径。标明什么会停下来等核对、什么可继续；不要把租约当外部副作用恰好执行一次的保证。 | [固定版本恢复入口](https://github.com/National-Compute/allen/blob/31d4671ebf9996b51d8d3a9dee386767b7b6d068/crates/allen-runtime/src/loop_engine/resume.rs) |

---

## 四、12 月 11 日雷达：待认领与候选

### 已上线拆解：补演进记录

每单只改表内对应的已有文件，补 `evolutionLog`，必要时同步图或正文。上游合入和随正式版本发布分开写；不把阅读测试当成跑过测试。

| 任务 ID | 状态 | 目标文件（位于 `src/data/teardowns/`） | 核心拆解问题与验收 | 上游证据 |
| --- | --- | --- | --- | --- |
| **T-10-E2** | 🟡 待认领 · 优先 | `openviking-context-db.ts` | **检索去重到底按什么计数？** 从请求入口追到会话账本与冷却判断；模拟一次返回同一 URI，接下来 N 次跳过，第 N+1 次重新有资格进入结果。至少测 N=1、N=5 和已有账本继续计数。加一条空召回对照：已有账本的计数前进，但没返回的候选不进冷却；重新具备资格不等于必定召回。 | [OpenViking #8925 固定提交](https://github.com/volcengine/OpenViking/commit/840e997d97dd238f436be9a471ebd894bba47232) |
| **T-18-E2** | 🟡 待认领 | `deerflow-superagent.ts` | **自动摘要失败后，模型请求怎样从超窗中恢复？** 区分历史持久化和请求临时裁剪，查系统提示与输出预留。用假模型验收：首发超限、识别后裁剪只重试一次、再次失败退出；普通 400 不触发此分支，重试前后持久历史一致。 **12 月 14 日补验收**：检查最终序列化的 Responses 请求，不能只验中间层数组。未裁剪的对照组允许沿用 `previous_response_id`；预算主动裁剪和超窗重试都应省略该字段，实际 `input` 含保留历史与当前问题、不含已裁内容，原检查点和响应 ID 保留。用假 Key 在本地生成请求，不打线上 API。 | [DeerFlow #9102 固定提交](https://github.com/bytedance/deer-flow/commit/d127ddb79a9634db753f888dcd767a10e53376a2) · [DeerFlow #9236 固定提交](https://github.com/bytedance/deer-flow/commit/2d7d8f24eb5eda7bfeee1163aa1c2dc66e4dcdcf) |
| **T-19-E2** | 🟡 待认领 | `agentteams-collab-os.ts` | **怎么判断已部署 Worker 支持 Skill 热更新？** 追就绪上报、控制器状态和 API 三处。对照当前 Worker 声明支持、同 Worker 的部分上报、替换 Worker 未声明；核对何时保留、何时清除旧能力及如何回退到重启。能查询能力不等于已实测热更新。 | [AgentTeams #1829 固定提交](https://github.com/agentscope-ai/AgentTeams/commit/95be2218f6190791e609bb2956ac30c48274bec4) |

### 新项目：先验收再立项

| 候选 | 状态 | 核验问题与转正条件 | 上游证据 |
| --- | --- | --- | --- |
| **Brood** · `dextermiguel/brood` | 🔎 观察，不占待认领名额 | 12 月 5 日建仓，已有原创 Elixir/OTP 监督树。下一步从 supervisor 追到命名 Agent 的投递与持久化，检查测试能否说明进程重启前后，未处理消息会恢复、重发还是丢失。能用源码与可复查用例讲清一个行为后，再开独立拆解；监督树本身不证明重启不丢。 | [固定版本监督树](https://github.com/dextermiguel/brood/blob/dadc399adfaef42cb9a5e2b99c9a1b7db30c16f6/server/lib/brood/server/mesh/supervisor.ex) |

---

## 五、12 月 12 日雷达：待认领与候选

以下演进单只补对应旧篇。若 `E2` 已有人在改同一文件，`E3` 给同一负责人接续，或等 `E2` 合并后再做，避免两支同时改同一篇。

| 任务 ID | 状态 | 目标文件（位于 `src/data/teardowns/`） | 核心拆解问题与验收 | 上游证据 |
| --- | --- | --- | --- | --- |
| **T-19-E3** | 🟡 待认领 | `agentteams-collab-os.ts` | **同名 Worker 换了 Matrix 账号，旧派单还能转过去吗？** 固定一条尚未被原生运行时接收的旧派单：确认身份漂移后应报失败，旧单对新账号投递次数为零；随后显式改派，新派单只走新账号。另用已被接收、身份不变和查找暂时失败做对照。核验的是路由，不是在线送达；与 E2 的热更新判定分开。 | [AgentTeams #1818 固定提交](https://github.com/agentscope-ai/AgentTeams/commit/e5b4cc00128bc20c2787b5e68e6f7c9b1f44b14a) |
| **T-10-E3** | 🟡 待认领 | `openviking-context-db.ts` | **撤掉进程内投递保护后，串行责任转移到了哪？** 从 ExternalTask 追到 QueueFS，对比同一账号同一目标的带键 Compile、不同目标的带键任务和升级前残留的无键消息；核对旧消息为什么要先排空。区分投递串行、Task/Work 状态恢复与外部动作恰好一次，不能混写。 | [OpenViking #9275 固定提交](https://github.com/volcengine/OpenViking/commit/f94b4d56a11a29d6df4124f0256882a6b3a5d545) |
| **T-18-E3** | 🟡 待认领 | `deerflow-superagent.ts` | **断点恢复后，子 Agent 凭什么复用父 Agent 的 Skill 视图？** 对照正常开跑和从待执行工具节点恢复，核对检查点存下的名称与版本，以及复用前如何验证并保留该版本。验收同名同版本可复用；同名但版本变更、缺失或验证失败则隔离运行。不把已上线的批处理版本固定（E1）当成同一路径。 | [DeerFlow #9020 固定提交](https://github.com/bytedance/deer-flow/commit/0e4afd8b1cf6cd07b75e33035ad7b9544abc4ab6) |

### 新项目：先验收再立项

| 候选 | 状态 | 核验问题与转正条件 | 上游证据 |
| --- | --- | --- | --- |
| **Codant** · `devnomad-byte/codant` | 🔎 观察，不占待认领名额 | 12 月 6 日建仓，已有原创事件总线订阅和有界队列。先用仓库自带测试检查慢客户端被限流或断开后，从旧序号重新订阅会怎样，分清有界队列、断线恢复和持久化保证；能讲清一个可复查行为再立项。 | [固定版本订阅实现](https://github.com/devnomad-byte/codant/blob/d129353b7e98ad7b584dd7f226f481b280c5fb55/packages/api/src/bus-subscription-pump.ts) |

---

## 六、12 月 13 日雷达：待认领与候选

本轮只补已有拆解，不新建文章。下列不同文件可以并行；AgentTeams 的 E2、E3、E4 按顺序合并，或交同一负责人顺序处理。领演进单时用本节表格而不是 §一的新建文件模板。合并前对照最新 `main`：保留原 `commitSha` 和已有 `evolutionLog`，本单新增记录只出现一次；三个常规检查通过不替代这一步。

| 任务 ID | 状态 | 目标文件（位于 `src/data/teardowns/`） | 核心拆解问题与验收 | 上游证据 |
| --- | --- | --- | --- | --- |
| **T-19-E4** | 🟡 待认领 · E2/E3 后接续 | `agentteams-collab-os.ts` | **文件验收了，最终会不会发回请求会话？** 对照旧版省略清单会选入全部已验收文件，新版省略或传空数组只回报告。指定一个已验收的产物版本 ID，核对同名其他版本未入选、未验收 ID 被拒、未选文件仍在任务存储。用相同请求重试，再用省略替换空数组验证冲突。区分入队附件清单与 Matrix 实际收件；没有投递证据不宣称收件成功。 **12 月 14 日补验收**：把唯一必交文件放在第七个子任务，沿 `nextOffset` 用真实 `taskId` 核对提交、产物 ID 和版本；两页间节点变化但总数不变时，不得只凭总数宣称覆盖，返回版本改变则重新核对。分页只缩小模型可见输出，页外证据不可核仍可能阻断普通读取；强制结束可保留报告，但不能把不可核证据算作已验收或将该文件发出。 | [AgentTeams #1859 固定提交](https://github.com/agentscope-ai/AgentTeams/commit/ef1cd385c99469c4592c235222681a640cd6322a) · [AgentTeams #1866 固定提交](https://github.com/agentscope-ai/AgentTeams/commit/02743790e2d4c45ccd36f9b7c62cd58452b883d1) |
| **T-06-E2** | 🟡 待认领 | `opencode-subagent.ts` | **子 Agent 还能再派一层吗？** 固定对照 v2.5.1 默认一层与新提交默认两层。用 root → general → grandchild 验证第二层能创建、第三层不创建；另对照 explore 仍不能委派，以及配置深度 1 时子会话不展示委派工具或嵌套 `agent()` 指引，仍保留 `llm()` 指引。分别记录工具展示与实际建会话；不把子会话深度当成并行数、用量或外部 CLI 调度。 | [v2.5.1 稳定版源码](https://github.com/anomalyco/opencode/blob/v2.5.1/packages/core/src/session/subagent-depth.ts) · [OpenCode #70264 固定提交](https://github.com/anomalyco/opencode/commit/a1fe8545aa49ba558a20d8201f21e9b6140c1389) |
| **T-20-E1** | 🟡 待认领 | `serena-lsp-mcp.ts` | **实现查询返回空，何时才查类型层级？** 对照按名称查类或接口时普通实现结果非空则原样返回、为空才降级查子类型；方法查空和直接按位置查实现不走同一降级。区分服务器不支持、结果被项目范围过滤，以及返回间接子类。用两个合成候选演示：命中类型不等于当前工作流使用它，需另核注册或调用点。 | [Serena #2023 固定提交](https://github.com/oraios/serena/commit/4484201fa8b91416aacd88f49e7b713367fa4635) |

### 新项目：先验收再立项

| 候选 | 状态 | 核验问题与转正条件 | 上游证据 |
| --- | --- | --- | --- |
| **Tau** · `li-yazhou/tau` | 🔎 观察，不占待认领名额 | 12 月 6 日建仓，有实际审批协调器。用本地假事件源对照批准、超时拒绝与取消，检查是否只结算一次、是否清掉待决记录；分清同进程的待决列表与重启后恢复，不把内存状态写成持久保证。 | [固定版本审批协调器](https://github.com/li-yazhou/tau/blob/44ce2a531b103a03a3f398663f146870848fa18e/packages/agent/src/approval-coordinator.ts) |

---

## 七、12 月 14 日雷达：待认领与候选

优先 **T-18-E2**（[验收补充见 §四](#四12-月-11-日雷达待认领与候选)）；AgentTeams 的分页与强制结束补进 [T-19-E4](#六12-月-13-日雷达待认领与候选)，不重复派单。DeerFlow 的 E2、E3、E4 共用一个文件，由同一人接续，或等前一单合并后再开后一单。Cognee 是独立新篇，可并行。

| 任务 ID | 状态 | 目标文件（位于 `src/data/teardowns/`） | 核心拆解问题与验收 | 上游证据 |
| --- | --- | --- | --- | --- |
| **T-18-E4** | 🟡 待认领 · E2/E3 后接续 | `deerflow-superagent.ts`（已有，仅补演进） | **子任务调用进了主账本，没报 Token 怎么办？** 从子任务回调追到父任务 RunJournal；用已报告用量、明确报告零、缺用量、迟到用量和重复终态回报作对照。核对运行中不提前结算待定项、实测值归到实际模型、最终缺失仍记一次调用但不编造 Token，重复回报不双计。只验证本地归集，不推断账单。 | [DeerFlow #9235 固定提交](https://github.com/bytedance/deer-flow/commit/d34d8618d9e9a4e13cd638ea973e58018a4615be) |
| **T-25** | 🟡 待认领 · 新拆解 | `cognee-code-graph-checkouts.ts`（仅新建此文件） | **代码图按 checkout 隔离，为什么刚加的符号仍可能查不到？** 固定 v1.6.13，从查询入口追到 Enola 进程、索引载入与刷新。用 A→B→A 验证两个进程、各建一次索引且 A 不重启；再给 A 加一个函数，挂起刷新，对照旧图查不到与刷新完成后查到。图上未命中不等于工作树没有该符号；核对正常停止清理，不宣称自动空闲回收、多租户隔离或崩溃后必定清理。未装 Enola 导致测试跳过须明示。 | [Cognee v1.6.13](https://github.com/topoteretes/cognee/releases/tag/v1.6.13) · [分 checkout 的进程实现](https://github.com/topoteretes/cognee/commit/e030e3ee5d81509e510035032ae0b991a004b10c) · [发布版验收源码](https://github.com/topoteretes/cognee/blob/v1.6.13/cognee/tests/unit/tasks/code_graph/test_enola_serve.py) |

### 新项目：先验收再立项

| 候选 | 状态 | 核验问题与转正条件 | 上游证据 |
| --- | --- | --- | --- |
| **Memory Doctor** · `yonetomo113/memory-doctor` | 🔎 观察，不占待认领名额 | 有实际计划、文件哈希复验和恢复逻辑。仅对临时样例测试：明细已写但主文件未换、主文件已换但登记仍为 `prepared`、后来另有编辑。分别核对主文件哈希、明细和登记状态；不能只看退出码，也不把单文件原子替换当成多文件事务。 | [固定版本应用实现](https://github.com/yonetomo113/memory-doctor/blob/99373c68627f078818a21d779eae3646c2f0a751/memory_doctor.py#L3868-L3974) · [恢复前检查](https://github.com/yonetomo113/memory-doctor/blob/99373c68627f078818a21d779eae3646c2f0a751/memory_doctor.py#L4255-L4329) |

---

## 八、多 AI 并发合并与汰换纪律

1. **一单一条独立分支**（或 `git worktree`）：`git checkout -b teardown/<id>`。新拆解只新增 `src/data/teardowns/<id>.ts`；演进单只改表内对应的已有文件。
2. **源码真实性红线**：
   - `commitSha` 必须是从真实克隆仓库 `git rev-parse HEAD` 获取的真实 SHA；
   - `sourceFiles` 中每条路径必须在对应 Commit 下真实存在；
   - `diagramSvg`（如有）必须使用 CSS 变量（`var(--bg-elevated)`、`var(--text)`、`var(--accent)` 等），禁止硬编码 `#fff` / `#000`。
3. **自动门禁**：合并前必跑 `npm run check:data && npm run lint && npm run build`。
4. **淘汰巡检**：定期运行 `npm run watch:repos` 刷新 `watch/radar-latest.md`，超过 90 天无提交标红 `STALE` 的仓库直接移出高频监控。
