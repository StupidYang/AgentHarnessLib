import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'hermes-self-evolution',
  repo: 'NousResearch/hermes-agent',
  repoUrl: 'https://github.com/NousResearch/hermes-agent',
  language: 'Python',
  subsystem: 'memory',
  commitSha: '1bcc04596f64c18071b0238b5c3d63114ed8beba',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'Hermes Agent 怎么让 Agent 边干活边给自己写记忆和技能，还不会把自己改崩？',
  subtitle: '拆解 NousResearch/hermes-agent：长期偏好和步骤手册为什么要分家，以及防删库、防注入、防外置插件卡死的全套安全护栏',
  difficulty: '专家',
  readMinutes: 10,
  oneLiner:
    '敢让 Agent 自己改“记忆”和“技能手册”的框架不少，但真正敢放到无人值守后台跑的很少。Hermes 的做法很务实：把“你是谁、喜欢什么”（声明式记忆）和“某类任务怎么一步步干”（程序性技能）拆开管，再给自进化套上四道安全笼子——改旧记忆要人类点头、改技能前过安全扫描、每次改完留一份 Git 式可回滚备份、外部记忆插件卡住就自动熔断。',
  keyFindings: [
    '**记忆和技能分家，且对话中途绝不乱改系统提示词**：用户偏好（`MEMORY.md` / `USER.md`）在开聊那一刻就拍成“冻结快照”塞进系统提示词，聊天中途就算 Agent 更新了记忆，也只落盘、不改当前提示词，稳稳保住 Prompt 缓存；后台无人值守复盘时，只许新增、绝不许直接删改旧记忆。',
    '**允许 Agent 给自己写 `SKILL.md`，但必须带锁、过安检、留后悔药**：并发改技能时，锁文件专门放在技能目录外面防“删目录把锁一起删没了”；后台自动写的技能必须过安全扫描，只拦本次新引入的风险；每次修改都会把前后文件按内容哈希（SHA-256）存进账本，改坏了能一键无损回滚。',
    '**外部记忆插件防泄密、防拖垮进程，定时空巡检绝不灌垃圾**：发给外部记忆库前会做“两遍脱敏”（连模型自己顺嘴复述出来的密钥也一起抹掉）；插件卡死超 4 次立刻熔断保护线程池；定时巡检如果啥也没发现（`[SILENT]` / 空回复），直接跳过所有记忆写入，绝不把垃圾日志灌进记忆库。',
  ],
  storyGuide: {
    scenario:
      '**Hermes Agent**（NousResearch 开源）是一个主打“能自己长脑子”的自主 Agent——它不仅能记住你的长期偏好，还能把干完复杂任务总结出的步骤，自己写成可复用的 `SKILL.md` 技能手册。',
    problem:
      '敢让 AI 在后台自己改记忆和技能手册，最容易出四类大事故：半夜复盘把人类重要记忆删干净了；改技能时不小心引入危险命令或提示词注入；改坏了没法回退；外挂的外部记忆插件网络卡死把整个 Python 进程拖垮。',
    options: [
      {
        name: '方案 A：禁止 Agent 自主修改，全靠人工手写',
        how: '记忆和技能文件设为只读，只能由人手工维护。',
        pros: '绝对安全，不会改崩。',
        cons: '完全丧失自进化能力，AI 永远学不会新流程。',
      },
      {
        name: '方案 B：全塞进一个 `MEMORY.md` 放开让模型随便改',
        how: '把偏好和操作步骤混在一个文件里，允许前后台直接覆写。',
        pros: '实现最简单。',
        cons: '提示词迅速膨胀毁掉缓存，后台误删、安全注入和改坏无法回滚全都会爆发。',
      },
      {
        name: '方案 C：声明式记忆与程序性技能分家 + 四道安全护栏',
        how: '偏好用冻结快照保缓存且无人后台禁止直接删改；技能带目录外锁、基线安全扫描和 SHA-256 回滚账本；外置插件配双遍脱敏和线程熔断。',
        pros: '既能真正实现边干活边自进化，又能把删库、注入、泄密和进程拖垮全关进安全笼子。',
        cons: '需要维护审批暂存队列、内容寻址账本与熔断门禁四套护栏。',
        chosen: true,
      },
    ],
    whyThis:
      '自进化 Agent 能不能真正放到无人值守后台 7×24 跑起来，拼的不是“敢不敢让它改”，而是**改坏之前能不能拦住、改坏之后能不能一键退回**。',
    solutionSteps: [
      '**记忆和技能彻底分家**：`MEMORY.md`/`USER.md` 启动拍冻结快照保缓存，无人后台复盘只许新增、删改必须暂存等人类审批并钉死原文防漂移。',
      '**自写技能配三件套**：锁文件放目录外防删目录失锁；后台必过基线差分安全扫描（只拦新增风险）；每次变更按 SHA-256 存 Blob 账本支持单步无损回滚。',
      '**外置记忆插件双防线**：两遍学习脱敏连模型裸复述的密钥也抹掉；卡死超 4 次立刻触发 `_StuckCallGate` 熔断保护线程池。',
      '**定时空巡检绝不灌垃圾**：cron 任务回复 `[SILENT]` / 空回复时跳过全部三个记忆写入入口，不污染记忆库。',
    ],
  },
  sourceFiles: [
    {
      path: 'tools/memory_tool.py',
      symbol: 'load_on_disk_store / _pin_matched_entries / _background_delete_gate / _validate_single_op',
      role: '声明式记忆工具（`MEMORY.md` / `USER.md`）：冻结快照保缓存、审批前精确锚定匹配条目与无人后台复盘破坏性操作 Fail-Closed 暂存',
    },
    {
      path: 'tools/skill_manager_tool.py',
      symbol: '_security_scan_skill / _skill_mutation_locks / _validate_frontmatter / _description_budget_error',
      role: '程序性记忆（Skill）自进化工具：目录外 SHA-256 排他锁、有序批锁防死锁、YAML frontmatter 与索引摘要字数预算校验、基线差分安全扫描',
    },
    {
      path: 'tools/skill_ledger.py',
      symbol: 'snapshot_paths / _store_blob / derive_actor / TRANSIENT_DIRS / _ledger_lock',
      role: 'Skill 变更内容寻址审计账本（`.curator_ledger.jsonl` + SHA-256 blobs）：排除临时大目录、跨进程锁防压缩丢行与单次编辑 Fail-Closed 回滚',
    },
    {
      path: 'agent/memory_manager.py',
      symbol: '_redact_for_provider / _StuckCallGate (_MAX_STUCK_CALLS=4, _MAX_INFLIGHT_CALLS=16)',
      role: '多记忆提供方编排器（内置 + 至多 1 个外部插件）：两遍学习式出站凭证脱敏与进程级防线程耗尽熔断门禁',
    },
    {
      id: 'hermes-supersede-auto-resume',
      commitSha: '3eaf73debd3723bf2c5d946c81f82f7bdfb77d00',
      path: 'agent/subagents/background.py',
      symbol: 'supersede_for_session',
      lines: [1355, 1385],
      role: '演进（3eaf73de）：父会话停止时撤销该会话名下所有待自动续跑项（`supersede_for_session`），再扫描并停止已登记启动的活跃子任务，防止自动续跑与父停止竞态逃逸。',
    },
    {
      id: 'test-hermes-parent-stop-wins',
      commitSha: '3eaf73debd3723bf2c5d946c81f82f7bdfb77d00',
      path: 'tests/tools/test_delegate_auto_resume_parent_wins.py',
      symbol: 'test_a_session_stop_reaches_an_automatic_run_that_started_while_its_resumes_were_cancelled',
      lines: [94, 150],
      role: '演进（3eaf73de）：对照“仍在等待启动”与“刚完成登记启动”两条竞态路径，验证父会话停止始终胜出。',
    },
  ],
  diagramTitle: 'NousResearch/hermes-agent · 声明式/程序性双轨自进化与安全护栏（commit 1bcc045）',
  diagramCaption:
    'Hermes 把“通用事实（MEMORY/USER）”与“可复用流程（SKILL.md）”分开沉淀，并用冻结快照、审批锚定、安全扫描、内容寻址账本与线程熔断把自进化关进可控笼子。',
  diagramSvg: `<svg viewBox="0 0 820 330" width="820" height="330" role="img" aria-label="Hermes Agent 自进化记忆与 Skill 闭环架构">
  <defs>
    <marker id="hm-mem-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="hm-mem-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="302" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">NousResearch/hermes-agent · Declarative Memory + Procedural Skill Self-Evolution</text>

  <!-- Track 1: Declarative Memory -->
  <rect x="34" y="58" width="236" height="122" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="152" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">1. 声明式记忆 (MEMORY/USER)</text>
  <text x="152" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">启动冻结快照进 System 保缓存</text>
  <text x="152" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">会话中写盘不改活 Prompt</text>
  <text x="152" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">无人复盘：add 放行 / patch 暂存</text>
  <text x="152" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">_pin_matched_entries 防审批漂移</text>

  <line x1="270" y1="118" x2="296" y2="118" stroke="var(--accent)" stroke-width="2" marker-end="url(#hm-mem-accent)" />

  <!-- Track 2: Procedural Skill Evolution -->
  <rect x="302" y="58" width="236" height="122" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="420" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">2. 程序性技能自进化 (SKILL)</text>
  <text x="420" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">目录外 .locks/&lt;sha256&gt;.lock 批锁</text>
  <text x="420" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">YAML + 索引描述字数预算校验</text>
  <text x="420" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">基线差分安全扫描 (后台必开)</text>
  <text x="420" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">支持 references/scripts/assets</text>

  <line x1="538" y1="118" x2="564" y2="118" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#hm-mem-ok)" />

  <!-- Track 3: Content-Addressed Ledger -->
  <rect x="570" y="58" width="216" height="122" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="678" y="80" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="700">3. 内容寻址审计账本</text>
  <text x="678" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">.curator_ledger.jsonl 追记</text>
  <text x="678" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">SHA-256 去重 Blob 快照</text>
  <text x="678" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">排除 venv/node_modules/.git</text>
  <text x="678" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">rollback_entry 强制 Fail-Closed</text>

  <!-- Bottom: External Provider Guard -->
  <rect x="34" y="200" width="752" height="96" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="224" fill="var(--warn-text)" font-size="12.5" font-weight="700">外置记忆插件双防线：两遍学习脱敏 + _StuckCallGate 线程熔断（memory_manager.py）</text>
  <text x="52" y="246" fill="var(--text-secondary)" font-size="11.5">• _redact_for_provider：第一遍正则脱敏并记住所有被遮蔽的 ≥16 字符 token，第二遍把模型在正文中裸复述的同一密钥一并抹掉</text>
  <text x="52" y="266" fill="var(--text-secondary)" font-size="11.5">• _StuckCallGate：按 (home, provider) 统计超时(&gt;30s)调用，达 4 次熔断、每 60s 放 1 个探测请求，在途硬顶 16 防 Python 线程耗尽</text>
</svg>`,
  sections: [
    {
      heading: '1. 为什么“记住你是谁”和“记住活怎么干”绝不能写进同一个文件？',
      body: [
        '做自进化 Agent 最容易踩的坑，就是把“用户喜欢深色主题、项目用 pnpm”和“部署 K8s 踩坑的 15 步 SOP”全塞进一个大 `MEMORY.md` 里。用不了两周，系统提示词就膨胀爆炸，缓存全废，后台自动整理还可能顺手把你的核心偏好删没了。',
        'Hermes 在架构上先把这两类东西彻底拆家：**`MEMORY.md` / `USER.md` 只记宽泛的长期事实（声明式记忆）**，**`SKILL.md` 只记可复用的操作手册（程序性技能）**，并且给声明式记忆上了三道锁（`tools/memory_tool.py`）：',
      ],
      bullets: [
        '**开聊拍成冻结快照，绝不中途改系统提示词**：每次会话启动时，系统把 `MEMORY.md`（上限 2,200 字）和 `USER.md`（上限 1,375 字）冻结成一份快照放进系统提示词。聊天中途 Agent 调用增删改记忆，改动会立刻写到磁盘供下次生效，但绝不改动当前这轮的活提示词——稳稳保住大模型的 Prompt Cache。',
        '**审批前“钉死整条原文”，防止人类点同意时误删错条目**：如果需要人类审批修改某条记忆，系统在发起审批那一刻，就会把命中的那条完整原文钉死在审批单里（`_pin_matched_entries`）。等人类过几小时再点同意时，如果原条目中途被别人改过，系统直接拒绝应用，绝不按关键词重新搜一遍误伤新内容。',
        '**无人后台复盘“只许增、不许直接删改”**：半夜无人值守的后台复盘任务（`_background_delete_gate`）只放行新增（`add`）；任何修改（`patch`）或删除（`remove`）一律拦截进待审队列等人类拍板，连暂存失败都会直接拒写（Fail-Closed），彻底杜绝 Agent 半夜自省把你的重要记忆删空。',
      ],
    },
    {
      heading: '2. 让 Agent 自己写技能手册，怎么防止改坏、防注入、还能一键后悔？',
      body: [
        '允许 Agent 自己新建或修补 `~/.hermes/skills/` 里的 `SKILL.md` 和辅助脚本，最怕三件事：并发把文件写烂、偷偷塞进危险命令或提示词注入、改崩了没法回滚。Hermes 用做数据库的思路把这三个洞全堵上了（`skill_manager_tool.py` + `skill_ledger.py`）：',
      ],
      bullets: [
        '**把锁放在技能目录外面，按名字排序加锁**：排他锁专门存在 `<skills>/.locks/<sha256>.lock` 里，绝不放在技能目录内部——否则删/重建目录时顺手就把锁文件删了，并发直接穿透；一次改多个技能时按路径字典序加锁，天然不会死锁。',
        '**后台自动写技能必过安检，且只拦“这次新加的风险”**：安全扫描器（`_security_scan_skill`）对无人后台写入强制开启，而且支持基线差分（`_introduced_findings`），只拦截本次修改新引入的风险，不会因为历史遗留告警把正常修补卡死；扫描器本身报错时直接拒写。',
        '**自带 Git 风格的 SHA-256 回滚账本**：每次技能变更（标明是谁改的：`curator` / `agent` / `user`）都会把修改前后的文件按内容哈希去重存进 `.curator_backups/blobs/`，并在 `.curator_ledger.jsonl` 里记一笔账；打包快照时自动跳过 `.venv`、`node_modules`、`.git` 防止备份炸盘。普通记账失败不耽误干活，但执行单步回滚（`rollback_entry`）前拍安全快照必须严格成功。',
      ],
    },
    {
      heading: '3. 外置记忆插件的两道防线：防泄密、防把宿主进程拖死',
      body: [
        'Hermes 允许你在内置记忆之外，再挂**最多一个**外部记忆插件（防止工具太多、双后端打架）。但外部服务既可能泄露密钥，又可能网络超时卡死 Python 守护线程（Python 没法强杀卡在 IO 上的线程）。`agent/memory_manager.py` 为此加了两道硬防护：',
      ],
      bullets: [
        '**两遍学习式脱敏（`_redact_for_provider`）**：第一遍用常规规则把消息和工具参数里的密钥抹掉，同时悄悄记住所有被抹掉的 ≥16 位密钥；第二遍全量再扫一遍，哪怕模型自己在回复正文里把同一个密钥裸着复述了一遍，也会一并替换成 `[redacted]`（同时跳过内联媒体，不破坏预签名 URL）。',
        '**进程级线程熔断器（`_StuckCallGate`）**：外部记忆调用超过 30 秒没返回就算“卡死”；同一插件累计卡死 4 次立刻关闸熔断，之后每 60 秒只放 1 个探针请求试探恢复，全进程在途并发硬顶 16 个，绝不让一个挂掉的外置服务把整个 Agent 线程池耗光。',
      ],
    },
    {
      heading: '4. 2026.12 演进：定时空巡检不再灌垃圾记忆，v1.0 把第三方插件迁出核心',
      body: [
        '跑久了你会遇到一个很烦的场景：定时巡检任务（cron）每小时跑一次，大部分时候风平浪静，只回一个 `[SILENT]`、`NO_REPLY` 或者空回复；旧版居然也会把这些“啥事没有”的巡检写进记忆库，久而久之把记忆全污染了。此外，随着 v1.0.0 发布，核心内置记忆和第三方记忆插件的维护边界也做了清晰切割（源码核验 `6249278` / `#159622`）：',
      ],
      bullets: [
        '**定时巡检如果没干货，三个记忆写入入口全跳过（`6249278`）**：新增 `CronRunRetention` 门控，专门盯着 `agent_context="cron"` 的定时任务——只要最终回复是 `[SILENT]`、`NO_REPLY`、空字符串，或者空响应重试耗尽后的兜底解释，那么 `sync_turn`、`queue_prefetch`、`on_session_end` 三个记忆交接点全部跳过不写。如果巡检真的产出了实质简报（哪怕以 `"⚠️ No reply: ..."` 开头但非合成兜底解释），照常放行；普通日常聊天（`primary`）也不受限制。',
        '**v1.0.0 第三方插件迁入 Labs，但不动核心内置记忆（`#159622`）**：ByteRover 和 RetainDB 这两个原内置第三方记忆提供方，已迁出到社区实验仓库 `NousResearch/hermes-labs-plugins`。**老用户**升级会自动迁移，原有配置和存量记忆完好无损；**新用户**按需自行安装。核心内置的 `MEMORY.md` / `USER.md` / `MemoryManager` 依然完整留在主仓库里。',
      ],
      callout: {
        type: 'warning',
        title: '边界说明',
        content:
          '定时静默门控判断的是“这一轮模型最终有没有产出实质回复”，不等同于外部 IM 通道的消息送达回执；v1.0.0 迁出的只是 ByteRover/RetainDB 等第三方插件的维护归属，Hermes 核心内置记忆与 Skill 自进化能力不受影响。',
      },
    },
    {
      heading: '5. 2026.12 演进（E2 / E3 / E4）：恢复查错不误投、专用存储池隔离与单次交接/父子 Trace 隔离',
      body: [
        '2026 年 12 月中旬 Hermes 网关与运行时连补了三组高并发边界（基于固定提交源码与单测静态核验）：',
      ],
      bullets: [
        '**消息恢复时“查失败”不是“查不到”，旧路由归属停在被接管的父会话（`c492a88c` / `4eed4852`）**：`session_recovery.py` 遇到持久层读取异常直接抛错并保留待恢复 spool 文件，绝不把读取报错当成 `None`（确认无记录）而改投到别的会话；旧嵌套 Worker 完成回溯遇到用户 `/resume` 接管的父会话（`_chat_adopted`）时，复用与路由自愈相同的接管证明判定归属，不再误丢活父会话的结果（路由决定 ≠ 收件回执）。',
        '**拆分专用 `store.aio` 存储线程池（`5bbe4386`）**：把 `attach` 历史准备、deferred-pick 落库（`runner=store.aio.call`）、`release_handed_off_receipts` 绑定写入与 `reserve_child` 迁到专用 `store.aio` 池（插件清单扫描与 `config.yaml` 留在默认 `asyncio.to_thread`）。它隔离的是**默认线程池排队饱和**，并**不等于消除 SQLite 写锁或事务争用**。',
        '**单次路由交接 + 委派子 Agent 不抢父回合 Trace（`c54229f6` / `406fd0ba`）**：挂起的回合路由结果放在跨复制上下文共享引用的槽位对象里，任意一个符合条件的 Worker 取走后所有副本同时清空，绝不被第二个 Worker 重复消费；观测侧 `TurnTrace` 通过弱引用 `bind_turn_trace` 绑定到本回合首个调模型的 Agent，委派子 Agent 保留自己的 API 计时但绝不会抢写或吃掉父回合的 trace 日志行。',
      ],
    },
    {
      heading: '6. 2026.12 演进（3eaf73de）：父会话发出停止，子任务正好开始自动续跑怎么办？',
      body: [
        '当网关支持后台子任务自动续跑时，最容易出现经典的发布/撤销竞态：调度器刚刚判定要自动续跑某个子任务，同一毫秒父会话发出停止命令。提交 `3eaf73de` 在 `agent/subagents/background.py` 中确立了严格的双边次序：自动续跑侧**先登记运行开始**，父会话停止侧**先调用 `supersede_for_session` 撤销待续跑项、再读取活跃子任务集合并逐个停止**。',
        '`test_delegate_auto_resume_parent_wins.py` 验证了两条交错路径：无论是停在派发前最后一次检查之后，还是子任务恰好在取消待续跑项的瞬间已经启动，父会话停止都能准确触达并叫停子任务（静态核验，未验证跨进程同类竞态）。',
      ],
      evidence: ['hermes-supersede-auto-resume', 'test-hermes-parent-stop-wins'],
    },
  ],
  verification: {
    input: '固定提交 `3eaf73de` 的 `agent/subagents/background.py` 与 `test_delegate_auto_resume_parent_wins.py`：对照仍待启动与刚登记启动两条竞态路径。',
    assertion: '自动续跑先登记启动，父会话停止先 `supersede_for_session` 再扫描活跃子任务并停止，父停止始终胜出。',
    result: '本轮未在本地安装 `hermes-agent` 依赖运行 pytest；结论基于固定提交源码与单测静态核对，并通过 `npm run check:sources` 在线校验引用。',
    limit: '未运行本地 pytest，未验证跨进程同类竞态。',
  },
  invariants: [
    '会话运行期修改 `MEMORY.md` / `USER.md` 必须只写磁盘、绝不改动已发送的 System Prompt 快照，保证 Prompt Cache 命中率。',
    '无人后台复盘对声明式记忆的 `patch` / `remove` 必须 Fail-Closed（转暂存待审，暂存失败则直接拒写），且后台 Skill 写入必须经过 `_security_scan_skill()`。',
    'Skill 排他锁必须置于技能目录之外并按路径字典序加锁，防止删目录导致锁失效与批操作死锁。',
    '内容寻址账本追加与压缩/GC 必须共享 `<skills>/.locks/ledger.lock` 跨进程锁，且 Blob GC 保留 3,600 秒宽限期防止误删在途快照。',
  ],
  crossRepoCompare: [
    {
      repo: 'openai/codex',
      approach: '两阶段离线 Rollout 抽取 → Git Diff 巩固写入静态 `MEMORY.md`',
      tradeoff: 'Codex 只演化声明式 `MEMORY.md` 且全离线无在线写入审批；Hermes 同时演化声明式记忆与程序性 `SKILL.md` 并配齐安全扫描、审批锚定与内容寻址回滚账本。',
    },
    {
      repo: 'TencentCloud/TencentDB-Agent-Memory',
      approach: '集中式 `SkillCore` + `SkillVersioning` + 上层资产注册表（`meta_assets`）与数据库存储',
      tradeoff: '腾讯云适合团队/企业级多 Agent 共享与后台管控；Hermes 则是本地优先（Local-First）文件 + JSONL 账本方案，无需数据库即可做到单步回滚与离线审计。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: '1bcc045',
      url: 'https://github.com/NousResearch/hermes-agent/commit/1bcc04596f64c18071b0238b5c3d63114ed8beba',
      change: '首次建立 Hermes Agent 自进化记忆与 Skill 闭环源码拆解：覆盖冻结快照、审批锚定、基线安全扫描、SHA-256 审计账本与线程熔断器。',
    },
    {
      date: '2026.12.09',
      ref: '6249278 / v1.0.0 / #159622',
      url: 'https://github.com/NousResearch/hermes-agent/commit/624927802491ea34470da4127f9f0de9e3b27e0b',
      change:
        '【T-15-E1 演进】`CronRunRetention` 对 `agent_context="cron"` 的静默/空回复/仅含兜底解释巡检在 `sync_turn`、`queue_prefetch`、`on_session_end` 三个交接点全量跳过（不影响有实质回复的 cron 与普通会话，判定依据为回复内容而非送达回执）；v1.0.0 将 ByteRover/RetainDB 移入 Labs 插件目录（已有用户自动迁移保配置与存量记忆，新用户按需安装，核心内置记忆未移除）。',
    },
    {
      date: '2026.12.15',
      ref: 'c492a88c / 4eed4852 / 5bbe4386 / c54229f6 / 406fd0ba',
      url: 'https://github.com/NousResearch/hermes-agent/commit/c492a88c4dacad7cf9cb45fca593c68a866e4cae',
      change:
        '【T-15-E2/E3/E4 演进】恢复读库异常抛错保 spool 文件不误判 miss 改投，旧子路由回溯停在已接管父会话（c492a88c/4eed4852）；将 attach/pick/reserve_child 等存储写入迁入专用 `store.aio` 池隔离执行器排队（不消除 SQLite 写锁争用）（5bbe4386）；共享槽位确保回合路由结果只交一个 Worker 消费，弱引用 `bind_turn_trace` 防止委派子 Agent 抢写父回合 trace（c54229f6/406fd0ba）。',
    },
    {
      date: '2026.12.16',
      ref: '3eaf73de',
      url: 'https://github.com/NousResearch/hermes-agent/commit/3eaf73debd3723bf2c5d946c81f82f7bdfb77d00',
      change:
        '【T-15-E5 演进】`background.py` 通过“调度先登记开始、父停止先 `supersede_for_session` 再扫描活跃子任务”封闭父会话停止与子任务自动续跑竞态（静态核验，未验跨进程竞态）。',
    },
  ],
  engineeringChecklist: [
    '将“声明式记忆（用户/项目事实）”与“程序性技能（操作 SOP）”拆开管理，前者启动冻结保缓存，后者支持增量修补与索引字数预算校验。',
    '让 Agent 自主编辑自身技能时，务必配套内容寻址（SHA-256 Blob）变更账本与单步 Fail-Closed 回滚，且快照时排除 `.venv`/`node_modules`/`.git`。',
    '对发往外部记忆插件的上下文做两遍脱敏：第一遍识别标准密钥，第二遍把模型在自然语言中裸复述的同一密钥也彻底抹掉。',
    '在 Python/线程池环境调用外部记忆服务时，必须配进程级超时熔断与在途并发硬上限，避免后端卡死拖垮宿主进程。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'project-context-skills'],
  relatedArticleIds: ['anthropic-agent-memory', 'anthropic-claude-code-best-practices'],
};

export default teardown;
