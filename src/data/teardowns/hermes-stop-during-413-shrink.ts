import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'hermes-stop-during-413-shrink',
  repo: 'NousResearch/hermes-agent',
  repoUrl: 'https://github.com/NousResearch/hermes-agent',
  language: 'Python',
  subsystem: 'compaction',
  commitSha: '76b6726636dfcb3e3e2f22be4022b4fe88c01349',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'Hermes 413 重试正在缩输入，用户点停止还能发下一次模型请求吗？',
  subtitle: '拆解 `agent/turn_overflow.py` 的停止优先契约：无论 413 压缩成功缩小还是压缩失败，点 Stop 后一律以 `interrupted` 终止且不再发请求。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '模型网关返回 `413 Payload Too Large` 时，Agent 会进入压缩/瘦身重试循环。如果用户恰巧在缩输入的过程中点了 Stop，一旦压缩返回后忘记复查中断标志，或者在压缩失败走兜底路径时继续尝试下一档重试，就会违背用户意图再发一次模型请求。Hermes 在 `turn_overflow.py` 中让 `stopped()` 优先级高于压缩结果与耗尽判定。',
  keyFindings: [
    '`turn_overflow.py`（L175-210）将用户中断收敛为独立的 `stopped()` 裁决（`OverflowVerdict`），在压缩尝试前后、重试暂停期以及压缩后重启点均检查停止信号，确保中断态优先于超时耗尽或压缩降级继续执行。',
    '`test_stop_during_a_413_request_shrink_ends_interrupted_without_another_request`（`test_overflow_stop_and_safe_exhaustion.py` L335-358）对“压缩实际缩小了输入（`shrank=True`）”和“压缩失败（`shrank=False`）”两条路径分别触发 Stop，验证两者均以 `interrupted` 结束且绝不再发起下一次模型请求。',
    '同时，`test_only_a_history_overflow_sets_compression_exhausted` 区分了真正的历史溢出与非历史类 413，防止误把单条超大请求打成历史压缩耗尽。',
  ],
  sourceFiles: [
    {
      id: 'hermes-overflow-stopped',
      path: 'agent/turn_overflow.py',
      symbol: 'stopped',
      lines: [175, 225],
      role: '定义溢出重试计数、`stopped()` 中断裁决与压缩执行入口，保证停止信号优先阻断后续重试请求。',
    },
    {
      id: 'test-hermes-413-stop',
      path: 'tests/agent/test_overflow_stop_and_safe_exhaustion.py',
      symbol: 'test_stop_during_a_413_request_shrink_ends_interrupted_without_another_request',
      lines: [330, 358],
      role: '参数化测试 413 缩输入成功与缩输入失败两条路径上触发 Stop，验证均以 `interrupted` 收尾且不再发模型请求。',
    },
  ],
  diagramTitle: 'Hermes 413 缩输入期间点 Stop：无论缩小成功与否，均以 interrupted 终止',
  diagramCaption: '停止信号在压缩返回后立即生效，优先于重试循环与耗尽兜底，杜绝用户喊停后仍多发一次请求。',
  diagramSvg: `<svg viewBox="0 0 820 236" width="820" height="236" role="img" aria-label="Hermes 413 缩输入期间停止优先机制">
  <rect x="1" y="1" width="818" height="234" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="186" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="111" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">收到 413 超限</text>
  <text x="111" y="84" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">进入缩输入/压缩</text>
  <text x="111" y="108" font-size="11.5" text-anchor="middle" fill="var(--text)">期间用户点击 Stop</text>

  <path d="M208 62h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M208 130h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="240" y="24" width="316" height="62" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="46" font-size="12" font-weight="700" fill="var(--accent)">路径 1：压缩成功缩小输入 (shrank=True)</text>
  <text x="256" y="68" font-size="11.5" fill="var(--text-secondary)">复查停止标志 → 直接走 stopped()，不发下一轮请求</text>

  <rect x="240" y="102" width="316" height="62" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="124" font-size="12" font-weight="700" fill="var(--accent)">路径 2：压缩失败 (shrank=False)</text>
  <text x="256" y="146" font-size="11.5" fill="var(--text-secondary)">复查停止标志 → 同样以 interrupted 结束，不落耗尽报错</text>

  <path d="M560 62h22v32h18m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M560 130h22v-36h18" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="604" y="44" width="198" height="104" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="703" y="76" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">统一收口</text>
  <text x="703" y="102" font-size="11.5" text-anchor="middle" fill="var(--text)">状态 = interrupted</text>
  <text x="703" y="124" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">后续模型请求数 = 0</text>

  <rect x="18" y="180" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="203" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">本篇仅验证客户端 413 缩输入与停止信号的交错契约，不评价真实供应商限额策略。</text>
</svg>`,
  sections: [
    {
      heading: '为什么压缩/重试循环里最容易出现“喊停了还多发一枪”',
      body: [
        '在 413 Payload Too Large 恢复流程里，Agent 需要经历“检测超限 → 调用压缩/裁剪缩输入 → 退避等待 → 重发模型请求”多个异步阶段。如果停止检查只放在外层循环开头，而没有在缩输入完成（或失败）与重启请求之间再查一次，用户点击 Stop 后依然会多发一次模型调用，或者把一次用户主动中断错报成“压缩重试耗尽”。',
        '`agent/turn_overflow.py` 把停止裁决（`stopped()`）提升到最高优先级：`test_overflow_stop_and_safe_exhaustion.py` 逐一覆盖了压缩中停止、退避暂停期停止、零暂停重启前停止以及 413 缩输入（`shrank=True` 与 `shrank=False`）期间停止，确认两条路径都以 `interrupted` 结束且不再发下一次模型请求。',
      ],
      evidence: ['hermes-overflow-stopped', 'test-hermes-413-stop'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `hermes-agent` 依赖运行 pytest，也不评价各模型供应商的真实请求体大小限额；结论基于固定提交 `76b67266` 源码与单测静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `76b67266` 的 `agent/turn_overflow.py` 与 `test_overflow_stop_and_safe_exhaustion.py`：对 413 缩输入成功和失败两条路径分别触发 Stop。',
    assertion:
      '两条路径均返回 `interrupted`，不会在停止后继续发起下一次模型请求，也不会将用户停止错判为压缩耗尽。',
    result:
      '本轮未在本地安装 `hermes-agent` 依赖运行 pytest；结论基于固定提交 `76b6726636dfcb3e3e2f22be4022b4fe88c01349` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未覆盖真实供应商网关 413 响应体差异或网络传输层已发出的在途包取消。',
    command:
      '在 hermes-agent 仓库安装测试依赖后运行：pytest -q tests/agent/test_overflow_stop_and_safe_exhaustion.py',
  },
  invariants: [
    '在 413 缩输入/压缩的成功与失败两条出口，都必须在发起下一轮模型请求或落盘耗尽错误前重新检查用户停止信号。',
    '用户停止信号优先级高于压缩重试与超时耗尽，命中时统一收口为 `interrupted`。',
  ],
  codeExcerpts: [
    {
      title: '缩输入双出口统一检查停止标志',
      lang: 'python',
      code: `shrank = run_413_shrink(messages)
if is_stop_requested():
    return overflow.stopped(retry_state)  # 无论 shrank 真假，均以 interrupted 终止
if not shrank:
    return overflow.fail_turn(...)`,
      caption: '本站伪代码，提炼 `turn_overflow.py` 在 413 缩输入返回后优先响应 Stop 的边界。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '76b6726',
      url: 'https://github.com/NousResearch/hermes-agent/commit/76b6726636dfcb3e3e2f22be4022b4fe88c01349',
      change: '在 `agent/turn_overflow.py` 中统一 413 缩输入成功/失败路径的停止优先裁决，防止 Stop 后继续发模型请求。',
    },
  ],
  engineeringChecklist: [
    '在任何自动压缩、裁剪或退避重试循环里，于“恢复准备完成”和“真正发起下一次请求”之间必加一次中断信号复核。',
    '让用户主动停止（`interrupted`）的优先级高于“重试耗尽错误”，避免 UI 把用户点取消显示成系统报错。',
  ],
  relatedLessonIds: ['context-engineering', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-context-engineering'],
};

export default teardown;
