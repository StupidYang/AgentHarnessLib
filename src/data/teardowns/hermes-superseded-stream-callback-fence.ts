import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'hermes-superseded-stream-callback-fence',
  repo: 'NousResearch/hermes-agent',
  repoUrl: 'https://github.com/NousResearch/hermes-agent',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '43bc3bc3834cae559cf666d419f370f170282974',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'Hermes：旧流已经被新尝试替代，迟到回调还能改新回合展示吗？',
  subtitle: '拆解 `stream_delivery.py` 与 `test_stream_callback_fencing.py`（43bc3bc）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '旧流已经被新尝试替代，迟到回调还能改新回合展示吗？ 本轮复核默认分支改动。建议验收：交错两次尝试的推理、工具开始和备注回调，核旧尝试不能压掉新流的首个输出。',
  keyFindings: [
    '核心实现位于 `agent/stream_delivery.py`（`43bc3bc` L314-340，符号 `_fire_streamed_codex_commentary`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/agent/test_stream_callback_fencing.py`（`43bc3bc` L1-33，符号 `_make_agent`），覆盖最小验收条件与关键反例。',
    '适用边界：不测真实提供方连接。',
  ],
  sourceFiles: [
    {
      id: 't-263-ev-1',
      path: 'agent/stream_delivery.py',
      symbol: '_fire_streamed_codex_commentary',
      lines: [314, 340],
      role: '实现 43bc3bc（`43bc3bc`）：围绕 `_fire_streamed_codex_commentary` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-263-ev-2',
      path: 'tests/agent/test_stream_callback_fencing.py',
      symbol: '_make_agent',
      lines: [1, 33],
      role: '测试 43bc3bc（`43bc3bc`）：围绕 `_make_agent` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '旧流已经被新尝试替代，迟到回调还能改新回合展示吗？',
      body: [
        '本轮复核默认分支改动。建议验收：交错两次尝试的推理、工具开始和备注回调，核旧尝试不能压掉新流的首个输出。',
        '从固定提交（`43bc3bc`）源码可以看到，实现侧在 `agent/stream_delivery.py`（`_fire_streamed_codex_commentary`）明确收口了这一边界，并由 `tests/agent/test_stream_callback_fencing.py` 中的 `_make_agent` 提供确定性对照测试。在工程落地时务必注意其适用范围：不测真实提供方连接。',
      ],
      evidence: ['t-263-ev-1', 't-263-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `43bc3bc` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不测真实提供方连接。',
      },
    },
  ],
  verification: {
    input: '固定提交 `43bc3bc` 的 `stream_delivery.py` 与 `test_stream_callback_fencing.py`：本轮复核默认分支改动。建议验收：交错两次尝试的推理、工具开始和备注回调，核旧尝试不能压掉新流的首个输出。',
    assertion: '实现路径（`_fire_streamed_codex_commentary`）与对照用例（`_make_agent`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `43bc3bc` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不测真实提供方连接。',
  },
  invariants: [
    '围绕 `_fire_streamed_codex_commentary` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不测真实提供方连接。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-263 (43bc3bc)',
      url: 'https://github.com/NousResearch/hermes-agent/commit/43bc3bc3834cae559cf666d419f370f170282974',
      change: '【T-263 首次建立】拆解 Hermes「旧流已经被新尝试替代，迟到回调还能改新回合展示吗？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
