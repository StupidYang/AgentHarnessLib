# 源码拆解逐篇审查 · 2026-12-24

审查基线为 `41a1499`。范围是首轮清理后尚未复审的 135 篇，不含已重写的 T-277、T-278。本轮重写 47 篇，局部修订 42 篇，保留原稿 40 篇，合并 5 篇，撤下 1 篇。

## 怎样复查

- 点击标题查看当前稿件。合并项指向保留稿，旧网址可继续访问。撤稿可用 `git show 41a1499:src/data/teardowns/<ID>.ts` 找回。
- 保留稿以具体输入、实现条件、对照输出和适用范围为审查依据。版本不同的实现分开标注，历史记录保留当时的描述，当前结论以正文为准。
- 复核固定提交的来源、调用位置与测试代码。核对断言不等于本次执行了上游测试。ADK 会话版本另以 Python 3.12 复算浮点表达式，未运行数据库服务。
- “重写”表示重新组织了主要论证和证据；“修订”包括改正引用、限定断言、补充场景或修正说明。“保留”表示本次不改原文，不代表完整上游工程已通过集成测试。

## 合并与撤稿

| 原 ID | 去向 | 依据 |
| --- | --- | --- |
| `agentscope-remote-command-cancel` | [agentscope-local-tool-process-cancellation](../src/data/teardowns/agentscope-local-tool-process-cancellation.ts) | 与本地取消合并，作为“收到取消是否等于进程结束”的远端对照。 |
| `deerflow-sse-store-only-first-read` | [deerflow-authoritative-terminal-event](../src/data/teardowns/deerflow-authoritative-terminal-event.ts) | 首读前流被清理，携带游标时要报告缺口，不能只返回完成。 |
| `hermes-stop-during-413-shrink` | [hermes-durable-stop-recovery-fence](../src/data/teardowns/hermes-durable-stop-recovery-fence.ts) | 413 处理期间收到停止，无论缩图是否有效都应中断。 |
| `inspect-ai-retry-env` | 撤下 | 仅涉及环境变量拼写兼容和 CLI 优先级，没有形成独立的评测方法或运行机制。 |
| `jcode-malformed-compaction-count` | [jcode-compaction-trigger-receipts](../src/data/teardowns/jcode-compaction-trigger-receipts.ts) | 坏计数只保留压缩提示，不猜测删除条数。 |
| `openhands-acp-usage-cost` | [openhands-acp-cost-currency](../src/data/teardowns/openhands-acp-cost-currency.ts) | 有费用上报时不叠加估算，估算时缓存读写和推理分别计价。 |

## 按仓库查看

### 1jehuang/jcode

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [jcode 接管后台任务后，旧文件句柄还能读到原来的进度吗？](../src/data/teardowns/jcode-adopted-task-completion.ts) | 修订 | 把进度发布顺序与任务完成时的输出断言分开，避免从完成后读取推断完整时序。 |
| [jcode 缓存明细晚到时，累计用量为何要重计而非再叠加？](../src/data/teardowns/jcode-api-cost-revisions.ts) | 保留 | 迟到的缓存计费要替换旧估值，回退会话时还要区分当前流用量。 |
| [jcode 什么时候主动压缩，什么时候该记录服务端拒绝？](../src/data/teardowns/jcode-compaction-trigger-receipts.ts) | 修订 | 主动压缩与服务拒绝分别记录，回放层不能从坏计数推测删了多少条。 |
| [jcode 压缩记录里计数读不出来，历史回放怎么显示？](../src/data/teardowns/jcode-compaction-trigger-receipts.ts) | 合并 | 坏计数只保留压缩提示，不猜测删除条数。 |
| [jcode 多个进程共享同一个 MCP 子进程，拥有者断开后会把在途调用执行两次吗？](../src/data/teardowns/jcode-mcp-shared-discovery.ts) | 保留 | 共享进程的环境隔离和持有者离线后的在途调用失败分开验证，保留。 |
| [jcode TypeScript SDK 发送请求写入失败，先注册的等待器和事件流谁来收？](../src/data/teardowns/jcode-sdk-send-cleanup.ts) | 修订 | 写入失败测试核对监听器归位和计时器清除，删除永久泄漏的推断。 |

### actava-ai/lattice

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [Lattice 恢复到一半失败了，第二次能补齐吗？](../src/data/teardowns/lattice-campaign-recovery.ts) | 保留 | 目录存在与文件完整性分离，第二次上传失败和测试路径偏差均有具体说明。 |

