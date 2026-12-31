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
  title: 'OpenHands 的 ACP 账单如何区分零增量、缺报与估算？',
  subtitle: '按会话累计费用，再核对缺报时的五项估值',
  domain: '成本与预算',
  mechanisms: ['用量统计', '协议适配'],
  scenarios: ['控制调用成本'],
  difficulty: '入门',
  readMinutes: 3,
  oneLiner: '上一轮累计费用是 2 欧元，这轮仍是 2 欧元，但模型确实生成了新 token。要不要再按单价补一笔钱？',
  keyFindings: ['成本字段存在与本次增量大于零是不同判断。', '缓存读价显式为零和没有提供缓存读价会得到不同估值。'],
  sourceFiles: [
    {
      id: 'ref-1',
      path: 'openhands-sdk/openhands/sdk/agent/acp_agent.py',
      symbol: 'cost_recorded',
      lines: [2319, 2359],
      role: '费用来源、增量比较及估算入口',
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
    {
      id: 'case-114-0',
      path: 'openhands-sdk/openhands/sdk/agent/acp_agent.py',
      symbol: '_estimate_cost_from_tokens',
      lines: [1105, 1148],
      role: '按 `litellm.model_cost` 分桶计算输入、输出、缓存读写与思考 token 费用，尊重显式 0 费率并对未知模型单次告警返 0。',
      commitSha: '0efcf286e2972ecf67ddfc4cbaa3f706e30aaeff',
    },
    {
      id: 'case-114-1',
      path: 'tests/sdk/agent/test_acp_agent.py',
      symbol: 'test_derived_estimate_not_stacked_on_provider_cost',
      lines: [6624, 6700],
      role: '对照已有代理成本不叠算、代理显式报 0 成本阻断派生成本、以及无代理成本时正常走派生估算。',
      commitSha: '0efcf286e2972ecf67ddfc4cbaa3f706e30aaeff',
    },
    {
      id: 'case-114-2',
      path: 'tests/sdk/agent/test_acp_agent.py',
      symbol: 'test_derived_estimate_prices_cache_buckets',
      lines: [6766, 6789],
      role: '带完整费率和最后求和断言的用例',
      commitSha: '0efcf286e2972ecf67ddfc4cbaa3f706e30aaeff',
    },
  ],
  diagramTitle: '按测试费率复算一次估值',
  diagramCaption: '以下仅使用固定提交测试中的模拟费率，合计 0.00221。',
  diagramSvg: `<svg viewBox="0 0 820 304" width="820" height="304" role="img" aria-label="按测试费率复算一次估值">
<rect x="1" y="1" width="818" height="302" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
<text x="26" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">类别和数量</text>
<text x="299" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">每 token 单价</text>
<text x="551" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">分项金额</text>
<path d="M16 48H804" stroke="var(--border)" />
<text x="26" y="79" font-size="15" font-weight="500" fill="var(--text)">输入 1000</text>
<text x="299" y="79" font-size="15" font-weight="500" fill="var(--text)">0.0000005</text>
<text x="551" y="79" font-size="15" font-weight="650" fill="var(--accent)">0.00050</text>
<path d="M16 96H804" stroke="var(--border)" />
<text x="26" y="127" font-size="15" font-weight="500" fill="var(--text)">输出 500</text>
<text x="299" y="127" font-size="15" font-weight="500" fill="var(--text)">0.000003</text>
<text x="551" y="127" font-size="15" font-weight="650" fill="var(--accent)">0.00150</text>
<path d="M16 144H804" stroke="var(--border)" />
<text x="26" y="175" font-size="15" font-weight="500" fill="var(--text)">缓存读取 900</text>
<text x="299" y="175" font-size="15" font-weight="500" fill="var(--text)">0.0000001</text>
<text x="551" y="175" font-size="15" font-weight="650" fill="var(--accent)">0.00009</text>
<path d="M16 192H804" stroke="var(--border)" />
<text x="26" y="223" font-size="15" font-weight="500" fill="var(--text)">缓存写入 50</text>
<text x="299" y="223" font-size="15" font-weight="500" fill="var(--text)">0.0000006</text>
<text x="551" y="223" font-size="15" font-weight="650" fill="var(--accent)">0.00003</text>
<path d="M16 240H804" stroke="var(--border)" />
<text x="26" y="271" font-size="15" font-weight="500" fill="var(--text)">思考 30</text>
<text x="299" y="271" font-size="15" font-weight="500" fill="var(--text)">0.000003</text>
<text x="551" y="271" font-size="15" font-weight="650" fill="var(--accent)">0.00009</text>
</svg>`,
  sections: [
    {
      heading: '先记录是否拿到了上报值',
      body: [
        '只要存在费用对象，`cost_recorded` 就为真。随后才按会话取出上一笔累计金额，相减得到增量。只有正增量会调用 `add_cost`，币种沿用上报值。',
        '本轮没有增加费用，仍然属于已上报。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '缺少金额和缺少整次更新也要区分',
      body: [
        '测试先确认 2 欧元仍按 EUR 记录。相同费用再次上报时，估算器不应被调用，费用列表仍只有一笔。另一组用例没有用量更新，费用为空而 token 统计仍有一条。',
        '只有满足估算入口的其他条件时，缺少金额才允许按 token 推算。',
      ],
      evidence: ['test-acp-currency-keep', 'test-acp-unchanged-no-estimate'],
    },
    {
      heading: '需要估算时，如何验算五个分项？',
      body: [
        '另看 `0efcf286` 的模拟费率。输入 1000、输出 500、缓存读 900、缓存写 50、思考 30。测试用输入单价 0.0000005、输出单价 0.000003，缓存读写分别为 0.0000001 和 0.0000006。',
        '五项依次得到 0.0005、0.0015、0.00009、0.00003 和 0.00009，合计 0.00221。思考 token 在这个函数里使用输出单价。缓存单价缺失才使用输入单价，明确设置为零时仍按零处理。',
        '价格表没有可用价格时，函数可能返回 0。它代表估算不可用，和供应方明确报告 0 必须在排查时区分。以上数字只用于复算单测。',
      ],
      evidence: ['case-114-0', 'case-114-1', 'case-114-2'],
    },
  ],
  verification: {
    input: '同一会话两次报告 2 欧元，另测已知分项单价但缺少费用的输入。',
    assertion: '已上报时费用仍为 2 欧元，重复上报不调用估算器。另一提交的模拟单价合计 0.00221。',
    result: '已在固定版本 cdd2e146 核对 cost_recorded、test_step_keeps_the_currency_the_agent_reports、test_step_adds_no_estimate_when_the_reported_cost_did_not_move。 另核对 0efcf286。有费用上报时不叠加估算，估算时缓存读写和推理分别计价。',
    limit: '本次未运行上游测试。没有验证汇率换算，不能直接把不同币种求和。',
  },
  invariants: ['只要本次有明确费用上报，就不能因增量为零而额外估价。'],
  evolutionLog: [
    {
      date: '2026.12.16',
      ref: 'cdd2e14',
      url: 'https://github.com/OpenHands/software-agent-sdk/commit/cdd2e146a6bb85337a4a6f0124fe81c6ebb4ebe7',
      change: '在 `acp_agent.py` 中透传 ACP `UsageUpdate.cost.currency`，并明确已上报零增量成本不触发 token 估算补价。',
    },
    {
      date: '2026.12.24',
      ref: '并稿 openhands-acp-usage-cost',
      url: 'https://github.com/OpenHands/software-agent-sdk/commit/0efcf286e2972ecf67ddfc4cbaa3f706e30aaeff',
      change: '有费用上报时不叠加估算，估算时缓存读写和推理分别计价。',
    },
    {
      date: '2026.12.24',
      ref: '审校 cdd2e146',
      url: 'https://github.com/OpenHands/software-agent-sdk/commit/cdd2e146a6bb85337a4a6f0124fe81c6ebb4ebe7',
      change: '成本字段存在与本次增量大于零是不同判断。',
    },
  ],
  engineeringChecklist: [
    '同一个会话连续上报两次 2 欧元，再省略一次用量更新。',
    '分别比较币种、费用记录条数、token 统计和估算器调用次数。',
    '用单测的五组数量和费率复算，再把缓存读价设为零，确认不会回退到输入价。',
  ],
  relatedLessonIds: ['evals-and-verification', 'tools-and-mcp'],
  relatedArticleIds: ['anthropic-demystifying-evals'],
};

export default teardown;
