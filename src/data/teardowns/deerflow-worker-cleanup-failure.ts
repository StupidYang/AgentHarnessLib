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
  title: 'DeerFlow 删父任务时底层清理失败，怎样留下可重试的子任务关系？',
  subtitle: '拆解 `coordination_workers.py` 与删除清理测试：先等 worker 停机并标 `PARENT_DELETING` 拒绝新工作，底层清理失败时保留父子链接以便恢复重试。',
  difficulty: '专家',
  readMinutes: 7,
  oneLiner:
    '删除带有子任务的父任务时，如果先删掉父子关联记录再去清底层存储，一旦底层清理失败就会留下永远找不到的孤儿子任务。DeerFlow 通过 `PARENT_DELETING` 状态在删除期间拦截新派活、等待 worker 停机后再清理存储，并保证底层失败时父子链接与待唤醒项仍可重试恢复。',
  keyFindings: [
    '`backend/app/gateway/coordination_workers.py`（`a23a30a8` L18、L540-690）使用 `PARENT_DELETING` 哨兵与 owner 级取消栅栏：父任务进入删除态后拒绝新工作派发，同时允许恢复/清理链路识别 `PARENT_DELETING` 并完成受控停机。',
    '`test_extension_agent_runs.py`（L4714-4800）验证删除父任务时必须先等待 worker 停机再清除存储（`test_parent_delete_waits_for_worker_shutdown_before_purging_storage`），并与上传删除、单文件 I/O worker 并发时不死锁。',
    '该机制保证的是控制面与协调表在清理失败后的可重试性，不等同于跨任意多个外部存储后端的分布式事务回滚。',
  ],
  sourceFiles: [
    {
      id: 'deerflow-parent-deleting-fence',
      path: 'backend/app/gateway/coordination_workers.py',
      symbol: 'PARENT_DELETING',
      lines: [535, 560],
      role: '在父任务删除与恢复清理期间配合 `PARENT_DELETING` 栅栏拒绝新派发，并允许清理路径安全收尾。',
    },
    {
      id: 'test-deerflow-parent-delete',
      path: 'backend/tests/test_extension_agent_runs.py',
      symbol: 'test_parent_delete_waits_for_worker_shutdown_before_purging_storage',
      lines: [4714, 4800],
      role: '验证删父任务先等 worker 停机再清存储，以及并发上传删除与取消删除时不死锁。',
    },
  ],
  sections: [
    {
      heading: '删除顺序铁律：先封口（`PARENT_DELETING`）→ 等停机 → 清存储 → 再删关系',
      body: [
        '父子任务级联删除最容易制造孤儿资源：如果还没确认子 worker 停机且底层存储清干净就把父子关系表删了，哪怕清理半路报错，后续巡检也再无从得知还有哪些子任务或待唤醒项需要补清。',
        'DeerFlow 在 `coordination_workers.py` 中先将父任务置为 `PARENT_DELETING` 阻断新工作接入，等运行中的 worker 在 owner 取消栅栏下停机后再清理底层存储；一旦底层清理失败，父子链接与待唤醒状态依然保留可供重试（`a23a30a8` 静态核验；不等同跨多后端的分布式 ACID 回滚）。',
      ],
      evidence: ['deerflow-parent-deleting-fence', 'test-deerflow-parent-delete'],
    },
  ],
  verification: {
    input: '固定提交 `a23a30a8` 的 `coordination_workers.py` 与 `test_extension_agent_runs.py`：删父任务期间等待 worker 停机、底层清理失败后检查父子关系并恢复重试。',
    assertion: '删除期间拒绝新派活；先等 worker 停机再清存储；清理失败保留可重试关系且不与单文件 I/O 并发死锁。',
    result: '本轮未在本地安装 DeerFlow 测试依赖运行 pytest；结论基于固定提交 `a23a30a8` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且不构成跨任意外部后端的分布式事务回滚保证。',
    command: '在 deer-flow/backend 目录安装依赖后运行：pytest -q tests/test_extension_agent_runs.py -k "parent_delete"',
  },
  invariants: [
    '删除父任务必须先进入 `PARENT_DELETING` 拒绝新工作并等待子 worker 停机，再执行底层存储清理。',
    '底层清理失败时必须保留父子链接与待唤醒关系，确保后续重试能够完整收尾。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'a23a30a',
      url: 'https://github.com/bytedance/deer-flow/commit/a23a30a857bbc6c7d63f59826223a453aeabdc32',
      change: '【T-170 首次建立】拆解 DeerFlow 删父任务时的 `PARENT_DELETING` 封口、worker 停机等待与清理失败可重试机制（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '级联删除采用“逻辑标删封口 → 停机清理底层 → 最终移除元数据关系”的三阶段状态机。',
    '为删除中途底层 I/O 失败编写恢复重试测试，确认不留下无主孤儿子任务。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