### agentscope-ai/agentscope

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [AgentScope 删除会话后，为什么客户端还能收到一条错误？](../src/data/teardowns/agentscope-deleted-session-continuation.ts) | 重写 | 删除后的延续测试返回 started，随后发送错误事件，原文声称直接返回 404。 |
| [AgentScope 拒绝不兼容新消息时，原来暂停的 Goal 会被一起丢掉吗？](../src/data/teardowns/agentscope-goal-rejected-message.ts) | 修订 | 前置条件是任一参与者仍有待答工具调用，原稿将其扩大到所有无效消息。 |
| [AgentScope 取消命令时，本地进程组和远端执行 ID 各能保证什么？](../src/data/teardowns/agentscope-local-tool-process-cancellation.ts) | 重写 | 本地两个版本的 Windows 清理行为不同，远端测试只验证中断请求。 |
| [AgentScope 过滤过的 MCP 工具列表为什么不能当成完整目录？](../src/data/teardowns/agentscope-mcp-catalog-completeness.ts) | 修订 | 可写条件是请求完整目录且未回退，补齐缓存写入的条件与参数。 |
| [AgentScope 发现 MCP 工具时连续取消，谁把无状态会话清理完？](../src/data/teardowns/agentscope-mcp-discovery-cancel.ts) | 修订 | 原引用仅指向超时辅助函数，补入等待者计数和任务身份检查。 |
| [AgentScope 本地协程取消后，OpenSandbox 里的远程命令会继续跑吗？](../src/data/teardowns/agentscope-local-tool-process-cancellation.ts) | 合并 | 与本地取消合并，作为“收到取消是否等于进程结束”的远端对照。 |
| [AgentScope 外部工具结果晚于恢复到达，怎样从待执行变为完成？](../src/data/teardowns/agentscope-replayed-external-tool-completion.ts) | 修订 | 已存在结果块、调用状态不匹配和根本找不到调用块的分支不同。 |
| [AgentScope 流式进度发出以后，最终 token 统计会不会把先前的快照悄悄改掉？](../src/data/teardowns/agentscope-stream-provider-metadata.ts) | 修订 | 用 1 和 12 两个输出计数核对历史快照，补齐空内容和迟到用量的断言。 |
| [AgentScope 修好了 JSON，为什么仍然拒绝调用工具？](../src/data/teardowns/agentscope-tool-argument-repair.ts) | 保留 | 缺引号的两个输入、权限检查实参与原始 JSON 对照完整，保留。 |
| [AgentScope 工具还没进 Toolkit 就取消，恢复时要不要补跑？](../src/data/teardowns/agentscope-worker-cancel-replay.ts) | 修订 | 区分从未进入工具、已开始输出、已返回结果这三个取消时点。 |

### agentscope-ai/AgentTeams

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [AgentTeams 更换 worker，为什么删掉 Pod 还不能接管？](../src/data/teardowns/agentteams-collab-os.ts) | 重写 | 删除请求成功后函数仍返回 false，交接还需旧容器终止记录。 |
| [AgentTeams 失败派单重试，怎样保证仍针对原任务？](../src/data/teardowns/agentteams-handoff-retry-identity.ts) | 修订 | 补入同一任务下错误尝试 ID、错误角色与成功受理的对照。 |
| [AgentTeams Manager 私聊中断后，恢复引用什么时候才清掉？](../src/data/teardowns/agentteams-manager-recovery-references.ts) | 保留 | 保留私聊引用、可信回执和断线后的只读核对，两个提交分开举证。 |

### agno-agi/agno

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [Agno AgentOS 的 MCP 任务由第一个 worker 启动，第二个 worker 能接着读状态和取消吗？](../src/data/teardowns/agno-agentos-mcp-durable-tasks.ts) | 保留 | 跨 worker 查询和队列接管执行的区别清楚，保留崩溃反例。 |
| [Agno MCP 链接询问：用户点了继续，服务端为何还能再次要求打开链接？](../src/data/teardowns/agno-mcp-url-elicitation.ts) | 保留 | 新链接请求不能复用上次确认，基线与后续 Team 支持各有用例。 |

### anomalyco/opencode

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [OpenCode 空闲时已经生成摘要，为什么回来后仍用原历史？](../src/data/teardowns/opencode-compaction.ts) | 重写 | 空闲摘要已生成不代表恢复时就会采用，还要检查到期时间与当前消息锚点。 |
| [OpenCode 的权限规则，为什么换一种组合方式就变了？](../src/data/teardowns/opencode-permission-sandbox.ts) | 重写 | 覆盖规则可以改变明确结论，后备规则只处理待询问或未命中的情况。 |
| [OpenCode CLI 退出清理持久 shell，为什么不该再唤醒一轮对话？](../src/data/teardowns/opencode-quiet-persistent-shell-exit.ts) | 修订 | 原测试段落没有静默取消断言，改到实际核对 quiet 和回合数的用例。 |
| [OpenCode 正在处理一条消息，又收到两次唤醒怎么办？](../src/data/teardowns/opencode-runtime-protocol.ts) | 重写 | 同一执行期间的多次唤醒会合并，范围更宽的 input 不会被后来的 steer 降级。 |
| [OpenCode 子代理已经回答，为什么还没有通知父会话？](../src/data/teardowns/opencode-subagent.ts) | 重写 | 暂存成功结果需要 join、成功状态和报告资格同时成立，恢复时复用通知标识。 |

