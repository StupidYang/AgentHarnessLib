import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'openai-agents-encrypted-history-integrity',
  repo: "openai/openai-agents-python",
  repoUrl: "https://github.com/openai/openai-agents-python",
  language: "Python",
  subsystem: "memory",
  commitSha: "8e0a4852795d3a58c329401a135e2698a2384ff5",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "读不到密文时，压缩和 pop 哪些历史可以动？",
  subtitle: "将已认证的过期记录与无法读取的历史分开处理",
  domain: '会话与持久化',
  mechanisms: ['历史裁剪', '原子写入', '结果校验'],
  scenarios: ['历史重复或丢失'],
  difficulty: "进阶",
  readMinutes: 7,
  oneLiner: "同一会话内，旧配置留下密文，新配置只能读取新写入的消息。模型能继续回答只说明它看到了这一部分历史。若将这份可见窗口覆盖为完整历史，原配置仍可读的内容可能丢失。",
  keyFindings: [
    "全窗口压缩缺少完整历史时，测试中的压缩端点保持未调用。",
    "可用的原子后缀路径会把未验证的行及其前缀放在可替换范围之外。",
    "启用后端原生验证 pop 时，认证失败保留当前行，已认证的过期尾项仍可在此之前被移除。"
  ],
  sourceFiles: [
    {
      id: "expiry",
      path: "src/agents/extensions/memory/encrypt_session.py",
      symbol: "_compaction_expiry_check",
      lines: [
        243,
        258
      ],
      role: "由已认证时间戳决定是否可视为过期"
    },
    {
      id: "replacement",
      path: "src/agents/extensions/memory/encrypt_session.py",
      symbol: "_get_compaction_snapshot",
      lines: [
        260,
        298
      ],
      role: "不可验证条目前移保留边界并映射原始索引"
    },
    {
      id: "history-fixture",
      path: "tests/memory/test_compaction_model_visibility.py",
      symbol: "test_whole_history_compaction_retains_unverifiable_encrypted_rows",
      lines: [
        713,
        760
      ],
      role: "覆盖包装次序与手动或自动压缩"
    },
    {
      id: "validated-pop",
      path: "src/agents/extensions/memory/encrypt_session.py",
      commitSha: "9143a2b14e97d3b1aca7965f51080f7d6eda08fb",
      symbol: "pop_item",
      lines: [
        447,
        491
      ],
      role: "选择原生认证入口并逐条处理过期尾项"
    },
    {
      id: "wrong-view-test",
      path: "tests/extensions/memory/test_encrypt_session.py",
      commitSha: "9143a2b14e97d3b1aca7965f51080f7d6eda08fb",
      symbol: "test_encrypted_pop_authenticates_each_claim",
      lines: [
        1024,
        1083
      ],
      role: "用多种后端实现在固定夹具对照原始密文与 pop 结果"
    }
  ],
  sections: [
    {
      heading: "可见消息不一定构成完整替换窗口",
      body: [
        "在 `8e0a485`，清理可过期前缀前先调用现有加密库提取经过验证的时间戳。提取失败时过期判断返回 false。建立原子后缀快照时，扫描到解不开且没有确认过期的条目，就把边界移到它后面，并清空已经收集的候选；后续若允许替换，只能从边界后的原始位置开始。",
        "全历史回归分别把加密会话包在压缩会话内外、选择手动或自动触发。第一份配置写入旧历史，另一份配置再写入 `next`。测试同时读取底层记录、旧视图和新视图，看到旧密文仍在、旧配置还可读、新配置能看到 next。模拟 compaction 请求从未发出。"
      ],
      evidence: [
        "expiry",
        "replacement",
        "history-fixture"
      ]
    },
    {
      heading: "pop 可能先拿走一条真正过期的尾项",
      body: [
        "在 `9143a2b`，包装层检查底层类的 pop 实现是否等于已标记的原生实现。命中时将不带 TTL 的认证回调交给后端，使其对当前待移除的具体条目验证；通过后才解包。合法但过期的记录可以被移除后继续扫描，认证失败则原样抛给调用方。若自定义类覆盖 pop 或包装器未提供该入口，仍使用旧委托，行为由该后端负责。",
        "回归先以新配置 pop 旧密文，确认抛出 `InvalidToken` 且底层数据相同。再追加一条能认证的临时尾项，推进测试时钟至 TTL 后重复，临时尾项先被移除，随后认证失败的旧历史依旧相同。原配置这时可以正常 pop 原来的尾项。"
      ],
      evidence: [
        "validated-pop",
        "wrong-view-test"
      ]
    }
  ],
  verification: {
    input: "两份测试配置先后写入同一后端，分别运行全历史压缩、原生 pop 和带已认证过期尾项的 pop。",
    assertion: "压缩未提交且旧记录可恢复；原生 pop 保留认证失败的条目，已认证过期项不留下。",
    result: "仅静态核对固定版本源码与对应测试断言，未本地执行上游测试。",
    limit: "仅覆盖固定版支持的后端路径，不涵盖所有自定义 Session 或真实迁移部署。"
  },
  invariants: [
    "无法认证与可确认过期需要走不同存储分支。",
    "原生验证 pop 对每个候选条目分别判定，已完成的上一个合法删除不会随下一个错误回滚。"
  ],
  engineeringChecklist: [
    "给会话添加一组当前配置读不到但旧配置仍可读的历史，核对请求可见记录与底层前缀。",
    "部署自定义 Session 前，对其 pop 覆盖路径单独检查认证与修改先后，不沿用原生后端断言。"
  ]
};

export default article;
