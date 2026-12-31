import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentrun-crash-sweep-crossing-census',
  repo: "Parcha-ai/agentrun",
  repoUrl: "https://github.com/Parcha-ai/agentrun",
  language: "TypeScript",
  subsystem: "evals-observability",
  commitSha: "7299358f268cfd7486bbd8dfc8a2c217a12a0843",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "AgentRun 怎样枚举工作流的崩溃切点？",
  subtitle: "按探针出现次序注入故障，由进程外计数识别重复派发",
  domain: '评测与训练',
  mechanisms: ['检查点', '断点恢复', '结果校验'],
  scenarios: ['运行中断后继续', '评测结果失真'],
  difficulty: "专家",
  readMinutes: 7,
  oneLiner: "一个工作流包含两次写操作。在第一个工具返回时杀进程，只能检查一次派发窗口。AgentRun 先跑完同一个输入并统计经过的探针，再逐个切断、恢复和重开。回环计数服务保留了子进程消失前已经送出的请求。",
  keyFindings: [
    "固定夹具跨越 2 次 admit、2 次 dispatch、2 次 settle、3 次 commit，生成 9 个独立用例。",
    "同一用例三次运行都向父进程计数，重开还须复现恢复结果且不能增加请求。",
    "负控故意跳过日志包装，测试要求找到某个调用被派发两次。"
  ],
  sourceFiles: [
    {
      id: "recorder",
      path: "packages/dsl/src/recovery/testing/crash-sweep.ts",
      symbol: "countingServer",
      lines: [
        28,
        43
      ],
      role: "父进程运行带本次实验标记的计数服务"
    },
    {
      id: "probe",
      path: "packages/dsl/src/recovery/testing/crash-points.ts",
      symbol: "crossing",
      lines: [
        26,
        40
      ],
      role: "无计划退出，普查追加日志，按种类和出现序号执行杀进程"
    },
    {
      id: "fixture",
      path: "packages/dsl/test/fixtures/crash-child.mjs",
      symbol: "crossing",
      lines: [
        18,
        46
      ],
      role: "在准入、发请求、返回结果、提交节点前设置探针，负控脱离日志包装"
    },
    {
      id: "sweep",
      path: "packages/dsl/src/recovery/testing/crash-sweep.ts",
      symbol: "crashSweep",
      lines: [
        114,
        166
      ],
      role: "按普查结果生成切点，比较切断、恢复和重开"
    },
    {
      id: "tests",
      path: "packages/dsl/test/recovery-crash-sweep.test.mjs",
      symbol: "expectation",
      lines: [
        8,
        31
      ],
      role: "断言 9 个场景及其预期结果并核验负控"
    }
  ],
  sections: [
    {
      heading: "先量出当前工作流经历的交界",
      body: [
        "夹具为两次外部调用及尾部纯代码节点设置探针。先跑一趟完整的 census，将每次穿过的名字写入日志。两次 dispatch 分别成为 `dispatch-1` 和 `dispatch-2`，各用全新目录重跑，子进程只在目标探针的第 N 次出现时给自己发送 `SIGKILL`。",
        "名字需要和放置位置一起读。`dispatch` 在准入后、请求前，此时外部计数可能为零。`settle` 在请求返回后、结果交还驱动之前，此时外部计数已经增加。两者恢复时都应停在 `FROZEN_EFFECT_UNKNOWN`。`admit` 位于准入前，`commit` 位于节点提交前，固定夹具预期这两处能走到完成。"
      ],
      evidence: [
        "fixture",
        "probe",
        "sweep"
      ]
    },
    {
      heading: "用父进程的计数对照三段子进程运行",
      body: [
        "父进程用回环 HTTP 服务按请求路径计数，路径中带这次工具的执行坐标。它分别保存被杀、恢复和再打开后的计数。测试参数 `machines: 2` 只把运行目录复制到另一条本地路径。首次运行检查退出信号为 `SIGKILL` 且未走超时处理。后两次都须正常退出，第三次还要复现第二次结论且不发送新请求。"
      ],
      evidence: [
        "recorder",
        "sweep",
        "tests"
      ]
    },
    {
      heading: "用会重发的实现验证检测器",
      body: [
        "负控用原始假调用绕过日志包装，测试要求至少一个切点出现 `was dispatched 2 times`。这里按请求路径观察派发次数，夹具让每条路径代表一次工具效果。单条队列路径若本来允许多次有效发起，就需要改用能区分这些操作的计数键，再对能命中该分支的每组输入做一次切点普查。"
      ],
      evidence: [
        "fixture",
        "tests"
      ]
    }
  ],
  verification: {
    input: "文件 store 工作流含两个假工具和一个收尾节点，分别跑两目录恢复的标准组和跳过 journal 的负控组。",
    assertion: "标准组有 9 个用例且无违规，普查次数为 `{admit:2,dispatch:2,settle:2,commit:3}`；负控出现同一调用派发 2 次。",
    limit: "测试只经过固定输入触发的探针，以本地复制模拟交接。未覆盖真实跨机器文件系统、掉电和业务提供方对实际副作用的处理。",
    command: "上游 DSL 包已构建时，在仓库根目录运行 `node --test packages/dsl/test/recovery-crash-sweep.test.mjs`。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "每个探针的第 N 次出现开独立用例，三段子进程共享进程外计数。",
    "已经恢复结束的运行再打开须同时满足结果一致和没有新请求。"
  ],
  engineeringChecklist: [
    "核 census 次数和用例数，不只测每类边界第一次。",
    "为探针标出副作用前后位置，分别断言目标退出原因、恢复状态和外部请求数。",
    "注入跳过 journal 的负控，看检测器能否报告重复派发。"
  ]
};

export default teardown;