### badlogic/pi-mono

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [Pi 的两层循环如何安排插话和下一条任务？](../src/data/teardowns/pi-minimal-harness.ts) | 重写 | 步骤中插话和回合后的追问读取时机不同，准备阶段的第二次轮询也有条件。 |

### bytedance/deer-flow

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [DeerFlow 怎样确认运行结束？旧事件无法重放时客户端会看到什么？](../src/data/teardowns/deerflow-authoritative-terminal-event.ts) | 重写 | 发布失败会记录警告并继续确认，确认失败才使本次证据收尾报错。 |
| [DeerFlow 收到模型拒绝时，正文和结束原因各保存什么？](../src/data/teardowns/deerflow-codex-refusal-projection.ts) | 重写 | 拒绝片段会进入正文和元数据，但解析器并未统一清空混合响应里的工具调用。 |
| [DeerFlow 关停时，记忆队列一定能写完吗？](../src/data/teardowns/deerflow-drain-before-memory-flush.ts) | 重写 | 排空异常会被记录，flush 可能超时，是否关闭还取决于预热任务。 |
| [DeerFlow 隔离坏摘要文件失败，为什么不能继续重建？](../src/data/teardowns/deerflow-failed-summary-quarantine.ts) | 修订 | 分开处理读失败、解析失败和隔离重命名失败。 |
| [DeerFlow 收到 HTTP 200，为什么还会重试模型请求？](../src/data/teardowns/deerflow-in-stream-overload-retry.ts) | 重写 | 带内 529 是内部分类映射，不能当成实际收到的 HTTP 状态码。 |
| [Deer-Flow 的后台任务已完成，父会话就一定看到了吗？](../src/data/teardowns/deerflow-persistent-workers.ts) | 保留 | 唤醒记录绑定、消费与冲突重查能解释父会话为何没有接手，保留按标识定位的实例。 |
| [Deer-Flow 取消了 Redis 租约释放，旧生产者还能继续写吗？](../src/data/teardowns/deerflow-redis-stream-leases.ts) | 保留 | 取消删键请求和远端实际删键是两件事，旧令牌不能释放新租约的对照有效。 |
| [DeerFlow 裁剪历史后，为什么仍可能超出上下文窗口？](../src/data/teardowns/deerflow-scaled-context-budget.ts) | 重写 | 系统提示和工具可能已经占满预算，这条路径会记录告警并原样返回。 |
| [DeerFlow 定时器领到了任务但还没启动，停机交还哪一批？](../src/data/teardowns/deerflow-scheduler-stop-fencing.ts) | 修订 | 将释放函数和批次游标的调用位置一起列入证据。 |
| [Deer-Flow 一条评测 query 出现两次，能否先切训练集再评？](../src/data/teardowns/deerflow-skill-optimizer-duplicates.ts) | 修订 | 以相同文本跨集合造成评分键冲突为例，限定为精确相等。 |
| [DeerFlow SSE 流在第一次读前消失，怎样回到持久记录而不是误报仍在运行？](../src/data/teardowns/deerflow-authoritative-terminal-event.ts) | 合并 | 首读前流被清理，携带游标时要报告缺口，不能只返回完成。 |
| [DeerFlow 批量子任务没有环，为什么还会被拒绝？](../src/data/teardowns/deerflow-superagent.ts) | 重写 | 依赖合法只代表任务可以进入调度，等待执行名额又有独立的失败路径。 |
| [DeerFlow 删除父任务时，为什么会先返回 409？](../src/data/teardowns/deerflow-worker-cleanup-failure.ts) | 重写 | 原引用是恢复接入异常分支，删除顺序应查 stop_parent_workers 与删除测试。 |

### deepseek-ai/deepseek-harness

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [DeepSeek Harness 压缩历史时，怎样避免只留下工具结果？](../src/data/teardowns/deepseek-compaction.ts) | 重写 | 切点只检查待答调用计数，不能把计数平衡解释成逐个调用 ID 已验证。 |

### getzep/graphiti

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [Graphiti 收到一封迟到的邮件，历史应该改在哪一天？](../src/data/teardowns/graphiti-bitemporal.ts) | 重写 | 事实何时不再成立与系统何时撤销记录是两个时间。 |

### github/gh-aw

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [GitHub Agentic Workflows 队列巡检没有工作，如何和漏输出或真正派发区分？](../src/data/teardowns/github-agentic-workflows-idle-queue-tick.ts) | 保留 | 空轮次显式意图、角色约束与派发配额分开说明，适合观察自动化是否漏报。 |

### google-gemini/gemini-cli

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [Gemini CLI 再次压缩旧工具输出时，怎样避免反复截断？](../src/data/teardowns/gemini-cli-context.ts) | 重写 | 已折叠输出要识别原标记，替换后没有实际节省字节就保留原文。 |

