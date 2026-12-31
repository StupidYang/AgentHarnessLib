import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-sandbox',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'sandbox',
  commitSha: 'ec746e0366ab26dae37f3a24d46fc081238e4c05',
  analyzedDate: '2026.12',
  sortOrder: 20261199,
  title: 'Codex 请求沙箱时，找不到可用后端会怎样？',
  subtitle: '沿平台初选和启动前检查定位 SandboxUnavailable',
  domain: '沙箱与运行环境',
  mechanisms: ['参数校验', '结果校验'],
  scenarios: ['环境启动或退出', '限制操作权限'],
  difficulty: '入门',
  readMinutes: 2,
  oneLiner: '排查命令启动失败时，先分清两个问题，策略是否要求隔离，以及当前平台能否提供对应的执行后端。',
  keyFindings: ['请求要求隔离但选不到后端时，转换层会返回 SandboxUnavailable。', '平台选择和文件系统辅助进程各有一个拒绝执行的检查点。'],
  sourceFiles: [
    {
      path: 'codex-rs/sandboxing/src/manager.rs',
      symbol: 'select_initial',
      role: '决定是否需要平台后端及初选结果',
      id: 'ref-1',
      lines: [401, 444],
    },
    {
      path: 'codex-rs/sandboxing/src/manager.rs',
      symbol: 'SandboxUnavailable',
      role: '检查必需后端和 Windows 托管网络前提',
      id: 'ref-2',
      lines: [517, 555],
    },
  ],
  sections: [
    {
      heading: '初选结果为什么可能是 None？',
      body: [
        '`should_sandbox` 接收权限配置、偏好和托管网络要求。显式 Require 和 Auto 的判断入口不同，前者直接要求沙箱，后者交给当前执行约定判断。',
        '`select_initial` 根据判断结果和平台条件选取后端。返回 None 只是初选结果，后面还有启动前的校验。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '初选之后还有哪些拒绝条件？',
      body: [
        '平台选择路径要求 Require 却没有可用后端时，转换会返回错误。文件系统辅助进程也有单独检查，不能在没有后端的情况下继续。',
        '在 Windows 分支中，受限令牌后端如果同时需要托管网络，还要满足指定的沙箱级别。此时排查重点是后端能力与请求要求是否相容。',
      ],
      evidence: ['ref-2'],
    },
  ],
  invariants: ['必须隔离的命令不能因自动选择失败就被当成无需隔离。'],
  evolutionLog: [
    {
      date: '2026.12.03',
      ref: 'ec746e0',
      url: 'https://github.com/openai/codex/commit/ec746e0366ab26dae37f3a24d46fc081238e4c05',
      change: '基准拆解：记录三平台内核沙箱选型、Linux Bubblewrap 主路径切换、防 TOCTOU/PATH 劫持与托管网络代理联动。',
    },
    {
      date: '2026.12.15',
      ref: 'PR #68058 (880cc56)',
      url: 'https://github.com/openai/codex/pull/68058',
      change: '【T-05-E1 演进】移除 `linux-sandbox` 中已不可达的 Landlock 文件系统实现与依赖：文件与命名空间隔离统一由 Bubblewrap 负责，seccomp 专注系统调用过滤；保留的 `--use-legacy-landlock` 仅作纯 seccomp 模式，启动端对非全盘写受限策略直接 panic 拒绝，不退化文件隔离（基于固定提交源码与集成测试核验，未在 Linux 实机运行）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 ec746e03',
      url: 'https://github.com/openai/codex/commit/ec746e0366ab26dae37f3a24d46fc081238e4c05',
      change: '请求要求隔离但选不到后端时，转换层会返回 SandboxUnavailable。',
    },
  ],
  engineeringChecklist: ['把自动选择和必须隔离分开测试，记录初选后端和最终错误。', '为文件辅助进程单独断言缺少后端时的结果。'],
  relatedLessonIds: ['agent-loop-protocol', 'tools-and-mcp'],
  relatedArticleIds: ['openai-unrolling-codex', 'anthropic-claude-code-best-practices'],
  verification: {
    input: '平台选择结果为 None，偏好为 Require；另检查没有后端的文件辅助进程。',
    assertion: '两处校验都在启动前返回 SandboxUnavailable。',
    result: '已在固定版本 ec746e03 核对 select_initial、SandboxUnavailable。',
    limit: '本次未运行上游测试。这里只分析命令准备阶段，没有在三个操作系统上实测隔离效果。',
  },
};

export default teardown;
