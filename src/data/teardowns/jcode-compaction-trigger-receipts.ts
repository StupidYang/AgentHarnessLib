import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jcode-compaction-trigger-receipts',
  repo: '1jehuang/jcode',
  repoUrl: 'https://github.com/1jehuang/jcode',
  language: 'Rust',
  subsystem: 'compaction',
  commitSha: '01dc55870e26524660e12536fa079512287811c9',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'jcode 什么时候主动压缩，什么时候该记录服务端拒绝？',
  subtitle: '从检查点触发原因追到终端通知与手机历史里补回的用户输入',
  domain: '上下文工程',
  mechanisms: ['检查点', '历史裁剪', '结果校验'],
  scenarios: ['上下文超长', '历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 5,
  oneLiner: '历史过长时可以主动生成本地检查点。只有服务端确实拒绝输入时才应写入溢出原因；回放时如果数量损坏，也不能编造删除条数。',
  keyFindings: ['预防性压缩不会伪造服务端拒绝原因。', '托管回合可能已经做过工具工作，拒收时只准备后续上下文。', '回放遇到坏计数时，界面保留通用通知。', '手机端补回缺失的用户输入前，先从最新一轮反向核对记录。'],
  sourceFiles: [
    {
      id: 'jcode-compaction-reasons',
      path: 'crates/jcode-app-core/src/agent/compaction.rs',
      symbol: 'checkpoint_relay_error',
      lines: [62, 100],
      role: '分离预防性阈值检查点（`Threshold`/`Critical`）与真实上下文超限拒收检查点（`ContextOverflow`），均走本地检查点而不触发额外托管回合。',
    },
    {
      id: 'test-jcode-relay-compaction',
      path: 'crates/jcode-app-core/src/agent_tests/native_agent_route.rs',
      symbol: 'serverless_relay_checkpoints_usage_and_rejections_without_replay',
      lines: [242, 330],
      role: '普通阈值、临界值、真实溢出和手工压缩',
    },
    {
      id: 'case-84-0',
      path: 'crates/jcode-serverless-tui/src/transcript/history.rs',
      symbol: 'checkpoint',
      lines: [16, 46],
      role: '严格识别无时间戳压缩信封，解析紧急压缩条数失败时降级为通用 `"Context compacted"` 提示。',
      commitSha: '1eb3c1aba8560b03271ea8117e386274e6430641',
    },
    {
      id: 'case-84-1',
      path: 'crates/jcode-serverless-tui/src/transcript/attempts/tests.rs',
      symbol: 'malformed_compaction_count_uses_a_generic_notice',
      lines: [83, 121],
      role: '验证已保存会话中的坏压缩计数回放时降级为通用压缩提示，不显示猜测数字。',
      commitSha: '1eb3c1aba8560b03271ea8117e386274e6430641',
    },
    {
      id: 'prompt',
      path: 'crates/jcode-serverless/src/gateway/mobile/history.rs',
      symbol: 'visible_prompt',
      lines: [16, 21],
      role: '提供去掉内部摘要的可见提示',
      commitSha: '7238d953760b2f5c6c195739d58004eb0b5884d4'
    },
    {
      id: 'align',
      path: 'crates/jcode-serverless/src/gateway/mobile/history.rs',
      symbol: 'compacted_prefix',
      lines: [153, 178],
      role: '倒序对齐完整尾部和正在进行输入，定位最早残缺回合',
      commitSha: '7238d953760b2f5c6c195739d58004eb0b5884d4'
    },
    {
      id: 'join',
      path: 'crates/jcode-serverless/src/gateway/mobile/history.rs',
      symbol: 'display_rows',
      lines: [180, 213],
      role: '只有需兼容或压缩时尝试拼接，失败时返回尾部',
      commitSha: '7238d953760b2f5c6c195739d58004eb0b5884d4'
    },
    {
      id: 'anchors',
      path: 'crates/jcode-serverless/src/gateway/mobile/history.rs',
      symbol: 'event_with_live',
      lines: [259, 313],
      role: '可见窗口截断后给图片分配用户序号或工具锚',
      commitSha: '7238d953760b2f5c6c195739d58004eb0b5884d4'
    },
    {
      id: 'midturn',
      path: 'crates/jcode-serverless/src/gateway/mobile/tests.rs',
      symbol: 'compacted_mid_turn_restores_the_prompt_before_its_tools_even_after_a_follow_up',
      lines: [139, 177],
      role: '验证有无完成跟进时补回早先问答和半轮用户输入，内部提醒不进入返回历史',
      commitSha: '7238d953760b2f5c6c195739d58004eb0b5884d4'
    },
    {
      id: 'peek-limit',
      path: 'crates/jcode-serverless/src/gateway/mobile/tests.rs',
      symbol: 'peek_session',
      lines: [178, 187],
      role: '单独核对完成跟进后的三行窗口和任一轮不匹配时的退回结果',
      commitSha: '7238d953760b2f5c6c195739d58004eb0b5884d4'
    },
    {
      id: 'active-followup-image',
      path: 'crates/jcode-serverless/src/gateway/mobile/tests.rs',
      symbol: 'ordinal',
      lines: [189, 212],
      role: '去掉跟进回复并加入图片，再对完整 get_history 验证图片挂在第 3 个用户输入',
      commitSha: '7238d953760b2f5c6c195739d58004eb0b5884d4'
    },
    {
      id: 'duplicates',
      path: 'crates/jcode-serverless/src/gateway/mobile/tests.rs',
      symbol: 'compacted_repeated_prompts_match_from_the_newest_turn',
      lines: [216, 232],
      role: '两组完全同文回合仍各留下问答一对',
      commitSha: '7238d953760b2f5c6c195739d58004eb0b5884d4'
    },
  ],
  diagramTitle: 'jcode Serverless 中继本地检查点：按 LocalCompactionReason 分流',
  diagramCaption: '正常阈值/手动检查点不带溢出拒收措辞；只有真实 is_context_limit_error 才标为 ContextOverflow，且摘要文本不是提供方回执。',
  diagramSvg: `<svg viewBox="0 0 820 238" width="820" height="238" role="img" aria-label="jcode 压缩触发原因分流">
  <rect x="1" y="1" width="818" height="236" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="186" height="142" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="111" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">Serverless 中继</text>
  <text x="111" y="84" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">不能发远端摘要请求</text>
  <text x="111" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">（会多跑一轮托管代理）</text>
  <text x="111" y="132" font-size="11.5" text-anchor="middle" fill="var(--text)">改为本地同步 checkpoint</text>

  <path d="M208 62h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M208 132h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="240" y="24" width="562" height="64" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="46" font-size="12" font-weight="700" fill="var(--accent)">路径 A：preflight_relay_context / 手动检查点</text>
  <text x="256" y="68" font-size="11.5" fill="var(--text-secondary)">传 Threshold 或 Critical → 常规检查点提示，绝不写成供应商上下文拒绝</text>

  <rect x="240" y="102" width="562" height="64" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="124" font-size="12" font-weight="700" fill="var(--accent)">路径 B：checkpoint_relay_error（真实上下文超限错误）</text>
  <text x="256" y="146" font-size="11.5" fill="var(--text-secondary)">传 ContextOverflow → 附带溢出解释，为下一次续跑准备上下文且不重放失败回合</text>

  <rect x="18" y="182" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="205" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">本地摘要/检查点文案只记录客户端决策，绝不等同于供应商返回的结构化回执。</text>
</svg>`,
  sections: [
    {
      heading: '是主动整理，还是服务端拒绝了输入？',
      body: [
        '先让中继的历史接近阈值。`preflight_relay_context` 尝试读取压缩管理器，先判断临界值，再看普通阈值。任一条件满足时，直接在本地做检查点，避免为了生成摘要而额外执行托管回合。',
        '再用低于预算的输入，让服务端明确拒绝。错误路径要求提供方是 serverless、没有已有的托管停止原因，并且错误被识别为上下文超限，才记录 `ContextOverflow`。',
        '上游对照三条路径，均检查只有一次请求。前两种预先缩短请求，后一种只为后续继续准备检查点。网关可能已经执行过工具，不能自动重放失败回合。',
      ],
      evidence: ['jcode-compaction-reasons', 'test-jcode-relay-compaction'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content: '本机未安装 Rust 工具链，未运行 `cargo test`；结论基于固定提交 `01dc5587` 的 `compaction.rs` 与 `native_agent_route.rs` 静态核对。',
      },
    },
    {
      heading: '回放压缩通知时，数字坏了怎么办？',
      body: [
        '另看 `1eb3c1ab` 的显示逻辑。读取历史时，`checkpoint` 只处理约定的首部封装。遇到紧急压缩记录会尝试解析移除条数，解析不到就返回 `Context compacted`。',
        '测试特意把数量写成无法解析的内容，验证回放里没有把 unknown 当成数字展示。这样仍然传达发生过压缩，同时避免给排查者一个虚构的规模。',
      ],
      evidence: ['case-84-0', 'case-84-1'],
    },
    {
      heading: '手机历史从一条工具回执开始，能补出原来的问题吗？',
      body: [
        '换到 `7238d95` 的手机端显示逻辑。已存两轮问答，第一轮是 `first → earlier`，第二轮是 `run → finished`。压缩后的可见尾部却从工具回执 `receipt` 开始，后面是 `progress` 和 `finished`。要把 run 补在工具前面，必须先确认这段尾部确实属于第二轮。',
        '程序从最后一轮向前比。完整轮核对用户输入和结尾回答，最早留下的半轮允许缺少输入，但回答仍要对得上。成功时按顺序补回早先问答和缺失的可见输入，内部提醒留在显示之外。把存档回答改成 `unrelated`，即使后续新增的 `next → reply` 完全一致，也只返回原来的可见尾部。',
        '两次问答都叫 `again → done` 时，反向核对先对上最新一轮，较早的一对仍能补回。已有完整跟进 `next → reply` 时，`peek_session(limit=3)` 只断言返回三行，首行为 `finished`。',
        '同一夹具随后去掉 `reply`，在仍处于活动状态的跟进输入 `next` 上附图。这次调用默认窗口的 `get_history`，断言在途输入仍在，附图的用户序号为 2，对应补齐历史后的第三个用户输入。实现先截取显示窗口，再给图片分配用户序号或工具锚点。三行预览的断言没有覆盖带图时的短窗口锚点。',
      ],
      evidence: ['prompt', 'align', 'join', 'anchors', 'midturn', 'peek-limit', 'active-followup-image', 'duplicates'],
      callout: {
        type: 'warning',
        title: '界面多了一句话，不代表模型多读了一句话',
        content: '这里补的是展示行。它不能证明模型上下文已经还原，也没有授权中继重新执行产生回执的工具。',
      },
    },
  ],
  verification: {
    input: '主动阈值、真实溢出与手动检查点，另让回放记录中的数量不可解析。手机端再给出从工具回执开始的半轮，对比回答匹配、冲突和同文重复。',
    assertion: '只为真实溢出写入拒绝说明，不额外执行回合；损坏数量显示通用压缩提示。手机历史能对齐才补问题，回答不符时保留原尾部，同文两轮仍显示四行。完成跟进时三行预览从 finished 开始；活动跟进的图片在默认历史窗口中挂到用户序号 2。',
    result: '按三个固定版本分别核对检查点分流、终端损坏计数和手机历史拼接的实现与测试断言，未执行 Rust 测试。',
    limit: '未运行本地 `cargo test`，未连接真实 Serverless 网关验证网络抖动或非标准供应商超限错误文本。手机用例只检查返回的历史和图片锚点，未检验真实客户端渲染或短窗口与活动图片的组合。',
  },
  invariants: [
    '只有命中真实上下文超限错误时才允许打上 `ContextOverflow` 溢出解释，手动或阈值检查点不得混用供应商拒收措辞。',
    '中继层检测到上下文拒收后只为下次续跑准备检查点，不得自动重放可能已产生工具副作用的失败回合。',
  ],
  codeExcerpts: [
    {
      title: '按真实触发原因分流本地检查点',
      lang: 'rust',
      code: `// 预防性阈值检查点：不带供应商拒绝措辞
let reason = if hard_usage >= CRITICAL_THRESHOLD {
    LocalCompactionReason::Critical
} else {
    LocalCompactionReason::Threshold
};
self.checkpoint_relay(reason);

// 仅真实上下文超限错误才传 ContextOverflow，且不重放失败回合
if Self::is_context_limit_error(message) {
    self.checkpoint_relay(LocalCompactionReason::ContextOverflow);
}`,
      caption: '按检查点分流条件整理的示意代码，略去上下文与错误检查。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '01dc558',
      url: 'https://github.com/1jehuang/jcode/commit/01dc55870e26524660e12536fa079512287811c9',
      change: '在 `agent/compaction.rs` 中以 `LocalCompactionReason` 严格区分手动/阈值检查点与真实上下文溢出拒收，不把本地摘要文案当提供方回执。',
    },
    {
      date: '2026.12.24',
      ref: '并稿 jcode-malformed-compaction-count',
      url: 'https://github.com/1jehuang/jcode/commit/1eb3c1aba8560b03271ea8117e386274e6430641',
      change: '坏计数只保留压缩提示，不猜测删除条数。',
    },
    {
      date: '2026.12.24',
      ref: '审校 01dc5587',
      url: 'https://github.com/1jehuang/jcode/commit/01dc55870e26524660e12536fa079512287811c9',
      change: '主动压缩与服务拒绝分别记录，回放层不能从坏计数推测删了多少条。',
    },
    {
      date: '2026.12.29',
      ref: '7238d95',
      url: 'https://github.com/1jehuang/jcode/commit/7238d953760b2f5c6c195739d58004eb0b5884d4',
      change: '补入手机历史从半轮开始的回放对照。用不匹配的回答、重复问答和带图跟进界定可以还原的展示内容。',
    },
  ],
  engineeringChecklist: [
    '给上下文压缩引入强类型枚举原因（手动 / 阈值 / 真实溢出），不要让所有路径共用一句含糊的报错文案。',
    '不要把客户端生成的压缩摘要提示文本当成供应商返回的结构化错误回执。',
    '在可能已执行工具的中继架构下，遇到上下文超限只做检查点准备下一次续跑，绝不盲目重放失败回合。',
    '损坏压缩记录里的数量字段，检查回放仍有提示且没有编造条数。',
    '保持最新追问不变，只改存档中更早的最终回答，检查不会给工具回执补上猜测的问题。',
  ],
  relatedLessonIds: ['context-engineering', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-context-engineering'],
};

export default teardown;
