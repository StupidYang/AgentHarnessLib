import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openviking-async-full-restore',
  repo: 'volcengine/OpenViking',
  repoUrl: 'https://github.com/volcengine/OpenViking',
  language: 'Python',
  subsystem: 'memory',
  commitSha: '81c17f25e689909692be3f5ee38890011acf2b72',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'OpenViking 全量恢复返回 202 后，写到一半中断怎么办？',
  subtitle: '对照正常完成和写入中断后同一任务的再次消费',
  domain: '会话与持久化',
  mechanisms: ['检查点', '幂等与去重', '状态机'],
  scenarios: ['运行中断后继续', '判断任务是否完成'],
  difficulty: '专家',
  readMinutes: 3,
  oneLiner: '一次恢复请求获得了任务 ID，进程在写入阶段退出。队列再次投递同一个任务，能否据此认为系统会从断点接着写？',
  keyFindings: [
    '中断后再次消费任务会标记失败并告知目标可能部分写入，不会自动补齐。',
    '恢复任务第二次被消费时不重复调用底层恢复服务，失败现场仍需核查。',
  ],
  sourceFiles: [
    {
      id: 'ref-1',
      path: 'openviking/service/pack/tasks.py',
      symbol: 'submit_full_restore',
      lines: [199, 222],
      role: '校验上传引用和大小，再提交任务',
    },
    {
      id: 'ref-2',
      path: 'openviking/service/pack/tasks.py',
      symbol: 'target_may_be_partial',
      lines: [284, 313],
      role: '进入写入阶段与识别中断任务',
    },
    {
      id: 'ref-3',
      path: 'tests/server/test_full_dump_api.py',
      symbol: 'test_full_restore_upload_isolation_and_replay',
      lines: [229, 309],
      role: '上传隔离、任务状态和重复消费次数',
    },
  ],
  sections: [
    {
      heading: '202 能证明什么？',
      body: ['入口接收清单与分片标识，用调用上下文持有上传资源并检查大小。测试同时覆盖错误身份和不符合要求的上传来源。合规请求拿到 202 后，还要通过返回的任务 ID 查询结果。'],
      evidence: ['ref-1'],
    },
    {
      heading: '同一份任务再次投递，有两种结局',
      body: [
        '正常路径先完成恢复，再消费同一任务，最终状态仍为 COMPLETED，结果中 `restored` 为真。中断路径则在 writing 阶段留下 `target_may_be_partial`。再次消费后状态为 FAILED，风险标记仍在。',
        '两条路径都检查底层恢复只调用了一次。拒绝重复执行保护了已写部分，却不能证明目录已经完整，仍需按原始备份核对目标。',
      ],
      evidence: ['ref-2', 'ref-3'],
    },
  ],
  verification: {
    input: '让恢复任务分别正常完成、在 writing 阶段中断，然后重复投递。',
    assertion: '正常任务保持 COMPLETED，中断任务转为 FAILED 且保留部分写入标记。两组都只调用一次底层恢复。',
    result: '已在固定版本 81c17f25 核对 submit_full_restore、target_may_be_partial、test_full_restore_upload_isolation_and_replay。',
    limit: '本次未运行上游测试。测试使用模拟恢复服务，没有执行真实数据恢复。',
  },
  invariants: ['HTTP 已受理不能证明数据完整，再次消费也不会自动完成修复。'],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: '81c17f2',
      url: 'https://github.com/volcengine/OpenViking/commit/81c17f25e689909692be3f5ee38890011acf2b72',
      change: '【T-131 首次建立】拆解 OpenViking 异步完整备份与恢复的四段验证契约（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 81c17f25',
      url: 'https://github.com/volcengine/OpenViking/commit/81c17f25e689909692be3f5ee38890011acf2b72',
      change: '中断后再次消费任务会标记失败并告知目标可能部分写入，不会自动补齐。',
    },
  ],
  engineeringChecklist: ['在写入开始后模拟中断，再次投递相同任务。', '比较任务状态、部分写入标记和底层调用次数，避免把受理当作完成。'],
  relatedLessonIds: ['memory-and-long-running', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-agent-memory'],
  diagramTitle: '重复投递同一份恢复任务',
  diagramCaption: '两组夹具中底层恢复都只被调用一次。目标是否完整必须另查。',
  diagramSvg: `<svg viewBox="0 0 820 160" width="820" height="160" role="img" aria-label="重复投递同一份恢复任务">
<rect x="1" y="1" width="818" height="158" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
<text x="26" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">第一次处理</text>
<text x="299" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">再次收到同一任务</text>
<text x="551" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">目标状态</text>
<path d="M16 48H804" stroke="var(--border)" />
<text x="26" y="79" font-size="15" font-weight="500" fill="var(--text)">已成功写完</text>
<text x="299" y="79" font-size="15" font-weight="500" fill="var(--text)">COMPLETED</text>
<text x="551" y="79" font-size="15" font-weight="650" fill="var(--accent)">已报告 restored</text>
<path d="M16 96H804" stroke="var(--border)" />
<text x="26" y="127" font-size="15" font-weight="500" fill="var(--text)">写入阶段中断</text>
<text x="299" y="127" font-size="15" font-weight="500" fill="var(--text)">FAILED</text>
<text x="551" y="127" font-size="15" font-weight="650" fill="var(--accent)">可能只写入了一部分</text>
</svg>`,
};

export default teardown;
