import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-memories',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'memory',
  commitSha: 'ec746e0366ab26dae37f3a24d46fc081238e4c05',
  analyzedDate: '2026.12',
  sortOrder: 20261202,
  title: 'Codex 记忆工作区没有变化，还需要再次调用模型吗？',
  subtitle: '跟踪工作区锁、差异检测和产物版本校验',
  domain: '记忆系统',
  mechanisms: ['记忆更新', '锁与租约', '版本校验'],
  scenarios: ['记忆过期或串用', '控制调用成本'],
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '两次启动之间没有新的对话，但上次生成的记忆文件被移走了。仅凭“没有新输入”就跳过整理，会一直留下缺口。',
  keyFindings: ['跳过巩固要求工作区无变化且已有产物通过版本校验。', '工作区被占用和取得锁时出错分别记录，排查时应区分等待与故障。'],
  sourceFiles: [
    {
      path: 'codex-rs/memories/write/src/phase1.rs',
      symbol: 'claim_startup_jobs',
      role: '领取候选并并行提取',
      id: 'ref-1',
      lines: [50, 79],
    },
    {
      path: 'codex-rs/memories/write/src/phase2.rs',
      symbol: 'MemoryWorkspaceLock',
      role: '尝试进入工作区并领取全局任务',
      id: 'ref-2',
      lines: [67, 96],
    },
    {
      path: 'codex-rs/memories/write/src/phase2.rs',
      symbol: 'validate_consolidation_artifacts_for_version',
      role: '检查差异和产物版本，决定是否启动巩固代理',
      id: 'ref-3',
      lines: [138, 186],
    },
  ],
  diagramTitle: '什么情况下可以跳过记忆整理？',
  diagramCaption: '假设前面的锁、同步和任务领取均成功。',
  diagramSvg: `<svg viewBox="0 0 820 208" width="820" height="208" role="img" aria-label="什么情况下可以跳过记忆整理？">
<rect x="1" y="1" width="818" height="206" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
<text x="26" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">工作区差异</text>
<text x="299" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">已有产物</text>
<text x="551" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">后续行为</text>
<path d="M16 48H804" stroke="var(--border)" />
<text x="26" y="79" font-size="15" font-weight="500" fill="var(--text)">没有变化</text>
<text x="299" y="79" font-size="15" font-weight="500" fill="var(--text)">通过版本校验</text>
<text x="551" y="79" font-size="15" font-weight="650" fill="var(--accent)">直接记录成功</text>
<path d="M16 96H804" stroke="var(--border)" />
<text x="26" y="127" font-size="15" font-weight="500" fill="var(--text)">没有变化</text>
<text x="299" y="127" font-size="15" font-weight="500" fill="var(--text)">校验未通过</text>
<text x="551" y="127" font-size="15" font-weight="650" fill="var(--accent)">继续准备巩固</text>
<path d="M16 144H804" stroke="var(--border)" />
<text x="26" y="175" font-size="15" font-weight="500" fill="var(--text)">有变化</text>
<text x="299" y="175" font-size="15" font-weight="500" fill="var(--text)">不需要这项跳过判断</text>
<text x="551" y="175" font-size="15" font-weight="650" fill="var(--accent)">继续准备巩固</text>
</svg>`,
  sections: [
    {
      heading: '并行提取和共享写入分开处理',
      body: [
        '第一阶段领取符合条件的历史任务，没有候选就记录跳过，有候选则并行提取。多个提取者可以各自处理一份历史，但整理阶段面对的是同一工作区。',
        '第二阶段先尝试取得工作区锁，再领取全局任务。锁已占用和锁操作出错分别记为跳过和失败。',
      ],
      evidence: ['ref-1', 'ref-2'],
    },
    {
      heading: '看差异之前，先同步工作区',
      body: [
        '同步完成后代码计算工作区差异。若没有变化，还要按当前记忆版本校验已有产物。两个条件同时成立，才按无变化成功结束。',
        '如果没有变化但产物校验失败，代码仍会继续准备差异文件，尝试启动巩固代理。写差异文件失败则提前报错，不能当作无需更新。',
      ],
      evidence: ['ref-3'],
    },
  ],
  verification: {
    input: '假设同步完成且工作区差异为空，分别让产物校验成功与失败。',
    assertion: '成功时走无变化完成分支，失败时继续准备差异文件。',
    result: '已在固定版本 ec746e03 核对 claim_startup_jobs、MemoryWorkspaceLock、validate_consolidation_artifacts_for_version。',
    limit: '本次未运行上游测试。这里只检查启动决策，不能证明生成内容正确或旧数据已完全清除。',
  },
  invariants: ['没有新增原料不能证明上一轮已经生成了可用的记忆产物。'],
  evolutionLog: [
    {
      date: '2026.12.03',
      ref: 'ec746e0',
      url: 'https://github.com/openai/codex/commit/ec746e0366ab26dae37f3a24d46fc081238e4c05',
      change: '基准拆解：记录 `codex-memories-read` / `write` 双 Crate 分离、Git Baseline Diff 驱动巩固与 `usage_count` 淘汰闭环。',
    },
    {
      date: '2026.12.18',
      ref: '4cfd1fbb',
      url: 'https://github.com/openai/codex/commit/4cfd1fbb1c9c9caf7496ff810ce1f95a7fdd1f51',
      change: '【T-02-E1 演进】`MemoryOptions` 支持在单次 `codex exec` 中用 `--read-memories` / `--no-read-memories` 覆盖 profile 的记忆读取设置；关闭读入仅影响本次提示注入，不删除磁盘记忆（静态核验，未运行 cargo test）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 ec746e03',
      url: 'https://github.com/openai/codex/commit/ec746e0366ab26dae37f3a24d46fc081238e4c05',
      change: '跳过巩固要求工作区无变化且已有产物通过版本校验。',
    },
  ],
  engineeringChecklist: ['固定原始输入，分别保留和移走巩固产物。', '比较无变化成功标记与启动巩固代理的次数，另测目录锁忙。'],
  relatedLessonIds: ['memory-and-long-running', 'project-context-skills'],
  relatedArticleIds: ['anthropic-agent-memory'],
};

export default teardown;
