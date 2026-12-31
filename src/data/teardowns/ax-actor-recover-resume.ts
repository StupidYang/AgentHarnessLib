import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'ax-actor-recover-resume',
  repo: 'google/ax',
  repoUrl: 'https://github.com/google/ax',
  language: 'Go',
  subsystem: 'sandbox',
  commitSha: 'f372704ee53298a5f3bc32b3176f226c85f2ea0f',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '容器已恢复，Google AX 怎样知道任务能不能开始？',
  subtitle: '分别验证 actor、工作区和 Runner 三个阶段',
  domain: '沙箱与运行环境',
  mechanisms: ['断点恢复', '结果校验', '重试与退避'],
  scenarios: ['运行中断后继续', '环境启动或退出'],
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner: '把命令写成不存在的程序名，再恢复一个容器。容器可以进入 Running，工作区也可能早已初始化好，但这一次命令仍启动不了。AX 会根据已经观察过的状态，给这两种失败不同的结果。',
  keyFindings: [
    '仅 crashed actor 需要回退到快照；恢复 actor 成功后还需要把任务交给 Runner。',
    'HTTP 500 代表 Runner 报告 setup 或启动失败，第一次与已知 WorkspaceReady 时分别走状态更新与返回错误。',
    '路由未配置、Runner 明确拒绝和暂态超时有不同出口。',
  ],
  sourceFiles: [
    { id: 'workspace-volume-contract', path: 'docs/runner.md', symbol: 'a new process tree', lines: [41, 48], role: '官方 Runner 契约区分可恢复文件和新进程树' },
    {
      id: 'actor-recover',
      path: 'internal/controller/task.go',
      symbol: 'recoverActor',
      lines: [297, 335],
      role: '处理已崩溃、丢失和可直接恢复的 actor',
    },
    {
      id: 'runner-http',
      path: 'internal/controller/actorhttp.go',
      symbol: 'pushToRunner',
      lines: [76, 100],
      role: '按明确拒绝和暂态分流',
    },
    {
      id: 'runner-tests',
      path: 'internal/controller/actorhttp_test.go',
      symbol: 'TestHTTPSetupRunner_PushesAndWaits',
      lines: [81, 140],
      role: '核对请求次数、目标及错误',
    },
    {
      id: 'generic-template',
      path: 'internal/substrate/client.go',
      symbol: 'BuildActorTemplate',
      lines: [302, 331],
      role: '通用模板默认保留卷',
    },
    {
      id: 'resume-result',
      path: 'internal/controller/task.go',
      symbol: 'workspaceReady',
      lines: [342, 394],
      role: '按历史工作区与本次 Runner 返回决定错误和条件',
    },
    {
      id: 'resume-condition-test',
      path: 'internal/controller/task_test.go',
      symbol: 'TestTaskManager_ResumeTaskPush',
      lines: [874, 973],
      role: '验证模拟拒绝、setup 失败和已 Ready 后重启失败',
    },
    {
      id: 'real-local-runner-test',
      path: 'internal/controller/task_test.go',
      symbol: 'TestTaskManager_ResumeCommandCannotStart',
      lines: [1023, 1104],
      role: '真实本地 Runner 与假控制面分别验证首轮和已 Ready',
    },
  ],
  sections: [
    {
      heading: '恢复容器之后还要交付任务',
      body: [
        '控制器先读 actor。NotFound 返回专用错误，只有 CRASHED 才调用 RevertActor；随后 ResumeActor 获得 worker，再把 task 与可选 workspace 作为 YAML 发给 Runner。未配置 router 时没有可调用的目的地；4xx 代表明确拒绝；500 封装成 Runner 返回的 setup 错误。其它失败按间隔重试，预算耗尽保留 deadline 错误。',
        'Runner HTTP 测试先注入两次暂态错误，第三次成功，同时检查目标 actor 和 workspace；另测 500 与 409 都只发一次，未配置 router 立刻报错。底层 BuildActorTemplate 默认使用卷快照；专门的 AX profile 模板还可设另一种 fidelity。Runner 契约说明 /workspace 卷可以恢复到新容器，沿用原文件而重新启动进程树。文件在卷上、历史工作区 Ready、这一轮命令已启动，分别要用文件检查、condition 和本次 Runner 的输出来判定。',
      ],
      evidence: ['workspace-volume-contract',
        'actor-recover',
        'runner-http',
        'runner-tests',
        'generic-template',
      ],
    },
    {
      heading: '同一个错误，已有工作区和首次工作区分别怎么报告',
      body: [
        '令命令为 ax-no-such-command。若 task 从未记录 WorkspaceReady，Runner 的 500 分不出 setup 失败还是命令启动失败，Resume 可以返回 nil，但状态写入 WorkspaceReady=False、SetupFailed，并保存 Runner 原因。若同一份 task 已知工作区 Ready，含义收窄到这次命令启动不了：方法返回非暂态错误，之前成功的 WorkspaceReady 继续保留。',
        '本地真实 Runner 配合模拟控制平面测试跑了能启动的 sleep 与两条错名对照，逐一核查 condition 和错误分类。预热对照预置了 Ready 状态，测试没有执行真实快照恢复，也没有读回挂载的文件。它验证的是控制器如何使用历史状态。',
      ],
      evidence: [
        'resume-result',
        'resume-condition-test',
        'real-local-runner-test',
      ],
    },
  ],
  verification: {
    input: '让 Runner 回复暂时不可用、409 或 500，再把同一个不存在的命令用于首次与预置 Ready 的任务。',
    assertion: '暂态重试到第三次，其它回绝一次。首次错命令可返回 nil 但记录 SetupFailed，已 Ready 时直接返回非暂态错误。',
    result: '仅静态核对 Go 源码及测试，未本地执行。',
    limit: '没有启动真实 Substrate、恢复实际卷或检查跨恢复进程连续性。',
  },
  invariants: [
    'Resume 的 nil 与 WorkspaceReady 及本次命令启动结果不能互相替代。',
    '恢复后交付仍受 Runner 超时与明确拒绝控制。',
  ],
  engineeringChecklist: [
    '同时记录 Resume 返回值、workspace condition 和新命令是否启动。',
    '让假 Runner 先 503 再 200，和同样第一跳返回 409 对照调用数。',
  ],
};

export default article;
