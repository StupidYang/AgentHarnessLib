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
  title: 'AgentScope 取消命令时，本地进程组和远端执行 ID 各能保证什么？',
  subtitle: '比较 POSIX 进程组、Windows 清理路径与 OpenSandbox 远端中断',
  domain: '沙箱与运行环境',
  mechanisms: ['取消传播', '资源回收', '超时控制'],
  scenarios: ['用户中途打断', '环境启动或退出'],
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '取消等待后，命令可能仍在执行。本地要跟踪子进程与管道，远程要先拿到可中断的执行标识。',
  keyFindings: ['管道读完不能证明整个进程组已退出。', '中断请求有等待预算，发出请求不代表已确认远端退出。', 'Windows 清理逻辑随提交变化，不能复用 POSIX 断言。'],
  sourceFiles: [
    {
      id: 'agentscope-local-kill-tree-v1',
      path: 'src/agentscope/tool/_builtin/_backend.py',
      symbol: '_terminate_process_tree',
      lines: [1052, 1110],
      role: '0b5210de 的进程组信号与 Windows 树清理路径',
    },
    {
      id: 'agentscope-local-kill-tree-v2',
      commitSha: 'c55a073d408dac0389da6b1656ca293c291ae202',
      path: 'src/agentscope/tool/_builtin/_backend.py',
      symbol: '_terminate_process_tree',
      lines: [1006, 1060],
      role: 'c55a073d 的宽限时间分配与不同平台分支',
    },
    {
      id: 'test-agentscope-local-cancel',
      commitSha: 'c55a073d408dac0389da6b1656ca293c291ae202',
      path: 'tests/backend_local_test.py',
      symbol: 'test_cancel_during_timeout_still_kills_process',
      lines: [602, 730],
      role: '对照父子进程超时返回、重定向子进程关停宽限、取消停止、超时排空输出以及超时中途取消仍杀进程。',
    },
    {
      id: 'agentscope-opensandbox-cancel',
      path: 'src/agentscope/workspace/_opensandbox/_opensandbox_backend.py',
      symbol: '_INTERRUPT_TIMEOUT_SECONDS',
      lines: [160, 218],
      role: '在 `exec_shell` 捕获 `asyncio.CancelledError` 时，于 2 秒有界 deadline 内通知远端 OpenSandbox 中断已知命令，并确保向外传播原 `CancelledError`。',
      commitSha: 'fceabffce4da2a9f709b0e3e3638daddc4bde0e1',
    },
    {
      id: 'test-agentscope-opensandbox-cancel',
      path: 'tests/backend_opensandbox_test.py',
      symbol: 'test_cancel_interrupts_known_execution',
      lines: [307, 332],
      role: '对照已知命令 ID（触发远端 `interrupt`）与未知命令 ID（不发 `interrupt`）两种取消路径。',
      commitSha: 'fceabffce4da2a9f709b0e3e3638daddc4bde0e1',
    },
  ],
  sections: [
    {
      heading: '为什么外层 shell 已退出，调用还没返回？',
      body: [
        '一个 shell 启动 sleep 后，子进程也持有输出管道。只结束 shell，读取端可能一直等到子进程关闭管道。在提交 `c55a073d` 的 POSIX 路径中，清理函数向进程组发出 SIGTERM，等待退出并排空输出，宽限期结束后再检查进程组，必要时发送 SIGKILL。',
        '测试还专门安排一个把输出重定向的子进程，让它在退出前写下清理标记。即使管道提前结束，子进程也要有机会完成清理。另一条测试在超时处理期间再次取消，并检查目标进程是否还存在。',
      ],
      evidence: ['agentscope-local-kill-tree-v2', 'test-agentscope-local-cancel'],
    },
    {
      heading: '同一个函数，在 Windows 上做了什么？',
      body: [
        '不要按提交哈希的排列推断演进顺序。`c55a073d` 的 Windows 分支只结束当前进程，`0b5210de` 则调用 `_kill_windows_tree`，在根进程还活着时尝试清理进程树。上面的 POSIX 用例不能证明两个 Windows 分支都能清掉所有后代。',
      ],
      evidence: ['agentscope-local-kill-tree-v1', 'agentscope-local-kill-tree-v2'],
    },
    {
      heading: '远程连接断开，能否知道命令已经停了？',
      body: [
        '另看 `fceabffc` 的 OpenSandbox 后端。收到取消时，如果已拿到执行 ID，客户端尝试 `commands.interrupt`，给清理过程设置截止时间。中断请求失败会留下日志，调用者收到的仍然是取消异常。',
        '若取消发生在 ID 返回之前，客户端连指定哪一次执行都做不到。对有写入效果的任务，恢复前应查询远端状态或检查目标文件，不能只凭本地取消就重新提交。',
      ],
      evidence: ['agentscope-opensandbox-cancel', 'test-agentscope-opensandbox-cancel'],
    },
  ],
  verification: {
    input: 'shell 派生持有管道的子进程；远端命令分别在执行 ID 已知和未知时取消。',
    assertion: '本地用例检查收尾标记及进程存活，远程夹具仅在已取得目标 ID 时请求中断。',
    result: '对照 0b5210de、c55a073d 的本地处理和 fceabffc 的远端模拟执行器。远端测试只验证中断请求。',
    limit: '本次未运行上游测试。未运行真实 Windows 进程树或远端沙箱。',
  },
  invariants: ['取消等待不等于撤销已经产生的外部效果。'],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: '0b5210d / c55a073',
      url: 'https://github.com/agentscope-ai/agentscope/commit/c55a073d408dac0389da6b1656ca293c291ae202',
      change: '【T-235 首次建立】拆解 AgentScope 本地命令后端两次修复的进程树级联终止与超时中途取消覆盖（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '并稿 agentscope-remote-command-cancel',
      url: 'https://github.com/agentscope-ai/agentscope/commit/fceabffce4da2a9f709b0e3e3638daddc4bde0e1',
      change: '与本地取消合并，作为“收到取消是否等于进程结束”的远端对照。',
    },
    {
      date: '2026.12.24',
      ref: '审校 0b5210de',
      url: 'https://github.com/agentscope-ai/agentscope/commit/0b5210dea0f7edc3af549a16e63286fe26dfa899',
      change: '本地两个版本的 Windows 清理行为不同，远端测试只验证中断请求。',
    },
  ],
  engineeringChecklist: ['在等待本地子进程退出时取消，再对比远端执行 ID 到手前后的取消。', '本地检查退出标记和进程是否仍在，远端检查 interrupt 的参数与次数。'],
  relatedLessonIds: ['tools-and-mcp', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
  diagramTitle: '取消发生时，后端能定位到谁？',
  diagramCaption: '每种清理路径的证据不同。远端执行 ID 是指定中断目标的前提。',
  diagramSvg: `<svg viewBox="0 0 820 304" width="820" height="304" role="img" aria-label="取消发生时，后端能定位到谁？">
<rect x="1" y="1" width="818" height="302" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
<text x="26" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">后端与版本</text>
<text x="299" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">可用的控制对象</text>
<text x="551" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">发起的清理</text>
<path d="M16 48H804" stroke="var(--border)" />
<text x="26" y="79" font-size="15" font-weight="500" fill="var(--text)">POSIX · c55a073d</text>
<text x="299" y="79" font-size="15" font-weight="500" fill="var(--text)">进程组</text>
<text x="551" y="79" font-size="15" font-weight="650" fill="var(--accent)">先请求退出，再强制结束</text>
<path d="M16 96H804" stroke="var(--border)" />
<text x="26" y="127" font-size="15" font-weight="500" fill="var(--text)">Windows · c55a073d</text>
<text x="299" y="127" font-size="15" font-weight="500" fill="var(--text)">当前进程</text>
<text x="551" y="127" font-size="15" font-weight="650" fill="var(--accent)">结束当前进程</text>
<path d="M16 144H804" stroke="var(--border)" />
<text x="26" y="175" font-size="15" font-weight="500" fill="var(--text)">Windows · 0b5210de</text>
<text x="299" y="175" font-size="15" font-weight="500" fill="var(--text)">根进程仍在</text>
<text x="551" y="175" font-size="15" font-weight="650" fill="var(--accent)">尝试清理进程树</text>
<path d="M16 192H804" stroke="var(--border)" />
<text x="26" y="223" font-size="15" font-weight="500" fill="var(--text)">OpenSandbox · fceabffc</text>
<text x="299" y="223" font-size="15" font-weight="500" fill="var(--text)">有执行 ID</text>
<text x="551" y="223" font-size="15" font-weight="650" fill="var(--accent)">限时请求远端中断</text>
<path d="M16 240H804" stroke="var(--border)" />
<text x="26" y="271" font-size="15" font-weight="500" fill="var(--text)">OpenSandbox · fceabffc</text>
<text x="299" y="271" font-size="15" font-weight="500" fill="var(--text)">没有执行 ID</text>
<text x="551" y="271" font-size="15" font-weight="650" fill="var(--accent)">无法指定中断目标</text>
</svg>`,
};

export default teardown;
