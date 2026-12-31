import type { SourceTeardown } from '../../types';

export default {
  id: 'deerflow-checkpoint-run-lease',
  repo: "bytedance/deer-flow",
  repoUrl: "https://github.com/bytedance/deer-flow",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "7a1c983582c979b87dbfda081437df8c8fe29186",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "DeerFlow 的检查点写完了，凭什么相信它属于当前运行？",
  subtitle: "拒绝退役 worker 的迟到写入，恢复时验证可追溯父链",
  domain: '会话与持久化',
  mechanisms: ['锁与租约', '检查点', '事务与回滚'],
  scenarios: ['并发写入冲突', '运行中断后继续'],
  difficulty: "专家",
  readMinutes: 5,
  oneLiner: "租约交接后，旧 worker 和新 worker 都握有同一个线程的检查点句柄。新 worker 写入完成后，仍需挡住旧 worker 的迟到写入。读取既有检查点时还要独立验证父链。",
  keyFindings: [
    "以持久运行记录验证写入归属。",
    "相同运行的快照和附属写入共享所有权检查。",
    "恢复使用的父节点须可定位，辅助时间估算可以降级。"
  ],
  sourceFiles: [
    {
      id: "pg",
      path: "backend/packages/harness/deerflow/runtime/checkpointer/run_owned_saver.py",
      symbol: "_postgres_writer",
      lines: [
        52,
        103
      ],
      role: "原子锁定和租约资格",
      commitSha: "7a1c983582c979b87dbfda081437df8c8fe29186"
    },
    {
      id: "write",
      path: "backend/packages/harness/deerflow/runtime/checkpointer/run_owned_saver.py",
      symbol: "aput_writes",
      lines: [
        120,
        136
      ],
      role: "快照与附属写入入口",
      commitSha: "7a1c983582c979b87dbfda081437df8c8fe29186"
    },
    {
      id: "takeover",
      path: "backend/tests/test_checkpoint_run_ownership.py",
      symbol: "before_ids",
      lines: [
        166,
        218
      ],
      role: "迟到写入与新快照保留",
      commitSha: "7a1c983582c979b87dbfda081437df8c8fe29186"
    },
    {
      id: "lineage",
      path: "backend/app/gateway/checkpoint_lineage.py",
      symbol: "parent_identity",
      lines: [
        326,
        376
      ],
      role: "父身份核对以及可选推断",
      commitSha: "23adc244c5c24f352355d97e68d6434da53eb0b8"
    },
    {
      id: "missing",
      path: "backend/tests/test_checkpoint_lineage.py",
      symbol: "pytest.raises",
      lines: [
        162,
        185
      ],
      role: "必需父节点与可选祖父节点对照",
      commitSha: "23adc244c5c24f352355d97e68d6434da53eb0b8"
    }
  ],
  sections: [
    {
      heading: "当前租约必须涵盖实际写入",
      body: [
        "恢复一个运行时，检查点写入装饰器把线程和受领的运行绑定。PostgreSQL 路径先锁住运行行，用 worker、运行实例、代数和实时租约判断资格，再通过同一事务连接写主快照或附属写入。测试先让新 owner 写出新头，然后让旧 owner 试写，旧 owner 抛异常，新头 ID、父 ID 和列表中的快照都保持一致。",
        "独立后端走写前所有权检查再委托 saver，底层没有共享 PostgreSQL 事务的锁定保证。恢复者领取成功后，PostgreSQL 路径仍持锁，直到其本次写入完成。"
      ],
      evidence: [
        "pg",
        "write",
        "takeover"
      ]
    },
    {
      heading: "父链缺口会怎样改变恢复选择",
      body: [
        "`23adc244` 的 Gateway 读取器处理已保存历史的另一个故障。指定的头即使能读，若它记录的直接父检查点消失，或父标识不匹配，继续自动选择便无法证明回到正确节点，读取入口拒绝。",
        "如果直接父节点完整，祖父用来确认带时长戳的父记录是否只是状态等价副本。祖父无法读取时，测试仍允许直接使用可定位的父节点。判断父链时应先区分哪段是恢复身份的证据，哪段只支撑附加推断。"
      ],
      evidence: [
        "lineage",
        "missing"
      ]
    }
  ],
  verification: {
    input: "交接租约后让旧 worker 继续写；另在读取侧移除直接父节点或只移除可选祖父节点。",
    assertion: "旧写入失败且新头仍在；缺直接父节点时报错，缺可选祖父节点时父恢复点仍可用。",
    result: "静态核对固定提交的实作与测试断言，未运行上游测试。",
    limit: "两道检查引用各自版本的源码。PostgreSQL 锁定结论适用于同库写入路径，其他 saver 的检查和实际持久化之间仍有间隔。"
  },
  invariants: [
    "退役 owner 不得改写新 owner 的头。",
    "缺少用于恢复的父节点时停止选择。"
  ],
  engineeringChecklist: [
    "接管者写成功后重放旧 owner 写入并检查头和父 ID。",
    "删除直接父节点与只删除可选祖父，分别断言读取路径。"
  ]
} satisfies SourceTeardown;
