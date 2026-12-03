# 多 AI 并行源码拆解任务看板（零冲突协作 SOP）

本仓库已升级为**插件式自动发现架构**：
- 新增一篇源码拆解，**只需新建 1 个文件**：`src/data/teardowns/<id>.ts`（`export default teardown`）；
- **无需修改** `index.ts`、`types.ts`、`DiagramRenderer.tsx` 或任何页面文件；
- 多个 AI（Codex / Claude Code / Cursor / Antigravity）可各自在独立分支或 `git worktree` 中并行认领不同任务，合回 `main` **零文件冲突**。

---

## 一、给任意 AI 领单的通用指令（直接复制发送）

把 `<TASK_ID>` 换成下表中的任务编号（如 `T-02`）即可发给任意 AI：

> 请阅读 `docs/TEARDOWN-TASK-BOARD.md` 与 `src/types.ts` 中的 `SourceTeardown` 类型定义，并参考标杆样板 `src/data/teardowns/codex-compaction.ts`。
> 认领任务 **`<TASK_ID>`**：
> 1. 将目标 GitHub 仓库浅克隆（`git clone --depth 1`）到本机临时目录（**切勿克隆到 `AgentHarnessLib` 仓库内部**），记录精确的 `HEAD` Commit SHA（40 位）。
> 2. 逐行阅读目标子系统的真实源码，只写源码中实际存在的文件路径、函数/结构体名、数据结构与边界处理，严禁看 README 瞎编。
> 3. **只新建 1 个文件**：`src/data/teardowns/<id>.ts`（`id` 必须与文件名一致），包含：钉死 `commitSha`、`sourceFiles`、`diagramSvg`（可选，使用 CSS 变量，严禁写死 `#fff`/`#000` 或 `<script>`）、结构化 `sections`、`invariants`、`crossRepoCompare` 与 `engineeringChecklist`。不要修改仓库中其他共享文件。
> 4. 本地运行 `npm run check:data`、`npm run lint`、`npm run build`，全部 0 error / 0 warning 后汇报完成并给出可合并的 commit。

---

## 二、首批任务认领看板（T-01 ～ T-15）

| 任务 ID | 状态 | 目标仓库 | 子系统 (`subsystem`) | 输出文件（唯一新建文件） | 核心拆解问题 |
| --- | --- | --- | --- | --- | --- |
| **T-01** | ✅ 样板已完成 | `openai/codex` | `compaction` | `src/data/teardowns/codex-compaction.ts` | `compact.rs` 本地/远程压缩触发、历史重构、工具配对与前缀缓存保护 |
| **T-02** | ⬜ 待认领 | `openai/codex` | `memory` | `src/data/teardowns/codex-memories.ts` | `codex-rs/memories/` Phase 1 Rollout 抽取 → Phase 2 巩固写入 `MEMORY.md` → Read 注入 |
| **T-03** | ⬜ 待认领 | `openai/codex` | `subagent` | `src/data/teardowns/codex-subagent.ts` | `agents_store.rs` / `spawn.rs` 子代理派生、作用域隔离与父子状态回收 |
| **T-04** | ⬜ 待认领 | `openai/codex` | `runtime-protocol` | `src/data/teardowns/codex-app-server.ts` | `codex-rs/app-server/` 双向 JSON-RPC、Thread/Turn/Item 状态机与审批挂起恢复 |
| **T-05** | ⬜ 待认领 | `openai/codex` | `sandbox` | `src/data/teardowns/codex-sandbox.ts` | macOS Seatbelt / Linux Landlock+seccomp / Windows 沙箱实现与权限边界 |
| **T-06** | ⬜ 待认领 | `anomalyco/opencode` | `subagent` | `src/data/teardowns/opencode-subagent.ts` | `build` / `plan` 双模式切换与原生 Subagent 会话隔离、权限控制实现 |
| **T-07** | ⬜ 待认领 | `deepseek-ai/deepseek-harness` | `compaction` | `src/data/teardowns/deepseek-compaction.ts` | 不可变日志 + `surfaceOp` 替换检查点、并发锁与 `toolResultPruner` 源码深拆 |
| **T-08** | ⬜ 待认领 | `google-gemini/gemini-cli` | `compaction` | `src/data/teardowns/gemini-cli-context.ts` | 超大上下文压缩、Session Checkpointing 与工具截断机制 |
| **T-09** | ⬜ 待认领 | `earendil-works/pi` | `runtime-protocol` | `src/data/teardowns/pi-minimal-harness.ts` | 极简 Agent Loop、扩展钩子与自修改工具机制的源码设计 |
| **T-10** | ⬜ 待认领 | `letta-ai/letta` | `memory` | `src/data/teardowns/letta-memory-paging.ts` | Core / Archival / Recall 三层记忆分页与 Agent 自编辑工具实现 |
| **T-11** | ⬜ 待认领 | `mem0ai/mem0` | `memory` | `src/data/teardowns/mem0-fact-update.ts` | 事实抽取、语义去重与冲突决策（ADD / UPDATE / DELETE / NOOP）管线源码 |
| **T-12** | ⬜ 待认领 | `getzep/graphiti` | `memory` | `src/data/teardowns/graphiti-bitemporal.ts` | 双时间轴知识图谱（`valid_at` / `invalid_at`）边失效与混合检索实现 |
| **T-13** | ⬜ 待认领 | `NousResearch/hermes-agent` | `memory` | `src/data/teardowns/hermes-self-evolution.ts` | 跨会话用户建模、经验沉淀 Skill 与轨迹导出闭环源码 |
| **T-14** | ⬜ 待认领 | `oraios/serena` | `retrieval` | `src/data/teardowns/serena-lsp-mcp.ts` | 基于 SolidLSP 的符号级检索、引用图与原子重构工具实现 |
| **T-15** | ⬜ 待认领 | `google/adk-python` | `compaction` | `src/data/teardowns/adk-context-processors.ts` | `Session` 与 `Working Context` Processor 管道、Artifact 卸载与作用域委派源码 |

---

## 三、多 AI 并发合并纪律

1. **一单一条独立分支**（或 `git worktree`）：`git checkout -b teardown/<id>`，只新增 `src/data/teardowns/<id>.ts`。
2. **质量红线**：
   - `commitSha` 必须是从真实克隆仓库 `git rev-parse HEAD` 获取的真实 SHA；
   - `sourceFiles` 中每条路径必须在对应 Commit 下真实存在；
   - `diagramSvg`（如有）必须使用 CSS 变量（`var(--bg-elevated)`、`var(--text)`、`var(--accent)` 等），禁止硬编码 `#fff` / `#000`；
   - 严禁把 README 宣传语当源码事实，必须写清**真实不变量与局限边界**。
3. **自动门禁**：合并前必跑 `npm run check:data && npm run lint && npm run build`。
4. **周期巡检**：随时可运行 `npm run watch:repos`（建议配 `GITHUB_TOKEN`）生成 `watch/radar-latest.md`，将新冒出的架构重构 PR 补充到本看板。
