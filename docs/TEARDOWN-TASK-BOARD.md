# 源码拆解任务看板

选题 AI 用[每日巡检提示词](./prompts/daily-radar.md)，写稿 AI 用[看板写稿提示词](./prompts/teardown-writer.md)。入口是本页的**当前队列**。下方历史批次保留原日期、当时的状态和已采用证据，不能凭旧标题重复领单。

## 一、当前队列与交接方式

- 每日巡检维护本页与雷达。文章作者以任务号建独立分支，核对未合并 PR，按目标文件排除冲突。作者交回任务号、检查结果、PR 和部署证据，由巡检或集成者回填状态。状态依次为待认领、在写、待合并、已合并待部署、已上线。实际未部署时不得提前标上线。
- 每单只改对应的 `src/data/teardowns/<文件名>`。每篇的基准用 git rev-parse HEAD 读取完整对象 ID。第二个提交涉及的文件单独写 commitSha 和 lines，正文 evidence 指向该条 id。逐条核对实际分支、对照测试和读者能复查的输入，详见 [AGENTS.md](../AGENTS.md)。
- 表中实验是验收设计，实际运行范围看文章的“复核这个例子”和交付记录。上游提交日期、本站核验日期和发布日期分开。用 `npm run watch:repos` 的样本定位线索，不能通过标题自动立项。

### 2026-12-17 · 每日巡检

常规证据窗口：2026-12-15 01:22 UTC 至 2026-12-17 01:55 UTC。Cognee、OpenSandbox 另补查此前未覆盖区间，已加固定版本证据，尚未审完更早窗口。常规窗口用默认分支 Git 历史及 GitHub 提交列表辅助，不把已读标题当逐条源码审阅；历史读取失败或窗口边界不完整的仓库仍需补查。固定版本不自动等于已发版；下表是建议验收，未执行上游测试。先核对在写 PR，同目标文件串行。

