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

## 三、多 AI 并发合并与汰换纪律

1. **一单一条独立分支**（或 `git worktree`）：`git checkout -b teardown/<id>`，只新增 `src/data/teardowns/<id>.ts`。
2. **源码真实性红线**：
   - `commitSha` 必须是从真实克隆仓库 `git rev-parse HEAD` 获取的真实 SHA；
   - `sourceFiles` 中每条路径必须在对应 Commit 下真实存在；
   - `diagramSvg`（如有）必须使用 CSS 变量（`var(--bg-elevated)`、`var(--text)`、`var(--accent)` 等），禁止硬编码 `#fff` / `#000`。
3. **自动门禁**：合并前必跑 `npm run check:data && npm run lint && npm run build`。
4. **淘汰巡检**：定期运行 `npm run watch:repos` 刷新 `watch/radar-latest.md`，超过 90 天无提交标红 `STALE` 的仓库直接移出高频监控。
