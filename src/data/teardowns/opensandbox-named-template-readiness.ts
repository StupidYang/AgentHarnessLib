import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opensandbox-named-template-readiness',
  repo: 'opensandbox-group/OpenSandbox',
  repoUrl: 'https://github.com/opensandbox-group/OpenSandbox',
  language: 'Python',
  subsystem: 'sandbox',
  commitSha: '834e0972a3468ea0d056a79b803a64d1c415826f',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'OpenSandbox：沙箱模板的就绪探针为何只该应用到命名实例？',
  subtitle: '拆解 `batchsandbox_provider.py` 与 `test_batchsandbox_provider.py`（834e097）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '沙箱模板的就绪探针为何只该应用到命名实例？ 本轮复核默认分支改动。建议验收：对照命名与未命名实例，对照生成的就绪配置；模板指定的探针不应扩散到其他实例。',
  keyFindings: [
    '核心实现位于 `server/opensandbox_server/services/k8s/batchsandbox_provider.py`（`834e097` L158-186，符号 `_template_readiness_probe`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `server/tests/k8s/test_batchsandbox_provider.py`（`834e097` L880-919，符号 `test_template_readiness_probe_only_applies_to_named_sandbox`），覆盖最小验收条件与关键反例。',
    '适用边界：不测真实集群启动延迟。',
  ],
  sourceFiles: [
    {
      id: 't-205-ev-1',
      path: 'server/opensandbox_server/services/k8s/batchsandbox_provider.py',
      symbol: '_template_readiness_probe',
      lines: [158, 186],
      role: '实现 834e097（`834e097`）：围绕 `_template_readiness_probe` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-205-ev-2',
      path: 'server/tests/k8s/test_batchsandbox_provider.py',
      symbol: 'test_template_readiness_probe_only_applies_to_named_sandbox',
      lines: [880, 919],
      role: '测试 834e097（`834e097`）：围绕 `test_template_readiness_probe_only_applies_to_named_sandbox` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '沙箱模板的就绪探针为何只该应用到命名实例？',
      body: [
        '本轮复核默认分支改动。建议验收：对照命名与未命名实例，对照生成的就绪配置；模板指定的探针不应扩散到其他实例。',
        '从固定提交（`834e097`）源码可以看到，实现侧在 `server/opensandbox_server/services/k8s/batchsandbox_provider.py`（`_template_readiness_probe`）明确收口了这一边界，并由 `server/tests/k8s/test_batchsandbox_provider.py` 中的 `test_template_readiness_probe_only_applies_to_named_sandbox` 提供确定性对照测试。在工程落地时务必注意其适用范围：不测真实集群启动延迟。',
      ],
      evidence: ['t-205-ev-1', 't-205-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `834e097` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不测真实集群启动延迟。',
      },
    },
  ],
  verification: {
    input: '固定提交 `834e097` 的 `batchsandbox_provider.py` 与 `test_batchsandbox_provider.py`：本轮复核默认分支改动。建议验收：对照命名与未命名实例，对照生成的就绪配置；模板指定的探针不应扩散到其他实例。',
    assertion: '实现路径（`_template_readiness_probe`）与对照用例（`test_template_readiness_probe_only_applies_to_named_sandbox`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `834e097` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不测真实集群启动延迟。',
  },
  invariants: [
    '围绕 `_template_readiness_probe` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不测真实集群启动延迟。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-205 (834e097)',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/834e0972a3468ea0d056a79b803a64d1c415826f',
      change: '【T-205 首次建立】拆解 OpenSandbox「沙箱模板的就绪探针为何只该应用到命名实例？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['background-tasks', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
