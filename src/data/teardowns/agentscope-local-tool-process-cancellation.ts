import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentscope-local-tool-process-cancellation',
  repo: 'agentscope-ai/agentscope',
  repoUrl: 'https://github.com/agentscope-ai/agentscope',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '0b5210dea0f7edc3af549a16e63286fe26dfa899',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'AgentScope 取消本地命令，为什么得验证子进程也停了？',
  subtitle: '拆解 `_builtin/_backend.py` 两步修复（`0b5210d` → `c55a073`）：以新进程组与 `_terminate_process_tree` 清理整棵进程树，覆盖取消、超时与超时中途取消边界。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '如果只对本地 shell 父进程发 `SIGTERM`，它派生出来的子进程或重定向后台进程往往会继续活成孤儿进程并占着管道不放。AgentScope 在 `_backend.py` 中用 `start_new_session=True` 与 `_terminate_process_tree`（`SIGTERM` 宽限后再 `SIGKILL` 整组）确保取消和超时都连带停掉子进程，并在后续提交 `c55a073` 补齐超时期间叠加取消与输出排空覆盖。',
  keyFindings: [
    '首笔修复 `0b5210de`（`_backend.py` L1009-1110、L1204）在 POSIX 侧用 `start_new_session=True` 启动新进程组并通过 `_terminate_process_tree` 先 `os.killpg(..., SIGTERM)` 再 `SIGKILL`，在 Windows 侧配 `_kill_windows_tree`，避免仅杀父 shell 留下活子进程。',
    '后续修复 `c55a073d`（`_backend.py` L1006-1060、`backend_local_test.py` L597-730）进一步补齐 `test_timeout_returns_while_a_child_still_runs`、`test_redirected_child_gets_shutdown_grace`、`test_cancel_stops_the_command`、`test_timeout_drains_shutdown_output` 与 `test_cancel_during_timeout_still_kills_process`，把正常结束、超时、取消以及超时宽限期内再取消四类边界全部分开验证。',
    '上述核验范围严格限定于本地工具执行后端（`LocalBackend`），不外推远程容器或云端沙箱后端。',
  ],
  sourceFiles: [
    {
      id: 'agentscope-local-kill-tree-v1',
      path: 'src/agentscope/tool/_builtin/_backend.py',
      symbol: '_terminate_process_tree',
      lines: [1052, 1110],
      role: '首笔修复（`0b5210de`）：通过进程组 `os.killpg`（先 `SIGTERM` 后 `SIGKILL`）与 Windows 进程树清理终止父子进程。',
    },
    {
      id: 'agentscope-local-kill-tree-v2',
      commitSha: 'c55a073d408dac0389da6b1656ca293c291ae202',
      path: 'src/agentscope/tool/_builtin/_backend.py',
      symbol: '_terminate_process_tree',
      lines: [1006, 1060],
      role: '后续修复（`c55a073d`）：精简并加固进程树终止与超时宽限期排空，确保超时中途再遭取消仍能彻底杀死进程组。',
    },
    {
      id: 'test-agentscope-local-cancel',
      commitSha: 'c55a073d408dac0389da6b1656ca293c291ae202',
      path: 'tests/backend_local_test.py',
      symbol: 'test_cancel_during_timeout_still_kills_process',
      lines: [602, 730],
      role: '对照父子进程超时返回、重定向子进程关停宽限、取消停止、超时排空输出以及超时中途取消仍杀进程。',
    },
  ],
  sections: [
    {
      heading: '从“杀父进程”到“清理整棵进程树 + 超时中途再取消”',
      body: [
        '执行 `sh -c "..."` 时，Agent 拿到的 PID 只是外层 shell，真正干活的可能是它拉起的子进程甚至孙进程。如果超时或取消只杀外层 shell，子进程不仅会继续跑在后台消耗资源，还可能把 stdout/stderr 管道一直占着导致调用方永久卡死。',
        'AgentScope 先在 `0b5210de` 用 `start_new_session=True` 与 `_terminate_process_tree` 清理整组进程，再在 `c55a073d` 补齐了超时期间重定向子进程的关停宽限、输出排空，以及在超时收尾中途突然叠加取消时依然能彻底杀死进程组（`backend_local_test.py` L602-730 静态核验；范围限于本地后端）。',
      ],
      evidence: [
        'agentscope-local-kill-tree-v1',
        'agentscope-local-kill-tree-v2',
        'test-agentscope-local-cancel',
      ],
    },
  ],
  verification: {
    input: '固定提交 `0b5210de` 与 `c55a073d` 的 `_backend.py` 及 `tests/backend_local_test.py`：用父子进程对照正常结束、超时、取消、重定向子进程与超时中途再取消。',
    assertion: '取消与超时均终止整棵进程树而不留活子进程；超时宽限期排空输出；超时中途叠加取消仍彻底杀进程。',
    result: '本轮未在本地安装 AgentScope 测试依赖运行 pytest；结论基于 `0b5210de` 与 `c55a073d` 两笔固定提交源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且仅覆盖本地工具后端，不涉及远程/容器后端。',
    command: '在 agentscope 仓库根目录安装依赖后运行：pytest -q tests/backend_local_test.py -k "timeout or cancel"',
  },
  invariants: [
    '本地命令工具必须以独立进程组启动，并在超时或取消时按进程树级联终止（先 `SIGTERM` 宽限，再 `SIGKILL`）。',
    '在超时收尾宽限期内再次收到取消信号时，仍必须确保进程组被彻底终止而不泄漏孤儿进程。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: '0b5210d / c55a073',
      url: 'https://github.com/agentscope-ai/agentscope/commit/c55a073d408dac0389da6b1656ca293c291ae202',
      change: '【T-235 首次建立】拆解 AgentScope 本地命令后端两次修复的进程树级联终止与超时中途取消覆盖（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '启动本地 shell 子进程时默认隔离进程组（POSIX `start_new_session=True` / Windows Job Object 或树杀），不要只 `kill(pid)`。',
    '专门补充“超时宽限期内再触发取消”的测试，防止二次取消跳过清理。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
