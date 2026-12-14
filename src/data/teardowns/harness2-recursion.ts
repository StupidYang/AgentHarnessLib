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
  title: 'Google Research Harness² 怎么让 Agent 自己进化整套工作流，还不靠“偷看考卷”刷榜？',
  subtitle: '拆解 google-research/harness2：代码级禁词拦截、隔离区改完过三道安检门，以及不告诉名字的匿名盲选池',
  difficulty: '专家',
  readMinutes: 9,
  oneLiner:
    '很多“自进化 Agent”实验跑分看着很高，拆开一看其实是在偷看评分标准（Reward Hacking），把考题答案抄进了系统提示词里。Google Research 的 Harness² 直接在代码层面堵死了所有作弊后门：不准提示词里出现“分数/评分标准”这类词、不让改进器看到任何打分结果、改完的配置必须过三道安检，最后还要把多个候选打乱洗牌做成 `A/B/C` 盲选池，只看真实跑出来的成品择优。',
  keyFindings: [
    '**把“禁止刷榜”直接写进代码校验**：改进器能看到的提示词里，只要出现 `benchmark / evaluation / grader / rubric / score` 这五个词中的任何一个，程序初始化就会直接报错；运行记录结构体（`RunView`）压根不带分数字段，提交进化方案时还会专门扫描是否夹带了评分结论。',
    '**在隔离沙箱里改配置，改错了最多给一次带报错重试，不行就回退原版**：每次提改进方案（`Proposer.call`）都在独立的临时目录里跑，先洗掉宿主机敏感环境变量，改完只采收 `context/harness` 目录；三道安检没过就把报错贴回去再给一次机会，还不行就老老实实退回上一个好用的版本。',
    '**挑最优方案时先踢掉原版、再用固定哈希洗牌盲选**：如果把“原版（`base`）”放进选择池，评审模型经常偷懒直接选原版；所以选择池刻意排除原版，再用任务 ID 的 SHA-1 哈希把候选稳定打乱成匿名标签 `A, B, C...`，强制评审器看**实际跑出来的渲染产物**而不只是扫一眼源码。',
  ],
  storyGuide: {
    scenario:
      '**Harness²** 是 Google Research 开源的“自动进化 Agent 工作流”框架：它不只是调几句 Prompt，而是让 AI 自己去反复修改底层 Codex/OpenCode 的整套指令、技能、钩子和工具脚本，看看怎么改能让任务做得更好。',
    problem:
      '做自进化实验最容易闹笑话：跑分看着节节攀升，拆开一看进化器其实是在“偷看考卷”（Reward Hacking）——把评分标准硬抄进了提示词，换个真实任务立刻露馅；评审模型挑最优方案时还经常偷懒直接选原版。',
    options: [
      {
        name: '方案 A：直接把打分结果和评语喂给改进器',
        how: '把每次评测的分数和 rubric 评语直接塞进 Prompt 让模型优化。',
        pros: '基准测试分数涨得极快。',
        cons: '严重向评分器过拟合（刷榜作弊），在真实业务上毫无泛化能力。',
      },
      {
        name: '方案 B：全靠人工在提示词里口头叮嘱“不准作弊”',
        how: '只在 Prompt 里写一句“请通用改进，不要针对测试集作弊”。',
        pros: '不用写工程代码。',
        cons: '软约束极易失效，且日志截断太短还会让改进器对着假缺陷乱改。',
      },
      {
        name: '方案 C：代码级禁词与零分数隔离 + 三道安检门 + 匿名盲选池',
        how: '初始化禁出现分数/考题词、`RunView` 绝不带分数、隔离区改完过三道校验、踢掉原版后哈希洗牌看真实渲染成品盲选。',
        pros: '从代码层彻底堵死刷榜后门，进化出来的改进真正能泛化到新任务。',
        cons: '需要投入多倍算力（4k rollouts）并搭建完整的隔离执行与渲染评测环境。',
        chosen: true,
      },
    ],
    whyThis:
      '防过拟合不能靠祈祷模型自觉，必须**把红线写进代码校验里**，并让评审器在“不知道谁是谁”的前提下只看真实干出来的成品。',
    solutionSteps: [
      '**代码级禁词 + 零分数证据**：提示词里出现 `benchmark/grader/rubric/score` 直接报错；`RunView` 永不带分数，且日志截断下限 ≥ 10,000 字防误诊。',
      '**隔离临时目录改配置**：清洗环境变量后在沙箱里改 `c1..c8` Harness 树，只采收 `context/harness` 目录。',
      '**三道安检门 + 最多带错重试 1 次**：检查触发器、结构合法性和“是否夹带评分结论”，不通过给一次报错重试，还不行就回退原树。',
      '**踢掉 `base` 原版 + SHA-1 洗牌盲选**：把候选打乱成匿名 `A/B/C`，强制看真实运行渲染出来的成品择优。',
    ],
  },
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
      heading: '1. 把“不准偷看考卷”直接写进程序校验',
      body: [
        '做自动优化 Prompt 或 Harness 的人，几乎都见过一种尴尬：实验跑分一路狂飙，结果打开进化出来的系统提示词一看，改进器偷偷把评测标准里的打分细则抄进去了，换个真实任务立马露馅。',
        'Google Research 在 `harness2/core/spec.py` 里把防作弊直接变成了代码硬约束：',
      ],
      bullets: [
        '**进化方法 × 底层宿主 × 评测基准三轴拆开**：进化算法（`recursion`/`selection`）不关心底层跑的是 OpenCode 还是 Codex，只通过统一接口去改可编辑的 `c1..c8` Harness 树（指令、技能、钩子、工具脚本），三层互不掺杂。',
        '**提示词里出现“分数/考题”字眼直接报错**：`BenchPrompts` 在对象初始化（`__post_init__`）时就会扫一遍所有给改进器看的提示词，只要出现 `benchmark`、`evaluation`、`grader`、`rubric`、`score` 这五个词中的任何一个，立刻抛 `ValueError`——逼着你只描述“真实工作需要交付什么”，绝不泄露打分逻辑。',
        '**观测日志不能截得太短（至少 10,000 字符）**：源码里专门提醒了一个实战血泪教训——如果把运行日志截断得太短，改进器会把“只是被截断了的正常输出”误当成程序 Bug，然后对着假 Bug 乱打补丁，所以硬性要求 `obs_trunc >= 10_000`（默认 50,000）。',
      ],
    },
    {
      heading: '2. 隔离沙箱改配置 → 三道安检门 → 匿名盲选池',
      body: [
        '一次完整的自进化是怎么跑下来的？`proposer.py`、`recursion.py` 和 `selection.py` 把它做成了一条可复现、不怕崩的流水线：',
      ],
      bullets: [
        '**在隔离临时目录里改，只采收目标目录**：每次发起改进（`Proposer.call`），都会把不含任何分数的运行证据（`RunView`）拷进一个全新的临时目录，洗掉宿主机敏感环境变量（`scrub_env`），再用信号量控住并发去跑 `claude_cli` 或 `opencode`；销毁临时目录前只采收 `context/harness` 目录并按输入指纹缓存。',
        '**三道安检门，改错了给一次机会，再错就回退**：新改出来的 Harness 树必须依次通过自动触发修复、结构校验和“防夹带评分结论校验（`assert_tree_has_no_grader_verdicts`）”。没通过就把精确报错贴回去再给改进器重做一次；还不行就安全回退到上一个可用版本，绝不让坏配置污染下一轮。',
        '**踢掉原版、哈希洗牌盲选、只看真成品**：最后从 `k` 个候选里挑赢家时，先刻意把 `base` 原版踢出去（防评审模型偷懒直接选原版），再用 `sha1(task_id|k|mode)` 做可复现随机洗牌，把候选变成匿名的 `A, B, C...`，并且把**实际运行渲染出来的产物**（无文件产物的状态型任务则用完整轨迹）摆给评审器看，彻底消除位置偏置和“只看代码瞎猜”的毛病。',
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
