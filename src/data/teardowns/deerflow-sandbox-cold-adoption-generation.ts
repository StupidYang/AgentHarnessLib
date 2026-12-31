import type { SourceTeardown } from '../../types';

export default {
  id: 'deerflow-sandbox-cold-adoption-generation',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'sandbox',
  commitSha: '92f380b9e4401173f3a0f9bf431c9385091ceb7f',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '沙箱探活通过后，为什么接管时还要再读一次？',
  subtitle: '旧 owner 的清理、远端实例代次与新 owner 的本地安装',
  domain: '沙箱与运行环境',
  mechanisms: ['锁与租约', '版本校验', '资源回收'],
  scenarios: ['环境启动或退出', '并发写入冲突'],
  difficulty: '专家',
  readMinutes: 4,
  oneLiner: '新 Gateway 在冷启动时通过 provisioner 发现旧沙箱，探活成功。旧 Gateway 却可能已经决定删除同一个逻辑 ID。DeerFlow 先取得接管资格，再重新确认远端状态和持有者，最后才把 client 对本轮公开。',
  keyFindings: [
    "探活之后、接管之前，旧拥有者仍可能完成回收。",
    "接管后需要再次读取并续约，随后检查本进程的接管代次和正在销毁标志。",
    "探测期间出现迟到失败时，清理只释放本次接管的租约，不撤销已经超过它的新接管。"
  ],
  sourceFiles: [
    {
      id: 'handoff',
      path: 'backend/packages/harness/deerflow/community/aio_sandbox/aio_sandbox_provider.py',
      symbol: '_register_discovered_sandbox',
      lines: [
        2263,
        2307
      ],
      role: '探活、接管、后检查与续约顺序'
    },
    {
      id: 'races',
      path: 'backend/tests/test_sandbox_orphan_reconciliation.py',
      symbol: 'test_cold_handoff_protects_final_status_from_previous_owner',
      lines: [
        1723,
        1782
      ],
      role: '合成 provisioner 和旧 worker 竞态'
    },
    {
      id: 'assertions',
      path: 'backend/tests/test_sandbox_orphan_reconciliation.py',
      symbol: 'reap-before-take',
      lines: [
        1788,
        1822
      ],
      role: '断言删除与状态读取顺序、client 是否发布'
    },
    {
      id: 'epoch',
      path: 'backend/packages/harness/deerflow/community/aio_sandbox/aio_sandbox_provider.py',
      symbol: '_release_failed_discovery',
      lines: [
        2248,
        2261
      ],
      role: '失败回收防止清理新 acquire'
    },
    {
      id: 'install',
      path: 'backend/packages/harness/deerflow/community/aio_sandbox/aio_sandbox_provider.py',
      symbol: '_acquire_epoch',
      lines: [
        2308,
        2342
      ],
      role: '校验代次后安装 client 或收尾'
    },
    {
      id: 'replaced',
      path: 'backend/tests/test_sandbox_orphan_reconciliation.py',
      symbol: 'test_cold_handoff_reacquires_successor_before_next_renewal',
      lines: [
        1974,
        2019
      ],
      role: '同一逻辑键换 pod 后的后续读取'
    }
  ],
  sections: [
    {
      heading: '把探活与接管后的事实分开',
      body: [
        "冷路径在启动 client 之前检查本地销毁和线程绑定，再对发现的远端实例探活。旧 worker 的清理可能趁探活与 take 之间结束。新版因此先发布所有权，再执行 `recheck_discovered`，校验复用策略并要求此次租约仍能 renew。如果续约报告丢失，返回延迟恢复，避免重新拿租约后沿用上一次读取。",
        "回归让旧 worker 分别在 take 前和后来读取状态时尝试回收。前者真的删掉旧实例，记录序列为 status→probe→delete→take→status→presence，最后不会发布 client。后者发生在所有权已被新 worker 接手时，新 worker 成功接管，旧 worker 的 warm 记录还在，但不能完成这次删除。"
      ],
      evidence: [
        "handoff",
        "races",
        "assertions"
      ]
    },
    {
      heading: '验证通过后，写入本地缓存仍要防迟到',
      body: [
        "新 owner 读取状态期间，还可能有同进程的另一次 acquire，或本地 teardown 先占下处理权。安装 client 的临界区因此重新查 `acquire_epoch` 和销毁标志。安装失败会关闭本次 client，只在没有新 acquire、原 epoch 仍匹配时尝试释放自己的租约。",
        "另一个夹具保留逻辑 ID，把容器 ID 和服务绑定的 Pod UID 从 pod-a 换成 pod-b。旧实例收到续约检查或迟到的故障报告后，不再向新请求提供 client，在途操作仍能退出。随后重新 acquire 才接手新实例，文件下载发送到 successor.test。"
      ],
      evidence: [
        "epoch",
        "install",
        "replaced"
      ]
    }
  ],
  verification: {
    input: '让两个假 Gateway 持不同租约并共用一个 provisioner 夹具，在探活和 take 之间回收，以及在 take 之后模拟本地或异进程接管。',
    assertion: '所有权和 active client 与测试的竞态相符。被更高代次替代的清理只关闭自己的 client，后续文件读请求落在 successor。',
    result: '静态核对固定提交的实现与测试断言，未运行上游测试。',
    limit: '只用假所有权存储与拦截 HTTP 的测试，未验证真实 Kubernetes、Redis 或远程沙箱回收。',
    command: 'uv run pytest tests/test_sandbox_orphan_reconciliation.py -k \'cold_handoff_protects or cold_handoff_reacquires\''
  },
  invariants: [
    "安装远端冷发现 client 前，所有权须仍可续约且本地接管代次匹配。",
    "失败的发现路径不能释放另一个接管者刚发布的所有权。"
  ],
  engineeringChecklist: [
    "在 take 与状态后读之间加障碍，记录 provisioner 的 status、delete 和 presence 顺序。",
    "复用逻辑 ID 并交换 pod UID，比较并记录最后一次业务请求命中的地址。"
  ]
} satisfies SourceTeardown;
