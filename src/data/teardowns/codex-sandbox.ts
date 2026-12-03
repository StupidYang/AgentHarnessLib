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
  title: 'openai/codex 跨平台 OS 沙箱深拆：Seatbelt、Bubblewrap/Landlock 与 Windows 受限令牌',
  subtitle: '直读 codex-rs/sandboxing 源码：看 Codex 如何把文件系统、网络代理与防 PATH 劫持落实到操作系统内核边界',
  difficulty: '专家',
  readMinutes: 10,
  oneLiner:
    'Codex 不把安全底线寄托在正则黑名单上，而是通过 `codex-rs/sandboxing` 统一编排三平台内核隔离——macOS Seatbelt（`.sbpl`）、Linux Bubblewrap（主路径）+ Legacy Landlock + Seccomp、Windows Restricted Token，并与托管网络代理（`codex-network-proxy`）及执行边界路径校验深度联动。',
  keyFindings: [
    '三平台原生内核后端统一收口：上层编排只传递平台无关的 `PathUri` 与 `PermissionProfile`，进入执行边界才由 `SandboxBackend::prepare` 转换为对应平台的 `SandboxExecRequest`（macOS `Seatbelt` / Linux `Bubblewrap`+`Seccomp` / Windows `RestrictedToken`）。',
    'Linux 主路径从单纯 Landlock 演进为 **Bubblewrap 命名空间隔离优先**：`linux.rs` 明确规定只要启用托管网络（`enforce_managed_network`）就强制走 Bubblewrap 的隔离网络命名空间，同时传递 `--expected-cwd-identity` 防工作目录切换竞争（TOCTOU）并显式拦截不兼容的 WSL1 环境。',
    '细节级安全加固：macOS 硬编码 `/usr/bin/sandbox-exec` 防 `PATH` 劫持，Unix Domain Socket 走独立白名单且拒绝未归一化路径；Windows 提权配置仅放行 `USERNAME / USERPROFILE / SYSTEMROOT` 三个环境变量；网络隔离与 `codex-network-proxy` 配合实现按域白名单与受控 MITM CA 只读挂载。',
  ],
  sourceFiles: [
    {
      path: 'codex-rs/sandboxing/src/manager.rs',
      symbol: 'get_platform_sandbox / SandboxExecRequest / SandboxNetwork / with_managed_mitm_ca_readable_root',
      role: '跨平台沙箱总控：平台后端选择、URI 延迟转本机路径、托管网络路由与 MITM CA 只读根挂载',
    },
    {
      path: 'codex-rs/sandboxing/src/seatbelt.rs',
      symbol: 'Seatbelt / MacosSeatbeltProfile / MACOS_PATH_TO_SEATBELT_EXECUTABLE / UnixDomainSocketPolicy',
      role: 'macOS Seatbelt 后端：拼装 `.sbpl` 策略、按 Profile 区分终端/文件助手权限、防 PATH 劫持与 Unix Socket 白名单',
    },
    {
      path: 'codex-rs/sandboxing/src/linux.rs',
      symbol: 'Linux / LinuxSandboxMode / uses_legacy_landlock',
      role: 'Linux 后端：Bubblewrap 与 Legacy Landlock 模式裁决、WSL1 阻断、`--expected-cwd-identity` 与 `--transparent-tcp` 装配',
    },
    {
      path: 'codex-rs/sandboxing/src/windows.rs',
      symbol: 'WindowsRestrictedToken',
      role: 'Windows 受限令牌沙箱后端（配合 `windows-sandbox-rs` 与 `windows_mxc.rs`）',
    },
    {
      path: 'codex-rs/sandboxing/src/sandbox_integrity/mod.rs',
      symbol: 'FileContentsChecker / SandboxIntegrityRequest / IntegrityFinding',
      role: '沙箱完整性校验模块，配合 `violation.rs` 与 `denial.rs` 识别沙箱拒绝与越界行为',
    },
    {
      path: 'codex-rs/sandboxing/src/policy_transforms.rs',
      symbol: 'effective_permission_profile',
      role: '将高层策略与额外权限请求规约为最终可执行的底层读写/网络策略',
    },
  ],
  diagramTitle: 'openai/codex · 三平台 OS 沙箱与托管网络隔离架构（commit ec746e0）',
  diagramCaption:
    '上层统一携带 PathUri 与 PermissionProfile，在执行边界按操作系统编译为原生内核隔离命令，并通过托管代理收敛出站网络。',
  diagramSvg: `<svg viewBox="0 0 820 305" width="820" height="305" role="img" aria-label="Codex 跨平台 OS 沙箱架构">
  <defs>
    <marker id="sb-arrow-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--anthropic)" />
    </marker>
    <marker id="sb-arrow-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--openai)" />
    </marker>
  </defs>

  <rect x="18" y="14" width="784" height="276" rx="14" fill="var(--bg-elevated)" stroke="var(--anthropic)" stroke-width="1.8" />
  <text x="36" y="40" fill="var(--anthropic)" font-size="13.5" font-weight="800">openai/codex · Cross-Platform OS Sandbox (codex-rs/sandboxing)</text>

  <!-- Policy Input -->
  <rect x="36" y="60" width="208" height="136" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="52" y="84" fill="var(--accent)" font-size="12.5" font-weight="800">统一执行边界输入</text>
  <text x="52" y="106" fill="var(--text-secondary)" font-size="11">• PathUri (延迟转本机路径)</text>
  <text x="52" y="124" fill="var(--text-secondary)" font-size="11">• FileSystemSandboxPolicy</text>
  <text x="52" y="142" fill="var(--text-secondary)" font-size="11">• NetworkSandboxPolicy</text>
  <text x="52" y="160" fill="var(--text-secondary)" font-size="11">• Managed NetworkProxy</text>
  <text x="52" y="182" fill="var(--text-muted)" font-size="10.5">effective_permission_profile()</text>

  <line x1="244" y1="128" x2="282" y2="128" stroke="var(--anthropic)" stroke-width="2" marker-end="url(#sb-arrow-a)" />

  <!-- 3 OS Backends -->
  <rect x="288" y="56" width="246" height="44" rx="8" fill="var(--openai-soft)" stroke="var(--openai-border)" />
  <text x="302" y="75" fill="var(--openai)" font-size="12" font-weight="700">macOS · /usr/bin/sandbox-exec</text>
  <text x="302" y="92" fill="var(--text-secondary)" font-size="10.5">.sbpl 策略 · Unix Socket 白名单 · 按需 TLS</text>

  <rect x="288" y="108" width="246" height="44" rx="8" fill="var(--ok-bg)" stroke="var(--ok-border)" />
  <text x="302" y="127" fill="var(--ok-text)" font-size="12" font-weight="700">Linux · Bubblewrap + Seccomp</text>
  <text x="302" y="144" fill="var(--text-secondary)" font-size="10.5">隔离网络/PID 命名空间 · --expected-cwd-identity</text>

  <rect x="288" y="160" width="246" height="44" rx="8" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="302" y="179" fill="var(--warn-text)" font-size="12" font-weight="700">Windows · Restricted Token</text>
  <text x="302" y="196" fill="var(--text-secondary)" font-size="10.5">受限令牌 + 环境变量最小白名单</text>

  <line x1="534" y1="128" x2="572" y2="128" stroke="var(--openai)" stroke-width="2" marker-end="url(#sb-arrow-o)" />

  <!-- Enforcement & Verification -->
  <rect x="578" y="60" width="206" height="136" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="594" y="84" fill="var(--text)" font-size="12.5" font-weight="800">运行态隔离与违例检测</text>
  <text x="594" y="106" fill="var(--text-secondary)" font-size="11">• 仅工作区可写 / 其余只读</text>
  <text x="594" y="124" fill="var(--text-secondary)" font-size="11">• 出站流量经透明代理审计</text>
  <text x="594" y="142" fill="var(--text-secondary)" font-size="11">• violation.rs 识别沙箱拦截</text>
  <text x="594" y="160" fill="var(--text-secondary)" font-size="11">• sandbox_integrity 完整性</text>
  <text x="594" y="182" fill="var(--anthropic)" font-size="10.5" font-weight="700">被拒时可上报触发人工提权</text>

  <!-- Bottom note -->
  <rect x="36" y="216" width="748" height="56" rx="10" fill="var(--bg-subtle)" stroke="var(--border)" />
  <text x="54" y="240" fill="var(--text)" font-size="12.5" font-weight="700">纵深防御：内核强制拦截 ≠ 提示词/正则黑名单</text>
  <text x="54" y="259" fill="var(--text-secondary)" font-size="11.5">即使模型遭遇 Prompt Injection 执行混淆命令或符号链接读写，内核策略层仍会在 syscall 级别直接返回 EPERM / 拦截网络</text>
</svg>`,
  sections: [
    {
      heading: '1. 为什么执行边界才做路径转换？PathUri 与三平台后端抽象',
      body: [
        '在支持本地 CLI、WSL、远程 Exec Server 的架构下，如果上层编排过早把路径转成某个 OS 的字符串，跨主机或跨路径惯例（POSIX vs Windows）时就会出错。`manager.rs` 明确规定：编排与传输层全程保留平台无关的 `PathUri`，直到命令真正抵达执行边界构造 `SandboxExecRequest` 时，才由 `SandboxBackend::prepare` 校验并转为宿主机原生路径与内核沙箱启动参数。',
        '同时，三类操作场景（普通命令 `Command`、继承终端 `InheritedTerminal`、文件系统助手 `FileSystemHelper`）分别映射到不同粒度的沙箱 Profile，避免为了兼容交互式终端而给后台文件工具多放开不必要的系统调用。',
      ],
    },
    {
      heading: '2. macOS Seatbelt 与 Linux Bubblewrap 的实战攻防细节',
      body: [
        '读 `seatbelt.rs` 与 `linux.rs` 的源码，能看到大量只有真实生产踩过坑才会写的防御代码：',
      ],
      bullets: [
        '**防 `PATH` 劫持（macOS）：** `seatbelt.rs` 硬编码 `/usr/bin/sandbox-exec`，绝不通过 `PATH` 查找 `sandbox-exec`，防止攻击者在工作区或用户 `PATH` 中放同名伪造二进制绕过沙箱。',
        '**按需最小化 mach-lookup 与 Unix Socket：** `com.apple.TrustEvaluationAgent` 仅在需要 HTTPS/TLS 的网络 Profile 中放行，纯离线 Profile 不给；`UnixDomainSocketPolicy` 严格区分 `AllowAll` 与 `Restricted` 白名单，任何无法规范化（`normalize_path_for_sandbox`）的 Socket 路径直接丢弃告警。',
        '**Linux Bubblewrap 替代单纯 Landlock：** 当需要托管网络代理（`enforce_managed_network`）时，`linux.rs` 强制走 Bubblewrap 的独立网络命名空间（`--transparent-tcp`），禁用 `LegacyLandlock`；并通过 `--expected-cwd-identity` 校验工作目录 inode 身份，防止在准备策略与 `exec` 之间发生目录替换（TOCTOU）逃逸；在 WSL1 上因内核不支持 Bubblewrap 则直接报错拒绝降级裸跑。',
      ],
    },
    {
      heading: '3. 与托管网络代理、审批提权及完整性校验联动',
      body: [
        '纯断网沙箱在研发场景下往往寸步难行（需要 `npm install`、`cargo fetch` 或拉 Git）。Codex 通过 `SandboxNetwork` 与 `codex-network-proxy` 配合：沙箱内禁止直接外连，所有流量经受控代理转发；当需要审计加密流量时，`with_managed_mitm_ca_readable_root` 仅把托管 CA 证书路径额外加入只读根列表，不放大写权限。',
        '当命令在沙箱内被内核拦截时，`violation.rs` 与 `denial.rs` 负责从退出状态和错误特征识别“这是沙箱拦截而非代码自身报错”，从而把精准的提权原因反馈给上层或触发人工审批重试。',
      ],
    },
  ],
  invariants: [
    'macOS 仅允许调用绝对路径 `/usr/bin/sandbox-exec`，拒绝从 `PATH` 解析沙箱包装器。',
    'Linux 启用托管网络代理时强制禁用 `LegacyLandlock`，必须使用 Bubblewrap 网络命名空间确保流量无法绕过代理直连外网。',
    'WSL1 环境下若策略需要 Bubblewrap（含非全盘写限制或托管网络），直接返回 `Wsl1UnsupportedForBubblewrap` 错误，绝不静默降级为无沙箱裸跑。',
    'Windows 提权配置助手仅透传 `USERNAME`、`USERPROFILE`、`SYSTEMROOT` 三个白名单环境变量，防止污染或泄露宿主机密钥环境变量。',
  ],
  crossRepoCompare: [
    {
      repo: 'openai/codex',
      approach: '三平台原生内核级轻量沙箱（macOS Seatbelt / Linux Bubblewrap+Seccomp / Windows Restricted Token）+ 托管网络代理',
      tradeoff: '无需 Docker 守护进程、启动毫秒级、对本地开发者最友好；维护三套 OS 底层策略细节成本高。',
    },
    {
      repo: 'bytedance/deer-flow',
      approach: '面向长程云端/容器化沙箱执行环境，隔离边界在容器/微虚拟机层',
      tradeoff: '跨平台行为完全一致、逃逸面更小；冷启动与本地文件双向同步成本高于原生 OS 沙箱。',
    },
    {
      repo: 'deepseek-ai/deepseek-harness',
      approach: '模块化 OS 沙箱插件 + 工具层权限策略',
      tradeoff: '插件替换灵活；需要宿主按平台补齐具体内核隔离实现。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.03',
      ref: 'ec746e0',
      url: 'https://github.com/openai/codex/commit/ec746e0366ab26dae37f3a24d46fc081238e4c05',
      change: '基准拆解：记录三平台内核沙箱选型、Linux Bubblewrap 主路径切换、防 TOCTOU/PATH 劫持与托管网络代理联动。',
    },
  ],
  engineeringChecklist: [
    '将正则黑名单降级为辅助提示，真正的读写与网络边界必须交由 OS 内核沙箱（Seatbelt / Bubblewrap / Restricted Token）或容器执行。',
    '沙箱不可用或平台不支持时必须“失败关闭（Fail-Closed）”明确报错，绝不能静默降级为无隔离裸跑。',
    '调用系统沙箱二进制时使用硬编码绝对路径，并对工作目录身份与符号链接做规范化校验，防 `PATH` 劫持与 TOCTOU。',
    '区分“代码运行报错”与“沙箱权限拦截”（如 `violation.rs`），把前者留给模型自修，把后者上报给人工审批决策。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'tools-and-mcp'],
  relatedArticleIds: ['openai-unrolling-codex', 'anthropic-claude-code-best-practices'],
};

export default teardown;
