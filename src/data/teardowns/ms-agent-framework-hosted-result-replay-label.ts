import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'ms-agent-framework-hosted-result-replay-label',
  repo: 'microsoft/agent-framework',
  repoUrl: 'https://github.com/microsoft/agent-framework',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '4bc0f8c9e8015cf184f2407f8580d56ba2001364',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '从历史恢复工具结果，消息角色不能抬高内容信任',
  subtitle: 'Microsoft Agent Framework 的 hosted tool 结果标签',
  domain: '权限与审批',
  mechanisms: ['敏感信息处理', '事件重放', '身份绑定'],
  scenarios: ['限制操作权限', '历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '工具结果序列化、还原或转成 `user` 消息之后，安全层仍根据内容类型和嵌套证据恢复其来源限制。',
  keyFindings: ['一般 hosted tool 结果就算包在 user 消息里仍按外部工具结果分类。', '嵌套输出保留更高的机密约束，无法遍历的载荷应用保守标签。'],
  sourceFiles: [
    {
      id: 'unread',
      path: 'python/packages/core/agent_framework/security.py',
      symbol: '_uninspectable_replay_label',
      lines: [1114, 1120],
      role: '不可检查载荷采用最严格标签',
    },
    {
      id: 'nested',
      path: 'python/packages/core/agent_framework/security.py',
      symbol: '_replayed_content_labels',
      lines: [1205, 1276],
      role: '身份来源和嵌套输出遍历',
    },
    {
      id: 'message',
      path: 'python/packages/core/agent_framework/security.py',
      symbol: '_replayed_message_label',
      lines: [1482, 1564],
      role: '角色和结果类型的分类',
    },
    {
      id: 'role',
      path: 'python/packages/core/tests/test_security.py',
      symbol: 'test_replayed_hosted_result_is_conservative_independent_of_user_role',
      lines: [3505, 3535],
      role: '用户角色不抬升工具结果权限',
    },
    {
      id: 'opaque',
      path: 'python/packages/core/tests/test_security.py',
      symbol: 'test_replayed_hosted_result_preserves_nested_user_identity_label',
      lines: [3542, 3592],
      role: '嵌套输出与序列化标签测试',
    },
  ],
  sections: [
    {
      heading: '恢复时区分用户说的话与转成 user 角色的结果',
      body: [
        '客户端使用 `normalize_messages` 包装托管工具结果，夹具可观察到消息角色为 `user`。安全层在重新构成会话上下文时仍根据结果内容类型把它归为 `UNTRUSTED`、`PRIVATE`。这样模型适配器之间改变封装方式，工具生成的数据也不会借角色获得用户文本的标签。',
      ],
      evidence: ['message', 'role'],
    },
    {
      heading: '嵌套结果可能比外层更敏感',
      body: [
        '让截图或图像 URI 内部附带某个用户身份的机密级别。结果可能放在 `outputs`、`output` 或 `screenshot`，进入历史后还可能来回序列化。回放遍历汇集内层标签，测试最终仍是 `UNTRUSTED` 来源，同时保留 `USER_IDENTITY` 与对应的主体数据。',
        '当嵌套载荷存在循环、无法解释的节点或超过深度限制，代码使用保守标签。这里是核心安全组件的历史读取阶段。Bedrock 的终态检查发生在供应商回包触发本地工具之前，两者分别保护来源判断和执行资格。',
      ],
      evidence: ['nested', 'opaque', 'unread'],
    },
  ],
  verification: {
    input: '把 hosted tool 输出包装成 `user`，再对内层带身份信息的图片与截图做一次序列化往返。',
    assertion: '常规输出仍为 `UNTRUSTED/PRIVATE`，带身份的内层结果维持 `USER_IDENTITY` 和主体信息。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核读用户角色的对照和五种嵌套承载方式的断言。',
    limit: '静态核对模式和测试载荷，未运行真实托管工具、策略审批或跨模型上下文。',
  },
  invariants: ['工具结果的来源和机密级别都不能只靠 Message.role 推断。'],
  engineeringChecklist: ['在历史还原前后检查工具结果而非消息角色的最终标签。', '用载荷列表、单项输出、截图和不可解析类型核对约束是否收紧。'],
};

export default teardown;
