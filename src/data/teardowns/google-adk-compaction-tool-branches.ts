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
  subtitle: '拆解 `apps/compaction.py` 的 `_without_tool_sub_branch_events`：压缩前按 `event.branch` 剥离工具子分支，防止子代理内部对话污染主线摘要。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '主 Agent 调用 `AgentTool` 等工具子代理时，子代理内部产生的旁支事件也会落进同一个 Session 事件列表，只是带有独立的工具子分支标识 `event.branch`。如果压缩器直接把整个 Session 事件列表喂给 summarizer，子代理的内部草稿就会混进主 Agent 的长期摘要。Google ADK 在压缩前专门用 `_without_tool_sub_branch_events()` 把旁支过滤干净。',
  keyFindings: [
    '`apps/compaction.py`（L594-640）新增 `_without_tool_sub_branch_events()`，在送入摘要生成器之前按 `event.branch` 剔除工具子代理产生的旁支事件，仅保留主线分支事件参与压缩。',
    '`tests/unittests/apps/test_compaction_tool_branch_e2e.py`（L152-198）在同一历史里同时放入主线用户消息和工具子分支文本，触发压缩后双重断言：summarizer 收到的输入与最终发往模型的请求都**不包含**工具子分支文本。',
    '该测试验证的是当前分支语义隔离，未外推至自定义多分支并行合并图谱。',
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
      heading: '让压缩器的可见范围与主 Agent 保持同一个分支边界',
      body: [
        '在 Google ADK 的设计中，主 Agent 与 `AgentTool` 工具子代理共用同一个 Session 日志，但子代理的内部推理和工具调用会被打上子分支标签（`event.branch`），运行时上下文编译器对主 Agent 隐藏这些旁支。',
        '如果压缩器（`apps/compaction.py`）忘记执行同样的分支过滤，就会在压缩时把原本隐藏的旁支文本汇总进主 Agent 的摘要里，变相打破隔离。`_without_tool_sub_branch_events()` 补齐了这一漏网点，`test_compaction_summary_leaves_out_tool_sub_branch_events` 端到端确认 summarizer 输入和压缩后的最终模型请求均不含子分支文本。',
      ],
      evidence: ['adk-compaction-drop-subbranch', 'test-adk-compaction-tool-branch'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `google-adk` 依赖运行 pytest；结论基于固定提交 `65403237` 源码与单测静态核对，只覆盖当前分支语义。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `65403237` 的 `apps/compaction.py` 与 `test_compaction_tool_branch_e2e.py`：同一历史放入主线用户消息和工具子分支文本并触发压缩。',
    assertion:
      'summarizer 输入与压缩后的最终模型请求均不含工具子分支文本，仅保留主线内容。',
    result:
      '本轮未在本地安装 `google-adk` 依赖运行 pytest；结论基于固定提交 `65403237c1d6c8bed9a04de81d28df8f1bdbbaea` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未覆盖自定义并行分支合并或跨 Session 压缩。',
    command:
      '在 adk-python 仓库安装测试依赖后运行：pytest -q tests/unittests/apps/test_compaction_tool_branch_e2e.py',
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
  ],
  engineeringChecklist: [
    '如果多 Agent 或子工具把事件写进同一张 Session 表并用 `branch` 区分可见性，上下文压缩器和记忆抽取器必须复用同一套分支过滤规则。',
  ],
  relatedLessonIds: ['context-engineering', 'multi-agent-and-harness2'],
  relatedArticleIds: ['google-adk-context-architecture'],
};

export default teardown;
