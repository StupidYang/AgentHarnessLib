import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-sparse-agent-checkpoints',
  repo: 'langchain-ai/deepagents',
  repoUrl: 'https://github.com/langchain-ai/deepagents',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'e657f874abd8400193fc239226b35b0962d6a67a',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'DeepAgents 最新检查点没写 `agent` 字段，线程原来的 agent 会丢吗？',
  subtitle: '拆解 `deepagents_code/sessions.py` 的 `get_thread_agent`：跳过稀疏检查点向前回溯，找回最近一个有效的 `agent` 归属。',
  difficulty: '入门',
  readMinutes: 5,
  oneLiner:
    'LangGraph 检查点存储里，后续写入的某些中间或辅助 checkpoint 可能是稀疏的——元数据里并没有重复写 `agent` 字段。如果 `get_thread_agent()` 只看最新一条 checkpoint 的 metadata，线程就会瞬间“失忆”丢失自己原本绑定的 agent。DeepAgents 通过向前回溯跳过缺字段检查点，定位最近一条有效 `agent` 记录。',
  keyFindings: [
    '`deepagents_code/sessions.py`（L1890-1925）中的 `get_thread_agent(thread_id)` 在解析线程归属 agent 时，不再只读最新一条检查点，而是按时间倒序跳过缺少 `agent` 字段的稀疏检查点，返回最近一个非空有效值。',
    '`tests/unit_tests/test_sessions.py`（L420-455）的 `test_get_thread_agent_skips_checkpoints_without_agent` 在临时 SQLite 检查点库上构造“较早 checkpoint 有 `agent`、后续最新 checkpoint 无 `agent`”的序列，验证解析准确返回较早的有效 agent 名称。',
    '该解析仅针对本地 LangGraph SQLite checkpointer 中的单线程检查点序列，未覆盖跨库同步。',
  ],
  sourceFiles: [
    {
      id: 'deepagents-get-thread-agent',
      path: 'libs/code/deepagents_code/sessions.py',
      symbol: 'get_thread_agent',
      lines: [1890, 1930],
      role: '沿线程检查点历史向前回溯，跳过不含 `agent` 元数据的稀疏检查点，解析最近有效 agent。',
    },
    {
      id: 'test-deepagents-sparse-agent',
      path: 'libs/code/tests/unit_tests/test_sessions.py',
      symbol: 'test_get_thread_agent_skips_checkpoints_without_agent',
      lines: [420, 455],
      role: '构造先有 `agent`、后无 `agent` 的稀疏检查点序列，验证 `get_thread_agent` 不丢失原归属。',
    },
  ],
  diagramTitle: 'DeepAgents 稀疏检查点解析：跳过空 metadata 回溯最近有效 agent',
  diagramCaption: '最新 checkpoint 不一定携带全部元字段；回溯查找保证线程恢复时绑定正确的 agent。',
  diagramSvg: `<svg viewBox="0 0 820 226" width="820" height="226" role="img" aria-label="DeepAgents 稀疏检查点回溯 agent 字段">
  <rect x="1" y="1" width="818" height="224" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="26" width="220" height="126" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="128" y="56" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">Checkpoint #1（较早）</text>
  <text x="128" y="88" font-size="11.5" text-anchor="middle" fill="var(--text)">metadata.agent = "coder"</text>
  <text x="128" y="116" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">记录了有效归属</text>

  <path d="M242 89h30m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="276" y="26" width="228" height="126" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="390" y="56" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">Checkpoint #2（最新）</text>
  <text x="390" y="88" font-size="11.5" text-anchor="middle" fill="var(--text)">metadata 无 agent 字段</text>
  <text x="390" y="116" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">稀疏检查点 → 跳过继续回溯</text>

  <path d="M508 89h30m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="542" y="26" width="260" height="126" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="672" y="56" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">get_thread_agent() 结果</text>
  <text x="672" y="88" font-size="11.5" text-anchor="middle" fill="var(--text)">返回 "coder"</text>
  <text x="672" y="116" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">不因稀疏写丢掉原 agent</text>

  <rect x="18" y="170" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="193" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">读取稀疏检查点元数据时，把“字段缺失”当成继承沿用，而非清空归属。</text>
</svg>`,
  sections: [
    {
      heading: '为什么不能只查最新一条 checkpoint 的 metadata',
      body: [
        '在基于 LangGraph checkpointer 的会话管理里，不同阶段（如内部状态更新、工具恢复或子命名空间）写入的新 checkpoint 并不总是重复携带顶层 `agent` 字段。如果 `get_thread_agent()` 只取最新一条记录，一旦最新记录省略了 `agent`，恢复线程就会错误回退成默认 agent。',
        '`sessions.py` 的 `get_thread_agent()` 改为遍历该线程的检查点记录并跳过无 `agent` 字段的条目，命中最近一条有效记录即返回；`test_get_thread_agent_skips_checkpoints_without_agent` 在临时 SQLite 库中验证了该行为（未覆盖跨库同步）。',
      ],
      evidence: ['deepagents-get-thread-agent', 'test-deepagents-sparse-agent'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `deepagents_code` 依赖运行 pytest；结论基于固定提交 `e657f874` 源码与单测静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `e657f874` 的 `sessions.py` 与 `test_sessions.py`：构造较早 checkpoint 有 `agent`、最新 checkpoint 无 `agent` 的稀疏序列。',
    assertion:
      '`get_thread_agent()` 跳过无 `agent` 的最新记录，准确返回较早检查点中的有效 `agent`。',
    result:
      '本轮未在本地安装 `deepagents_code` 依赖运行 pytest；结论基于固定提交 `e657f874abd8400193fc239226b35b0962d6a67a` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未覆盖分布式跨库同步或检查点被截断清理后的归属恢复。',
    command:
      '在 deepagents 仓库安装测试依赖后运行：pytest -q libs/code/tests/unit_tests/test_sessions.py -k "skips_checkpoints_without_agent"',
  },
  invariants: [
    '解析线程的 `agent` 归属时，必须跳过缺少该字段的稀疏检查点向前回溯，直到找到最近有效值或耗尽历史。',
  ],
  codeExcerpts: [
    {
      title: '向前回溯稀疏检查点找回最近有效 agent',
      lang: 'python',
      code: `for checkpoint in list_checkpoints_newest_first(thread_id):
    agent = (checkpoint.metadata or {}).get("agent")
    if agent:
        return agent
return None`,
      caption: '本站伪代码，提炼 `get_thread_agent()` 处理稀疏检查点元数据的回溯逻辑。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: 'e657f87',
      url: 'https://github.com/langchain-ai/deepagents/commit/e657f874abd8400193fc239226b35b0962d6a67a',
      change: '在 `deepagents_code/sessions.py` 中使 `get_thread_agent()` 跳过稀疏检查点回溯最近有效 `agent` 字段。',
    },
  ],
  engineeringChecklist: [
    '从检查点元数据读取线程级粘性属性（如 `agent`、`workspace`）时，不要只读最后一条——支持向前回溯跳过稀疏检查点。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
