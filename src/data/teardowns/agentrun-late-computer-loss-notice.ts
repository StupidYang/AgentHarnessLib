import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentrun-late-computer-loss-notice',
  repo: "Parcha-ai/agentrun",
  repoUrl: "https://github.com/Parcha-ai/agentrun",
  language: "TypeScript",
  subsystem: "sandbox",
  commitSha: "ad575fabcfa910a993db6518ae2e60ff44a6390f",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "工具已返回超时，后来才发现旧电脑没了，下一调用要先做什么？",
  subtitle: "AgentRun 延迟保留机器丢失告警，在替换前向模型交付一个明确的未执行结果",
  domain: '沙箱与运行环境',
  mechanisms: ['超时控制', '身份绑定', '状态机'],
  scenarios: ['环境启动或退出', '工具回执丢失'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "沙箱命令已到达时限并返回超时，后台读输出还在结算。随后 daemon 告诉 runner 机器已不存在。若立即把下一条命令送到替换机，模型还以为手里的文件与进程归属原来的机器。AgentRun 先告诉下一调用它没有运行，再允许未来调用使用新机器。",
  keyFindings: [
    "底层读输出或发送终止命令先发现 `gone`，不代表这个事实已经通过工具结果交给模型。",
    "丢失状态仍未告知时，随后发来的一条工具请求得到明确未执行说明，该请求不借替代机执行。",
    "原调用已能明确回报机器丢失时，下一调用无需再重复告警，可进入换机及发送。"
  ],
  sourceFiles: [
    {
      id: "notice",
      path: "packages/serve/src/workspace/computer-for-claim.ts",
      symbol: "unsentAnswer",
      lines: [
        1582,
        1625
      ],
      role: "跟踪机器丢失是否告知及生成未执行回执"
    },
    {
      id: "loss-response",
      path: "packages/serve/src/workspace/computer-for-claim.ts",
      symbol: "cutAnswer",
      lines: [
        1648,
        1677
      ],
      role: "分开处理工具尚可反馈的中断和无需替换的回复情况"
    },
    {
      id: "next",
      path: "packages/serve/src/workspace/computer-for-claim.ts",
      symbol: "untold?.held",
      lines: [
        1809,
        1853
      ],
      role: "在创建替换机与发新请求前交付丢失告警，旧机请求不会继续送到新机"
    },
    {
      id: "too-late",
      path: "packages/serve/test/workspace-computer-reconnect.test.mjs",
      symbol: "NOT_RUN",
      lines: [
        1832,
        1845
      ],
      role: "命令超时后近期调用先收到未执行，下一调用成功"
    },
    {
      id: "already",
      path: "packages/serve/test/workspace-computer-reconnect.test.mjs",
      symbol: "late.open",
      lines: [
        1847,
        1863
      ],
      role: "原工具已回报丢失后，下一调用直接成功"
    },
    {
      id: "more-reads",
      path: "packages/serve/test/workspace-computer-reconnect.test.mjs",
      symbol: "atLimit.open",
      lines: [
        1865,
        1887
      ],
      role: "多个前后台读取先后失败仍只留下一个待交付的机器丢失告警"
    }
  ],
  sections: [
    {
      heading: "超时回执和机器丢失是两件事",
      body: [
        "假沙箱将命令的输出读请求挂住，100 ms 到时，终止请求或读请求发现机器已丢失。工具仍可能返回 `timedOut`，因为后续底层调用的结果没有被用作这次工具可见回执。在这种时序下，runner 会把机器丢失留作待告诉模型的状态，底层又遇到同一台机器丢失并不会等价为已经交代。"
      ],
      evidence: [
        "notice",
        "loss-response",
        "too-late"
      ]
    },
    {
      heading: "只交一次告警，然后允许新请求进替代机",
      body: [
        "另一个工具请求到达时，如果 `untold` 仍对应丢失的那台电脑，执行路径先用 `unsentAnswer` 返回该请求未执行。下一项进入时才会在允许替换情况下建立 `c2` 并重试新请求的发送路径。旧机尚未结束的 stdout 或 stderr 不会迁移成新机操作。",
        "反例放开原命令等待的读输出，让原调用在结束前直接返回“执行中机器丢失，可能运行了部分”。这时下一调用可以直接成功。测试还展开四次底层读取失败，仍只要求下一项报告一次，之后成功。在能区分 `not_connected` 的显式未发送情形，底层重试的资格不同于已送到不确定旧机的请求。"
      ],
      evidence: [
        "next",
        "too-late",
        "already",
        "more-reads"
      ]
    }
  ],
  verification: {
    input: "用假沙箱把过程读输出刻意挂起，分别在终止信号和读输出处注入机器 gone，操纵原调用能否在回传前得知。",
    assertion: "已回超时则下一工具收到一次 `NOT_RUN` 后才有成功工具；原调用已报告丢失则下一次直接成功；两个夹具只创建 c1、c2。",
    limit: "只观察假 workspace 与宿主返回值。未测真实云机资源清理、外部工作副作用或跨运行通知的持久化。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "丢失通知是否已经递交给有效工具结果，独立于底层发现了多少次机器 gone。",
    "属于旧机的剩余操作不能在替代机上重试；新请求进入新机前先处理旧机丢失告警。"
  ],
  engineeringChecklist: [
    "在超时结果已返回后再放行后台读，核下一命令的守卫结果和新机创建时间。",
    "让原调用直接报机器丢失，确认后续新请求没有收到重复告警。",
    "在一次丢失下延迟多个读写子调用，区分内部错误数、可见告警数和实际送往新机的请求。"
  ]
};

export default teardown;
