import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-executor-discovery-lookup-deadline',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'baea5872860e3e243e33f84fb78bb0eccda67971',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'Codex：一个远端执行器慢，普通读取也该一起超时吗？',
  subtitle: '拆解 `client.rs` 与 `environment_config_tests.rs`（baea587）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '一个远端执行器慢，普通读取也该一起超时吗？ 本轮默认分支改动。建议验收：让环境元数据响应挂起，虚拟时间控制探测交还超时，核并行普通等待状态；不是执行任务的通用超时。',
  keyFindings: [
    '核心实现位于 `codex-rs/exec-server/src/client.rs`（`baea587` L702-727，符号 `environment_info`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `codex-rs/exec-server/src/environment_config_tests.rs`（`baea587` L54-83，符号 `mcp_metadata_times_out_while_host_discovery_is_pending`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-149-ev-1',
      path: 'codex-rs/exec-server/src/client.rs',
      symbol: 'environment_info',
      lines: [702, 727],
      role: '实现（`baea587`）：围绕 `environment_info` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-149-ev-2',
      path: 'codex-rs/exec-server/src/environment_config_tests.rs',
      symbol: 'mcp_metadata_times_out_while_host_discovery_is_pending',
      lines: [54, 83],
      role: '测试（`baea587`）：围绕 `mcp_metadata_times_out_while_host_discovery_is_pending` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '一个远端执行器慢，普通读取也该一起超时吗？',
      body: [
        '本轮默认分支改动。建议验收：让环境元数据响应挂起，虚拟时间控制探测交还超时，核并行普通等待状态；不是执行任务的通用超时。',
        '从固定提交（`baea587`）源码可以看到，实现侧在 `codex-rs/exec-server/src/client.rs`（`environment_info`）明确收口了这一边界，并由 `codex-rs/exec-server/src/environment_config_tests.rs` 中的 `mcp_metadata_times_out_while_host_discovery_is_pending` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-149-ev-1', 't-149-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `baea587` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `baea587` 的 `client.rs` 与 `environment_config_tests.rs`：本轮默认分支改动。建议验收：让环境元数据响应挂起，虚拟时间控制探测交还超时，核并行普通等待状态；不是执行任务的通用超时。',
    assertion: '实现路径（`environment_info`）与对照用例（`mcp_metadata_times_out_while_host_discovery_is_pending`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `baea587` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `environment_info` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'T-149 (baea587)',
      url: 'https://github.com/openai/codex/commit/baea5872860e3e243e33f84fb78bb0eccda67971',
      change: '【T-149 首次建立】拆解 Codex「一个远端执行器慢，普通读取也该一起超时吗？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['openai-unrolling-codex', 'openai-codex-platform'],
};

export default teardown;
