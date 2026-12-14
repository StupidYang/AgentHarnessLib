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
  title: 'ultracontext/ultracontext：像 Git 一样给 AI 对话做版本控制、随时分叉和一键后悔',
  subtitle: '看 UltraContext 如何只用一张极简链表，实现任意历史节点 Fork、无损改写消息与失败补偿回滚',
  difficulty: '进阶',
  readMinutes: 8,
  oneLiner:
    '如果只用一个普通数组存 AI 聊天记录，一旦想删掉走偏的 3 轮对话、修改中间某条报错，或者从第 10 轮分叉出两个平行方案做对比，马上就把历史改乱。UltraContext 把上下文做成**像 Git 一样的写时复制版本链**：每次修改都生出新版本 HEAD，旧版本原封不动，随时可以按版本号、时间点或消息位置一键分叉或回滚。',
  keyFindings: [
    '**一张表搞定“版本链 + 消息链”**：外层链表串起每次 `create / update / delete` 产生的新版本 HEAD，内层链表串起这个版本里的所有消息；不额外维护容易写漂的头尾指针，靠找叶节点定位最新 HEAD，万一断链还能自动降级按时间排序保底可读。',
    '**改消息绝不原地覆盖（写时复制）**：支持按 ID 或负下标（比如 `-1` 改最后一条）打补丁，每次改动都挂一个新版本 HEAD 并记录每条消息的 `parent_id` 来源血缘；如果写到一半出错，自动把孤儿 HEAD 清理干净。',
    '**三种姿势随时“时间旅行 Fork”**：支持按版本号（`version`）、截止时间（`before`）或消息位置（`at`）把任意历史截面复制成一条全新分支，天然适合多路试错和 A/B 对比。',
  ],
  storyGuide: {
    scenario:
      '**UltraContext** 是一个把 AI 对话上下文做成“类 Git 版本库”的开源引擎。当你用 Agent 探索方案时，经常想删掉走偏的 3 轮、改掉中间某条报错，或者从第 10 轮同时分叉出两条平行路线做 A/B 对比。',
    problem:
      '如果只用一个普通 `messages[]` 数组存聊天记录，任何修改都是原地覆盖——改坏了没法后悔，想从历史某个节点分叉试错就得手动深拷贝一堆 JSON，稍微并发或写一半出错就会留下一堆脏数据。',
    options: [
      {
        name: '方案 A：普通可变数组原地增删改',
        how: '把聊天记录存成一个 JSON 数组，改历史就直接改数组元素。',
        pros: '读写最直接。',
        cons: '无法回溯旧版本，无法安全分叉做多路探索。',
      },
      {
        name: '方案 B：每次改动全量深拷贝整段对话另存',
        how: '每次更新都把整个对话数组完整复制一份存新行。',
        pros: '能留历史版本。',
        cons: '缺乏清晰的版本链血缘关系，且写失败时容易残留孤儿副本。',
      },
      {
        name: '方案 C：写时复制双层链表（版本链 + 消息链）',
        how: '用一张极简表串起“版本 HEAD 链表”和“消息内容链表”；每次改动挂新 HEAD、记来源 `parent_id`，支持按版本/时间/位置一键 Fork。',
        pros: '极简表结构实现完整 Git 式回滚、血缘追踪与任意截面 Fork，失败自动清理孤儿 HEAD。',
        cons: '读取时需要沿链表还原顺序（断链时按时间戳降级保底）。',
        chosen: true,
      },
    ],
    whyThis:
      'Agent 干活本质上是一个**不断试错与回溯的树状探索过程**，而不是一条只能往前走的单行道。用极简双层链表把“写时复制版本控制”做轻，就能让任何 Agent 拥有 Git 级后悔药。',
    solutionSteps: [
      '**一张表串起版本链和消息链**：外层链表串起每次修改产生的新 HEAD，内层链表串起该版本的消息；靠叶节点找最新 HEAD，省去易漂移的头尾指针。',
      '**改消息绝不覆盖旧版本**：支持按 ID 或负下标（如 `-1` 改最后一条）打补丁，每次改动生成新版本 HEAD 并记录来源 `parent_id`。',
      '**写一半失败自动清理补偿**：遇到异常立刻把半成品孤儿 HEAD 清干净，保证版本链不被污染。',
      '**三种姿势随时时间旅行 Fork**：按版本号（`version`）、时间点（`before`）或消息位置（`at`）一键切出全新分支做平行对比。',
    ],
  },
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
      heading: '1. 为什么不用普通数组存聊天记录，而要用“双层链表”？',
      body: [
        '做 AI 调试或长程任务时，经常遇到“第 8 轮工具报错把后面全带偏了，我想回到第 7 轮换个思路重跑，但又想留着刚才那条分支做对比”。如果只是把消息塞在一个数组里原地改，旧历史瞬间就没了。',
        'UltraContext 只用一张通用节点表就解决了：**外层是版本链**，每次创建、修改或删除都追加一个新 HEAD 节点指向上一版；**内层是消息链**，每个 HEAD 下用 `prev_id` 串起完整消息序列。读取时按链表还原顺序，就算极端情况下出现断链，也会记告警并降级按创建时间排序，绝不让用户看到白屏。',
      ],
    },
    {
      heading: '2. 写时复制、三维度分叉，以及没有数据库强事务怎么防脏数据？',
      body: [
        '为了能同时跑在 Cloudflare D1、Postgres 等各种轻量后端上，UltraContext 不依赖复杂的跨表大事务，而是用三招保住一致性：',
      ],
      bullets: [
        '**改消息只追加新版本**：允许用消息 ID 或负下标（如 `-1` 改最后一条，两者不可混传）打补丁，生成新 HEAD 并把消息复制过去、留下 `parent_id` 血缘，老版本纹丝不动。',
        '**按版本 / 时间 / 位置随时 Fork**：`createContext` 支持从已有会话的任意 `version`、`before` 时间点或 `at` 位置切出一条独立分支，用来做多路并行探索或一键回滚。',
        '**失败按反序清理孤儿**：写新版本子节点万一中途报错，补偿函数会严格按「先删子节点 → 再删 HEAD → 最后删 Root」清理干净，并把原始错误抛给调用方，防止留下空 HEAD。',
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
