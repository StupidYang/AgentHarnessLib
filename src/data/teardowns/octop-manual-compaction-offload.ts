import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'octop-manual-compaction-offload',
  repo: 'TencentCloud/octop-harness',
  repoUrl: 'https://github.com/TencentCloud/octop-harness',
  language: 'Python',
  subsystem: 'compaction',
  commitSha: 'a0150d3c244c249f2cb066e683ec80e2e2ce205f',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'Octop 第二次压缩聊天时，如何继续写同一份原文归档？',
  subtitle: '在有效历史上计算切点，先取得摘要与归档，再发布事件',
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '历史裁剪', '检查点'],
  scenarios: ['上下文超长', '历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner: '手工压缩保留最后一轮，将更早的消息写进 history 文件。多聊几轮以后再压缩，调用方既要让新摘要接上前一次，也要能按同一个文件名找到被隐藏的原文。',
  keyFindings: [
    '下一次压缩先将旧摘要事件投影到历史，再按最后一个真正用户消息切分。',
    '优先使用图内 DeepAgents 中间件的归档身份，写回相同的 summarization session ID。',
    '摘要与 offload 结果齐备才更新 graph state。文件写与 state 更新各有自己的失败边界。',
  ],
  sourceFiles: [
    {
      id: 'event-slice',
      path: 'src/octop_harness/compaction.py',
      symbol: '_partition_for_force',
      lines: [180, 229],
      role: '复用 archive 身份和摘要事件并按实际回合切分',
    },
    {
      id: 'force-entry',
      path: 'src/octop_harness/compaction.py',
      symbol: 'force_compact_thread',
      lines: [385, 466],
      role: '从 graph 读取是否有旧事件，并在生产结果后提交',
    },
    {
      id: 'file-reuse-test',
      path: 'tests/test_compaction.py',
      symbol: 'test_force_compact_second_pass_appends_same_session_file',
      lines: [419, 450],
      role: '两次手动压缩断言 ID、文件路径和前缀不变',
    },
    {
      id: 'offload-gate',
      path: 'src/octop_harness/compaction.py',
      symbol: '_summarize_and_offload',
      lines: [272, 315],
      role: '确认归档路径并取得摘要之后才继续',
    },
    {
      id: 'event-persistence',
      path: 'src/octop_harness/compaction.py',
      symbol: '_persist_compact_event',
      lines: [317, 370],
      role: '记录原序号、原消息 ID、摘要和文件',
    },
    {
      id: 'offload-error-test',
      path: 'tests/test_compaction.py',
      symbol: 'test_force_compact_offload_none_does_not_update_state',
      lines: [507, 534],
      role: '摘要成功但 offload 无文件时状态未更新',
    },
  ],
  sections: [
    {
      heading: '以前的摘要会影响这次切分，归档身份还要保留',
      body: [
        'force_compact 读取 messages 与旧的 _summarization_event，再通过同一 middleware 将其解释为有效视图。按最后一个真实用户回合保留尾部，跳过标记为 summarization 的伪人类消息。文件名使用图 helper 给出的会话 ID，缺失才用已有 state 中的 ID 或新生成一个。',
        '本地临时文件的测试连做两次手工压缩，中间给原聊天添加更多轮次。第二次的 session ID 与文件路径不变，文件以第一版全部文本为前缀，Summarized at 段落从一变二。代码记录与 DeepAgents 自动摘要兼容的事件格式；这条回归并未实际运行自动触发流程。',
      ],
      evidence: [
        'event-slice',
        'force-entry',
        'file-reuse-test',
      ],
    },
    {
      heading: '归档没有返回路径时，不要让 graph 假装压缩完成',
      body: [
        '准备完媒体后，并行做文件归档和模型摘要。收到 None 路径即报告 history offload failed，跳过 aupdate_state。两个结果都拿到后，计算原状态坐标的 cutoff，再写消息 ID、创建时的索引、摘要和文件路径。状态事件让既有摘要与新追加消息可以被合并解释。',
        '回归令假模型成功返回 S，但 offload 返回 None。检查错误，并明确断言状态从未更新。相反，若文件先写成功而状态更新失败，先前动作可能已产生孤立文本，不能将整个过程当成跨存储事务。',
      ],
      evidence: [
        'offload-gate',
        'event-persistence',
        'offload-error-test',
      ],
    },
  ],
  verification: {
    input: '使用临时归档文件先后两次手工压缩，添加新历史，再在独立用例让后端返回 None。',
    assertion: '两次同一文件且第二次追加完整段落，失败不调用 aupdate_state。',
    result: '仅静态核对固定版实现与测试断言，未在本机执行。',
    limit: '重复手工压缩测试未实际执行自动压缩，也未验证文件与状态的跨存储原子化。',
  },
  invariants: [
    '压缩切点基于应用旧事件后的有效历史。',
    '归档无路径时不会发布摘要状态。',
  ],
  engineeringChecklist: [
    '压缩两次后按同一路径读文件，确认第二次结果保留原完整前缀。',
    '让摘要成功而后端不返回路径，独立检查文件侧与 graph state。',
  ],
};

export default article;
