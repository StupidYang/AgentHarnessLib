import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'gemini-parser-policy-substitution',
  repo: 'google-gemini/gemini-cli',
  repoUrl: 'https://github.com/google-gemini/gemini-cli',
  language: 'TypeScript',
  subsystem: 'sandbox',
  commitSha: '4b0312ccb8e66991d2d927894b1baf2eaf4c3268',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'Shell 执行前，确认决策要覆盖解析出来的实际行为',
  subtitle: 'Gemini CLI 的解析预热、策略检查和未授权拒绝',
  domain: '权限与审批',
  mechanisms: ['人工审批', '参数校验'],
  scenarios: ['限制操作权限'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '工具执行层使用对应 shell 的解析结果重新确认受限行为，并在缺少批准时停在进程启动前。',
  keyFindings: ['解析器未就绪时，Bash 执行入口等待所需解析，PowerShell 使用自己的路径。', '在真正启动命令前，工具同时核对解析信号与有效批准。'],
  sourceFiles: [
    {
      id: 'confirm',
      path: 'packages/core/src/tools/shell.ts',
      symbol: 'isCommandSubstitutionAllowed',
      lines: [711, 744],
      role: '执行前重查批准和策略',
    },
    {
      id: 'parser',
      path: 'packages/core/src/tools/shell.ts',
      symbol: 'hasCommandSubstitution',
      lines: [788, 815],
      role: '解析器就绪与拒绝执行顺序',
    },
    {
      id: 'ready',
      path: 'packages/core/src/tools/shell.test.ts',
      symbol: 'should wait for the Bash parser before it checks for command substitution',
      lines: [2444, 2482],
      role: '模拟解析器冷启动',
    },
    {
      id: 'other',
      path: 'packages/core/src/tools/shell.test.ts',
      symbol: 'should not wait for the Bash parser before it checks a PowerShell command',
      lines: [2485, 2523],
      role: '不同 shell 的冷启动对照',
    },
  ],
  sections: [
    {
      heading: '把策略判断放在真实进程启动的前面',
      body: [
        '调用者提供 Shell 请求时，工具层先确定宿主 shell，再判断解析器得到的命令替换信号。Bash 解析器在冷启动期需要等待，完成加载时走直接检测。PowerShell 不等待 Bash，它使用与自身语法对应的检测路径。',
        '如果需要批准且没有有效授权，执行层返回可观察的阻断结果。批准可以来自当前交互或已关联的执行请求策略，工具入口仍应确认它针对当前请求。拒绝发生在进程准备段之前。',
      ],
      evidence: ['parser', 'confirm'],
    },
    {
      heading: '用抽象解析标记测试先后顺序',
      body: [
        'Bash 回归把解析器 readiness 保持在未完成状态，验证检查要等 readiness 兑现；缺批准的请求最后也没有调用进程启动替身。PowerShell 的用例用相同的 readiness 替身检查另一条路径，确认它不等待 Bash。',
        '这一检查覆盖当前分类能识别的行为和执行前授权。更新解析或审批层时，可以保留真实启动计数以验证阻断位置。',
      ],
      evidence: ['ready', 'other', 'parser'],
    },
  ],
  verification: {
    input: '使用假的 Bash parser readiness、独立的 PowerShell 路径以及需要人工审批的抽象请求。',
    assertion: '需等待的解析先完成，未授权的受限请求没有启动进程，其他 shell 保持自己的解析顺序。',
    result: '静态核对两个测试的 readiness、阻断结果与进程启动替身计数。',
    limit: '未执行上游测试、真实 shell 或外部命令。',
  },
  invariants: ['实际进程启动前应完成所需行为判定与授权核对。'],
  engineeringChecklist: ['在测试替身层注入需要批准的解析信号并观察启动次数。', '分别测解析冷启动、已加载及不同 shell 的行为。', '比较批准的请求上下文与实际交给执行层的请求对象。'],
};

export default teardown;