### google-research/harness2

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [Harness² 如何让改进者和评审看到不同的信息？](../src/data/teardowns/harness2-recursion.ts) | 重写 | 提示词检查只覆盖列出的字段和字面片段；匿名顺序可复现。 |

### google/adk-python

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [Google ADK 并行重试时，成功的分支还会再跑吗？](../src/data/teardowns/adk-node-retry-completed-item.ts) | 重写 | 并行分支执行次数要看后面的并行用例，原引用只检查异常匹配。 |
| [Google ADK 固定会话 ID 后，重复评测会读到上次输入吗？](../src/data/teardowns/adk-pinned-eval-fresh-session.ts) | 重写 | 测试以第二轮可见的用户消息数检测污染，没有断言重复序号始终为零。 |
| [Google ADK 为什么要先刷新会话，再补齐中止事件？](../src/data/teardowns/google-adk-abort-sealing.ts) | 重写 | 只有提供会话级刷新能力的服务才会在中止前进入刷新路径。 |
| [Google ADK 工具子代理的旁支事件，会不会偷偷混进主 Agent 摘要？](../src/data/teardowns/google-adk-compaction-tool-branches.ts) | 修订 | 补入正向对照，证明旁支文本缺席并非压缩根本没有运行。 |
| [Google ADK 整轮输入很长，为什么仍不创建上下文缓存？](../src/data/teardowns/google-adk-context-cache.ts) | 重写 | 模型门槛针对实际可缓存的前缀，裁剪后的估算并非供应商的精确计数。 |
| [Google ADK 会话事件多了之后，去重是不是每次都要重扫整段历史？](../src/data/teardowns/google-adk-event-id-index.ts) | 保留 | 索引开关关闭后再启用的重读用例明确，保留原地改列表的局限。 |
| [Google ADK 评测只给分时，如何区分评分器依据和运行元数据？](../src/data/teardowns/google-adk-judge-rationale.ts) | 保留 | 评分依据与运行元数据各自透传，且没有把判分理由当成正确性证明。 |
| [Google ADK 的 MCP 后台任务已经崩溃，为什么前台还在等待？](../src/data/teardowns/google-adk-mcp-runner-crash.ts) | 重写 | 崩溃测试在五秒会话超时外另设一秒截止时间，预期是连接异常。 |
| [Google ADK 回滚记忆时，为什么要保留一条没有正文的事件？](../src/data/teardowns/google-adk-memory-consistency.ts) | 保留 | 回滚控制事件、历史快照和检索后端分别举证，保留无正文事件的例子。 |
| [Google ADK 恢复工作流时，远程 A2A 转交目标为何需要重新驱动？](../src/data/teardowns/google-adk-remote-a2a-resume.ts) | 修订 | 连接共享原证据指向错误事件和测试辅助函数，已换成解析对象、清理和克隆用例。 |
| [Google ADK 结构化答复里真有 result 字段，恢复工作流会把它错当信封剥掉吗？](../src/data/teardowns/google-adk-request-input-result-field.ts) | 保留 | 同名单键对象与旧协议包装的冲突清楚，保留形似 JSON 的业务字符串反例。 |
| [Google ADK 工作流单轮节点先收到思考片段，为什么不能马上写空答案？](../src/data/teardowns/google-adk-single-turn-output.ts) | 保留 | 跳过思考块与复制输出对象分别解决内容和共享引用问题，保留两个对照。 |
| [Google ADK 收到迟到事件，SQLite 会话版本该写什么时间？](../src/data/teardowns/google-adk-sqlite-revision-monotonic.ts) | 重写 | 有限性检查作用于计算后的版本，测试覆盖正无穷及最大浮点数再递增。 |
| [Google ADK 同一模型响应给两次工具调用同一个 ID，结果怎么归位？](../src/data/teardowns/google-adk-tool-call-id-integrity.ts) | 修订 | 入口补 ID 的集合只覆盖单个响应事件，补充同事件与恢复时的不同处理。 |

### harbor-framework/harbor

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [Harbor 重评得了 0 分，还要再跑一遍吗？](../src/data/teardowns/harbor-regrade-retry.ts) | 保留 | 历史运行异常、重新评分结果和零分分母的区分清晰，保留对照实验。 |

### heygen-com/hyperframes

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [HyperFrames 指定版本和浮动依赖，断网渲染时的解析契约为什么不一样？](../src/data/teardowns/hyperframes-render-dependency-reproducibility.ts) | 保留 | 版本匹配与完整性声明分开处理，保留不能承诺完整离线渲染的限制。 |

