import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'ms-agent-framework-fresh-loop-history-visibility',
  repo: 'microsoft/agent-framework',
  repoUrl: 'https://github.com/microsoft/agent-framework',
  language: 'Python',
  subsystem: 'memory',
  commitSha: 'df114271f7403fa48d28276f859e1c0fd6f91953',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '循环 Agent 只恢复最终可见历史，怎样保留完整执行记录',
  subtitle: 'Microsoft Agent Framework 的文件追加、可见投影和请求压缩',
  domain: '会话与持久化',
  mechanisms: ['历史裁剪', '摘要压缩', '轨迹记录'],
  scenarios: ['历史重复或丢失', '上下文超长'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '模型重试多轮时，审计文件、恢复后的历史和本次模型请求可能都用到同一条消息，但各自依赖不同投影。',
  keyFindings: [
    'fresh-context 循环用消息位置窗口管理模型可见历史，文件保留物理追加记录。',
    '独立的逐调用持久化测试要求局部压缩可被后续模型请求复用，同时保存原工具结果。',
    '摘要来源的安全标签沿已验证的输入传递。',
  ],
  sourceFiles: [
    {
      id: 'range',
      path: 'python/packages/core/agent_framework/_sessions.py',
      symbol: '_record_visible_append',
      lines: [2866, 2960],
      role: '固定、选择并延伸可见区间',
    },
    {
      id: 'failure',
      path: 'python/packages/core/tests/core/test_harness_loop.py',
      symbol: 'test_fresh_context_loop_failure_after_restore_hides_intermediate_history',
      lines: [649, 677],
      role: '失败重试的物理与可见记录',
    },
    {
      id: 'loop',
      path: 'python/packages/core/tests/core/test_harness_loop.py',
      symbol: 'test_fresh_loop_deferred_file_history_keeps_only_final_pass_visible',
      lines: [727, 780],
      role: '按持久化开关观察两个视图',
    },
    {
      id: 'compressed',
      path: 'python/packages/core/tests/core/test_agents.py',
      symbol: 'test_psc_reuses_compaction_without_appending_summaries',
      lines: [5386, 5441],
      role: '模型压缩与原始工具输出保留',
      commitSha: '8227856d0e4718b07e916f73b0b6758bc1e9ac24',
    },
    {
      id: 'request-view',
      path: 'python/packages/core/agent_framework/_clients.py',
      symbol: '_prepare_messages_for_model_call',
      lines: [419, 481],
      commitSha: '8227856d0e4718b07e916f73b0b6758bc1e9ac24',
      role: '每次模型请求选择压缩视图及客户端历史要求',
    },
    {
      id: 'source',
      path: 'python/packages/core/agent_framework/_compaction.py',
      symbol: '_record_summary_inputs',
      lines: [62, 69],
      role: '记录可信摘要来源',
      commitSha: '00c35915adf17294c2c37d34815d15f68c588dea',
    },
    {
      id: 'labels',
      path: 'python/packages/core/tests/test_security.py',
      symbol: 'test_default_labeling_preserves_compacted_input_restrictions',
      lines: [4352, 4427],
      role: '摘要保留约束和拒绝未验证来源',
      commitSha: '00c35915adf17294c2c37d34815d15f68c588dea',
    },
  ],
  sections: [
    {
      heading: '为什么磁盘能看到 first，恢复给模型却只剩 final',
      body: [
        'fresh-context 循环把第一轮结果记为 `first`，第二轮结果记为 `final`。文件提供器按实际追加位置持有半开区间，首次需要恢复时把当前物理长度固定下来。在状态窗口生效时，后续追加成功才能给可见视图增加新范围。',
        '在流式和非流式的延期持久化夹具中，放行后完整文件包含两条回复，按会话状态恢复只看 `final`。若第二轮开始前构造下一条消息失败，另一组测试仍能从物理文件读出第一轮，而模型视图排除这一中间回复。读者能据此验证恢复与审计不会被同一个单次过滤混淆。',
      ],
      evidence: ['range', 'loop', 'failure'],
    },
    {
      heading: '逐次工具调用之间，压缩的是发送面给模型的投影',
      body: [
        '客户端准备每次模型请求时会选入本轮的 compaction view，启用这类压缩时拒绝服务端代管上下文。模拟流程发起 28 次工具调用，后续模型看到去重后的工具摘要。持久存储仍包含首条用户任务和全部 28 个原工具回执，没有写入临时摘要或排除标志。下一次触发压缩前也可继续复用前次摘要。',
        '模型预算重新分配不能直接改写历史事实。逐调用持久化的原件用于恢复，压缩投影用于给模型省空间，循环只恢复最终可见窗口又是另一处系统边界。',
      ],
      evidence: ['compressed', 'request-view'],
    },
    {
      heading: '摘要保留来源约束',
      body: [
        '摘要产生时 `_record_summary_inputs` 在运行期绑定它的输入对象。安全夹具验证有受限输入时沿摘要保留约束，无从核实来源时拒绝把摘要当作已通过安全标签的记录。摘要对话更短，来源仍然是此前的输入。',
      ],
      evidence: ['source', 'labels'],
    },
  ],
  verification: {
    input: 'fresh-context 两轮输出 first、final；另让工具调用 28 次使用逐次持久化，并令部分摘要来源带受限标签。',
    assertion: '可见视图收缩但物理记录保留；模型收到摘要和初始请求，存储仍有原结果；摘要标签继承验证来源。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核读延期持久化矩阵、部分失败、逐调用压缩和摘要标签断言。',
    limit: '静态核对各固定实现和模拟客户端，无实际模型长上下文吞吐数据。',
  },
  invariants: ['保存成功的追加范围、会话可见历史和模型压缩输入各有各的约束。'],
  engineeringChecklist: [
    '对一次 fresh-context 循环同时存物理消息、恢复投影和最终模型请求。',
    '让工具调用跨多轮压缩，核查原始结果计数与摘要投影的差异。',
    '令摘要生成缺少可验证来源，确认安全组件如何处理。',
  ],
};

export default teardown;
