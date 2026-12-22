import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opensandbox-docker-delete-missing-metadata',
  repo: 'opensandbox-group/OpenSandbox',
  repoUrl: 'https://github.com/opensandbox-group/OpenSandbox',
  language: 'Python',
  subsystem: 'sandbox',
  commitSha: 'b001034d22d2bfcb24a2b5f4af65a2c1e9d15d93',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'OpenSandbox：容器已经找不到，删除为何还要处理遗留资源？',
  subtitle: '拆解 `docker_service.py` 与 `test_docker_service.py`（b001034）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '容器已经找不到，删除为何还要处理遗留资源？ 本轮复核默认分支改动。建议验收：对照首次查找缺失、删除中途缺失与重复删除，检查残留清理且共享挂载不被重复释放。',
  keyFindings: [
    '核心实现位于 `server/opensandbox_server/services/docker/docker_service.py`（`b001034` L201-244，符号 `close`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `server/tests/test_docker_service.py`（`b001034` L2445-2495，符号 `test_delete_sandbox_lookup_not_found_cleans_remaining_resources`），覆盖最小验收条件与关键反例。',
    '适用边界：单测替身，不宣称所有卷后端都幂等。',
  ],
  sourceFiles: [
    {
      id: 't-206-ev-1',
      path: 'server/opensandbox_server/services/docker/docker_service.py',
      symbol: 'close',
      lines: [201, 244],
      role: '实现 b001034（`b001034`）：围绕 `close` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-206-ev-2',
      path: 'server/tests/test_docker_service.py',
      symbol: 'test_delete_sandbox_lookup_not_found_cleans_remaining_resources',
      lines: [2445, 2495],
      role: '测试 b001034（`b001034`）：围绕 `test_delete_sandbox_lookup_not_found_cleans_remaining_resources` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '容器已经找不到，删除为何还要处理遗留资源？',
      body: [
        '本轮复核默认分支改动。建议验收：对照首次查找缺失、删除中途缺失与重复删除，检查残留清理且共享挂载不被重复释放。',
        '从固定提交（`b001034`）源码可以看到，实现侧在 `server/opensandbox_server/services/docker/docker_service.py`（`close`）明确收口了这一边界，并由 `server/tests/test_docker_service.py` 中的 `test_delete_sandbox_lookup_not_found_cleans_remaining_resources` 提供确定性对照测试。在工程落地时务必注意其适用范围：单测替身，不宣称所有卷后端都幂等。',
      ],
      evidence: ['t-206-ev-1', 't-206-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `b001034` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；单测替身，不宣称所有卷后端都幂等。',
      },
    },
  ],
  verification: {
    input: '固定提交 `b001034` 的 `docker_service.py` 与 `test_docker_service.py`：本轮复核默认分支改动。建议验收：对照首次查找缺失、删除中途缺失与重复删除，检查残留清理且共享挂载不被重复释放。',
    assertion: '实现路径（`close`）与对照用例（`test_delete_sandbox_lookup_not_found_cleans_remaining_resources`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `b001034` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；单测替身，不宣称所有卷后端都幂等。',
  },
  invariants: [
    '围绕 `close` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：单测替身，不宣称所有卷后端都幂等。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-206 (b001034)',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/b001034d22d2bfcb24a2b5f4af65a2c1e9d15d93',
      change: '【T-206 首次建立】拆解 OpenSandbox「容器已经找不到，删除为何还要处理遗留资源？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['background-tasks', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
