import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-benchmark-model-limits',
  repo: 'langchain-ai/deepagents',
  repoUrl: 'https://github.com/langchain-ai/deepagents',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: 'eefad42cead7919b3ff0f0894af68c4f47dbb8b0',
  analyzedDate: '2026.12',
  sortOrder: 20261217,
  title: 'DeepAgents 用不同模型跑同一套评测，上下文与输出额度从哪里取才不混口径？',
  subtitle: '拆解 `.github/scripts/evals/model_limits.py`：统一读取 profile 与覆盖表、压制“满窗输出上限”，以及配置解析与真实限额的边界。',
  domain: '评测与训练',
  mechanisms: ['预算分配', '参数校验'],
  scenarios: ['评测结果失真', '上下文超长'],
  difficulty: '入门',
  readMinutes: 6,
  oneLiner:
    '同一套 Harbor 基准要横向对比 Codex、Claude Code、Pi、Copilot 驱动不同模型。若各 CLI 认不出新模型就各自回退到 128K–258K 提前压缩，或照搬某些目录里“最大输出 = 最大窗口”的数值把输入空间挤没，跑出来的评测分数根本不在同一个口径上。',
  keyFindings: [
    '`model_limits.py` 为多套评测 harness 提供单一额度解析入口：先读 `init_chat_model(spec, api_key="unused").profile`，再按字段用 `PROFILE_OVERRIDES` 覆盖，缺失或非整型字段输出 `None`（CLI 打印 `null`）。',
    '当目录给出的 `max_output_tokens >= int(window * 0.95)` 时，`limits()` 会将其封顶为 `window // 4`（例如 1,048,576 压到 262,144），防止 harness 从窗口里扣除输出预留后把输入空间扣成 0。',
    '脚本只负责把配置口径统一传给各 harness 的命令行参数，不发真实模型请求，也不等同于服务端实时限额或最终评测成绩。',
  ],
  sourceFiles: [
    {
      id: 'limits-resolve',
      path: '.github/scripts/evals/model_limits.py',
      symbol: 'limits',
      lines: [22, 47],
      role: '按字段合并 `profile` 与 `PROFILE_OVERRIDES`，过滤非整型值，并对占比 `>= 95%` 的满窗输出上限按 `window // 4` 封顶。',
    },
    {
      id: 'cli-null',
      path: '.github/scripts/evals/model_limits.py',
      symbol: 'load_profile',
      lines: [49, 75],
      role: '用占位 `api_key="unused"` 无网络读取 LangChain 模型 profile，CLI 以 `<window> <output>` 输出并将缺失项标为 `null`。',
    },
    {
      id: 'test-limits',
      path: '.github/scripts/tests/evals/test_model_limits.py',
      symbol: 'test_full_window_output_is_capped_at_a_quarter',
      lines: [6, 47],
      role: '对照完整 profile、无 profile + 覆盖表、缺失/非整型字段、CLI 打印 `null` 以及满窗输出被封顶至四分之一窗口。',
    },
  ],
  diagramTitle: '多 Harness 横向评测的模型额度统一解析流程',
  diagramCaption: '先合并 profile 与静态覆盖表，再过滤非法值并修正满窗输出上限；仅解决配置口径统一，不代表真实 API 限额。',
  diagramSvg: `<svg viewBox="0 0 820 238" width="820" height="238" role="img" aria-label="DeepAgents 评测模型额度统一解析流程">
  <rect x="1" y="1" width="818" height="236" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="16" y="18" width="246" height="156" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="139" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">1. 来源合并</text>
  <text x="139" y="78" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">LangChain model.profile</text>
  <text x="139" y="104" font-size="11.5" text-anchor="middle" fill="var(--text)">+ PROFILE_OVERRIDES[spec]</text>
  <text x="139" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">按字段覆盖，未知 provider → {}</text>
  <text x="139" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">非 int 字段归一为 None</text>

  <path d="M266 96h16m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="287" y="18" width="246" height="156" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="410" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">2. 满窗输出封顶</text>
  <text x="410" y="78" font-size="11.5" text-anchor="middle" fill="var(--text)">output &gt;= int(window * 0.95)?</text>
  <text x="410" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">是 → 封顶为 window // 4</text>
  <text x="410" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">例：1,048,576 → 262,144</text>
  <text x="410" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">否 → 保留原 max_output_tokens</text>

  <path d="M537 96h16m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="558" y="18" width="246" height="156" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="681" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">3. 分发给各 Harness</text>
  <text x="681" y="78" font-size="11.5" text-anchor="middle" fill="var(--text)">stdout: "&lt;window&gt; &lt;output&gt;"</text>
  <text x="681" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">缺失项输出 "null"</text>
  <text x="681" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">Codex / Claude Code / Pi</text>
  <text x="681" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">各自映射到自身 CLI 开关</text>

  <rect x="16" y="188" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="211" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">配置解析成功不等于模型真实可用窗口，也不自动保证评测结果或压缩策略在各 harness 间完全等价。</text>
</svg>`,
  sections: [
    {
      heading: '为什么评测脚本要自己维护一套额度解析入口',
      body: [
        '在横向对比多种编程 Agent CLI 时，每个 CLI 内置的模型表更新节奏不同：遇到不认识的新模型名，CLI 往往会保守回退到 128K–258K 窗口并过早触发上下文压缩，导致对比结果反映的是“谁认出了模型名”而不是真实能力差异。',
        '`model_limits.py`（commit `eefad42c`）把额度解析抽成一个 79 行的单一入口：`load_profile()` 用占位密钥 `api_key="unused"` 构造 LangChain 模型对象并读取静态 `model.profile`（不发网络请求，未知 provider 返回 `{}`）；`limits()` 再按字段叠加 `PROFILE_OVERRIDES`（覆盖表优先），把非整型或缺省项统一转为 `None`，由 CLI 打印 `<max_input_tokens> <max_output_tokens>`（缺失打 `null`）。',
      ],
      evidence: ['limits-resolve', 'cli-null', 'test-limits'],
    },
    {
      heading: '95% 阈值封顶与两个需要注意的边界',
      body: [
        '部分模型目录会把 `max_output_tokens` 直接填成与 `max_input_tokens` 相等（例如两者都是 `1_048_576`）。如果直接原样传给会从窗口里扣除输出预留的 harness，剩余可用输入预算就会归零。因此 `limits()` 加了一条规则：只要 `output >= int(window * 0.95)`，就把输出上限封顶到 `window // 4`（`test_full_window_output_is_capped_at_a_quarter` 验证 1,048,576 被压成 262,144，而低于阈值的 262,144 保持不变）。',
        '有两点边界不能混淆：第一，`model_limits.py` 只解析静态配置目录与本地覆盖表，如果云端模型实际收紧了窗口或账号配额不同，它不会发现，更不能把配置解析正确当成评测成绩本身有效；第二，Python 中 `bool` 是 `int` 子类（`isinstance(True, int)` 为真），虽然上游单测检查了 `"big"` 这类字符串被归为 `None`，若外部 profile 误写布尔值仍需额外防范。',
      ],
      evidence: ['limits-resolve', 'test-limits'],
    },
  ],
  verification: {
    input:
      '固定提交 `eefad42c` 的 `model_limits.py` 与 `test_model_limits.py`：完整 profile、无 profile + `PROFILE_OVERRIDES`、缺失/非整型字段、CLI 输出 `null` 与满窗输出（`1_048_576 / 1_048_576`）样本。',
    assertion:
      '完整 profile 原样返回双值；覆盖表补齐无 profile 模型；缺失与 `"big"` 返回 `None` 且 CLI 打印 `null`；满窗输出封顶为 `window // 4`（`262_144`）。',
    result:
      '本轮未在本地执行 pytest；结论基于固定提交 `eefad42cead7919b3ff0f0894af68c4f47dbb8b0` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 3 条引用路径、行号与符号文本。',
    limit:
      '未执行本地 pytest；脚本本身不请求真实模型 API，无法验证厂商实时限额或各下游 harness 映射参数后的实际压缩效果。',
    command:
      '在 deepagents 仓库根目录运行：PYTHONPATH=.github/scripts/evals pytest -q .github/scripts/tests/evals/test_model_limits.py',
  },
  invariants: [
    '`PROFILE_OVERRIDES` 按字段覆盖 `profile`，缺失或非整型字段归一为 `None`（CLI 输出 `null`）。',
    '当 `max_output_tokens >= int(window * 0.95)` 时，输出上限自动封顶为 `window // 4`，避免挤占全部输入窗口。',
    '参数个数不为 1 时 CLI 返回退出码 2 并在 stderr 打印用法，不输出半截配置。',
  ],
  codeExcerpts: [
    {
      title: '字段级覆盖与满窗输出封顶',
      lang: 'python',
      code: `merged = {**profile, **PROFILE_OVERRIDES.get(spec, {})}
window = merged.get("max_input_tokens") if isinstance(merged.get("max_input_tokens"), int) else None
output = merged.get("max_output_tokens") if isinstance(merged.get("max_output_tokens"), int) else None
if window is not None and output is not None and output >= int(window * 0.95):
    output = window // 4`,
      caption: '摘自 `model_limits.py` 的核心口径统一逻辑：字段级覆盖 + 防止满窗输出上限吃光输入空间。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.17',
      ref: 'eefad42',
      url: 'https://github.com/langchain-ai/deepagents/commit/eefad42cead7919b3ff0f0894af68c4f47dbb8b0',
      change: '新增统一评测模型额度解析脚本 `model_limits.py`，按字段合并 LangChain profile 与覆盖表并对满窗输出上限做四分之一窗口封顶。',
    },
  ],
  engineeringChecklist: [
    '横向评测多个 Agent CLI 时，把上下文窗口与输出上限抽成单一解析脚本并注入各 CLI，避免未识别模型回退到过小默认窗口。',
    '对接第三方模型目录时检查 `max_output_tokens` 是否等于总窗口，防止预留输出预算后把可用输入空间扣空。',
    '在评测报告中同时记录解析后的窗口/输出配置与实际供应商返回错误，不把静态配置等同于线上真实限额。',
  ],
  relatedLessonIds: ['evals-and-verification', 'context-engineering'],
  relatedArticleIds: ['anthropic-demystifying-evals', 'meituan-merchant-agent-eval'],
};

export default teardown;
