import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-oauth-interactive-retry-hold',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "3f2fa5501a2bbce29f77f075d0915f545b9fafe9",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "后台发现需要用户登录，怎样停掉反复弹窗又保留手动登录？",
  subtitle: "让后台与前台共享当前登录，但只限制后台再发起",
  domain: '权限与审批',
  mechanisms: ['幂等与去重', '重试与退避', '超时控制'],
  scenarios: ['限制操作权限', '工具不可用'],
  difficulty: "进阶",
  readMinutes: 4,
  oneLiner: "多个后台任务发现网关未登录。一次静默尝试返回需要人工操作，接下来即使还有待重试任务，也不应持续创建隐藏窗口。用户主动点击时仍能发起登录。",
  keyFindings: [
    "同一 cookie 分区和站点 origin 共享正在进行的窗口。",
    "需要人工登录的失败设置独立的较长冷却，前台操作可进入或显示已有窗口。",
    "前台取消仍会保持人工登录状态，成功才即时解除该标志。"
  ],
  sourceFiles: [
    {
      id: "scope",
      path: "apps/desktop/electron/oauth-login-flights.ts",
      symbol: "loginFlightKey",
      lines: [
        64,
        88
      ],
      role: "按 cookie 分区与 origin 定位登录进程"
    },
    {
      id: "reuse",
      path: "apps/desktop/electron/oauth-login-flights.ts",
      symbol: "run<T>",
      lines: [
        108,
        163
      ],
      role: "共享已有窗口并只对后台检查冷却"
    },
    {
      id: "join-timeout",
      path: "apps/desktop/electron/oauth-login-flights.ts",
      symbol: "boundedJoin",
      lines: [165, 180],
      role: "后台等待者有自己的计时器，超时只拒绝自己的 Promise"
    },
    {
      id: "join-test",
      path: "apps/desktop/electron/oauth-login-flights.test.ts",
      symbol: "background callers stop waiting",
      lines: [141, 160],
      role: "推进十五秒，后台等待超时，用户仍能在原窗口完成登录"
    },
    {
      id: "wait",
      path: "apps/desktop/electron/oauth-login-flights.ts",
      symbol: "recordFailure",
      lines: [
        182,
        200
      ],
      role: "按失败类型分别计算截止时间"
    },
    {
      id: "click",
      path: "apps/desktop/electron/oauth-login-flights.test.ts",
      symbol: "a click while a hidden attempt runs",
      lines: [
        110,
        123
      ],
      role: "正在运行时前台点击显示同一窗口"
    },
    {
      id: "hold",
      path: "apps/desktop/electron/oauth-login-flights.test.ts",
      symbol: "holds background silent retries",
      lines: [
        188,
        232
      ],
      role: "十分钟后仍抑制、前台取消和成功清除"
    }
  ],
  sections: [
    {
      heading: "先避免同一个问题开多个窗口",
      body: [
        "两个后台任务遇到同一个网关未登录。登录以 cookie 分区和网关 origin 组成的 key 合并，后一个尝试可以加入并独立计时。用户随后主动点登录，原窗口被带到前台。测试连续点两次，实际只开一次窗口、展示两次并交付同一结果。如果另一个任务使用不同分区或 origin，它要使用自己那份登录状态。",
        "反过来，用户先打开登录窗口，后台任务再加入。测试把等待上限设成 15 秒。假时钟走到上限，后台收到 `LoginJoinTimeoutError`，`isRunning` 仍为真。随后让用户完成登录，最早的前台请求依然拿到 `ok`，开窗数还是 1。一次等待超时，只能说明这个调用方不再等。"
      ],
      evidence: [
        "scope",
        "reuse",
        "click", "join-timeout", "join-test"
      ]
    },
    {
      heading: "需要人的失败要延长后台冷却",
      body: [
        "普通错误会逐步增加后台等待时间，直至配置上限。自动登录进入账号选择并明确给出交互要求时，要保留更长的等待。测试设普通上限一分钟、交互等待十五分钟，十分钟后后台尝试仍然不开窗。用户点击可开窗，关掉后后台继续保持等待，完成登录才清除这个 key 的失败记录。"
      ],
      evidence: [
        "reuse",
        "wait",
        "hold"
      ]
    }
  ],
  verification: {
    input: "同一 key 先有隐藏登录，再同时触发前台点击。另让后台收到交互要求并假时钟推进，分别取消及完成前台登录。",
    assertion: "已有登录复用同一窗口；人工要求后的十分钟不启动新后台窗口；前台成功把剩余冷却降为零。",
    result: "Node 24.22.3 去除 3f2fa550 原文件的类型标注后加载模块。模拟窗口在两次前台操作中只开一次、展示两次。本地把后台等待缩为 15 毫秒，超时后前台仍能成功。再推进模拟时钟，交互要求、过十分钟、前台取消、前台成功这四处读到的冷却依次为 15、5、15、0 分钟。",
    limit: "窗口和交互错误用了替身。上游十五秒的计时用例只核对静态断言，未运行 Electron、上游测试套件或真实 OAuth 登录。"
  },
  invariants: [
    "冷却约束后台能否新建尝试，前台意图可以显式接管。",
    "失败和成功仅影响相同 key。"
  ],
  engineeringChecklist: [
    "用多个平台入口触发相同 cookie 分区和网关，记录实际窗口次数。",
    "在需要交互的冷却窗口内依次试后台、前台取消和前台成功。",
    "用不同分区的登录作为对照，核抑制范围。"
  ]
};

export default article;
