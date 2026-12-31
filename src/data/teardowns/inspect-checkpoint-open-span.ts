import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-checkpoint-open-span',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '11208a9d2c67ca23fcb7c368217f37367dc366b8',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'Inspect 恢复评测时，跨检查点的 span 应该挂在哪一层？',
  subtitle: '用一个父节点在组外、子节点在组内的例子检查日志重建',
  domain: '可观测性',
  mechanisms: ['检查点', '轨迹记录', '断点恢复'],
  scenarios: ['运行中断后继续', '排查运行异常'],
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '一个子代理跨过两次检查点还没返回。恢复日志时，原执行器的根节点不在新进程里，怎样让查看器仍能显示正确的调用树？',
  keyFindings: ['恢复时，指向已移除层级的引用要改挂新的 prior_run。', '父节点仍属于同一历史片段的子节点应保留原有层次。'],
  sourceFiles: [
    {
      id: 'ref-1',
      path: 'tests/checkpoint/resume_kill_harness.py',
      symbol: 'resume_subagent_task',
      lines: [470, 481],
      role: '每回合保存检查点的子代理场景',
    },
    {
      id: 'ref-2',
      path: 'src/inspect_ai/util/_checkpoint/hydrate.py',
      symbol: '_wrap_prior_run',
      lines: [706, 740],
      role: '分离历史与本轮的外层结构',
    },
    {
      id: 'ref-3',
      path: 'src/inspect_ai/util/_checkpoint/hydrate.py',
      symbol: '_reparent_into_wrap',
      lines: [805, 845],
      role: '重建 prior_run 及保留仍在组内的父子关系',
    },
  ],
  sections: [
    {
      heading: '为什么不能把历史树整体复制过来？',
      body: [
        '上游夹具让子代理在后台运行，每个回合触发一次检查点。若把每次保存时的外层执行结构也复制进来，就会给同一段工作套上多层旧执行器。',
        '`_wrap_prior_run` 把已有历史分组和本次新出现的检查点分开，去掉不属于历史工作的外层结构。',
      ],
      evidence: ['ref-1', 'ref-2'],
    },
    {
      heading: '只改指向组外的引用',
      body: [
        '假设历史尾部有检查点 A 和它的子节点 B。A 原来的父节点已不在保留集合，恢复时把它挂到新的 `prior_run`。B 的父节点 A 仍在集合里，保持原样。',
        '普通事件也要检查所属 span，不能把所有事件都改挂到同一个根上。',
      ],
      evidence: ['ref-3'],
    },
  ],
  verification: {
    input: '检查点 A 的原父节点不在保留集合里，B 的父节点 A 仍在集合里。',
    assertion: 'A 改挂新分组，B 仍属于 A；不会把两者都改成分组的直接子节点。',
    result: '已在固定版本 11208a9d 核对 resume_subagent_task、_wrap_prior_run、_reparent_into_wrap。',
    limit: '本次未运行上游测试。夹具描述如何制造场景，不能凭日志嵌套证明子任务重新执行过。',
  },
  invariants: ['历史分组重建不能改变组内仍然有效的父子关系。'],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: '11208a9',
      url: 'https://github.com/UKGovernmentBEIS/inspect_ai/commit/11208a9d2c67ca23fcb7c368217f37367dc366b8',
      change: '【T-102 首次建立】拆解 Inspect AI 跨检查点未闭合 span 的 `_wrap_prior_run` 水合分组与层级恢复契约（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 11208a9d',
      url: 'https://github.com/UKGovernmentBEIS/inspect_ai/commit/11208a9d2c67ca23fcb7c368217f37367dc366b8',
      change: '原引用是启动参数，改为跨检查点的任务夹具和实际重接父节点的实现。',
    },
  ],
  engineeringChecklist: ['准备一个父节点在组外、子节点在组内的检查点片段。', '重建后检查父节点改挂 prior_run，而子节点仍指向原来的父节点。'],
  relatedLessonIds: ['evals-and-verification', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-demystifying-evals'],
};

export default teardown;
