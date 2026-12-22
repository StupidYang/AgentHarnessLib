import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-artifact-list-file-references',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '406eea63c3ae822b1a5f01c591cf51278670c0ac',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'DeerFlow：工具用字符串数组报文件，产物登记为什么原先漏掉？',
  subtitle: '拆解 `artifact_registry.py` 与 `test_artifact_registry.py`（406eea6）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '工具用字符串数组报文件，产物登记为什么原先漏掉？ 本轮复核默认分支改动。建议验收：给列表含实际文件引用和普通文本，检查只登记正确引用，非列表正控。',
  keyFindings: [
    '核心实现位于 `backend/packages/harness/deerflow/tools/artifact_registry.py`（`406eea6` L520-580，符号 `render_artifact_registry`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `backend/tests/test_artifact_registry.py`（`406eea6` L570-598，符号 `test_mixed_content_captures_string_paths_in_order_without_duplicates`），覆盖最小验收条件与关键反例。',
    '适用边界：不走真实文件服务。',
  ],
  sourceFiles: [
    {
      id: 't-247-ev-1',
      path: 'backend/packages/harness/deerflow/tools/artifact_registry.py',
      symbol: 'render_artifact_registry',
      lines: [520, 580],
      role: '实现 406eea6（`406eea6`）：围绕 `render_artifact_registry` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-247-ev-2',
      path: 'backend/tests/test_artifact_registry.py',
      symbol: 'test_mixed_content_captures_string_paths_in_order_without_duplicates',
      lines: [570, 598],
      role: '测试 406eea6（`406eea6`）：围绕 `test_mixed_content_captures_string_paths_in_order_without_duplicates` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '工具用字符串数组报文件，产物登记为什么原先漏掉？',
      body: [
        '本轮复核默认分支改动。建议验收：给列表含实际文件引用和普通文本，检查只登记正确引用，非列表正控。',
        '从固定提交（`406eea6`）源码可以看到，实现侧在 `backend/packages/harness/deerflow/tools/artifact_registry.py`（`render_artifact_registry`）明确收口了这一边界，并由 `backend/tests/test_artifact_registry.py` 中的 `test_mixed_content_captures_string_paths_in_order_without_duplicates` 提供确定性对照测试。在工程落地时务必注意其适用范围：不走真实文件服务。',
      ],
      evidence: ['t-247-ev-1', 't-247-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `406eea6` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不走真实文件服务。',
      },
    },
  ],
  verification: {
    input: '固定提交 `406eea6` 的 `artifact_registry.py` 与 `test_artifact_registry.py`：本轮复核默认分支改动。建议验收：给列表含实际文件引用和普通文本，检查只登记正确引用，非列表正控。',
    assertion: '实现路径（`render_artifact_registry`）与对照用例（`test_mixed_content_captures_string_paths_in_order_without_duplicates`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `406eea6` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不走真实文件服务。',
  },
  invariants: [
    '围绕 `render_artifact_registry` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不走真实文件服务。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-247 (406eea6)',
      url: 'https://github.com/bytedance/deer-flow/commit/406eea63c3ae822b1a5f01c591cf51278670c0ac',
      change: '【T-247 首次建立】拆解 DeerFlow「工具用字符串数组报文件，产物登记为什么原先漏掉？」的固定提交实现与对照测试边界（静态核验）。',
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
