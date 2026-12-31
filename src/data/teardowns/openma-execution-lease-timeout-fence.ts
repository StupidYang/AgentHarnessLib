import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openma-execution-lease-timeout-fence',
  repo: "openma-ai/open-managed-agents",
  repoUrl: "https://github.com/openma-ai/open-managed-agents",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "c917eae4477f9b1025ad1bacdbd1c32e5e62b8ce",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  domain: '任务调度',
  mechanisms: ['锁与租约', '超时控制', '取消传播'],
  scenarios: ['运行中断后继续', '排查运行异常'],
  difficulty: "专家",
  readMinutes: 5,
  sourceFiles: [
    {
      id: "options",
      path: "packages/execution-control/src/index.ts",
      symbol: "leaseExpiresAt",
      lines: [20, 35],
      role: "重试适配器需要提供的到期时间读取函数"
    },
    {
      id: "monitor",
      path: "packages/execution-control/src/index.ts",
      symbol: "selectedScheduler",
      lines: [122, 139],
      role: "默认监控在休眠之后等待一次续租完成"
    },
    {
      id: "race",
      path: "packages/execution-control/src/index.ts",
      symbol: "renewNow",
      lines: [143, 175],
      role: "串行续租，单次取消信号、超时与异常分类"
    },
    {
      id: "retry",
      path: "packages/execution-control/src/index.ts",
      symbol: "onRetry",
      lines: [176, 195],
      role: "拒绝、重试后的时间比较和成功后的凭据更新"
    },
    {
      id: "stop",
      path: "packages/execution-control/src/index.ts",
      symbol: "requestStop",
      lines: [198, 201],
      role: "停止标记先于执行者取消信号"
    },
    {
      id: "lose",
      path: "packages/execution-control/src/index.ts",
      symbol: "#lose",
      lines: [218, 221],
      role: "失租标记和执行者的取消信号"
    },
    {
      id: "hanging",
      path: "packages/execution-control/test/execution-lease.test.ts",
      symbol: "vi.advanceTimersByTimeAsync",
      lines: [102, 132],
      role: "恢复一次再挂起，验证新的有效期"
    },
    {
      id: "partition",
      path: "packages/execution-control/test/execution-lease.test.ts",
      symbol: "renewalSignal",
      lines: [134, 161],
      role: "没有期限读取器的挂起调用会触发两层取消"
    },
    {
      id: "stop-test",
      path: "packages/execution-control/test/execution-lease.test.ts",
      symbol: "stopRequested",
      lines: [60, 77],
      role: "正常停止与执行权丢失的断言不同"
    }
  ],
  title: "OpenMA 续租卡住了，执行者该停手还是再等一次心跳？",
  subtitle: "把续租请求的超时和执行权的到期放在两条时间线上",
  oneLiner: "执行者获准工作到第 100 毫秒。第 40 毫秒发起续租，第 50 毫秒还没收到答复。此时取消网络请求和叫停整个执行者，是两个不同的决定。",
  keyFindings: [
    "控制器用两个取消信号分别管一次续租和整个执行者。前者超时，后者仍可能有效。",
    "已知到期时间时，重试路径比较的是最后一次确认的期限。时钟刚好等于期限也会失租。",
    "显式返回 retry 和抛出异常走不同入口。没有配置期限读取器时，二者会产生相反的停止结果。"
  ],
  sections: [
    {
      heading: "续租请求先于执行权到期",
      body: [
        "假设一个会话只能由一个执行者推进。它手里有张租约凭据 `fence`，记着当前代次和最后确认的到期时间。续租占用了 10 毫秒，这 10 毫秒是控制器给本次通信的等待上限。租约本身可以更长。",
        "`renewNow` 把每次续租接在上一条 Promise 后面。轮到本次执行时，它新建一个取消控制器，让续租和计时器竞速。超时会向适配器发出取消信号，并把等待结果交给错误分支。即使适配器挂着不返回，控制器也能从等待中出来。",
        "当应用时钟读到 50、最后确认的租约到 100 时，设置了 `leaseExpiresAt` 的控制器会取消挂起续租的信号，执行者的信号尚未取消。这里发给续租适配器的是取消请求。适配器是否已经停止 I/O，还取决于它怎么响应信号。"
      ],
      evidence: ["race", "retry", "hanging"]
    },
    {
      heading: "让时钟停在 100，再决定能不能继续",
      body: [
        "抛错或超时时，控制器先看有没有读取到期时间的函数。有就转成 `retry`，等待 `onRetry` 结束，再用当前时刻与凭据中的期限比较。若第二次等待结束恰好读到 100，`now >= expiry` 成立，`lost` 置为真并取消执行者。",
        "把实验改一处。如果中间成功续租到 150，控制器会原地更新同一个凭据，后面用的就是 150。上游假时钟夹具先让续租回调挂住，再切换为成功结果，最后让下一次挂起从 140 等到 150。夹具断言执行权在新期限处丢失。",
        "这里没有一个独立的闹钟保证到第 100 毫秒立即中断所有工作。重试分支在回调之后读时钟，监控循环还要等下一次心跳。设计写入协议时，不能用这个本地信号代替存储端的所有权检查。"
      ],
      evidence: ["monitor", "retry", "hanging", "lose"]
    },
    {
      heading: "删掉期限读取器，两个看似相同的失败分道扬镳",
      body: [
        "让适配器一直不返回，且不提供 `leaseExpiresAt`。超时被转换成 `lost`，因为控制器无法从通信错误推断剩余租期。若适配器直接返回 `lost`，即使最后一张凭据还很新，也会立即走失租分支。",
        "再把适配器改成正常返回 `{ type: \"retry\", error }`。这一次绕过了异常转换，读取期限得到 `undefined`，比较条件没有成立。我在同一版控制器上单独调用一次 `renewNow()`，观察到 `lost` 仍为假。接口明确要求允许重试的调用方提供期限读取器，这个反例说明漏配时不能指望控制器自动补救。",
        "还有一种合法退出。续租成功但上游要求停止，凭据照常更新，`stopRequested` 和取消信号都为真，`lost` 仍是假。监控若只统计取消次数，就把正常关停也计入了失租。"
      ],
      evidence: ["options", "race", "retry", "stop", "lose", "partition", "stop-test"]
    }
  ],
  verification: {
    input: "Windows、Node.js 24.22.3 加载固定版控制器，注入可调的 now、10 ms 心跳和可挂起的 renew。把期限设为 100，回调读数分别设为 50 和 100。再切换期限读取器、返回类型与停止标记。",
    assertion: "到期前仅续租请求被取消，到期时执行者也停止。无期限读取器时超时失租，直接返回 retry 的单次调用未失租。显式拒绝与成功后要求停止有不同标记。",
    result: "本地探针用 Node 的 TypeScript 转换能力加载该版 index.ts，以可控的应用时钟和原生续租计时器运行，6 个场景全部通过。另静态核对上游假时钟和正常停止用例，未运行上游 Vitest。",
    limit: "本地没有接入租约存储或第二个执行者。取消信号不能证明远端已停止，也没有测量事件循环阻塞时的停止延迟。"
  },
  invariants: [
    "未获确认的续租不能延长执行权。",
    "同一次执行中，停止请求和失租需要能被分别观察。"
  ],
  engineeringChecklist: [
    "同时记录执行者信号、单次续租信号、最后确认的期限和本次读取的时钟。",
    "把续租适配器的抛错、显式 retry、显式 lost 分成三条用例，给重试配置期限读取器。",
    "续租成功后用旧的凭据引用读取新期限，再让网络挂到新期限，确认两次判断没有读到不同副本。"
  ]
};

export default teardown;
