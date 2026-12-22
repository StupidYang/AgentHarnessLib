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
  title: 'OpenViking 完整恢复的上传、恢复任务、重放与隔离为何要分别验证？',
  subtitle: '拆解 `service/pack/tasks.py` 与 `test_full_dump_api.py`：分清 HTTP 角色边界、受信上传分片解析、异步恢复任务执行及中断重放隔离。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '异步全量备份与恢复不是单个接口调用，而是“权限边界 → 受信分片上传 → 异步任务出队执行 → 中断后重放与隔离”四段链路。OpenViking 在 `PackTasks` 中把 `backup_full` / `restore_full` 与分片解析解耦，并在测试中对四段契约分别设防。',
  keyFindings: [
    '`openviking/service/pack/tasks.py`（`81c17f25` L58-120）区分普通导入恢复（`_UPLOAD_OPERATIONS`）与全量操作（`_FULL_OPERATIONS = {"backup_full", "restore_full"}`），并通过 `build_store_part_resolver` 与 `PackTasks(DequeueHandlerBase)` 异步流式写回 VFS，避免把大包恢复塞进同步 HTTP 请求。',
    '`tests/server/test_full_dump_api.py` 拆成三组独立验收：`test_full_dump_http_boundary` 核 HTTP 角色权限边界、`test_full_backup_task_download_and_trusted_isolation` 核备份下载与受信隔离、`test_full_restore_upload_isolation_and_replay` 核受信上传隔离及中断后重放的任务与结果一致性。',
    '上述测试仅在隔离测试运行时执行异步全量备份与恢复，严禁在生产环境直接照搬恢复操作，也不推断任意底层对象存储的跨区一致性。',
  ],
  sourceFiles: [
    {
      id: 'openviking-pack-tasks',
      path: 'openviking/service/pack/tasks.py',
      symbol: 'PackTasks',
      lines: [58, 120],
      role: '定义全量备份/恢复操作集（`_FULL_OPERATIONS`）、分片解析器（`build_store_part_resolver`）与异步任务处理器 `PackTasks`。',
    },
    {
      id: 'test-openviking-full-dump',
      path: 'tests/server/test_full_dump_api.py',
      symbol: 'test_full_restore_upload_isolation_and_replay',
      lines: [93, 280],
      role: '分别验证全量转储 HTTP 权限边界、备份下载受信隔离，以及完整恢复的上传隔离与中断重放。',
    },
  ],
  sections: [
    {
      heading: '为什么全量恢复必须按“权限 → 上传 → 任务 → 重放”四段分开验？',
      body: [
        '在记忆与上下文库做全量备份恢复时，把四段混成一个大端到端断言会掩盖真正的问题：权限越界、未受信上传包串租户、异步任务半途崩溃重放时写重或漏写，每一段失效的后果完全不同。',
        'OpenViking 在 `service/pack/tasks.py` 中用 `PackTasks` 承接异步出队执行，通过 `build_store_part_resolver` 按分片顺序流式写入 VFS；并在 `test_full_dump_api.py` 里把 HTTP 角色边界、备份受信隔离、以及中断重放拆成独立用例（`81c17f25` 静态核验；仅限测试环境，不在生产直接执行恢复，不推断任意存储后端一致性）。',
      ],
      evidence: ['openviking-pack-tasks', 'test-openviking-full-dump'],
    },
  ],
  verification: {
    input: '固定提交 `81c17f25` 的 `openviking/service/pack/tasks.py` 与 `tests/server/test_full_dump_api.py`：在测试环境准备异步全量备份、从受信上传恢复，并对照中断后重放。',
    assertion: 'HTTP 权限边界、受信上传隔离、异步恢复任务结果与中断重放均满足各自契约，不串租户不丢数据。',
    result: '本轮未在本地安装 OpenViking 测试依赖运行 pytest；结论基于固定提交 `81c17f25` 源码与 3 组 API 单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest；不在生产环境执行恢复，也不推断任意底层存储后端一致性。',
    command: '在 OpenViking 仓库根目录安装依赖后运行：pytest -q tests/server/test_full_dump_api.py',
  },
  invariants: [
    '全量备份/恢复操作必须经过角色边界与受信上传隔离校验后才进入异步 `PackTasks` 队列。',
    '恢复任务中断后重放必须与未中断执行保持结果一致，且仅在测试/隔离环境中验证，不直接推论任意存储一致性。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: '81c17f2',
      url: 'https://github.com/volcengine/OpenViking/commit/81c17f25e689909692be3f5ee38890011acf2b72',
      change: '【T-131 首次建立】拆解 OpenViking 异步完整备份与恢复的四段验证契约（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '将全量恢复测试拆为权限边界、上传隔离、异步任务执行与中断重放四组独立用例。',
    '所有全量恢复演练只在隔离测试运行时执行，明确区分测试夹具与生产对象存储一致性。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-agent-memory'],
};

export default teardown;
