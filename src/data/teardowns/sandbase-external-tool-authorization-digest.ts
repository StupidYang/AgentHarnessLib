import type { SourceTeardown } from '../../types';

export default {
  id: 'sandbase-external-tool-authorization-digest',
  repo: "sandbaseai/sandbase-harness",
  repoUrl: "https://github.com/sandbaseai/sandbase-harness",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Sandbase 给谁批准了哪一次工具调用？",
  subtitle: "把外部授权绑到调用实例与策略视图，模型资格不明时交由人工",
  domain: '权限与审批',
  mechanisms: ['身份绑定', '人工审批', '结果校验'],
  scenarios: ['限制操作权限', '审批后继续执行'],
  difficulty: "进阶",
  readMinutes: 5,
  oneLiner: "会话里两个同名工具调用的参数可能不同。外部授权需要收到这次调用和策略条件的证据，自动评审没有明确结论时还要有可观察的保守去向。",
  keyFindings: [
    "审批请求绑定实际调用和有效策略上下文。",
    "外部 hook 失败返回拒绝。",
    "模型评审的不确定结论返回人工待办。"
  ],
  sourceFiles: [
    {
      id: "digest",
      path: "src/core/auth/external-authorization.ts",
      symbol: "externalAuthorizationRequest",
      lines: [
        73,
        129
      ],
      role: "稳定摘要和调用版本包络",
      commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36"
    },
    {
      id: "posture",
      path: "tests/unit/external-authorization.test.ts",
      symbol: "changes when the effective posture changes",
      lines: [
        22,
        66
      ],
      role: "规范化与策略变更对照",
      commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36"
    },
    {
      id: "wrapped",
      path: "tests/unit/external-authorization.test.ts",
      symbol: "executes on allow and binds the request",
      lines: [
        152,
        192
      ],
      role: "真实包装入口的允许、拒绝和副作用对照",
      commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36"
    },
    {
      id: "external-fail",
      path: "src/core/auth/external-authorization.ts",
      symbol: "createExternalAuthorizationHook",
      lines: [
        130,
        170
      ],
      role: "网络失败、显式拒绝与格式错误",
      commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36"
    },
    {
      id: "judge",
      path: "src/core/session/auto-permission.ts",
      symbol: "createAutoPermissionEvaluator",
      lines: [
        48,
        68
      ],
      role: "模型异常降级 ask 与用量",
      commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36"
    },
    {
      id: "judge-tests",
      path: "tests/unit/auto-permission.test.ts",
      symbol: "parks the call when the judge request itself fails",
      lines: [
        83,
        108
      ],
      role: "明确允许、不可读和请求异常",
      commitSha: "58d48004631a432ef98278f6ec688afc3b58ca36"
    }
  ],
  sections: [
    {
      heading: "先描述作决定时覆盖的调用",
      body: [
        "外部请求包含 schema 版本、能力、实际调用 ID、工具目标和参数摘要；策略上下文另有摘要，包含会影响判定的有效配置。摘要经稳定 JSON 序列化，键顺序变了仍表达同一输入，等价配置的判定键不会漂移。这里的摘要描述绑定输入，授权仍来自策略端的明确响应。",
        "夹具用真实包装函数调用工具。allow 时工具拿到真实执行结果，请求里查到 call_7 的目标、实参摘要和协议版本。refuse 时只有合成工具错误和一条带 call_8 的拒绝记录，执行函数未被调用。"
      ],
      evidence: [
        "digest",
        "posture",
        "wrapped"
      ]
    },
    {
      heading: "两类审批故障有不同返回值",
      body: [
        "外部 hook 对网络失败、非 2xx、无法解析或未知决策返回拒绝；明确的拒绝与重新授权可带各自原因。模型自动评审是独立路径：只接受明确 allow，模型异常或不可解析返回 ask（等待人工决策）。成功评审可随回执带用量，异常的 ask 不编出用量。",
        "两个测试分别用模拟策略端和模拟模型，能断言拒绝工具的真实包装行为及模型评审的返回值；后者没有模拟真实人工响应。"
      ],
      evidence: [
        "external-fail",
        "judge",
        "judge-tests"
      ]
    }
  ],
  verification: {
    input: "同名工具用不同调用 ID；让外部策略返回 allow 或 refuse，并让模型给出明确允许、模糊或异常。",
    assertion: "只有外部允许的调用执行；拒绝留下准确调用记录；模型读取失败返回 ask。",
    result: "静态核对固定提交的实现与测试断言，未运行上游测试。",
    limit: "外部策略和模型都由替身模拟，人工完成链路未在这些测试中运行。"
  },
  invariants: [
    "外部拒绝的调用不执行工具。",
    "模型判断不明确不能授予执行资格。"
  ],
  engineeringChecklist: [
    "固定工具名，改变调用 ID 或参数后核对审计包络。",
    "分别注入外部不可用和模型不可读，验证两处返回值和工具执行次数。"
  ]
} satisfies SourceTeardown;
