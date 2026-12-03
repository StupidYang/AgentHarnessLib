# AgentHarnessLib v2 升级计划：一线开源项目源码拆解与演进雷达

> **制定日期**：2026-12-03  
> **核心目标**：将站点重心从「通用基础教程 + 博客导读」升级为 **「钉死 Commit 的一线开源 Agent Harness 源码拆解 + 持续演进雷达」**，按子系统横切面（上下文、记忆、检索/RAG、多 Agent/Subagent、沙箱与协议）持续追踪并拆解全网最前沿的工程实现。

---

## 一、为什么升级 & 与现有内容的关系

| 板块 | 新定位 | 更新频率 |
| --- | --- | --- |
| **基础教程 Step 00–11 & Labs** | 保留为**最小原理底座**（帮助读者建立心智模型，读懂真实大型仓库的源码） | 低频维护（仅修 Bug） |
| **一手文献库（30 篇）** | 保留为**思想背景参考** | 按需补充高含金量论文 |
| **🆕 源码拆解（Source Teardowns）** | **核心主板块**：拉取一线开源仓库真实代码，钉死 Commit SHA，按子系统深拆数据结构、状态机、不变量与横向对比 | 每周 / 每双周深拆 1–2 个子系统 |
| **🆕 演进雷达（GitHub Radar）** | **自动化增量层**：定期扫描监控仓库的关键目录 PR / Release / 重构 Commit，过滤噪音，产出“本周架构变更简报”与候选深拆清单 | 每周自动巡检 |

---

## 二、首批前沿开源监控仓库清单（15 个标杆项目）

原则：**宁缺毋滥，只收有原创工程实现的一线仓库，踢掉纯 Prompt 套壳框架。**

### 赛道 A：全栈 Coding / Agent Harness（5 个）

