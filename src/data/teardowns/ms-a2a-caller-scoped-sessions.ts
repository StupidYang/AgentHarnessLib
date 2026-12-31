import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'ms-a2a-caller-scoped-sessions',
  repo: 'microsoft/agent-framework',
  repoUrl: 'https://github.com/microsoft/agent-framework',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '34f494fe38a4babf82992335855d79e65e436898',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '两个来访者传同一个 A2A context，历史该恢复给谁',
  subtitle: 'Microsoft Agent Framework 的会话身份解析与保存锁',
  domain: '会话与持久化',
  mechanisms: ['身份绑定', '锁与租约', '取消传播'],
  scenarios: ['限制操作权限', '并发写入冲突'],
  difficulty: '专家',
  readMinutes: 4,
  oneLiner: '启用 A2A 会话存储后，客户端发来的 context 标识要经可信调用身份得到实际存储键，并在回合范围持有保存锁。',
  keyFindings: ['持久化默认关闭，开启后执行器要求部署提供会话键 resolver。', '存储加载、Agent 调用和保存都在同一把进程内会话锁中，取消保存时先让写入结算。'],
  sourceFiles: [
    {
      id: 'entry',
      path: 'python/packages/a2a/agent_framework_a2a/_a2a_executor.py',
      symbol: 'execute',
      lines: [266, 325],
      role: '解析受信上下文并串联加载、执行、保存',
    },
    {
      id: 'write',
      path: 'python/packages/a2a/agent_framework_a2a/_a2a_executor.py',
      symbol: '_save_session',
      lines: [35, 65],
      role: '按存储/事件循环/会话加锁及取消后的保存',
    },
    {
      id: 'trusted',
      path: 'python/packages/a2a/tests/a2a/test_session_persistence.py',
      symbol: '_session_id_resolver',
      lines: [119, 124],
      role: '服务端调用上下文测例 resolver',
    },
    {
      id: 'isolate',
      path: 'python/packages/a2a/tests/a2a/test_session_persistence.py',
      symbol: 'test_opt_in_session_store_isolates_callers_reusing_context_id',
      lines: [199, 237],
      role: '同 context 不同主体的历史对照',
    },
    {
      id: 'missing',
      path: 'python/packages/a2a/tests/a2a/test_session_persistence.py',
      symbol: 'test_missing_trusted_principal_fails_closed_without_storing_a_session',
      lines: [294, 318],
      role: '无认证主体失败',
    },
    {
      id: 'lock',
      path: 'python/packages/a2a/tests/a2a/test_session_persistence.py',
      symbol: 'test_overlapping_turns_for_one_session_are_serialized',
      lines: [366, 422],
      role: '同一会话并发顺序',
    },
    {
      id: 'cancelled-save',
      path: 'python/packages/a2a/tests/a2a/test_session_persistence.py',
      symbol: 'test_cancellation_during_save_keeps_same_session_locked',
      lines: [425, 485],
      role: '首轮保存被取消仍排空已发写入，次轮恢复完整历史',
    },
  ],
  sections: [
    {
      heading: '共享 context ID，谁也不会借到别人的会话',
      body: [
        'Alice 和 Bob 都提交同一个 `shared-context`。开持久化时执行器用 `resolver(context.call_context, task.context_id)` 确定存储键。测试的 resolver 读取服务端放入调用上下文的认证主体，把它与远程 context 组成内部键。Bob 第一次调用只收到自己的首条输入，Alice 再继续可以见到自己的历史。',
        '在该 resolver 下缺失认证主体时，A2A 任务失败，模型和会话写入次数都为零。SDK 默认不开会话存储，应用开启后要让可信中间件设置身份并让 resolver 覆盖正确的租户与主体范围。',
      ],
      evidence: ['entry', 'trusted', 'isolate', 'missing'],
    },
    {
      heading: '同一个内部会话的第二轮要等保存落定',
      body: [
        '同一存储和事件循环内，会话锁覆盖读取上一版、当前轮模型执行、写回。并发夹具先卡住第一轮响应，再发第二轮，释放后第二轮可以看见第一轮输入和回复。若外层在保存过程中取消，框架在锁内继续等待已发出的写，把取消在写结算后传回。',
        '锁按存储对象、事件循环和内部会话 ID 共享，覆盖同一进程的多个执行器。取消保存的测试先要求第二轮尚未进入模型，再放开第一轮写入；第一轮最终报告取消，第二轮仍恢复出第一轮的输入和回答。跨进程共享存储时要另外验证并发控制。',
      ],
      evidence: ['entry', 'write', 'lock', 'cancelled-save'],
    },
  ],
  verification: {
    input: '两个受信主体共用 context，缺认证主体尝试使用它；同主体再重叠执行两轮。',
    assertion: '历史按 resolver 范围恢复，缺主体未触发模型或写入，同一会话第二轮观察到前一轮已存内容。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核读主体冲突、缺失认证及两个执行器并发的夹具。',
    limit: '静态核对执行器和本地测试，未验证服务端身份中间件或多进程锁。',
  },
  invariants: ['会话存储以 resolver 的可信身份结果为键。'],
  engineeringChecklist: ['用同名 context 测试两个主体，核对每次模型请求里的具体历史。', '在加载、模型回包和保存阶段各做一次重叠或取消，检查会话最终版本。'],
};

export default teardown;
