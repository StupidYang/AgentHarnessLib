import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'graphiti-blank-saga-summary-watermark',
  repo: 'getzep/graphiti',
  repoUrl: 'https://github.com/getzep/graphiti',
  language: 'Python',
  subsystem: 'memory',
  commitSha: '6a2da7e199c09ddd657ac42eb744e392964ce65a',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'Graphiti 收到一份空白摘要，两只游标该停在哪里？',
  subtitle: '同时保护已保存的摘要和两类处理进度',
  domain: '记忆系统',
  mechanisms: ['记忆更新', '结果校验', '版本校验'],
  scenarios: ['记忆过期或串用'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '晚到事件被送进摘要模型时，模型可能正常应答却没给正文。Graphiti 保留上一份摘要，也把它所覆盖的入库与事件时间都留在原处。',
  keyFindings: ['后续读取按 episode 的入库时间筛选，摘要里事件的最新参考时刻另记。', '空摘要在赋值与持久化之前退回，连裁剪后才变空的响应也适用。'],
  sourceFiles: [
    {
      id: 'select',
      path: 'graphiti_core/graphiti.py',
      symbol: 'summarize_saga',
      lines: [532, 620],
      role: '按入库游标取候选并选本次输入',
    },
    {
      id: 'budget',
      path: 'graphiti_core/graphiti.py',
      symbol: 'summarized_created_ats',
      lines: [637, 688],
      role: '排序提示材料及收集实际使用的时间',
    },
    {
      id: 'commit',
      path: 'graphiti_core/graphiti.py',
      symbol: 'saga.last_summarized_at',
      lines: [690, 726],
      role: '空白提前返回，正常摘要更新两种时间再保存',
    },
    {
      id: 'late',
      path: 'tests/test_saga_summary_budget.py',
      symbol: 'test_saga_summary_cursor_follows_created_at_not_valid_at',
      lines: [200, 215],
      role: '对照入库顺序和业务时间不一致的输入',
    },
    {
      id: 'blank',
      path: 'tests/test_saga_summary_budget.py',
      symbol: 'test_saga_summary_keeps_previous_summary_when_llm_returns_blank',
      lines: [330, 353],
      role: '五类空响应都保留摘要及两个水位，不调用保存',
    },
  ],
  sections: [
    {
      heading: '晚到事件使两个时间离开同一条轴',
      body: [
        '一个 saga 是同一主题的事件序列。第一条的事件参考日是 20 日，9 日入库。晚到的另一条讲的是 1 日的事，10 日入库。下一轮取数据沿入库时间前进，另一个水位记录选中事件的最晚参考时间。发给模型的材料按参考时刻排序，缺失时使用入库时间。下一轮的游标取实际参与摘要的事件中最大的 `created_at`。',
        '现有夹具只让第一条进入本次请求，断言保存时的入库游标为 9 日，参考时间水位为 20 日。源码将该入库游标传给下次查询，所以 10 日入库的晚到事件仍可选。本用例没有发起第二次摘要。',
      ],
      evidence: ['select', 'budget', 'late'],
    },
    {
      heading: '调用完成后，再决定是否有进度可记',
      body: [
        '已有摘要和进度时，`summary` 缺失、为 `None` 或去掉空白后为空，都在保存之前直接返回。先做长度裁剪，再做空白检查，所以只在裁剪线外有实质文字也无法推进水位。五个假响应均被夹具明确断言：模型收到了请求，旧摘要、两个时间以及保存调用记录都保持原状。',
        '有内容时，入库游标取本次最大 `created_at`，事件水位只在较晚的 `valid_at` 出现时上移，随后保存 saga。有效的晚到事件可以改变摘要和入库游标，同时保持业务事件水位。',
      ],
      evidence: ['commit', 'blank'],
    },
  ],
  verification: {
    input: '已有摘要、摄取水位 5、事件水位 3；分别令假模型返回空、空白、缺字段、None 以及裁剪后空白。',
    assertion: '五种响应都保留旧摘要和两水位，保存未调用；有效输出另用晚到事件夹具对照两个时间。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。源码测试分别断言五种空响应与晚到事件下的两个水位。',
    limit: '未运行真实图数据库或并发摘要，也未量化实际模型在截断事件时的内容覆盖率。',
  },
  invariants: ['模型返回有效文本之前不保存整个摘要节点。', '入库游标只按已选入提示的事件 `created_at` 计算，业务水位沿已覆盖参考时间增长。'],
  engineeringChecklist: [
    '将模型结果换成‘长段空格加末尾几字’，验证截短后只剩空白时没有保存调用。',
    '让第二条事件的 `created_at` 更新且 `valid_at` 更早，分别检查下一轮取数位置和事件覆盖时间。',
  ],
};

export default teardown;
