import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'octop-turn-recall-snapshot',
  repo: 'TencentCloud/octop-harness',
  repoUrl: 'https://github.com/TencentCloud/octop-harness',
  language: 'Python',
  subsystem: 'memory',
  commitSha: 'a0150d3c244c249f2cb066e683ec80e2e2ce205f',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '同一条提问经过重试和工具续跑，Octop 为什么仍用最初召回？',
  subtitle: '冻结每条用户消息的召回内容，重建发送给模型的视图',
  domain: '记忆系统',
  mechanisms: ['缓存复用', '上下文注入', '版本校验'],
  scenarios: ['记忆过期或串用', '历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner: '用户问 deadline，第一次没有搜到记忆。工具执行到一半，一条新记忆入库。如果续跑突然把它塞进同一条旧提问，模型就会看到一段中途改变的前缀。Octop 把首次结果写到消息附属快照里，空结果也留痕。',
  keyFindings: [
    '只有尾部人类消息且没有有效快照时才触发新召回。失败和维护跳过都可以保留这个空结果。',
    '外部召回中间件可读取排好序的候选，用私有来源去重；发送模型时应去掉私有快照。',
    '快照绑定含媒体块的原内容，消息被改写后旧 suffix 验证失效。压缩以重放后的实际提示估算。',
  ],
  sourceFiles: [
    {
      id: 'recall-admission',
      path: 'src/octop_harness/middleware/memory.py',
      symbol: 'before_model',
      lines: [486, 528],
      role: '只在尾部未打快照的人类消息召回，provider 入口重放',
    },
    {
      id: 'empty-snapshot',
      path: 'src/octop_harness/middleware/memory.py',
      symbol: '_prepare_recall',
      lines: [682, 719],
      role: '对命中、无命中、维护和失败生成快照',
    },
    {
      id: 'empty-test',
      path: 'tests/test_memory_recall_replay.py',
      symbol: 'test_no_new_recall_during_retry_or_tool_continuation',
      lines: [103, 121],
      role: '修改结果后比较 retry 与工具续跑的消息和调用次数',
    },
    {
      id: 'candidate-view',
      path: 'src/octop_harness/middleware/memory_recall.py',
      symbol: 'get_recall_candidates',
      lines: [136, 165],
      role: '区分空候选、无候选和有身份的候选',
    },
    {
      id: 'candidate-test',
      path: 'tests/test_memory_recall_replay.py',
      symbol: 'test_host_middleware_observes_candidates_and_dedups_across_tool_continuation',
      lines: [544, 620],
      role: '查两轮候选、外部去重、模型载荷和 SQLite 重开',
    },
    {
      id: 'invalidate-fingerprint',
      path: 'src/octop_harness/middleware/memory_recall.py',
      symbol: '_valid_snapshot',
      lines: [77, 101],
      role: '用原内容判断快照还能不能重放',
    },
    {
      id: 'wire-copy',
      path: 'src/octop_harness/middleware/memory_recall.py',
      symbol: 'replay_recall_snapshots',
      lines: [168, 229],
      role: '分开 checkpoint、发模型副本与压缩预算',
    },
    {
      id: 'multimodal-test',
      path: 'tests/test_memory_recall_replay.py',
      symbol: 'test_multimodal_replay_and_message_rewrite_do_not_restore_removed_content',
      lines: [124, 146],
      role: '媒体结构与编辑后旧 recall 不复活',
    },
    {
      id: 'budget-test',
      path: 'tests/test_memory_recall_replay.py',
      symbol: 'test_compaction_counts_recall_and_preserves_only_surviving_snapshots',
      lines: [188, 217],
      role: '估算和实际模型消息对齐，压缩后仅留下仍存活的快照',
    },
  ],
  sections: [
    {
      heading: '第一次没有找到结果也足以封住回合',
      body: [
        'before_model 在尾部 HumanMessage 时决定是否召回，写入附带 suffix 和候选的消息，由图的消息 reducer 按 ID 更新。工具回合的尾部是 ToolMessage，此时不会发起新召回。空结果、维护、失败都留下空 suffix，下一次模型重试遇到同一有效快照即使用旧值。测试先让服务无结果，再变为 newly available memory，续跑仍发送原来那条 HumanMessage。',
        '候选额外用 None 区分没快照或无结构化候选，用空 tuple 表示已冻结空集。独立 graph 测试在工具内部新增一条记忆，两次 before_model 观察相同候选。外部召回模拟删除与私有候选重复的共享结果，最后只留下 shared-unique；重开 SQLite 后候选 ID 和顺序仍相同。',
      ],
      evidence: [
        'recall-admission',
        'empty-snapshot',
        'empty-test',
        'candidate-view',
        'candidate-test',
      ],
    },
    {
      heading: '保留原消息给检查点，复制一份给模型',
      body: [
        '快照保存原消息内容的摘要和引用后缀。构建模型请求时深复制消息，将后缀加在文本或媒体列表末尾，剥去内部 metadata。原消息被编辑或移除附件后，快照的内容摘要对不上，API 副本只发送改过的新内容。测试改了模型副本里的嵌套图片 URL，检查持久消息仍保留原值，随后编辑消息并验证旧后缀不再出现。',
        '压缩用重放后的字符串估算 token，先前已经被裁掉的消息也不再注入旧召回。上游把 recall 长到使实际请求超过一千 token，正文原始计数却低于该阈值。应用摘要事件后只留下摘要和最后一个带快照的用户消息，召回次数仍是原先两次。',
      ],
      evidence: [
        'invalidate-fingerprint',
        'wire-copy',
        'multimodal-test',
        'budget-test',
      ],
    },
  ],
  verification: {
    input: '同一人类消息从空召回开始，在重试和工具续跑前让记忆变可用；另用媒体夹具改写原内容，并触发压缩。',
    assertion: '重试的候选和首轮一致；编辑后旧字串不出现；压缩 token 估算包含将实际发送的 recall。',
    result: '仅静态核对固定版实现及回复、SQLite 和 compaction 断言，未本地执行。',
    limit: '未调用实际模型、服务商缓存，未验证跨进程的记忆一致性。',
  },
  invariants: [
    '持久消息内容与模型适配器收到的副本独立。',
    '同一原内容拥有有效快照时，将旧结果复用到同一轮。',
  ],
  engineeringChecklist: [
    '在工具中新增同主题记忆，记录两次模型调用的候选和外部去重结果。',
    '先序列化再去掉附件，检查发模型的消息无旧 suffix 且原媒体对象不被改。',
  ],
};

export default article;
