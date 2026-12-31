import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'opensandbox-destroyed-pool-idle-acquire',
  repo: 'opensandbox-group/OpenSandbox',
  repoUrl: 'https://github.com/opensandbox-group/OpenSandbox',
  language: 'TypeScript',
  subsystem: 'sandbox',
  commitSha: 'aed5674e54b69431a1d4acd36071e13b1c643881',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '空闲沙箱已从池中取出，为什么还不能立即交给调用方？',
  subtitle: '在健康探测与续租之后再确认共享命名空间',
  domain: '沙箱与运行环境',
  mechanisms: ['锁与租约', '版本校验', '资源回收'],
  scenarios: ['环境启动或退出', '并发写入冲突'],
  difficulty: '专家',
  readMinutes: 7,
  oneLiner: '请求从空闲列表领走一个沙箱，开始做健康探测。另一个 pool manager 在这时销毁池，批量清理看不见已经出队的实例。即使这个实例很健康，调用方也需要池仍然承认本次领取。',
  keyFindings: [
    '取走 idle 后，该沙箱转由这条 acquire 路径负责清理。',
    '健康检查与续租完成后再严格读取共享 destroy 状态，同时验证本地运行 generation。',
    '池被销毁或状态存储无法确认，两种例子均拒绝交付并清理一次。',
  ],
  sourceFiles: [
    {
      id: 'take-idle',
      path: 'sdks/sandbox/javascript/src/pool.ts',
      symbol: 'tryTakeIdleWithMinTtl',
      lines: [410, 464],
      role: '从可取得的闲置列表转成待交付的本地资源',
    },
    {
      id: 'handoff-gate',
      path: 'sdks/sandbox/javascript/src/pool.ts',
      symbol: 'ensurePoolNamespaceActive',
      lines: [482, 494],
      role: '续租后严格检查，失败时承担清理',
    },
    {
      id: 'pool-identity',
      path: 'sdks/sandbox/javascript/src/pool.ts',
      symbol: 'ensureAcquireStillRunning',
      lines: [1048, 1092],
      role: '区分本地 generation、共享销毁及允许直接创建的前置检查',
    },
    {
      id: 'destroy-test',
      path: 'sdks/sandbox/javascript/tests/pool.test.mjs',
      symbol: 'pool acquire does not hand out an idle sandbox',
      lines: [627, 651],
      role: '健康期间改共享状态，比较拒绝类型与 kill 次数',
    },
  ],
  sections: [
    {
      heading: '从空闲列表取出之后仍需重查池状态',
      body: [
        'acquire 先检查本地 pool 是否 running，获取当前 generation，再从共享 store 取出 idle。建立连接、健康检查和续租都可能让出执行。如果另一方正好销毁共享 namespace，已取出的 ID 不再随原 idle 列表被扫描。于是交付前走严格的 ensurePoolNamespaceActive，最后检查当前 generation 是否仍与开始相同。',
        '严格读共享状态的分支没有初始检查时的 direct-create 容错。它只接受 ACTIVE。如果确认销毁，抛 PoolDestroyedException；若存储无法返回状态，保留不可用错误。失败分支 kill 并 close 该沙箱后退出。源码把复查放在 renew 之后以缩短窗口，复查以后另一次销毁仍可能发生。',
      ],
      evidence: [
        'take-idle',
        'handoff-gate',
        'pool-identity',
      ],
    },
    {
      heading: '用成功的 ping 暴露第三方销毁',
      body: [
        '两份 fixture 在 idle-1 的 ping 执行时变更共享状态：一份在内存 store 上调用 beginDestroy，让池离开 ACTIVE，另一份令 getDestroyState 抛错。ping 又都返回 true，让取得连接与健康检查无法帮忙挡住错误。断言 acquire 拒绝，且针对 idle-1 只记录一次 kill。测试没有让另一个进程真的终止 sandbox。',
      ],
      evidence: [
        'destroy-test',
      ],
    },
  ],
  verification: {
    input: '取得 idle 后在 ping 内启动销毁或使 destroy 状态读失败，ping 本身成功。',
    assertion: '两份 acquire 都拒绝，当前 idle ID 分别被尝试 kill 一次。',
    result: '仅静态核对固定版和模拟 pool 回归，未运行上游测试。',
    limit: '没有提供原子交付事务，未测读 ACTIVE 后紧接另一个 manager 销毁。',
  },
  invariants: [
    '共享状态可确认且本地运行代仍匹配才可交付旧 idle。',
    '已出队的资源由 acquire 失败分支主动清理。',
  ],
  engineeringChecklist: [
    '把销毁放在 check health 与最终共享状态读之间，检查错误、kill 次数和没有交出句柄。',
    '让 store 在取到 idle 后不可用，单独检查初次 fallback 策略是否被错误复用。',
  ],
};

export default article;
