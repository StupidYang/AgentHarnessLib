import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-exec-trace-parent-retention',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'evals-observability',
  commitSha: 'e3a4ad7642dca67c47240f9f1e80d64290b19f21',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'OpenClaw 如何给迟到的 exec 与子 Agent 回执保留正确 trace',
  subtitle: '短期保留父 span，并在子任务换代时撤掉旧上下文',
  domain: '可观测性',
  mechanisms: ['轨迹记录', '身份绑定'],
  scenarios: ['排查运行异常', '子任务协作异常'],
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '后台命令结束时，发起它的工具 span 可能已经关闭。子 Agent 的失败事件也可能先到，随后同一任务又成功重试。两条路径都要先核对可继承的运行上下文。',
  keyFindings: [
    'exec 完成时可以先用仍可解析的已完成工具 span，再退到明确记录的运行父上下文。',
    '同一子任务在静默宽限内重新开始时会清掉前一轮错误上下文。',
  ],
  sourceFiles: [
    {
      id: 'exec',
      path: 'extensions/diagnostics-otel/src/service-recorders-tools.ts',
      symbol: 'exec.process.completed',
      lines: [210, 252],
      role: '输出命令 span 与显式根标记',
    },
    {
      id: 'lookup',
      path: 'extensions/diagnostics-otel/src/service-traces.ts',
      symbol: 'exportedInternalOrTrustedContext',
      lines: [232, 254],
      role: '从可信事件回找自己的 span 或父 span',
    },
    {
      id: 'exec-test',
      path: 'extensions/diagnostics-otel/src/service.gateway-rpc.test.ts',
      symbol: 'falls back to the live run when the finished exec tool is evicted',
      lines: [270, 335],
      role: '工具 span 缓存淘汰前后的父 span 与 trace ID',
    },
    {
      id: 'capture',
      commitSha: 'e84ca1bda82dd495eec4db9b982adea3cd9e310d',
      path: 'src/agents/subagents/registry/subagent-registry-completion-runtime.ts',
      symbol: 'captureSubagentCompletionTrace',
      lines: [46, 58],
      role: '按子运行实例保留完成上下文并在重启时清除',
    },
    {
      id: 'deliver',
      commitSha: 'e84ca1bda82dd495eec4db9b982adea3cd9e310d',
      path: 'src/agents/subagents/registry/subagent-registry-completion-runtime.ts',
      symbol: 'runWithGatewayDetachedWorkContinuation',
      lines: [381, 387],
      role: '脱离执行栈后恢复该子运行的完成上下文',
    },
    {
      id: 'retry-test',
      commitSha: 'e84ca1bda82dd495eec4db9b982adea3cd9e310d',
      path: 'src/agents/subagents/registry/subagent-registry.lifecycle-retry-grace.e2e.test.ts',
      symbol: 'waits for error grace or successful retry',
      lines: [552, 615],
      role: '宽限期间实际重试与终结错误的上下文断言',
    },
  ],
  sections: [
    {
      heading: '命令的完成事件比工具 span 晚到',
      body: [
        'e3a4ad76 的记录器在 exec 完成时找事件携带的可信上下文。已结束但还能解析的工具 span 可以是父节点，缓存淘汰后再找明确记录的祖先。预期无父的操作可标成根；有本地父线索但无法解析时，分支把缺失交给追踪层处理。',
        '测试先完成一次工具 span 并上报 exec，再插入 1025 个已完成 run 导致缓存淘汰，第二次上报相同来源的 exec。两个父 span 依次是已结束的工具和活跃 run，trace ID 一致。',
      ],
      evidence: [
        'exec',
        'lookup',
        'exec-test',
      ],
    },
    {
      heading: '子任务在宽限里重启，要换掉失败那次留下的上下文',
      body: [
        'e84ca1bd 按子任务运行实例保存可信完成 trace。分离出来的完成任务读取这份上下文再派送。新的 start 事件清掉同一实例暂留的完成 trace，防止失败一代的父 span 被新一代结果沿用。',
        '对照测试先发送带 trace 的错误。没有重新 start 时，宽限结束后的 agent 回调带这个 trace；宽限结束前重试并成功时，测试只观察到一次成功派送，那个错误 trace 不再传播。',
      ],
      evidence: [
        'capture',
        'deliver',
        'retry-test',
      ],
    },
  ],
  verification: {
    input: '工具 span 被淘汰之前与之后各上报一次 exec，另让子任务错误后分别重试或耗尽宽限。',
    assertion: 'exec 在同一 trace 中分别用工具与 run 作父节点；只在未重试的失败派送中观察到原失败 trace。',
    result: '静态核对事件记录、导出 span 解析、运行上下文存放以及回归断言。',
    limit: '未执行测试，未测生产采样丢失与跨重启恢复。',
  },
  invariants: [
    '有记录的父身份失效后须按可验证的父线索退回，子状态重启则撤掉旧完成 trace。',
  ],
  engineeringChecklist: [
    '核验导出 span 的 trace ID 和 parent span ID，别只数事件。',
    '让回执延后到缓存淘汰或重新 start 之后再观察。',
  ],
  evolutionLog: [
    {
      date: '2026.12.31',
      ref: 'e84ca1bd',
      url: 'https://github.com/openclaw/openclaw/commit/e84ca1bda82dd495eec4db9b982adea3cd9e310d',
      change: '子 Agent 完成投递继承对应运行的 trace，并在重试开始时清掉旧上下文。',
    },
  ],
};

export default teardown;
