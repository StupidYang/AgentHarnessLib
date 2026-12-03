import type { HandsOnLab } from '../types';

export const HANDS_ON_LABS: HandsOnLab[] = [
  {
    id: 'lab-s01-loop',
    code: 's01',
    stage: '阶段一：最小可控循环',
    title: '极简 Agent Loop 核心骨架',
    motto: '“整个 Agent 的心跳，本质上就是一个带退出条件与轮次熔断的循环。”',
    difficulty: '入门',
    duration: '10 分钟',
    problem:
      '初学者往往一上来就引入重型黑盒 Agent 框架，一旦模型陷入死循环、漏调工具或参数报错，很难定位究竟是哪一层出了问题。',
    mechanism:
      '剥离多余抽象层，用极简 TypeScript 写出最纯粹的 Agent Loop：调用模型 → 检查停止原因（`stopReason`）→ 若有工具调用则执行并把结果写回 `messages` → 否则结束。后续 7 关的高级机制都在这个骨架外围增量挂载，主循环本身几乎无需重写。',
    diagramId: 'openai-codex-loop',
    codeBlocks: [
      {
        title: '核心循环骨架（无框架依赖）',
        lang: 'typescript',
        filename: 's01_agent_loop.ts',
        caption: '伪代码/最小骨架示意：后续的权限、Hooks、压缩与子代理都围绕这层循环外挂（不同厂商 API 对 tool result 的消息封装略有差异）。',
        code: `async function runAgentLoop(userPrompt: string, maxTurns = 12) {
  const messages: Message[] = [{ role: "user", content: userPrompt }];

  for (let turn = 0; turn < maxTurns; turn++) {
    const res = await callModel({
      system: SYSTEM_PROMPT,
      tools: TOOL_SCHEMAS,
      messages,
    });

    messages.push({ role: "assistant", content: res.content });

    // 1. 退出条件：模型不再请求工具，返回最终回答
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

    // 注：OpenAI Chat Completions 需按 tool_call_id 拆为多条 role="tool" 消息；
    // Anthropic Messages API 则作为多条 tool_result 块放进同一条 user 消息
    messages.push({ role: "tool", results: toolResults });
  }
  throw new Error("Reached maxTurns safety guard");
}`,
      },
    ],
    walkthrough: [
      '显式设置 `maxTurns` 作为第一道确定性熔断，防止模型陷入无效重试消耗预算。',
      '工具回传的是真实环境的确定性反馈（退出码、文件内容、报错栈），而非模型自行臆测的执行结果。',
      '保持 `system` 与 `tools` 的内容和顺序稳定，使后续轮次能够持续复用服务端前缀 KV-Cache。',
    ],
    vendorBridges: [
      {
        vendor: 'openai',
        articleId: 'openai-unrolling-codex',
        howItScales:
          'OpenAI 将这一循环拆解为 Responses API 的 `instructions / tools / input` 三段组装与 SSE 流式事件消费，并结合沙箱权限策略执行命令。',
      },
      {
        vendor: 'anthropic',
        articleId: 'anthropic-building-effective-agents',
        howItScales:
          'Anthropic 划清了预定义 Workflow 与动态 Agent Loop 的适用边界，建议优先从简单可组合的原生循环起步。',
      },
    ],
    relatedLessonIds: ['what-is-harness', 'agent-loop-protocol'],
  },
  {
    id: 'lab-s02-tool-dispatch',
    code: 's02',
    stage: '阶段一：最小可控循环',
    title: 'Tool Dispatch Map 与 ACI 防呆契约',
    motto: '“扩展工具不需要改主循环，只需往注册表挂入带自解释报错的契约。”',
    difficulty: '入门',
    duration: '10 分钟',
    problem:
      '随着工具数量增长，把 `if/else` 分支堆在主循环里会迅速难以维护；更常见的问题是工具只返回笼统的 `Error: invalid args`，模型无从判断该如何修正参数。',
    mechanism:
      '将工具抽象为“Schema + Handler”分派表（Tool Dispatch Map），主循环仅按名查表；同时按 ACI（Agent-Computer Interface，智能体-计算机接口）原则，在错误文本中直接返回**可执行的修正指引**，帮助模型在下一轮自主纠错。',
    diagramId: 'anthropic-workflow-vs-agent',
    codeBlocks: [
      {
        title: '可扩展工具注册表 + ACI 自愈报错',
        lang: 'typescript',
        filename: 's02_tool_dispatch.ts',
        caption: '清晰的报错文案本身就是面向模型的纠偏上下文，同时对超长输出做截断与落盘，保护主窗口。',
        code: `type ToolHandler = (args: Record<string, unknown>) => Promise<string>;

const TOOL_HANDLERS: Record<string, ToolHandler> = {
  read_file: async ({ path: filePath, startLine = 1, endLine = 200 }) => {
    const p = String(filePath ?? "");
    // ACI 防呆：校验路径是否在工作区内，不合法时返回明确修正指引
    if (!isAbsoluteInsideWorkspace(p)) {
      return \`[ACI_ERROR] path 必须是工作区内的绝对路径（收到 "\${p}"）。请改用工作区绝对路径重试。\`;
    }
    return readLinesSafely(p, Number(startLine), Number(endLine));
  },

  run_shell: async ({ command }) => {
    const out = await execInSandbox(String(command));
    // 超长输出先落盘再返回截断视图，保留可追溯路径句柄
    if (out.length > 8000) {
      const logPath = await spillToLog("run_shell", out);
      return out.slice(0, 8000) + \`\\n... [共 \${out.length} 字符，已截断；完整日志见 \${logPath}]\`;
    }
    return out;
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
      '主循环无需修改代码，新增工具只需向 `TOOL_HANDLERS` 与对应 Schema 注册表添加条目。',
      '在分派层统一 `try/catch`，将运行时异常转为结构化错误文本回传模型，避免单个工具异常中断整个循环。',
      '对超长输出先落盘再截断并附带路径句柄，既避免撑爆上下文，又保留按需翻查细节的通道。',
    ],
    vendorBridges: [
      {
        vendor: 'anthropic',
        articleId: 'anthropic-writing-tools',
        howItScales:
          'Anthropic 系统总结了 ACI 工具设计方法：按高频意图整合碎片接口、划分命名空间、控制返回体冗余，并结合失败 Trace 迭代优化工具描述。',
      },
      {
        vendor: 'openai',
        articleId: 'openai-practical-guide',
        howItScales:
          'OpenAI 指南进一步按工具风险等级（只读 / 可逆写 / 不可逆高危）划分授权与人工复核策略。',
      },
    ],
    relatedLessonIds: ['tools-and-mcp'],
  },
  {
    id: 'lab-s03-hooks-guardrails',
    code: 's03',
    stage: '阶段一：最小可控循环',
    title: 'Deny Rules、审批挂起与确定性 Hooks',
    motto: '“提示词是概率性建议；必跑校验写进确定性 Hooks，真实安全边界交给沙箱隔离。”',
    difficulty: '进阶',
    duration: '12 分钟',
    problem:
      '即使在 System Prompt 里反复强调“不要碰敏感文件、改完代码必须跑检查”，在长会话下模型仍可能遗漏或偏离规范。',
    mechanism:
      '在 `executeTool` 外围包裹三层确定性控制面：① `Deny Rules` 在执行前快筛拦截明显高危参数；② 命中高风险动作时挂起等待人工审批；③ `PostToolUse` / `Stop` Hooks 在改文件后强制触发类型检查或测试，把报错直接回传模型自修。',
    diagramId: 'anthropic-deterministic-hooks',
    codeBlocks: [
      {
        title: '在工具分派外围挂载 Deny Rules 与生命周期 Hooks',
        lang: 'typescript',
        filename: 's03_hooks_guardrails.ts',
        caption: '示意拦截与钩子所在架构层；注意正则黑名单易被变形命令绕过，生产安全底线仍须依赖 OS/容器沙箱与最小权限凭据。',
        code: `// 教学快筛规则：演示前置拦截分层，不替代 OS 权限隔离或容器沙箱
const DENY_PATTERNS = [/rm\\s+-rf\\s+\\//, /\\.env(\\.|$|\\b)/i, /git\\s+push\\s+--force/i];

async function executeWithGuardrails(call: ToolCall) {
  const serialized = JSON.stringify(call.args);

  // 1. Deny Rules：前置快筛拦截（生产需叠加路径规范化与沙箱隔离）
  if (DENY_PATTERNS.some((re) => re.test(serialized))) {
    return "[DENIED_BY_HARNESS] 命中前置拒绝规则，禁止访问敏感文件或执行破坏性命令。";
  }

  // 2. Human-in-the-Loop：高危工具挂起等待人工审批
  if (isHighRiskTool(call.name)) {
    const approved = await requestHumanApproval(call);
    if (!approved) return "[REJECTED_BY_USER] 用户拒绝了本次操作，请调整方案。";
  }

  // 3. 执行工具
  const result = await executeTool(call.name, call.args);

  // 4. PostToolUse Hook：修改代码后强制跑类型/Lint 检查，把报错直接附给模型自修
  if (call.name === "write_file" || call.name === "edit_file") {
    const lintOut = await runPostEditHook(String(call.args.path ?? ""));
    if (lintOut.failed) {
      return \`\${result}\\n\\n[POST_EDIT_HOOK_FAILED]\\n\${lintOut.message}\`;
    }
  }
  return result;
}`,
      },
    ],
    walkthrough: [
      '`DENY_PATTERNS` 位于代码分派层，可低成本挡下常见误操作，但正则黑名单并非防绕过安全边界（如 Shell 变量拼接、符号链接或编码命令均可绕过）；生产必须配合容器/文件系统权限隔离与凭据隔离。',
      '人机审批抽象为异步挂起调用 `requestHumanApproval`，便于在 CLI、IDE 与 Web 多端复用同一套运行时逻辑。',
      '`PostToolUse` Hook 在每次写入或编辑文件后自动运行 Linter 或类型检查，报错直接拼入同一轮工具结果，促成模型即时自修。',
    ],
    vendorBridges: [
      {
        vendor: 'anthropic',
        articleId: 'anthropic-claude-code-best-practices',
        howItScales:
          'Claude Code 将这套分层产品化为 `Hooks`、`Deny Rules` 与组织级 `Managed Settings`。',
      },
      {
        vendor: 'openai',
        articleId: 'openai-harness-engineering',
        howItScales:
          'OpenAI 在仓库中配置自定义 Linter 与架构依赖测试，并将报错文案直接写成面向 Agent 的修复指引，控制代码库熵增。',
      },
    ],
    relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  },
  {
    id: 'lab-s04-context-compiler',
    code: 's04',
    stage: '阶段二：上下文与工具突破',
    title: '上下文编译视图与工具输出 Compaction',
    motto: '“历史存储是审计账本，模型输入是每次按需编译出来的轻量工作视图。”',
    difficulty: '进阶',
    duration: '12 分钟',
    problem:
      '若直接把持续增长的 `messages[]` 原样传给模型，多轮之后早期大段日志会稀释注意力并推高成本；而原地删改历史数组又会破坏排障审计记录。',
    mechanism:
      '践行 Google ADK 的「存储与视图解耦」与 Anthropic 的「轻量级 Compaction」：底层 `EventStore` 仅追加不删改；每次调用模型前通过 `compileWorkingContext()` 投影出工作视图——保持前缀稳定以利于 KV-Cache 复用，并将较早轮次的冗长工具输出折叠为可溯源占位符。',
    diagramId: 'google-adk-compiled-view',
    codeBlocks: [
      {
        title: '持久事件流 → Processor 编译管道 → 保 KV-Cache 工作视图',
        lang: 'typescript',
        filename: 's04_context_compiler.ts',
        caption: '优先清理较早轮次的冗长工具输出（Tool Result Clearing），是风险较低、实现简单的 Compaction 起步策略。',
        code: `interface SessionEvent {
  turn: number;
  role: "user" | "assistant" | "tool";
  content: string;
  artifactPath?: string; // 大对象落盘路径
}

function compileWorkingContext(
  stablePrefix: string, // 保持字节稳定，避免插入秒级时间戳以保护前缀 KV-Cache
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
      '原始 `events` 完整追加落盘，既保留事后排障 Trace，也允许按不同策略重新编译上下文视图。',
      '`stablePrefix` 保持字节不变，保护系统指令与工具定义段的服务端前缀 KV-Cache 命中率；若希望历史消息段也尽量命中缓存，生产中通常按 Token 阈值分批触发压缩，而非每轮逐条改写旧消息。',
      '当清理工具输出后仍逼近上下文上限时，再叠加阶段摘要（Summarization），将前期历史沉淀为高密度状态交接卡。',
    ],
    vendorBridges: [
      {
        vendor: 'google',
        articleId: 'google-adk-context-architecture',
        howItScales:
          'Google ADK 将这一思路扩展为有序可观测的 Processor 编译管道、Artifact 按需挂载卸载以及多 Agent 作用域隔离。',
      },
      {
        vendor: 'anthropic',
        articleId: 'anthropic-context-engineering',
        howItScales:
          'Anthropic 将 `Tool Result Clearing` 列为最稳妥的 Compaction 起步手段，并配合外部结构化笔记缓解 Context Rot。',
      },
      {
        vendor: 'openai',
        articleId: 'openai-codex-platform',
        howItScales:
          'OpenAI 在 ARC-AGI-3 公开集上的对比显示：同一模型启用跨步推理保留与上下文 Compaction 后，得分从 13.3% 提升至 38.3%，输出 Token 降至约 1/6。',
      },
    ],
    relatedLessonIds: ['context-engineering'],
  },
  {
    id: 'lab-s05-mcp-code-exec',
    code: 's05',
    stage: '阶段二：上下文与工具突破',
    title: 'MCP 代码化执行（沙箱脚本聚合大结果）',
    motto: '“别让上千条中间数据绕道模型上下文，让模型写一小段脚本在沙箱里过滤聚合。”',
    difficulty: '进阶',
    duration: '12 分钟',
    problem:
      '当接入数十个以上 MCP 工具或需批量查询上千条记录时，传统逐条 JSON 工具调用既会让初始 Schema 占用大量上下文，又会把大体积原始结果全量灌进模型窗口。',
    mechanism:
      '将 MCP 工具映射为沙箱内的轻量代码模块目录（按需搜索或读取接口定义实现渐进式披露），并提供 `run_sandbox_script` 执行器：由模型编写脚本并发拉取、过滤、聚合数据，仅将最终精简结论打印回模型上下文。',
    diagramId: 'anthropic-mcp-code-exec',
    codeBlocks: [
      {
        title: '模型在沙箱中执行的“代码化工具调用”脚本示例',
        lang: 'typescript',
        filename: 's05_programmatic_mcp.ts',
        caption: '2,000 条 CRM 记录全程在沙箱内存中过滤，仅向模型回传 5 条精简对象，大幅削减中间数据的上下文开销。',
        code: `// Harness 只暴露 2 个入口：search_tool_docs(query) 与 run_sandbox_script(code)
// 模型按需查完接口定义后，直接生成并在沙箱内执行如下脚本：

import { crm } from "./mcp-sdk/crm";
import { tickets } from "./mcp-sdk/tickets";

// 1. 沙箱内拉取批量数据（不经过 LLM 上下文）
const accounts = await crm.listAccounts({ status: "active", limit: 2000 });

// 2. 用确定性代码过滤高风险客户（准确计数、避免模型遗漏）
const atRisk = accounts
  .filter((a) => a.daysToRenewal <= 30 && a.healthScore < 60)
  .slice(0, 5);

// 3. 并发查询这 5 家的未关闭工单，只输出精简字段回传给模型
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
      '用按需检索（`search_tool_docs`）替代一次性注入上百个 MCP JSON Schema，保护初始上下文与前缀缓存。',
      '批量过滤、排序、聚合与敏感字段脱敏交由确定性脚本在沙箱内执行，同时缩短多轮串行往返延迟。',
      '经验证且高频复用的脚本可沉淀至 `skills/` 目录，转化为团队可版本化复用的 Skill。',
    ],
    vendorBridges: [
      {
        vendor: 'anthropic',
        articleId: 'anthropic-code-exec-mcp',
        howItScales:
          'Anthropic（2025.11）系统阐述了将 MCP 映射为文件系统代码树、按需加载接口并在沙箱内完成过滤与 PII 令牌化脱敏的范式。',
      },
      {
        vendor: 'openai',
        articleId: 'openai-agents-api',
        howItScales:
          'OpenAI Agents API（2026.09）将按需 `Tool Search` 与代码化工具调用能力下沉为官方托管基础设施。',
      },
    ],
    relatedLessonIds: ['mcp-client', 'tools-and-mcp', 'context-engineering'],
  },
  {
    id: 'lab-s06-long-running-state',
    code: 's06',
    stage: '阶段三：长程接力与协议原语',
    title: '外部状态锚定与跨窗口接力状态机',
    motto: '“单窗口硬扛数小时极易失焦；把状态锚定在磁盘与 Git，每完成一项就换干净窗口接力。”',
    difficulty: '进阶',
    duration: '12 分钟',
    problem:
      '长程研发任务跨越数十轮后，上下文终将逼近上限。若新窗口缺少结构化交接工件，就会重复试错、遗忘约定甚至破坏已通过的功能。',
    mechanism:
      '设计极简外部状态机：以 `feature_list.json`、交接日志 `progress.txt` 与原子 Git Commit 作为跨窗口单一事实来源。外围调度器每轮开启干净的新会话，仅认领 **1 个**未完成特性，并由外围 Harness 执行 `verifyCmd` 验收通过后才翻转 `passes` 状态。',
    diagramId: 'anthropic-long-running-relay',
    codeBlocks: [
      {
        title: '跨窗口接力调度器（Initializer → Coding Relay）',
        lang: 'typescript',
        filename: 's06_long_running_relay.ts',
        caption: '由外围调度器控制最大尝试次数并亲自运行 verifyCmd 裁决 passes，避免模型提前宣告完工或无限重试。',
        code: `interface FeatureItem {
  id: string;
  description: string;
  verifyCmd: string;
  passes: boolean; // 仅在外部 verifyCmd 通过后由调度器改为 true
}

async function runLongRunningRelay(repoDir: string, maxSessions = 20) {
  // 阶段 1：若尚无特性清单，启动 Initializer 窗口搭建脚手架与清单
  if (!fileExists(\`\${repoDir}/feature_list.json\`)) {
    await runAgentLoop("拆解需求，生成 feature_list.json、init.sh 并初始化 Git 提交");
  }

  // 阶段 2：循环开启全新上下文窗口接力，每次只推进 1 个未完成特性
  for (let session = 0; session < maxSessions; session++) {
    const features: FeatureItem[] = readJson(\`\${repoDir}/feature_list.json\`);
    const next = features.find((f) => !f.passes);
    if (!next) return; // 全部特性已验收通过

    const handoffPrompt = [
      "请先读取 progress.txt 与最近 5 条 git log，并运行 ./init.sh 确认基线健康。",
      \`本次唯一目标：完成特性 [\${next.id}] \${next.description}\`,
      \`完成后请勿手动修改 feature_list.json，确保运行 \${next.verifyCmd} 可通过，并更新 progress.txt。\`,
    ].join("\\n");

    await runAgentLoop(handoffPrompt); // 每轮从全新上下文起步

    // 阶段 3：由外围 Harness 运行确定性验收命令决定是否翻转状态
    if (await runVerifyCmd(repoDir, next.verifyCmd)) {
      next.passes = true;
      writeJson(\`\${repoDir}/feature_list.json\`, features);
      await gitCommit(repoDir, \`feat(\${next.id}): verified relay checkpoint\`);
    }
  }
  throw new Error("Reached maxSessions guard before all features passed");
}`,
      },
    ],
    walkthrough: [
      '将“全量拆解规划（Initializer）”与“逐项增量实现（Coding Relay）”拆成两阶段，避免模型在单个窗口里试图一次做完所有特性。',
      '由外围调度器亲自执行 `verifyCmd` 并翻转 `passes`，配合 `maxSessions` 熔断上限，既防模型误报完工，又防单特性卡死时无限循环。',
      '结合 OpenAI 的 `Thread / Turn / Item` 事件持久化原语，可进一步支持任意节点的暂停、回滚与分叉。',
    ],
    vendorBridges: [
      {
        vendor: 'anthropic',
        articleId: 'anthropic-long-running-harnesses',
        howItScales:
          'Anthropic 在跨会话长程实验中验证了 `Initializer + Coding Agent` 配合 JSON 特性清单、`init.sh` 与增量 Git 提交的稳定性。',
      },
      {
        vendor: 'openai',
        articleId: 'openai-unlocking-codex',
        howItScales:
          'OpenAI App Server 将持久会话抽象为可恢复、可分叉的 `Thread / Turn / Item` 协议原语，支撑多端长程协作。',
      },
    ],
    relatedLessonIds: ['memory-and-long-running', 'background-tasks'],
  },
  {
    id: 'lab-s07-scoped-subagent',
    code: 's07',
    stage: '阶段三：长程接力与协议原语',
    title: '最小作用域子 Agent 委派与独立验收器',
    motto: '“子 Agent 的核心价值不是角色扮演，而是上下文隔离、权限收敛与独立验收。”',
    difficulty: '专家',
    duration: '12 分钟',
    problem:
      '若将父会话的全部历史原样塞给子 Agent，会造成 Token 膨胀与噪声串扰；而让编写代码的 Agent 自己验收自己，又容易受过程惯性影响而放宽标准。',
    mechanism:
      '向主 Agent 注册 `spawn_subagent` 工具：子 Agent 以**全新空上下文**启动，仅接收精准任务书、必要工件路径与最小工具白名单，结束后只回传精简报告；验收环节同样交给独立 `Evaluator` 子 Agent 按黑盒标准核查。',
    diagramId: 'anthropic-planner-gen-eval',
    codeBlocks: [
      {
        title: '最小作用域子 Agent 委派 + 独立黑盒 Evaluator',
        lang: 'typescript',
        filename: 's07_scoped_subagent.ts',
        caption: '不透传 parentMessages：既隔离检索噪音，又通过上下文与职责分离缓解 Generator 自评偏误。',
        code: `async function spawnScopedSubagent(params: {
  rolePrompt: string;
  taskBrief: string;
  artifactPaths?: string[];
  allowedTools: string[];
}): Promise<string> {
  // 关键：以全新独立上下文起步，不拷贝父 Agent 的对话历史
  const scopedPrompt = [
    params.taskBrief,
    params.artifactPaths?.length
      ? \`仅参考以下工件：\${params.artifactPaths.join(", ")}\`
      : "",
    "完成后只返回结构化结论（不超过 800 字），不要粘贴大段原始日志。",
  ]
    .filter(Boolean)
    .join("\\n\\n");

  return runAgentLoop(scopedPrompt, /* maxTurns */ 10, {
    system: params.rolePrompt,
    tools: pickTools(params.allowedTools),
  });
}

// 实战用法：让独立 Evaluator 挂载浏览器工具黑盒验收，缓解自评放水
const evalReport = await spawnScopedSubagent({
  rolePrompt: "你是严谨的 QA 验收工程师，不采信口头声明，必须实测页面交互并记录复现步骤。",
  taskBrief: "打开 http://localhost:5173，测试筛选、搜索与主题切换，列出所有真实缺陷。",
  allowedTools: ["browser_navigate", "browser_click", "browser_screenshot"],
});`,
      },
    ],
    walkthrough: [
      '父 Agent 只回收不超过 800 字的结构化结论，子 Agent 探索过程中产生的大量中间检索日志随子窗口结束即释放。',
      '通过 `allowedTools` 严格收敛子 Agent 权限（如调研员仅保留只读工具，验收员仅保留浏览器/测试工具），并禁止子代理递归派生以控预算。',
      '多个相互独立的调研或审查任务可通过 `Promise.all` 并行扇出，显著缩短端到端等待时间。',
    ],
    vendorBridges: [
      {
        vendor: 'google',
        articleId: 'google-adk-context-architecture',
        howItScales:
          'Google ADK 将「默认最小作用域委派（Minimal-Scope Delegation）」作为多 Agent 运行时的标准上下文隔离机制。',
      },
      {
        vendor: 'anthropic',
        articleId: 'anthropic-harness-long-running-apps',
        howItScales:
          'Anthropic 在长程应用构建实验中采用 `Planner → Generator → Independent Evaluator (Playwright MCP)` 分工，显著缓解生成者自评放水问题。',
      },
    ],
    relatedLessonIds: ['evals-and-verification', 'multi-agent-and-harness2'],
  },
  {
    id: 'lab-s08-evals-dreaming',
    code: 's08',
    stage: '阶段四：评测、记忆与自演进',
    title: 'Trace 采集、自动化 Eval 与后台 Dreaming 巩固',
    motto: '“没有 Trace 与 Eval 的调优难辨进退；没有验证门禁的自动记忆容易放大错误。”',
    difficulty: '专家',
    duration: '12 分钟',
    problem:
      '修改提示词或调整压缩策略后，如何量化判断整体能力是提升还是回退？又如何让 Agent 从历史失败中沉淀经验，同时避免把偶然巧合或错误结论写进长期记忆？',
    mechanism:
      '构建最小可运行的评测与记忆巩固闭环：① 每次运行持久化 JSONL Trace；② 基于真实失败案例构造 Code + Model Grader 回归集（统计 `pass@k` 与 `pass^k`）；③ 离线后台巩固（Dreaming）从近期失败 Trace 提炼候选规则，**先在回归集上多轮对比验证收益且无明显回退**，通过门禁后再写入可审计记忆文件。',
    diagramId: 'anthropic-memory-dreaming',
    codeBlocks: [
      {
        title: '自动化 Eval 运行器 + 带验证门禁的 Dreaming 记忆巩固',
        lang: 'typescript',
        filename: 's08_evals_and_dreaming.ts',
        caption: '候选记忆规则必须先在多轮回归集上证明能提高 pass^k，才能晋升写入持久化记忆目录。',
        code: `interface EvalCase {
  id: string;
  prompt: string;
  verifyOutcome: (env: SandboxEnv) => Promise<boolean>; // 校验最终状态而非死盯中间步骤
}

async function runEvalSuite(cases: EvalCase[], trials = 3) {
  if (cases.length === 0) return { passAtK: 0, passPowK: 0 };
  let passAtK = 0;
  let passPowK = 0;

  for (const c of cases) {
    const outcomes = await Promise.all(
      Array.from({ length: trials }, () => runAndVerify(c))
    );
    if (outcomes.some(Boolean)) passAtK++;   // k 次尝试至少成功 1 次（能力上限）
    if (outcomes.every(Boolean)) passPowK++; // 连续 k 次全部成功（稳定性底线）
  }
  return {
    passAtK: (passAtK / cases.length) * 100,
    passPowK: (passPowK / cases.length) * 100,
  };
}

// 后台 Dreaming：从失败 Trace 提炼候选规则 → 多轮回归验证 → 达标后才写入可审计记忆
async function runMemoryDreaming(failedTraces: Trace[], regressionCases: EvalCase[]) {
  const candidateRule = await extractRuleFromTraces(failedTraces);
  const before = await runEvalSuite(regressionCases, 3);
  const after = await runEvalSuiteWithTempMemory(regressionCases, candidateRule, 3);

  if (after.passPowK > before.passPowK && after.passAtK >= before.passAtK) {
    await saveAuditableMemoryFile(\`memory/rules/\${candidateRule.slug}.md\`, candidateRule.body);
  }
}`,
      },
    ],
    walkthrough: [
      '同时汇报 `pass@k`（至少成功一次）与 `pass^k`（连续 k 次全对），避免高方差模型在单次偶发成功下掩盖稳定性隐患。',
      '`verifyOutcome` 校验最终环境状态而非写死中间工具顺序，避免把合理的替代解法误判为失败。',
      'Dreaming 产出的记忆以人类可读、受 Git 管理的 Markdown 规则文件保存，且必须通过多轮 Eval 门禁才允许晋升落盘。',
    ],
    vendorBridges: [
      {
        vendor: 'anthropic',
        articleId: 'anthropic-agent-memory',
        howItScales:
          'Anthropic（2026.11）将记忆界定为对未来所需信息的预测，并通过离线后台整理（Dreaming）实现去重、纠错与验证巩固。',
      },
      {
        vendor: 'openai',
        articleId: 'openai-improvement-loop',
        howItScales:
          'OpenAI Cookbook 展示了用 Codex 读取失败 Trace 自动生成修复补丁 PR，并由回归 Eval 套件把关放行的持续改进闭环。',
      },
      {
        vendor: 'google',
        articleId: 'google-harness2',
        howItScales:
          'Google Research Harness² 进一步将外围 8 类组件统一纳入 `Propose → Probe → Compose` 递归演进框架。',
      },
    ],
    relatedLessonIds: ['evals-and-verification', 'multi-agent-and-harness2'],
  },
];
