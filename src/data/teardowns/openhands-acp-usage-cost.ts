import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openhands-acp-usage-cost',
  repo: 'OpenHands/software-agent-sdk',
  repoUrl: 'https://github.com/OpenHands/software-agent-sdk',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '0efcf286e2972ecf67ddfc4cbaa3f706e30aaeff',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'OpenHands ACP 从 token 派生费用时，怎样避免把成本报两遍？',
  subtitle: '拆解 `acp_agent.py` 的 `_estimate_cost_from_tokens`：分桶计价缓存与思考 token、尊重显式零费率，且绝不叠加在代理已上报成本之上。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '部分 ACP 代理不发送 `UsageUpdate.cost`，只返回 token 用量，需要 SDK 从 token 派生估算成本。如果把派生成本叠在代理已报成本（包括显式 0 成本）上，或者把 `cache_read` 的显式 0 费率当成“缺失”回退成原价，估算账本就会严重虚高。OpenHands 明确划清了“代理上报优先”“分桶独立计价”和“未知模型归零告警”三条边界。',
  keyFindings: [
    '`_estimate_cost_from_tokens()`（`acp_agent.py` L1105-1147）把 `input_tokens`、`output_tokens`、`cache_read_tokens`、`cache_write_tokens` 与 `reasoning_tokens`（按 `output_cost` 计价）各自独立分桶相加，不从 `input_tokens` 中重复扣减；缓存费率仅在模型表**完全缺少**该键时回退为 `input_cost`，显式配置为 `0` 则按免费计。',
    '若模型在 `litellm.model_cost` 中无定价（`not input_cost and not output_cost`），仅按模型告警一次（`_warn_unknown_acp_pricing`）并返回 `0.0`，不捏造估算值。',
    '`test_acp_agent.py`（L6624-6780）用五组测试逐一验证：已有代理成本不叠算派生值、代理报 `0` 成本同样阻断派生值、无代理成本时正常派生、纯缓存响应正常记 token 与派生成本、缓存分桶按各自费率计价。估算值仅供可观测参考，绝不当真实发票。',
  ],
  sourceFiles: [
    {
      id: 'acp-estimate-cost-tokens',
      path: 'openhands-sdk/openhands/sdk/agent/acp_agent.py',
      symbol: '_estimate_cost_from_tokens',
      lines: [1105, 1148],
      role: '按 `litellm.model_cost` 分桶计算输入、输出、缓存读写与思考 token 费用，尊重显式 0 费率并对未知模型单次告警返 0。',
    },
    {
      id: 'test-acp-derived-cost',
      path: 'tests/sdk/agent/test_acp_agent.py',
      symbol: 'test_derived_estimate_not_stacked_on_provider_cost',
      lines: [6624, 6700],
      role: '对照已有代理成本不叠算、代理显式报 0 成本阻断派生成本、以及无代理成本时正常走派生估算。',
    },
    {
      id: 'test-acp-cache-buckets',
      path: 'tests/sdk/agent/test_acp_agent.py',
      symbol: 'test_derived_estimate_prices_cache_buckets',
      lines: [6738, 6785],
      role: '验证纯缓存命中响应及缓存读写分桶的独立计价与显式 0 费率语义。',
    },
  ],
  diagramTitle: 'OpenHands ACP 派生成本决策树：绝不与代理上报成本叠算',
  diagramCaption: '先看代理是否上报了成本（含显式 0）；仅在完全未报成本时才按分桶单价估算，未知模型返 0 并单次告警。',
  diagramSvg: `<svg viewBox="0 0 820 242" width="820" height="242" role="img" aria-label="OpenHands ACP token 派生成本与防重报规则">
  <rect x="1" y="1" width="818" height="240" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="186" height="146" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="111" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">ACP 回合结束</text>
  <text x="111" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">检查代理是否报 cost</text>
  <text x="111" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">含缓存与思考 token</text>

  <path d="M208 58h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M208 104h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M208 148h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="240" y="24" width="562" height="42" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="42" font-size="12" font-weight="700" fill="var(--accent)">代理已上报 cost（哪怕 amount == 0）→ 阻断派生估算</text>
  <text x="256" y="58" font-size="11.5" fill="var(--text-secondary)">绝不叠算两遍费用</text>

  <rect x="240" y="76" width="562" height="42" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="94" font-size="12" font-weight="700" fill="var(--accent)">无代理 cost 且模型有价表 → 分桶累加（含显式 0 费率）</text>
  <text x="256" y="110" font-size="11.5" fill="var(--text-secondary)">input + output + cache_read + cache_write + reasoning*output_cost</text>

  <rect x="240" y="128" width="562" height="42" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="146" font-size="12" font-weight="700" fill="var(--accent)">无代理 cost 且模型未知 → 单次告警并返回 0.0</text>
  <text x="256" y="162" font-size="11.5" fill="var(--text-secondary)">保留 token 用量，不凭空猜测未知模型单价</text>

  <rect x="18" y="186" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="209" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">基于本地价表的估算值仅供可观测趋势分析，绝不能当成供应商真实发票。</text>
</svg>`,
  sections: [
    {
      heading: '为什么缓存与思考 token 派生计费最容易算重或算错',
      body: [
        '在 `_estimate_cost_from_tokens()`（`acp_agent.py` L1105-1147）中，OpenHands 显式避开了两个高频计费坑：第一，用 `info.get("cache_read_input_token_cost", input_cost)` 而不是 `info.get(...) or input_cost`——后者会把模型价表里显式写的 `0` 费率（免费缓存读）当成 falsy 值误回退成原价 `input_cost`；第二，思考 token（`reasoning_tokens`）按 `output_cost` 计价并与未缓存输入、输出、缓存读写分桶直接相加。',
        '更重要的是防重报原则：`test_acp_agent.py`（L6624-6785）对照了代理已报正成本、代理显式报 `0` 成本、无代理成本以及纯缓存响应四种情形——只要代理上报过成本（哪怕是 `0`），派生估算就彻底闭嘴，防止同一回合被报两遍费用。',
      ],
      evidence: ['acp-estimate-cost-tokens', 'test-acp-derived-cost', 'test-acp-cache-buckets'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `openhands-sdk` 依赖运行 pytest；结论基于固定提交 `0efcf286` 源码与单测静态核对，且 `litellm.model_cost` 派生估算不等同供应商账单。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `0efcf286` 的 `acp_agent.py` 与 `test_acp_agent.py`：对照已有成本、显式 0 成本、无成本派生、纯缓存响应与未知模型。',
    assertion:
      '已有成本与显式 0 成本均阻断派生估算；无成本时按分桶费率计算且尊重显式 0 缓存费率；未知模型单次告警返回 `0.0`。',
    result:
      '本轮未在本地安装 `openhands-sdk` 依赖运行 pytest；结论基于固定提交 `0efcf286e2972ecf67ddfc4cbaa3f706e30aaeff` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 3 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未核对 `litellm.model_cost` 价表更新滞后或企业定制合同价差异。',
    command:
      '在 software-agent-sdk 仓库安装测试依赖后运行：pytest -q tests/sdk/agent/test_acp_agent.py -k "derived_estimate or cache_only_response"',
  },
  invariants: [
    '只要上游代理已报告成本（含显式 `0`），禁止再叠加从 token 派生的估算成本。',
    '查询缓存单价必须区分“键缺失（回退 `input_cost`）”与“显式 `0` 费率（免费）”，不得用 `or` 吞掉 `0`。',
  ],
  codeExcerpts: [
    {
      title: '尊重显式 0 费率的分桶估算',
      lang: 'python',
      code: `cache_read_cost = info.get("cache_read_input_token_cost", input_cost)  # 显式 0 不回退
cache_write_cost = info.get("cache_creation_input_token_cost", input_cost)
return (
    input_tokens * input_cost
    + output_tokens * output_cost
    + cache_read_tokens * cache_read_cost
    + cache_write_tokens * cache_write_cost
    + reasoning_tokens * output_cost
)`,
      caption: '摘自 `acp_agent.py` L1137-1145。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '0efcf28',
      url: 'https://github.com/OpenHands/software-agent-sdk/commit/0efcf286e2972ecf67ddfc4cbaa3f706e30aaeff',
      change: '在 `acp_agent.py` 中完善 token 派生成本分桶计价、显式 0 费率与“代理已报成本（含 0）不叠算”守卫。',
    },
  ],
  engineeringChecklist: [
    '写价表查询时永远用 `dict.get(key, default)` 而不是 `dict.get(key) or default`，避免把合法的 `0.0` 免费费率覆盖成原价。',
    '把“上游已上报成本”和“本地估算成本”设为互斥路径，避免出现双倍计费。',
    '对不在价表里的未知模型只记一次告警并返 0，不要刷爆日志也不要猜价。',
  ],
  relatedLessonIds: ['evals-and-verification', 'tools-and-mcp'],
  relatedArticleIds: ['anthropic-demystifying-evals'],
};

export default teardown;