### langchain-ai/deepagents

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [DeepAgents 用不同模型跑同一套评测，上下文与输出额度从哪里取才不混口径？](../src/data/teardowns/deepagents-benchmark-model-limits.ts) | 保留 | 保留配置覆盖、缺失值与 Python 布尔型被判为整数的边界。 |
| [DeepAgents MCP 服务恢复却少了一个历史工具，旧会话还能接着聊吗？](../src/data/teardowns/deepagents-missing-mcp-tools.ts) | 修订 | 原引用指向目录构造和 BM25 排序，改到服务加载失败与不可用通知断言。 |
| [DeepAgents 最新检查点没有代理名，如何找回线程归属？](../src/data/teardowns/deepagents-sparse-agent-checkpoints.ts) | 重写 | 查询先过滤 agent_name 为空的行，再按 checkpoint_id 倒序取一行。 |
| [DeepAgents Talon 工具目录变化时，如何保留稳定入口又不丢工具审批？](../src/data/teardowns/deepagents-talon-cache-stable-mcp.ts) | 修订 | 稳定入口也受可见性控制，补入未授权读、隐藏写工具和路由拒绝实现。 |
| [DeepAgents Talon 把“结果归属”写进主代理与 Planner 的系统提示，这算运行时权限拦截吗？](../src/data/teardowns/deepagents-talon-outcome-owner.ts) | 保留 | 角色提示词装配与运行时权限分开，角色交叉检查具有教学价值。 |

### langchain-ai/langgraph

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [LangGraph 的第一步保存失败了，为什么第二步可能已经在运行？](../src/data/teardowns/langgraph-async-save-failure.ts) | 保留 | 保存失败与停止派发不是同一时刻，同步信号能稳定验证第三步没有启动。 |
| [LangGraph 已有线程在 `TranscriptChannel` 和旧消息渠道之间切换会丢历史吗？](../src/data/teardowns/langgraph-transcript-channel-migration.ts) | 修订 | 用旧线程和新线程两种空写入对照，避免把空列表当成没有存储记录。 |

### mem0ai/mem0

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [Mem0 没写入新记忆，如何判断抽取是否成功？](../src/data/teardowns/mem0-fact-update.ts) | 重写 | 抽取请求抛错和收到无法解析的文本走不同出口，原稿混用了两条路径。 |
| [Mem0 TypeScript 的 Memory 重置或关闭时，谁负责关闭向量存储连接？](../src/data/teardowns/mem0-ts-owned-vector-store.ts) | 修订 | 去掉未测量的连接泄漏数量，区分尝试关闭与成功关闭。 |

### National-Compute/allen

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [工具调用后进程崩了，Allen 什么时候补跑，什么时候停下来对账？](../src/data/teardowns/allen-durable-run-resume.ts) | 修订 | 补入取消优先级与命令回执的行段，分清传入租约和存储端校验。 |

### NousResearch/hermes-agent

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [Hermes 按下停止后，怎样避免当场重试和重启后续跑？](../src/data/teardowns/hermes-durable-stop-recovery-fence.ts) | 修订 | 停止要在当前请求和重启后的恢复状态上分别生效。 |
| [Hermes 本回合拒绝时为什么不能把上一轮回答存成自己的？](../src/data/teardowns/hermes-refused-turn-boundary.ts) | 修订 | 拒绝时保留历史和导出本轮答案是不同动作，改用具体字段解释。 |
| [Hermes 自动整理记忆和技能时，改错了如何恢复？](../src/data/teardowns/hermes-self-evolution.ts) | 重写 | 无人值守的记忆修改暂存审批，技能文件扫描失败则恢复原文件。两条路径不同。 |
| [Hermes 413 重试正在缩输入，用户点停止还能发下一次模型请求吗？](../src/data/teardowns/hermes-durable-stop-recovery-fence.ts) | 合并 | 413 处理期间收到停止，无论缩图是否有效都应中断。 |
| [Hermes 原地压缩时，刚发但尚未落盘的消息会消失或重复吗？](../src/data/teardowns/hermes-tui-compaction-carry.ts) | 保留 | 相同文本不代表同一次提交，UID、时间戳和重复条数构成可复查的对照。 |

