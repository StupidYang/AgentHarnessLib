import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-persistent-workers',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'subagent',
  commitSha: 'cc33977fe452a26b330a6eed5a938d0eeadac5e6',
  analyzedDate: '2026.12',
  sortOrder: 20261215,
  title: 'Deer-Flow 常驻后台子 Agent：干完活怎么精准唤醒父会话，下一轮 @引用又怎么不指错人？',
  subtitle: '拆解 bytedance/deer-flow #8957 / #8959：持久对话型 Worker 的状态账本、父会话防重唤醒与精确 span 锚定引用',
  difficulty: '专家',
  readMinutes: 10,
  oneLiner:
    '派一个后台子 Agent 去跑耗时研究时，你希望关掉页面重启后它还在、干完能自动拍醒主对话、下一轮还能直接 `@` 它接着追问。Deer-Flow 通过“持久协调账本 + 带 `wakeup_run_key` 的防冲突唤醒 + 精确 UTF-16 span 锚定引用”把后台状态、父会话消费和前端收据彻底解耦。',
  keyFindings: [
    '**UI 收据、后台状态和父会话消费三层分离（`#8957`）**：`start_background_task()` 把后台任务和关联父线程持久化到协调账本（`persistence/coordination/sql.py`）；Worker 结束后经 `wakeup_run_key(task_id, event_key, attempt)` + `bind_admitted_wakeup` / `consume_wakeup_for_start` 投递唤醒，父会话正忙或已有更新的非唤醒回合时由 `_wakeup_conflict()` 裁决，避免重复完成通知打乱父会话。',
    '**重启恢复与未启动唤醒重试**：后台任务与唤醒条目都落在持久化数据库，服务重启后可从 `coordination/workers.py` 恢复状态；若某次唤醒对应的父 run 从未真正启动（`_can_retry_unstarted_wakeup`），允许递增 `attempt` 安全重试，而已经启动或过时的暂停/唤醒会被 `_is_current_wakeup` 过滤。',
    '**下一轮 `@` 引用绝不靠纯文本硬猜（`#8959`）**：用户在输入框 `@` 某个 Worker 或一键引用结果时，系统用 `WorkerMentionSpan` + `utf16_offsets()` 记录精确字符区间；即便用户后续编辑改写了消息，`resolve_edit_worker_references()` 也只保留唯一可确认的 span——遇到同名冲突、误删后残留纯文本、或邮箱/URL 里的巧合字样直接拒绝或丢弃，绝不把错误 Worker 的结果塞进模型请求。',
  ],
  storyGuide: {
    scenario:
      '你在 **Deer-Flow** 里同时派了两个常驻后台子 Agent（比如“查竞品财报”和“跑全量回归”）。它们各自拥有独立的持久对话线程，你可能先去跟主对话聊别的，等它们干完后再在主对话里 `@` 其中一个继续追问。',
    problem:
      '把子 Agent 做成可长期对话的后台 Worker 后，很快会撞上四个棘手问题：服务重启后后台状态和父子关系断了；同一个 Worker 重复发完成通知把父会话唤醒两次；父会话正忙着回复用户新问题时被后台通知强行打断；下一轮用户编辑 `@引用` 文本或有两个同名 Worker 时，系统错把别的 Worker 结果塞给了模型。',
    options: [
      {
        name: '方案 A：内存回调通知父会话 + 纯文本正则匹配 `@标题`',
        how: '子任务放内存协程里，结束时直接调回调；下一轮靠正则扫 `@标题` 拼接结果。',
        pros: '写起来最快。',
        cons: '一重启状态全丢，重复通知和父会话繁忙极易冲突，同名或改写后的 `@标题` 经常指错人。',
      },
      {
        name: '方案 B：全靠用户手动点刷新查看结果，不自动唤醒父会话',
        how: '后台任务只更新数据库状态，完全不主动通知主对话。',
        pros: '不会出现唤醒冲突。',
        cons: '长程多任务失去“干完自动接力汇报”的异步协作体验。',
      },
      {
        name: '方案 C：持久化协调账本 + 幂等冲突感知唤醒 + UTF-16 Span 精确引用',
        how: '后台 Worker 状态与唤醒条目落数据库；按 `(task_id, event_key, attempt)` 绑定父 run 并检测父繁忙/更新回合；`@` 引用按精确 span 锚定，歧义直接报错不猜。',
        pros: '重启可恢复、重复完成不双醒、父忙不乱插、同名或改写引用绝不指错人。',
        cons: '需要把网关、协调持久化表、模型请求装配和前端编辑引用整套打通。',
        chosen: true,
      },
    ],
    whyThis:
      '常驻后台 Worker 要做到真正可靠，必须把**前端看到的收据、数据库里的后台状态、父会话实际消费唤醒**三件事彻底拆开，并对用户的 `@引用` 坚持“宁可报歧义、绝不瞎猜”。',
    solutionSteps: [
      '**持久化工单与独立 Worker 线程**：`start_background_task` 用 `background_tool_submission_key` 防重并落入 `persistence/coordination/sql.py`，重启不丢父子关系。',
      '**带冲突检查的幂等父会话唤醒**：用 `wakeup_run_key(task_id, event_key, attempt)` 绑定唤醒，先经 `_wakeup_conflict` 检查父会话是否繁忙或已有更新的非唤醒回合，再通过 `consume_wakeup_for_start` 确认实际消费。',
      '**失败与未启动唤醒分流处理**：Worker 失败同样透传到父唤醒与引用视图；未真正启动的唤醒允许重试，已过期或重复的唤醒直接剔除。',
      '**`@引用` 精确 Span 锚定与防歧义**：`assemble_worker_references_request` 校验 `WorkerMentionSpan`；编辑改写后若出现同名竞争或纯文本顶包，抛出 `AmbiguousWorkerMentions` 或跳过，绝不张冠李戴。',
    ],
  },
  sourceFiles: [
    {
      path: 'backend/packages/harness/deerflow/persistence/coordination/workers.py',
      symbol: 'wakeup_run_key / _wakeup_conflict / bind_admitted_wakeup / consume_wakeup_for_start / _can_retry_unstarted_wakeup',
      role: '常驻 Worker 持久化账本与父会话唤醒仲裁：管理唤醒键、冲突检测、未启动重试与当前有效唤醒校验',
    },
    {
      path: 'backend/app/gateway/coordination_workers.py',
      symbol: 'get_worker_task_by_thread / resume_worker_task / list_worker_tasks',
      role: '网关层后台 Worker 调度与父会话唤醒衔接',
    },
    {
      path: 'backend/packages/harness/deerflow/tools/builtins/background_task_tool.py',
      symbol: 'start_background_task / send_task_followup',
      role: '主代理派发持久后台 Worker 与发送后续追问的内置工具',
    },
    {
      path: 'backend/app/gateway/run_inputs.py',
      symbol: 'WorkerMentionSpan / resolve_edit_worker_references / AmbiguousWorkerMentions / assemble_worker_references_request',
      role: '下一轮 `@` 引用与编辑改写时的精确 Span 消歧及模型请求装配',
    },
  ],
  diagramTitle: 'bytedance/deer-flow · 常驻 Worker 账本、父会话唤醒与精确引用架构（#8957 / #8959）',
  diagramCaption:
    'UI 收据、后台 Worker 账本与父会话实际消费严格分离；唤醒按 (task_id, event_key, attempt) 幂等防冲突，下一轮 @引用经 UTF-16 span 消歧防指错。',
  diagramSvg: `<svg viewBox="0 0 820 318" width="820" height="318" role="img" aria-label="DeerFlow 常驻后台 Worker 与父会话唤醒架构">
  <defs>
    <marker id="dfw-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="dfw-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="290" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">bytedance/deer-flow · Persistent Background Workers + Parent Wakeup + Exact Mentions</text>

  <rect x="34" y="58" width="222" height="120" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="145" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">1. 持久 Worker 账本</text>
  <text x="145" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">start_background_task 落库</text>
  <text x="145" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">独立持久对话线程 + 状态表</text>
  <text x="145" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">submission_key 幂等防重</text>
  <text x="145" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">重启后状态可完整恢复</text>

  <line x1="256" y1="118" x2="292" y2="118" stroke="var(--accent)" stroke-width="2" marker-end="url(#dfw-accent)" />

  <rect x="298" y="58" width="234" height="120" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="415" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">2. 父会话唤醒仲裁</text>
  <text x="415" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">wakeup_run_key 幂等去重</text>
  <text x="415" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">_wakeup_conflict 避让父繁忙</text>
  <text x="415" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">consume_wakeup_for_start 确认</text>
  <text x="415" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">未启动唤醒可递增 attempt 重试</text>

  <line x1="532" y1="118" x2="568" y2="118" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#dfw-ok)" />

  <rect x="574" y="58" width="212" height="120" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="680" y="80" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="700">3. 下一轮 @引用消歧</text>
  <text x="680" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">WorkerMentionSpan + UTF-16</text>
  <text x="680" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">编辑改写仅保留可确认 span</text>
  <text x="680" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">同名歧义抛 Ambiguous 绝不猜</text>
  <text x="680" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">忽略邮件/URL/长词内巧合</text>

  <rect x="34" y="198" width="752" height="86" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="222" fill="var(--warn-text)" font-size="12.5" font-weight="700">三层边界绝不混为一谈（#8957 + #8959）</text>
  <text x="52" y="244" fill="var(--text-secondary)" font-size="11.5">• UI 收据 ≠ 后台 Worker 终态 ≠ 父会话已实际消费唤醒：重复完成通知不双醒，父忙时先暂存不硬插</text>
  <text x="52" y="264" fill="var(--text-secondary)" font-size="11.5">• 源码与单测静态核验（cc33977 / 34d5992）；未跑线上模型或真实浏览器联调</text>
</svg>`,
  sections: [
    {
      heading: '1. 把“UI 收据、后台状态、父会话消费”劈成三本账',
      body: [
        '如果后台 Worker 一结束就直接往父会话强塞一条消息，只要遇到“重复完成事件”“父会话正在回复人类新问题”或“服务刚重启”，主对话就会立刻乱套。`#8957`（`cc33977`）用持久化协调账本把这三层清晰拆开：',
      ],
      bullets: [
        '**重启不丢的持久化账本**：`start_background_task()` 通过 `background_tool_submission_key(thread_id, thread_incarnation, assistant_message_id, tool_call_id)` 防止工具重放重复创建 Worker，并将 Worker 线程与父线程映射写入数据库（含迁移 `0068_coordination_parent_thread.py`）。',
        '**父会话繁忙与新回合避让（`_wakeup_conflict`）**：当 Worker 完成或失败准备唤醒父会话时，先查是否已有活跃唤醒、父会话是否正忙、或是否已经出现了更新的非唤醒父回合（`_has_newer_non_wakeup_parent_run`）；重复完成通知经 `wakeup_run_key(task_id, event_key, attempt)` 去重，绝不双醒。',
        '**只有真正进入执行才算“已消费”**：`bind_admitted_wakeup()` 先绑定准入的父 run，`consume_wakeup_for_start()` 在启动时才真正消费；若绑定的父 run 还没跑起来就失败，`_can_retry_unstarted_wakeup()` 允许递增 `attempt` 重试，而过期暂停/唤醒会被 `_is_current_wakeup()` 挡掉。',
      ],
    },
    {
      heading: '2. 下一轮 `@引用`：编辑改写、同名冲突怎么保证不指错 Worker？',
      body: [
        '父会话里引用后台 Worker 的结果时，如果只靠纯文本搜索 `@标题`，用户只要改几个字、删掉引用重新打字、或者有两个同标题 Worker，模型就会拿到张冠李戴的上下文。`#8959`（`34d5992`）给出了一套严谨的 span 锚定机制：',
      ],
      bullets: [
        '**基于 UTF-16 偏移的 `WorkerMentionSpan`**：前后端统一记录每个 `@` 引用的精确起止位置，装配模型请求（`assemble_worker_references_request`）只注入经过校验的选中 Worker 结果（失败的后台 Worker 也会如实透传失败态，而非静默消失）。',
        '**编辑改写时宁拒不猜**：`resolve_edit_worker_references()` 在用户修改历史消息时计算未改动的稳定边界（`_stable_edges`），拒绝把删掉的 Worker 引用偷偷转移给普通纯文本、拒绝把两个同名 Worker 的模糊编辑硬猜成某一个（抛 `AmbiguousWorkerMentions`），并自动过滤掉邮箱、URL 或更长单词里巧合出现的标签。',
      ],
      callout: {
        type: 'warning',
        title: '核验范围说明',
        content:
          '本文基于上游 PR `#8957`（`cc33977fe452`）与 `#8959`（`34d5992dd9d8`）的后端协调层、请求装配与测试代码静态核验；未在本地拉起全栈服务或调用真实模型实测。',
      },
    },
  ],
  invariants: [
    '后台 Worker 的 UI 收据、数据库持久化状态与父会话唤醒消费必须分栏管理，不能用 UI 展示替代父会话消费确认。',
    '父会话唤醒必须经 `wakeup_run_key(task_id, event_key, attempt)` 去重并校验 `_wakeup_conflict()`，重复完成通知绝不触发二次唤醒。',
    '编辑包含 `@` 引用的消息时，遇到不可区分的同名 Worker 或纯文本顶包必须拒绝（`AmbiguousWorkerMentions`）而非猜测绑定。',
  ],
  crossRepoCompare: [
    {
      repo: 'anomalyco/opencode',
      approach: 'SQLite 事务 Outbox + `SessionInbox` 三级队列自动唤醒父会话',
      tradeoff: 'OpenCode 的事务 Outbox 面向本地单机多端极简高效；Deer-Flow 额外补齐了跨重启的独立 Worker 对话线程、父繁忙冲突仲裁以及前端可编辑 `@` 引用精确 span 锚定。',
    },
    {
      repo: 'openai/codex',
      approach: 'Rust 内存 `Mailboxes` + `agent-graph-store` 休眠换出与懒恢复',
      tradeoff: 'Codex 胜在单机高并发休眠换出；Deer-Flow 更偏向 Web 工作台里“多条持久后台对话 + 人类随时 `@引用` 接入”的交互范式。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.15',
      ref: 'PR #8957 / #8959 (cc33977 / 34d5992)',
      url: 'https://github.com/bytedance/deer-flow/pull/8957',
      change:
        '【T-26 首次建立】拆解 Deer-Flow 常驻后台 Worker 协调账本、父会话冲突感知幂等唤醒与下一轮 `@` 引用精确 UTF-16 span 消歧机制。',
    },
  ],
  engineeringChecklist: [
    '给后台子 Agent 设计持久状态表与独立唤醒键 `(task_id, event_key, attempt)`，防止重复完成回调把父会话唤醒两次。',
    '区分“已登记唤醒”与“父会话真正开始消费”，父会话繁忙或已开启更新回合时做好避让，未启动的唤醒才允许重试。',
    '把 UI 的 `@引用` 锚定到精确字符区间而非纯文本正则，用户改写消息出现同名歧义时明确报错绝不猜。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'background-tasks'],
  relatedArticleIds: ['anthropic-harness-long-running-apps', 'openai-harness-engineering'],
};

export default teardown;
