import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-ai-retry-env',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '0faeb24835dff5859402a97dada507f39a7d198d',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'Inspect AI CLI 没写 `--retry-attempts`，环境变量会生效吗？',
  subtitle: '拆解 `_cli/eval.py` 与 `test_eval_set_env.py`：兼容正确与历史拼写两套环境变量，且显式 CLI 参数优先；同时区分重评与原任务故障。',
  difficulty: '入门',
  readMinutes: 5,
  oneLiner:
    '在 CI 脚本里配置 `INSPECT_EVAL_RETRY_ATTEMPTS`（或者沿用历史上少了一个 `T` 的 `INSPECT_EVAL_RETRY_ATTEMPS`）却没在命令行写 `--retry-attempts` 时，Click 选项绑定究竟读不读得到？Inspect AI 在 `_cli/eval.py` 中将两者并列绑定为 `envvar` 列表，既修补了旧拼写坑，又保留显式 CLI 参数的最高优先级。',
  keyFindings: [
    '`src/inspect_ai/_cli/eval.py`（L1473-1478）将 `--retry-attempts` 的 Click `envvar` 声明为 `["INSPECT_EVAL_RETRY_ATTEMPTS", "INSPECT_EVAL_RETRY_ATTEMPS"]`：未传显式 CLI 参数时，优先读取正确拼写，同时向后兼容历史误拼写；显式命令行参数始终覆盖环境变量。',
    '`tests/test_eval_set_env.py`（L87, L206）分别验证了两种环境变量拼写都能生效、显式参数覆盖环境变量，且不相关的错误拼写（如 `test_the_eval_retry_spellings_are_not_read`）不会被误读。',
    '需要明确口径：配置重试次数只控制调度器重试行为，原任务失败与重评/重试过程中的故障仍须分账审计。',
  ],
  sourceFiles: [
    {
      id: 'inspect-cli-retry-envvar',
      path: 'src/inspect_ai/_cli/eval.py',
      symbol: 'INSPECT_EVAL_RETRY_ATTEMPTS',
      lines: [1470, 1485],
      role: '在 `--retry-attempts` Click 选项上同时绑定正确拼写与历史少 `T` 拼写两个环境变量。',
    },
    {
      id: 'test-inspect-retry-env',
      path: 'tests/test_eval_set_env.py',
      symbol: 'test_retry_attempts_env_var_accepts_both_spellings',
      lines: [204, 240],
      role: '对照正确拼写、历史拼写与显式 CLI 参数，核对最终传递的 `retry_attempts` 配置。',
    },
  ],
  diagramTitle: 'Inspect AI `--retry-attempts` 配置优先级：显式 CLI > 正确环境变量 > 历史兼容拼写',
  diagramCaption: '通过 Click envvar 列表无缝兼容历史拼写，避免升级 CI 静默失效，同时不扩大到无关变量名。',
  diagramSvg: `<svg viewBox="0 0 820 226" width="820" height="226" role="img" aria-label="Inspect AI retry-attempts 环境变量优先级">
  <rect x="1" y="1" width="818" height="224" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="26" width="236" height="126" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="136" y="56" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">1. 显式 CLI 参数（最高）</text>
  <text x="136" y="88" font-size="11.5" text-anchor="middle" fill="var(--text)">--retry-attempts N</text>
  <text x="136" y="116" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">始终覆盖环境变量</text>

  <path d="M258 89h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="286" y="26" width="246" height="126" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="409" y="56" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">2. 规范环境变量</text>
  <text x="409" y="88" font-size="11.5" text-anchor="middle" fill="var(--text)">INSPECT_EVAL_RETRY_ATTEMPTS</text>
  <text x="409" y="116" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">CLI 省略时优先采用</text>

  <path d="M536 89h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="564" y="26" width="238" height="126" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="683" y="56" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">3. 历史兼容拼写</text>
  <text x="683" y="88" font-size="11.5" text-anchor="middle" fill="var(--text)">INSPECT_EVAL_RETRY_ATTEMPS</text>
  <text x="683" y="116" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">兼容旧 CI，无关拼写不读</text>

  <rect x="18" y="170" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="193" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">配置解析只决定重试上限；原任务失败与重评/重试异常在评测账本中仍须分账。</text>
</svg>`,
  sections: [
    {
      heading: '为什么环境变量拼写兼容必须写进声明层而不是文档口头提醒',
      body: [
        '评测流水线通常把重试次数写在 CI 环境变量里。Inspect AI 的 `eval-set` 命令历史上曾存在少了一个 `T` 的环境变量拼写（`INSPECT_EVAL_RETRY_ATTEMPS`）。如果直接把环境变量改成正确拼写 `INSPECT_EVAL_RETRY_ATTEMPTS` 而不做兼容，老 CI 脚本会静默回退到默认重试次数，毫无报错地改变评测稳定性。',
        '`_cli/eval.py`（L1473-1478）利用 Click 对 `envvar` 列表的原生支持，按优先级同时绑定 `["INSPECT_EVAL_RETRY_ATTEMPTS", "INSPECT_EVAL_RETRY_ATTEMPS"]`：`test_eval_set_env.py` 核对了两种拼写均能传入 `retry_attempts`、显式 CLI 参数覆盖环境变量，且不相关命令上的拼写不会被误读。',
      ],
      evidence: ['inspect-cli-retry-envvar', 'test-inspect-retry-env'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `inspect_ai` 依赖运行 pytest；结论基于固定提交 `0faeb248` 源码与单测静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `0faeb248` 的 `_cli/eval.py` 与 `test_eval_set_env.py`：对照两种环境变量拼写及显式 `--retry-attempts` 参数。',
    assertion:
      '未传 CLI 参数时按顺序读取 `INSPECT_EVAL_RETRY_ATTEMPTS` 与 `INSPECT_EVAL_RETRY_ATTEMPS`；显式 CLI 参数覆盖环境变量。',
    result:
      '本轮未在本地安装 `inspect_ai` 依赖运行 pytest；结论基于固定提交 `0faeb24835dff5859402a97dada507f39a7d198d` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未涉及实际重试执行期的日志落盘或重评故障隔离。',
    command:
      '在 inspect_ai 仓库安装测试依赖后运行：pytest -q tests/test_eval_set_env.py -k "retry"',
  },
  invariants: [
    'CLI `--retry-attempts` 优先级始终高于环境变量，且正确拼写优先于历史兼容拼写。',
  ],
  codeExcerpts: [
    {
      title: 'Click envvar 列表平滑兼容历史拼写',
      lang: 'python',
      code: `@click.option(
    "--retry-attempts",
    type=int,
    envvar=["INSPECT_EVAL_RETRY_ATTEMPTS", "INSPECT_EVAL_RETRY_ATTEMPS"],
)`,
      caption: '摘自 `src/inspect_ai/_cli/eval.py` L1473-1476。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '0faeb24',
      url: 'https://github.com/UKGovernmentBEIS/inspect_ai/commit/0faeb24835dff5859402a97dada507f39a7d198d',
      change: '在 `_cli/eval.py` 中为 `--retry-attempts` 同时绑定规范与历史两种环境变量拼写并补充单测。',
    },
  ],
  engineeringChecklist: [
    '修复公开环境变量拼写错误时，用有序别名列表（新名在前、旧名在后）做平滑兼容，避免存量 CI 静默失效。',
    '在单测里同时覆盖“仅设环境变量”“新旧同时存在”和“显式 CLI 参数覆盖环境变量”三种组合。',
  ],
  relatedLessonIds: ['evals-and-verification'],
  relatedArticleIds: ['anthropic-demystifying-evals'],
};

export default teardown;
