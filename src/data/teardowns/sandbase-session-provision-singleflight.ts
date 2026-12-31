import type { SourceTeardown } from '../../types';

export default {
  id: 'sandbase-session-provision-singleflight',
  repo: "sandbaseai/sandbase-harness",
  repoUrl: "https://github.com/sandbaseai/sandbase-harness",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "两个请求同时拿沙箱，Sandbase 会创建几个？",
  subtitle: "在供应商尚未返回时缓存本进程的申请",
  domain: '沙箱与运行环境',
  mechanisms: ['并发控制', '幂等与去重', '重试与退避'],
  scenarios: ['环境启动或退出', '并发写入冲突'],
  difficulty: "进阶",
  readMinutes: 5,
  oneLiner: "同一会话两路请求同时来，第一路还在等待供应商创建沙箱。只缓存已经创建的实例，两路都会发现没有沙箱并发起申请。",
  keyFindings: [
    "在途申请和已建实例分别记账。",
    "同会话请求合用当前创建。",
    "失败的共享承诺会清理。"
  ],
  sourceFiles: [
    {
      id: "provision",
      path: "src/core/session/sandbox-lifecycle.ts",
      symbol: "getOrProvision",
      lines: [
        151,
        174
      ],
      role: "缓存、在途登记和共享申请",
      commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36"
    },
    {
      id: "race",
      path: "tests/unit/concurrent-sandbox-provision.test.ts",
      symbol: "gives callers that arrive during a pass",
      lines: [
        62,
        88
      ],
      role: "挂起供应商时创建计数与对象一致性",
      commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36"
    },
    {
      id: "cleanup",
      path: "src/core/session/sandbox-lifecycle.ts",
      symbol: "this.provisioning.delete",
      lines: [
        151,
        165
      ],
      role: "失败后解除索引",
      commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36"
    },
    {
      id: "retry",
      path: "tests/unit/concurrent-sandbox-provision.test.ts",
      symbol: "does not answer a later caller",
      lines: [
        91,
        110
      ],
      role: "第一次失败，第二次真正重发",
      commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36"
    }
  ],
  sections: [
    {
      heading: "缓存已有实例和等待同一申请",
      body: [
        "`getOrProvision` 先检查已登记的会话实例，再找这个 session ID 对应的在途 Promise。两者都没有时，在遇到下一次异步等待前登记一份新申请。后来的调用复用同一次供应商创建与资源准备，直到成功后读到登记的真实实例。",
        "测试阻塞供应商返回，再进入第二个请求，两路仍只有一次创建。解开阻塞后，两路都拿到同一对象，会话缓存也指向该对象。该承诺来自同一个 lifecycle 对象内，在多进程分别运行会出现独立申请。"
      ],
      evidence: [
        "provision",
        "race"
      ]
    },
    {
      heading: "失败后解除共享，保留重试机会",
      body: [
        "无论申请成功还是抛错，finally 都会删除当前在途索引。还在共用原申请的调用者获得原结果，之后新来的调用看不到已经失败的 Promise，可以重新申请。",
        "测试第一回让供应商抛 backend unavailable，第二回正常返回；供应商累计收到两次，说明等待期间复用只作用于当前申请。"
      ],
      evidence: [
        "cleanup",
        "retry"
      ]
    }
  ],
  verification: {
    input: "第一回阻塞 provision，在返回前再进一个同会话请求；独立测试首次 provision 失败。",
    assertion: "并发时只创建一次并共享同一实例。失败以后开始新的申请并成功。",
    result: "静态核对固定提交的实现与测试断言，未运行上游测试。",
    limit: "本进程同一 lifecycle 对象的测试，没有覆盖不同 worker 共用供应商。"
  },
  invariants: [
    "同一 registry 内同一 session 的未完成申请只启动一次。",
    "失败后调用者仍可以重新申请。"
  ],
  engineeringChecklist: [
    "在 provider 返回前让第二路入场并检查创建次数。",
    "首轮强制失败，然后从另一调用者重新申请并核对返回对象。"
  ]
} satisfies SourceTeardown;
