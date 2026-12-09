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
  title: 'NousResearch/hermes-agent 自进化记忆与 Skill 闭环深拆：冻结快照、内容寻址审计账本与熔断门禁',
  subtitle: '直读 tools/memory_tool.py、skill_manager_tool.py、skill_ledger.py 与 agent/memory_manager.py：看 Hermes 如何安全地让 Agent 自主沉淀记忆与技能',
  difficulty: '专家',
  readMinutes: 12,
  oneLiner:
    'NousResearch Hermes Agent 将“声明式记忆（`MEMORY.md` / `USER.md` 冻结快照保缓存）”与“程序性记忆（Agent 自创建/修补的 `SKILL.md`）”明确分层，并为自进化闭环配齐了四道生产安全护栏：无人后台复盘破坏性写入暂存审批、基线差分安全扫描、SHA-256 内容寻址可回滚账本（`.curator_ledger.jsonl`），以及外部记忆插件双遍脱敏 + `_StuckCallGate` 线程熔断器。',
  keyFindings: [
    '**冻结快照保缓存 + 无人后台复盘 Fail-Closed 暂存（`tools/memory_tool.py`）**：`MEMORY.md`（默认 2,200 字）与 `USER.md`（默认 1,375 字）在会话启动时以冻结快照注入 System Prompt，会话中 `add/patch/remove` 立即落盘但绝不改写活 Prompt 保住前缀缓存；无人值守后台复盘（`_background_delete_gate`）允许 `add`，但任何 `patch/remove` 强制挂起进待审批队列并用 `_pin_matched_entries()` 锁定命中的整条原文，防审批时目标漂移。',
    '**自进化 Skill 管理器 + 死锁无关批锁 + 基线安全扫描（`tools/skill_manager_tool.py`）**：Agent 可自主创建和修改 `~/.hermes/skills/[category/]<skill>/SKILL.md` 及 `references/templates/scripts/assets`；锁文件刻意放在技能目录外的 `.locks/<sha256>.lock`（防删目录时把锁一起 unlink），批量操作按路径排序加锁防死锁；后台复盘强制开启 `_security_scan_skill()` 且支持基线差分（`_introduced_findings`）只拦新增风险。',
    '**内容寻址审计账本（`skill_ledger.py`）+ 外部插件熔断（`memory_manager.py`）**：每次技能变更（标记 `curator` / `agent` / `user`）都将前后文件清单以 SHA-256 去重 Blob 写入 `.curator_backups/blobs/`（自动排除 `.venv`/`node_modules`/`.git` 防快照爆炸），支持 Fail-Closed 单步回滚；`MemoryManager` 则用两遍学习式脱敏（`_redact_for_provider`）加进程级 `_StuckCallGate`（最多 4 个卡死调用即熔断、每 60s 半开探测、硬顶 16 并发）防止卡死的外置记忆插件耗尽线程池。',
  ],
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
      heading: '1. 声明式记忆与程序性 Skill 分层：为什么自进化不能混为一谈？',
      body: [
        'Hermes Agent 在源码文档中给自进化划了一道极其清醒的界线：**`MEMORY.md` / `USER.md` 存宽泛的声明式事实**（用户偏好、项目约定），而 **`SKILL.md` 存窄而可复用的程序性知识**（具体某类复杂任务怎么一步步干成）。两者的更新节奏和风控完全不同：',
      ],
      bullets: [
        '**冻结快照保 Prompt Cache**：`tools/memory_tool.py` 在会话开始时把 `MEMORY.md`（2,200 字上限）和 `USER.md`（1,375 字上限）冻结进 System Prompt，中途修改直接落盘供下次会话生效，绝不中途改写系统前缀破坏缓存。',
        '**审批防漂移锚定（`_pin_matched_entries`）**：当记忆修改需要人工审批而进入暂存队列时，系统在提交审批那一刻就把 `old_text` 命中的**完整条目原文**钉死在 payload 的 `matched_entry` 里；等人类稍后点同意时，若该条目已被改动则直接拒绝应用，避免按子串重新搜索误伤新条目。',
        '**无人后台复盘的 Fail-Closed 门禁**：`_background_delete_gate()` 针对无人值守的后台复盘分支（`is_unattended_review()`），放行只增不删的 `add`，但把任何单条或批内的 `patch` / `remove` 拦截暂存等待人工审阅（若连暂存都失败则直接拒写），彻底杜绝后台自省“把人类重要记忆删干净”。',
      ],
    },
    {
      heading: '2. 让 Agent 安全地给自己写 Skill：排他锁、安全扫描与内容寻址账本',
      body: [
        '允许 Agent 自主修改 `SKILL.md` 与辅助脚本最怕三件事：并发改坏文件、引入危险命令/Prompt 注入、以及改坏后无法回退。`tools/skill_manager_tool.py` 与 `skill_ledger.py` 用工业级存储工程思路逐一封堵：',
      ],
      bullets: [
        '**目录外哈希锁 + 排序批锁**：锁文件放在 `<skills>/.locks/<sha256(basename)>.lock` 而非技能目录内部（防止删/重建技能目录时把锁文件 unlink 掉导致并发穿透）；批量修改通过 `ExitStack` 按锁路径字典序获取，天然无死锁。',
        '**强制前台/后台安全扫描与基线差分**：`_security_scan_skill()` 对后台复盘写入强制开启，且支持传 `baseline` 计数器走 `_introduced_findings()` 只拦本次新引入的安全告警；扫描器本身异常时 Fail-Closed 直接阻断写入。',
        '**Git 风格内容寻址审计账本**：`skill_ledger.py` 将每次变更的前后文件存为 SHA-256 去重 Blob（先写 `.tmp-*` 再 `os.replace` 原子落盘），在 `.curator_ledger.jsonl` 追加含 `actor`（`curator`/`agent`/`user`）的审计行，并显式排除 `TRANSIENT_DIRS`（`.venv`、`node_modules`、`__pycache__`、`.git`）防止误把依赖目录塞成 GB 级备份。普通写入审计是遥测不阻断业务，唯独 `rollback_entry` 的安全快照强制 Fail-Closed。',
      ],
    },
    {
      heading: '3. `MemoryManager`：两遍学习脱敏与防线程耗尽熔断器',
      body: [
        '`agent/memory_manager.py` 允许在内置记忆之外挂载**至多一个**外部记忆插件（防止工具 Schema 膨胀与双后端冲突），并针对 Python 线程模型做了两项硬核防护：',
      ],
      bullets: [
        '**两遍学习式出站脱敏（`_redact_for_provider`）**：第一遍递归遍历消息/工具入参调用 `redact_for_egress()`，并提取出所有被脱敏掉的 ≥16 字符 token 记入 `learned` 集合；第二遍再全量扫描，把模型在普通文本里**裸复述**的同一密钥也一并替换为 `[redacted]`（同时跳过 `data:` 内联媒体，且工具参数传 `urls=False` 避免破坏预签名 URL）。',
        '**进程级 `_StuckCallGate` 熔断器**：因为 Python 无法强杀卡死在网络 IO 上的守护线程，外部记忆服务一旦挂起就会不断钉死线程。Hermes 按 `(hermes_home, provider)` 共享熔断状态：超过 `_BACKGROUND_CALL_STALL_S = 30s` 的在途调用计为卡死，达到 `_MAX_STUCK_CALLS = 4` 即关闸熔断，之后每 `60s` 只放 1 个半开探测请求，且全进程在途硬顶 `_MAX_INFLIGHT_CALLS = 16`。',
      ],
    },
    {
      heading: '4. 2026.12 演进（T-15-E1）：静默巡检记忆门控（6249278）与 v1.0 第三方记忆提供方迁出至 Labs（#159622）',
      body: [
        '在旧版中，定时巡检任务（cron）即便没有任何新发现而以 `[SILENT]`、`NO_REPLY`、空回复或空响应重试耗尽后的兜底解释结束，仍会触发外部记忆提供方的写入钩子，把同一段巡检指令反复塞进记忆库造成噪声污染；此外，随着 v1.0.0 发布，如何界定核心内置记忆与第三方外部记忆插件的维护边界也成为焦点。',
        '2026-12 上游通过 `6249278`、**Hermes v1.0.0** 与 `#159622` 厘清了这两条边界（源码核验提交 `12be550`）：',
      ],
      bullets: [
        '**静默/空回复/兜底解释判定与三个记忆交接点（`6249278`）：** `MemoryManager` 引入 `self._cron_retention = CronRunRetention()`（见 `tests/agent/test_memory_cron_silent_run.py`），对 `agent_context="cron"` 的定时巡检在**三个记忆交接点**——`sync_turn`（`sync_all`）、`queue_prefetch`（`queue_prefetch_all`）与 `on_session_end`——统一执行门控。当最终回复为 `[SILENT]`（含 `[SILENT] ...`）、`NO_REPLY`、空字符串/纯空白，或仅含 `TurnExplainersMixin._format_turn_completion_explanation("empty_response_exhausted", ...)` 兜底解释时，三个交接点全部跳过、不写入任何记忆。',
        '**对照有实质回复的 Cron 与普通会话：** 若 cron 产出了实质简报（即便以 `"⚠️ No reply: ..."` 开头但非合成兜底解释），三个交接点仍正常放行；而普通交互会话（`agent_context="primary"`）即使回复 `"[SILENT]"` 也不受该门控限制。需注意：此处判定依据的是**回合最终回复内容**，不等同于外部 IM/通道的真实消息送达回执。',
        '**v1.0.0 迁移边界：ByteRover / RetainDB 移入 Hermes Labs（`#159622`）：** `plugin-catalog/byterover.yaml` 与 `plugin-catalog/retaindb.yaml` 表明，这两个原内置第三方记忆提供方已迁出核心至 `NousResearch/hermes-labs-plugins`（社区层、实验性质、不再随核心官方维护）。**已有用户**升级时会自动迁移（`"existing users are migrated automatically"`），原有配置与已存记忆数据（如 `$HERMES_HOME/byterover` 知识树或云端同步库）不受破坏；**新用户**则需按需从插件目录自行安装。此举仅将第三方提供方移出核心，**绝不等于移除 Hermes 核心内置记忆**（`MEMORY.md` / `USER.md` / `MemoryManager` 仍在核心完整保留）。',
      ],
      callout: {
        type: 'warning',
        title: '边界说明',
        content:
          '静默巡检门控基于 `CronRunRetention` 与 `test_memory_cron_silent_run.py` 源码核验，判断的是“本轮是否产出可交付实质回复”而非消息通道送达回执；v1.0.0 的提供方迁移仅影响 ByteRover/RetainDB 等第三方插件的打包与维护归属，核心声明式记忆与 Skill 自进化机制保持不变。',
      },
    },
  ],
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
