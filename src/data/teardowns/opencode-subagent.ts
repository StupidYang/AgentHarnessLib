import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opencode-subagent',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript',
  subsystem: 'subagent',
  commitSha: 'd916b9a71b96bc1228586c0efe189ced59dc0bfe',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'anomalyco/opencode 子代理系统：为什么派出去全走后台、重启也不丢回报？',
  subtitle: '看 OpenCode 如何让主模型不再傻等轮询、防止“子代理嘴上说完了其实后台还在编译”，并管住两层嵌套深度',
  difficulty: '进阶',
  readMinutes: 9,
  oneLiner:
    '很多框架里的子 Agent 像同步函数一样卡住主对话，或者一重启就丢消息。OpenCode 把所有子代理都做成**全后台异步任务**：派活立刻返回 ID，干完后靠数据库事务 Outbox 主动“拍醒”父会话汇报结果；如果子代理下面还有没跑完的后台命令，绝不误报“已完成”。',
  keyFindings: [
    '**派出去立刻返回，严禁主模型傻等轮询**：调用 `subagent` 工具后立刻拿到 `sessionID` 继续干别的，工具说明直接禁止模型 `sleep` 轮询；等子代理干完进入空闲，系统自动发一条合成消息把父会话唤醒。',
    '**事务 Outbox 保底：服务重启不丢回报**：子代理结束时，在同一个 SQLite 事务里把“释放占位”和“写待发回报单”原子落盘，事务提交后再投递给父会话；服务关机重启不会误当成用户取消，重启后自动接着跑。',
    '**会查“后台还有没有活没干完”**：子代理如果刚拉起一个耗时编译命令就嘴上说“我好了”，系统会扫一遍它名下的所有后台命令和孙子任务——只要还有活在跑，汇报状态就强行标成 `running` 而不是 `completed`。',
  ],
  storyGuide: {
    scenario:
      '**OpenCode** 是一款开源的多端 AI 编程助手。做大任务时，主 Agent 会把“跑全量测试”“查一个陌生模块”这类耗时活外包给子代理（Subagent）去干。',
    problem:
      '如果子代理干活像普通函数调用一样卡住主线程，主 Agent 就只能干瞪眼；更糟的是，如果服务中途重启，或者子代理刚挂起一个后台编译就嘴上说“我好了”，主会话要么永远收不到回报，要么被假完成误导。',
    options: [
      {
        name: '方案 A：同步阻塞等子代理跑完',
        how: '主 Agent 调完子代理工具后一直挂起等待，直到对方彻底返回结果。',
        pros: '逻辑像普通函数一样直白。',
        cons: '主对话全程卡死不能同时派多个任务，服务一重启整个调用链直接断掉。',
      },
      {
        name: '方案 B：放后台跑，让主模型自己定时轮询',
        how: '派完返回任务 ID，让主模型隔几秒调一次 `sleep` 或 `check_status` 查进度。',
        pros: '能并发派多个子任务。',
        cons: '白烧大量轮询 Token，模型还经常轮询上瘾或忘记查。',
      },
      {
        name: '方案 C：全后台异步 + SQLite 事务 Outbox 主动唤醒',
        how: '派活立刻返回 ID 且禁止轮询；子代理干完在数据库事务里写好回报单，主动拍醒父会话。',
        pros: '主模型零轮询浪费、服务重启不丢回报、还能核查子代理后台是否真干完。',
        cons: '需要数据库事务 Outbox 和运行态协调器配合投递。',
        chosen: true,
      },
    ],
    whyThis:
      '让昂贵的大模型反复问“好了没”既烧钱又低效，而本地开发服务随时可能热重启。用数据库事务 Outbox 做事件驱动唤醒，把**省 Token**和**重启不丢活**一并搞定。',
    solutionSteps: [
      '**派活秒返，明令禁止轮询**：调用 `subagent` 工具立刻返回 `sessionID`，主模型接着干别的，不用傻等。',
      '**事务 Outbox 原子写回报**：子代理结束时，在同一个 SQLite 事务里释放占位并写入待发回报单，提交后再通知父会话。',
      '**穿透核查后台真状态**：回报前扫一遍子代理名下的后台命令和孙子任务，只要还有活在跑就强制标 `running`，戳穿“假完成”。',
      '**区分关机重启与用户取消**：服务重启不会误杀任务，重新拉起后自动从数据库接着把未发出的回报补投出去。',
    ],
  },
  sourceFiles: [
    {
      path: 'packages/core/src/tool/plugin/subagent.ts',
      symbol: 'SubagentTool.Plugin / resolveModelRef',
      role: 'Subagent 工具插件主入口：校验嵌套深度、权限与模型类型、支持切换已有子会话的 Agent/Model、动态注入可用 Subagent 清单到 Tool 描述',
    },
    {
      path: 'packages/core/src/agent.ts',
      symbol: 'Agent.Service / defaultID ("build") / selectable',
      role: 'Agent 注册与默认选择（默认 `build`，按 `mode !== "subagent" && !hidden` 过滤主代理，支持热重载与事件广播）',
    },
    {
      path: 'packages/core/src/session/subagent-depth.ts',
      symbol: 'SubagentDepth.reached',
      role: '沿 `parentID` 链回溯祖先会话，默认 `experimental.subagent_depth ?? 1`，超限直接拒绝派生',
    },
    {
      path: 'packages/core/src/session/subagent-job.ts',
      symbol: 'SubagentJob.start / Effect.onInterrupt',
      role: '以全局 Context 启动后台子会话 Job；区分“显式取消（调用 `execution.interrupt`）”与“服务器关闭中断（保留 claim 供重启续跑）”',
    },
    {
      path: 'packages/core/src/session/subagent-completion.ts',
      symbol: 'SubagentCompletion.deliver / formatBody / line',
      role: '格式化 `<background-result kind="subagent">` 合成消息，把子会话未完成的后台工作附入报告并按需保持 `state="running"`',
    },
    {
      path: 'packages/core/src/session/execution/subagent-report.ts',
      symbol: 'SubagentReport.make / prepare / deliverReport',
      role: '子会话结算时的双阶段提交（`commit` 落库 Outbox → `deliver` 幂等入队父 Inbox 并 `wake`），处理父会话已删除/关闭与 ID 冲突边界',
    },
    {
      id: 'opencode-join-coordinator',
      commitSha: '4e97712e1cc135002f861dbcff9dfd75ebedb836',
      path: 'packages/core/src/session/run-coordinator.ts',
      symbol: 'pendingWake',
      lines: [38, 75],
      role: '演进（4e97712e）：在会话协调器中衔接 opt-in subagent join、等待者结算与 `pendingWake` 门铃续跑。',
    },
    {
      id: 'test-opencode-join-restart',
      commitSha: '4e97712e1cc135002f861dbcff9dfd75ebedb836',
      path: 'packages/core/test/subagent-join-restart.test.ts',
      symbol: 'rehydrates an unclaimed held subagent',
      lines: [132, 200],
      role: '演进（4e97712e）：验证重启后恢复被挂起等待子任务的会话、已有待处理 inbox 时唤醒而非误报，以及嵌套孙任务不重复建行。',
    },
    {
      id: 'opencode-subagent-blocker-recheck',
      commitSha: 'f7b038c1c06d8c9727b8b386f2dd3e0613cb20c3',
      path: 'packages/core/src/session/execution/subagent-report.ts',
      symbol: 'shouldHoldOutcome',
      lines: [48, 82],
      role: '演进（f7b038c1）：通过 `pending(sessionID)` 感知子树中待提升的收件箱阻塞项，区分成功回合暂存汇报与失败/取消立即汇报。',
    },
    {
      id: 'test-opencode-idle-blocker',
      commitSha: 'f7b038c1c06d8c9727b8b386f2dd3e0613cb20c3',
      path: 'packages/core/test/subagent-idle-e2e.test.ts',
      symbol: 'pendingBackground',
      lines: [740, 765],
      role: '演进（f7b038c1）：验证存在未处理子项时保持等待、取消收件箱阻塞项后重新判定就绪并只交付一次报告而不额外发起模型请求。',
    },
  ],
  diagramTitle: 'anomalyco/opencode · 全后台 Subagent 派生与事务 Outbox 回报闭环（commit d916b9a）',
  diagramCaption:
    '父会话调用 subagent 工具后立即拿回 sessionID 继续工作；子会话通过 Job + 事务内 Outbox 保证重启不丢状态，空闲结算时检测子任务活跃度并以 steer 合成消息唤醒父会话。',
  diagramSvg: `<svg viewBox="0 0 820 318" width="820" height="318" role="img" aria-label="OpenCode Subagent 派生与事务 Outbox 回报流程">
  <defs>
    <marker id="oc-sub-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="oc-sub-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
    <marker id="oc-sub-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-muted)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="290" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">anomalyco/opencode · Always-Background Subagent + Transactional Outbox Delivery</text>

  <!-- Step 1: Tool Call & Guards -->
  <rect x="34" y="58" width="218" height="118" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="143" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">1. SubagentTool 前置门禁</text>
  <text x="143" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">SubagentDepth.reached (默认 1)</text>
  <text x="143" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">拒绝 mode === "primary"</text>
  <text x="143" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">Permission.assert("subagent", id)</text>
  <text x="143" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">校验 parentID 归属与 chat 模型</text>

  <line x1="252" y1="116" x2="292" y2="116" stroke="var(--accent)" stroke-width="2" marker-end="url(#oc-sub-accent)" />

  <!-- Step 2: Child Session & Job -->
  <rect x="298" y="58" width="222" height="118" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="409" y="80" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="700">2. 子会话入队与全局 Job</text>
  <text x="409" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">未运行子会话 prompt({ resume: false })</text>
  <text x="409" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">SubagentJob.start(recovery)</text>
  <text x="409" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">立即返回 { sessionID, running }</text>
  <text x="409" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">shutdown 中断不释放 claim</text>

  <line x1="520" y1="116" x2="560" y2="116" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#oc-sub-ok)" />

  <!-- Step 3: Transactional Outbox -->
  <rect x="566" y="58" width="220" height="118" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="676" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">3. 事务 Outbox + Steer 唤醒</text>
  <text x="676" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">TX 内：release + recordSubagentReport</text>
  <text x="676" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">收集子会话 outstanding 后台任务</text>
  <text x="676" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">TX 外：inbox.admit(delivery: "steer")</text>
  <text x="676" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">parent 存活且未 revert → wake()</text>

  <!-- Bottom Bar: Dynamic Prompt Injection & Follow-up -->
  <rect x="34" y="198" width="752" height="86" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="222" fill="var(--warn-text)" font-size="12.5" font-weight="700">4. 动态可用子代理注入与续聊语义（subagent.ts Hooks）</text>
  <text x="52" y="243" fill="var(--text-secondary)" font-size="11.5">• context / compaction / generate 三钩子按当前 Agent 权限过滤可用子代理，动态追加 "Available subagents:" 到工具描述</text>
  <text x="52" y="263" fill="var(--text-secondary)" font-size="11.5">• 传入已有 sessionID 可向运行中或已空闲子代理追发指令；若更换 agent，自动 switchAgent + 按 override &gt; agent.model &gt; parent.model 切换模型</text>
</svg>`,
  sections: [
    {
      heading: '1. 为什么强制所有子代理都跑在后台？',
      body: [
        '同步子代理有两个毛病：一是父会话干等着卡死半天，二是主模型容易陷入无意义的 `sleep` 轮询白烧 Token。OpenCode 干脆一刀切——所有 `subagent` 调用都在后台启动独立 Job，立刻返回 `status: "running"` 和 `sessionID`，让主模型继续并行干别的，等子代理干完由系统主动推送 `<background-result>` 把它叫醒。',
        '而且工具列表是**动态按权限裁剪**的：父代理当前没权限调用的子代理，根本不会出现在工具描述里，省 Token 也不让模型白试探；同时禁止把主代理（`primary`）当子代理嵌套调用。',
      ],
    },
    {
      heading: '2. 进程重启、父会话被删、子代理背后还在编译——三个经典坑怎么防？',
      body: [
        '把子代理放进后台后，最难处理的就是异常和边界情况。OpenCode 用了三招非常扎实的设计：',
      ],
      bullets: [
        '**重启不丢回报（事务 Outbox）**：子代理结算时，在同一个数据库事务里同时完成“释放运行状态”和“把待汇报内容写进 Outbox 表”，事务提交后再投递给父会话收件箱；万一投递前进程崩了，重启后扫 Outbox 补发即可。而且系统明确区分“用户点取消”和“服务重启”——重启不释放占位，起来直接续跑。',
        '**父会话被删也不死循环**：如果子代理汇报那一瞬间父会话刚好被用户删掉了，系统二次查库确认父会话不存在后会自动清理，不卡死在报错重试里。',
        '**防止“嘴上说完了，后台命令还在跑”**：汇报前先扫一遍子代理名下所有还在跑的 shell、脚本、媒体或孙子任务；只要还有活跃后台任务，就把对外状态降级为 `running` 并附上清单，提醒父代理别急着读半成品。',
      ],
    },
    {
      heading: '3. 2026.12 新能力：定时任务单独选模型 + 默认支持两层嵌套',
      body: [
        '2026 年 12 月，OpenCode 对子代理补齐了两项实用演进（完整 PR 细节见底部演进日志）：',
      ],
      bullets: [
        '**定时自动化可单独给子代理选模型（含推理档位 variant）**：比如主对话用贵模型，但每天定时巡检的子代理可以单独指定便宜模型；创建规则和每次定时触发时都会重新校验权限和模型是否仍有效，且不影响普通手动调用子代理的默认继承逻辑。',
        '**默认嵌套深度从 1 层升到 2 层**：此前 `general` 子代理被禁止再派下一层；现在默认允许 `根会话 → general → 孙子代理` 两层嵌套，第三层才拦截（只读的 `explore` 代理仍不可委派）。如果把深度手动配成 `1`，子会话里不仅建不了下一层，还会直接隐藏 `subagent` 工具和嵌套 `agent()` 说明（但保留普通 `llm()` 说明），不让模型看着不能用的工具瞎折腾。',
      ],
    },
    {
      heading: '5. 2026.12 演进（4e97712e）：父任务已回复但仍有自己派的子任务，opt-in join 如何跨重启衔接？',
      body: [
        '在默认异步回报之外，OpenCode 补入了 opt-in 的 subagent join 模式：当开启该开关且父回合名下仍有未结子任务时，父回合不会在首次回复后立刻对外结清，而是保持挂起（held），等待属于本回合的子任务结清后再统一交付；而其他回合拥有的未结子任务不会错误阻塞当前回合。',
        '`subagent-join-restart.test.ts` 验证了跨重启场景：服务重启后若被挂起会话的 `inbox` 已有待处理工作则直接唤醒而不提前回报，未认领的 held 子代理保留原 `notificationID` 与 `afterSeq` 游标只回报一次，嵌套孙任务也不会生成重复 job 行（基于固定提交 `4e97712e` 源码与单测静态核验，不把实验开关默认等同稳定版）。',
      ],
      evidence: ['opencode-join-coordinator', 'test-opencode-join-restart'],
    },
    {
      heading: '6. 2026.12 演进（f7b038c1）：取消收件箱阻塞项后，待交付子任务是否会重新检查？',
      body: [
        '在提交 `f7b038c1` 中，`subagent-report.ts` 为 `SubagentReport.Deps` 补入了子树待提升收件箱检查 `pending(sessionID)`：当子会话成功完成但子树里仍有待处理项或收件箱阻塞项时，报告继续暂存等待；一旦该收件箱 blocker 被取消，系统重新检查就绪条件，直接把先前已经准备好的单次报告交付给父会话，**不会因此多发起一轮额外的模型请求**（`subagent-idle-e2e.test.ts` L740-765 静态核验）。',
      ],
      evidence: ['opencode-subagent-blocker-recheck', 'test-opencode-idle-blocker'],
    },
  ],
  verification: {
    input: '固定提交 `4e97712e`（`run-coordinator.ts` / `subagent-join-restart.test.ts`）与 `f7b038c1`（`subagent-report.ts` / `subagent-idle-e2e.test.ts`）。',
    assertion: 'opt-in join 按归属等待自己派出的子任务并跨重启保游标不重报；取消收件箱 blocker 后重判就绪只交付一次报告而不额外调用模型。',
    result: '本轮未在本地运行 OpenCode 测试套件；结论基于固定提交源码与单测静态核对，并通过 `npm run check:sources` 在线校验引用。',
    limit: '未运行本地测试，不把实验开关默认等同稳定版。',
  },
  invariants: [
    '新创建的子会话若未在运行，`sessions.prompt` 必须带 `resume: false`，将首次启动权完全交给 `SubagentJob.start`，防止子会话在 Job 边界注册前抢跑。',
    '所有 `SubagentReport.commit` 必须运行在单次 `BEGIN IMMEDIATE` 事务内（纯 DB + Clock 操作），保证子会话释放与 Outbox 记录原子提交，杜绝“子会话已释放但父会话永远收不到回报”的悬挂态。',
    '父会话传入 `sessionID` 续聊时必须校验 `existing.parentID === context.sessionID`，防止跨会话越权向无关会话注入消息。',
    '服务器关闭触发的 `Effect.onInterrupt` 绝不能等同于用户取消：只有 `jobs.isCancelled(id) === true` 才调用 `execution.interrupt(id)`，确保崩溃/重启后可无损续跑。',
  ],
  crossRepoCompare: [
    {
      repo: 'openai/codex',
      approach: 'Rust 内存级 `AgentControl` + RAII 派生守卫 + 权限交集计算 + 可卸载 `Mailboxes` 与共享 token 预算',
      tradeoff: '权限收敛与共享预算控制极细，进程内通信延迟极低；但跨重启持久化恢复不如 OpenCode 的 SQLite 事务 Outbox + Job 恢复表直接。',
    },
    {
      repo: 'google/adk-python',
      approach: '基于 `AgentTool` / `SubAgent` 树与 `Session` 上下文投影的同步/流式委派，结合 A2A 协议跨进程调用',
      tradeoff: '多 Agent 编排拓扑声明式且清晰；默认偏同步回合委派，缺少像 OpenCode 这样原生的后台 Job + `steer` 异步唤醒机制。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'd916b9a',
      url: 'https://github.com/anomalyco/opencode/commit/d916b9a71b96bc1228586c0efe189ced59dc0bfe',
      change: '首次建立 OpenCode 模块化重构后（`packages/core`）的 Subagent 源码基准拆解：覆盖全后台 Job、事务 Outbox 回报、子树活跃度感知与动态权限注入。',
    },
    {
      date: '2026.12.09',
      ref: 'PR #68503',
      url: 'https://github.com/anomalyco/opencode/pull/68503',
      change:
        '【T-06-E1 演进】Automation 定时任务目标支持为子 Agent 单独指定 `model`（含带 variant 引用），在创建与每次运行期都在目标 `Location` 下通过 `Model.resolveRef` 校验；未指定模型时仍按 Agent 配置或创建者会话回退，不改变普通 `subagent` 工具默认行为。',
    },
    {
      date: '2026.12.14',
      ref: 'a1fe8545 (#70264)',
      url: 'https://github.com/anomalyco/opencode/commit/a1fe8545aa49ba558a20d8201f21e9b6140c1389',
      change:
        '【T-06-E2 演进】默认 `experimental.subagent_depth` 由 v2.5.1 的 `1` 升至 `2` 并解除 `general` 的 `subagent` deny（允许 `root → general → grandchild`、拦截第三层，`explore` 仍不可委派）；`context.ts` 在触达深度上限（如配置为 1）时同步隐藏 `subagent` 工具与嵌套 `agent()` 指引但保留 `llm()` 指引。深度仅控层级，不等同并行数/用量/外部 CLI 调度。',
    },
    {
      date: '2026.12.16',
      ref: '4e97712e',
      url: 'https://github.com/anomalyco/opencode/commit/4e97712e1cc135002f861dbcff9dfd75ebedb836',
      change:
        '【T-06-E3 演进】在 `run-coordinator.ts` 与重启恢复测试中补齐 opt-in subagent join 语义：父回合按归属等待自己派出的子任务，重启后保留 `notificationID` 与 `afterSeq` 游标不重复汇报（静态核验，未运行测试）。',
    },
    {
      date: '2026.12.18',
      ref: 'f7b038c1',
      url: 'https://github.com/anomalyco/opencode/commit/f7b038c1c06d8c9727b8b386f2dd3e0613cb20c3',
      change:
        '【T-06-E4 演进】`subagent-report.ts` 在取消收件箱 blocker 后重新检查子树就绪条件，只交付一次待发报告而不额外触发模型调用（静态核验，未运行测试）。',
    },
  ],
  engineeringChecklist: [
    '把 Subagent 默认做成异步非阻塞 + 主动回调（而非让主模型 `sleep` 轮询），并在工具提示词中显式禁止轮询。',
    '用“状态释放 + Outbox 落库”同事务提交实现父子回报，避免进程在子任务完成与父会话唤醒之间崩溃丢消息。',
    '在子代理回报前扫描其名下未结束的后台 shell/子任务；若仍有活跃后台工作，把回报状态标为 `running` 而非 `completed`。',
    '在生成工具 schema/description 的 Hook 里按当前 Agent 权限动态裁剪可用子代理列表，既省 token 又避免模型反复试探被拒。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'background-tasks'],
  relatedArticleIds: ['anthropic-building-effective-agents', 'anthropic-harness-long-running-apps'],
};

export default teardown;
