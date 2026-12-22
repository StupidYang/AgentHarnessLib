import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-scheduler-stop-fencing',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'c68ee2c88a6987ca6cad1b973e4a0fe354f81278',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'DeerFlow 定时器领到了任务但还没启动，停机交还哪一批？',
  subtitle: '拆解 `app/scheduler/service.py` 的 `_release_unstarted_leases`：停机或批中断时只退还尚未启动的租约供对端领取，绝不覆写已排队或运行中的较新状态。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '定时调度器一次批量领取多个到期任务后，如果在派发前或批处理中途收到停机/取消信号，必须精确区分“已启动/已排队”和“领了但尚未启动”的两批任务：DeerFlow 通过 `_release_unstarted_leases` 仅交还尚未启动的租约让对端节点立刻接手，同时绝不覆盖已进入运行态或较新的任务状态。',
  keyFindings: [
    '`backend/app/scheduler/service.py`（`c68ee2c8` L763-805）实现 `_release_admission_lease` 与 `_release_unstarted_leases`，在 `claim_due_tasks` 之后遭遇停机或轮询器取消时，只释放尚未进入启动阶段的租约。',
    '`test_scheduled_task_dispatch_race.py`（L399-550）覆盖三组精确竞态：① 领取到期任务后立即停机，跳过派发并释放全部租约给对端；② 批量派发中途停机，仅释放剩余未启动任务的租约；③ 轮询器在派发中途被取消时，释放未启动租约且绝不覆盖已入队任务的状态。',
    '该机制解决的是调度器停机时的租约交接与防状态倒退，不等同于下游任务完成通知的端到端幂等。',
  ],
  sourceFiles: [
    {
      id: 'deerflow-scheduler-release-leases',
      path: 'backend/app/scheduler/service.py',
      symbol: '_release_unstarted_leases',
      lines: [763, 805],
      role: '在停机或批派发中断时仅释放尚未启动任务的租约，供对端调度器接手而不干扰已启动任务。',
    },
    {
      id: 'test-deerflow-scheduler-stop-race',
      path: 'backend/tests/test_scheduled_task_dispatch_race.py',
      symbol: 'test_cancelled_poller_mid_dispatch_releases_unstarted_leases_without_clobbering_queued_task',
      lines: [399, 550],
      role: '对照领取后停机、批中途停机与轮询器取消三组竞态，验证未启动租约交还且不覆写已排队状态。',
    },
  ],
  sections: [
    {
      heading: '批量领取遭遇停机：只退未启动租约，守住已排队和运行中状态',
      body: [
        '多实例定时调度器为了减少数据库往返，常一次 `claim_due_tasks` 领回一批到期任务再逐条派发。如果进程刚领完或刚派完第一条就收到停机信号，把整批租约都攥在手里会害得对端白等租约过期；但如果盲目把整批都重置回待领态，又会把已经派发出去的任务状态覆写掉导致重复运行。',
        'DeerFlow 在 `app/scheduler/service.py` 中通过 `_release_unstarted_leases` 仅交还尚未启动的子集，并结合条件更新确保不覆写已入队或较新的任务状态（`test_scheduled_task_dispatch_race.py` L399-550 静态核验；不等同完成通知幂等）。',
      ],
      evidence: ['deerflow-scheduler-release-leases', 'test-deerflow-scheduler-stop-race'],
    },
  ],
  verification: {
    input: '固定提交 `c68ee2c8` 的 `app/scheduler/service.py` 与 `test_scheduled_task_dispatch_race.py`：在领取后、批中途和轮询器取消三个时点触发停机。',
    assertion: '未启动任务的租约被释放并可由对端立即领取；已入队/运行中任务及较新状态不被覆盖。',
    result: '本轮未在本地安装 DeerFlow 测试依赖运行 pytest；结论基于固定提交 `c68ee2c8` 源码与 3 组竞态单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且租约交接不等同于下游完成通知的端到端幂等。',
    command: '在 deer-flow/backend 目录安装依赖后运行：pytest -q tests/test_scheduled_task_dispatch_race.py -k "releases"',
  },
  invariants: [
    '调度器停机或轮询器取消时，只释放尚未启动的租约，绝不重置或覆写已入队/运行中任务的状态。',
    '退租操作必须带 owner/状态条件保护，防止覆盖对端或下游写入的较新状态。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'c68ee2c',
      url: 'https://github.com/bytedance/deer-flow/commit/c68ee2c88a6987ca6cad1b973e4a0fe354f81278',
      change: '【T-175 首次建立】拆解 DeerFlow 定时调度器停机时仅交还未启动租约与防覆写护栏（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '批量领取型调度器在 `try/finally` 或取消处理中追踪“已派发索引”，只退还剩余未启动子集的租约。',
    '退租 SQL/存储更新必须带原 owner 与未启动前置条件，避免覆盖并发推进的新状态。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'multi-agent-and-harness2'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
