import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentscope-remote-command-cancel',
  repo: 'agentscope-ai/agentscope',
  repoUrl: 'https://github.com/agentscope-ai/agentscope',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'fceabffce4da2a9f709b0e3e3638daddc4bde0e1',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'AgentScope 本地协程取消后，OpenSandbox 里的远程命令会继续跑吗？',
  subtitle: '拆解 `_opensandbox_backend.py` 的有界远端中断：拿到 `command_id` 后捕获 `CancelledError` 发限时 interrupt，再原样向上重抛取消。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    'Python 协程被取消时，只是本地 `await` 退出了——远端 OpenSandbox 容器里的 shell 命令如果不主动发送中断请求，就会继续在后台悄悄跑完。AgentScope 在 `_opensandbox_backend.py` 中追踪远端命令 ID，在 `except asyncio.CancelledError` 里给远端 `interrupt` 留出最多 2 秒有界窗口，随后继续向外传播调用方的 `CancelledError`。',
  keyFindings: [
    '`_opensandbox_backend.py`（L30, L160-218）定义 `_INTERRUPT_TIMEOUT_SECONDS = 2.0`，当 `exec_shell()` 捕获 `asyncio.CancelledError` 且已获知远端命令 ID 时，在有界 deadline 内向远端发送 `commands.interrupt(execution_id)`，并保证最终向上传播的是调用方的 `CancelledError`。',
    '`tests/backend_opensandbox_test.py`（L307-332）用假 OpenSandbox 命令执行器对照两种场景：`test_cancel_interrupts_known_execution` 验证取消前或取消瞬间拿到命令 ID 时会准确调用远端 `interrupt` 并使本地任务呈 cancelled；`test_cancel_without_execution_id` 验证尚未拿到命令 ID 时不发无效 `interrupt`。',
    '该测试核验的是客户端调用远端 `interrupt` API 与本地退出行为，未验证真实容器内子进程树是否彻底退出。',
  ],
  sourceFiles: [
    {
      id: 'agentscope-opensandbox-cancel',
      path: 'src/agentscope/workspace/_opensandbox/_opensandbox_backend.py',
      symbol: '_INTERRUPT_TIMEOUT_SECONDS',
      lines: [160, 218],
      role: '在 `exec_shell` 捕获 `asyncio.CancelledError` 时，于 2 秒有界 deadline 内通知远端 OpenSandbox 中断已知命令，并确保向外传播原 `CancelledError`。',
    },
    {
      id: 'test-agentscope-opensandbox-cancel',
      path: 'tests/backend_opensandbox_test.py',
      symbol: 'test_cancel_interrupts_known_execution',
      lines: [307, 332],
      role: '对照已知命令 ID（触发远端 `interrupt`）与未知命令 ID（不发 `interrupt`）两种取消路径。',
    },
  ],
  diagramTitle: 'AgentScope 远程 OpenSandbox 命令取消：有界 2s 中断 + 保留本地 CancelledError',
  diagramCaption: '先看是否已拿到远端 execution_id；拿到则在 2 秒窗口内发 interrupt，最后原样重抛 CancelledError。',
  diagramSvg: `<svg viewBox="0 0 820 236" width="820" height="236" role="img" aria-label="AgentScope 远程 OpenSandbox 命令取消">
  <rect x="1" y="1" width="818" height="234" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="186" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="111" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">exec_shell 取消</text>
  <text x="111" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">捕获 CancelledError</text>
  <text x="111" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">检查是否已拿到</text>
  <text x="111" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">远端 execution_id</text>

  <path d="M208 62h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M208 130h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="240" y="24" width="562" height="62" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="46" font-size="12" font-weight="700" fill="var(--accent)">已拿到 execution_id → 2.0s 有界窗口发远端 interrupt</text>
  <text x="256" y="68" font-size="11.5" fill="var(--text-secondary)">调用 commands.interrupt(id)，超时或失败不吞取消，最终重抛原 CancelledError</text>

  <rect x="240" y="102" width="562" height="62" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="124" font-size="12" font-weight="700" fill="var(--accent)">尚未拿到 execution_id → 不发空中断，直接重抛 CancelledError</text>
  <text x="256" y="146" font-size="11.5" fill="var(--text-secondary)">避免向远端发送无效 ID 的 interrupt 请求</text>

  <rect x="18" y="180" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="203" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">单测核验的是客户端发出远端 interrupt 与本地取消传播，未验证真实容器进程状态。</text>
</svg>`,
  sections: [
    {
      heading: '为什么取消远程命令既要发 `interrupt`，又必须给它设死 2 秒上限',
      body: [
        '在本地协程被取消时，如果完全不管远端沙箱，容器里的编译或脚本会白白消耗 CPU 甚至改坏工作区；反过来，如果清理时无超时地 `await commands.interrupt(...)`，一旦沙箱网络失联，本地取消自己就会被挂死。',
        '`_opensandbox_backend.py` 把中断预算锁在 `_INTERRUPT_TIMEOUT_SECONDS = 2.0`：只要在取消前或取消窗口内拿到了远端执行 ID，就在有限 deadline 内发出 `interrupt` 并确保向外重抛调用方原本的 `asyncio.CancelledError`。`backend_opensandbox_test.py` 用假执行器对照了“拿到 ID”与“未拿到 ID”两种路径。',
      ],
      evidence: ['agentscope-opensandbox-cancel', 'test-agentscope-opensandbox-cancel'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `agentscope` 依赖运行 pytest，也未连接真实 OpenSandbox 容器验证信号传递；结论基于固定提交 `fceabffc` 源码与单测静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `fceabffc` 的 `_opensandbox_backend.py` 与 `backend_opensandbox_test.py`：假执行器分别模拟已拿到命令 ID 和未拿到命令 ID 时取消 `exec_shell`。',
    assertion:
      '已知 ID 时在有限窗口内调用 `commands.interrupt` 并传播 `CancelledError`；未知 ID 时不调用 `interrupt` 直接取消。',
    result:
      '本轮未在本地安装 `agentscope` 依赖运行 pytest；结论基于固定提交 `fceabffce4da2a9f709b0e3e3638daddc4bde0e1` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未验证真实容器内进程是否忽略 SIGINT 或留下孤儿后台子进程。',
    command:
      '在 agentscope 仓库安装测试依赖后运行：pytest -q tests/backend_opensandbox_test.py -k "cancel"',
  },
  invariants: [
    '本地协程取消且已知远端命令 ID 时，必须在有界超时（2.0s）内发送远端 `interrupt`，且最终仍向上传播原 `CancelledError`。',
    '尚未拿到远端命令 ID 时不得发出空/无效 `interrupt` 请求。',
  ],
  codeExcerpts: [
    {
      title: '有界远端中断并保持 CancelledError 传播',
      lang: 'python',
      code: `except asyncio.CancelledError:
    if execution_id is not None:
        await best_effort_interrupt(execution_id, timeout=_INTERRUPT_TIMEOUT_SECONDS)
    raise  # 始终传播调用方的 CancelledError`,
      caption: '本站伪代码，提炼 `_opensandbox_backend.py` 在取消路径上兼顾远端中断与本地快速退出的模式。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: 'fceabff',
      url: 'https://github.com/agentscope-ai/agentscope/commit/fceabffce4da2a9f709b0e3e3638daddc4bde0e1',
      change: '在 OpenSandbox 后端中为 `exec_shell` 取消路径加入 2 秒有界远端 `interrupt` 调用及对应单测。',
    },
  ],
  engineeringChecklist: [
    '封装远程命令执行工具时，把远端 `execution_id` 尽早回传给调用侧，并在 `CancelledError` 分支发限时 `interrupt`。',
    '远端中断失败或超时只能记日志，绝不能覆盖或吞掉调用方原本的 `CancelledError`。',
  ],
  relatedLessonIds: ['background-tasks', 'tools-and-mcp'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
