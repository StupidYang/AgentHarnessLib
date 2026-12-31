import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-peer-wait-delivery-obligation',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "53a98a24b1dcc070676a59bef8b810dc7a660edc",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "平台须等联系人先发消息，一条没送出的回复怎样恢复？",
  subtitle: "将暂时没有发送资格写入交付账本，由匹配的入站消息唤醒",
  domain: '会话与持久化',
  mechanisms: ['状态机', '身份绑定', '版本校验'],
  scenarios: ['消息投递失败', '运行中断后继续'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "回复已经生成，但平台当前不允许机器人主动联系收件人。Hermes 保留这一条待送回复，等待具体联系人重新开通发送机会。若会话期间重建或删除，旧回复随之失去交付资格。",
  keyFindings: [
    "等待对端的交付记录排除在普通计时器恢复之外。",
    "重新允许发送后按平台、profile、聊天和会话有效性选取记录。",
    "长期保留的旧回复不应该误阻塞更新一轮的自动恢复。"
  ],
  sourceFiles: [
    {
      id: "retry",
      path: "gateway/delivery_ledger.py",
      symbol: "retry_not_before",
      lines: [
        160,
        180
      ],
      role: "排除 peer-wait 状态的时间型重试"
    },
    {
      id: "refuse",
      path: "gateway/delivery_ledger.py",
      symbol: "mark_refused",
      lines: [
        279,
        296
      ],
      role: "区分永久拒绝以及继续保留的发送失败"
    },
    {
      id: "claim",
      path: "gateway/delivery_ledger.py",
      symbol: "claim_after_peer_wrote",
      lines: [
        412,
        440
      ],
      role: "按对端、进程与作用域挑出最旧仍有效的一条"
    },
    {
      id: "resume",
      path: "gateway/delivery_ledger.py",
      symbol: "pending_resume_sessions",
      lines: [
        443,
        461
      ],
      role: "读入待交付记录筛选可恢复回合"
    },
    {
      id: "cases",
      path: "tests/gateway/test_delivery_peer_wait.py",
      symbol: "test_a_refused_reply_waits_for_its_own_peer_and_arrives_once",
      lines: [
        55,
        108
      ],
      role: "覆盖重启、另一 profile、会话 reset、老化及每次只补一条"
    }
  ],
  sections: [
    {
      heading: "为什么普通退避不解决这次拒收",
      body: [
        "普通临时错误可以等待后再请求，但需要对端先开口时，经过一小时也改变不了发送资格。Hermes 保留失败行和 `peer wait` 标识，计时型重试看到这个标识跳过。平台明确表示永久拒绝时则结成 abandoned。测试先后写入五条待送记录，一小时后的两种重试查询均返回空。"
      ],
      evidence: [
        "retry",
        "refuse",
        "cases"
      ]
    },
    {
      heading: "一条入站事件只释放对应回复",
      body: [
        "联系人发消息后，从同平台、当前 owner 印记和用户 profile 的候选中找聊天 ID 相同的等待项。剔除已过期、超过预算或会话不再有效的记录，超出每聊天额度时先舍弃最老积压，再从留下的等待项中领取最老的一条。调用时附迟到标记；没有领取的其它行不消耗尝试数。领取写回还核对所读版本、上次错误和尝试次数。重启夹具先重新关联旧进程记录，达到启动发送时机才把 `answer a` 发给 a，另一个 profile 的答案、其它聊天和 reset 后的旧记录没有一起发出去。"
      ],
      evidence: [
        "claim",
        "cases"
      ]
    },
    {
      heading: "恢复发送和重新生成分别取证",
      body: [
        "已经有了待送回复的当前回合，如果再自动运行一遍，就可能生成第二份答案。`pending_resume_sessions` 用当前会话的 turn 起点过滤等待回复，避免较老的 peer-wait 项挡住一个更新的中断回合。它是读取交付账本的路径，与联系人的入站唤醒是两个入口。"
      ],
      evidence: [
        "resume"
      ]
    }
  ],
  verification: {
    input: "假平台拒绝五个地址／profile 回复，再模拟重启、私聊重开、reset、删除和过期。",
    assertion: "计时重试为空，目标聊天 a 的一条旧答复被发一次，其它记录受各自会话资格限制。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "假网关与本地账本。未检查真实聊天平台的开通、命令识别和收件语义。"
  },
  invariants: [
    "等待对端的旧回复保留独立身份，普通重试时间点不会恢复它。",
    "入站唤醒应重新验证回复对应的会话生命周期。"
  ],
  engineeringChecklist: [
    "用两名联系人和两个 bot profile 构造拒收记录，只让其中一个匹配联系人普通发言。",
    "等待期间执行 reset，核对旧回复既不送到新会话，也不挡住新回合恢复。",
    "把发送失败断在领取后、发出前，记下每条剩余记录的尝试数变化。"
  ]
};

export default article;
