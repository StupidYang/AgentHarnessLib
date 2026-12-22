import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-telegram-upload-retry-after',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '81fcf99b8802719ca842065a5ed3c90b7ec33406',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'DeerFlow：附件上传遇到 RetryAfter，什么时候只重试一次？',
  subtitle: '拆解 `telegram.py` 与 `test_telegram_photo_fallback.py`（81fcf99）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '附件上传遇到 RetryAfter，什么时候只重试一次？ 本轮复核默认分支改动。建议验收：对照短等待、超预算和再次失败，核可重试条件及降级返回。',
  keyFindings: [
    '核心实现位于 `backend/app/channels/telegram.py`（`81fcf99` L8-102，符号 `_has_rich_constructs`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `backend/tests/test_telegram_photo_fallback.py`（`81fcf99` L181-210，符号 `test_document_fallback_failure_is_not_retried_or_registered`），覆盖最小验收条件与关键反例。',
    '适用边界：不测真实平台限流。',
  ],
  sourceFiles: [
    {
      id: 't-269-ev-1',
      path: 'backend/app/channels/telegram.py',
      symbol: '_has_rich_constructs',
      lines: [8, 102],
      role: '实现 81fcf99（`81fcf99`）：围绕 `_has_rich_constructs` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-269-ev-2',
      path: 'backend/tests/test_telegram_photo_fallback.py',
      symbol: 'test_document_fallback_failure_is_not_retried_or_registered',
      lines: [181, 210],
      role: '测试 81fcf99（`81fcf99`）：围绕 `test_document_fallback_failure_is_not_retried_or_registered` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '附件上传遇到 RetryAfter，什么时候只重试一次？',
      body: [
        '本轮复核默认分支改动。建议验收：对照短等待、超预算和再次失败，核可重试条件及降级返回。',
        '从固定提交（`81fcf99`）源码可以看到，实现侧在 `backend/app/channels/telegram.py`（`_has_rich_constructs`）明确收口了这一边界，并由 `backend/tests/test_telegram_photo_fallback.py` 中的 `test_document_fallback_failure_is_not_retried_or_registered` 提供确定性对照测试。在工程落地时务必注意其适用范围：不测真实平台限流。',
      ],
      evidence: ['t-269-ev-1', 't-269-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `81fcf99` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不测真实平台限流。',
      },
    },
  ],
  verification: {
    input: '固定提交 `81fcf99` 的 `telegram.py` 与 `test_telegram_photo_fallback.py`：本轮复核默认分支改动。建议验收：对照短等待、超预算和再次失败，核可重试条件及降级返回。',
    assertion: '实现路径（`_has_rich_constructs`）与对照用例（`test_document_fallback_failure_is_not_retried_or_registered`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `81fcf99` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不测真实平台限流。',
  },
  invariants: [
    '围绕 `_has_rich_constructs` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不测真实平台限流。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-269 (81fcf99)',
      url: 'https://github.com/bytedance/deer-flow/commit/81fcf99b8802719ca842065a5ed3c90b7ec33406',
      change: '【T-269 首次建立】拆解 DeerFlow「附件上传遇到 RetryAfter，什么时候只重试一次？」的固定提交实现与对照测试边界（静态核验）。',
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
