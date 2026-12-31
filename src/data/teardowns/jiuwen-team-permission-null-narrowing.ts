import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jiuwen-team-permission-null-narrowing',
  repo: 'openJiuwen-ai/agent-core',
  repoUrl: 'https://github.com/openJiuwen-ai/agent-core',
  language: 'Python',
  subsystem: 'sandbox',
  commitSha: 'aff25355bf886eda9efc827121ee283b446e3520',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'openJiuwen 队友申请权限时，哪些上级限制还能继续生效？',
  subtitle: '从空配置查到逐路径权限，验证队友的声明只能收窄已有能力。',
  domain: '权限与审批',
  mechanisms: ['权限继承', '参数校验'],
  scenarios: ['限制操作权限'],
  difficulty: '入门',
  readMinutes: 4,
  oneLiner: '团队基础配置允许写普通文件，但为一个受保护路径保留 `deny`。队友启动时也声明 `write_file: allow`。如果合并把旧的对象规则压扁成普通 `allow`，受保护路径就失去原来的限制。',
  keyFindings: [
    '只有缺省工具项或显式 `None` 才回退至 defaults。',
    '旧式逐路径配置保留规则形状，逐项取更严级别。',
    '损坏的显式基线拒绝合并，即使 defaults 中有 `allow`。',
  ],
  sourceFiles: [
    {
      id: 'order',
      path: 'openjiuwen/agent_teams/security/narrowing.py',
      symbol: 'strictest',
      lines: [24, 40],
      role: '使用固定等级顺序定义收窄。',
    },
    {
      id: 'merge',
      path: 'openjiuwen/agent_teams/security/narrowing.py',
      symbol: 'narrow_permissions',
      lines: [75, 165],
      role: '复制基础配置，分别处理旧对象、显式等级和缺省等级。',
    },
    {
      id: 'legacy',
      path: 'tests/unit_tests/agent_teams/test_permission_narrowing.py',
      symbol: 'test_legacy_path_deny_survives_allow_override',
      lines: [28, 63],
      role: '测试权限矩阵，并检查具体拒绝项在通配允许下保留。',
    },
    {
      id: 'defaults',
      path: 'tests/unit_tests/agent_teams/test_permission_narrowing.py',
      symbol: 'test_invalid_explicit_base_cannot_fall_back_to_allow',
      lines: [66, 82],
      role: '缺省和空值走默认等级，显式非法形态抛出配置错误。',
    },
  ],
  sections: [
    {
      heading: '队友的 allow 要与哪一条基线比较？',
      body: [
        '组长给 `write_file` 配 `{"*":"allow","/etc/**":"deny"}`，队友申请 `allow`。合并器先检验 `*` 是合法基线，再保留旧对象结构，将通配项和可解析的各路径级别分别与队友声明取更严格的一项。结果仍包含 `/etc/**` 的 `deny`，授权配置不会只剩一条 `allow`。',
        '把队友的申请改为 `ask`，通配的 `allow` 收为 `ask`，已有的路径 `deny` 仍为 `deny`。回归直接比较生成的权限对象，也核对原对象、其他工具与已有规则。这组断言针对配置合并结果，实际匹配文件路径由后续权限引擎处理。',
      ],
      evidence: ['order', 'merge', 'legacy'],
    },
    {
      heading: '缺失可以回退，坏配置要显形',
      body: [
        '同一个场景里删去 `write_file` 键或者设为 `None`，两者都会依次看该工具的 defaults、通配默认值，最后用 `ASK`。所以专门 defaults 为 `deny` 时，即使通配默认和队友申请都写 `allow`，生成配置仍是 `deny`。',
        '给 `write_file` 一个空对象或非法字符串是另一种输入。两者都进入显式基线分支，在合并时产生配置错误。默认通配即使为 `allow` 也不会补救。区别直接可查，`None` 用默认规则收窄，`{}` 拒绝合并。',
      ],
      evidence: ['merge', 'defaults'],
    },
  ],
  verification: {
    input: '对 `write_file` 依次设置缺省、None、损坏显式值和保有路径 deny 的旧对象，再申请 `allow`。',
    assertion: '前两种服从默认的具体工具优先级，损坏显式值返回 `AGENT_TEAM_CONFIG_INVALID`，旧对象保留路径拒绝。',
    result: '仅静态核对权限合并和单测断言，未运行上游测试。',
    limit: '测试确认生成的权限配置，不包含实际文件操作、路径匹配器与部署后权限引擎的联合验证。',
    command: '在该版本 agent-core 源码根目录准备测试依赖后执行 `pytest -q tests/unit_tests/agent_teams/test_permission_narrowing.py`。',
  },
  invariants: [
    '合法的工具覆盖在对应等级比较中只能收窄权限。',
    '存在旧对象时，每项可解析级别分别收窄，不能将路径规则替换为单一工具级别。',
  ],
  engineeringChecklist: [
    '让受限队友对同一工具分别提交普通路径和受保护路径，追踪生效规则及审批决定。',
    '部署变更前把工具项删除、设 null、设 {} 各跑一次，确认非法配置会产生错误。',
  ],
};

export default teardown;
