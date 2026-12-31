import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agno-request-scoped-quota',
  repo: 'agno-agi/agno',
  repoUrl: 'https://github.com/agno-agi/agno',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'bc0f64c9e84938131fe824410630b5c8c4e8eac1',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'Agno 的公共请求返回以后，后台任务还可以消费原配额吗？',
  subtitle: 'ContextVar 可以被复制，配额对象的有效期限仍由原请求控制。',
  domain: '成本与预算',
  mechanisms: ['身份绑定', '数据隔离', '超时控制'],
  scenarios: ['控制调用成本', '限制操作权限'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '两个公共请求共用一个工具入口，各带自己的客户标识。再让其中一条请求派生任务，在 HTTP 应答之后才尝试扣配额。正确结果要同时保住请求隔离和请求过期。',
  keyFindings: [
    '公共工具帮助器从请求上下文取已绑定的限流器。',
    '嵌套与并行请求不会混淆客户身份。',
    '请求结束后，派生上下文仍能看见对象，但不能再拿到额度。',
  ],
  sourceFiles: [
    {
      id: 'lookup',
      path: 'libs/agno/agno/os/_public_context.py',
      symbol: '_request_limiter',
      lines: [14, 41],
      role: '区分未准入、已结束和有效上下文，引用共享对象。',
    },
    {
      id: 'admission',
      path: 'libs/agno/tests/unit/os/test_public_limits.py',
      symbol: 'test_public_helpers_require_admission_and_reject_overrides',
      lines: [26, 47],
      role: '禁止调用方覆盖身份，并区分从未准入和已失效。',
    },
    {
      id: 'outlive',
      path: 'libs/agno/tests/unit/os/test_public_limits.py',
      symbol: 'test_copied_context_expires_with_request',
      lines: [111, 152],
      role: '应答、异常、超时与取消之后的派生任务和上下文副本均失效。',
    },
    {
      id: 'isolate',
      path: 'libs/agno/tests/unit/os/test_public_limits.py',
      symbol: 'test_nested_and_concurrent_requests_restore_their_own_limits',
      lines: [155, 190],
      role: '并行请求 a/b 和外层请求各有正确身份与限流器。',
    },
  ],
  sections: [
    {
      heading: '工具用谁的限流器，由已准入请求决定',
      body: [
        '上游把公共请求 A、B 同时停在同一同步点，再分别调用反馈工具。两个调用传入 a 与 b；完成后外层继续用自己的限流器和身份。签名不接收调用者提供的身份或限流器覆盖字段，避免一个步骤替原请求挑新的扣费对象。',
      ],
      evidence: ['lookup', 'admission', 'isolate'],
    },
    {
      heading: '能复制上下文，不能延长有效期',
      body: [
        '后台任务复制的是 ContextVar 所持的同一可变请求对象。原请求清空 limiter，或者到达截止时间以后，即使副本仍存在也无法读取可用配额。它获得普通 RuntimeError，和从未准入公共入口的 NotPublicRequestError 不同。',
        '测试在成功返回、异常、超时和取消后才释放派生任务。无论从任务还是复制的上下文扣额度，都抛已失效异常。正常公共应答里，响应之后才运行的后台逻辑同样被拒绝。',
      ],
      evidence: ['lookup', 'outlive'],
    },
  ],
  verification: {
    input: '两并行公共子请求，各自携带 a/b；另在取出上下文副本后使原请求分别结束。',
    assertion: '内部配额调用依次收到正确的客户标识；原请求结束后两种副本都失效。',
    result: '仅静态核对固定实现和断言，未运行上游测试。',
    limit: '限流器为测试替身，未涉及生产数据库并发扣减或网络调用。',
  },
  invariants: [
    '公共配额从已经准入的当前请求取值。',
    '共享请求对象失效后，其复制上下文也不能恢复配额。',
  ],
  engineeringChecklist: [
    '在请求返回后放行一个继承上下文的工具任务，观察它是否仍能调用限流器。',
    '并行与嵌套都用不同身份，直接记录传入额度存储的 key。',
  ],
};

export default teardown;
