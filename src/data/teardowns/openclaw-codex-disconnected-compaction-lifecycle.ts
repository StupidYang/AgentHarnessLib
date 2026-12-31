import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-codex-disconnected-compaction-lifecycle',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'compaction',
  commitSha: 'f8fbf3ffc7870a518663278e5b0e8a72bd5eb888',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'OpenClaw 的 CLI 压缩失败后，谁还持有会话',
  subtitle: '失败结果、线程互斥和后端维护归属可以分别结算',
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '资源回收', '身份绑定'],
  scenarios: ['上下文超长', '并发写入冲突'],
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '断连足以让压缩调用失败，原进程仍可能操作其 Codex 线程。另一个失败入口则要记住实际使用过的 CLI 后端，让后续维护交给它。',
  keyFindings: [
    '原生压缩完成要求同线程的压缩条目与终结回合都对得上。',
    '调用结束可以先于进程退出，线程修改队列在退出前仍保持互斥。',
    '清掉获胜模型后，单独保留的 CLI 后端身份仍可以交给其压缩维护。',
  ],
  sourceFiles: [
    {
      id: 'watch',
      path: 'extensions/codex/src/app-server/compact-lifecycle.ts',
      symbol: 'retireUnconfirmed',
      lines: [178, 217],
      role: '压缩成功通知与断连处理',
    },
    {
      id: 'thread-test',
      path: 'extensions/codex/src/app-server/compact.client-ownership.test.ts',
      symbol: 'ends an unanswered compaction but holds its thread',
      lines: [526, 570],
      role: '压缩先失败，队列等退出',
    },
    {
      id: 'backend-id',
      commitSha: '60285a0f2f4db0371860d47c330624cc8d197ce3',
      path: 'src/agents/cli-runner/cli-run-settlement.ts',
      symbol: 'buildCliExecutionMetadata',
      lines: [358, 377],
      role: 'CLI 运行携带实际 backend ID',
    },
    {
      id: 'backend-test',
      commitSha: '60285a0f2f4db0371860d47c330624cc8d197ce3',
      path: 'src/agents/agent-command.compaction-rotation.test.ts',
      symbol: 'keeps the CLI backend as compaction owner',
      lines: [925, 956],
      role: '清 winner 后维护仍指向 Claude CLI',
    },
  ],
  sections: [
    {
      heading: '连接关闭后，压缩请求可以结束，线程要等退出',
      body: [
        'f8fbf3ff 的 Codex app-server 以同一个压缩 item 和回合的终结通知钉住成功。如果应用客户端先关闭，监听器走未确认退出处理，向等待方返回压缩失败。',
        '回归明确让 closeAndWait 返回 exited=false。压缩调用已报告失败时，同一线程后续修改仍等在队列里；测试等到原进程发出退出，才观察到其进入。否则双写风险来自前一进程仍在活动。',
      ],
      evidence: [
        'watch',
        'thread-test',
      ],
    },
    {
      heading: '失败清掉 winner 后仍要知道哪个后端做维护',
      body: [
        '60285a0f 从另一个入口检验身份保留。CLI 回合可以产生部分内容又以 incomplete_turn 结束，结果清掉 winner，但追踪数据仍携带 cliBackendId。测试给一个失败的 claude-cli 夹具，命令选择的 provider 是 openai，后续压缩生命周期调用仍把 claude-cli 单独传进去。',
        '这个断言证明维护入口拿到了正确的实际后端身份。上一节的 Codex 测试证明线程锁应何时交还，两份用例各自检查一种所有权。',
      ],
      evidence: [
        'backend-id',
        'backend-test',
      ],
    },
  ],
  verification: {
    input: 'Codex 压缩开始后关闭连接但延迟进程退出，另构造 Claude CLI 回合失败后清除 winner。',
    assertion: '压缩先失败且线程后续操作等退出。第二条链路仍把 claude-cli 作为维护后端。',
    result: '静态比对实现与两个固定版本的断言。',
    limit: '未启动真实 app-server 或 Claude CLI，也未把独立快照串成一条集成用例。',
  },
  invariants: [
    '客户端控制流结束与下层进程退出是各自可观察的事件。',
    '实际后端身份可在失败结算之后供维护使用。',
  ],
  engineeringChecklist: [
    '把退出回执延迟到压缩调用结束后，观察第二次线程修改是否被挡住。',
    '分别断言命令 provider 与维护使用的 CLI backend ID。',
  ],
  evolutionLog: [
    {
      date: '2026.12.31',
      ref: '60285a0f',
      url: 'https://github.com/openclaw/openclaw/commit/60285a0f2f4db0371860d47c330624cc8d197ce3',
      change: '将失败 CLI 回合的实际后端身份继续传给压缩生命周期。',
    },
  ],
};

export default teardown;
