import type { SourceTeardown } from '../../types';

export default {
  id: 'pi-bash-exited-before-timeout',
  repo: "earendil-works/pi",
  repoUrl: "https://github.com/earendil-works/pi",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "12bc72fe59d0c859a9e7f90e0827c92397582ec8",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Shell 已退出，为什么 Pi 还在等？",
  subtitle: "分别记录进程退出、输出关闭和调用期限",
  domain: '沙箱与运行环境',
  mechanisms: ['超时控制', '状态机'],
  scenarios: ['判断任务是否完成', '流式输出不完整'],
  difficulty: "进阶",
  readMinutes: 5,
  oneLiner: "Shell 约 200 毫秒后以 3 退出，它启动的后台进程继续向继承的管道写入。调用仍触发一秒期限，但 Pi 能同时告诉调用方 shell 先前已退出。",
  keyFindings: [
    "进程 exit 与 pipe close 是不同边界。",
    "超时快照保留截止前已经发生的退出。",
    "未在截止前退出的命令没有该附加信息。"
  ],
  sourceFiles: [
    {
      id: "clock",
      path: "packages/durable/src/env/node.ts",
      symbol: "exitedBeforeDeadlineAfterMs",
      lines: [
        886,
        899
      ],
      role: "退出事件和到期快照",
      commitSha: "12bc72fe59d0c859a9e7f90e0827c92397582ec8"
    },
    {
      id: "return",
      path: "packages/durable/src/env/node.ts",
      symbol: "interrupted.exited",
      lines: [
        931,
        965
      ],
      role: "输出收尾后组装中断错误",
      commitSha: "12bc72fe59d0c859a9e7f90e0827c92397582ec8"
    },
    {
      id: "tests",
      path: "packages/durable/test/env-node.test.ts",
      symbol: "gives the exit code and run time",
      lines: [
        856,
        899
      ],
      role: "普通退出、真正超时和迟到输出对照",
      commitSha: "12bc72fe59d0c859a9e7f90e0827c92397582ec8"
    }
  ],
  sections: [
    {
      heading: "第一个时钟记录退出，第二个时钟等输出",
      body: [
        "应用给直接子进程的 `exit` 登记耗时，同时继续收集 stdout、stderr。后台进程不释放管道时，直接子进程退出并不让收集立即结束。计时器到点把当时已记录的退出耗时冻结下来，再走停止流程。",
        "完成时排空解码器和溢出写入。若期限已过，结果类型仍为 `timeout`；只有期限时已有退出记录，错误才附退出码和耗时。这样调用方可以区分「命令仍在跑」和「命令退出后还在收尾」。"
      ],
      evidence: [
        "clock",
        "return"
      ]
    },
    {
      heading: "同一个 timeout 的两个可观测结果",
      body: [
        "测试一用五秒的 `sleep` 对照十毫秒的期限，返回 timeout 且 `exited` 缺席。测试二在 Unix 让 shell 退出 3，并留后台进程持续写；仍返回 timeout，但 `exited.exitCode` 为 3，`afterMs` 至少 200 毫秒且小于一秒。",
        "普通非零退出且管道及时关闭走成功返回的结果对象，调用者从 `exitCode` 了解命令失败。背景进程用例在 Windows 跳过，因为这个测试的进程组清理依赖 Unix。"
      ],
      evidence: [
        "tests"
      ]
    }
  ],
  verification: {
    input: "运行直接非零退出、超过短期限的 sleep，以及 shell 先退出而后代持续输出的命令。",
    assertion: "第三种超时携带退出码 3 和到期前耗时；第二种超时没有已退出信息。",
    result: "静态核对固定提交的实作与测试断言，未运行上游测试。",
    limit: "继承输出和进程组终止用例只在 Unix 执行。此机制不承诺用户在超时时已收到全部输出。"
  },
  invariants: [
    "已记录退出不覆盖调用的 timeout 状态。",
    "非零退出码在普通完成时由结果对象承载。"
  ],
  engineeringChecklist: [
    "测试时让后代保持 stdout 打开。",
    "记录子进程退出、管道关闭和调用完成三个时刻。"
  ]
} satisfies SourceTeardown;
