import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'google-adk-compaction-tool-branches',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'compaction',
  commitSha: '65403237c1d6c8bed9a04de81d28df8f1bdbbaea',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'Google ADK 工具子代理的旁支事件，会不会偷偷混进主 Agent 摘要？',
  subtitle: '在摘要输入和下一轮模型请求里各查一次',
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '数据隔离', '结果校验'],
  scenarios: ['上下文超长', '历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '主代理看不到的子任务文本，仍可能经由共享日志进入摘要。测试需要确认压缩确实发生过，再检查两处输入。',
  keyFindings: [
    '`apps/compaction.py`（L594-640）新增 `_without_tool_sub_branch_events()`，在送入摘要生成器之前按 `event.branch` 剔除工具子代理产生的旁支事件，仅保留主线分支事件参与压缩。',
    '`tests/unittests/apps/test_compaction_tool_branch_e2e.py`（L152-198）在同一历史里同时放入主线用户消息和工具子分支文本，触发压缩后双重断言：summarizer 收到的输入与最终发往模型的请求都**不包含**工具子分支文本。',
    '该测试验证的是当前分支语义隔离，未外推至自定义多分支并行合并图谱。',
    'T-363 将摘要完成原因和非空正文一起作为替换历史的准入条件。',
  ],
  sourceFiles: [
    {
      id: 'adk-compaction-drop-subbranch',
      path: 'src/google/adk/apps/compaction.py',
      symbol: '_without_tool_sub_branch_events',
      lines: [590, 645],
      role: '在生成压缩摘要前按 `event.branch` 过滤掉工具子代理的旁支事件，守住主线分支语义边界。',
    },
    {
      id: 'test-adk-compaction-tool-branch',
      path: 'tests/unittests/apps/test_compaction_tool_branch_e2e.py',
      symbol: 'test_compaction_summary_leaves_out_tool_sub_branch_events',
      lines: [152, 198],
      role: '端到端验证主线用户消息进入摘要，而工具子分支文本既不进 summarizer 也不进最终模型请求。',
    },
    {
      id: 'compact-admit',
      path: 'src/google/adk/apps/llm_event_summarizer.py',
      symbol: 'maybe_summarize_events',
      lines: [149, 221],
      role: '完整终止与用户可见摘要两道门槛',
      commitSha: '636c3bc77bfd780ed293912286ab8435b07842eb',
    },
    {
      id: 'compact-admit-test',
      path: 'tests/unittests/apps/test_llm_event_summarizer.py',
      symbol: 'test_maybe_compact_events_rejects_summary_without_text',
      lines: [121, 217],
      role: '不完整和无正文摘要用例',
      commitSha: '636c3bc77bfd780ed293912286ab8435b07842eb',
    },
  ],
  diagramTitle: 'Google ADK 压缩分支隔离：先剥离工具子分支，再送入 Summarizer',
  diagramCaption: 'Session 事件流共享同一存储表，但压缩器只总结主线分支事件，不泄露子代理内部旁支对话。',
  diagramSvg: `<svg viewBox="0 0 820 230" width="820" height="230" role="img" aria-label="Google ADK 压缩过滤工具子代理旁支事件">
  <rect x="1" y="1" width="818" height="228" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="210" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="123" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">Session 共享事件流</text>
  <text x="123" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">主线用户 / 助手事件</text>
  <text x="123" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">+ 工具子代理旁支事件</text>
  <text x="123" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">（带子 event.branch）</text>

  <path d="M232 91h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="264" y="24" width="268" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="398" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">_without_tool_sub_branch_events</text>
  <text x="398" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">按 event.branch 过滤</text>
  <text x="398" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">仅保留主线事件</text>
  <text x="398" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">剔除工具子分支内部对话</text>

  <path d="M536 91h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="568" y="24" width="234" height="134" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="685" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">Summarizer 与最终请求</text>
  <text x="685" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">摘要仅覆盖主线事实</text>
  <text x="685" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">旁支文本 0 泄露</text>

  <rect x="18" y="174" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="197" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">存储层共享 Session 列表 ≠ 摘要层共享全部事件；压缩必须遵守与运行时相同的分支可见性。</text>
</svg>`,
  sections: [
    {
      heading: '一条隐藏信息可能经过摘要重新进入主对话',
      body: [
        '主代理和作为工具运行的子代理共用会话日志。如果模型请求会过滤工具旁支，而摘要却读取整份日志，子代理内部文本就可能先进入摘要，再随摘要回到主代理。',
        '`_without_tool_sub_branch_events` 在压缩前过滤工具旁支。测试分别给主对话和子分支放入容易识别的文本。先确认首个问题确实进入摘要器，再检查旁支文本既不在摘要输入里，也不在最终模型请求里。',
        '第一条正向检查很重要。若压缩从未触发，单独断言旁支文本不在摘要输入里也可能通过。',
      ],
      evidence: ['adk-compaction-drop-subbranch', 'test-adk-compaction-tool-branch'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content: '本轮未在本地安装 `google-adk` 依赖运行 pytest；结论基于固定提交 `65403237` 源码与单测静态核对，只覆盖当前分支语义。',
      },
    },
    {
      heading: '摘要正文存在，也要能代表完整历史区间',
      body: [
        '`636c3bc7` 的 summarizer 从非流式生成迭代器取第一条携带内容的响应。它还记录这一响应的 finish reason，只有兼容的 `None`、`STOP` 与 `FINISH_REASON_UNSPECIFIED` 且含非空可见正文才创建代表起止时间范围的 `EventCompaction`。',
        '截断响应看起来可能像有效答复，例如只剩下“配送地址是”。若把它覆盖到整个区间，旧地址的完整信息会从上下文消失。固定测试在 `MAX_TOKENS`、`SAFETY`、`OTHER` 下均拿不到压缩事件。即使模型正常用 STOP 结束，空白、纯思考和仅函数调用同样不生成替换事件；可见正文且允许的结束状态则能生成。',
      ],
      evidence: ['compact-admit', 'compact-admit-test'],
    },
  ],
  verification: {
    input:
      '固定提交 `65403237` 的 `apps/compaction.py` 与 `test_compaction_tool_branch_e2e.py`：同一历史放入主线用户消息和工具子分支文本并触发压缩。 另核对 `636c3bc7` 中同一历史生成多种 finish reason 和空、白、纯思考正文。',
    assertion:
      'summarizer 输入与压缩后的最终模型请求均不含工具子分支文本，仅保留主线内容。 只有允许结束原因和有效可见正文的组合产生 `EventCompaction`。',
    result:
      '本轮未在本地安装 `google-adk` 依赖运行 pytest；结论基于固定提交 `65403237c1d6c8bed9a04de81d28df8f1bdbbaea` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。 静态核对新增 summarizer 校验及测试，未执行 pytest。',
    limit:
      '未运行本地 pytest，未覆盖自定义并行分支合并或跨 Session 压缩。 未使用真实模型验证语义遗漏或摘要效果。',
    command: "# 65403237 · 在上游仓库根目录运行\npytest -q tests/unittests/apps/test_compaction_tool_branch_e2e.py",
  },
  invariants: [
    '主 Agent 的上下文压缩必须先过滤掉工具子代理的旁支事件（`_without_tool_sub_branch_events`），与运行时可见性保持一致。',
  ],
  codeExcerpts: [
    {
      title: '压缩前剔除工具子分支事件',
      lang: 'python',
      code: `main_branch_events = _without_tool_sub_branch_events(events_to_compact)
summary = await summarizer.summarize(main_branch_events)`,
      caption: '本站伪代码，提炼 `apps/compaction.py` 防止子代理旁支泄露进主线摘要的过滤边界。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '6540323',
      url: 'https://github.com/google/adk-python/commit/65403237c1d6c8bed9a04de81d28df8f1bdbbaea',
      change: '在 `apps/compaction.py` 中增加 `_without_tool_sub_branch_events()`，阻止工具子代理旁支事件进入主 Agent 摘要。',
    },
    {
      date: '2026.12.24',
      ref: '审校 65403237',
      url: 'https://github.com/google/adk-python/commit/65403237c1d6c8bed9a04de81d28df8f1bdbbaea',
      change: '补入正向对照，证明旁支文本缺席并非压缩根本没有运行。',
    },
    {
      date: '2026.12.31',
      ref: '636c3bc7',
      url: 'https://github.com/google/adk-python/commit/636c3bc77bfd780ed293912286ab8435b07842eb',
      change: 'T-363 将摘要完成原因和非空正文一起作为替换历史的准入条件。',
    },
  ],
  engineeringChecklist: [
    '如果多 Agent 或子工具把事件写进同一张 Session 表并用 `branch` 区分可见性，上下文压缩器和记忆抽取器必须复用同一套分支过滤规则。',
    '为同一段历史分别返回截断、纯空白、仅思考和正常摘要，断言只有完整正文生成压缩区间。',
  ],
  relatedLessonIds: ['context-engineering', 'multi-agent-and-harness2'],
  relatedArticleIds: ['google-adk-context-architecture'],
};

export default teardown;
