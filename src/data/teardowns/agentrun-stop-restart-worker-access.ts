import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentrun-stop-restart-worker-access',
  repo: "Parcha-ai/agentrun",
  repoUrl: "https://github.com/Parcha-ai/agentrun",
  language: "TypeScript",
  subsystem: "subagent",
  commitSha: "50bf305d7b0a049cd3481bf0e5b05bf8aa4e2145",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "AgentRun 里谁能重新启动团队成员，创建新成员又要检查什么？",
  subtitle: "已有 worker 核对命令顺序，新增 worker 先核对公开名称",
  domain: '权限与审批',
  mechanisms: ['身份绑定', '状态机', '敏感信息处理'],
  scenarios: ['限制操作权限', '子任务协作异常'],
  difficulty: "进阶",
  readMinutes: 5,
  oneLiner: "团队里的 a、b 都已停止。用户要求 b 继续，b 又发消息给 a。这两条消息里只有第一条有权让收件人复工。若想另建一个成员，还要先检查它能否以给定的名字出现在团队里。",
  keyFindings: [
    '用户明确要求复工和后台定时器再次触发，重新开放工作权限的效果不同。',
    '停止之前已入队的输入需要等接手者真正送入下一轮，才能清除停止标记。',
    '团队中的名称会跨运行显示，公开前要核对能否按原样安全展示。',
  ],
  sourceFiles: [
    {
      id: "gate",
      path: "packages/serve/src/runner/team-rows.ts",
      symbol: "message",
      lines: [
        450,
        500
      ],
      role: "团队发送前检查目标归属和停止标记，命令历史中只有来自用户的 steer 能清除停止判断。"
    },
    {
      id: "races",
      path: "packages/serve/test/run-team-hosted.test.mjs",
      symbol: "written before the stop",
      lines: [
        626,
        647
      ],
      role: "停止前排队的用户消息在下一 runner 接手后清除标记，停止后的用户消息立即清除标记，两者都恢复团队消息访问。"
    },
    {
      id: "denied",
      path: "packages/serve/test/run-team-hosted.test.mjs",
      symbol: "const untouched",
      lines: [
        697,
        726
      ],
      role: "团队消息与定时触发器无法重启 worker，残留 wake 被跳过，直接写入带 trigger 来源的 steer 也保留停止标记。"
    },
    {
      id: "names",
      path: "packages/serve/src/runner/team-rows.ts",
      symbol: "cutFileText(name",
      lines: [
        298,
        319
      ],
      role: "在写入团队唤醒和启动记录前检查名称，敏感值集合不可读或名称触发脱敏时拒绝启动。",
      commitSha: "a825294e15b6c05444da164deec1ef1939555870"
    },
    {
      id: "names-test",
      path: "packages/serve/test/run-team.test.mjs",
      symbol: "that name holds a value that is kept secret",
      lines: [
        949,
        977
      ],
      role: "包含受保护值的名称被拒且错误不回显该值，worker 清单和触发器不增长，换普通名称后可启动。",
      commitSha: "a825294e15b6c05444da164deec1ef1939555870"
    }
  ],
  sections: [
    {
      heading: "团队停止后，用户单独叫回一个 worker",
      body: [
        "停止中的两条用户消息落点不同。写在停止前的消息先看到 `TEAM_STOPPED`，等新 runner 接手并送入下一轮后才去掉标记。写在停止后的消息可以立即去标记。fixture 同时核对实际恢复与标记的先后，避免只看接口成功。",
        "`stoppedSince` 走已接受命令的顺序：stop/cancel 置为停止，来自用户的 steer 清掉状态。已经由下一轮接续的团队 stop 带 `went_on`，这一行不再把状态重置。"
      ],
      evidence: [
        "gate",
        "races"
      ]
    },
    {
      heading: "团队消息、触发器和迟到 wake 无法越过停止",
      body: [
        "团队 `message` 首先检查 worker 所属与停止标记，再读运行命令并检查团队容量，才创建发送触发器。fixture 给已停止的 a 分别安排 leader、已复工的 b、手工排期 trigger 和残留 wake。a 的停止标记与 run 状态保持一致，残留 wake 的 firing 被跳过。",
        "直接给 store 写带 `origin` 的 trigger steer 也保留停止标记。这个反例约束存储入口，避免 API 检查到写入之间发生 stop 时让旧消息意外开启 worker。"
      ],
      evidence: [
        "gate",
        "denied"
      ]
    },
    {
      heading: "创建前检查对整个团队可见的字段",
      body: [
        "已有成员按原身份复工，创建新成员却要先确定可公开的名字。另一版本在 `start` 检查会显示在多个运行记录中的 worker 名称。无法取得脱敏结果，或者脱敏会改变名称，都会被拒绝。检查发生于创建团队 wake 和启动行之前，防止创建后各处显示的名字与请求不一致。回归同时观察拒绝结果和未创建新行。"
      ],
      evidence: [
        "names",
        "names-test"
      ]
    }
  ],
  verification: {
    input: "hosted fixture 先停止团队，交错发送用户 steer，再加上团队及触发器消息。另一版本使用固定测试值构造会被脱敏的名称。",
    assertion: "核对 a/b 的 TEAM_STOPPED、run 状态、wake firing 与触发器拒绝。名称无效时无新行和 wake。",
    limit: "静态比对两个版本的实现和 hosted fixture，未执行上游套件或接入远端触发器。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "停止标记与有权开启 worker 的命令来自同一时序判断。",
    "创建之前验证团队可见标识。"
  ],
  engineeringChecklist: [
    "让用户消息分别落在 stop 前后，观察标记变化和 run 进入新轮的时点。",
    "从 leader、另一个 worker、触发器和残留 wake 分别尝试送信，检查 a 保持停止。",
    "记录名称拒绝前后的持久行和 wake 数量。"
  ]
};

export default teardown;