| 仓库 | 语言 | 核心看点 | 重点监控目录 / 关键词 |
| --- | --- | --- | --- |
| [`openai/codex`](https://github.com/openai/codex) | Rust | `compact.rs` 上下文压缩、`memories/` 两阶段记忆巩固、`rollout/` 持久化、`agents_store`/`spawn` 子代理、`app-server` 双向 JSON-RPC、OS 沙箱 | `codex-rs/core/src/compact*`, `codex-rs/memories/`, `codex-rs/rollout/`, `codex-rs/app-server/`, `codex-rs/core/src/agent*` |
| [`anomalyco/opencode`](https://github.com/anomalyco/opencode) | TypeScript | `build` / `plan` 双模式权限切换、原生 Subagent 探索与执行、多模型会话状态与 TUI/桌面端协议 | `packages/opencode/src/session/`, `agent/`, `tool/`, `permission/` |
| [`deepseek-ai/deepseek-harness`](https://github.com/deepseek-ai/deepseek-harness) | TypeScript | 全插件化主循环、不可变事件 Log + Surface 替换式压缩、Unicode 码点工具剪枝、OS 级沙箱 | `docs/subsystems/`, `packages/`, `compaction`, `sandbox` |
| [`google-gemini/gemini-cli`](https://github.com/google-gemini/gemini-cli) | TypeScript | 超长上下文窗口治理、Session Checkpointing、本地沙箱与 MCP 集成 | `packages/core/src/core/`, `tools/`, `telemetry/`, `mcp/` |
| [`earendil-works/pi`](https://github.com/earendil-works/pi)（Pi / `pi-mono`） | TypeScript | 极简可 hack 的 Agent Runtime、扩展与工具自修改机制、轻量化循环设计 | `packages/agent/`, `packages/coding-agent/`, `extensions/` |

### 赛道 B：专职 Agent Memory 与跨会话演化（4 个）

| 仓库 | 语言 | 核心看点 | 重点监控目录 / 关键词 |
| --- | --- | --- | --- |
| [`letta-ai/letta`](https://github.com/letta-ai/letta) | Python | 类 OS 虚拟内存分页（Core / Archival / Recall Memory）、Agent 自编辑记忆块、长程状态管理 | `letta/agents/`, `letta/memory/`, `letta/services/` |
| [`mem0ai/mem0`](https://github.com/mem0ai/mem0) | Python / TS | 事实抽取、冲突检测与去重更新（ADD / UPDATE / DELETE）、多作用域记忆存储 | `mem0/memory/`, `mem0/graphs/`, `mem0/vector_stores/` |
| [`getzep/graphiti`](https://github.com/getzep/graphiti) | Python | 双时间轴知识图谱（Bi-temporal Knowledge Graph）、事实生效/失效时间推理与实体演化 | `graphiti_core/edges.py`, `nodes.py`, `search/` |
| [`NousResearch/hermes-agent`](https://github.com/NousResearch/hermes-agent) | Python | 跨会话用户建模、从经验自动创建/精炼 Skill、轨迹导出与 RL 闭环 | `memory/`, `skills/`, `trajectories/` |

### 赛道 C：代码检索、语义工具与 RAG（3 个）

| 仓库 | 语言 | 核心看点 | 重点监控目录 / 关键词 |
| --- | --- | --- | --- |
| [`oraios/serena`](https://github.com/oraios/serena) | Python | 基于 LSP 的符号级（Symbol-level）代码检索、引用追踪与原子重构 MCP，替代脆弱行号/正则替换 | `src/serena/tools/`, `src/solidlsp/` |
| [`topoteretes/cognee`](https://github.com/topoteretes/cognee) | Python | 本地优先图谱 + 向量混合记忆、代码库索引与 MCP 接入 | `cognee/modules/retrieval/`, `cognee/tasks/` |
| [`hq-bench/repo-premium`](https://github.com/hq-bench/repo-premium) | Python | 蚂蚁公开的代码检索基准与实现：整文件 BM25、去模板噪声、Generate-then-Grep 与 RRF 融合 | `src/`, `scripts/`, `eval/` |

### 赛道 D：多 Agent 编排、Subagent 与规范闭环（3 个）

| 仓库 | 语言 | 核心看点 | 重点监控目录 / 关键词 |
| --- | --- | --- | --- |
| [`google/adk-python`](https://github.com/google/adk-python) | Python | `Session` 与 `Working Context` 编译管道（Processors）、Artifact 句柄化、最小作用域委派与 A2A 协议 | `src/google/adk/flows/`, `sessions/`, `memory/`, `artifacts/` |
| [`openai/openai-agents-python`](https://github.com/openai/openai-agents-python) | Python | 轻量 Handoff、Guardrails、Tracing 与托管工具编排原语 | `src/agents/handoffs.py`, `guardrail.py`, `tracing/`, `run.py` |
| [`didi/helixharness`](https://github.com/didi/helixharness) | Python / Shell | `Propose → Apply → Archive` 工件隔离、Red-first 独立验收脚本与多宿主降级矩阵 | `examples/`, `hooks/`, `specs/` |

---

## 三、源码拆解（Teardown）标准规格

每篇源码拆解必须严格区别于“读 README 写总结”，硬性包含以下 7 个要素：

1. **钉死版本锚点**：明确标注 `repo`、`commit SHA`（或 Release tag）、拆解日期与对应子系统标签（`compaction` / `memory` / `subagent` / `retrieval` / `runtime-protocol` / `sandbox`）。
2. **源码地图（File Map）**：列出真正起作用的核心文件路径 + 函数/结构体名 + GitHub 固定 Commit 链接，读者点开就能直达源码。
3. **核心数据结构与状态机**：提炼关键 Type / Struct / DB Schema 与状态流转，配一张主题自适应的原创 SVG 架构图。
4. **工程不变量（Invariants）与边界处理**：重点挖出“为什么不写成最简单的版本？”——例如并发锁、工具配对守恒、KV-Cache 前缀保护、失败重试、崩溃恢复、权限绕过边界。
5. **横向对比（Cross-Repo Diff）**：同一个子系统，与另外 1–2 个标杆仓库怎么做的差异对照（例如 `Codex compact.rs` vs `DeepSeek Harness surfaceOp` vs `Google ADK Processor`）。
6. **演进记录（Evolution Log）**：后续若监控雷达发现某 PR 重构或推翻了旧实现，直接在原拆解下追加一条带 PR 链接的演进条目（`v1 → v2 为什么改`）。
7. **可借鉴的工程自查与最小复现**：给出 3–4 条可直接迁移到自家 Harness 的落地要点。

---

## 四、自动化 GitHub 监控雷达（Radar）设计

### 1. 配置文件：`watch/repos.json`
记录 15 个监控仓库的 `owner/repo`、所属赛道、关注的 `pathPrefixes`（只关心核心子系统目录，过滤 UI/样式/翻译/依赖升级）和关键词。

### 2. 巡检脚本：`scripts/watch-repos.mjs`
- 通过 GitHub API（支持 `GITHUB_TOKEN` 提额）拉取每个仓库自上次巡检以来的：
  - 最新 Release 列表；
  - 命中 `pathPrefixes` 的合并 PR / 关键 Commit（过滤 `chore(deps)`、`bump`、`docs:`、`typo` 等噪音）。
- 输出结构化候选报告到 `watch/radar-latest.json`（及 Markdown 摘要），按**架构影响度**打分标出值得深拆的 PR。

### 3. 运行方式（二选一或组合）
- **本地按需 / 定时巡检**：用 `/schedule` 或本地任务每周一运行 `node scripts/watch-repos.mjs`，自动生成本周架构变更简报，人工挑选 1–2 个高价值变更交给 Agent 拉源码做深拆。
- **GitHub Actions 每周自动跑**：新增 `.github/workflows/radar.yml`（`cron` 每周触发），自动更新雷达数据或开 PR 供审阅合并。

---

## 五、站点数据结构与页面演进规划

不破坏现有任何路由和打卡存储，按两步增量演进：

- **Phase 1（先内容打样，不搞大改版）**：
  - 在 `src/types.ts` 新增 `SourceTeardown` 类型（含 `repo`、`commitSha`、`subsystem`、`sourceFiles[]`、`invariants[]`、`crossRepoCompare[]`、`evolutionLog[]`）；
  - 新增 `src/data/teardowns.ts` 与新一级导航页 **`源码拆解`（`#/teardowns`）**，支持按 **子系统横切面**（上下文压缩 / 记忆 / 检索 RAG / Subagent / 协议与沙箱）和 **项目仓库** 筛选，并把首页首屏重点入口切向「源码拆解」。
- **Phase 2（接入雷达与横向矩阵）**：
  - 上线 `watch/repos.json` + `scripts/watch-repos.mjs`；
  - 在 `源码拆解` 页顶部或独立标签增加「演进雷达（最近更新的标杆 PR）」与「同子系统跨仓库横向对比表」。

---

## 六、第一战执行计划：从 `openai/codex` 开刀

直接以 **`openai/codex`（`codex-rs`）** 作为全站首套源码深度拆解标杆，按以下 4 篇递进推进（全部浅克隆最新 `main` 到本地临时目录，逐行读真实 Rust 源码并钉死 Commit SHA）：

1. **拆解 #01（首发打样）：`openai/codex` 上下文压缩与窗口管理（`codex-rs/core/src/compact.rs`）**
   - 拆清：什么时候触发自动/远程压缩、如何保护工具调用配对与提示词缓存前缀、压缩失败或超限的降级策略；并与 `DeepSeek Harness`、`Google ADK` 做横向源码对照。
2. **拆解 #02：`openai/codex` 两阶段后台记忆巩固（`codex-rs/memories/` + `codex-rs/rollout/`）**
   - 拆清：Phase 1 Rollout 抽取与过滤 → Phase 2 巩固写入 `MEMORY.md` / `raw_memories.md` → Read 路径指令注入与引用统计，对比 `Letta` / `Mem0` / Anthropic Dreaming。
3. **拆解 #03：`openai/codex` 多 Agent 与 Subagent 委派（`codex-rs/core/src/agents_store.rs` & `spawn.rs`）**
   - 拆清：子会话隔离、工具与权限收敛、并发控制与父子状态回收，对比 `OpenCode` 与 `Google ADK`。
4. **拆解 #04：`openai/codex` 运行时协议与 OS 沙箱（`codex-rs/app-server/` + `sandbox`）**
   - 拆清：`Thread / Turn / Item` 双向 JSON-RPC 审批挂起恢复，以及 macOS Seatbelt / Linux Landlock-seccomp / Windows 沙箱的真实边界。

---

### 下一步立刻开始
1. 浅克隆 `openai/codex` 最新 `main` 到临时工作目录，锁死 `HEAD` Commit SHA；
2. 精读 `codex-rs/core/src/compact.rs` 及关联上下文管理代码，产出全站第一篇真正“钉死 Commit + 附核心源码路径 + 原创状态机 SVG + 跨仓库横向对比”的深度源码拆解，并搭好站点 `源码拆解` 板块骨架。
