import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-worker-cleanup-failure',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'subagent',
  commitSha: 'a23a30a857bbc6c7d63f59826223a453aeabdc32',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'DeerFlow 删除父任务时，为什么会先返回 409？',
  subtitle: '用停止确认和一个仍然存在的标记文件检查删除顺序',
  difficulty: '专家',
  readMinutes: 2,
  oneLiner: '一个后台 worker 仍在写文件。若先删除父任务的工作区，再通知它退出，既可能留下孤立文件，也失去了重试所需的现场。',
  keyFindings: ['先确认关联运行停止，再清理父线程的存储。', '保留原目录和父记录，才能在子任务停止后继续完成删除。'],
  sourceFiles: [
    {
      id: 'ref-1',
      path: 'backend/app/gateway/coordination_workers.py',
      symbol: 'stop_parent_workers',
      lines: [668, 699],
      role: '按所属线程取消并等待运行退出，超时报冲突',
    },
    {
      id: 'ref-2',
      path: 'backend/tests/test_extension_agent_runs.py',
      symbol: 'test_parent_delete_waits_for_worker_shutdown_before_purging_storage',
      lines: [4714, 4773],
      role: '停止前保留文件与父记录，停止后删除',
    },
  ],
  sections: [
    {
      heading: '发出取消并不等于已经停下',
      body: [
        '控制器按所有者取得待取消项。它先核对运行所属线程及状态，再请求取消，随后等待本地 worker 和仍在运行的记录。存在批处理服务时还会取消关联批次，最后按执行代次确认取消。',
        '超过等待预算时，控制器报告取消仍在进行。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '用一个文件判断清理是否过早',
      body: [
        '测试预先写入标记文件。第一次删除得到 409，父线程记录仍可读，文件内容也没有丢。停止条件具备后，删除成功，父线程和文件才同时消失。',
        '若只看第二次请求成功，就发现不了第一次请求是否破坏了数据。',
      ],
      evidence: ['ref-2'],
    },
  ],
  verification: {
    input: '父线程删除与未退出的 worker 重叠，随后允许其完成关闭。',
    assertion: '第一次返回 409，父记录和标记文件都在。再次成功后两者才被移除。',
    result: '已在固定版本 a23a30a8 核对 stop_parent_workers、test_parent_delete_waits_for_worker_shutdown_before_purging_storage。',
    limit: '本次未运行上游测试。该用例没有覆盖所有文件系统和跨机器故障。',
  },
  invariants: ['超时只能说明等待预算用完，不能作为子进程已停止的证据。'],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'a23a30a',
      url: 'https://github.com/bytedance/deer-flow/commit/a23a30a857bbc6c7d63f59826223a453aeabdc32',
      change: '【T-170 首次建立】拆解 DeerFlow 删父任务时的 `PARENT_DELETING` 封口、worker 停机等待与清理失败可重试机制（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 a23a30a8',
      url: 'https://github.com/bytedance/deer-flow/commit/a23a30a857bbc6c7d63f59826223a453aeabdc32',
      change: '原引用是恢复接入异常分支，删除顺序应查 stop_parent_workers 与删除测试。',
    },
  ],
  engineeringChecklist: ['阻塞 worker 的退出，在父目录写入标记并发起删除。', '遇到 409 时同时核对父记录与标记文件，放行后再次验证删除结果。'],
  relatedLessonIds: ['multi-agent-and-harness2', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
