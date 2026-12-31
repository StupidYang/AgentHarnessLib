import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'openai-agents-codex-thread-startup-serialization',
  repo: "openai/openai-agents-python",
  repoUrl: "https://github.com/openai/openai-agents-python",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "cf2805e78c072b1deb1649277b6666cc79456544",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Agents SDK 怎样判断实验性 Codex 线程可复用",
  subtitle: "首轮未拿到线程 ID 时拒绝并发续用，另看进程停止后的读管道",
  domain: '会话与持久化',
  mechanisms: ['并发控制', '身份绑定', '资源回收'],
  scenarios: ['并发写入冲突', '环境启动或退出'],
  difficulty: "专家",
  readMinutes: 6,
  oneLiner: "同一个实验性 Codex 工具的两个调用并发到达。第一个已经建立 Thread 对象，但 CLI 还没发来 thread.started；第二个不能继续使用一个尚未确定的线程。",
  keyFindings: [
    "同一工具实例先在闭包里保存 Thread，再等待启动；并发调用看到空 ID 会立即收到可重试错误。",
    "第一个调用失败或取消且仍无 ID 时释放占位，成功后显式换 ID 会被拒绝。",
    "另一提交说明 CLI 退出与输出管道结束的差别。取消要让读者走完已有输出。"
  ],
  sourceFiles: [
    {
      id: "e-1-1",
      path: "src/agents/extensions/experimental/codex/codex_tool.py",
      symbol: "_on_invoke_tool",
      lines: [
        370,
        449
      ],
      role: "等待流启动前先保存 Thread，最后只清掉仍属于本调用的无 ID 占位"
    },
    {
      id: "e-1-2",
      path: "src/agents/extensions/experimental/codex/codex_tool.py",
      symbol: "_get_or_create_persisted_thread",
      lines: [
        1054,
        1071
      ],
      role: "线程尚无 ID 时拒绝复用，已有 ID 时拒绝不匹配的显式请求"
    },
    {
      id: "e-1-3",
      path: "tests/extensions/experiemental/codex/test_codex_tool.py",
      symbol: "test_codex_tool_persisted_thread_startup",
      lines: [
        719,
        775
      ],
      role: "断言首建中两次重入都未派发，并比较成功、失败和取消的后续线程 ID"
    },
    {
      id: "e-2-1",
      path: "src/agents/extensions/experimental/codex/exec.py",
      commitSha: "424a7efc1ead992ef1aad310cdf326a8e222bdad",
      symbol: "_watch_signal",
      lines: [
        147,
        176
      ],
      role: "收到停止信号后等待退场，用 drain 保留已有输出再断开继承管道"
    },
    {
      id: "e-2-2",
      path: "tests/extensions/experiemental/codex/test_codex_exec_thread.py",
      commitSha: "424a7efc1ead992ef1aad310cdf326a8e222bdad",
      symbol: "test_late_signal_releases_inherited_stderr_after_codex_exit",
      lines: [
        802,
        846
      ],
      role: "确认 CLI 退出后迟到的信号释放 stderr，并保留退出码和原诊断"
    },
    {
      id: "e-2-3",
      path: "tests/extensions/experiemental/codex/test_codex_exec_thread.py",
      commitSha: "424a7efc1ead992ef1aad310cdf326a8e222bdad",
      symbol: "test_late_signal_preserves_queued_codex_event",
      lines: [
        850,
        899
      ],
      role: "模拟信号后暂停 stdout，断言关闭管道前排队的 turn.started 仍可读取"
    }
  ],
  sections: [
    {
      heading: "对象占位先于线程发布",
      body: [
        "第一个调用在等待 run_streamed 之前同步保存 Thread。第二个调用显式请求 other，或省略 thread ID，都会在对象已有但 ID 未发布时失败。回归此刻只记录到一次启动请求，说明两次重入都未触发第二个进程请求。",
        "放行成功后，显式请求 other 仍被拒，未指定 ID 的下一轮沿用 first。若先发调用改为报错或取消且从未获得 ID，只有原占位的持有者会清掉它，随后可以显式恢复 other，后续隐式调用也继续用 other。"
      ],
      evidence: [
        "e-1-1",
        "e-1-2",
        "e-1-3"
      ]
    },
    {
      heading: "exec 取消的独立资源边界",
      body: [
        "另一个提交只处理进程输出。CLI 的 returncode 已有值时，继承管道的后代仍可能让读操作等不到 EOF。停止监听等待 returncode 出现，再用 drain=True 断开管道。夹具先读到 thread.started，随后等待已退出的进程仍卡着的 stderr；发停止信号后读到原始退出码 7 和诊断。另一夹具刻意让 stdout 暂停读取，取消关闭后仍能取出已排队的 turn.started。"
      ],
      evidence: [
        "e-2-1",
        "e-2-2",
        "e-2-3"
      ]
    }
  ],
  verification: {
    input: "首轮阻塞后并发访问共享工具，另模拟退出后仍持有管道。",
    assertion: "首次启动只发一次，首轮成功后拒绝换 ID，失败或取消且无 ID 可重新选择。晚信号释放管道并保留已排队事件。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "两个固定提交分别验证线程对象和进程管道。未实际运行 Codex CLI。"
  },
  invariants: [
    "共享 Thread 对象必须先有 ID，后到请求才可以复用。",
    "与进程退出相关的管道清理要先允许读取已有输出。"
  ],
  engineeringChecklist: [
    "把首轮窗口卡在创建对象与收到 `thread.started` 之间，分别发隐式和显式重入。",
    "子进程报退出后人为保留一条继承管道，核查晚取消与已有缓冲事件。"
  ]
};

export default article;
