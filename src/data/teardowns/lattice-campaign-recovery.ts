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
  title: 'Lattice 恢复到一半失败了，第二次能补齐吗？',
  subtitle: '把单元文件和发现记录拆开看，复现一个目录已经存在、第二批数据却没传完的场景。',
  domain: '会话与持久化',
  mechanisms: ['断点恢复', '事件重放', '幂等与去重'],
  scenarios: ['运行中断后继续', '历史重复或丢失'],
  difficulty: '专家',
  readMinutes: 7,
  oneLiner: '一批任务在临时云环境里运行。执行节点回收后，控制机还保留着前面单元的产物。新 Hub 需要这些文件才能继续后面的任务。第一次上传成功，第二次失败，此时再点一次恢复，会从哪里开始？',
  keyFindings: [
    '恢复函数从本机结果目录取单元文件，根目录的报告不会被上传。',
    '单元文件和发现记录分两批写。入口只检查单元目录是否存在。',
    '如果第一批已落到同一台 Hub，第二次调用有可能直接返回 0。这个返回值不能用于判断发现记录已经恢复。',
  ],
  sourceFiles: [
    {
      id: 'restore',
      path: 'cmd/lattice/campaign_restore.go',
      symbol: 'restoreOnHub',
      lines: [32, 58],
      role: '检查本地清单和目标目录，随后进行两次独立写入。',
    },
    {
      id: 'units',
      path: 'cmd/lattice/campaign_restore.go',
      symbol: 'unitFiles',
      lines: [60, 84],
      role: '只收集位于子目录中的常规文件。',
    },
    {
      id: 'feed',
      path: 'internal/campaign/retry.go',
      symbol: 'KeptFeed',
      lines: [32, 49],
      role: '从本地保留的发现记录构建输入，读取失败或格式有误时返回空。',
    },
    {
      id: 'dir',
      path: 'internal/poolctl/workers.go',
      symbol: 'HasDir',
      lines: [444, 454],
      role: '远端只核对目录是否存在，不核对其所有文件和发现记录。',
    },
    {
      id: 'test',
      path: 'cmd/lattice/campaign_restore_test.go',
      symbol: 'TestRestoreOnHub',
      lines: [50, 103],
      role: '上游用新 Hub、目录已存在和无回传三种情形验证恢复。',
    },
  ],
  diagramTitle: '一次上传失败后，在同一台 Hub 再试',
  diagramCaption: '本地假存储让第一次 PutTreeNew 成功，第二次返回错误，并让单元目录一直存在。',
  diagramSvg: `<svg viewBox="0 0 820 214" width="820" height="214" role="img" aria-label="一次上传失败后，在同一台 Hub 再试">
  <rect x="1" y="1" width="818" height="212" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />
  <rect x="16" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="139" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">单元文件上传成功</text>
  <text x="139" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">有 1 个 summary.md</text>
  <text x="139" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">单元目录已经存在</text>
  <text x="139" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">上传次数累计 1</text>
  <path d="M266 82h15m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <rect x="287" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="410" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">发现记录上传失败</text>
  <text x="410" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">返回已写文件数 1 和错误</text>
  <text x="410" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">发现记录未落到远端</text>
  <text x="410" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">上传次数累计 2</text>
  <path d="M537 82h15m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <rect x="558" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="681" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">同一 Hub 再试</text>
  <text x="681" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">HasDir 返回 true</text>
  <text x="681" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">函数返回 0 和空错误</text>
  <text x="681" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">上传次数仍是 2</text>
  <rect x="16" y="162" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="185" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text)">这里只验证 restoreOnHub 的一次重入。换一台空 Hub 或调用方另行补偿，结果可能不同。</text>
</svg>`,
  sections: [
    {
      heading: '恢复的是哪些东西',
      body: [
        '控制机的结果目录里既有本地生成的报告，也有下游单元需要的文件。`unitFiles` 只保留子目录里的常规文件。例如 `fit-001/summary.md` 会入选，根目录的 `REPORT.md` 不会。如果没有入选的单元文件，函数到这里就返回了。哪怕还留着一份发现记录，它也不会单独上传。',
        '目标没有对应单元目录时，代码先打包单元文件，随后读取 `KeptFeed`，将每条发现按稳定 ID 打包到另一棵目录。只有已回传到控制机的信息才有机会重放。',
      ],
      evidence: ['units', 'feed', 'restore'],
    },
    {
      heading: '目录存在能挡住重复上传，也能挡住一次补传',
      body: [
        '我给本地假 Hub 增加了一个故障条件。单元产物写入时创建目录，发现记录写入时返回错误。用 1 个单元文件和 1 条发现记录运行，第一次得到文件数 1 和上传失败的错误。',
        '保持这台 Hub 不变，再调用同一个函数。本地文件仍在，`HasDir` 返回真，函数在准备第二批数据之前就结束，返回 0 且没有新错误。累计调用数停在 2。假设外围只检查第二次调用是否报错，就可能把部分恢复当成完整恢复。',
      ],
      evidence: ['dir', 'restore'],
      callout: {
        type: 'practice',
        title: '如果你的下游需要两种数据',
        content: '分别记录产物和发现记录是否就绪，或者在两批都成功后写入完成标志。它们是本站的设计建议，当前函数没有提供这一层确认。',
      },
    },
    {
      heading: '为什么还要检查测试自己的路径',
      body: [
        '上游模拟测试用系统文件路径函数算期望目录，实际恢复用的是远端斜杠路径。Windows 下，两边的字符串不同。本地观察到实际写入的键是 `/lattice/runs/c1/units`，用系统分隔符构造的期望键却读不到它。',
        '这和上面的半途失败是两件事。一个涉及期望路径的构造，另一个涉及函数提前返回。把两个现象拆成独立测试后，就不会把找错键解释为传输失败。',
      ],
      evidence: ['test'],
    },
  ],
  verification: {
    input: '控制机只保留发现记录，再增加一个单元文件。假 Hub 接受第一批上传，拒绝第二批并保留第一批目录，最后在同一 Hub 重新调用。',
    assertion: '仅有发现记录时不上传。部分成功返回 1 和错误，同一 Hub 重试返回 0 且不增加上传次数。',
    result: 'Windows、Go 1.26.10 下用文件级测试和临时 overlay 运行原恢复函数。补充的部分恢复与路径对照两项通过。隔离执行上游三组用例时两组通过，新 Hub 一组因路径分隔符不一致失败。',
    limit: '完整 cmd/lattice 包测试在 Windows 上因其他测试引用缺失的符号和 Unix 系统调用无法编译。未连接云沙箱，也未验证调度器后续补偿或外部操作恰好执行一次。',
  },
  invariants: ['入口的提前返回由单元文件和目标目录决定。', '两批上传有独立的返回值和错误，第一批成功不会证明第二批完成。', '文件重放无法替代核对外部操作的回执。'],
  crossRepoCompare: [
    {
      repo: 'National-Compute/allen',
      approach: '接管执行前检查尚未对账的外部操作。',
      tradeoff: '适用于判断是否可以继续执行工具。这里首先要回答下游的输入是否已经回到目标环境。',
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
    {
      date: '2026.12.15',
      ref: '6269e151 · 补充反例',
      url: 'https://github.com/actava-ai/lattice/blob/6269e151068e3168faa882d9924366dbeed3455bb1a0a307f87e177c7dc78fcd/cmd/lattice/campaign_restore.go#L32-L58',
      change: '加入第一批已写、第二批失败后的重入实验，收紧对重复恢复的表述。另列 Windows 路径对照的实际结果。',
    },
  ],
  engineeringChecklist: ['列出需要重放的数据集合，对每组确认完成条件。', '在相邻两批写入之间注入失败，在同一目标上重试。', '断言实际目标路径和写入次数，单独检查空返回。'],
  relatedLessonIds: ['multi-agent-and-harness2', 'background-tasks'],
  relatedArticleIds: ['anthropic-harness-long-running-apps', 'openai-harness-engineering'],
};

export default teardown;