### openai/codex

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [Codex App Server 收到两个请求，哪些需要排队？](../src/data/teardowns/codex-app-server.ts) | 重写 | 队列接收键和访问模式，不能假定同一个客户端的所有操作都串行。 |
| [Codex 后台压缩期间，新来的输入放在哪里？](../src/data/teardowns/codex-compaction.ts) | 重写 | 后台候选安装成功后仍要检查窗口，配对保留也有条件。 |
| [Codex TUI 按 Esc 后才收到最后一条 steer 回执，还该怎么显示中断？](../src/data/teardowns/codex-interrupt-steer-receipt.ts) | 修订 | 补清 needs_confirmation 与其他回合输入都会被暂存，不能仅按 turn_id 推断。 |
| [Codex 记忆工作区没有变化，还需要再次调用模型吗？](../src/data/teardowns/codex-memories.ts) | 重写 | 跳过巩固要求工作区无变化且已有产物通过版本校验。 |
| [Codex 会话历史索引坏了，能不能仅从保存的 rollout 恢复？](../src/data/teardowns/codex-rollout-rebuild-history-index.ts) | 修订 | 将历史索引的恢复策略与普通锁冲突分开，提供反向检查。 |
| [Codex 请求沙箱时，找不到可用后端会怎样？](../src/data/teardowns/codex-sandbox.ts) | 重写 | 请求要求隔离但选不到后端时，转换层会返回 SandboxUnavailable。 |
| [Codex 暂停线程时收到迟到消息，恢复后会出现几次？](../src/data/teardowns/codex-shutdown-late-input.ts) | 重写 | 原测试引用只列出接口声明，实际断言在托管暂停与恢复场景。 |
| [Codex 创建子代理时被取消，谁来收拾已经启动的线程？](../src/data/teardowns/codex-subagent.ts) | 重写 | 派生关系的 Open 写入可能尚未完成，清理需要等待写入结果再决定是否关闭。 |
| [Codex TUI 裸 `/goal` 为什么不等于 `/goal 加目标`？](../src/data/teardowns/codex-tui-goal-routing.ts) | 保留 | 裸命令和带文字命令按功能开关区分，原文已指出缺少负向断言。 |

### openai/openai-agents-python

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [OpenAI Agents A2A 远端任务提交结果不明，客户端该重发还是先对账？](../src/data/teardowns/openai-agents-a2a-unknown-outcome.ts) | 保留 | 未知结果、只读查询、继续与取消分别走独立操作，保留嵌套响应反例。 |
| [OpenAI Agents SDK 人工批准工具后再交接，接手方怎么只看到过滤过的输入？](../src/data/teardowns/openai-agents-approved-handoff-input-filter.ts) | 修订 | 测试需要读到过滤后实际传入与持久化的两组断言。 |
| [OpenAI Agents SDK 中，子代理退出会取消父级输入检查吗？](../src/data/teardowns/openai-agents-run-boundaries.ts) | 重写 | 子任务等待父检查时避免取消父任务；已经停止的审批恢复另有派发前检查。 |
| [OpenAI Agents SDK 压缩 SQLite 会话时切换分支，旧摘要会写到哪？](../src/data/teardowns/openai-agents-sqlite-branch-compaction.ts) | 重写 | 切换分支和同一分支追加记录是两类失效条件，需分别验证。 |
| [OpenAI Agents SDK 流式输入写入没有确定回执，还能直接恢复吗？](../src/data/teardowns/openai-agents-streamed-input-uncertain-write.ts) | 修订 | 补入写入前失败和提交后失败两组数据库内容不同的用例。 |

### openclaw/openclaw

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [OpenClaw 未报告缓存读的回合，算命中率时应该按 0 还是从分母排除？](../src/data/teardowns/openclaw-cache-rate-denominator.ts) | 修订 | 用相同的零读数对比未知与已测量，区分缺报和真实零命中。 |
| [OpenClaw 压缩完会话，哪些文件路径还在？摘要的费用记几次？](../src/data/teardowns/openclaw-compaction-receipts.ts) | 保留 | 文件操作回执与分叉费用继承可分别复算，保留 1100 和 1107 的数值对照。 |
| [OpenClaw 任务超时了，但副作用已经发生，重启还能重跑吗？](../src/data/teardowns/openclaw-cron-effectful-restart-receipt.ts) | 修订 | 把效果上报、运行清理和回执移除拆成可观察顺序。 |
| [OpenClaw 同一附件重新下载换了路径，凭什么能认成同一条？](../src/data/teardowns/openclaw-ingress-media-redelivery-identity.ts) | 修订 | 更正实现归因，解析函数更新已核对的位置，内容一致性由重投用例验证。 |
| [OpenClaw 聊天已经写出一半，用户中止后怎么同时保留正文又区分取消和成功？](../src/data/teardowns/openclaw-interrupted-chat-outcome.ts) | 保留 | 部分正文与中止状态可以共存，等待结果和历史记录各有检查。 |
| [OpenClaw 对话压缩换了会话，已排队的自动化任务由谁来接？](../src/data/teardowns/openclaw-queued-automation-rotation.ts) | 修订 | 原引用没覆盖自动化轮转用例，补上普通替换与合法轮转的反例。 |
| [OpenClaw 按账户加速路由时，如何保留规则顺序？](../src/data/teardowns/openclaw-skill-workshop.ts) | 重写 | 按账户建立索引后，候选规则仍按原始顺序合并。 |
| [OpenClaw 完成提醒已写入但待办未结清，重试会不会再发？](../src/data/teardowns/openclaw-subagent-completion-delivery-reconciliation.ts) | 修订 | 重放确认不重写队列，补充提交入口的实际写入参数。 |
| [OpenClaw 会话读取队列满了，子任务完成状态会不会丢掉？](../src/data/teardowns/openclaw-terminal-subagent-under-read-pressure.ts) | 修订 | 补上读队列满载时的两个可区分结果。 |
| [OpenClaw 为 Voyage 索引设了非默认向量维度，查询、批处理和缓存键是不是也跟着变？](../src/data/teardowns/openclaw-voyage-dimension-parity.ts) | 保留 | 查询、批量、单条与缓存键同时核对维度，保留配置变化导致错用向量的场景。 |

