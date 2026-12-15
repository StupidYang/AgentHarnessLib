import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'lattice-campaign-recovery',
  repo: 'actava-ai/lattice',
  repoUrl: 'https://github.com/actava-ai/lattice',
  language: 'Go',
  subsystem: 'subagent',
  commitSha: '6269e151068e3168faa882d9924366dbeed3455bb1a0a307f87e177c7dc78fcd',
  analyzedDate: '2026.12',
  sortOrder: 20261215,
  title: 'Lattice 大规模并行任务恢复：云端 Hub 超时重建后，哪些结果该重放、哪些任务直接继续？',
  subtitle: '拆解 actava-ai/lattice (6269e151)：无共享卷云沙箱断电续跑时，如何把已回传的单元产物和发现流幂等铺回新 Hub',
  difficulty: '进阶',
  readMinutes: 8,
  oneLiner:
    '用云沙箱（如 E2B Hobby 1 小时限额）跑几十个并行单元的 Campaign 时，一旦时间到重新拉起一个新的 Hub，云端磁盘是全空的——后面依赖前面产物的单元就会抓不到文件。Lattice 的 Go 控制面用极简的 `restoreOnHub()` 划清了“重放”与“继续”的界线：先把本地已回传的单元产物和发现记录打包幂等铺回新 Hub，再让剩余未完成单元接着跑。',
  keyFindings: [
    '**严格区分“单元产物”与“本机报告”**：`unitFiles(results)` 遍历本地 `ResultsDir(home, id)`，只挑选落在单元子目录下的常规文件（`strings.Contains(rel, "/")`，如 `fit-001/summary.md`、`fit-002/out/data.csv`），刻意排除放在根目录的本机产物（如 `REPORT.md`），防止把控制机私有报告误灌进云端 Hub。',
    '**先查 `HasDir` 做幂等门禁，避免重复铺盘**：`restoreOnHub()` 先检查本地是否有已回传文件，再调 `h.HasDir(ctx, dir)` 询问目标 Hub 是否已有该 Campaign 目录——如果 Hub 已经存有（例如正常未重建的 Hub 或再次恢复），或本地啥也没回传过，立刻返回 `0` 零上传；只有新空 Hub 才打包 `tar.gz` 调 `PutTreeNew()` 铺盘。',
    '**产物树与发现流（Discovery Feed）分开恢复**：先通过 `tgzFiles(results, units)` 把单元产物树恢复到 `pool.UnitDir` 父目录，再经 `feedTgz(id, campaign.KeptFeed(home, id))` 把每条已保留的 `pool.Discovery` 序列化成 `feed/<id>/<d.ID>.json` 恢复到 `pool.Root`，让后续单元既能读文件也能接上已有发现流。',
  ],
  storyGuide: {
    scenario:
      '**Lattice** 是一个用 Go 写的并行 Agent 任务编排控制面（Campaign）。你在云沙箱（比如没有持久化共享卷、1 小时自动回收的 E2B 环境）里并发跑一批有依赖关系的任务单元（`fit-001`、`fit-002`…），已完成的结果会回传到你的本地控制机。',
    problem:
      '1 小时到了，云端 Hub 被回收重建成了一台空机器。如果你直接让剩下的任务继续跑，依赖 `fit-001` 产物的后续单元在新 Hub 上根本找不到文件；如果把已经跑完的 `fit-001` 全部重跑一遍，又白白浪费算力和时间。',
    options: [
      {
        name: '方案 A：云端 Hub 丢了就整个 Campaign 从头重跑',
        how: '放弃前面已经回传到本地的所有单元结果，全部重新执行。',
        pros: '不需要写任何恢复逻辑。',
        cons: '大批量任务每次撞沙箱时长上限都前功尽弃。',
      },
      {
        name: '方案 B：强依赖外部持久化共享网络文件系统',
        how: '要求所有云沙箱必须挂载共享 NFS/S3 卷。',
        pros: '新 Hub 挂载即可见旧文件。',
        cons: '很多轻量云沙箱（如 E2B Hobby）根本不提供共享卷，直接没法用。',
      },
      {
        name: '方案 C：本地留底 + 恢复时幂等重放产物与发现流到新 Hub + 剩余单元继续',
        how: '用 `restoreOnHub` 判断新 Hub 为空时，把本地已回传的单元子目录文件和 `KeptFeed` 发现记录打包上传，已有则跳过，随后只续跑未完成单元。',
        pros: '零外部共享卷依赖、幂等防重复上传、不混入本机 `REPORT.md`、剩余单元直接续接。',
        cons: '仅恢复已回传到控制机的状态，不保证未回传的远端外部副作用恰好执行一次。',
        chosen: true,
      },
    ],
    whyThis:
      '把“已落盘回传的结果/发现**重放**回新 Hub”与“未完成单元**继续**执行”清晰分开，用 100 行极其干净的 Go 代码就让无共享卷云沙箱具备了跨小时断点续跑能力。',
    solutionSteps: [
      '**只收集单元子目录产物（排除本机根目录文件）**：`unitFiles()` 只取 `fit-001/summary.md` 这类带子目录路径的常规文件，跳过 `REPORT.md`。',
      '**幂等检查 `HasDir`**：本地无文件或 Hub 已存在该 Campaign 目录时直接返回 `0`，支持安全二次恢复。',
      '**分别打包铺回单元产物与发现流**：先用 `PutTreeNew` 恢复单元产物树，再把 `KeptFeed` 每条 `Discovery` 按稳定 `d.ID + ".json"` 铺回 `pool.Root` 下的 `feed/<id>/`。',
      '**明确边界**：只重放已落盘结果与发现，剩余单元据此继续；不承诺未回传的外部副作用恰好执行一次。',
    ],
  },
  sourceFiles: [
    {
      path: 'cmd/lattice/campaign_restore.go',
      symbol: 'hubStore / restoreOnHub / unitFiles / feedTgz',
      role: 'Go 控制面 Campaign 恢复核心：筛选单元产物、`HasDir` 幂等判断、产物树与发现流 `tar.gz` 打包上传至新 Hub',
    },
    {
      path: 'cmd/lattice/campaign_restore_test.go',
      symbol: 'storeHub / TestRestoreOnHub',
      role: '基于本地临时目录与假 `storeHub` 的三场景单测（新空 Hub 恢复、Hub 已有跳过、无回传跳过）',
    },
  ],
  diagramTitle: 'actava-ai/lattice · 无共享卷云沙箱的 Campaign 幂等重放与续跑（commit 6269e151）',
  diagramCaption:
    '新 Hub 为空时，restoreOnHub 将本地已回传的单元产物与 KeptFeed 发现流打包铺回，排除本机 REPORT.md；Hub 已有或无回传时幂等返回 0。',
  diagramSvg: `<svg viewBox="0 0 820 302" width="820" height="302" role="img" aria-label="Lattice Campaign 恢复重放与续跑架构">
  <defs>
    <marker id="lt-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="lt-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="274" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">actava-ai/lattice · Idempotent Hub Replay (Results + Feed) vs Remaining Unit Resume</text>

  <rect x="34" y="58" width="224" height="114" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="146" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">1. 本地已回传筛选</text>
  <text x="146" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">扫描 ResultsDir(home, id)</text>
  <text x="146" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">仅选单元子目录常规文件</text>
  <text x="146" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">排除本机根目录 REPORT.md</text>
  <text x="146" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">无回传文件直接返回 0</text>

  <line x1="258" y1="115" x2="294" y2="115" stroke="var(--accent)" stroke-width="2" marker-end="url(#lt-accent)" />

  <rect x="300" y="58" width="224" height="114" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="412" y="80" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="700">2. 幂等检查 &amp; 打包重放</text>
  <text x="412" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">h.HasDir 已存在 → 跳过返回 0</text>
  <text x="412" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">tgzFiles → PutTreeNew(units)</text>
  <text x="412" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">feedTgz → feed/id/&lt;ID&gt;.json</text>
  <text x="412" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">再次恢复不会重复铺盘</text>

  <line x1="524" y1="115" x2="560" y2="115" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#lt-ok)" />

  <rect x="566" y="58" width="220" height="114" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="676" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">3. 剩余单元无缝继续</text>
  <text x="676" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">依赖前置单元的新任务</text>
  <text x="676" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">直接在新 Hub 读到已恢复产物</text>
  <text x="676" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">并读取已恢复的发现流记录</text>
  <text x="676" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">已完成单元无需重复执行</text>

  <rect x="34" y="190" width="752" height="78" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="214" fill="var(--warn-text)" font-size="12" font-weight="700">验证与边界说明（commit 6269e151）</text>
  <text x="52" y="234" fill="var(--text-secondary)" font-size="11">• 基于 Go 原创控制面源码与 storeHub 假实现单测静态核验，未跑真实模型或云沙箱</text>
  <text x="52" y="254" fill="var(--text-secondary)" font-size="11">• 只重放已落盘回传的产物与发现流，不承诺远端未回传外部副作用恰好执行一次</text>
</svg>`,
  sections: [
    {
      heading: '1. 重放 vs 继续：`restoreOnHub()` 怎么做最小而幂等的恢复？',
      body: [
        '在 `cmd/lattice/campaign_restore.go`（`6269e151`）中，Lattice 没有引入沉重的分布式文件系统，而是把“把已知状态铺回新 Hub”写成了一个仅依赖 `hubStore` 两方法接口（`HasDir` / `PutTreeNew`）的纯函数流程：',
      ],
      bullets: [
        '**筛选边界**：`unitFiles()` 只收集 `results` 下至少包含一层子目录（`strings.Contains(filepath.ToSlash(rel), "/")`）的常规文件，自动跳过根目录里属于本地控制机的 `REPORT.md` 等汇总文件；如果本地目录不存在或为空，直接返回 `0`。',
        '**幂等与再次恢复**：调用 `h.HasDir(ctx, dir)` 确认新 Hub 确实缺少该 Campaign 目录后，才先打包上传单元产物树，再把 `campaign.KeptFeed(home, id)` 里的发现记录按稳定 ID（`d.ID + ".json"`）打包恢复到 `pool.Root`；若 Hub 上已经存在（或重复调用恢复），直接返回 `0` 什么都不写。',
        '**注意“只落盘发现、没有单元文件”的边界**：由于 `restoreOnHub()` 在 `len(units) == 0` 时即提前返回，只有落盘了单元产物后才会顺带恢复 `KeptFeed` 发现流；且整个恢复只针对已回传到本地的结果，绝不承诺云端未回传的外部副作用恰好执行一次。',
      ],
    },
  ],
  invariants: [
    '`unitFiles()` 必须只收集单元子目录下的常规文件，绝不把控制机根目录的 `REPORT.md` 混入 Hub 恢复包。',
    '`restoreOnHub()` 必须在 `HasDir` 为 `true` 或无已回传单元文件时幂等返回 `0`，支持安全二次恢复。',
    '每条恢复的 `pool.Discovery` 必须按其稳定 `d.ID + ".json"` 写入 `feed/<campaignId>/`，保证跨 Hub 恢复标识一致。',
  ],
  crossRepoCompare: [
    {
      repo: 'National-Compute/allen',
      approach: '持久化租约 + 外部效应表（`Unknown`/`Claimed` 停机）+ 四路径分支尾部恢复',
      tradeoff: 'Allen 面向单会话内精细工具步骤与外部副作用安全；Lattice 面向大规模并行单元 Campaign 在无共享卷云沙箱重建时的产物/发现重放与续跑。',
    },
    {
      repo: 'bytedance/deer-flow',
      approach: 'SQLite 持久化 DAG 批任务 + 关停退租与共享沙箱视图 pin',
      tradeoff: 'Deer-Flow 依托持久化数据库与统一沙箱服务；Lattice 用极轻的本地落盘 + `tar.gz` 幂等铺回适配无共享卷的短生命周期云沙箱。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.15',
      ref: '6269e151',
      url: 'https://github.com/actava-ai/lattice/blob/6269e151068e3168faa882d9924366dbeed3455bb1a0a307f87e177c7dc78fcd/cmd/lattice/campaign_restore.go',
      change:
        '【T-30 首次建立】拆解 Lattice Go 控制面 `restoreOnHub`：区分已回传单元产物与本机文件、`HasDir` 幂等重放、发现流 `feedTgz` 恢复及非外部副作用恰好一次边界。',
    },
  ],
  engineeringChecklist: [
    '在无共享卷的短生命周期云沙箱上跑并行批任务时，把“重放已回传产物”与“继续未完成单元”拆成两步，并给重放加 `HasDir` 幂等门禁。',
    '恢复产物树时严格区分“任务单元子目录文件”与“控制机私有汇总文件”，防止污染远端工作区。',
    '用最小接口（如 `HasDir` + `PutTreeNew`）抽象远端存储，配合本地临时目录和假实现即可完整覆盖恢复单测，无需依赖真实云沙箱。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'background-tasks'],
  relatedArticleIds: ['anthropic-harness-long-running-apps', 'openai-harness-engineering'],
};

export default teardown;
