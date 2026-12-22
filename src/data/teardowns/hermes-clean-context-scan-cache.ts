import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'hermes-clean-context-scan-cache',
  repo: 'NousResearch/hermes-agent',
  repoUrl: 'https://github.com/NousResearch/hermes-agent',
  language: 'Python',
  subsystem: 'compaction',
  commitSha: '3cfa0e0993643389cd79c2db4e7c6e4dc1bb6d15',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'Hermes：新会话为什么可以跳过对相同上下文的重复扫描？',
  subtitle: '拆解 `prompt_builder.py` 与 `test_prompt_builder.py`（3cfa0e0）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '新会话为什么可以跳过对相同上下文的重复扫描？ 本轮复核默认分支改动。建议验收：比较字节完全相同的干净输入、修改一个字节及不符合复用条件的输入，核只在确切命中时省扫描。',
  keyFindings: [
    '核心实现位于 `agent/prompt_builder.py`（`3cfa0e0` L5-74，符号 `_get_context_file_read_timeout`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/agent/test_prompt_builder.py`（`3cfa0e0` L56-83，符号 `TestScanContextContent`），覆盖最小验收条件与关键反例。',
    '适用边界：不外推模型缓存。',
  ],
  sourceFiles: [
    {
      id: 't-261-ev-1',
      path: 'agent/prompt_builder.py',
      symbol: '_get_context_file_read_timeout',
      lines: [5, 74],
      role: '实现 3cfa0e0（`3cfa0e0`）：围绕 `_get_context_file_read_timeout` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-261-ev-2',
      path: 'tests/agent/test_prompt_builder.py',
      symbol: 'TestScanContextContent',
      lines: [56, 83],
      role: '测试 3cfa0e0（`3cfa0e0`）：围绕 `TestScanContextContent` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '新会话为什么可以跳过对相同上下文的重复扫描？',
      body: [
        '本轮复核默认分支改动。建议验收：比较字节完全相同的干净输入、修改一个字节及不符合复用条件的输入，核只在确切命中时省扫描。',
        '从固定提交（`3cfa0e0`）源码可以看到，实现侧在 `agent/prompt_builder.py`（`_get_context_file_read_timeout`）明确收口了这一边界，并由 `tests/agent/test_prompt_builder.py` 中的 `TestScanContextContent` 提供确定性对照测试。在工程落地时务必注意其适用范围：不外推模型缓存。',
      ],
      evidence: ['t-261-ev-1', 't-261-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `3cfa0e0` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不外推模型缓存。',
      },
    },
  ],
  verification: {
    input: '固定提交 `3cfa0e0` 的 `prompt_builder.py` 与 `test_prompt_builder.py`：本轮复核默认分支改动。建议验收：比较字节完全相同的干净输入、修改一个字节及不符合复用条件的输入，核只在确切命中时省扫描。',
    assertion: '实现路径（`_get_context_file_read_timeout`）与对照用例（`TestScanContextContent`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `3cfa0e0` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不外推模型缓存。',
  },
  invariants: [
    '围绕 `_get_context_file_read_timeout` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不外推模型缓存。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-261 (3cfa0e0)',
      url: 'https://github.com/NousResearch/hermes-agent/commit/3cfa0e0993643389cd79c2db4e7c6e4dc1bb6d15',
      change: '【T-261 首次建立】拆解 Hermes「新会话为什么可以跳过对相同上下文的重复扫描？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['context-engineering', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
