import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-sandbox-enumeration-state',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'sandbox',
  commitSha: 'a5fcf90e6f70432d9843859815783f843bc6d1dd',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'DeerFlow：列举失败为什么不等于没有沙箱？',
  subtitle: '拆解 `aio_sandbox_provider.py` 与 `test_aio_sandbox_provider.py`（a5fcf90）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '列举失败为什么不等于没有沙箱？ 本轮合入的行为变化。用可控枚举返回空、异常、不完整的三组，观测清理前的宽限状态与所有权读取；只做假 provisioner，不进行远程访问。',
  keyFindings: [
    '核心实现位于 `backend/packages/harness/deerflow/community/aio_sandbox/aio_sandbox_provider.py`（`a5fcf90` L98-133，符号 `SandboxBeingDestroyedError`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `backend/tests/test_aio_sandbox_provider.py`（`a5fcf90` L1-71，符号 `test_load_config_preserves_thread_data_mounts_override`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-110-ev-1',
      path: 'backend/packages/harness/deerflow/community/aio_sandbox/aio_sandbox_provider.py',
      symbol: 'SandboxBeingDestroyedError',
      lines: [98, 133],
      role: '实现 a5fcf90（`a5fcf90`）：围绕 `SandboxBeingDestroyedError` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-110-ev-2',
      path: 'backend/tests/test_aio_sandbox_provider.py',
      symbol: 'test_load_config_preserves_thread_data_mounts_override',
      lines: [1, 71],
      role: '测试（`a5fcf90`）：围绕 `test_load_config_preserves_thread_data_mounts_override` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '列举失败为什么不等于没有沙箱？',
      body: [
        '本轮合入的行为变化。用可控枚举返回空、异常、不完整的三组，观测清理前的宽限状态与所有权读取；只做假 provisioner，不进行远程访问。',
        '从固定提交（`a5fcf90`）源码可以看到，实现侧在 `backend/packages/harness/deerflow/community/aio_sandbox/aio_sandbox_provider.py`（`SandboxBeingDestroyedError`）明确收口了这一边界，并由 `backend/tests/test_aio_sandbox_provider.py` 中的 `test_load_config_preserves_thread_data_mounts_override` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-110-ev-1', 't-110-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `a5fcf90` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `a5fcf90` 的 `aio_sandbox_provider.py` 与 `test_aio_sandbox_provider.py`：本轮合入的行为变化。用可控枚举返回空、异常、不完整的三组，观测清理前的宽限状态与所有权读取；只做假 provisioner，不进行远程访问。',
    assertion: '实现路径（`SandboxBeingDestroyedError`）与对照用例（`test_load_config_preserves_thread_data_mounts_override`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `a5fcf90` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `SandboxBeingDestroyedError` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'T-110 (a5fcf90)',
      url: 'https://github.com/bytedance/deer-flow/commit/a5fcf90e6f70432d9843859815783f843bc6d1dd',
      change: '【T-110 首次建立】拆解 DeerFlow「列举失败为什么不等于没有沙箱？」的固定提交实现与对照测试边界（静态核验）。',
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
