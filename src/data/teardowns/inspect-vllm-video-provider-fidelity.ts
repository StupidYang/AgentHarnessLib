import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-vllm-video-provider-fidelity',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '4c57ffad654a341886b8277ee85c81548bafb2cc',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'Inspect AI：兼容 OpenAI 的评测接入，视频到底由哪一个适配器序列化？',
  subtitle: '拆解 `vllm.py` 与 `test_vllm.py`（4c57ffa）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '兼容 OpenAI 的评测接入，视频到底由哪一个适配器序列化？ 本轮复核默认分支改动。建议验收：对比同一视频样本发给 vLLM 假 HTTP 服务与普通 OpenAI Chat，前者生成视频请求，后者明确拒绝；未加载的视频不假装成功。',
  keyFindings: [
    '核心实现位于 `src/inspect_ai/model/_providers/vllm.py`（`4c57ffa` L8-105，符号 `VLLMAPI`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/model/providers/test_vllm.py`（`4c57ffa` L82-128，符号 `test_vllm_generate_against_http_server`），覆盖最小验收条件与关键反例。',
    '适用边界：不测真实模型理解质量。',
  ],
  sourceFiles: [
    {
      id: 't-208-ev-1',
      path: 'src/inspect_ai/model/_providers/vllm.py',
      symbol: 'VLLMAPI',
      lines: [8, 105],
      role: '实现 4c57ffa（`4c57ffa`）：围绕 `VLLMAPI` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-208-ev-2',
      path: 'tests/model/providers/test_vllm.py',
      symbol: 'test_vllm_generate_against_http_server',
      lines: [82, 128],
      role: '测试 4c57ffa（`4c57ffa`）：围绕 `test_vllm_generate_against_http_server` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '兼容 OpenAI 的评测接入，视频到底由哪一个适配器序列化？',
      body: [
        '本轮复核默认分支改动。建议验收：对比同一视频样本发给 vLLM 假 HTTP 服务与普通 OpenAI Chat，前者生成视频请求，后者明确拒绝；未加载的视频不假装成功。',
        '从固定提交（`4c57ffa`）源码可以看到，实现侧在 `src/inspect_ai/model/_providers/vllm.py`（`VLLMAPI`）明确收口了这一边界，并由 `tests/model/providers/test_vllm.py` 中的 `test_vllm_generate_against_http_server` 提供确定性对照测试。在工程落地时务必注意其适用范围：不测真实模型理解质量。',
      ],
      evidence: ['t-208-ev-1', 't-208-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `4c57ffa` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不测真实模型理解质量。',
      },
    },
  ],
  verification: {
    input: '固定提交 `4c57ffa` 的 `vllm.py` 与 `test_vllm.py`：本轮复核默认分支改动。建议验收：对比同一视频样本发给 vLLM 假 HTTP 服务与普通 OpenAI Chat，前者生成视频请求，后者明确拒绝；未加载的视频不假装成功。',
    assertion: '实现路径（`VLLMAPI`）与对照用例（`test_vllm_generate_against_http_server`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `4c57ffa` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不测真实模型理解质量。',
  },
  invariants: [
    '围绕 `VLLMAPI` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不测真实模型理解质量。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-208 (4c57ffa)',
      url: 'https://github.com/UKGovernmentBEIS/inspect_ai/commit/4c57ffad654a341886b8277ee85c81548bafb2cc',
      change: '【T-208 首次建立】拆解 Inspect AI「兼容 OpenAI 的评测接入，视频到底由哪一个适配器序列化？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['evals-and-verification', 'context-engineering'],
  relatedArticleIds: ['anthropic-demystifying-evals'],
};

export default teardown;
