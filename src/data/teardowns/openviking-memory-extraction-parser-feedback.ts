import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openviking-memory-extraction-parser-feedback',
  repo: 'volcengine/OpenViking',
  repoUrl: 'https://github.com/volcengine/OpenViking',
  language: 'Python',
  subsystem: 'memory',
  commitSha: 'b5e1859ab36cae02f44ddd75c6ede9ac4892485c',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenViking：记忆提取 JSON 解析失败，重试要给模型哪一条反馈？',
  subtitle: '拆解 `json_protocol.py` 与 `test_extraction_output_protocol.py`（b5e1859）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '记忆提取 JSON 解析失败，重试要给模型哪一条反馈？ 本轮复核默认分支改动。建议验收：先返回格式有误内容再返回合法结果，核解析错误进入本次重试说明。',
  keyFindings: [
    '核心实现位于 `openviking/session/memory/extraction_output_protocol/json_protocol.py`（`b5e1859` L111-138，符号 `render_format_retry`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/session/memory/test_extraction_output_protocol.py`（`b5e1859` L194-222，符号 `test_json_format_retry_reports_the_parser_error`），覆盖最小验收条件与关键反例。',
    '适用边界：不承诺模型总修好。',
  ],
  sourceFiles: [
    {
      id: 't-258-ev-1',
      path: 'openviking/session/memory/extraction_output_protocol/json_protocol.py',
      symbol: 'render_format_retry',
      lines: [111, 138],
      role: '实现 b5e1859（`b5e1859`）：围绕 `render_format_retry` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-258-ev-2',
      path: 'tests/session/memory/test_extraction_output_protocol.py',
      symbol: 'test_json_format_retry_reports_the_parser_error',
      lines: [194, 222],
      role: '测试 b5e1859（`b5e1859`）：围绕 `test_json_format_retry_reports_the_parser_error` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '记忆提取 JSON 解析失败，重试要给模型哪一条反馈？',
      body: [
        '本轮复核默认分支改动。建议验收：先返回格式有误内容再返回合法结果，核解析错误进入本次重试说明。',
        '从固定提交（`b5e1859`）源码可以看到，实现侧在 `openviking/session/memory/extraction_output_protocol/json_protocol.py`（`render_format_retry`）明确收口了这一边界，并由 `tests/session/memory/test_extraction_output_protocol.py` 中的 `test_json_format_retry_reports_the_parser_error` 提供确定性对照测试。在工程落地时务必注意其适用范围：不承诺模型总修好。',
      ],
      evidence: ['t-258-ev-1', 't-258-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `b5e1859` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不承诺模型总修好。',
      },
    },
  ],
  verification: {
    input: '固定提交 `b5e1859` 的 `json_protocol.py` 与 `test_extraction_output_protocol.py`：本轮复核默认分支改动。建议验收：先返回格式有误内容再返回合法结果，核解析错误进入本次重试说明。',
    assertion: '实现路径（`render_format_retry`）与对照用例（`test_json_format_retry_reports_the_parser_error`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `b5e1859` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不承诺模型总修好。',
  },
  invariants: [
    '围绕 `render_format_retry` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不承诺模型总修好。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-258 (b5e1859)',
      url: 'https://github.com/volcengine/OpenViking/commit/b5e1859ab36cae02f44ddd75c6ede9ac4892485c',
      change: '【T-258 首次建立】拆解 OpenViking「记忆提取 JSON 解析失败，重试要给模型哪一条反馈？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['anthropic-agent-memory'],
};

export default teardown;
