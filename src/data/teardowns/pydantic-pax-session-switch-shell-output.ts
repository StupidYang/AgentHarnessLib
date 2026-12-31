import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'pydantic-pax-session-switch-shell-output',
  repo: 'pydantic/pydantic-ai',
  repoUrl: 'https://github.com/pydantic/pydantic-ai',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '9826b876e0383e3f34ffb5e8b6589941e69151bc',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'PAX 选择恢复或分叉时，刚结束的 shell 输出归谁？',
  subtitle: '先保存原会话的已结束输出，再决定目标会话带走哪段历史',
  domain: '会话与持久化',
  mechanisms: ['身份绑定', '任务交接', '幂等与去重'],
  scenarios: ['并发写入冲突', '历史重复或丢失'],
  difficulty: '专家',
  readMinutes: 3,
  oneLiner: '在会话 A 启动一条后台命令，再打开会话菜单。命令在菜单里刚结束，此时选 B、当前点分叉、早期分叉，会得到三种不同的历史。',
  keyFindings: [
    '保存之前按发起命令的会话 ID 核对归属。',
    '恢复浏览器在实际切换前 await 当前会话的完成行写回。',
    '分叉保存后重读历史，完整分叉带这行，历史点分叉按原切点。',
  ],
  sourceFiles: [
    {
      id: 'wire',
      path: 'src/pydantic_ai_pax/pydantic_ai_pax/runtime/session_runtime.py',
      symbol: 'before_switch',
      lines: [1634, 1644],
      role: '恢复浏览器与分叉分别接入完成行的保存操作。',
    },
    {
      id: 'save',
      path: 'src/pydantic_ai_pax/pydantic_ai_pax/runtime/session_runtime.py',
      symbol: '_save_shell_parts',
      lines: [2767, 2791],
      role: '守在调用空闲期，匹配会话，失败时回放保存缓冲。',
    },
    {
      id: 'resume',
      path: 'src/pydantic_ai_pax/pydantic_ai_pax/runtime/sessions.py',
      symbol: 'before_switch',
      lines: [542, 561],
      role: '恢复浏览器只在真正离开当前会话前清缓冲。',
    },
    {
      id: 'fork',
      path: 'src/pydantic_ai_pax/pydantic_ai_pax/ui/menus/fork.py',
      symbol: 'before_fork',
      lines: [99, 123],
      role: '分叉选点后重读保存完成的历史，使用全长或既定切点。',
    },
    {
      id: 'menu-test',
      path: 'tests/pax/test_bang_lines.py',
      symbol: 'test_a_background_line_ending_under_a_menu_that_switches_is_saved_before_switching',
      lines: [451, 497],
      role: '以控制文件释放本地 shell，对照三类切换。',
    },
    {
      id: 'held-test',
      path: 'tests/pax/test_bang_lines.py',
      symbol: 'test_a_line_held_when_the_turn_ends_under_the_resume_browser_is_saved_before_switching',
      lines: [404, 448],
      role: '活跃模型回合结束于浏览器打开期间，检查已缓冲输出的归属。',
    },
  ],
  sections: [
    {
      heading: '菜单打开的时候，有人还在写旧会话',
      body: [
        'A 的模型回合仍在执行，后台 echo 已结束，PAX 暂存了对应输出。测试随即打开恢复菜单，才允许假模型完成。用户从菜单选 B 前，旧会话已经空闲，可写入完成行。浏览器在实际切换处先等 before_switch 完成，再 resume B；如果当前回合还没退出，浏览器会提示稍后恢复。',
        '保存器从缓冲提取发起 ID 等于当前会话的输出，组成 ModelRequest 追加后提交。保存调用抛错或取消时，同会话的行放回缓冲队前。若命令结束时所属的会话已经离开，保存器提示未写入，并把它排除在新历史之外。',
      ],
      evidence: [
        'wire',
        'resume',
        'save',
        'held-test',
      ],
    },
    {
      heading: '完整 fork 与较早 fork 选了不同边界',
      body: [
        '另一条测试用文件控制真实本地命令结束，用替代菜单决定何时选择。三种选择里 A 的持久历史都含 held-output。恢复 B 时 B 不含该行。完整 fork 在保存后按新消息长度截取，因此含该行。早期 fork 仍按用户选中的旧消息计数，因此不含该行。',
        '一个能区分修复前后行为的断言需要查询 A 的持久历史以及目标历史。终端上看见输出只说明命令执行到了打印，它无法说明结果保存到了哪个会话。',
      ],
      evidence: [
        'fork',
        'menu-test',
      ],
    },
  ],
  verification: {
    input: '在 resume/fork 菜单阻塞时释放后台本地 shell，再选择 resume、full fork 或 earlier fork；另控制假模型回合结束时点。',
    assertion: '原会话三次都保留 held-output，只有完整 fork 的目标历史包含该输出。',
    result: '仅静态核对真实 shell 配合替代菜单的回归脚本，未本地执行。',
    limit: '未验证命令仍在运行时的完整生命周期、真实终端 UI 平台差异及存储故障后的幂等承诺。',
  },
  invariants: [
    '在实际切换前可保存属于当前会话且已经结束的行。',
    '完整分叉在 flush 后取当前历史全长，旧选点保有其消息计数。',
  ],
  engineeringChecklist: [
    '用独特字符串同时检查原会话 A 与目标会话的持久读回。',
    '把菜单关闭的时点移到命令完成前，再确认迟到行不会写进目标会话。',
  ],
};

export default teardown;