| 任务 | 状态 / 优先级 | 项目 · 子系统 | 唯一目标文件 | 选题与最小验收 | 固定版本证据 |
| --- | --- | --- | --- | --- | --- |
| **T-53** | 待认领 · P1 | `topoteretes/cognee` · memory | `cognee-empty-graph-recall.ts` | **图谱还没建好，为什么不能把整个召回都报空？** 用相同请求比较全空和已填充但查询出错；混合召回保留会话结果，常规响应可附系统提示，纯上下文不注入。未验真正存储故障。 | [实现](https://github.com/topoteretes/cognee/blob/4fb106d3954fd87fd437b7ca52db7a9d6bb98093/cognee/api/v1/recall/recall.py#L1299-L1334) · [测试](https://github.com/topoteretes/cognee/blob/4fb106d3954fd87fd437b7ca52db7a9d6bb98093/cognee/tests/unit/api/v1/recall/test_recall_warmup.py#L1237-L1278) |
| **T-54** | 待认领 · P1 | `opensandbox-group/OpenSandbox` · runtime-protocol | `opensandbox-watch-client-eof.ts` | **Go WatchFiles 返回 nil，能证明监听完整结束吗？** 已合并代码没有 PR 描述中的中断哨兵。做 init→EOF、终止事件→EOF、无事件以及读取失败对照；先验证合并版再写，不把 nil 当无缺口。与 T-48 服务端收尾不同。 | [实现](https://github.com/opensandbox-group/OpenSandbox/blob/65ad82d99bc7d6d546a7e0e67d1e8fc13428b86a/sdks/sandbox/go/filesystem_watch.go#L69-L105) · [测试](https://github.com/opensandbox-group/OpenSandbox/blob/65ad82d99bc7d6d546a7e0e67d1e8fc13428b86a/sdks/sandbox/go/filesystem_watch_test.go#L59-L165) · [共享解析器](https://github.com/opensandbox-group/OpenSandbox/blob/65ad82d99bc7d6d546a7e0e67d1e8fc13428b86a/sdks/sandbox/go/streaming.go#L64-L88) |
| **T-55** | 待认领 · P2 | `opensandbox-group/OpenSandbox` · evals-observability | `opensandbox-telemetry-startup.ts` | **把可选遥测发现挪到后台，第一批指标去哪了？** 分别中断发现和成功注册，核对启动不等待、注册前不会补发指标、关停收束后台；作者测量不能当本地结果。 | [实现](https://github.com/opensandbox-group/OpenSandbox/blob/1107927a7c0b5784872c344646d919468a03bf40/components/execd/pkg/telemetry/init.go#L70-L100) · [测试](https://github.com/opensandbox-group/OpenSandbox/blob/1107927a7c0b5784872c344646d919468a03bf40/components/execd/pkg/telemetry/startup_test.go) |
| **T-56** | 待认领 · P1 | `opensandbox-group/OpenSandbox` · runtime-protocol | `opensandbox-snapshot-recovery.ts` | **快照恢复写数据库失败，是否应该立刻把快照判失败？** 阻断一次元数据写入再恢复，观察行仍待恢复；区分存储错误与实际运行时失败。SQLite 测试不代表线上 PostgreSQL 或集群。 | [实现](https://github.com/opensandbox-group/OpenSandbox/blob/10daf76c68c7655af08bbac5f97d3817604a364d/server/opensandbox_server/services/snapshot_service.py#L764-L801) · [测试](https://github.com/opensandbox-group/OpenSandbox/blob/10daf76c68c7655af08bbac5f97d3817604a364d/server/tests/test_snapshot_service.py) |
| **T-57** | 待认领 · P1 | `1jehuang/jcode` · runtime-protocol | `jcode-mcp-shared-discovery.ts` | **多个进程共享 MCP，断开后会不会自动执行两次？** 对照匹配和不匹配的配置，再停止拥有进程；在途调用报错而不重放，后续显式调用可恢复。未验证其他平台、真实服务或权限配置。 | [实现](https://github.com/1jehuang/jcode/blob/5103e0fed30f60d2395d3674b8a0e69cfcc47e31/crates/jcode-base/src/mcp/client/shared_stdio.rs) · [测试](https://github.com/1jehuang/jcode/blob/5103e0fed30f60d2395d3674b8a0e69cfcc47e31/crates/jcode-app-core/src/tool/tests/mcp_startup.rs) · [冷启动前置改动](https://github.com/1jehuang/jcode/commit/05dcb97bba9acce1596eb378ffb23a6075b4d90d) |
| **T-58** | 待认领 · P2 | `mem0ai/mem0` · memory | `mem0-ts-owned-vector-store.ts` | **Memory 重置或关闭时，谁负责关闭向量存储？** 对照由实例创建与传入的存储，观察 reset/close 的资源释放和重建次数。未验第三方驱动的现场占用。 | [实现](https://github.com/mem0ai/mem0/blob/0cb85aede67ed1f814ec3e243f6c02622c902208/mem0-ts/src/oss/src/memory/index.ts) · [测试](https://github.com/mem0ai/mem0/blob/0cb85aede67ed1f814ec3e243f6c02622c902208/mem0-ts/src/oss/tests/memory.init.test.ts) |
| **T-59** | 待认领 · P1 | `UKGovernmentBEIS/inspect_ai` · evals-observability | `inspect-ai-eval-export.ts` | **评测结束可转轨迹，逐任务导出又能保留什么？** 同一多轮虚拟日志对照全量和逐任务转换，分别核对 ATIF 带工具回合和 EEE 评测记录；列转换损失。不以格式合法证明轨迹完整。 | [实现](https://github.com/UKGovernmentBEIS/inspect_ai/blob/fff36dca998ae802361c737d63c6b19d49884f13/src/inspect_ai/log/_convert.py) · [测试](https://github.com/UKGovernmentBEIS/inspect_ai/blob/fff36dca998ae802361c737d63c6b19d49884f13/tests/log/test_convert_atif.py) |
| **T-60** | 待认领 · P1 | `OpenHands/software-agent-sdk` · runtime-protocol | `openhands-resume-missing-tool.ts` | **历史系统提示引用了已删除的工具类，旧会话还能恢复吗？** 用含已删除类名的旧事件和可解析事件作对照，核实恢复继续但不能把已删除工具当可调用。不能外推所有损坏事件。 | [实现](https://github.com/OpenHands/software-agent-sdk/blob/fb3ed3877cff804f0bd8444b2180fc88d9b29cbe/openhands-sdk/openhands/sdk/event/llm_convertible/system.py) · [测试](https://github.com/OpenHands/software-agent-sdk/blob/fb3ed3877cff804f0bd8444b2180fc88d9b29cbe/tests/sdk/conversation/local/test_resume_damaged_event_file.py) |
| **T-61** | 待认领 · P1 | `OpenHands/software-agent-sdk` · runtime-protocol | `openhands-socket-replay-order.ts` | **重放期间发生错误，客户端先看到同步还是错误？** 模拟重放和在途请求重叠，记录 sync、拒绝回复以及关闭顺序。确认不会在客户端完成初始同步前先交错插入回复。未跑真实 WebSocket。 | [实现](https://github.com/OpenHands/software-agent-sdk/blob/398332049d5be37071c837f4ed569d0a4f53a3a6/openhands-agent-server/openhands/agent_server/session_socket.py) · [测试](https://github.com/OpenHands/software-agent-sdk/blob/398332049d5be37071c837f4ed569d0a4f53a3a6/tests/agent_server/test_session_socket.py) |
| **T-62** | 待认领 · P1 | `agno-agi/agno` · runtime-protocol | `agno-agentos-mcp-durable-tasks.ts` | **MCP 任务由第一个 worker 启动，第二个能接着读状态吗？** 用两 worker 的官方测试核对 ID、进度跟随与取消状态；不把跨 worker 状态跟随写成任意崩溃后恰好一次。 | [实现](https://github.com/agno-agi/agno/blob/304a47bb3f4a148b99fe9d0a2a84c63424451db4/libs/agno/agno/os/mcp_tasks.py) · [测试](https://github.com/agno-agi/agno/blob/304a47bb3f4a148b99fe9d0a2a84c63424451db4/libs/agno/tests/unit/os/test_mcp_tasks.py) |
| **T-63** | 待认领 · P2 | `google/adk-python` · runtime-protocol | `google-adk-event-id-index.ts` | **事件多了之后，去重是否一定要重新扫整段历史？** 比较索引开关下追加同一旧事件，以及新事件追加；确认结果一致、读取路径不同。未跑吞吐，不外推到其他 SessionService。 | [实现](https://github.com/google/adk-python/blob/e8c8a136a6dc275cd537c458df10e99211702624/src/google/adk/sessions/in_memory_session_service.py) · [测试](https://github.com/google/adk-python/blob/e8c8a136a6dc275cd537c458df10e99211702624/tests/unittests/sessions/test_session_service.py) |
| **T-64** | 待认领 · P1 | `google/adk-python` · runtime-protocol | `google-adk-request-input-result-field.ts` | **结构化答复真有 result 字段，恢复工作流会把它错当外壳吗？** 构造同名普通字段和旧信封两个输入，对照回填完整对象而非误剥一层。未覆盖其他输入协议的全部形态。 | [实现](https://github.com/google/adk-python/blob/3510ebf4568e172024eb65eefa72d5a3301218d0/src/google/adk/workflow/utils/_rehydration_utils.py) · [测试](https://github.com/google/adk-python/blob/3510ebf4568e172024eb65eefa72d5a3301218d0/tests/unittests/workflow/utils/test_rehydration_utils.py) |
| **T-65** | 待认领 · P2 | `agentscope-ai/agentscope` · evals-observability | `agentscope-stream-provider-metadata.ts` | **流式进度发出以后，最终 token 统计会不会改掉先前的快照？** 保留第一块对象，向模拟流补结束用量，再比对历史对象和最终 ID；空内容仍可携带元数据。只涵盖对应适配器，不外推所有厂商。 | [实现](https://github.com/agentscope-ai/agentscope/blob/cf5e6303f4e3ec33c01d86ce6151f1790a95562e/src/agentscope/model/_anthropic/_model.py) · [测试](https://github.com/agentscope-ai/agentscope/blob/cf5e6303f4e3ec33c01d86ce6151f1790a95562e/tests/model_anthropic_test.py) |
| **T-66** | 待认领 · P2 | `langchain-ai/deepagents` · evals-observability | `deepagents-benchmark-model-limits.ts` | **不同模型跑同一评测，额度从哪里取才不混口径？** 构造完整 profile、无 profile 加覆盖值、缺字段样本，核对上下文和输出限制分别传递。配置解析不等于实际模型限额或成绩。 | [实现](https://github.com/langchain-ai/deepagents/blob/eefad42cead7919b3ff0f0894af68c4f47dbb8b0/.github/scripts/evals/model_limits.py) · [测试](https://github.com/langchain-ai/deepagents/blob/eefad42cead7919b3ff0f0894af68c4f47dbb8b0/.github/scripts/tests/evals/test_model_limits.py) |
| **T-67** | 待认领 · P1 | `openclaw/openclaw` · runtime-protocol | `openclaw-interrupted-chat-outcome.ts` | **聊天已经写出一半，用户中止后怎么区分取消和成功？** 对照正常完成、失败和已记录中断的部分输出；验证取消状态与部分正文可并存。不拿客户端超时当作业务成功或线上 SLA。 | [实现](https://github.com/openclaw/openclaw/blob/fe28d80a3e9dbca57bd957c5dffc0d482d1b7e14/src/gateway/server-methods/chat-send-agent-dispatch.ts) · [测试](https://github.com/openclaw/openclaw/blob/fe28d80a3e9dbca57bd957c5dffc0d482d1b7e14/src/gateway/server-methods/chat.directive-tags.test.ts) |
| **T-68** | 待认领 · P2 | `heygen-com/hyperframes` · runtime-protocol | `hyperframes-render-dependency-reproducibility.ts` | **指定版本和浮动依赖，断网渲染的行为为什么不一样？** 把生成产物的依赖解析当成可验证契约。对照默认固定版本及浮动版本、CDN 可用与不可用、带完整性校验与不带；不承诺整份项目离线或预览等价。 | [实现](https://github.com/heygen-com/hyperframes/blob/3eaf9df9fe76660a16ca1715b683817d8ee8c83e/packages/producer/src/services/bundledScripts.ts) · [测试](https://github.com/heygen-com/hyperframes/blob/3eaf9df9fe76660a16ca1715b683817d8ee8c83e/packages/producer/src/services/bundledScripts.test.ts) |
| **T-69** | 待认领 · P2 | `openclaw/openclaw` · retrieval | `openclaw-voyage-dimension-parity.ts` | **为索引设了向量维度，查询和缓存是不是也跟着变？** 用非默认维度走查询、索引和批处理并核对缓存键。未测试实际跨版本重建或远端检索质量。 | [实现](https://github.com/openclaw/openclaw/blob/0a670ca0dfbb6fbb12a3a0d1a258b143d336b458/extensions/voyage/memory-embedding-adapter.ts) · [测试](https://github.com/openclaw/openclaw/blob/0a670ca0dfbb6fbb12a3a0d1a258b143d336b458/extensions/voyage/embedding-batch.test.ts) |
| **T-70** | 待认领 · P1 | `langchain-ai/deepagents` · subagent | `deepagents-talon-outcome-owner.ts` | **Planner 和 worker 能报告进度，谁才可以交付最终结果？** 用同一份委派任务对照主代理、计划者与 worker 的结果发布权限，核查测试中的实际交接，不将结构化归属等同于端到端结果可靠。 | [实现](https://github.com/langchain-ai/deepagents/blob/88312bb631aa40884a8be4870c14bb0750942b92/libs/talon/deepagents_talon/planner.py) · [测试](https://github.com/langchain-ai/deepagents/blob/88312bb631aa40884a8be4870c14bb0750942b92/libs/talon/tests/unit_tests/test_outcome_ownership.py) |
| **T-08-E1** | 待认领 · P1 | `google-gemini/gemini-cli` · compaction | `gemini-cli-context.ts` | **旧工具结果已经折叠，再压一次还能省空间吗？** 对照旧预览标记、小结果及多条合并达到净字节收益；重复运行不重复折叠。字节预算不是模型 token 指标。 | [实现](https://github.com/google-gemini/gemini-cli/blob/35d7eb307023e641a2b744feb4f4f1d6f6ec91ea/packages/core/src/context/chatCompressionService.ts) · [测试](https://github.com/google-gemini/gemini-cli/blob/35d7eb307023e641a2b744feb4f4f1d6f6ec91ea/packages/core/src/context/chatCompressionService.test.ts) |
| **T-04-E5** | 待认领 · P1 | `openai/codex` · runtime-protocol | `codex-app-server.ts` | **真正的工具输出、委派和自动化输入，应当在协议上用同一种事件吗？** 以固定版本的队列和请求测试区分输入种类，以及各自接受的载荷。核对旧客户端兼容边界，不把标记字段当身份认证。 | [实现](https://github.com/openai/codex/blob/16dc7ef1e1e334790a685683969d64c4190d66e7/codex-rs/core/src/session/turn_input.rs) · [测试](https://github.com/openai/codex/blob/16dc7ef1e1e334790a685683969d64c4190d66e7/codex-rs/app-server/tests/suite/v2/turn_start.rs) |
| **T-03-E4** | 待认领 · P2 | `openai/codex` · subagent | `codex-subagent.ts` | **派生线程继承相同推理档位，为什么不必再写一条更新？** 用相同覆盖值和明确不同档位比较事件与状态，分清继承和实际变更。与 E3 同文件，串行；不外推其它派生方式。 | [实现](https://github.com/openai/codex/blob/97e38a422d6c5eb733f07b22487090cb354bcf98/codex-rs/core/src/session/reasoning_effort.rs) · [测试](https://github.com/openai/codex/blob/97e38a422d6c5eb733f07b22487090cb354bcf98/codex-rs/core/tests/suite/agent_control_tests.rs) |
| **T-21-E2** | 待认领 · P1 | `openai/openai-agents-python` · runtime-protocol | `openai-agents-run-boundaries.ts` | **取消发生在 runner 清理阶段，后续资源还会释放吗？** 用阶段化测试检查清理中取消；另核对记忆入队阶段被取消时沙箱也要释放。使用 stub，不宣称所有资源提供方或实际请求都已验证。 | [实现](https://github.com/openai/openai-agents-python/blob/f7ac2cad8e334d781edc43ec7e1b7362093242f1/src/agents/run.py) · [测试](https://github.com/openai/openai-agents-python/blob/f7ac2cad8e334d781edc43ec7e1b7362093242f1/tests/sandbox/test_runtime.py) · [记忆入队另一固定提交](https://github.com/openai/openai-agents-python/commit/9d839c474599dfd4b2490a527f99c4126fe80bff) |
| **T-23-E3** | 待认领 · P1 | `TelegramMessenger/Dictator` · runtime-protocol | `telegram-dictator-host-vm.ts` | **断流后什么时候可以重放，什么时候只能让用户继续？** 固定请求，在工具前和已经开始工具工作后分别断流；保留完成的工作，工具后的回合不盲重试。E2 同文件须串行；未验线上模型。 | [实现](https://github.com/TelegramMessenger/Dictator/blob/a39130d1150ed9d1f47126cf5bc56d0239a5439f/Sources/HarnessCore/TurnInterruption.swift) · [测试](https://github.com/TelegramMessenger/Dictator/blob/a39130d1150ed9d1f47126cf5bc56d0239a5439f/Tests/HarnessCoreTests/TurnInterruptionTests.swift) |
| **T-25-E3** | 待认领 · P1 | `topoteretes/cognee` · retrieval | `cognee-code-graph-checkouts.ts` | **状态给了文件哈希，能证明这一条查询读到了我的修改吗？** v1.6.14 失败重建保留旧时间和哈希，成功但元数据不可读时清空哈希。查询取时间在 RPC 前，刷新中相同时间也不能证明原子配对。保留 v1.6.13 基准，未验证实际并发。 | [实现](https://github.com/topoteretes/cognee/blob/4fb106d3954fd87fd437b7ca52db7a9d6bb98093/cognee/tasks/code_graph/enola_serve.py#L279-L315) · [测试](https://github.com/topoteretes/cognee/blob/4fb106d3954fd87fd437b7ca52db7a9d6bb98093/cognee/tests/unit/tasks/code_graph/test_enola_serve.py#L474-L601) · [查询取样时机](https://github.com/topoteretes/cognee/blob/4fb106d3954fd87fd437b7ca52db7a9d6bb98093/cognee/tasks/code_graph/enola_serve.py#L401-L413) |
| **T-28-E2** | 待认领 · P1 | `google/adk-python` · memory | `google-adk-memory-consistency.ts` | **只重存会话的后半截，会抹掉历史记忆吗？** 比较完整会话、截短窗口以及先显式删除再写回的控制，验证窗口之外记录保留和明确删除不复活。不外推持久化服务。 | [实现](https://github.com/google/adk-python/blob/6574a4fe3d425fe1e73ad6583f84bf14c535fb73/src/google/adk/memory/in_memory_memory_service.py) · [测试](https://github.com/google/adk-python/blob/6574a4fe3d425fe1e73ad6583f84bf14c535fb73/tests/unittests/memory/test_in_memory_memory_service.py) |
| **T-26-E3** | 待认领 · P1 | `bytedance/deer-flow` · runtime-protocol | `deerflow-persistent-workers.ts` | **两次目标更新时间戳相同，列表和详情会取到同一个最新检查点吗？** 把两个更新的时间固定成相同，核对顺序和 latest_checkpoint_id；未验不同存储并发写。E2 同文件串行。 | [实现](https://github.com/bytedance/deer-flow/blob/495ea4c290d44acf0438005e82ca67572cd7965f/backend/packages/harness/deerflow/client.py) · [测试](https://github.com/bytedance/deer-flow/blob/495ea4c290d44acf0438005e82ca67572cd7965f/backend/tests/test_client.py) |
| **T-18-E9** | 待认领 · P1 | `bytedance/deer-flow` · compaction | `deerflow-superagent.ts` | **同名待办提醒，为什么不能按名字一律从摘要里删掉？** 对照真实调用方输入、内部提醒、历史格式，再跑重复压缩；只有标记匹配的内部提醒丢弃，保留用户内容。不要把二者与输入权限混为一谈。 | [实现](https://github.com/bytedance/deer-flow/blob/4e1441fe3710c8380d804cb9dddfb5e872f3bd65/backend/packages/harness/deerflow/agents/middlewares/summarization_middleware.py) · [测试](https://github.com/bytedance/deer-flow/blob/4e1441fe3710c8380d804cb9dddfb5e872f3bd65/backend/tests/test_todo_compaction.py) |
| **T-18-E10** | 待认领 · P2 | `bytedance/deer-flow` · evals-observability | `deerflow-superagent.ts` | **一条模型调用报告了异常大的缓存命中，为什么不能先汇总再限幅？** 对照正常和越界记录逐调用并汇总；限制每条 cache read 不让一个异常污染其它调用。E9 完成后再改同文件，不以回归证明供应商账单。 | [实现](https://github.com/bytedance/deer-flow/blob/e01ac221afee55d64d1d39d717a92964ac788a97/backend/packages/harness/deerflow/subagents/token_collector.py) · [测试](https://github.com/bytedance/deer-flow/blob/e01ac221afee55d64d1d39d717a92964ac788a97/backend/tests/test_token_usage_by_model.py) |
| **T-37-E1** | 待认领 · P1 | `agno-agi/agno` · runtime-protocol | `agno-mcp-url-elicitation.ts` | **同一套 MCP 询问进入 Team 时，谁恢复哪个被暂停的运行？** 在 Team 和成员用相同链接及应答输入，核对恢复对应运行；对照不支持的流程边界。接在 T-37 基线后串行，不混入 AgentOS 任务持久化。 | [实现](https://github.com/agno-agi/agno/blob/50e323f548f98db0ce4f1ffbc5cc7f40df619baa/libs/agno/agno/agent/_tools.py) · [测试](https://github.com/agno-agi/agno/blob/50e323f548f98db0ce4f1ffbc5cc7f40df619baa/libs/agno/tests/unit/tools/test_mcp_pause.py) |
| **T-39-E1** | 待认领 · P1 | `opensandbox-group/OpenSandbox` · sandbox | `opensandbox-create-cancellation.ts` | **同一创建取消流程，Docker 和 Kubernetes 都有回滚证据吗？** 保留原 Kubernetes 证据，另按 Docker 上游测试在创建中途取消，核对收尾与状态形状。未验证真集群；T-39 完成后串行。 | [实现](https://github.com/opensandbox-group/OpenSandbox/blob/7dad650cf95095c0a24af6080f5654bfbb3f80fe/server/opensandbox_server/services/docker/docker_service.py) · [测试](https://github.com/opensandbox-group/OpenSandbox/blob/7dad650cf95095c0a24af6080f5654bfbb3f80fe/server/tests/test_routes_create_delete.py) |
| **T-45-E1** | 待认领 · P2 | `openai/openai-agents-python` · runtime-protocol | `openai-agents-a2a-unknown-outcome.ts` | **解析嵌套 A2A 回复，为什么每一层不应该复制同一批内容？** 用深层结构在 mock 对端测试保留字段，同时检查冲突输入的拒绝边界。未实测生产内存峰值；在 T-45 后串行。 | [实现](https://github.com/openai/openai-agents-python/blob/546bd5bdd838a10834889ca917113590640efc72/src/agents/extensions/a2a/client.py) · [测试](https://github.com/openai/openai-agents-python/blob/546bd5bdd838a10834889ca917113590640efc72/tests/extensions/a2a/test_client.py) |

**观察，不领单：** [Deer-Flow #9312](https://github.com/bytedance/deer-flow/pull/9312) 仍未合并。HyperFrames 的计划预览与应用之间存在版本边界，暂留观察；转正前补齐可验证的命令级回归并说明与本站已有审批/恢复文章的差别。Cognee 的 Hermes 插件版本更新不等于 1.6.14 已用于该插件。

### 2026-12-16 · 每日巡检

以下是本轮已核实实现和行为证据、去重后可接手的全部选题。上游均按固定提交核对，不暗示已发版；验收是建议方案，未在本轮运行上游测试。同目标文件串行。证据窗口：2026-12-13 01:22 UTC 至 2026-12-16 01:22 UTC；雷达是 Atom 样本，不代表整个窗口的每个提交都已逐行复核。

| 任务 | 状态 / 优先级 | 项目 · 子系统 | 唯一目标文件 | 选题与最小验收 | 固定版本证据 |
| --- | --- | --- | --- | --- | --- |
| **T-40** | 待认领 · P1 | `opensandbox-group/OpenSandbox` · sandbox | `opensandbox-go-endpoint-readiness.ts` | **沙箱报告 Running，为什么 SDK 还不能返回可用句柄？** 区别于 T-39 的服务端回滚，这是 SDK 的接入契约。模拟 Running 后端点暂未分配、随后可见；指定的暂态错误会重试，普通 404 不等，关闭健康探测仍须取得端点。共享超时预算；只有一次清理尝试，未验证真集群回收。 | [实现](https://github.com/opensandbox-group/OpenSandbox/blob/74de453f1bcc084c18c77e445407d8d1e6177b49/sdks/sandbox/go/sandbox.go) · [测试](https://github.com/opensandbox-group/OpenSandbox/blob/74de453f1bcc084c18c77e445407d8d1e6177b49/sdks/sandbox/go/sandbox_endpoint_readiness_test.go) |
| **T-41** | 待认领 · P1 | `OpenHands/software-agent-sdk` · evals-observability | `openhands-acp-cost-currency.ts` | **同一次会话有 USD 和 EUR，为什么不能直接加总？** ACP 成本增量必须保留币种。两次 mock 确认同币种累加、跨币种分别汇总；成本未变化不要猜价或补写。未验第三方 ACP 实际报文和汇率。 | [实现](https://github.com/OpenHands/software-agent-sdk/blob/cdd2e146a6bb85337a4a6f0124fe81c6ebb4ebe7/openhands-sdk/openhands/sdk/agent/acp_agent.py) · [测试](https://github.com/OpenHands/software-agent-sdk/blob/cdd2e146a6bb85337a4a6f0124fe81c6ebb4ebe7/tests/sdk/agent/test_acp_agent.py) |
| **T-42** | 待认领 · P1 | `UKGovernmentBEIS/inspect_ai` · evals-observability | `inspect-ai-partial-log-audit.ts` | **评测日志有一条读不出来，其他评测还要不要核？** 把不可读当成独立核验结果，不丢其余可验证的评测。构造一条不可读记录和两组可读评测，确认返回报告同时列出失读与已检查对象，并保留失败退出信号。未验真实对象存储的权限或归档恢复。 | [实现](https://github.com/UKGovernmentBEIS/inspect_ai/blob/5205035eeb8a018cb37b68105f8f5a876d4c5bdf/src/inspect_ai/log/_tamper_evident/_tamper_check.py) · [测试](https://github.com/UKGovernmentBEIS/inspect_ai/blob/5205035eeb8a018cb37b68105f8f5a876d4c5bdf/tests/log/test_tamper_evident_store.py) |
| **T-43** | 待认领 · P1 | `topoteretes/cognee` · memory | `cognee-session-lesson-watermark.ts` | **一次提炼有两条经验，第二条写入失败还能推进水位吗？** 单独拆记忆写入原子边界，不重复 T-25 的代码图索引。令缓存拒收第二条，断言本轮不推进水位；再次执行补齐，第一条保留。未覆盖多实例并发与崩溃后的完整恢复。 | [实现](https://github.com/topoteretes/cognee/blob/a227b368460639e39cd185e1b2ac6495ecea4253/cognee/infrastructure/session/agent_context_extraction.py) · [测试](https://github.com/topoteretes/cognee/blob/a227b368460639e39cd185e1b2ac6495ecea4253/cognee/tests/unit/infrastructure/session/test_lesson_write_failure.py) |
| **T-44** | 待认领 · P1 | `langchain-ai/deepagents` · runtime-protocol | `deepagents-talon-cache-stable-mcp.ts` | **工具目录变化时，能否保留缓存前缀又不丢工具审批？** 与 T-38 的历史工具兼容不同，Talon 将稳定入口和当前目录分开。先后重载两个目录，核对入口声明稳定、调度使用当前目录、普通许可判断仍走目标工具；再核对压缩后仍可调用。未量实际缓存命中或费用。 | [实现](https://github.com/langchain-ai/deepagents/blob/aff24311fe2eaa076bccbc452f3cc6506fb85010/libs/talon/deepagents_talon/mcp_middleware.py) · [测试](https://github.com/langchain-ai/deepagents/blob/aff24311fe2eaa076bccbc452f3cc6506fb85010/libs/talon/tests/unit_tests/test_mcp_adapter.py) |
| **T-45** | 待认领 · P1 | `openai/openai-agents-python` · runtime-protocol | `openai-agents-a2a-unknown-outcome.ts` | **远端任务提交结果不明，客户端该重发还是先对账？** A2A 可选客户端把任务继续、只读核对与远端取消分开。用上游 mock 对照远端任务 ID 已知和响应中断；未知结果不能当成没提交，本地取消也不等于取消无关远端工作。未验真实第三方实现互通。 | [实现](https://github.com/openai/openai-agents-python/blob/80deee41e4bd6c40b640707853f8197756b584bb/src/agents/extensions/a2a/client.py) · [测试](https://github.com/openai/openai-agents-python/blob/80deee41e4bd6c40b640707853f8197756b584bb/tests/extensions/a2a/test_client.py) |
| **T-46** | 待认领 · P2 | `google/adk-python` · evals-observability | `google-adk-judge-rationale.ts` | **评测只给分时，能否区分评分器依据和运行元数据？** 同样的响应分数接入带或不带依据的 mock judge，核对返回结构与 CLI 呈现；原始依据不是真值证明。未测跨模型评分一致性，和 T-42 的日志可用性不是一题。 | [实现](https://github.com/google/adk-python/blob/cf5334bf61bc7cd509b4629046d864faca7cadcb/src/google/adk/evaluation/llm_as_judge.py) · [测试](https://github.com/google/adk-python/blob/cf5334bf61bc7cd509b4629046d864faca7cadcb/tests/unittests/evaluation/test_local_eval_service.py) |
| **T-47** | 待认领 · P2 | `topoteretes/cognee` · memory | `cognee-mcp-session-memory-loop.ts` | **MCP 记忆怎么从这一轮对话变成可检索的长期经验？** 从一次会话轮次交接到反馈、提炼，核对默认模式按协议发现与调用，并验证未知会话不能被当作有归属的对象写入。区别于 T-43 的持久化水位；未验真实后端耗时与收敛质量。 | [实现](https://github.com/topoteretes/cognee/blob/8ddf84a33f9489b58cbe66433386aab62cc52a4e/cognee-mcp/src/server.py) · [测试](https://github.com/topoteretes/cognee/blob/8ddf84a33f9489b58cbe66433386aab62cc52a4e/cognee-mcp/tests/test_session_tools.py) |
| **T-48** | 待认领 · P2 | `opensandbox-group/OpenSandbox` · runtime-protocol | `opensandbox-watch-stream-lifetime.ts` | **文件监听流自己结束时，谁保证最后一个回调不再使用请求对象？** 只拆资源释放与回调收束。让监听根目录消失并排空流，使用上游生命周期测试，核对处理器返回前收束定时回调及释放监听名额。未运行竞态检测，不讨论授权攻击或绕过。 | [实现](https://github.com/opensandbox-group/OpenSandbox/blob/a2208160a3696958fbe87b5baedecc0f42ff10ee/components/execd/pkg/web/controller/filesystem_watch.go) · [测试](https://github.com/opensandbox-group/OpenSandbox/blob/a2208160a3696958fbe87b5baedecc0f42ff10ee/components/execd/pkg/web/controller/filesystem_watch_linux_test.go) |
| **T-49** | 待认领 · P1 | `google/adk-python` · runtime-protocol | `google-adk-single-turn-output.ts` | **工作流单轮节点先收到思考片段，为什么不能马上写空答案？** 已有 T-28 讲记忆回滚，这里独立讲工作流输出契约。按顺序喂思考、空内容、可见媒体、最终文本；检查只有可见输出才入结果，同时浅复制事件不会串改。未验带 schema 的全部输出路径。 | [实现](https://github.com/google/adk-python/blob/c8d13ae90bc9dde43efb6c6b04b44d8aff31acb7/src/google/adk/workflow/_llm_agent_wrapper.py) · [测试](https://github.com/google/adk-python/blob/c8d13ae90bc9dde43efb6c6b04b44d8aff31acb7/tests/unittests/workflow/test_llm_agent_as_node.py) |
| **T-50** | 待认领 · P1 | `1jehuang/jcode` · runtime-protocol | `jcode-sdk-send-cleanup.ts` | **发送请求写入失败，先注册的等待器和事件流谁收？** 对照写入拒绝与正常收到接受回执。核对事件流监听、等待器和计时器都释放，正常路径结果不变。未做长时间内存轮廓或真实断网。 | [实现](https://github.com/1jehuang/jcode/blob/2e2c5b677761ef446eb903e774539aa782c9ef16/sdk/typescript/src/client.ts) · [测试](https://github.com/1jehuang/jcode/blob/2e2c5b677761ef446eb903e774539aa782c9ef16/sdk/typescript/test/send-cleanup.test.ts) |
| **T-51** | 待认领 · P1 | `1jehuang/jcode` · runtime-protocol | `jcode-adopted-task-completion.ts` | **重启后接管后台任务，什么时候才能标已完成？** 先把接管任务的尾部输出刷新完成，再发布终态；状态快照用原子替换避免读到半份。验收打开旧状态句柄并等待作业结束，分别检查旧快照、当前状态及最后一段输出。未验断电刷盘保证。 | [实现](https://github.com/1jehuang/jcode/blob/a8334c702c476afa87a197ad3a1a03ecd2b81f43/crates/jcode-base/src/background/progress.rs) · [测试](https://github.com/1jehuang/jcode/blob/a8334c702c476afa87a197ad3a1a03ecd2b81f43/crates/jcode-base/src/background/tests.rs) |
| **T-52** | 待认领 · P2 | `github/gh-aw` · runtime-protocol | `github-agentic-workflows-idle-queue-tick.ts` | **队列巡检没有工作，如何和漏输出或真正派发区分？** 用合法的显式 idle 和一个有效工作项对照；前者不发工作、不消耗派发限额，错误角色或混合批次仍拒绝。未实测 GitHub 托管账单，派发限额不等于计费。 | [实现](https://github.com/github/gh-aw/blob/5e7a0efb0ae75d2cfbc5d39e13181080c7e69e64/actions/setup/js/work_queue_mcp_server.cjs) · [测试](https://github.com/github/gh-aw/blob/5e7a0efb0ae75d2cfbc5d39e13181080c7e69e64/actions/setup/js/work_queue_mcp_server.test.cjs) |
| **T-01-E2** | 待认领 · P1 | `openai/codex` · compaction | `codex-compaction.ts` | **异步摘要期间新到的对话，哪些保留、怎么标给模型？** 在 #68315 过滤推理项后，#68319 仅在剩余后缀非空且配置前后边界时包裹消息。保留已重建上下文在边界之外。比较只到推理项与另有新消息；未量模型理解或不同目录配置。 | [实现](https://github.com/openai/codex/blob/1a9bbd441d6c2a3b5701cfe4df7717597a49e665/codex-rs/core/src/session/compaction_replacement.rs) · [测试](https://github.com/openai/codex/blob/1a9bbd441d6c2a3b5701cfe4df7717597a49e665/codex-rs/core/tests/suite/scenarios.rs) · [关联版本](https://github.com/openai/codex/commit/9cba57fcb74d4c6fece8140ad4bc11ee0f7fc255) |
| **T-03-E3** | 待认领 · P2 | `openai/codex` · subagent | `codex-subagent.ts` | **`codex exec` 的新线程和恢复旧线程，子代理参数一样吗？** 对照新 exec 与 exec resume 的参数解析和启动边界：新增开关走新建会话，恢复路径不接收启动专用开关。未验远程或云端入口。 | [实现](https://github.com/openai/codex/blob/809ed3d5e4d4a83158cde1f4383e173df01fb9bd/codex-rs/exec/src/launch_flags.rs) · [测试](https://github.com/openai/codex/blob/809ed3d5e4d4a83158cde1f4383e173df01fb9bd/codex-rs/exec/src/cli_tests.rs) |
| **T-06-E3** | 待认领 · P1 | `anomalyco/opencode` · subagent | `opencode-subagent.ts` | **父任务已经回复，仍有自己派的子任务时算不算结束？** 原文的异步交付要补上 opt-in join：以同一个父回合比较开关关闭、自己的子任务未结、其他回合拥有的未结子任务和重启后交付。Code Mode 扩展单列证据，不把开发构建默认当稳定版。 | [实现](https://github.com/anomalyco/opencode/blob/4e97712e1cc135002f861dbcff9dfd75ebedb836/packages/core/src/session/run-coordinator.ts) · [测试](https://github.com/anomalyco/opencode/blob/4e97712e1cc135002f861dbcff9dfd75ebedb836/packages/core/test/subagent-join-restart.test.ts) · [关联版本](https://github.com/anomalyco/opencode/commit/78ca3553009438ea4d32146e1cd0a720933c16e3) |
| **T-06B-E2** | 待认领 · P1 | `anomalyco/opencode` · compaction | `opencode-compaction.ts` | **缓存快过期时预先做摘要，下一次请求何时才会用？** 分别驱动缓存还热、已冷且摘要就绪、摘要失败；对照前台保留路径。后续提交把 idle_compaction 恢复为显式开启；不把阈值当作所有模型公约。未接真实缓存。 | [实现](https://github.com/anomalyco/opencode/blob/fed8fefe1394ee2724a5c50df4a4aa962b38e2cb/packages/core/src/session/compaction.ts) · [测试](https://github.com/anomalyco/opencode/blob/fed8fefe1394ee2724a5c50df4a4aa962b38e2cb/packages/core/test/session-compaction.test.ts) · [关联版本](https://github.com/anomalyco/opencode/commit/ca85cea8984bf59b0208f368965753a2a7731254) |
| **T-06D-E4** | 待认领 · P1 | `anomalyco/opencode` · runtime-protocol | `opencode-runtime-protocol.ts` | **升级 OpenCode 后，暂停中的 Code Mode 脚本还能继续吗？** 由宿主版本改为持久化运行格式与引擎相容性判定。对照宿主升级但格式相同、运行格式变化、已发出的工具工作分别记录续跑与清理；不外推任意跨版升级。 | [实现](https://github.com/anomalyco/opencode/blob/987c5a30be0c2370c53108929d0ba5978d6e4a1e/packages/core/src/codemode/tool.ts) · [测试](https://github.com/anomalyco/opencode/blob/987c5a30be0c2370c53108929d0ba5978d6e4a1e/packages/core/test/durable-tool-restart.test.ts) |
| **T-10-E4** | 待认领 · P2 | `volcengine/OpenViking` · retrieval | `openviking-context-db.ts` | **叫 `profile.md` 的用户资源为何会从装配结果里消失？** 区别预设内部路径和恰好同名的普通资源。对照正常资源、同名普通资源、预设目录下资源，核对只有后者仍被过滤；不泛化为所有名字或检索模式。 | [实现](https://github.com/volcengine/OpenViking/blob/2c81ac11b7d6e4650993c2f7291a5c407c0c1f78/openviking/retrieve/context_assembler/gather.py) · [测试](https://github.com/volcengine/OpenViking/blob/2c81ac11b7d6e4650993c2f7291a5c407c0c1f78/tests/retrieve/test_context_assembler_pipeline.py) |
| **T-15-E5** | 待认领 · P1 | `NousResearch/hermes-agent` · subagent | `hermes-self-evolution.ts` | **父会话发出停止，子任务正好开始自动续跑怎么办？** 调度先登记开始、父会话撤销待续跑项、再读取活跃子任务并停止；对照仍待启动与刚启动的两条路径。未验跨进程同类竞态。 | [实现](https://github.com/NousResearch/hermes-agent/blob/3eaf73debd3723bf2c5d946c81f82f7bdfb77d00/agent/subagents/background.py) · [测试](https://github.com/NousResearch/hermes-agent/blob/3eaf73debd3723bf2c5d946c81f82f7bdfb77d00/tests/tools/test_delegate_auto_resume_parent_wins.py) |
| **T-19-E7** | 待认领 · P1 | `agentscope-ai/AgentTeams` · subagent | `agentteams-collab-os.ts` | **恢复扫描怎么少读元数据，又不会漏掉待补送通知？** 相同已核验 ETag 且已结清才可跳过对象读；待恢复、标签不可靠或缓存满继续读。比较第二扫读取次数与恢复结果，列表调用仍发生。未验真实存储负载。 | [实现](https://github.com/agentscope-ai/AgentTeams/blob/3a6962a8fcdba92de51a2e2e3bed435e51f5bcf4/agentteams-controller/internal/server/task_notifications.go) · [测试](https://github.com/agentscope-ai/AgentTeams/blob/3a6962a8fcdba92de51a2e2e3bed435e51f5bcf4/agentteams-controller/internal/server/task_notifications_cache_test.go) |
| **T-19-E8** | 待认领 · P2 | `agentscope-ai/AgentTeams` · subagent | `agentteams-collab-os.ts` | **同一 MinIO 配置短时间重刷，怎么省操作又能重试部分失败？** 对照成功后 20 秒重复调用、超过 30 秒、策略变更和部分失败。短期只跳过重复管理写，不等同持续检测漂移。与 T-19-E7 同目标文件，等 E7 完成再认领。 | [实现](https://github.com/agentscope-ai/AgentTeams/blob/4d74a2bce7669fc3ae25eae8d584053caca7dac6/agentteams-controller/internal/oss/minio_admin.go) · [测试](https://github.com/agentscope-ai/AgentTeams/blob/4d74a2bce7669fc3ae25eae8d584053caca7dac6/agentteams-controller/internal/oss/minio_admin_refresh_test.go) |
| **T-26-E2** | 待认领 · P1 | `bytedance/deer-flow` · runtime-protocol | `deerflow-persistent-workers.ts` | **后台唤醒时模型看见旧提示，为什么日志不能记成新用户输入？** 区分上下文回填和本轮正式接收的用户输入。对照纯唤醒、无新输入的恢复及真实新提示在首次模型调用前暂停；旧用户轮不重复、新提示只写一次。未验其它存储后端。 | [实现](https://github.com/bytedance/deer-flow/blob/3be8c84fd57728bd043ece549ba2a38d7ae71f38/backend/packages/harness/deerflow/runtime/journal.py) · [测试](https://github.com/bytedance/deer-flow/blob/3be8c84fd57728bd043ece549ba2a38d7ae71f38/backend/tests/test_runtime_lifecycle_e2e.py) |
| **T-29-E2** | 待认领 · P2 | `openclaw/openclaw` · compaction | `openclaw-compaction-receipts.ts` | **小提示词或缓存还热，为什么不必重新分类历史答复？** 同模型普通续问保留历史视图，测试用读取计数断言不分类过去回答；对照真正的冷缓存大上下文交接。未测实际 token、延迟或成本。 | [实现](https://github.com/openclaw/openclaw/blob/8fc2c3c7eddc779e14f15180eb877682af9f994f/src/agents/harness/context-handoff.ts) · [测试](https://github.com/openclaw/openclaw/blob/8fc2c3c7eddc779e14f15180eb877682af9f994f/src/agents/harness/context-handoff.test.ts) |
| **T-36-E1** | 待认领 · P1 | `agentscope-ai/agentscope` · runtime-protocol | `agentscope-tool-argument-repair.ts` | **修复 JSON 之后，真正交到工具函数的是字符串还是有类型的对象？** 补齐从语法修补到验证、Python 类型转换与调度的分层。在 mock 工具传入别名和嵌套值，记录校验输入、转换后值和调用；无效参数不得进入工具。未验所有框架适配与用户自定义类型。 | [实现](https://github.com/agentscope-ai/agentscope/blob/a6a86d819ff5bee2f62bfec743f529ba8a58ff0d/src/agentscope/tool/_base.py) · [测试](https://github.com/agentscope-ai/agentscope/blob/a6a86d819ff5bee2f62bfec743f529ba8a58ff0d/tests/tool_middleware_test.py) |

**观察，不领单：** [Deer-Flow #9312](https://github.com/bytedance/deer-flow/pull/9312) 仍未合并。转正前检查最终合并版：本地改写工具结果后，后续请求必须以仍与本地记录一致的历史为准；对照保留原回复和修改回复两组输入。不要提前写成已生效。清单外的 HarnessLab、AgentLedger 本轮未见近期开源机制更新，不入板；jcode 已核验实际实现与主分支，纳入长期雷达。

**覆盖说明：** 检查了 32 个仓库的雷达样本；高频仓另外核了提交历史。Cognee 和 OpenSandbox 的分支历史未完整回溯到窗口起点，只对能固定版本的条目立项。不以样本代替发布记录，不把未覆盖当无变化。

### 2026-12-15 · 评测、轨迹和可靠性

本批五篇新文和七篇复核已上线，由 [PR #1](https://github.com/StupidYang/AgentHarnessLib/pull/1) 合并。对应 [Pages 部署](https://github.com/StupidYang/AgentHarnessLib/actions/runs/49487636764) 成功，已逐个打开文章核对，不需重复领取。

| 任务 | 状态 / 优先级 | 项目 · 子系统 | 唯一目标文件 | 选题与最小验收 | 固定版本证据 |
| --- | --- | --- | --- | --- | --- |
| **T-32** | 已上线 · P0 | `harbor-framework/harbor` · evals-observability | `harbor-regrade-retry.ts` | **原任务超时了，重新评分拿到 0 分，还要再跑一遍吗？** 把原任务的错误、重评自己的异常、评分结果分开。站内已有评测方法，这里可以落到队列到底会重试几次。单步任务保留一次历史限流错误，让评分器正常给出 0 分。核对评分只执行一次，原错误仍在。再让重评环境首次启动超时，观察它多尝试一次。 | [实现 532f244](https://github.com/harbor-framework/harbor/blob/532f244b89d546fb4dd39448be09c4526c784661/src/harbor/trial/queue.py) · [测试](https://github.com/harbor-framework/harbor/blob/532f244b89d546fb4dd39448be09c4526c784661/tests/unit/test_regrade.py) |
| **T-33** | 已上线 · P0 | `UKGovernmentBEIS/inspect_ai` · evals-observability | `inspect-ai-choice-scoring.ts` | **单选题正确答案是 A，模型答 A/B，为什么以前也能得分？** 接着美团的评测器校准写。固定模型输出，改解析器就能改变分数，读者可以自己判断是哪一层改进了。把 A、A/B、A 后跟解释分别交给单选解析器。再切换多选设置，看多个标签能否被完整提取。分开记录原文、解析结果和给分。 | [实现 8de4b92](https://github.com/UKGovernmentBEIS/inspect_ai/blob/8de4b925552b6d4bc92053d11ae78fe5f1d67dc1/src/inspect_ai/solver/_multiple_choice.py) · [测试](https://github.com/UKGovernmentBEIS/inspect_ai/blob/8de4b925552b6d4bc92053d11ae78fe5f1d67dc1/tests/solver/test_multiple_choice.py) |
| **T-34** | 已上线 · P0 | `langchain-ai/langgraph` · runtime-protocol | `langgraph-async-save-failure.ts` | **第一步保存失败，为什么第二步可能已在跑，第三步却必须停？** 用三步流程讲异步持久化的代价。保存异常被执行循环观察到后，应阻止后续调度。已经发生的外部操作仍然需要单独处理。在节点 one 后令检查点写入失败。节点 two 等待失败信号，检查调用记录里没有 three，且调用方能收到原异常。无需调用模型。 | [实现 067c03a](https://github.com/langchain-ai/langgraph/blob/067c03a126a924fb376f5577e10f8e01462c292b/libs/langgraph/langgraph/pregel/_loop.py) · [测试](https://github.com/langchain-ai/langgraph/blob/067c03a126a924fb376f5577e10f8e01462c292b/libs/langgraph/tests/test_pregel.py) |
| **T-35** | 已上线 · P1 | `OpenHands/software-agent-sdk` · evals-observability | `openhands-trajectory-journal.ts` | **任务完成了，上传一半的执行轨迹还能用来评测吗？** 对比一次写入短暂失败、提交结果不明、重试耗尽。给读者看从本地日志到上传端，各自如何识别重复和缺失。逐个制造写失败和上传中断。对照恢复前后的事件序号，核实重试保留原事件，最终无法写回时会留下缺口记录。 | [实现 861f347](https://github.com/OpenHands/software-agent-sdk/blob/861f3475886c2690c0e05b2d45f91276f0473b21/openhands-sdk/openhands/sdk/trajectory/journal.py) · [测试](https://github.com/OpenHands/software-agent-sdk/blob/861f3475886c2690c0e05b2d45f91276f0473b21/tests/sdk/trajectory/test_capture.py) |
| **T-36** | 已上线 · P1 | `agentscope-ai/agentscope` · runtime-protocol | `agentscope-tool-argument-repair.ts` | **流式工具参数缺了几个字符，自动修复会不会悄悄改了值？** 已有 AgentTeams 偏团队调度。这里补单次工具执行前的解析与拒绝条件，可以直接关联基础课。对照缺少尾括号的数组、带引号的字符串和截断后吞掉分隔符的值。逐例比对原始文本、修复值和异常，避免把能解析当成值正确。 | [实现 082d600](https://github.com/agentscope-ai/agentscope/blob/082d6006161f543e26e06f962c16387cb8322151/src/agentscope/_utils/_common.py) · [测试](https://github.com/agentscope-ai/agentscope/blob/082d6006161f543e26e06f962c16387cb8322151/tests/tool_argument_repair_test.py) |
| **T-37** | 待认领 · P1 | `agno-agi/agno` · runtime-protocol | `agno-mcp-url-elicitation.ts` | **用户点了继续，MCP 服务端为何还能再次要求打开链接？** 现有雷达里尚无独立拆解的项目。用一次外部确认讲清暂停、用户回答与工具确认的区别。分别模拟继续但没回答、明确拒绝、服务端再次要求确认。记录每一步待处理要求及实际工具调用次数。 | [实现 2158392](https://github.com/agno-agi/agno/blob/2158392b93261f4cd8e2b7e037ea0733c067bd52/libs/agno/agno/tools/mcp/pause.py) · [测试](https://github.com/agno-agi/agno/blob/2158392b93261f4cd8e2b7e037ea0733c067bd52/libs/agno/tests/unit/tools/test_mcp_pause.py) |
| **T-38** | 待认领 · P2 | `langchain-ai/deepagents` · runtime-protocol | `deepagents-missing-mcp-tools.ts` | **MCP 服务恢复了，却少了一个历史工具，旧会话还能接着聊吗？** 拆服务连接失败与服务正常但工具已撤两种情况。工具搜索结果仍保留旧引用，下一次模型请求如何处理，值得单篇。在同一线程里先让工具被发现，再撤下它。检查下一次请求如何声明工具，以及何时撤下兼容声明。区分模型提供方。 | [实现 a034066](https://github.com/langchain-ai/deepagents/blob/a034066b1181c1a3d4998429e3f494422a7708a2/libs/code/deepagents_code/mcp_tool_changes.py) · [测试](https://github.com/langchain-ai/deepagents/blob/a034066b1181c1a3d4998429e3f494422a7708a2/libs/code/tests/unit_tests/test_mcp_tool_changes.py) |
| **T-39** | 待认领 · P2 | `opensandbox-group/OpenSandbox` · sandbox | `opensandbox-create-cancellation.ts` | **用户取消创建环境时，远端可能刚创建成功，先等还是先清理？** 补已有本机沙箱文章没展开的远端资源生命周期。把取消请求、在途写入返回、回滚完成放在一条时间线上。让创建调用停在写入中途，再取消本地任务。核对写入结束和回滚的先后顺序，并区分远端写入失败和成功。 | [实现 d1f13ac](https://github.com/opensandbox-group/OpenSandbox/blob/d1f13ac9eaa1037c5274571e850d0af3ac1aa848/server/opensandbox_server/services/k8s/kubernetes_service.py) · [测试](https://github.com/opensandbox-group/OpenSandbox/blob/d1f13ac9eaa1037c5274571e850d0af3ac1aa848/server/tests/k8s/test_kubernetes_service.py) |
| **T-23-E2** | 待认领 · P2 | `TelegramMessenger/Dictator` · sandbox | `telegram-dictator-host-vm.ts` | **文件草稿交给客户端，什么时候才能记作已发送？** 已有宿主与虚拟机拆解，12 月 15 日这次修复适合做短篇。客户端等待用户和实际发送回执可能相隔很久。令客户端返回待用户操作、拒绝或已发送。查看记录何时落盘，待处理与拒绝后的再次尝试是否仍可进入发送流程。 | [实现 e625d46](https://github.com/TelegramMessenger/Dictator/blob/e625d461e05da27cfc9bf5e1bccf80b2c70ebb73/Sources/HarnessCore/SentFiles.swift) · [测试](https://github.com/TelegramMessenger/Dictator/blob/e625d461e05da27cfc9bf5e1bccf80b2c70ebb73/Tests/HarnessCoreTests/SentFilesTests.swift) |

### 同批旧稿复核

| 任务 | 状态 | 唯一目标文件 | 复核重点 |
| --- | --- | --- | --- |
| T-31-E1 | 已上线 | `deerflow-redis-stream-leases.ts` | 对照 27cbb45 与 e231982，分离停止发布、远端释放和删除成功。 |
| T-26-E1 | 已上线 | `deerflow-persistent-workers.ts` | 分开 cc33977 的唤醒与 34d5992 的引用编辑、模型装配。 |
| T-28-E1 | 已上线 | `google-adk-memory-consistency.ts` | 以 a293753e 中实际使用的回滚函数、调用起点与正文 ID 为准。 |
| T-29-E1 | 已上线 | `openclaw-compaction-receipts.ts` | 文件清单、前台收据、空闲预热各自指向正确版本，复核四分之一的文件段预算。 |
| T-30-E1 | 已上线 | `lattice-campaign-recovery.ts` | 同一 Hub 的第一次写入成功、后一次失败，再进入恢复函数能否补齐。 |
| T-24-E1 | 已上线 | `allen-durable-run-resume.ts` | 区分拒绝盲重试和保证外部动作恰好执行一次。 |
| T-25-E2 | 已上线 | `cognee-code-graph-checkouts.ts` | 统一冷启动等待与暖查可能读旧索引的描述。 |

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

- **演进单**：独立分支 `teardown/<任务号小写>`，只改该行指定的已有文件，追加 `evolutionLog`。围绕「以前怎样 → 为什么改 → 现在怎样 → 仍有哪些边界」写；历史基准和原始 `commitSha` 保留，发现错误时同步修正文和图，演进链接指向对应的上游证据。一个目标文件同一时间只安排一个认领者。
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
| **T-10-E2** | ✅ 已上线 | `openviking-context-db.ts` | **检索去重到底按什么计数？** 从请求入口追到会话账本与冷却判断；模拟一次返回同一 URI，接下来 N 次跳过，第 N+1 次重新有资格进入结果。至少测 N=1、N=5 和已有账本继续计数。加一条空召回对照：已有账本的计数前进，但没返回的候选不进冷却；重新具备资格不等于必定召回。 | [OpenViking #8925 固定提交](https://github.com/volcengine/OpenViking/commit/840e997d97dd238f436be9a471ebd894bba47232) |
| **T-18-E2** | ✅ 已上线 | `deerflow-superagent.ts` | **自动摘要失败后，模型请求怎样从超窗中恢复？** 区分历史持久化和请求临时裁剪，查系统提示与输出预留。用假模型验收：首发超限、识别后裁剪只重试一次、再次失败退出；普通 400 不触发此分支，重试前后持久历史一致。 **12 月 14 日补验收**：检查最终序列化的 Responses 请求，不能只验中间层数组。未裁剪的对照组允许沿用 `previous_response_id`；预算主动裁剪和超窗重试都应省略该字段，实际 `input` 含保留历史与当前问题、不含已裁内容，原检查点和响应 ID 保留。用假 Key 在本地生成请求，不打线上 API。 | [DeerFlow #9102 固定提交](https://github.com/bytedance/deer-flow/commit/d127ddb79a9634db753f888dcd767a10e53376a2) · [DeerFlow #9236 固定提交](https://github.com/bytedance/deer-flow/commit/2d7d8f24eb5eda7bfeee1163aa1c2dc66e4dcdcf) |
| **T-19-E2** | ✅ 已上线 | `agentteams-collab-os.ts` | **怎么判断已部署 Worker 支持 Skill 热更新？** 追就绪上报、控制器状态和 API 三处。对照当前 Worker 声明支持、同 Worker 的部分上报、替换 Worker 未声明；核对何时保留、何时清除旧能力及如何回退到重启。能查询能力不等于已实测热更新。 | [AgentTeams #1829 固定提交](https://github.com/agentscope-ai/AgentTeams/commit/95be2218f6190791e609bb2956ac30c48274bec4) |

### 新项目：先验收再立项

| 候选 | 状态 | 核验问题与转正条件 | 上游证据 |
| --- | --- | --- | --- |
| **Brood** · `dextermiguel/brood` | 🔎 观察，不占待认领名额 | 12 月 5 日建仓，已有原创 Elixir/OTP 监督树。下一步从 supervisor 追到命名 Agent 的投递与持久化，检查测试能否说明进程重启前后，未处理消息会恢复、重发还是丢失。能用源码与可复查用例讲清一个行为后，再开独立拆解；监督树本身不证明重启不丢。 | [固定版本监督树](https://github.com/dextermiguel/brood/blob/dadc399adfaef42cb9a5e2b99c9a1b7db30c16f6/server/lib/brood/server/mesh/supervisor.ex) |

---

## 五、12 月 12 日雷达：待认领与候选

以下演进单只补对应旧篇。若 `E2` 已有人在改同一文件，`E3` 给同一负责人接续，或等 `E2` 合并后再做，避免两支同时改同一篇。

| 任务 ID | 状态 | 目标文件（位于 `src/data/teardowns/`） | 核心拆解问题与验收 | 上游证据 |
| --- | --- | --- | --- | --- |
| **T-19-E3** | ✅ 已上线 | `agentteams-collab-os.ts` | **同名 Worker 换了 Matrix 账号，旧派单还能转过去吗？** 固定一条尚未被原生运行时接收的旧派单：确认身份漂移后应报失败，旧单对新账号投递次数为零；随后显式改派，新派单只走新账号。另用已被接收、身份不变和查找暂时失败做对照。核验的是路由，不是在线送达；与 E2 的热更新判定分开。 | [AgentTeams #1818 固定提交](https://github.com/agentscope-ai/AgentTeams/commit/e5b4cc00128bc20c2787b5e68e6f7c9b1f44b14a) |
| **T-10-E3** | ✅ 已上线 | `openviking-context-db.ts` | **撤掉进程内投递保护后，串行责任转移到了哪？** 从 ExternalTask 追到 QueueFS，对比同一账号同一目标的带键 Compile、不同目标的带键任务和升级前残留的无键消息；核对旧消息为什么要先排空。区分投递串行、Task/Work 状态恢复与外部动作恰好一次，不能混写。 | [OpenViking #9275 固定提交](https://github.com/volcengine/OpenViking/commit/f94b4d56a11a29d6df4124f0256882a6b3a5d545) |
| **T-18-E3** | ✅ 已上线 | `deerflow-superagent.ts` | **断点恢复后，子 Agent 凭什么复用父 Agent 的 Skill 视图？** 对照正常开跑和从待执行工具节点恢复，核对检查点存下的名称与版本，以及复用前如何验证并保留该版本。验收同名同版本可复用；同名但版本变更、缺失或验证失败则隔离运行。不把已上线的批处理版本固定（E1）当成同一路径。 | [DeerFlow #9020 固定提交](https://github.com/bytedance/deer-flow/commit/0e4afd8b1cf6cd07b75e33035ad7b9544abc4ab6) |

### 新项目：先验收再立项

| 候选 | 状态 | 核验问题与转正条件 | 上游证据 |
| --- | --- | --- | --- |
| **Codant** · `devnomad-byte/codant` | 🔎 观察，不占待认领名额 | 12 月 6 日建仓，已有原创事件总线订阅和有界队列。先用仓库自带测试检查慢客户端被限流或断开后，从旧序号重新订阅会怎样，分清有界队列、断线恢复和持久化保证；能讲清一个可复查行为再立项。 | [固定版本订阅实现](https://github.com/devnomad-byte/codant/blob/d129353b7e98ad7b584dd7f226f481b280c5fb55/packages/api/src/bus-subscription-pump.ts) |

---

## 六、12 月 13 日雷达：待认领与候选

本轮只补已有拆解，不新建文章。下列不同文件可以并行；AgentTeams 的 E2、E3、E4 按顺序合并，或交同一负责人顺序处理。领演进单时用本节表格而不是 §一的新建文件模板。合并前对照最新 `main`：保留原 `commitSha` 和已有 `evolutionLog`，本单新增记录只出现一次；三个常规检查通过不替代这一步。

| 任务 ID | 状态 | 目标文件（位于 `src/data/teardowns/`） | 核心拆解问题与验收 | 上游证据 |
| --- | --- | --- | --- | --- |
| **T-19-E4** | ✅ 已上线 | `agentteams-collab-os.ts` | **文件验收了，最终会不会发回请求会话？** 对照旧版省略清单会选入全部已验收文件，新版省略或传空数组只回报告。指定一个已验收的产物版本 ID，核对同名其他版本未入选、未验收 ID 被拒、未选文件仍在任务存储。用相同请求重试，再用省略替换空数组验证冲突。区分入队附件清单与 Matrix 实际收件；没有投递证据不宣称收件成功。 **12 月 14 日补验收**：把唯一必交文件放在第七个子任务，沿 `nextOffset` 用真实 `taskId` 核对提交、产物 ID 和版本；两页间节点变化但总数不变时，不得只凭总数宣称覆盖，返回版本改变则重新核对。分页只缩小模型可见输出，页外证据不可核仍可能阻断普通读取；强制结束可保留报告，但不能把不可核证据算作已验收或将该文件发出。 | [AgentTeams #1859 固定提交](https://github.com/agentscope-ai/AgentTeams/commit/ef1cd385c99469c4592c235222681a640cd6322a) · [AgentTeams #1866 固定提交](https://github.com/agentscope-ai/AgentTeams/commit/02743790e2d4c45ccd36f9b7c62cd58452b883d1) |
| **T-06-E2** | ✅ 已上线 | `opencode-subagent.ts` | **子 Agent 还能再派一层吗？** 固定对照 v2.5.1 默认一层与新提交默认两层。用 root → general → grandchild 验证第二层能创建、第三层不创建；另对照 explore 仍不能委派，以及配置深度 1 时子会话不展示委派工具或嵌套 `agent()` 指引，仍保留 `llm()` 指引。分别记录工具展示与实际建会话；不把子会话深度当成并行数、用量或外部 CLI 调度。 | [v2.5.1 稳定版源码](https://github.com/anomalyco/opencode/blob/v2.5.1/packages/core/src/session/subagent-depth.ts) · [OpenCode #70264 固定提交](https://github.com/anomalyco/opencode/commit/a1fe8545aa49ba558a20d8201f21e9b6140c1389) |
| **T-20-E1** | ✅ 已上线 | `serena-lsp-mcp.ts` | **实现查询返回空，何时才查类型层级？** 对照按名称查类或接口时普通实现结果非空则原样返回、为空才降级查子类型；方法查空和直接按位置查实现不走同一降级。区分服务器不支持、结果被项目范围过滤，以及返回间接子类。用两个合成候选演示：命中类型不等于当前工作流使用它，需另核注册或调用点。 | [Serena #2023 固定提交](https://github.com/oraios/serena/commit/4484201fa8b91416aacd88f49e7b713367fa4635) |

### 新项目：先验收再立项

| 候选 | 状态 | 核验问题与转正条件 | 上游证据 |
| --- | --- | --- | --- |
| **Tau** · `li-yazhou/tau` | 🔎 观察，不占待认领名额 | 12 月 6 日建仓，有实际审批协调器。用本地假事件源对照批准、超时拒绝与取消，检查是否只结算一次、是否清掉待决记录；分清同进程的待决列表与重启后恢复，不把内存状态写成持久保证。 | [固定版本审批协调器](https://github.com/li-yazhou/tau/blob/44ce2a531b103a03a3f398663f146870848fa18e/packages/agent/src/approval-coordinator.ts) |

---

## 七、12 月 14 日雷达：待认领与候选

优先 **T-18-E2**（[验收补充见 §四](#四12-月-11-日雷达待认领与候选)）；AgentTeams 的分页与强制结束补进 [T-19-E4](#六12-月-13-日雷达待认领与候选)，不重复派单。DeerFlow 的 E2、E3、E4 共用一个文件，由同一人接续，或等前一单合并后再开后一单。Cognee 是独立新篇，可并行。

| 任务 ID | 状态 | 目标文件（位于 `src/data/teardowns/`） | 核心拆解问题与验收 | 上游证据 |
| --- | --- | --- | --- | --- |
| **T-18-E4** | ✅ 已上线 | `deerflow-superagent.ts`（已有，仅补演进） | **子任务调用进了主账本，没报 Token 怎么办？** 从子任务回调追到父任务 RunJournal；用已报告用量、明确报告零、缺用量、迟到用量和重复终态回报作对照。核对运行中不提前结算待定项、实测值归到实际模型、最终缺失仍记一次调用但不编造 Token，重复回报不双计。只验证本地归集，不推断账单。 | [DeerFlow #9235 固定提交](https://github.com/bytedance/deer-flow/commit/d34d8618d9e9a4e13cd638ea973e58018a4615be) |
| **T-25** | ✅ 已上线 | `cognee-code-graph-checkouts.ts`（仅新建此文件） | **代码图按 checkout 隔离，为什么刚加的符号仍可能查不到？** 固定 v1.6.13，从查询入口追到 Enola 进程、索引载入与刷新。用 A→B→A 验证两个进程、各建一次索引且 A 不重启；再给 A 加一个函数，挂起刷新，对照旧图查不到与刷新完成后查到。图上未命中不等于工作树没有该符号；核对正常停止清理，不宣称自动空闲回收、多租户隔离或崩溃后必定清理。未装 Enola 导致测试跳过须明示。 | [Cognee v1.6.13](https://github.com/topoteretes/cognee/releases/tag/v1.6.13) · [分 checkout 的进程实现](https://github.com/topoteretes/cognee/commit/e030e3ee5d81509e510035032ae0b991a004b10c) · [发布版验收源码](https://github.com/topoteretes/cognee/blob/v1.6.13/cognee/tests/unit/tasks/code_graph/test_enola_serve.py) |

### 新项目：先验收再立项

| 候选 | 状态 | 核验问题与转正条件 | 上游证据 |
| --- | --- | --- | --- |
| **Memory Doctor** · `yonetomo113/memory-doctor` | 🔎 观察，不占待认领名额 | 有实际计划、文件哈希复验和恢复逻辑。仅对临时样例测试：明细已写但主文件未换、主文件已换但登记仍为 `prepared`、后来另有编辑。分别核对主文件哈希、明细和登记状态；不能只看退出码，也不把单文件原子替换当成多文件事务。 | [固定版本应用实现](https://github.com/yonetomo113/memory-doctor/blob/99373c68627f078818a21d779eae3646c2f0a751/memory_doctor.py#L3868-L3974) · [恢复前检查](https://github.com/yonetomo113/memory-doctor/blob/99373c68627f078818a21d779eae3646c2f0a751/memory_doctor.py#L4255-L4329) |

---

## 八、多 AI 并发合并与汰换纪律

1. **一单一条独立分支**（或 `git worktree`）：`git checkout -b teardown/<id>`。新拆解只新增 `src/data/teardowns/<id>.ts`；演进单只改表内对应的已有文件。
2. **源码真实性红线**：
   - `commitSha` 使用实际仓库的完整对象 ID，每个跨版本证据单独指定版本。
   - `sourceFiles` 中每条路径必须在对应 Commit 下真实存在；
   - `diagramSvg`（如有）必须使用 CSS 变量（`var(--bg-elevated)`、`var(--text)`、`var(--accent)` 等），禁止硬编码 `#fff` / `#000`。
3. **自动门禁**：合并前必跑 `npm run check:data && npm run lint && npm run build`。
4. **淘汰巡检**：定期运行 `npm run watch:repos` 刷新 `watch/radar-latest.md`，最新提交超过 90 天才标记 `STALE` 并复核降频。`UNKNOWN` 或 `ERROR` 不代表停更。

---

## 九、12 月 12–15 日雷达补齐：可直接认领

本批回看近几天的雷达与已上线文章，新增 **23 项旧文演进、6 项独立拆解**。只收有源码证据、能写出对照验收的变化，不按篇数截断；§三至§七已上线事项保持原状态，不重复开单。表内链接是上游证据，合入主分支不等于已发布或已实测。

- **首批并行**：T-18-E5（结果配对）、T-19-E5（摘要/完整报告）、T-25-E1（索引新鲜度纠偏）、T-06D-E2（事件游标）、T-05-E1（隔离说明校正）、T-26（持久 Worker）、T-27（中止封口）。
- **同文件串行**：同一个文件由一个人认领一组，或按编号分支顺序合并；不同文件可并行。独立新篇仍只新建对应文件；演进保留原 `commitSha` 和旧 `evolutionLog`。正文、卡片和图有同一错误时一次修齐。
- **验收口径**：每单记录固定源码版本、最小合成用例、实际运行的测试与尚未验证的范围。不需要账号、真实凭据、付费模型或生产现场才算可认领。

### 已有拆解：补演进或纠正文案

| 任务 ID | 状态 / 优先级 | 文件（`src/data/teardowns/`） | 核心问题与验收 | 上游证据 |
| --- | --- | --- | --- | --- |
| **T-18-E5** | ✅ 已上线 · P1 | `deerflow-superagent.ts` | **工具调用 ID 跨回合重用，结果怎么归位？** 用两轮同叫 call_0、前一轮中断、后一轮有结果做主例；加异名工具乱序、无名结果、重复回报对照。核对实际模型请求与历史/子任务快照的配对差异，不把两套规则写成一样。 | [DeerFlow #9261](https://github.com/bytedance/deer-flow/pull/9261) |
| **T-19-E5** | ✅ 已上线 · P1 | `agentteams-collab-os.ts` | **公开阶段摘要和验收报告怎么分开交付？** 对照短摘要与完整报告分别保存，核对显式提交产物、重试投递身份、最后阶段之后再审阅。用同一次提交重试和可观察的 Matrix 回执分别核对，保留上游未通过的联测范围。 | [AgentTeams #1873](https://github.com/agentscope-ai/AgentTeams/pull/1873) · [Harness 版本固定 #1874](https://github.com/agentscope-ai/AgentTeams/pull/1874) |
| **T-05-E1** | ✅ 已上线 · P1 | `codex-sandbox.ts` | **Linux 旧路径删了，实际隔离职责怎么分？** 对照当前受限路径、旧标志留下的职责和启动端的拒绝行为；用合成配置核对受限配置未退化。只描述防护边界，不把旧代码删除写成取消文件隔离，也不提供绕过复现。 | [Codex #68058](https://github.com/openai/codex/pull/68058) |
| **T-04-E2** | ✅ 已上线 · P2 | `codex-app-server.ts` | **已批准的命令重试为什么还要再批？** 同一个命令条目内区分受限尝试与权限变化后的重试；用审批事件夹具核对新审批 ID、迟答旧审批不串单、拒绝或启动失败仍保留原结果。不运行真实提升权限的命令。 | [Codex #67933](https://github.com/openai/codex/pull/67933) |
| **T-04-E3** | ✅ 已上线 · P2 | `codex-app-server.ts` | **实时连接断了，何时必须重读历史？** 对照未知结果的连接关闭与握手失败；核对何时暂停新输入、何时先重载，区分已接受回合仍可能运行和客户端状态未知。不以重连成功当作整段历史已恢复。 | [Codex #68030](https://github.com/openai/codex/pull/68030) |
| **T-03-E2** | ✅ 已上线 · P2 | `codex-subagent.ts` | **定时或委派回合，哪条内容才是开场？** 对照普通用户输入、委派/自动化提示、开头压缩与后续 steering；要求实时与存储摘要认同一个开场项，且引用 ID 可在存储历史中找到。 | [Codex #67995](https://github.com/openai/codex/pull/67995) |
| **T-06D-E2** | ✅ 已上线 · P1 | `opencode-runtime-protocol.ts` | **会话游标缺失时，下一条事件从哪续？** 对照真实游标、游标落后和投影仍在；核对本地新序号不会重用投影占用序号，而外部重放仍按真实游标验证。用会话消息和 Inbox 各加一个对照。 | [OpenCode #70879](https://github.com/anomalyco/opencode/pull/70879) |
| **T-06D-E3** | ✅ 已上线 · P2 | `opencode-runtime-protocol.ts` | **旧等待者取消，为什么不能唤醒新一代任务？** 让旧代 waiter 取消并以同 ID 建替代任务，核对旧清理不移除新代阻塞；补一组用户 steering 可打断等待而普通排队输入仍留到 idle。分清 job 代际与 Inbox 策略。 | [代际 #70870](https://github.com/anomalyco/opencode/pull/70870) · [steering #70517](https://github.com/anomalyco/opencode/pull/70517) |
| **T-18-E6** | ✅ 已上线 · P2 | `deerflow-superagent.ts` | **关停时刚领到的批任务，怎样还回而不白扣尝试？** 覆盖已领取未启动、已启动和迟到领取，区分正常恢复、释放租约和关停栅栏；再对照供应商暂时故障延后与普通失败计次。只用假供应商/SQLite，验证原 attempt、owner 与待执行状态。 | [关停 #9166](https://github.com/bytedance/deer-flow/pull/9166) · [未启动 #9245](https://github.com/bytedance/deer-flow/pull/9245) · [暂时故障 #9022](https://github.com/bytedance/deer-flow/pull/9022) |
| **T-18-E7** | ✅ 已上线 · P2 | `deerflow-superagent.ts` | **主 Agent 问了澄清，旧排队消息还能当答案吗？** 排两条普通消息再产生澄清，覆盖 worker 已写终态后退出和回复未进图就失败。核对旧队列不抢答、待答问题不丢、明确答复后恢复；分开普通恢复与已有答案。 | [DeerFlow #9135](https://github.com/bytedance/deer-flow/pull/9135) |
| **T-18-E8** | ✅ 已上线 · P3 | `deerflow-superagent.ts` | **用量入账和日报归日，分别按什么算？** 一组测缺用量与真实 0，一组测跨午夜的创建/入账时间及命名时区与固定偏移回退。标明终态摘要不代表账本完整；不把日报变化说成 Token 遗失、计费变化或额度重置。此单是 E4 的低优先级补充，不重复写原篇。 | [父账本 #9235](https://github.com/bytedance/deer-flow/pull/9235) · [日报 #9272](https://github.com/bytedance/deer-flow/pull/9272) |
| **T-19-E6** | ✅ 已上线 · P2 | `agentteams-collab-os.ts` | **未保存的方案，谁能回到原房间接着改？** 对照原 Leader、非所有者、其他房间和异常节点 ID。验证恢复的是未保存规划而非已派活任务，不把队伍角色等同于跨房间授权。 | [AgentTeams #1868](https://github.com/agentscope-ai/AgentTeams/pull/1868) |
| **T-15-E2** | ✅ 已上线 · P2 | `hermes-self-evolution.ts` | **消息恢复时，查不到和查失败为什么不能走一条路？** 让持久化读取返回确认无记录、异常、已有记录三种结果，核对读取异常会保留待恢复数据而不改投到另一会话；补已接管的父会话与旧子路由验证，不把路由决定当作收件回执。 | [查失败不是 miss](https://github.com/NousResearch/hermes-agent/commit/c492a88c4dacad7cf9cb45fca593c68a866e4cae) · [旧路由归属](https://github.com/NousResearch/hermes-agent/commit/4eed4852118e483bc986349b4a4560045048ab2b) |
| **T-15-E3** | ✅ 已上线 · P2 | `hermes-self-evolution.ts` | **存储线程池拆出去，能隔离哪种卡顿？** 比较默认线程池饱和与存储线程池饱和；用 attach、领队列任务与子任务占位对照。讲清专用执行池隔离执行器排队，不等于消除 SQLite 写锁或事务争用。 | [Hermes 存储执行池](https://github.com/NousResearch/hermes-agent/commit/5bbe43864e070234ca51e76d96ffd0e8a98aa0b1) |
| **T-16-E1** | ✅ 已上线 · P2 | `openclaw-skill-workshop.ts` | **按停止时还没进执行，谁释放队列？** 对照会话存储排队未开始、已启动、独立服务稍后退出三种情况，用本地假进程和会话状态验证 Stop 与显式再等待，分别检查取消排队、清理归属和解除订阅。 | [OpenClaw #219539](https://github.com/openclaw/openclaw/pull/219539) · [服务退出 #222437](https://github.com/openclaw/openclaw/pull/222437) |
| **T-16-E2** | ✅ 已上线 · P2 | `openclaw-skill-workshop.ts` | **切回复用线程时，漏看的工具调用和结果怎么补齐？** 在无真实模型的历史夹具中，对照错过的调用、已覆盖调用、晚到结果及省略工具正文的投影。核对覆盖游标不能先跳过有用结果，也不把这一组规则套给 DeerFlow。 | [OpenClaw #222655](https://github.com/openclaw/openclaw/pull/222655) |
| **T-21-E1** | ✅ 已上线 · P2 | `openai-agents-run-boundaries.ts` | **暂停恢复后，之前的许可是否还适用？** 用替代工具和人工审批夹具核对恢复时规则重查：仍许可、规则改变、明确拒绝三种情况；把审批状态与恢复后的实际权限判断分开，不执行真实命令。 | [Agents SDK #6692](https://github.com/openai/openai-agents-python/pull/6692) |
| **T-22-E1** | ✅ 已上线 · P2 | `google-adk-context-cache.ts` | **工具内容能不能把前缀撑过缓存门槛？** 对照几乎全是工具结果的前缀、只在尾部有大结果、小前缀；查函数调用/响应、代码与媒体走哪条估算路径。分别核对缓存准入、缓存命中统计与供应商计费，不混成一个数。 | [Google ADK #8234](https://github.com/google/adk-python/pull/8234) |
| **T-23-E1** | ✅ 已上线 · P2 | `telegram-dictator-host-vm.ts` | **私聊配对身份和公开入口能否共用授权？** 用假身份对照配对私聊及话题、非配对用户和群/访客，分别验证记忆访问与审批通知。不把通知送到所有者说成命令获准。 | [审批身份](https://github.com/TelegramMessenger/Dictator/commit/7ec9d374cf0b20843220749f5ad7210a19525796) · [记忆身份](https://github.com/TelegramMessenger/Dictator/commit/998c8f1f6c60a6ffe5e887c008192390e0286b50) |
| **T-20-E2** | ✅ 已上线 · P3 | `serena-lsp-mcp.ts` | **诊断请求先选服务器，还是先同步文件？** 用受支持的源文件、不受支持的文件、干净文件对照，验证命令行和 MCP 都先判断适用性；区分无诊断、无合适服务器与失败，不能都画成空数组。 | [Serena #2350](https://github.com/oraios/serena/pull/2350) |
| **T-25-E1** | ✅ 已上线 · P1 | `cognee-code-graph-checkouts.ts` | **旧文纠偏：等 1 秒不等于索引已追平** 同时修故事卡、正文和图。用暖查、冷启动、重建延迟超过 1 秒、失败与后续请求触发二次重建做对照；刷新响应只表示已请求。记录 Enola REST 的实际 checkout 与预期新符号，MCP 数据集命中不能替代；未确认时直接核工作树。 | [v1.6.13 刷新](https://github.com/topoteretes/cognee/blob/v1.6.13/cognee/tasks/code_graph/enola_serve.py#L223-L293) · [MCP 工具](https://github.com/topoteretes/cognee/blob/7b4d03450ac09b0fbeafca5c0b58eef668a3b3c4/cognee-mcp/src/server.py#L754-L826) |
| **T-04-E4** | ✅ 已上线 · P2 | `codex-app-server.ts` | **执行器重报就绪，哪些缓存该失效？** 对照同一连接重复 Ready 与切换 cwd/执行器。验证能力根变化时刷新策略输入，同一 cwd 的 MCP 配置不被无谓重读；切换环境则不能拿旧缓存继续。 | [Codex #68012](https://github.com/openai/codex/pull/68012) |
| **T-15-E4** | ✅ 已上线 · P2 | `hermes-self-evolution.ts` | **一个回合的路由交接和观测记录，能被几个 Worker 消费？** 用同回合复制两份执行上下文，核对路由结果只交给一个符合条件的 Worker；再对照委派子 Agent 不抢父回合的 trace。分清路由状态和遥测，测试不读取真实凭据。 | [单次交接](https://github.com/NousResearch/hermes-agent/commit/c54229f6ee775c487aeaafbd0f2019207b8dbfb0) · [父子 trace](https://github.com/NousResearch/hermes-agent/commit/406fd0babd5807f84a5c9bee225602ca342f462d) |

### 独立新篇：按文件并行

| 任务 ID | 状态 / 优先级 | 仓库 · 子系统 | 唯一新建文件（`src/data/teardowns/`） | 核心问题与验收 | 上游证据 |
| --- | --- | --- | --- | --- | --- |
| **T-26** | ✅ 已上线 · P1 | `bytedance/deer-flow` · subagent | `deerflow-persistent-workers.ts` | **常驻子 Agent 结束后，父会话什么时候被唤醒？** 追持久 worker、状态账本、父会话唤醒与下一轮引用；用重启恢复、重复完成通知、父会话繁忙和错误引用验收。把 UI 收据、后台状态和父会话实际消费分开。 | [核心 #8957](https://github.com/bytedance/deer-flow/pull/8957) · [引用 #8959](https://github.com/bytedance/deer-flow/pull/8959) |
| **T-27** | ✅ 已上线 · P1 | `google/adk-python` · runtime-protocol | `google-adk-abort-sealing.ts` | **任务取消时，如何不误封在途工具或审批？** 画会话写缓冲→目标会话 flush→检查中断→写中止记录；用在途持久化、有待确认、旧快照和不实现定向 flush 的服务做对照。普通生成器关闭与 live 流另列，不当成同一路径。 | [ADK 固定提交](https://github.com/google/adk-python/commit/41368ebb9f7633e159c111998da839af4a1d4a29) |
| **T-28** | ✅ 已上线 · P2 | `google/adk-python` · memory / retrieval | `google-adk-memory-consistency.ts` | **记忆回滚与检索：怎样不复活已撤销内容，也不吞掉同秒内容？** 主线拆 rewind delta 和不可检索锚点；用原始事件、删除首条事件、回滚后搜索与全量重建对照。独立对照 Vertex RAG 同时戳不同文本保留、重叠片段去重，以及 Firestore 关键词批查询与异常传播，不能混成一个存储实现。 | [回滚 #8141](https://github.com/google/adk-python/pull/8141) · [RAG #8211](https://github.com/google/adk-python/pull/8211) · [Firestore](https://github.com/google/adk-python/commit/a293753e45e7a5b0bae2822e3701f737179cd15a) |
| **T-29** | ✅ 已上线 · P2 | `openclaw/openclaw` · compaction / runtime-protocol | `openclaw-compaction-receipts.ts` | **压缩后的检查点留下哪些文件线索和用量凭据？** 一组核 checkpoint 文件操作列表合并及摘要预算；另一组验前台摘要失败重试、重写与 fork 后用量收据不重计，预热摘要仍不在覆盖内。不将本地归集合计等同供应商账单。 | [检查点 #222714](https://github.com/openclaw/openclaw/pull/222714) · [前台收据 #214648](https://github.com/openclaw/openclaw/pull/214648) |
| **T-30** | ✅ 已上线 · P2 | `actava-ai/lattice` · subagent / runtime-protocol | `lattice-campaign-recovery.ts` | **恢复大规模并行任务时，什么是重放，什么是继续？** 只拆 Go 控制面原创逻辑；用本地假 worker 和临时目录对照已落盘结果、只落盘发现、中断后继续与再次恢复。记录稳定任务标识与恢复后的选择；不跑真实模型/云沙箱，不承诺外部副作用恰好一次。 | [固定版本 restore](https://github.com/actava-ai/lattice/blob/6269e151068e3168faa882d9924366dbeed3455bb1a0a307f87e177c7dc78fcd/cmd/lattice/campaign_restore.go) · [固定版本测试](https://github.com/actava-ai/lattice/blob/6269e151068e3168faa882d9924366dbeed3455bb1a0a307f87e177c7dc78fcd/cmd/lattice/campaign_restore_test.go) |
| **T-31** | ✅ 已上线 · P2 | `bytedance/deer-flow` · runtime-protocol | `deerflow-redis-stream-leases.ts` | **流式生产者取消时，谁清理 Redis 租约？** 对照停止中途取消、拥有者完成、清理重试、连接关闭四条路径；假 Redis 验证旧拥有者只处理自己的租约、关闭前排干清理任务，区分流的排空与分布式租约释放。 | [DeerFlow #9084](https://github.com/bytedance/deer-flow/pull/9084) |

### 继续观察，不占认领名额

- **Memory Doctor**、**Brood**、**Codant**、**Tau** 沿用原观察项，不重复开单。只有先说明实际恢复/失败条件并找到对应验证，才转成新任务。
- 依赖更新、界面微调和单纯发布打包不单独立项。Cognee MCP 0.5.13 只作版本与接口边界证据，不另开新篇。
