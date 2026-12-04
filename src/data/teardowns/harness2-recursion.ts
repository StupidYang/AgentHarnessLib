import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'harness2-recursion',
  repo: 'google-research/harness2',
  repoUrl: 'https://github.com/google-research/harness2',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '6868817518876de8fd170c6a8354daca273b6191',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'google-research/harness2 递归自演进框架深拆：三轴解耦、防作弊红线与匿名化选择池',
  subtitle: '直读 harness2/core/{spec,recursion,proposer,selection}.py：看 Google Research 如何用代码级红线阻止“刷榜作弊”，实现真正可泛化的 Harness 自进化',
  difficulty: '专家',
  readMinutes: 11,
  oneLiner:
    'Google Research Harness² 将“递归进化方法（Method）× 底层 Agent 宿主（Substrate：OpenCode/Codex 的 `c1..c8` 可编辑树）× 评测基准（Benchmark）”严格三轴解耦，并通过构造期禁词校验、`RunView` 禁载分数、Grader 泄漏检测与确定性匿名候选池（`A..Z`），在代码层堵死自进化过程向评测器过拟合（Reward Hacking）的所有后门。',
  keyFindings: [
    '**代码级防刷榜护栏（`spec.py` + `recursion.py`）**：`BenchPrompts.__post_init__` 在构造期强制扫描所有提示词字段，只要出现 `"benchmark"` / `"evaluation"` / `"grader"` / `"rubric"` / `"score"` 立刻抛 `ValueError`；`RunView` 结构体被设计为**永不携带分数**；每次提案提交前 `_accept_tree()` 都会执行 `context.assert_tree_has_no_grader_verdicts(new)` 拦截任何夹带评分信息的进化树。',
    '**4k Rollouts + 3k Stages 递归调度与隔离采收（`recursion.py` + `proposer.py`）**：并行（`agg1..aggk`）与串行（`c1..ck`）模式统一调度 `4k` 次 rollout 与 `3k` 阶段改进；`Proposer.call()` 将证据拷贝到隔离临时目录运行 `claude_cli` / `opencode`（先 `config.scrub_env()` 脱敏环境变量，再经全局 `BoundedSemaphore` 控并发），销毁临时目录前只采收 `context/harness` 子目录并按输入指纹落盘缓存；非法提案自动带精确报错文本重试 1 次，仍不合规则安全回退至 `fallback` 树。',
    '**确定性匿名选择池（`selection.py`）**：`selection_pool()` 刻意排除 `base` 基线并只纳入 `k` 个最终候选，再经 `assign_ids()` 用 `sha1(task_id|k|mode)` 做可复现随机洗牌映射成匿名标签 `A, B, C...`，消除位置与命名偏置；对无文件产物的状态型任务（`state_deliverable`），自动降级以完整会话轨迹作为评审证据。',
  ],
  sourceFiles: [
    {
      path: 'harness2/core/spec.py',
      symbol: 'BenchPrompts / BenchSpec / ChannelSpec / RunView / SubstrateLike',
      role: '三轴解耦契约：`c1..c8` 可编辑树协议、`BenchPrompts` 禁词防刷榜校验、通道与模型配对硬约束及 `obs_trunc >= 10_000` 防截断伪造缺陷红线',
    },
    {
      path: 'harness2/core/recursion.py',
      symbol: '_accept_tree / _run_stage / Stage / ModeResult',
      role: '任务级递归进化调度器：构建证据目录、执行 `STAGE_ATTEMPTS=2` 带报错反馈重试、运行树校验与 Grader 泄漏检测',
    },
    {
      path: 'harness2/core/proposer.py',
      symbol: 'Proposer.call / ProposerError / Reply',
      role: '隔离式改进器会话执行引擎：临时工作区拷贝、环境变量清洗、信号量并发控制、输入指纹缓存与 `harvest="context/harness"` 精确采收',
    },
    {
      path: 'harness2/core/selection.py',
      symbol: 'selection_pool / assign_ids / _render_pool / Selection',
      role: '匿名化候选结果选择与反思沉淀：排除 `base` 消除弃权偷懒、可复现哈希洗牌匿名化与状态型任务轨迹降级证据',
    },
  ],
  diagramTitle: 'google-research/harness2 · 三轴解耦递归进化与防 Reward-Hacking 闭环（commit 6868817）',
  diagramCaption:
    '进化器只能看到真实任务证据（绝无分数与评分标准），在隔离临时区修改 c1..c8 Harness 树并过三道校验门，再通过匿名化选择池产出最终答案与反思经验。',
  diagramSvg: `<svg viewBox="0 0 820 326" width="820" height="326" role="img" aria-label="Google Research Harness2 递归自演进与防作弊架构">
  <defs>
    <marker id="h2-google" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--google)" />
    </marker>
    <marker id="h2-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="298" rx="14" fill="var(--bg-elevated)" stroke="var(--google)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--google)" font-size="13.5" font-weight="800">google-research/harness2 · 3-Axis Separation + Anti-Reward-Hacking Recursion</text>

  <!-- Step 1: Isolated Proposer -->
  <rect x="34" y="58" width="224" height="122" rx="10" fill="var(--google-soft)" stroke="var(--google-border)" />
  <text x="146" y="80" text-anchor="middle" fill="var(--google)" font-size="12.5" font-weight="700">1. 隔离区 Proposer 编辑</text>
  <text x="146" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">RunView 零分数证据拷贝</text>
  <text x="146" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">scrub_env + 信号量限流</text>
  <text x="146" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">原地编辑 c1..c8 Harness 树</text>
  <text x="146" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">只采收 context/harness + 缓存</text>

  <line x1="258" y1="118" x2="294" y2="118" stroke="var(--google)" stroke-width="2" marker-end="url(#h2-google)" />

  <!-- Step 2: 3-Gate Acceptance -->
  <rect x="300" y="58" width="226" height="122" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="413" y="80" text-anchor="middle" fill="var(--warn-text)" font-size="12.5" font-weight="800">2. 三道验收门 (_accept_tree)</text>
  <text x="413" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">autotrigger 自动修复技能触发</text>
  <text x="413" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">tree.validate + adapter.validate</text>
  <text x="413" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">assert_tree_has_no_grader_verdicts</text>
  <text x="413" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">拒收带报错重试 1 次，否则回退</text>

  <line x1="526" y1="118" x2="562" y2="118" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#h2-ok)" />

  <!-- Step 3: Anonymized Selection -->
  <rect x="568" y="58" width="218" height="122" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="677" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">3. 匿名化选择池 (Selection)</text>
  <text x="677" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">排除 base，仅纳 k 个最终候选</text>
  <text x="677" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">SHA-1 种子洗牌映射 A..Z 匿名ID</text>
  <text x="677" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">展示真实运行渲染产物 + 源码</text>
  <text x="677" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">提炼 &lt;why&gt; / &lt;experience&gt;</text>

  <!-- Bottom: Anti-Overfitting Invariants -->
  <rect x="34" y="200" width="752" height="92" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="52" y="224" fill="var(--text)" font-size="12.5" font-weight="700">为什么 Harness² 能防住自进化“面向评分器过拟合”？（spec.py）</text>
  <text x="52" y="246" fill="var(--text-secondary)" font-size="11.5">• BenchPrompts.__post_init__ 强拒含 benchmark/evaluation/grader/rubric/score 字样的提示词，迫使描述聚焦真实工作需求</text>
  <text x="52" y="266" fill="var(--text-secondary)" font-size="11.5">• obs_trunc 强制 ≥ 10,000（默认 50,000）：源码注释直言过小截断会让改进器误以为产物有缺陷而凭空造补丁</text>
</svg>`,
  sections: [
    {
      heading: '1. 三轴解耦与“把防刷榜写进 `__post_init__`”',
      body: [
        '很多自进化 Agent 实验跑出漂亮分数，最后复盘却发现进化器只是把评测 rubric 抄进了 System Prompt。`harness2/core/spec.py` 直接在类型与构造期把作弊路径封死：',
      ],
      bullets: [
        '**Method × Substrate × Benchmark 三轴分离**：进化方法（`recursion`/`selection`/`library`）只面向 `SubstrateLike.surface()`（暴露可编辑的 `c1..c8` 组件树，适配 OpenCode 或 Codex）和纯值对象 `BenchSpec`，三者互不渗透。',
        '**禁词硬校验**：`BenchPrompts.__post_init__()` 检查所有注入给改进器的字段，一旦包含 `benchmark`、`evaluation`、`grader`、`rubric`、`score` 五个词之一即刻抛异常，逼迫作者只描述“从业者需要什么工作成果”。',
        '**防截断幻觉下限（`obs_trunc >= 10_000`）**：`BenchSpec` 强制观测截断阈值不得低于 10,000 字符（默认 50,000），源码注释点破一个实战教训：截断太短会让改进器把“被截断的正常输出”误判成缺陷，进而针对假缺陷乱改 Harness。',
      ],
    },
    {
      heading: '2. 隔离区提案、三道验收门与匿名化选择池',
      body: [
        '在 `recursion.py`、`proposer.py` 与 `selection.py` 中，Harness² 把一次完整的“提出改法 → 验收 → 择优沉淀”做成了高度可复现的流水线：',
      ],
      bullets: [
        '**隔离临时工作区 + 精确采收**：`Proposer.call()` 每次在 `tempfile.mkdtemp` 拷贝 `context_dir`，清洗宿主机环境变量（`scrub_env`），通过 `claude_cli` 或 `opencode` 跑改进会话并只把 `context/harness` 目录采收回缓存，空回复绝不吞错而是抛 `ProposerError`。',
        '**三道验收门 + 单次带错重试**：`_accept_tree()` 依次运行 `autotrigger`、通用树校验、`adapter.validate_tree` 与 `assert_tree_has_no_grader_verdicts`；若提案被拒，`_run_stage()` 把精确拒绝原因拼进 `# YOUR PREVIOUS ATTEMPT WAS REJECTED` 再给一次机会，仍不合法则标记 `fell_back=True` 回退原树。',
        '**去偏匿名选择池**：`selection.py` 的 `selection_pool()` 刻意剔除 `base` 基线（杜绝选择器偷懒退回原版），用 `sha1(task_id|k|mode)` 做确定性洗牌把候选映射为 `A, B, C...`，并要求评审器查看**实际运行后的渲染产物**（`RENDERED EVIDENCE`）而不只是静态源码。',
      ],
    },
  ],
  invariants: [
    '`resolve_channel_model()` 强制 `channel` 与 `model` 必须同时覆盖，且校验 `opencode` 必须带 `provider/` 前缀而 `claude_cli` 必须为裸模型 ID，防止静默路由错配。',
    '`RunView` 永不携带评分字段，且 `_accept_tree()` 强制运行 `assert_tree_has_no_grader_verdicts(new)` 阻断任何评分泄漏。',
    '匿名选择池的 `assign_ids()` 必须基于 `sha1(task_id|k|mode)` 确定性洗牌，保证实验重跑时匿名标签完全可复现。',
    '任何未通过 `STAGE_ATTEMPTS = 2` 校验的改进阶段必须安全回退至 `fallback` Harness 树，绝不让损坏的配置进入下一轮 rollout。',
  ],
  crossRepoCompare: [
    {
      repo: 'NousResearch/hermes-agent',
      approach: '在线单 Agent 边干活边自修改 `MEMORY.md` 与 `SKILL.md`，配合安全扫描与 SHA-256 账本回滚',
      tradeoff: 'Hermes 是低成本在线持续自进化，直接服务日常使用；Harness² 则是面向离线/任务级算力扩展（`4k` rollouts + `3k` stages）的系统化 Harness 搜索与无偏选择框架。',
    },
    {
      repo: 'openai/codex',
      approach: '固定内置 Rust Harness，仅通过离线两阶段记忆巩固演化 `MEMORY.md`',
      tradeoff: 'Codex 演化的只是记忆文本；Harness² 直接把整套 `c1..c8` Harness 树（指令、技能、钩子、工具脚本）纳入递归演进与验证闭环。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: '6868817',
      url: 'https://github.com/google-research/harness2/commit/6868817518876de8fd170c6a8354daca273b6191',
      change: '首次建立 Google Research Harness² 源码拆解：覆盖三轴解耦、防作弊构造期校验、隔离提案采收与确定性匿名选择池。',
    },
  ],
  engineeringChecklist: [
    '做自动 Prompt/Harness 优化时，在代码层面禁止评测词/分数进入改进器视野，并对产出的配置做防评分器泄漏校验。',
    '观测轨迹截断阈值不要设得过小（建议 ≥ 10k–50k 字符），否则改进器会把正常被截断的内容误诊为故障。',
    '多候选择优（LLM-as-Selector）务必对候选做确定性哈希洗牌并匿名化为 `A/B/C`，同时提供运行后的渲染产物而非只看源码。',
    '给自动提案加“精确报错回灌 + 最多 1 次重试 + 失败回退基线树”的兜底机制，保证递归流水线永不崩盘。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'evals-and-verification'],
  relatedArticleIds: ['google-adk-context-architecture', 'anthropic-harness-long-running-apps'],
};

export default teardown;