### OpenHands/software-agent-sdk

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [OpenHands 的 ACP 账单如何区分零增量、缺报与估算？](../src/data/teardowns/openhands-acp-cost-currency.ts) | 重写 | 成本字段存在与本次增量大于零是不同判断。 |
| [OpenHands ACP 初始化卡住时，重试边界划在哪里？](../src/data/teardowns/openhands-acp-initialize-retry.ts) | 修订 | 初始化阶段错误白名单和一次重启入口都已定位。 |
| [OpenHands ACP 从 token 派生费用时，怎样避免把成本报两遍？](../src/data/teardowns/openhands-acp-cost-currency.ts) | 合并 | 有费用上报时不叠加估算，估算时缓存读写和推理分别计价。 |
| [OpenHands 换模型路由时，历史推理字段还能原样重发吗？](../src/data/teardowns/openhands-chat-reasoning-replay.ts) | 修订 | 保留同路由重放与仅切换 endpoint 两个对照，删除一定触发 HTTP 400 的推断。 |
| [OpenHands 人工审批记录、历史事件和模型输入为什么要分开？](../src/data/teardowns/openhands-decision-history.ts) | 修订 | 补上审批调用 ID 与审计记录、模型输入和迟到回调的独立检查。 |
| [OpenHands 内层已经报告失败，外层还要再发一条错误吗？](../src/data/teardowns/openhands-error-event-dedup.ts) | 修订 | 外层比较计数并区分 ConversationRunError，不能把它当成按内容全局去重。 |
| [OpenHands 历史系统提示引用了已删除的工具类，旧会话还能恢复吗？](../src/data/teardowns/openhands-resume-missing-tool.ts) | 保留 | 失效工具被局部跳过，其他反序列化错误仍应暴露，可防止过度容错。 |
| [OpenHands 会话 Socket 重放期间发生错误，客户端先看到 sync 还是先看到错误？](../src/data/teardowns/openhands-socket-replay-order.ts) | 保留 | 重放、同步和拒绝帧的先后有明确序列，保留慢客户端背压限制。 |
| [OpenHands 写完轨迹却没收到回执，重试会多记一条吗？](../src/data/teardowns/openhands-trajectory-journal.ts) | 保留 | 提交后故障注入、稳定事件 ID 和截断日志分别对应重复与遗漏风险。 |

### opensandbox-group/OpenSandbox

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [OpenSandbox 用户取消创建环境时，远端可能刚创建成功，先等还是先清理？](../src/data/teardowns/opensandbox-create-cancellation.ts) | 保留 | 创建写已发出但调用方取消，需先等待再清理。保留 Kubernetes 和 Docker 两条证据。 |
| [OpenSandbox 沙箱报告 Running，为什么 Go SDK 还不能返回可用句柄？](../src/data/teardowns/opensandbox-go-endpoint-readiness.ts) | 保留 | 保留普通 404 与未分配 Pod IP 的对照，以及端点与健康检查共用超时的边界。 |
| [OpenSandbox 的 resume lifetime 和 readiness timeout 是同一种计时吗？](../src/data/teardowns/opensandbox-resume-expiry.ts) | 修订 | 恢复寿命与连接等待分别传递，补上两分钟转换成 120 秒的实际断言。 |
| [OpenSandbox 快照恢复写数据库失败，为什么不能立刻把快照判失败？](../src/data/teardowns/opensandbox-snapshot-recovery.ts) | 保留 | 写库失败保持过渡态，运行时确实失败才归入失败，创建和删除各有用例。 |
| [OpenSandbox 把可选遥测发现挪到后台，启动阶段的第一批指标去哪了？](../src/data/teardowns/opensandbox-telemetry-startup.ts) | 保留 | 通过注册前后两次观测的计数与总和说明早期指标未补发，保留。 |
| [OpenSandbox Go SDK 的 WatchFiles 返回 nil，能证明监听完整结束吗？](../src/data/teardowns/opensandbox-watch-client-eof.ts) | 保留 | 保留客户端 EOF、空流和错误事件的区别，Go 与 Kotlin 的约定按版本分别陈述。 |
| [OpenSandbox 文件监听流自己结束时，谁保证最后一个回调不再碰请求对象？](../src/data/teardowns/opensandbox-watch-stream-lifetime.ts) | 保留 | 服务端需等待心跳和写截止回调退出，与客户端读取 EOF 的问题不同，单独保留。 |

