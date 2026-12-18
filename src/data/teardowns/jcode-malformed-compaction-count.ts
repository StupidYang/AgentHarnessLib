import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jcode-malformed-compaction-count',
  repo: '1jehuang/jcode',
  repoUrl: 'https://github.com/1jehuang/jcode',
  language: 'Rust',
  subsystem: 'compaction',
  commitSha: '1eb3c1aba8560b03271ea8117e386274e6430641',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'jcode 压缩记录里计数读不出来，历史回放怎么显示？',
  subtitle: '拆解 `transcript/history.rs` 的 `checkpoint()` 解析器：坏计数优雅降级为通用提示，不猜测条数也不把普通用户消息误判为压缩块。',
  difficulty: '入门',
  readMinutes: 5,
  oneLiner:
    '历史会话里保存的紧急压缩标记形如 `**[Emergency compaction]**: 12 messages...`。如果旧版本写坏了计数（比如出现非数字或缺失数字），直接 `unwrap()` 会让整个历史回放崩溃，瞎猜一个数字又会误导用户。jcode 的 `checkpoint()` 在 `str::parse::<usize>` 失败时直接降级回通用 `"Context compacted"`，既保留压缩边界提示，又不捏造任何条数。',
  keyFindings: [
    '`checkpoint()`（`transcript/history.rs` L18-45）先校验消息必须是单块、无时间戳（`timestamp.is_null()`）的 `user` 信封，避免把真实用户输入的 Markdown 标题误判为压缩检查点。',
    '解析 `**[Emergency compaction]**: ` 后的首个 token 时，使用 `str::parse::<usize>`：只有 `Some(Ok(n))` 才渲染 `"Emergency compaction · {n} messages removed from model context"`；遇到 `Some(Err(_))` 或 `None` 统一退回 `"Context compacted"`，绝不猜测或回填 `0`。',
    '`malformed_compaction_count_uses_a_generic_notice`（`attempts/tests.rs` L83-120）直接构造含坏计数的已保存会话，验证历史回放稳定展示通用压缩提示而不崩也不猜数。',
  ],
  sourceFiles: [
    {
      id: 'jcode-history-checkpoint-parse',
      path: 'crates/jcode-serverless-tui/src/transcript/history.rs',
      symbol: 'checkpoint',
      lines: [16, 46],
      role: '严格识别无时间戳压缩信封，解析紧急压缩条数失败时降级为通用 `"Context compacted"` 提示。',
    },
    {
      id: 'test-jcode-malformed-count',
      path: 'crates/jcode-serverless-tui/src/transcript/attempts/tests.rs',
      symbol: 'malformed_compaction_count_uses_a_generic_notice',
      lines: [83, 121],
      role: '验证已保存会话中的坏压缩计数回放时降级为通用压缩提示，不显示猜测数字。',
    },
  ],
  diagramTitle: 'jcode 历史回放解析紧急压缩计数：合法数字 vs 坏计数降级',
  diagramCaption: '先核对无时间戳信封防止误伤普通用户消息，再对计数做安全 parse，解析失败一律退回通用文案。',
  diagramSvg: `<svg viewBox="0 0 820 228" width="820" height="228" role="img" aria-label="jcode 历史回放坏压缩计数降级">
  <rect x="1" y="1" width="818" height="226" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="194" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="115" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">读取历史消息</text>
  <text x="115" y="84" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">要求 role=="user" 且</text>
  <text x="115" y="106" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">timestamp.is_null()</text>
  <text x="115" y="128" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">匹配摘要头尾边框</text>

  <path d="M216 60h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M216 122h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="248" y="24" width="554" height="58" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="264" y="46" font-size="12" font-weight="700" fill="var(--accent)">parse::&lt;usize&gt; 返回 Ok(n)</text>
  <text x="264" y="66" font-size="11.5" fill="var(--text-secondary)">展示 "Emergency compaction · {n} messages removed from model context"</text>

  <rect x="248" y="96" width="554" height="60" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="264" y="118" font-size="12" font-weight="700" fill="var(--accent)">parse 失败 (Err) 或缺失 (None) 或 native 压缩项</text>
  <text x="264" y="138" font-size="11.5" fill="var(--text-secondary)">降级展示通用 "Context compacted"：不 panic，也不捏造 0 或猜测条数</text>

  <rect x="18" y="172" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="195" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">本篇仅验证历史展示层降级策略，不涉及底层压缩记录修复或重算。</text>
</svg>`,
  sections: [
    {
      heading: '两层防错：不误伤真实用户消息，也不为坏计数编数字',
      body: [
        'TUI 回放历史会话时，需要把 `CompactionManager` 写入的摘要信封渲染成人类可读的分隔提示。`transcript/history.rs` 的 `checkpoint()` 先用 `message["role"] != "user" || !message["timestamp"].is_null()` 与固定头尾定界符把压缩信封和普通用户提问隔离开，避免用户自己贴了一段 `## Previous Conversation Summary` 就被界面当成压缩标记吞掉。',
        '随后提取 `**[Emergency compaction]**: ` 后的计数字段并尝试 `str::parse::<usize>`：解析成功才展示精确移除条数；一旦遇到旧版格式变动或损坏计数（`Some(Err(_)) | None`），直接退回通用 `"Context compacted"`，既保留压缩发生过的事实，也不向用户展示虚假的猜测条数（`malformed_compaction_count_uses_a_generic_notice` 静态核验）。',
      ],
      evidence: ['jcode-history-checkpoint-parse', 'test-jcode-malformed-count'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本机未安装 Rust 工具链，未运行 `cargo test`；结论基于固定提交 `1eb3c1ab` 源码与单测静态核对，仅覆盖历史展示层。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `1eb3c1ab` 的 `transcript/history.rs` 与 `transcript/attempts/tests.rs`：构造含非数字坏计数的已保存紧急压缩记录。',
    assertion:
      '坏计数不会触发 panic，也不会渲染猜测的条数，而是稳定展示通用 `"Context compacted"`。',
    result:
      '本机未安装 Rust 工具链，未执行 `cargo test`；结论基于固定提交 `1eb3c1aba8560b03271ea8117e386274e6430641` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 `cargo test`，仅验证历史展示解析逻辑，不涉及持久化存储修复。',
    command:
      '在 jcode 仓库安装 Rust 工具链后运行：cargo test -p jcode-serverless-tui malformed_compaction_count',
  },
  invariants: [
    '历史回放解析压缩计数失败时必须降级为通用提示，禁止 panic 或回填未经证实的默认数字（如 0）。',
    '识别合成压缩信封必须依赖结构性特征（如 `timestamp.is_null()` 与完整定界符），不得仅凭标题文本误伤普通用户消息。',
  ],
  codeExcerpts: [
    {
      title: '坏计数优雅降级为通用压缩提示',
      lang: 'rust',
      code: `let dropped = body
    .strip_prefix("**[Emergency compaction]**: ")
    .and_then(|s| s.split_whitespace().next())
    .map(str::parse::<usize>);
Some(match dropped {
    Some(Ok(n)) => format!("Emergency compaction · {n} messages removed from model context"),
    Some(Err(_)) | None => "Context compacted".into(),
})`,
      caption: '摘自 `transcript/history.rs` L32-41。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '1eb3c1a',
      url: 'https://github.com/1jehuang/jcode/commit/1eb3c1aba8560b03271ea8117e386274e6430641',
      change: '在 `transcript/history.rs` 中对损坏或缺失的压缩计数降级为通用 `"Context compacted"` 提示并补充单元测试。',
    },
  ],
  engineeringChecklist: [
    '回放历史会话里的元数据字段（计数、耗时、token）时，解析失败一律降级为不带数字的通用提示，绝不回填 `0` 误导读者。',
    '用结构化字段（如 `timestamp == null` 或独立 `kind` 字段）区分系统合成信封与用户正文，避免正文撞标题被误隐藏。',
  ],
  relatedLessonIds: ['context-engineering'],
  relatedArticleIds: ['anthropic-context-engineering'],
};

export default teardown;
