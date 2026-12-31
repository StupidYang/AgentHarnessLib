import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jcode-inbox-queued-clearance-recheck',
  repo: "1jehuang/jcode",
  repoUrl: "https://github.com/1jehuang/jcode",
  language: "Rust",
  subsystem: "runtime-protocol",
  commitSha: "684df3f62d04af1dd5dc7f2a52da4000ea928dbc",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "手机消息入队时已通过检查，轮到执行前还要再查吗？",
  subtitle: "从手机端的 202 回执追到中继检查与模型请求",
  domain: '权限与审批',
  mechanisms: ['队列调度', '超时控制', '重试与退避'],
  scenarios: ['限制操作权限', '消息投递失败'],
  difficulty: "进阶",
  readMinutes: 5,
  oneLiner: "第一轮仍持有会话，第二条手机消息成功入队并通过一次 relay 检查。如果在排队期间，电脑端又有一项工作等待投递，jcode 如何阻止手机消息抢先启动下一轮？",
  keyFindings: [
    "入队成功只提供可追踪的行，首次通过记录有时间戳。",
    "等待前序 owner 或 handoff 后可能再次查询 relay，短期通过也不能替该轮授权。",
    "第二次拒绝保留原会话版本、发 blocked，并不再启动模型。"
  ],
  sourceFiles: [
    {
      id: "enqueue",
      path: "crates/jcode-serverless/src/gateway/continuity/inbox/dispatch.rs",
      symbol: "record_clearance",
      lines: [
        121,
        145
      ],
      role: "保存第一次 route clearance 和等待过的事实"
    },
    {
      id: "dispatch",
      path: "crates/jcode-serverless/src/gateway/continuity/inbox/dispatch.rs",
      symbol: "let fresh",
      lines: [
        190,
        251
      ],
      role: "等待 owner 释放，按时限和短期凭据要求复核"
    },
    {
      id: "check",
      path: "crates/jcode-serverless/src/gateway/continuity/inbox/dispatch.rs",
      symbol: "wait_for_route",
      lines: [
        257,
        287
      ],
      role: "明确拒绝立即结束，传输错误在过期前退避"
    },
    {
      id: "race",
      path: "crates/jcode-serverless/src/gateway/continuity/tests/native_inbox.rs",
      symbol: "relay_clearance_does_not_survive_waiting_for_the_owner",
      lines: [
        310,
        342
      ],
      role: "等首次写入 clearance 再释放前序，断言 queued 后 blocked"
    },
    {
      id: "negative",
      path: "crates/jcode-serverless/src/gateway/continuity/tests/native_inbox.rs",
      symbol: "no_background_authority_after_a_relay_refusal",
      lines: [
        345,
        358
      ],
      role: "首次明确拒绝的对照也不启动新回合"
    }
  ],
  sections: [
    {
      heading: "排队时盖下的时间戳，能用多久？",
      body: [
        "测试让桌面端第一轮占住会话。第二条手机消息先收到 HTTP 202，测试再等到队列文件里出现 `cleared_at` 和 `queued` 回执。时间戳说明中继当时允许投递，第一轮却还没有退出。",
        "分发器排在队尾、发现会话仍有其他持有者，或看到尚未完成的交接记录，都会把 `waited` 设为真。到队首后它还要检查 `age < 5`。恰好五秒也已失效。即使一秒都没过，只要等过且手里有当前账号，仍要重查中继。若先前许可已过期，重启后的网关又没有账号可供复核，就返回 `Blocked`。"
      ],
      evidence: ["enqueue", "dispatch", "race"]
    },
    {
      heading: "两个 202，一个中途失效，一个从未通过",
      body: [
        "中继第一次检查通过，第二次明确拒绝。测试在收到排队回执后才放开桌面任务，随后读到 `blocked`。检查次数正好为 2，但模型调用数仍是 1，会话版本仍为 `FIRST`。这两个断言能排除先开模型、事后才补拒绝回执的情况。",
        "换成中继第一次就拒绝，入队接口照样返回 202，最终同样没有第二次模型请求。还要分清传输错误与明确拒绝。`wait_for_route` 收到否定答复就返回，只有检查出错才按 1、2、4 秒逐步延长等待，最长 15 秒。消息到期后不能再开始这一轮。"
      ],
      evidence: ["check", "race", "negative", "dispatch"]
    }
  ],
  verification: {
    input: "模拟两个 gateway 前后交接 owner。等待第一个 clearance 落到队列行后改变 relay 检查结果，再释放第一轮。",
    assertion: "第二条消息先 queued 后 blocked，检查次数恰好 2，模型只服务第一轮，revision 不前进。",
    limit: "静态核网关 fixture，不覆盖真实用户账号、外部网络或其他终端授权部件。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "只有实际派发前仍有效的会话、owner 与 relay 条件可以开始执行。",
    "队列接收与 relay 短期检查不能授权在后续条件改变时启动。"
  ],
  engineeringChecklist: [
    "让中继只在首次检查时放行，等队列写出 cleared_at 后再释放前一轮。",
    "同时读取 queued/blocked、模型请求数和最终 revision，验证拒绝派发时会话版本未变。"
  ]
};

export default teardown;
