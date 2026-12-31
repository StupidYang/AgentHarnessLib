import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentrun-computer-pause-inflight-reclaim',
  repo: "Parcha-ai/agentrun",
  repoUrl: "https://github.com/Parcha-ai/agentrun",
  language: "TypeScript",
  subsystem: "sandbox",
  commitSha: "0ac3598364fbccbc2af43fdca0c00e1b5aa3871a",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "AgentRun 的沙箱还在暂停中，用户又发消息了怎么办？",
  subtitle: "先保护待接回的机器，再判断由哪个运行器处理、是否需要新机器",
  domain: '沙箱与运行环境',
  mechanisms: ['版本校验', '锁与租约', '补偿清理'],
  scenarios: ['运行中断后继续', '环境启动或退出'],
  difficulty: "专家",
  readMinutes: 5,
  oneLiner: "用户刚暂停任务就回来发消息，云端还没停好机器，清理进程也在扫描过期记录。新接手的运行器先延长保留期，再等待旧沙箱可用，超时才另起一个。",
  keyFindings: [
    '暂停还没结束时，接手者先按原记录取得保留资格，清理器才能知道这台沙箱还不能回收。',
    '等待超时后可以改用新沙箱，旧机器的清理仍需单独完成。',
    '普通文字追问可以推迟到首次访问工作区时再创建沙箱。恢复被切断的工作可能更早需要机器。',
  ],
  sourceFiles: [
    {
      id: "limit",
      path: "packages/serve/src/workspace/computer-kept.ts",
      symbol: "TAKE_PAUSED_MS",
      lines: [
        65,
        72
      ],
      role: "将暂停中的沙箱接管保护期定为 31 分钟，覆盖提供方最多 30 分钟的暂停和 1 分钟连接余量。"
    },
    {
      id: "claim",
      path: "packages/serve/src/workspace/computer-kept.ts",
      symbol: "takeKept",
      lines: [
        460,
        492
      ],
      role: "按旧保留行做条件替换，写入接管代次并取较晚的到期时间，连上沙箱后再按接管行条件删除。"
    },
    {
      id: "same",
      path: "packages/serve/test/workspace-computer-kept.test.mjs",
      symbol: "Getting your sandbox back",
      lines: [
        772,
        786
      ],
      role: "暂停过程中清理器既不结束沙箱也不报错，暂停完成后接回原沙箱且全程只创建一次。"
    },
    {
      id: "other",
      path: "packages/serve/test/workspace-computer-kept.test.mjs",
      symbol: "the agent is told its sandbox is new",
      lines: [
        876,
        889
      ],
      role: "等待到期后创建第二个沙箱并撤掉旧沙箱的共享目录持有，等暂停结束后清理器才能删除旧沙箱。"
    },
    {
      id: "pinned",
      path: "packages/serve/src/store/new-runner-wait.ts",
      symbol: "waitForNewRunner",
      lines: [
        73,
        100
      ],
      role: "保留沙箱仍绑定在活跃 runner 时跳过等待新版 runner 的调度标记。",
      commitSha: "f287f474838f72af34974939f5cea6f27f47c1e5"
    },
    {
      id: "pinned-test",
      path: "packages/serve/test/new-runner-wait.test.mjs",
      symbol: "runner",
      lines: [
        135,
        161
      ],
      role: "绑定的旧 runner 在线时只有它能领取且没有退避，失去该 runner 后才写入等待新版的标记。",
      commitSha: "f287f474838f72af34974939f5cea6f27f47c1e5"
    },
    {
      id: "lazy",
      path: "packages/serve/src/workspace/computer-for-claim.ts",
      symbol: "resumedWithOne",
      lines: [
        3278,
        3293
      ],
      role: "普通追问可以推迟创建沙箱，接管已中断且曾使用沙箱的轮次时则在领取时启动。",
      commitSha: "8a7ed7f7a01d535bf7afcac6fdd08bbebc254819"
    },
    {
      id: "lazy-test",
      path: "packages/serve/test/runner-follow-up-no-computer.test.mjs",
      symbol: "a follow-up",
      lines: [
        141,
        219
      ],
      role: "纯文字追问无新增沙箱，执行命令时才创建，接管被切断的轮次则在首次模型请求前创建。",
      commitSha: "8a7ed7f7a01d535bf7afcac6fdd08bbebc254819"
    }
  ],
  sections: [
    {
      heading: "暂停尚未完成时先争取保留权",
      body: [
        "云端仍报告 `pausing`，接手者与清理进程 `janitor` 同时读到一条沙箱保留记录。`takeKept` 按旧值比较并替换，写入接手 epoch 并保留两期限中的较晚值。暂停接管使用 31 分钟的保留保护期。新 claim 等待 provider 的预算另行计算。沙箱接通后还要让 `keptTaken` 以原条件移除记录，期间记录若已变动，当前 claim 便不能使用该沙箱。",
        "测试让模拟云服务暂缓返回 `pause`。用户看到正在接回沙箱时先执行 janitor，断言没有结束或删除。松开回调后旧沙箱继续使用，只出现过一次创建。"
      ],
      evidence: [
        "limit",
        "claim",
        "same"
      ]
    },
    {
      heading: "剩余等待不够时，旧机器仍有清理责任",
      body: [
        "缩短等待预算，让 pause 始终不返回，run 改用新沙箱，并撤销旧机的共享目录持有。旧机器仍在 `pausing`，janitor 第一次删除失败并留下保留行，等 provider 暂停完成后下一次清掉。新机启动和旧机清理各有完成标记。"
      ],
      evidence: [
        "claim",
        "other"
      ]
    },
    {
      heading: "先找已有 owner，再判断是否立即创建",
      body: [
        "独立的调度版本在现有沙箱仍绑定在线运行器时，不强制等待新版 runner，测试分别覆盖 owner 仍可领、其他 runner 不能领及 owner 消失后的等待。",
        "另一固定版本让普通 follow-up 的沙箱延迟到工具首次访问。只回答文字不会创建沙箱，访问工作区会创建。若正在恢复被切断且已有沙箱的轮次，新 claim 立即尝试创建，provider 拒绝可在轮内动作发生前返回。"
      ],
      evidence: [
        "pinned",
        "pinned-test",
        "lazy",
        "lazy-test"
      ]
    }
  ],
  verification: {
    input: "用假账户阻塞 pause，夹入 janitor。分别放开 pause 或让预算先耗尽。另构造 owner 在线和离线，以及纯文字、调工具和断轮恢复。",
    assertion: "观察保留行、沙箱 ID、创建次数、共享目录撤销、janitor 失败和最终删除。后两个版本核对可领 runner 与创建时点。",
    limit: "固定源码与上游 fixture 静态复查。未运行真实 provider，也未验证其暂停耗时上限。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "接回的 claim 在延长保护期后仍需完成条件移除。",
    "启动替换机器后仍要跟踪旧机器是否删除。"
  ],
  engineeringChecklist: [
    "在 pause gate 和新 claim 之间插入一次 janitor，记录保留行和创建次数。",
    "将等待预算缩短到小于 provider 延迟，验证替换与清理各自完成。",
    "分别暂停 owner runner 或只发文本 follow-up，比较调度与沙箱创建。"
  ]
};

export default teardown;
