import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openhands-acp-cost-currency',
  repo: 'OpenHands/software-agent-sdk',
  repoUrl: 'https://github.com/OpenHands/software-agent-sdk',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: 'cdd2e146a6bb85337a4a6f0124fe81c6ebb4ebe7',
  analyzedDate: '2026.12',
  sortOrder: 20261216,
  title: 'OpenHands ACP 同一次会话既有 USD 又有 EUR，为什么不能直接加总？',
  subtitle: '拆解 `acp_agent.py` 的币种透传与零增量守卫：保留上报币种、分币种汇总，且上报成本未变化时绝不叠加估算价。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    'ACP 代理通过 `UsageUpdate` 上报累计成本与币种（如 `EUR`）。如果 SDK 丢掉 `currency` 直接累加到 `accumulated_cost`，或者在累计成本本轮未增长（`delta == 0`）时误以为“没报成本”而去用 token 估算美元价格，账本就会把欧元和美元混成一个荒谬的数字。',
  keyFindings: [
    '`acp_agent.py` 在收到 `usage_update.cost` 时先将 `cost_recorded = True`，再计算 `delta = usage_update.cost.amount - last_cost`；仅当 `delta > 0` 时调用 `metrics.add_cost(delta, currency=usage_update.cost.currency)`，保留真实上报币种。',
    '上报的累计成本本轮没有增加（`delta == 0`）代表“这一轮真实新增成本为 0”，而不是“缺省成本”：因为 `cost_recorded` 已置为 `True`，后续绝不会触发 `_estimate_cost_from_tokens` 往欧元账本上硬塞估算美元。',
    '当 `PromptResponse` 完全没有配套 `UsageUpdate` 时，不捏造成本（`accumulated_cost == 0.0`、`len(costs) == 0`），仅正常记录 token 用量。',
  ],
  sourceFiles: [
    {
      id: 'acp-cost-currency-record',
      path: 'openhands-sdk/openhands/sdk/agent/acp_agent.py',
      symbol: 'cost_recorded',
      lines: [2315, 2334],
      role: '区分“已上报成本（哪怕增量 0）”与“未上报成本”，透传 `usage_update.cost.currency` 给 `metrics.add_cost()`。',
    },
    {
      id: 'test-acp-currency-keep',
      path: 'tests/sdk/agent/test_acp_agent.py',
      symbol: 'test_step_keeps_the_currency_the_agent_reports',
      lines: [3918, 3931],
      role: '验证代理上报 `EUR` 时，`snapshot.currency == "EUR"` 而不会被默认当成美元。',
    },
    {
      id: 'test-acp-unchanged-no-estimate',
      path: 'tests/sdk/agent/test_acp_agent.py',
      symbol: 'test_step_adds_no_estimate_when_the_reported_cost_did_not_move',
      lines: [3932, 3965],
      role: '连续两轮上报相同累计 `2.0 EUR` 时不调用 `_estimate_cost_from_tokens`，`cost_by_currency == {"EUR": 2.0}`；同时对照无 `UsageUpdate` 时不写成本。',
    },
  ],
  diagramTitle: 'OpenHands ACP 成本记账：币种保留与“零增量不估算”守卫',
  diagramCaption: '先判断有没有收到代理的 cost 报告（cost_recorded），再算增量；绝不把未增长的 EUR 成本错补成估算 USD。',
  diagramSvg: `<svg viewBox="0 0 820 242" width="820" height="242" role="img" aria-label="OpenHands ACP 成本币种与零增量守卫流程">
  <rect x="1" y="1" width="818" height="240" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="186" height="146" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="111" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">收到本轮 ACP 响应</text>
  <text x="111" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">检查 usage_update.cost</text>
  <text x="111" y="110" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">按 session 维护</text>
  <text x="111" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">_last_cost_by_session</text>

  <path d="M208 58h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M208 102h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M208 144h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="240" y="24" width="562" height="42" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="42" font-size="12" font-weight="700" fill="var(--accent)">有 cost 且 delta &gt; 0 → 按原币种累加</text>
  <text x="256" y="58" font-size="11.5" fill="var(--text-secondary)">cost_recorded = True；metrics.add_cost(delta, currency=usage_update.cost.currency)</text>

  <rect x="240" y="76" width="562" height="42" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="94" font-size="12" font-weight="700" fill="var(--accent)">有 cost 但 delta == 0 → 不再叠加 token 估算</text>
  <text x="256" y="110" font-size="11.5" fill="var(--text-secondary)">cost_recorded 仍为 True；_estimate_cost_from_tokens 不被调用，避免欧元账本混入美元估算</text>

  <rect x="240" y="128" width="562" height="42" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="146" font-size="12" font-weight="700" fill="var(--accent)">无 UsageUpdate.cost → 仅记 token，不凭空猜价</text>
  <text x="256" y="162" font-size="11.5" fill="var(--text-secondary)">accumulated_cost 保持 0，保留 token_usages 记录</text>

  <rect x="18" y="186" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="209" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">跨币种按 cost_by_currency 独立分桶；SDK 成本追踪不等同于第三方账单或汇率换算。</text>
</svg>`,
  sections: [
    {
      heading: '为什么把币种丢掉或把“零增量”当成“缺数据”会污染账本',
      body: [
        '在 OpenHands ACP（Agent Client Protocol）集成里，不同上游代理报告的计费币种并不都是美元（例如某些代理会直接上报 `EUR`）。如果指标系统把所有数字直接相加，USD 和 EUR 就会被悄悄混成一个无法对账的总数。`acp_agent.py`（L2320-2328）把 `usage_update.cost.currency` 原样传进 `metrics.add_cost(delta, currency=...)`，由指标层按币种分别记录（`cost_by_currency`）。',
        '更隐蔽的问题在于“累计成本没变”的回合：很多 ACP 代理在 `UsageUpdate` 里发的是会话级累计金额（例如第一轮 `2.0 EUR`，第二轮仍是 `2.0 EUR`，因此 `delta = 0`）。如果代码用 `if delta > 0: cost_recorded = True` 来判断“本轮有没有报成本”，第二轮就会误以为代理没报成本，转头调用 `_estimate_cost_from_tokens()` 按美元价表再估算一笔钱叠上去。',
      ],
      evidence: ['acp-cost-currency-record'],
    },
    {
      heading: '源码里的三组单测对照：币种保留、零增量不估算、无上报不猜价',
      body: [
        '`acp_agent.py` 在进入 `if usage_update is not None and usage_update.cost is not None:` 的第一行就把 `cost_recorded = True` 锁死，再判断 `if delta > 0:` 是否追加增量。',
        '`test_acp_agent.py` 用三组紧邻的用例验证了这一边界：`test_step_keeps_the_currency_the_agent_reports` 确认上报 `2.0 EUR` 后 `snapshot.currency == "EUR"`；`test_step_adds_no_estimate_when_the_reported_cost_did_not_move` 连续两轮上报 `2.0 EUR`，断言 `_estimate_cost_from_tokens` 一次也没被调用、`cost_by_currency == {"EUR": 2.0}` 且 `costs` 只有 1 条记录；`test_step_no_cost_when_usage_update_missing` 则对照完全没有 `UsageUpdate` 的情况，确认仅记 `token_usages` 而不凭空补写成本。',
      ],
      evidence: ['test-acp-currency-keep', 'test-acp-unchanged-no-estimate'],
      callout: {
        type: 'warning',
        title: '静态核对与边界说明',
        content:
          '本轮未在本地安装 `openhands-sdk` 依赖运行 pytest，也未接入真实第三方 ACP 代理报文或汇率换算服务；结论基于固定提交 `cdd2e146` 的源码与单测静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `cdd2e146` 的 `acp_agent.py` 与 `test_acp_agent.py`：包含单轮 EUR 成本、两轮相同累计 EUR 成本（`delta == 0`）以及无 `UsageUpdate` 的三组测试。',
    assertion:
      '上报币种原样写入 `metrics.add_cost(..., currency=...)`；累计成本未增长时不触发 `_estimate_cost_from_tokens`；无 `UsageUpdate` 时不伪造成本。',
    result:
      '本轮未在本地安装 `openhands-sdk` 依赖运行 pytest；结论基于固定提交 `cdd2e146a6bb85337a4a6f0124fe81c6ebb4ebe7` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 3 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未覆盖真实外部 ACP 服务报文格式变更或跨币种汇率折算。',
    command:
      '在 software-agent-sdk 仓库安装测试依赖后运行：pytest -q tests/sdk/agent/test_acp_agent.py -k "currency or reported_cost_did_not_move or usage_update_missing"',
  },
  invariants: [
    'ACP 成本增量必须携带上报的 `currency` 进入分币种统计，不得把不同币种直接标量相加。',
    '只要本轮收到了 `usage_update.cost`，即使 `delta == 0` 也视为“已报告真实成本”，禁止叠加 token 估算成本。',
  ],
  codeExcerpts: [
    {
      title: '先锁定 cost_recorded，再按 delta > 0 记原币种增量',
      lang: 'python',
      code: `cost_recorded = False
if usage_update is not None and usage_update.cost is not None:
    cost_recorded = True  # 即使 delta == 0 也代表代理已给出口径，不再估算
    delta = usage_update.cost.amount - last_cost
    if delta > 0:
        metrics.add_cost(delta, currency=usage_update.cost.currency)`,
      caption: '本站伪代码，提炼 `acp_agent.py` 保留币种并防止零增量触发二次估算的关键逻辑。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.16',
      ref: 'cdd2e14',
      url: 'https://github.com/OpenHands/software-agent-sdk/commit/cdd2e146a6bb85337a4a6f0124fe81c6ebb4ebe7',
      change: '在 `acp_agent.py` 中透传 ACP `UsageUpdate.cost.currency`，并明确已上报零增量成本不触发 token 估算补价。',
    },
  ],
  engineeringChecklist: [
    '多供应商/多代理成本记账务必用 `dict[currency, float]` 分桶，不要用一个无单位浮点数直接累加。',
    '严格区分“上游明确报了 0 增量”和“上游没报成本”，避免对零增量回合二次叠算估算价。',
    '在 UI 和报表里把代理上报成本与估算成本分开标注，不要拿估算值充当财务发票。',
  ],
  relatedLessonIds: ['evals-and-verification', 'tools-and-mcp'],
  relatedArticleIds: ['anthropic-demystifying-evals'],
};

export default teardown;
