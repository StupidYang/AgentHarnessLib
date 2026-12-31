import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-background-fold-once',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "c1fd8fa5a7991c77351be28a0ae7a082ff191957",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "后台结果回到旧会话，前一段回答会跟着折叠吗？",
  subtitle: "每段工作按回合收据分隔，过期进程列表不再决定当前归属",
  domain: '会话与持久化',
  mechanisms: ['身份绑定', '版本校验', '幂等与去重'],
  scenarios: ['历史重复或丢失', '消息投递失败'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "用户已看到回答 A。委派结果随后回到会话并唤醒回答 B。如果桌面把 A、后台送达和 B 当成一个回合折叠，A 的正文可能被挤进工具明细。",
  keyFindings: [
    "后台送达、隐藏提示和已结算回复的行 ID 都能定义新的工作段。",
    "活跃的答复保留逐段输出，安静的段落才计算各自工作折叠。",
    "会话换绑时，迟到的旧进程查询不能重新发布过时项目。"
  ],
  sourceFiles: [
    {
      id: "fold",
      path: "apps/desktop/src/components/assistant-ui/thread/response-group.tsx",
      symbol: "responseTurnWorkFoldSignature",
      lines: [
        329,
        381
      ],
      role: "逐回复和后台送达拆工作段，对结算回执单独开边界"
    },
    {
      id: "fold-check",
      path: "apps/desktop/src/components/assistant-ui/thread/response-group-background-fold.test.ts",
      symbol: "respects a settled turn receipt",
      lines: [
        46,
        82
      ],
      role: "漏开始帧、多个连续投递和前一回答保持可见"
    },
    {
      id: "reconcile",
      commitSha: "4ecf7e2ca71c42b04c9e88ae0c9ee1b09d1dba74",
      path: "apps/desktop/src/store/composer-status.ts",
      symbol: "reconcileBackgroundProcesses",
      lines: [
        611,
        645
      ],
      role: "将快照同序列检查后才替换进程列表"
    },
    {
      id: "late",
      commitSha: "4ecf7e2ca71c42b04c9e88ae0c9ee1b09d1dba74",
      path: "apps/desktop/src/store/composer-status.test.ts",
      symbol: "rejects a late peer read even if no row changed",
      lines: [
        446,
        467
      ],
      role: "同一持久会话换绑后旧列表晚到的反例"
    }
  ],
  sections: [
    {
      heading: "什么样的事件能开启下一段",
      body: [
        "后台委派完成或进程通知属于同一个展示区，但它唤醒的是另一轮工具活动。实现按送达消息开启新段，也看回复附带的 `turnRowIds` 确认一个工作段已经结算，即便 UI 没收到随后的开始事件。每段单独算折叠边界。在 `思考、调用、A` 与 `思考、调用、思考、B` 之间加委派结果，夹具的折叠位置是 1 与 2，A 和 B 都留在各自可见文本中。叠加两个连续送达时，中间缺少实际工作行的空段不算。"
      ],
      evidence: [
        "fold",
        "fold-check"
      ]
    },
    {
      heading: "旧通知来源于哪一个会话绑定",
      body: [
        "另一版桌面同步把后台列表按进程序号和运行会话记录，旧的读取不能覆盖较新的快照。夹具让同一持久会话先绑定原运行时，再由 replacement 完成一次快照。原运行时迟到的列表带着 `finished`，但最终 replacement 只有 `live`，旧列表也没有取回 `finished`。这个分支解决的是展示和通知归属，正文折叠的判断来自前一版的回复收据。"
      ],
      evidence: [
        "reconcile",
        "late"
      ]
    }
  ],
  verification: {
    input: "回执在而没有开始事件，以及 A/B 之间连续加入后台送达。另让同一持久会话换绑后旧查询晚到。",
    assertion: "每段折叠只到各自最后一段工作，旧列表不能把过时任务带进新绑定。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "夹具只验证桌面折叠和列表状态，未证明后端模型确实只总结过一次。"
  },
  invariants: [
    "后台投递不吞掉送达之前的已写答案。",
    "先判断快照是否仍属于当前会话，再发布状态。"
  ],
  engineeringChecklist: [
    "在快照交界处同时注入完成收据和下一回合工具事件。",
    "让两个会话绑定引用同一保存 ID，故意改变网络请求返回顺序。",
    "比较最终 UI 列表、折叠边界和实际模型调用，分别核三项。"
  ]
};

export default article;
