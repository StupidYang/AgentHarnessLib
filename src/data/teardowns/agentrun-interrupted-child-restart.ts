import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentrun-interrupted-child-restart',
  repo: "Parcha-ai/agentrun",
  repoUrl: "https://github.com/Parcha-ai/agentrun",
  language: "TypeScript",
  subsystem: "subagent",
  commitSha: "2f8ffcfba6754555d797db0e23dc31b9d8b876b4",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "父代理先写了中断，子代理的旧工具还能在恢复时执行吗？",
  subtitle: "AgentRun Codex adapter 按线程与轮次恢复，归属旧任务的脚本不会被补跑",
  domain: '多智能体协作',
  mechanisms: ['取消传播', '断点恢复', '调用配对'],
  scenarios: ['子任务协作异常', '运行中断后继续'],
  difficulty: "专家",
  readMinutes: 7,
  oneLiner: "主代理发出 `interrupt_agent`，子代理已打开 `old-x` 和 `old-y`，但还没来得及记录 `turn_aborted`。恢复只读子代理日志会把旧调用视为还未执行的新工作。AgentRun 把父子两边的证据一起检查。",
  keyFindings: [
    "主线程的中断事件按子 thread ID 与最新轮次开始时间匹配，晚给的新任务可以运行。",
    "后续实现也能以子线程的 `turn_aborted` 识别旧调用；恢复时跳过已归属旧 exec 或 turn 的关联调用。",
    "给父代理的回执与运行旧工具是两条决定。提供通知前还要检查父侧是否已有足够的中断信息。"
  ],
  sourceFiles: [
    {
      id: "interrupt",
      path: "packages/run-adapters-codex/src/children.ts",
      symbol: "interruptions",
      lines: [
        130,
        141
      ],
      role: "按目标子线程和时间识别父侧已记录中断"
    },
    {
      id: "initial",
      path: "packages/run-adapters-codex/test/children-real.test.mjs",
      symbol: "interruptedIn",
      lines: [
        497,
        533
      ],
      role: "截断在父已记但子未结束，及后来有新工作"
    },
    {
      id: "nested",
      path: "packages/run-adapters-codex/src/code-mode.ts",
      symbol: "recoverItems",
      lines: [
        560,
        589
      ],
      role: "按 exec/turn ties 禁止补跑已停止工作，缺归属时保守跳过",
      commitSha: "9e8694716bd0493510260079f210823310cec24b"
    },
    {
      id: "stopped",
      path: "packages/run-adapters-codex/src/children.ts",
      symbol: "stoppedTurnsCalls",
      lines: [
        170,
        188
      ],
      role: "识别子线程中已结束/已中断的各轮调用",
      commitSha: "aa8b91b0b49c0354e7363f2509d215da3f007d63"
    },
    {
      id: "restore",
      path: "packages/run-adapters-codex/src/children.ts",
      symbol: "const stopped",
      lines: [
        339,
        383
      ],
      role: "根据父子日志归属组装未结调用回执，过滤继承的父调用",
      commitSha: "aa8b91b0b49c0354e7363f2509d215da3f007d63"
    },
    {
      id: "notify",
      path: "packages/run-adapters-codex/src/children.ts",
      symbol: "async tell",
      lines: [
        659,
        701
      ],
      role: "父线程是否已获知，以及待通知状态怎样落 durable 标记",
      commitSha: "aa8b91b0b49c0354e7363f2509d215da3f007d63"
    },
    {
      id: "twin-cut",
      path: "packages/run-adapters-codex/test/children-real.test.mjs",
      symbol: "cutAtWord",
      lines: [
        642,
        720
      ],
      role: "切在父或子不同日志位置，比较旧调用、父提示和新任务",
      commitSha: "aa8b91b0b49c0354e7363f2509d215da3f007d63"
    }
  ],
  sections: [
    {
      heading: "同一子线程的两轮工作，不能都当恢复候选",
      body: [
        "第一次试验切在父线程出现 `interrupted`、子线程尚无 `turn_aborted` 的位置。恢复通过子线程 ID 关联父记录，再比较子线程最后一次 `task_started`，避免把较早中断套在之后新派的轮次上。子线程还能继承父历史，恢复时排除继承的调用 ID，防止把父调用当成本子代理等待中的工作。",
        "测试截断日志再复制到新 writer，旧 `old-*` 不运行。另安排父再给同一子 thread 派 `new-*`。经典模式的回归明确检查 `new-y` 运行，区别整条子线程永久失效和仅禁止旧轮。后续版本结合子侧自己的 `turn_aborted`，父事件较晚写、甚至缺失时也能抑制旧轮。"
      ],
      evidence: [
        "interrupt",
        "initial",
        "stopped",
        "restore"
      ]
    },
    {
      heading: "被停止的脚本关联与对父解释各有职责",
      body: [
        "嵌套工具恢复读 `Tie`，通过原来的 exec 或 turn 归属过滤掉停止轮次。如果任何停止轮次存在，而某条关系缺少归属，也先放弃自动执行。恢复仍可回填已有结果或中断回执，此动作不需要重跑旧工具。",
        "主线程若已有明确的中断调用，恢复给该调用补交解释；若缺少可用结果，就以 developer 通知点出哪些子任务中断、哪些实际已经完成但答复没看到。先把通知注入并同步，再写 `told` 标记。中间又崩溃可能重告，既有回归覆盖正常持久化完成并再次打开时提示不会继续增添。"
      ],
      evidence: [
        "nested",
        "restore",
        "notify",
        "twin-cut"
      ]
    }
  ],
  verification: {
    input: "将合成 Codex 父子线程日志分别截在父中断记录和子中断终态之间，添加新任务反例与嵌套 call/exec 关联。",
    assertion: "旧轮调用无重跑，经典路径只执行 `new-y`；父回执说明中断事实，已完成但未读的子答复单列。",
    limit: "上游用录制和故障夹具，测试随 Codex adapter 环境可跳过。本次未本地运行，也未验证通知同步和值标记之间再次故障的界面去重。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "拦截范围以子线程的停止轮次和调用归属决定，不跨到同线程较新任务。",
    "复用中断通知不等于执行未结束调用，通知标记要在消息同步后写。"
  ],
  engineeringChecklist: [
    "把父中断记录、子 turn 结束、父可见结果分别延迟，保存每处恢复观察。",
    "给同一子线程发两轮任务，逐条统计 `old-*`、`new-*` 调用和旧审批是否被重新提出。",
    "删掉嵌套工具的归属关联，在同时存在停止轮次时确认恢复不会猜测该调用可以执行。"
  ]
};

export default teardown;
