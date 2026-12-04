import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'ultracontext-versioning',
  repo: 'ultracontext/ultracontext',
  repoUrl: 'https://github.com/ultracontext/ultracontext',
  language: 'TypeScript',
  subsystem: 'compaction',
  commitSha: 'fb93eb8d966f0b4119698b37ea524ff9144c4caf',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'ultracontext/ultracontext 上下文版本控制深拆：写时复制链表、任意点 Fork 与血缘回溯',
  subtitle: '直读 packages/core/src/context-chain.ts 与 ops/*：看 UltraContext 如何用极简关系表实现 Git 级别的上下文 fork / update / revert 版本化',
  difficulty: '进阶',
  readMinutes: 9,
  oneLiner:
    'UltraContext 把 Agent 上下文抽象成一张“双层单向链表（外层为版本 HEAD 链、内层为消息 `prev_id` 链）”：任何修改或删除都采用写时复制（Copy-on-Write）创建新版本 HEAD 并保留 `parent_id` 血缘指针，支持按版本号 `version`、消息下标 `at` 或时间戳 `before` 随时 Fork 与时间旅行回滚，失败时自动执行孤儿 HEAD 补偿回滚。',
  keyFindings: [
    '**双层 `prev_id` 链表数据模型（`context-chain.ts`）**：所有上下文和消息共用同一张节点表——根上下文（`type: "context", context_id: null`）下挂载一条由 `prev_id` 串联的版本 HEAD 链（`metadata.operation: "create" | "update" | "delete"`），每个 HEAD 下再挂一条由 `prev_id` 串联的消息链；`findHead()` 与 `findTail()` 通过“找未被任何 `prev_id` 指向的叶节点”实现无额外指针表的头尾定位。',
    '**写时复制（Copy-on-Write）编辑与负下标定位（`update-messages.ts`）**：`updateMessages()` 支持按 `id` 或正/负整数 `index`（如 `-1` 改最后一条，且强制 `id` 与 `index` 互斥）打补丁，先插入新版本 HEAD 节点，再将全部消息复制挂到新 HEAD 下并记录每条消息的 `parent_id = oldNode.public_id`；若写消息失败则立即 `rollbackHead()` 清理孤儿 HEAD。',
    '**三维度时间旅行 Fork（`create-context.ts`）**：`createContext({ from, version, at, before })` 支持从源上下文的任意历史版本 `version`、截止时间 `before`（先选不晚于该时间的版本 HEAD，再过滤不晚于该时间的节点）以及消息切片下标 `at` 派生出全新独立上下文，并通过根与消息两级 `parent_id` 完整保留跨分支血缘。',
  ],
  sourceFiles: [
    {
      path: 'packages/core/src/context-chain.ts',
      symbol: 'orderNodes / buildNodeInsertRecords / findHead / findTail / getVersions',
      role: '双层链表核心算法：按 `prev_id` 重建消息顺序（断链时安全降级按 `created_at` 排序）、定位最新 HEAD/TAIL 与版本历史投影',
    },
    {
      path: 'packages/core/src/ops/create-context.ts',
      symbol: 'createContext / rollbackRootContext',
      role: '上下文创建与三维度 Fork（`from` + `version` / `before` / `at`），带根+HEAD+子节点多级失败补偿回滚',
    },
    {
      path: 'packages/core/src/ops/update-messages.ts',
      symbol: 'updateMessages / rollbackHead',
      role: '写时复制消息更新：支持 `id` 与负整数 `index` 选择器、生成新版本 HEAD 并记录 `affected` 列表与 `parent_id` 血缘',
    },
    {
      path: 'packages/core/src/ops/get-context-messages.ts',
      symbol: 'getContextMessages',
      role: '当前版本消息视图读取：定位 HEAD 后按链表顺序投影为带 `index` 的 `MessageView[]`',
    },
  ],
  diagramTitle: 'ultracontext/ultracontext · 双层链表与写时复制版本化模型（commit fb93eb8）',
  diagramCaption:
    '外层 HEAD 链记录每次 create / update / delete 版本演进；内层消息通过 prev_id 维持严格顺序，跨版本与 Fork 通过 parent_id 保留完整血缘。',
  diagramSvg: `<svg viewBox="0 0 820 314" width="820" height="314" role="img" aria-label="UltraContext 双层链表与写时复制版本化模型">
  <defs>
    <marker id="uc-cmp-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="uc-cmp-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="286" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">ultracontext · Dual Linked-List + Copy-on-Write Context Versioning</text>

  <!-- Root -->
  <rect x="34" y="60" width="150" height="84" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="109" y="84" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">Root Context</text>
  <text x="109" y="104" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">context_id: null</text>
  <text x="109" y="122" text-anchor="middle" fill="var(--text-muted)" font-size="10">parent_id: from ?? null</text>

  <line x1="184" y1="102" x2="220" y2="102" stroke="var(--accent)" stroke-width="2" marker-end="url(#uc-cmp-accent)" />

  <!-- Version v0 -->
  <rect x="226" y="60" width="174" height="84" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="313" y="82" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="700">HEAD v0 (create)</text>
  <text x="313" y="102" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">prev_id: null</text>
  <text x="313" y="120" text-anchor="middle" fill="var(--text-muted)" font-size="10">msg_1 → msg_2 → msg_3</text>

  <line x1="400" y1="102" x2="436" y2="102" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#uc-cmp-ok)" />

  <!-- Version v1 (CoW) -->
  <rect x="442" y="60" width="184" height="84" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="534" y="82" text-anchor="middle" fill="var(--ok-text)" font-size="12" font-weight="800">HEAD v1 (update CoW)</text>
  <text x="534" y="102" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">prev_id: v0 | affected:[id]</text>
  <text x="534" y="120" text-anchor="middle" fill="var(--text-muted)" font-size="10">msg_1' → msg_2'(patch) → msg_3'</text>

  <line x1="626" y1="102" x2="656" y2="102" stroke="var(--accent)" stroke-width="2" marker-end="url(#uc-cmp-accent)" />

  <!-- Forked Branch -->
  <rect x="662" y="60" width="124" height="84" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="724" y="82" text-anchor="middle" fill="var(--warn-text)" font-size="11.5" font-weight="700">Fork 新分支</text>
  <text x="724" y="102" text-anchor="middle" fill="var(--text-secondary)" font-size="10">from + version</text>
  <text x="724" y="120" text-anchor="middle" fill="var(--text-secondary)" font-size="10">/ before / at</text>

  <!-- Bottom: Safety & Rollback -->
  <rect x="34" y="168" width="752" height="110" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="52" y="192" fill="var(--text)" font-size="12.5" font-weight="700">极简无事务存储上的可靠性保障（context-chain.ts &amp; ops/*.ts）</text>
  <text x="52" y="214" fill="var(--text-secondary)" font-size="11.5">• 断链自愈：orderNodes() 遍历 prev_id 发现节点数不匹配时记录告警并降级按 created_at 排序，永不因坏链表白屏</text>
  <text x="52" y="235" fill="var(--text-secondary)" font-size="11.5">• 补偿回滚：CoW 写入子节点失败时，rollbackHead / rollbackRootContext 按“子节点 → HEAD → Root”顺序清理孤儿</text>
  <text x="52" y="256" fill="var(--text-secondary)" font-size="11.5">• 零原地覆写：每次编辑/删除只追加新 HEAD，旧版本消息原封不动，天然支持多端同步、A/B 分叉探索与一键回滚</text>
</svg>`,
  sections: [
    {
      heading: '1. 为什么用“双层单向链表”而不是普通数组序号存上下文？',
      body: [
        '如果只用递增 `seq` 或 JSON 数组存 Agent 对话，一旦需要中途改写某条工具返回、删掉一段走偏的探索、或者从第 12 条消息分叉出两个并行实验，原地修改很快就会把历史版本搅成一团。',
        'UltraContext 在 `packages/core/src/context-chain.ts` 中只用一张通用节点表就实现了完整的版本控制：',
      ],
      bullets: [
        '**外层 HEAD 链（版本轴）**：每条上下文有一个 `context_id: null` 的 Root 节点，每次 `create` / `update` / `delete` 都在 Root 下追加一个新的版本 HEAD 节点，用 `prev_id` 指向上一个 HEAD，并在 `metadata` 记录 `operation` 与 `affected` 变更清单。',
        '**内层消息链（顺序轴）**：同一 HEAD 下的所有消息节点通过 `prev_id` 首尾相连；`orderNodes()` 用 `Map<prev_id, node>` 在 $O(N)$ 时间内线性还原顺序，若检测到意外断链（还原数不等于总数），打错误日志并优雅降级按 `created_at` 排序。',
        '**无状态定位 HEAD / TAIL**：`findHead()` 与 `findTail()` 不维护易漂移的外部指针，而是直接筛选“不在 `pointedTo`（所有 `prev_id` 集合）中的节点”，多头并发时按 `created_at` 降序取最新。',
      ],
    },
    {
      heading: '2. 写时复制（CoW）编辑、三维度 Fork 与补偿回滚',
      body: [
        '在 `packages/core/src/ops/update-messages.ts` 与 `create-context.ts` 中，所有写操作都刻意避免跨存储引擎强事务依赖，转而采用**写时复制 + 显式补偿回滚**：',
      ],
      bullets: [
        '**CoW 零破坏更新**：`updateMessages()` 先严格校验每个补丁要么传 `id`、要么传整数 `index`（支持 `-1` 等负索引并做越界检查），然后插入新 HEAD、为所有消息生成新 `public_id`（`parent_id` 指向旧消息 ID）并合并补丁字段，最后串联 `prev_id` 批量落库。旧版本 HEAD 及其消息纹丝不动。',
        '**三维度时间旅行 Fork**：`createContext({ from, version, at, before })` 允许把任意历史版本 `version`、任意时间截面 `before` 或任意前缀消息下标 `at` 拷贝成独立新上下文，用于 Agent 多路探索（Branching）或回滚重跑（Revert）。',
        '**多级补偿回滚**：由于 `StorageAdapter` 需要同时兼容 Cloudflare Workers/D1、Postgres 等不同后端，创建/更新失败时由 `rollbackHead()` / `rollbackRootContext()` 显式按“先删子消息 → 再删 HEAD → 最后删 Root”清理孤儿，并吞掉回滚二次异常确保向调用方返回原始错误。',
      ],
    },
  ],
  invariants: [
    '`createContext()` 强制要求 `version`、`at`、`before` 参数必须与 `from` 同时出现，否则直接返回 `invalid_input`。',
    '`updateMessages()` 严格校验每条更新项的 `id` 与 `index` 选择器互斥且必选其一，负下标归一化后越界直接拒收。',
    '所有修改与删除操作绝不原地覆写旧版本消息节点；每条复制节点都保留 `parent_id` 指向源节点，保证跨版本与跨 Fork 的血缘可追踪。',
    '若新版本子节点批量写入失败，必须执行 `rollbackHead()` 清除孤儿 HEAD，防止 `findHead()` 指向一个空版本。',
  ],
  crossRepoCompare: [
    {
      repo: 'deepseek-ai/deepseek-harness',
      approach: '不可变追加日志 + `surfaceOp: replace` 区间遮蔽（单日志内逻辑投影）',
      tradeoff: 'DeepSeek 的单日志遮蔽写入放大极小（无需整链复制消息）；UltraContext 的写时复制（CoW）在长上下文编辑时写放大更高，但读取任意历史版本与跨项目 Fork 极其简单（一次按 `headId` 查询即可）。',
    },
    {
      repo: 'google-gemini/gemini-cli',
      approach: '工具执行前导出 Git 快照 Commit Hash + `clientHistory` JSON 文件检查点',
      tradeoff: 'Gemini CLI 把代码库快照与对话历史绑定；UltraContext 则是纯协议无关的上下文版本数据库，天然适合跨 Claude Code / Codex / 自定义 Agent 共享与分叉上下文。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'fb93eb8',
      url: 'https://github.com/ultracontext/ultracontext/commit/fb93eb8d966f0b4119698b37ea524ff9144c4caf',
      change: '首次建立 UltraContext 上下文版本化源码拆解：覆盖双层 `prev_id` 链表、写时复制更新、三维度 Fork 与补偿回滚机制。',
    },
  ],
  engineeringChecklist: [
    '给 Agent 上下文设计“版本化只读快照”而非原地数组覆写，让改写上下文、分叉多路探索和一键回滚成为一等原语。',
    '支持按“版本号 `version` / 时间戳 `before` / 消息索引 `at`（含负索引）”三种方式切分 Fork 上下文。',
    '在链表还原逻辑里加入断链检测与按时间降级排序，避免单条坏数据导致整个历史不可读。',
    '在无跨表强事务的轻量存储后端上，用“创建新 HEAD → 写子节点 → 失败即按子节点→HEAD 顺序补偿删除”防孤儿版本污染 `HEAD`。',
  ],
  relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  relatedArticleIds: ['deepseek-harness-compaction', 'google-adk-context-architecture'],
};

export default teardown;
