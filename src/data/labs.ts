import type { HandsOnLab } from '../types';

export const HANDS_ON_LABS: HandsOnLab[] = [
  {
    id: 'lab-s01-loop',
    code: 's01',
    stage: '阶段一：最小可控循环',
    title: '30 行极简 Agent Loop',
    motto: '“整个 Agent 的心跳，本质上就是一个带退出条件的 while 循环。”',
    difficulty: '入门',
    duration: '10 分钟',
    problem:
      '很多初学者一上来就引入厚重的黑盒 Agent 框架，结果一旦模型死循环、不调工具或报错，完全不知道里面发生了什么。',
    mechanism:
      '剥掉所有抽象层，用不到 30 行 TypeScript 写出最纯粹的 Agent Loop：调模型 → 检查 stop_reason → 如果有工具调用就执行并把结果追加回 `messages` → 否则退出。后面 7 节的所有高级机制，都是在这个骨架上增量挂载，主循环本身几乎不变！',
    diagramId: 'openai-codex-loop',
    codeBlocks: [
      {
        title: '核心循环骨架（无框架依赖）',
        lang: 'typescript',
        filename: 's01_agent_loop.ts',
        caption: '记住这个 25 行骨架：后续的权限、Hooks、压缩、子代理全部只是围绕它做外围增强。',
        code: `async function runAgentLoop(userPrompt: string, maxTurns = 12) {
  const messages: Message[] = [{ role: "user", content: userPrompt }];

  for (let turn = 0; turn < maxTurns; turn++) {
    const res = await callModel({
      system: SYSTEM_PROMPT,
      tools: TOOL_SCHEMAS,
      messages,
    });

    messages.push({ role: "assistant", content: res.content });

    // 1. 退出条件：模型不再请求工具，说明任务完成
    if (res.stopReason !== "tool_use") {
      return res.finalText;
    }

    // 2. 执行工具并把真实环境反馈写回上下文
    const toolResults = await Promise.all(
      res.toolCalls.map(async (call) => ({
        toolCallId: call.id,
        output: await executeTool(call.name, call.args),
      }))
    );

    messages.push({ role: "tool", results: toolResults });
  }
  throw new Error("Reached maxTurns safety guard");
}`,
      },
    ],
    walkthrough: [
      '显式设置 `maxTurns` 作为第一道确定性熔断，防止模型陷入死循环烧穿预算。',
      '工具返回的不是“模型想象的结果”，而是真实环境的 Ground-Truth 反馈（命令退出码、文件内容、报错栈）。',
      '保持 `system` 和 `tools` 顺序不变，让每一轮 `turn` 都能复用服务端 Prompt / KV-Cache。',
    ],
    vendorBridges: [
      {
        vendor: 'openai',
        articleId: 'openai-unrolling-codex',
        howItScales:
          'OpenAI 把这个简单循环拆解为 Responses API 的 `instructions / tools / input` 三段组装与 SSE 流式事件消费，并注入沙箱权限模板。',
      },
      {
        vendor: 'anthropic',
        articleId: 'anthropic-building-effective-agents',
        howItScales:
          'Anthropic 划清了预定义 Workflow 与这个动态 `while` Agent Loop 的适用边界，强调先从最小原生循环起步。',
      },
    ],
    relatedLessonIds: ['what-is-harness', 'agent-loop-protocol'],
  },
  {
    id: 'lab-s02-tool-dispatch',
    code: 's02',
    stage: '阶段一：最小可控循环',
    title: 'Tool Dispatch Map 与 ACI 防呆契约',
    motto: '“扩展工具不需要改主循环，只需往 Dispatch Map 注册带防呆报错的契约。”',
    difficulty: '入门',
    duration: '10 分钟',
    problem:
      '随着工具从 2 个涨到 20 个，如果把 `if/else` 塞进主循环，代码会迅速失控；更糟的是工具报错只返回 `Error: invalid args`，模型连错在哪都不知道。',
    mechanism:
      '将工具抽象为“Schema + Handler”注册表（Tool Dispatch Map），主循环只查表分派；同时按 ACI（Agent-Computer Interface）原则，在报错里直接返回**可行动的修复提示**，让模型一轮内自愈。',
    diagramId: 'anthropic-workflow-vs-agent',
    codeBlocks: [
      {
        title: '可扩展工具注册表 + ACI 自愈报错',
        lang: 'typescript',
        filename: 's02_tool_dispatch.ts',
        caption: '优秀的报错信息本身就是实时上下文注入，能大幅减少模型重试次数。',
        code: `type ToolHandler = (args: Record<string, unknown>) => Promise<string>;

const TOOL_HANDLERS: Record<string, ToolHandler> = {
  read_file: async ({ path, startLine = 1, endLine = 200 }) => {
    const p = String(path ?? "");
    // ACI 防呆：明确拒绝易错的相对路径，并给出修复指引
    if (!p.startsWith("/")) {
      return \`[ACI_ERROR] path 必须是绝对路径（收到 "\${p}"）。请改用工作区绝对路径重试。\`;
    }
    return readLinesSafely(p, Number(startLine), Number(endLine));
  },

  run_shell: async ({ command }) => {
    const out = await execInSandbox(String(command));
    // 截断超长输出，保护上下文窗口
    return out.length > 8000
      ? out.slice(0, 8000) + \`\\n... [已截断，完整日志见 /tmp/last.log]\`
      : out;
  },
};

async function executeTool(name: string, args: Record<string, unknown>) {
  const handler = TOOL_HANDLERS[name];
  if (!handler) {
    return \`[ACI_ERROR] 未知工具 "\${name}"。可用工具：\${Object.keys(TOOL_HANDLERS).join(", ")}\`;
  }
  try {
    return await handler(args);
  } catch (err) {
    return \`[TOOL_RUNTIME_ERROR] \${(err as Error).message}\`;
  }
}`,
      },
    ],
    walkthrough: [
      '主循环无需修改一行代码，新工具只需往 `TOOL_HANDLERS` 挂入即可。',
      '所有异常都捕获后转成结构化错误文本回传给模型，绝不让单个工具抛异常把整个 Agent 进程直接搞崩。',
      '默认对超长工具输出做截断 + 落盘句柄提示，提前防止单次命令撑爆上下文。',
    ],
    vendorBridges: [
      {
        vendor: 'anthropic',
        articleId: 'anthropic-writing-tools',
        howItScales:
          'Anthropic 系统总结了 ACI 工具契约设计：按意图合并碎片接口、划分命名空间、支持 `concise/detailed` 返回瘦身，甚至让 Agent 读失败 Trace 自己改写工具描述。',
      },
      {
        vendor: 'openai',
        articleId: 'openai-practical-guide',
        howItScales:
          'OpenAI 指南进一步按工具风险分级（只读 / 可逆写 / 不可逆高危）划定安全边界。',
      },
    ],
    relatedLessonIds: ['tools-and-mcp'],
  },
  {
    id: 'lab-s03-hooks-guardrails',
    code: 's03',
    stage: '阶段一：最小可控循环',
    title: 'Deny Rules、审批挂起与确定性 Hooks',
    motto: '“提示词是概率性建议；安全底线和必跑测试，必须写进确定性 Hooks。”',
    difficulty: '进阶',
    duration: '12 分钟',
    problem:
      '哪怕在 System Prompt 里写满“绝对不要读 `.env`、改完代码必须跑 `npm test`”，长会话下模型依然会偶尔忘记或绕过。',
    mechanism:
      '在 `executeTool` 外围包裹三层确定性控制面：① `Deny Rules` 硬拦截高危操作；② 命中高风险动作时挂起等待人工审批；③ `PostToolUse` / `Stop` Hooks 强制触发格式化或测试校验。',
    diagramId: 'anthropic-deterministic-hooks',
    codeBlocks: [
      {
        title: '在工具分派外围挂载 Deny Rules 与生命周期 Hooks',
        lang: 'typescript',
        filename: 's03_hooks_guardrails.ts',
        caption: '不改模型、不靠祈祷，用 30 行确定性代码把安全底线和质量门禁焊死。',
        code: `const DENY_PATTERNS = [/rm\\s+-rf\\s+\\//, /\\.env(\\.|$)/, /git\\s+push\\s+--force/];

async function executeWithGuardrails(call: ToolCall) {
  const serialized = JSON.stringify(call.args);

  // 1. Deny Rules：确定性硬拦截（模型绝无可能绕过）
  if (DENY_PATTERNS.some((re) => re.test(serialized))) {
    return "[DENIED_BY_HARNESS] 命中安全拒绝规则，禁止访问密钥或执行破坏性命令。";
  }

  // 2. Human-in-the-Loop：高危工具挂起等待人工审批
  if (isHighRiskTool(call.name)) {
    const approved = await requestHumanApproval(call);
    if (!approved) return "[REJECTED_BY_USER] 用户拒绝了本次操作，请调整方案。";
  }

  // 3. 执行工具
  const result = await executeTool(call.name, call.args);

  // 4. PostToolUse Hook：写代码后强制跑类型/Lint 检查，把报错直接喂回模型
  if (call.name === "write_file" || call.name === "edit_file") {
    const lintOut = await runPostEditHook(call.args.path);
    if (lintOut.failed) {
      return \`\${result}\\n\\n[POST_EDIT_HOOK_FAILED]\\n\${lintOut.message}\`;
    }
  }
  return result;
}`,
      },
    ],
    walkthrough: [
      '`DENY_PATTERNS` 位于代码层，哪怕遭遇 Prompt Injection 诱导模型执行危险命令也会被硬性拦下。',
      '人机审批被抽象成异步挂起信号 `requestHumanApproval`，与前端 UI 解耦。',
      '`PostToolUse` Hook 在每次改文件后立刻跑 Linter/单测，报错直接拼进同一轮工具结果，逼迫模型当场自修。',
    ],
    vendorBridges: [
      {
        vendor: 'anthropic',
        articleId: 'anthropic-claude-code-best-practices',
        howItScales:
          'Claude Code 将这套分层正式产品化为 `Hooks`、`Deny Rules` 与企业级 `Managed Settings`。',
      },
      {
        vendor: 'openai',
        articleId: 'openai-harness-engineering',
        howItScales:
          'OpenAI 更进一步，把架构依赖测试和自定义 Linter 写进代码库，并用“写给 Agent 看的报错文案”实现零熵增闭环。',
      },
    ],
    relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  },
  {
    id: 'lab-s04-context-compiler',
    code: 's04',
    stage: '阶段二：上下文与工具突破',
    title: '上下文编译视图与工具输出 Compaction',
    motto: '“历史存储是审计账本，模型输入是每次动态编译出来的轻量视图。”',
    difficulty: '进阶',
    duration: '12 分钟',
    problem:
      '如果直接把不断增长的 `messages[]` 传给模型，20 轮之后早期几千行日志会污染注意力，且一旦删改 `messages[]` 又会破坏原始审计记录。',
    mechanism:
      '践行 Google ADK 的「存储与视图解耦」与 Anthropic 的「轻量级 Compaction」：底层 `EventStore` 永远只追加不删改；每次调模型前，通过 `compileWorkingContext()` 生成视图——前段前缀锁死以保 KV-Cache，旧轮次的冗长工具输出自动折叠为精简占位符。',
    diagramId: 'google-adk-compiled-view',
    codeBlocks: [
      {
        title: '持久事件流 → Processor 编译管道 → 保 KV-Cache 工作视图',
        lang: 'typescript',
        filename: 's04_context_compiler.ts',
        caption: '只清理 2 轮以前的旧工具大输出（Tool Result Clearing），是最安全、ROI 最高的压缩第一步。',
        code: `interface SessionEvent {
  turn: number;
  role: "user" | "assistant" | "tool";
  content: string;
  artifactPath?: string; // 大对象落盘路径
}

function compileWorkingContext(
  stablePrefix: string, // 字节级稳定，严禁插入秒级时间戳，吃满 KV-Cache！
  events: SessionEvent[],
  currentTurn: number
) {
  const recentWindow = 2;

  const compiledMessages = events.map((ev) => {
    // 1. 保留最近 2 轮的完整原始观察结果
    if (ev.role !== "tool" || currentTurn - ev.turn <= recentWindow) {
      return { role: ev.role, content: ev.content };
    }
    // 2. 轻量 Compaction：折叠早期冗长工具输出，保留可溯源句柄
    if (ev.content.length > 600) {
      return {
        role: "tool",
        content: \`[COMPACTED_TOOL_OUTPUT] 第 \${ev.turn} 轮工具输出已折叠（原长 \${ev.content.length} 字符）。\${
          ev.artifactPath ? \`如需重查请读取 \${ev.artifactPath}\` : ""
        }\`,
      };
    }
    return { role: ev.role, content: ev.content };
  });

  return { system: stablePrefix, messages: compiledMessages };
}`,
      },
    ],
    walkthrough: [
      '原始 `events` 永远完整落盘，既方便事后复盘 Trace，也随时能重新编译不同策略的上下文视图。',
      '`stablePrefix` 严格静止，保证多轮推理连续命中硬件级 KV-Cache，显著压低首字延迟和输入 Token 费用。',
      '当折叠后上下文仍逼近阈值时，再触发异步阶段摘要（Summarization），把前 20 轮压成一段高密度状态交接卡。',
    ],
    vendorBridges: [
      {
        vendor: 'google',
        articleId: 'google-adk-context-architecture',
        howItScales:
          'Google ADK 把这一思想扩展为完整的有序 Processor 管道、Artifact 按需挂载卸载以及多 Agent 作用域隔离。',
      },
      {
        vendor: 'anthropic',
        articleId: 'anthropic-context-engineering',
        howItScales:
          'Anthropic 将 `Tool Result Clearing` 列为最稳妥的 Compaction 起手式，并配合外部结构化笔记彻底抵御 Context Rot。',
      },
      {
        vendor: 'openai',
        articleId: 'openai-codex-platform',
        howItScales:
          'OpenAI 实测证明：仅靠推理链保留与上下文压缩，ARC-AGI-3 得分从 13.3% 跃升至 38.3%，输出 Token 骤降 6 倍。',
      },
    ],
    relatedLessonIds: ['context-engineering'],
  },
  {
    id: 'lab-s05-mcp-code-exec',
    code: 's05',
    stage: '阶段二：上下文与工具突破',
    title: 'MCP 代码化执行（沙箱脚本聚合大结果）',
    motto: '“别让 10,000 行中间数据绕道模型上下文，让模型写 10 行脚本在沙箱里过滤！”',
    difficulty: '进阶',
    duration: '12 分钟',
    problem:
      '当接入 50+ 个 MCP 工具或需要批量查询上千条记录时，传统逐条 JSON 工具调用不仅初始 Schema 吃爆窗口，还会把海量原始 JSON 全量灌进模型上下文。',
    mechanism:
      '把海量 MCP 工具变成沙箱内的轻量 SDK 目录（按需 `ls/read` 渐进式披露），并提供一个 `run_script` 沙箱执行器：让模型写一小段脚本并发拉取、过滤、聚合数据，只把最终 5 条高信号结果 `console.log` 回模型上下文。',
    diagramId: 'anthropic-mcp-code-exec',
    codeBlocks: [
      {
        title: '模型在沙箱中执行的“代码化工具调用”脚本示例',
        lang: 'typescript',
        filename: 's05_programmatic_mcp.ts',
        caption: '10,000 条 CRM 数据全程留在沙箱内存中过滤，回传给 LLM 的仅 5 条精简对象，省下 95% Token。',
        code: `// Harness 只暴露 2 个入口：search_tool_docs(query) 与 run_sandbox_script(code)
// 模型按需查完接口定义后，直接生成并执行如下沙箱脚本：

import { crm } from "./mcp-sdk/crm";
import { tickets } from "./mcp-sdk/tickets";

// 1. 沙箱内拉取全量数据（绝不经过 LLM 上下文！）
const accounts = await crm.listAccounts({ status: "active", limit: 2000 });

// 2. 用确定性代码过滤高风险客户（零幻觉、零 Token 浪费）
const atRisk = accounts
  .filter((a) => a.daysToRenewal <= 30 && a.healthScore < 60)
  .slice(0, 5);

// 3. 并发查询这 5 家的最新工单，只输出精简字段回传给模型
const summary = await Promise.all(
  atRisk.map(async (acc) => {
    const openTickets = await tickets.listByAccount(acc.id, { openOnly: true });
    return {
      name: acc.name,
      arr: acc.arr,
      openTicketCount: openTickets.length,
      topIssue: openTickets[0]?.title ?? "none",
    };
  })
);

console.log(JSON.stringify(summary, null, 2));`,
      },
    ],
    walkthrough: [
      '用 `search_tool_docs`（按需检索）替代一次性塞入 100 个 MCP JSON Schema，保护初始上下文与 KV-Cache。',
      '批量循环、排序、去重、隐私字段脱敏全部交给确定性代码完成，既快又不会出现模型数错行或漏项。',
      '跑通且高频复用的脚本可以直接保存进 `skills/` 目录，演化为组织可复用的 Skill。',
    ],
    vendorBridges: [
      {
        vendor: 'anthropic',
        articleId: 'anthropic-code-exec-mcp',
        howItScales:
          'Anthropic 2025.11 完整提出将 MCP 映射为文件系统代码树，并支持沙箱内 PII 自动令牌化脱敏。',
      },
      {
        vendor: 'openai',
        articleId: 'openai-agents-api',
        howItScales:
          'OpenAI Agents API 在 2026.09 将按需 `Tool Search` 与 `Programmatic Tool Calling` 正式下沉为官方托管基础设施。',
      },
    ],
    relatedLessonIds: ['mcp-client', 'tools-and-mcp', 'context-engineering'],
  },
  {
    id: 'lab-s06-long-running-state',
    code: 's06',
    stage: '阶段三：长程接力与协议原语',
    title: '外部状态锚定与跨窗口接力状态机',
    motto: '“靠一个窗口硬扛 3 小时必烂尾；把状态锚定在磁盘与 Git，每次都满血接力。”',
    difficulty: '进阶',
    duration: '12 分钟',
    problem:
      '长程研发任务跨越几十轮后，上下文窗口终究会被填满。如果新窗口没有标准交接工件，就会失忆、重复造轮子甚至改坏已通过的功能。',
    mechanism:
      '设计一个极简的外部状态机：用不可删改条目的 `feature_list.json` + 交接日志 `progress.txt` + 原子 Git Commit 作为跨窗口单一事实来源。每次开启干净的新会话，先读清单认领 **1 个**未完成特性，测试全绿后翻转状态并提交。',
    diagramId: 'anthropic-long-running-relay',
    codeBlocks: [
      {
        title: '跨窗口接力调度器（Initializer → Coding Relay）',
        lang: 'typescript',
        filename: 's06_long_running_relay.ts',
        caption: '每个子窗口只做一个原子特性、只保干净上下文，彻底告别长程衰减。',
        code: `interface FeatureItem {
  id: string;
  description: string;
  verifyCmd: string;
  passes: boolean; // 严禁删除条目，仅在验证通过后改为 true
}

async function runLongRunningRelay(repoDir: string) {
  // 阶段 1：若尚无特性清单，启动 Initializer 窗口搭骨架
  if (!fileExists(\`\${repoDir}/feature_list.json\`)) {
    await runAgentLoop("拆解需求，生成 feature_list.json、init.sh 并初始化 Git 提交");
  }

  // 阶段 2：循环开启“全新干净窗口”接力，每次只攻克 1 个特性
  while (true) {
    const features: FeatureItem[] = readJson(\`\${repoDir}/feature_list.json\`);
    const next = features.find((f) => !f.passes);
    if (!next) break; // 所有特性全部 passes=true，完美收工！

    const handoffPrompt = [
      "请先读取 progress.txt 与最近 5 条 git log，并运行 ./init.sh 确认基线健康。",
      \`本次唯一目标：完成特性 [\${next.id}] \${next.description}\`,
      \`验收命令：\${next.verifyCmd}（必须全绿才能将 passes 改为 true 并 git commit）。\`,
    ].join("\\n");

    await runAgentLoop(handoffPrompt); // 每次都是 0 历史包袱的干净上下文！
  }
}`,
      },
    ],
    walkthrough: [
      '把“规划全量特性”与“逐个增量实现”物理拆分成两个阶段，避免模型试图一口吃成胖子。',
      '外围调度器每次只给新窗口投喂 1 个具体特性与明确的 `verifyCmd`，保证注意力和验证闭环高度聚焦。',
      '结合 OpenAI 的 `Thread / Turn / Item` 事件持久化模型，还能随时暂停、回滚和分叉任意节点。',
    ],
    vendorBridges: [
      {
        vendor: 'anthropic',
        articleId: 'anthropic-long-running-harnesses',
        howItScales:
          'Anthropic 在跨窗口长程实验中验证了 `Initializer + Coding Agent` + JSON 特性清单 + `init.sh` 的高稳定性。',
      },
      {
        vendor: 'openai',
        articleId: 'openai-unlocking-codex',
        howItScales:
          'OpenAI App Server 将持久会话抽象为可恢复、可分叉的 `Thread / Turn / Item` 协议原语，支撑多端长程任务。',
      },
    ],
    relatedLessonIds: ['memory-and-long-running', 'background-tasks'],
  },
  {
    id: 'lab-s07-scoped-subagent',
    code: 's07',
    stage: '阶段三：长程接力与协议原语',
    title: '最小作用域子 Agent 委派与独立验收器',
    motto: '“子 Agent 的最大价值不是角色扮演，而是上下文隔离与对抗式独立验收。”',
    difficulty: '专家',
    duration: '12 分钟',
    problem:
      '如果把主会话的全部历史原样塞给子 Agent，会导致 Token 指数爆炸和思维污染；如果让写代码的 Agent 自己测自己，它会本能地“自测放水”。',
    mechanism:
      '在主 Agent 中注册一个 `spawn_subagent(goal, artifactPaths)` 工具：子 Agent 启动时拥有**完全干净的空上下文**，只接收精准任务书和必要工件引用，跑完后仅返回精简报告。同理，把验收交给完全独立的 `Evaluator` 子 Agent。',
    diagramId: 'anthropic-planner-gen-eval',
    codeBlocks: [
      {
        title: '最小作用域子 Agent 委派 + 独立黑盒 Evaluator',
        lang: 'typescript',
        filename: 's07_scoped_subagent.ts',
        caption: '不传 parentMessages！彻底杜绝父历史污染，并物理隔绝 Generator 的确认偏误。',
        code: `async function spawnScopedSubagent(params: {
  rolePrompt: string;
  taskBrief: string;
  artifactPaths?: string[];
  allowedTools: string[];
}): Promise<string> {
  // 关键：全新独立上下文，绝不拷贝父 Agent 的冗长对话历史！
  const scopedPrompt = [
    params.taskBrief,
    params.artifactPaths?.length
      ? \`仅参考以下工件：\${params.artifactPaths.join(", ")}\`
      : "",
    "完成后只返回结构化结论（不超过 800 字），不要倾倒原始日志。",
  ].join("\\n\\n");

  return runAgentLoop(scopedPrompt, /* maxTurns */ 10, {
    system: params.rolePrompt,
    tools: pickTools(params.allowedTools),
  });
}

// 实战用法：让独立 Evaluator 挂载浏览器工具黑盒验收，堵死自测放水
const evalReport = await spawnScopedSubagent({
  rolePrompt: "你是苛刻的 QA 验收工程师，不信任任何口头声明，必须实测页面交互。",
  taskBrief: "打开 http://localhost:5173，测试筛选、搜索与主题切换，列出所有真实缺陷。",
  allowedTools: ["browser_navigate", "browser_click", "browser_screenshot"],
});`,
      },
    ],
    walkthrough: [
      '父 Agent 只回收不超过 800 字的结构化结论，子 Agent 探索过程中产生的 30K 检索日志随子窗口销毁而释放。',
      '通过 `allowedTools` 严格限制子 Agent 权限（例如调研员只给只读工具，验收员只给浏览器/测试工具）。',
      '多个互不依赖的调研或审查子任务可用 `Promise.all` 一键并行扇出，耗时线性缩短。',
    ],
    vendorBridges: [
      {
        vendor: 'google',
        articleId: 'google-adk-context-architecture',
        howItScales:
          'Google ADK 将「默认最小作用域委派（Minimal-Scope Delegation）」写进了多 Agent 运行时底层规范。',
      },
      {
        vendor: 'anthropic',
        articleId: 'anthropic-harness-long-running-apps',
        howItScales:
          'Anthropic 在全栈长程开发中拆分 `Planner → Generator → Independent Evaluator (Playwright MCP)`，彻底解决自测放水。',
      },
    ],
    relatedLessonIds: ['evals-and-verification', 'multi-agent-and-harness2'],
  },
  {
    id: 'lab-s08-evals-dreaming',
    code: 's08',
    stage: '阶段四：评测、记忆与自演进',
    title: 'Trace 采集、自动化 Eval 与后台 Dreaming 巩固',
    motto: '“没有 Trace 和 Eval 的调优是玄学；没有验证门禁的记忆是投毒。”',
    difficulty: '专家',
    duration: '12 分钟',
    problem:
      '改完一行 Prompt 或换了一个压缩策略，怎么量化知道 Agent 变强了？又如何让 Agent 跨会话吸取教训，同时防止把错误经验永久写死？',
    mechanism:
      '构建最小可运行的评测与记忆闭环：① 每次运行输出 JSONL Trace；② 20–50 个真实失败用例组成 Code + Model Grader 套件（计算 `pass@k` 与 `pass^k`）；③ 离线后台“做梦（Dreaming）”进程从近期失败 Trace 提炼规则，**先跑历史失败用例验证有效**，通过后才晋升写入持久化记忆目录。',
    diagramId: 'anthropic-memory-dreaming',
    codeBlocks: [
      {
        title: '自动化 Eval 运行器 + 带验证门禁的 Dreaming 记忆巩固',
        lang: 'typescript',
        filename: 's08_evals_and_dreaming.ts',
        caption: '新提炼的记忆规则必须先在历史失败用例上证明“真能防错”，才能晋升为长期记忆。',
        code: `interface EvalCase {
  id: string;
  prompt: string;
  verifyOutcome: (env: SandboxEnv) => Promise<boolean>; // 查最终结果而非死盯过程
}

async function runEvalSuite(cases: EvalCase[], trials = 3) {
  let passAtK = 0, passPowK = 0;
  for (const c of cases) {
    const outcomes = await Promise.all(
      Array.from({ length: trials }, () => runAndVerify(c))
    );
    if (outcomes.some(Boolean)) passAtK++;   // 探索能力上限
    if (outcomes.every(Boolean)) passPowK++; // 生产稳定底线
  }
  return {
    passAtK: (passAtK / cases.length) * 100,
    passPowK: (passPowK / cases.length) * 100,
  };
}

// 后台 Dreaming：从失败 Trace 提炼规则 → 回归验证 → 通过才写入持久记忆目录
async function runMemoryDreaming(failedTraces: Trace[], regressionCases: EvalCase[]) {
  const candidateRule = await extractRuleFromTraces(failedTraces);
  const before = await runEvalSuite(regressionCases, 1);
  const after = await runEvalSuiteWithTempMemory(regressionCases, candidateRule);

  if (after.passPowK > before.passPowK) {
    await saveAuditableMemoryFile(\`memory/rules/\${candidateRule.slug}.md\`, candidateRule.body);
  }
}`,
      },
    ],
    walkthrough: [
      '同时汇报 `pass@k`（至少成功一次）和 `pass^k`（连续 k 次全对），一眼看穿生产稳定性隐患。',
      '`verifyOutcome` 检查的是最终环境状态而非硬编码中间工具顺序，避免误杀更聪明的解法。',
      'Dreaming 产出的记忆是人类可读、受 Git 管理的 Markdown 规则文件，且必须过 Eval 门禁才能落盘。',
    ],
    vendorBridges: [
      {
        vendor: 'anthropic',
        articleId: 'anthropic-agent-memory',
        howItScales:
          'Anthropic 2026.11 提出将记忆定义为“对未来所需信息的预测”，通过后台 Dreaming 机制跑通自我纠错闭环。',
      },
      {
        vendor: 'openai',
        articleId: 'openai-improvement-loop',
        howItScales:
          'OpenAI Cookbook 直接用 Codex 读取失败 Trace 自动提交修复 PR，并用全量 Eval 套件做回归放行。',
      },
      {
        vendor: 'google',
        articleId: 'google-harness2',
        howItScales:
          'Google Research Harness² 更进一步，把外围 8 大组件全部纳入 `Propose → Probe → Compose` 递归自动演进环。',
      },
    ],
    relatedLessonIds: ['evals-and-verification', 'multi-agent-and-harness2'],
  },
];
