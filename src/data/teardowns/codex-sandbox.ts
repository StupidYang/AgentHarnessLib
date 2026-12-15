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
  title: 'openai/codex 跨平台沙箱：怎么放心让 AI 敲命令，又不怕删库泄密？',
  subtitle: '不靠脆弱的“正则黑名单”，直接把读写和联网权限锁死在 macOS / Linux / Windows 操作系统内核层',
  difficulty: '专家',
  readMinutes: 9,
  oneLiner:
    '很多 Agent 靠正则拦截 `rm -rf`，但模型换个写法就能绕过。Codex 的思路是**把安全底线直接压进操作系统内核**——macOS 用 Seatbelt、Linux 用 Bubblewrap、Windows 用受限令牌，再配合受控网络代理，哪怕模型中招被注入恶意指令，系统内核也会直接挡在门外。',
  keyFindings: [
    '**真正起作用的是内核隔离，不是提示词劝说**：上层只传“允许改哪些目录、能不能联网”，真正跑命令前，按操作系统自动翻译成原生内核沙箱规则，越界读写直接被系统拒绝。',
    '**防得住各种“钻空子”**：macOS 写死 `/usr/bin/sandbox-exec` 防止坏人在 `PATH` 里塞假命令；Linux 只要开了托管网络就强制用 Bubblewrap 隔离网络命名空间，并且检查目录身份防止“检查完瞬间偷梁换柱”（TOCTOU）；遇到不支持的 WSL1 直接报错，绝不偷偷裸跑。',
    '**分清“代码报错”和“沙箱拦截”**：命令失败后，Codex 会专门识别是不是被沙箱拦住了——代码写错了让 AI 自己改，被沙箱拦了才弹出来问人类“要不要临时放权”。',
  ],
  storyGuide: {
    scenario:
      '用 **Codex** 帮你改代码、跑测试、装依赖时，它必须在你的电脑上真实执行 Shell 命令。如果每次 `ls` 或 `pytest` 都要人类点同意，体验会非常折磨；但如果完全放开权限，AI 一旦误操作或中了提示词注入就可能酿成大祸。',
    problem:
      '怎么才能放心让 AI 自主在本地敲命令，既不用每步人工点确认，又能保证它绝对删不掉项目外的文件、偷不走 `~/.ssh` 里的密钥？',
    options: [
      {
        name: '方案 A：正则黑名单拦截危险命令',
        how: '执行前用正则检查命令字符串，遇到 `rm -rf`、`curl` 等关键词就拦截。',
        pros: '纯应用层代码，跨平台写起来很快。',
        cons: '极易被绕过（换个脚本、base64 编码或子进程就能直接穿透）。',
      },
      {
        name: '方案 B：所有命令都丢进 Docker 虚拟机',
        how: '启动一个独立 Linux 容器挂载工作目录来跑命令。',
        pros: '隔离强度极高，环境干净统一。',
        cons: '依赖用户装 Docker，冷启动和文件挂载慢，且没法直接用本机 macOS/Windows 工具链。',
      },
      {
        name: '方案 C：直接调用三大操作系统原生内核沙箱',
        how: '上层声明读写/联网权限，执行前翻译成 macOS Seatbelt / Linux Bubblewrap / Windows 受限令牌。',
        pros: '毫秒级零开销、无需装 Docker、内核级硬拦截绝不靠提示词防线。',
        cons: '需要针对三大操作系统分别维护底层策略翻译与防绕过细节。',
        chosen: true,
      },
    ],
    whyThis:
      '本地 CLI 编码 Agent 追求**开箱即用、毫秒启动**，同时安全底线绝不能靠脆弱的字符串匹配。把隔离下沉到操作系统内核，是兼顾极速体验与真安全的最优解。',
    solutionSteps: [
      '**声明式权限下发**：上层只声明“可写目录、只读根和网络开关”，不关心底层操作系统差异。',
      '**按系统翻译成内核规则**：macOS 写死 `/usr/bin/sandbox-exec` 防 `PATH` 劫持；Linux 托管网络强制套 Bubblewrap 隔离网络并校验目录身份防 TOCTOU；不支持的 WSL1 直接拒跑。',
      '**受控网络代理**：需要联网时统一走受控代理并校验白名单，防止恶意脚本偷偷把本地代码传到外部服务器。',
      '**区分代码错与权限拦截**：命令失败时识别是否为沙箱拒绝——代码写错了让 AI 自修，权限不够才弹窗请示人类临时放权。',
    ],
  },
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
      heading: '1. 为什么不能只靠黑名单拦截危险命令？',
      body: [
        '让 AI 在电脑上跑终端命令时，新手最容易想到写个黑名单禁掉 `rm -rf`、`curl`。但现实里黑名单几乎一捅就破——用 `python -c`、`base64` 编码或者软链接就能轻松绕过。',
        'Codex 的做法是**把权限边界交给操作系统内核**。上层编排逻辑全程用平台无关的路径标识（`PathUri`）和权限描述，直到命令即将执行那一刻，才交给对应系统的内核沙箱去锁死“只能写项目目录、其他地方只读、外网默认不通”。而且普通终端命令、交互式 PTY、后台文件工具各自用不同粒度的规则，绝不“一刀切”给多余权限。',
      ],
    },
    {
      heading: '2. 三个平台的实战防线：都是踩过真坑才写的细节',
      body: [
        '把沙箱真正推到开发者本机，会遇到各种操作系统怪癖，Codex 在源码里补齐了三块典型短板：',
      ],
      bullets: [
        '**macOS（Seatbelt）防掉包与防泄漏**：绝不从 `PATH` 里找 `sandbox-exec`，直接写死绝对路径 `/usr/bin/sandbox-exec`，防止恶意仓库放一个同名假程序顶包；连 TLS 证书服务和本机 Unix Socket 也是按需最小白名单放行。',
        '**Linux（Bubblewrap 优先）防绕过代理与防目录掉包**：老方案 Landlock 管不住所有网络出口，因此只要开启托管网络，Linux 强制改用 Bubblewrap 独立网络命名空间把流量全兜进代理；启动时校验工作目录的真实 inode 身份（`--expected-cwd-identity`），防止检查完到真正执行之间目录被软链接掉包；遇到内核不支持的 WSL1 直接拒绝运行，绝不静默降级成裸跑。',
        '**Windows（受限令牌）防环境变量泄密**：使用受限令牌隔离进程，提权配置助手只透传 `USERNAME / USERPROFILE / SYSTEMROOT` 三个基础环境变量，防止把宿主机里的 API Key 等敏感变量带进沙箱。',
      ],
    },
    {
      heading: '3. 既要防泄密，又要能装依赖：受控代理 + 精准弹审批',
      body: [
        '写代码不可能永远彻底断网（总得 `npm install` 或拉包）。Codex 在沙箱里禁止直接连外网，但允许流量走宿主机托管代理（`codex-network-proxy`），由代理按域名白名单审计放行。',
        '一旦命令在沙箱里撞墙失败，专门的检测模块（`violation.rs`）会判断这到底是“代码语法写错了”还是“被沙箱权限拦住了”——前者让模型自己改代码，后者才弹窗请人类确认要不要临时提权重试。',
      ],
    },
    {
      heading: '4. 2026.12 演进：删掉旧 Landlock 文件限制代码后，Linux 隔离职责怎么分？',
      body: [
        '2026 年 12 月 Codex 合入 `#68058`（`880cc56`），移除了 `codex-rs/linux-sandbox` 中未再使用的 Landlock 文件系统限制实现与 `landlock` 依赖。这不是“取消了文件隔离”，而是把职责彻底厘清：',
      ],
      bullets: [
        '**文件与命名空间隔离归 Bubblewrap，系统调用过滤归 seccomp**：凡是带文件系统限制的受限策略（如只读或仅工作区可写），本来就必须走 Bubblewrap 来隔离 app-server 的 Unix Socket，因此旧的 Landlock 文件规则早已不可达；`src/seccomp.rs` 现在专注 `PR_SET_NO_NEW_PRIVS` 与 seccomp 过滤。',
        '**旧标志 `--use-legacy-landlock` 只留作“纯 seccomp 模式”，受限策略直接拒跑**：`linux_run_main.rs` 在启动端直接校验 `if use_legacy_landlock && !file_system_sandbox_policy.has_full_disk_write_access()` 就立刻 panic 拒绝运行（例如只读策略配合旧标志会在跑命令前被拦下），保证受限配置绝不会退化为无文件隔离。',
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
    {
      date: '2026.12.15',
      ref: 'PR #68058 (880cc56)',
      url: 'https://github.com/openai/codex/pull/68058',
      change:
        '【T-05-E1 演进】移除 `linux-sandbox` 中已不可达的 Landlock 文件系统实现与依赖：文件与命名空间隔离统一由 Bubblewrap 负责，seccomp 专注系统调用过滤；保留的 `--use-legacy-landlock` 仅作纯 seccomp 模式，启动端对非全盘写受限策略直接 panic 拒绝，不退化文件隔离（基于固定提交源码与集成测试核验，未在 Linux 实机运行）。',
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
