import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'ms-agent-framework-go-session-memory-binding',
  repo: 'microsoft/agent-framework-go',
  repoUrl: 'https://github.com/microsoft/agent-framework-go',
  language: 'Go',
  subsystem: 'memory',
  commitSha: 'b27802b5ec9b4e91b34212840c3dd94a074b8526',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  domain: '记忆系统',
  mechanisms: ['身份绑定', '数据隔离', '上下文注入'],
  scenarios: ['记忆过期或串用'],
  difficulty: '进阶',
  readMinutes: 5,
  sourceFiles: [
    {
      id: 'state',
      path: 'agent/harness/filememory/filememory.go',
      symbol: 'getState',
      lines: [202, 225],
      role: '先查会话状态，仅在缺失时运行初始化器'
    },
    {
      id: 'provide',
      path: 'agent/harness/filememory/filememory.go',
      symbol: 'createTools',
      lines: [227, 258],
      role: '准备工作目录、构建工具并读取相同目录的索引'
    },
    {
      id: 'capture',
      path: 'agent/harness/filememory/filememory.go',
      symbol: 'p.write(ctx, state',
      lines: [287, 306],
      role: '读、写、删、列举闭包捕获同一份状态'
    },
    {
      id: 'write',
      path: 'agent/harness/filememory/filememory.go',
      symbol: 'memoryPath',
      lines: [330, 354],
      role: '存储路径与索引重建均使用工具收到的目录'
    },
    {
      id: 'pair',
      path: 'agent/harness/filememory/filememory_test.go',
      symbol: 'TestProvider_StatePersistenceAndSessionBinding',
      lines: [1167, 1205],
      role: '分目录写入并恢复会话，核对初始化次数'
    },
    {
      id: 'default',
      path: 'agent/harness/filememory/filememory_test.go',
      symbol: 'TestProvider_DefaultRootSharesMemories',
      lines: [1207, 1214],
      role: '未配置独立目录时第二个会话能读到同一文件'
    },
    {
      id: 'switch',
      path: 'agent/harness/filememory/filememory_test.go',
      symbol: 'TestProvider_ToolsCaptureWorkingFolder',
      lines: [1216, 1252],
      role: '手动修改会话状态，对比旧工具和下次调用的工具'
    }
  ],
  title: '同名的 notes.md，为什么会话改了目录，旧工具还在写原处？',
  subtitle: 'Microsoft Agent Framework Go 在创建记忆工具时绑定目录，下一次调用才重新取会话状态',
  oneLiner: '两个会话共用一个文件记忆提供器。配置独立目录后，A 与 B 的 notes.md 可以保存不同内容。如果 A 调用中途切换目录，手头工具仍要知道该访问哪一份笔记。',
  keyFindings: [
    '两个会话可以共用一个根目录。需要隔离时，应用要为会话提供不同的工作目录。',
    '工具函数捕获的是创建那次取得的状态。会话里的工作目录后来改变，已交出去的工具仍指向原目录。',
    '会话恢复和工具重建是两件事。恢复可沿用保存的路径，新一次调用再按这个状态创建读写工具。'
  ],
  sections: [
    {
      heading: '先做一组允许共享的对照',
      body: [
        '文件记忆提供器把读写工具和已有的记忆索引交给 Agent。创建两个空会话，共用一个默认配置的提供器。让 A 写入 `notes.md`，只让 B 读取。测试要求 B 能读到 A 写下的内容。若应用期待两个用户天然隔开，这条成功的测试正好说明配置不满足需求。',
        '再给初始化器一条明确的规则，根据会话的服务标识生成 `sessions/a` 和 `sessions/b`。让两边都写入 `notes.md`，再从各自的工具读回。此时控制文件位置的是目录和文件名的组合，共用提供器本身不会选定用户。'
      ],
      evidence: ['state', 'default', 'pair', 'write']
    },
    {
      heading: '写一半换目录，哪一份记忆会改变？',
      body: [
        '`provide` 先取会话状态，准备目录，再调用 `createTools(state)`。读写函数闭包引用的是这份状态，创建工具时同一目录的索引也会被读入。索引不存在时仍返回工具，所以首次调用就能写文件。',
        '把目录设为 `original`，先拿到工具，再把会话状态修改为 `changed`。上游夹具对旧工具执行读取、列举、搜索、两种文本替换、新建和删除，断言目标仍是 `original`。重新向提供器取得工具后，才读到事先放在 `changed` 中的 `other.md`。',
        '由此可以设计一个比“两个请求同时写”更敏感的回归用例。故意在修改会话和下一次推理之间保留旧工具，分别查看两个目录的实际文件。若实现每次都去查可变的当前目录，旧调用就会写到新位置。'
      ],
      evidence: ['provide', 'capture', 'write', 'switch']
    },
    {
      heading: '重启后再读一次，别让初始化器把旧路径抹掉',
      body: [
        '`getState` 先从会话读取已保存的状态。仅在没找到状态且配置了初始化器时，才调用它选目录；返回给工具前还会检查并规范化路径。测试把 A 的会话序列化为 JSON 后反序列化，检查保存的目录仍是 `sessions/a`。重新获取工具仍能读到 A 的内容。两个初始会话加一次恢复，初始化器总共执行两次。',
        '这也限定了能承诺的范围。应用如果让两个主体得到同一个目录，或者把 A 之前生成的工具交给了 B，按会话创建闭包不会替应用补上访问控制。切换主体时要核对工具实例和注入的索引，不能只看新的会话对象。'
      ],
      evidence: ['state', 'pair', 'capture', 'default']
    }
  ],
  verification: {
    input: '默认目录做共享对照。再按会话 a、b 分目录，两边写同名文件，序列化并恢复 a。另保留 original 的工具，在会话切换到 changed 后分别调用旧工具和重建的工具。',
    assertion: '默认配置可跨会话读同一文件。分目录时 a、b 各读回本方值，恢复后初始化次数仍为 2。旧工具改 original，新工具能读 changed 内的文件。',
    result: '静态核对固定版 Go 源码与内存存储测试中对文件内容、恢复状态、工具列表和初始化次数的断言。未运行 Go 测试。',
    limit: '内存存储用例没有覆盖真实文件系统权限、身份认证、跨进程锁或租户迁移。目录绑定只解释工具目标。'
  },
  invariants: [
    '已发出的工具按创建时绑定的工作目录访问文件。',
    '保存会话状态不等于保存工具实例，恢复后需要重新取得工具。'
  ],
  engineeringChecklist: [
    '先跑默认目录的反例，确认产品期望的是共享记忆还是按主体分开。',
    '同名文件写入不同内容，同时检查下次调用注入的索引是否来自正确目录。',
    '切换目录后调用一次旧工具和一次新工具，直接检查两个目录的文件内容。'
  ]
};

export default teardown;