### oraios/serena

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [Serena 查到一个方法后，怎样只读需要的代码？](../src/data/teardowns/serena-lsp-mcp.ts) | 重写 | 编辑诊断基类的 ENABLE_DIAGNOSTICS 默认为 False，原稿把可选能力写成了默认行为。 |

### ramannanda9/agent-harness

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [Agent Harness 等待审批时，如何把 worker 让给别的任务？](../src/data/teardowns/agent-harness-parked-runs.ts) | 重写 | 事件、定时和审批测试分别检查了恢复条件与工具调用次数。 |

### TelegramMessenger/Dictator

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [Telegram Dictator 发送文件后断流，再试会发两份吗？](../src/data/teardowns/telegram-dictator-host-vm.ts) | 重写 | 附件确认和回合中断是两条记录链，草稿与拒绝不能当成已经发送。 |

### TencentCloud/TencentDB-Agent-Memory

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [TencentDB Agent Memory 切换部署模式后，数据究竟写到哪里？](../src/data/teardowns/tencentdb-agent-memory.ts) | 重写 | 数据库和文件存储分别选型，指定 COS 但缺失连接时会报错。 |

### topoteretes/cognee

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [Cognee 代码图进程池：为什么按项目开独立进程，刚写的函数还可能查不到？](../src/data/teardowns/cognee-code-graph-checkouts.ts) | 修订 | 补齐 Enola 路由中不可用响应的精确位置，区分调用成功与索引可用。 |
| [Cognee 图谱还没建好，为什么不能把整个召回都报空或抛 404？](../src/data/teardowns/cognee-empty-graph-recall.ts) | 保留 | 空图保留会话命中，已填充但无法检索仍报错，反例直接检验降级条件。 |
| [Cognee MCP 记忆怎么从这一轮对话变成可检索的长期经验？](../src/data/teardowns/cognee-mcp-session-memory-loop.ts) | 修订 | 默认工具列表没有 add_feedback，补齐搜索与间接调用步骤。 |
| [Cognee 一次提炼有两条经验，第二条写入失败还能推进水位吗？](../src/data/teardowns/cognee-session-lesson-watermark.ts) | 保留 | 第二条写入失败时保留第一条且水位不动，恢复后的去重效果可复查。 |

### UKGovernmentBEIS/inspect_ai

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [Inspect AI 单选题答了 A/B，为什么曾经也能得分？](../src/data/teardowns/inspect-ai-choice-scoring.ts) | 保留 | 多选分隔符和解释性尾句均有具体答卷，评分入口差异有教学价值。 |
| [Inspect AI 逐任务自动导出和事后转换，覆盖的是同一批评测吗？](../src/data/teardowns/inspect-ai-eval-export.ts) | 保留 | 自动导出与离线导出的分母、失败状态及子代理引用分别有证据。 |
| [Inspect AI OpenRouter 返回 HTTP 200，就一定不是可重试失败吗？](../src/data/teardowns/inspect-ai-openrouter-choice-error.ts) | 修订 | HTTP 成功响应内的选择项错误按具体错误码分类。 |
| [Inspect AI 评测审计遇到一条读不出来的记录，其他评测还要不要继续核？](../src/data/teardowns/inspect-ai-partial-log-audit.ts) | 保留 | 不可读记录被隔离且其他样本继续比对，非零退出码没有被遗漏。 |
| Inspect AI CLI 没写 `--retry-attempts`，环境变量会生效吗？ | 撤下 | 仅涉及环境变量拼写兼容和 CLI 优先级，没有形成独立的评测方法或运行机制。 |
| [Inspect 恢复评测时，跨检查点的 span 应该挂在哪一层？](../src/data/teardowns/inspect-checkpoint-open-span.ts) | 重写 | 原引用是启动参数，改为跨检查点的任务夹具和实际重接父节点的实现。 |

### ultracontext/ultracontext

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [UltraContext 改一条消息，为什么要复制整条对话链？](../src/data/teardowns/ultracontext-versioning.ts) | 重写 | 修改会复制整条消息链，清理失败的新版本头只是尽力补偿。 |

### volcengine/OpenViking

| 文章 | 处理 | 核对要点 |
| --- | --- | --- |
| [OpenViking 全量恢复返回 202 后，写到一半中断怎么办？](../src/data/teardowns/openviking-async-full-restore.ts) | 重写 | 中断后再次消费任务会标记失败并告知目标可能部分写入，不会自动补齐。 |
| [OpenViking 召回一批候选后，哪些文件真的要读正文？](../src/data/teardowns/openviking-context-db.ts) | 重写 | 正文读取取决于计划层级和摘要长度，不能用文件名统一过滤所有 profile.md。 |
| [OpenViking 会话设成只读，已经注入的记忆会消失吗？](../src/data/teardowns/openviking-dsh-session-memory-modes.ts) | 重写 | 父会话策略的解析有深度限制，关闭模式还要处理已有提示内容。 |
