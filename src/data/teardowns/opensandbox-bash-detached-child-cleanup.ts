import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opensandbox-bash-detached-child-cleanup',
  repo: 'opensandbox-group/OpenSandbox',
  repoUrl: 'https://github.com/opensandbox-group/OpenSandbox',
  language: 'Go',
  subsystem: 'sandbox',
  commitSha: 'af80c92d2467b55503f12a4b04f5059246b09662',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenSandbox：Bash 会话结束后，遗留子进程怎么按结局清理？',
  subtitle: '拆解 `bash_session.go` 与 `bash_session_cleanup_linux_test.go`（af80c92）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: 'Bash 会话结束后，遗留子进程怎么按结局清理？ 本轮复核默认分支改动。建议验收：分别走正常退出、超时和取消，检查脱离会话的子进程清理与正常后台任务区别。',
  keyFindings: [
    '核心实现位于 `components/execd/pkg/runtime/bash_session.go`（`af80c92` L27-69，符号 `containsStr`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `components/execd/pkg/runtime/bash_session_cleanup_linux_test.go`（`af80c92` L1-61，符号 `TestManagedProcessCancelBlocksWhileReaperReaps`），覆盖最小验收条件与关键反例。',
    '适用边界：仅限对应 Linux 实现。',
  ],
  sourceFiles: [
    {
      id: 't-255-ev-1',
      path: 'components/execd/pkg/runtime/bash_session.go',
      symbol: 'containsStr',
      lines: [27, 69],
      role: '实现 af80c92（`af80c92`）：围绕 `containsStr` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-255-ev-2',
      path: 'components/execd/pkg/runtime/bash_session_cleanup_linux_test.go',
      symbol: 'TestManagedProcessCancelBlocksWhileReaperReaps',
      lines: [1, 61],
      role: '测试 af80c92（`af80c92`）：围绕 `TestManagedProcessCancelBlocksWhileReaperReaps` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: 'Bash 会话结束后，遗留子进程怎么按结局清理？',
      body: [
        '本轮复核默认分支改动。建议验收：分别走正常退出、超时和取消，检查脱离会话的子进程清理与正常后台任务区别。',
        '从固定提交（`af80c92`）源码可以看到，实现侧在 `components/execd/pkg/runtime/bash_session.go`（`containsStr`）明确收口了这一边界，并由 `components/execd/pkg/runtime/bash_session_cleanup_linux_test.go` 中的 `TestManagedProcessCancelBlocksWhileReaperReaps` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅限对应 Linux 实现。',
      ],
      evidence: ['t-255-ev-1', 't-255-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `af80c92` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅限对应 Linux 实现。',
      },
    },
  ],
  verification: {
    input: '固定提交 `af80c92` 的 `bash_session.go` 与 `bash_session_cleanup_linux_test.go`：本轮复核默认分支改动。建议验收：分别走正常退出、超时和取消，检查脱离会话的子进程清理与正常后台任务区别。',
    assertion: '实现路径（`containsStr`）与对照用例（`TestManagedProcessCancelBlocksWhileReaperReaps`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `af80c92` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅限对应 Linux 实现。',
  },
  invariants: [
    '围绕 `containsStr` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅限对应 Linux 实现。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-255 (af80c92)',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/af80c92d2467b55503f12a4b04f5059246b09662',
      change: '【T-255 首次建立】拆解 OpenSandbox「Bash 会话结束后，遗留子进程怎么按结局清理？」的固定提交实现与对照测试边界（静态核验）。',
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
