import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentrun-resumed-first-request-budget-estimate',
  repo: "Parcha-ai/agentrun",
  repoUrl: "https://github.com/Parcha-ai/agentrun",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "712ab3cd417b50a507ee5518911b2acc8cf0b62e",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "AgentRun 恢复后的第一条模型请求如何预留预算",
  subtitle: "历史计费量只复用匹配的前缀，区分当前拒绝与最后一次收尾",
  domain: '成本与预算',
  mechanisms: ['预算分配', '用量统计', '断点恢复'],
  scenarios: ['控制调用成本', '运行中断后继续'],
  difficulty: "进阶",
  readMinutes: 5,
  oneLiner: "新进程接回很长的 Codex 会话，用户只追加一句话。每次都按全文上界预留，可能拦下仍有预算的会话，照抄上一笔又可能漏计新增内容。",
  keyFindings: [
    '恢复后可以借用上一次报告的输入用量，但模型、工具、指令和已记账前缀必须仍然匹配。',
    '预留额度只决定请求能否开始，真实结算还需等待响应。',
    '同为 HTTP 429，托管网关明确报告密钥额度耗尽和普通限流会触发不同处理。',
  ],
  sourceFiles: [
    {
      id: "prefix",
      path: "packages/run-adapters/src/host/overhead.ts",
      symbol: "responsesInputAfterMark",
      lines: [
        740,
        802
      ],
      role: "计费字段和完整输入前缀匹配记录时才复用已计费输入量，并追加新项的上界，含文件的后缀不使用此估计。"
    },
    {
      id: "rest",
      path: "packages/run-adapters-codex/test/cap-hold-billed-after.test.mjs",
      symbol: "a cap half used",
      lines: [
        186,
        234
      ],
      role: "用恢复记录估出的上界可在中间余额放行而在接近耗尽时拒绝，并验证上界能选择正确的计费档。"
    },
    {
      id: "gateway",
      path: "packages/run-adapters/src/host/proxy.ts",
      symbol: "gatewayKeyRefusalOf",
      lines: [
        858,
        881
      ],
      role: "只在 4xx 的网关错误符合预算耗尽或密钥封禁特征时返回拒绝原因，排除透传的提供方异常。",
      commitSha: "33355b97498f8a373e7e4a6ab2a83dd595f73d03"
    },
    {
      id: "gateway-tests",
      path: "packages/run-adapters/test/proxy-key-refusal.test.mjs",
      symbol: "a host that does not wait",
      lines: [
        27,
        96
      ],
      role: "符合网关预算耗尽特征的 429 转成已脱敏的最终拒绝并记零费用，无等待配置时其他状态和普通限流保持原样。",
      commitSha: "33355b97498f8a373e7e4a6ab2a83dd595f73d03"
    },
    {
      id: "continued",
      path: "packages/serve/src/runner/loop/turn-replay.ts",
      symbol: "continueRan",
      lines: [
        35,
        58
      ],
      role: "持久记录已有后续模型答复或 CLI 轮次结束事件时，将普通续轮记为已运行以禁止重发。",
      commitSha: "429c50c1c50860f67512595e73e4737df4a72095"
    },
    {
      id: "empty",
      path: "packages/serve/test/empty-final-turn.test.mjs",
      symbol: "wrap",
      lines: [
        177,
        207
      ],
      role: "接近上限且仍有余量时只追问一次最终答复，余量不足时不追问，提高上限后改走普通续轮。",
      commitSha: "429c50c1c50860f67512595e73e4737df4a72095"
    }
  ],
  sections: [
    {
      heading: "接手后只复用已记账的同一前缀",
      body: [
        "上一进程留下计费量和输入前缀标记。新请求对比模型、工具、指令等计费相关字段和输入前缀。顺序、模型或前缀改变时放弃旧计费量，追加项含文件时也不给这个估计。匹配时用旧账本 input tokens 加后缀上界，其中图片用其单独的预算，且加每项和每请求余量。",
        "回归把剩余额度设在两种估计之间。读到旧记录的短追加可以预留，原有较保守估计会拒绝，余额极少时仍拒绝。记录的是输入计费量，预留之后还要等实际使用量结算。"
      ],
      evidence: [
        "prefix",
        "rest"
      ]
    },
    {
      heading: "网关返回 429 时读拒绝来源",
      body: [
        "请求已经发出，此时的 429 还需要另一层解释。另一个版本区分托管网关的密钥额度耗尽与普通限流。托管方可等待时收到脱敏原因，客户端收到最终拒绝，测试核对费用为零。不等待的 host 只把符合特征的 429 转化为该终态。普通限流及其他来源的供应商拒绝沿用原响应。",
        "可以固定状态码，换成普通限流响应体，或者保持网关拒绝正文但换状态，直接检验不同 host 行为。"
      ],
      evidence: [
        "gateway",
        "gateway-tests"
      ]
    },
    {
      heading: "用空回答触发收尾时，检查轮次记录",
      body: [
        "独立的空回复 fixture 区分有收尾预算和额度已尽。前者可尝试一次简短收尾，后者不启动新轮。`continueRan` 说明普通自动续轮的独立恢复规则：已经有模型记录或 CLI 的 turn end 时，不再因为终答为空而重发该条服务器输入。不要仅以用户看见的回答元素数量统计请求是否执行过。"
      ],
      evidence: [
        "continued",
        "empty"
      ]
    }
  ],
  verification: {
    input: "先写入一次已计费的长会话，重开 proxy 追加三项，改变预算与请求字段。另给 proxy 注入网关拒绝和限流响应，再在空终答后改变剩余额度。",
    assertion: "比对 hold/refuse、脱敏拒绝来源与费用、是否发送一次收尾。",
    limit: "静态核对三个固定版本的机制和测试断言。未运行上游测试或用真实账户核对供应商账单。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "历史费用证据只覆盖与旧请求匹配的前缀。",
    "拒绝分类和续轮确认各有独立的持久证据。"
  ],
  engineeringChecklist: [
    "将恢复请求分别改成只追加、修改模型与改写前缀，检查是否仍采用历史估计。",
    "交叉替换网关正文、状态和 host 等待配置，核对响应与记账。",
    "产出空终答并改变余额，观察收尾次数与 run 状态。"
  ]
};

export default teardown;
