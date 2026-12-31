import type { SourceTeardown } from '../../types';

export default {
  id: 'deerflow-compaction-decision-attribution',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'compaction',
  commitSha: '317f7affa32da3d861b20790e6eaaae2c0441a05',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '两次摘要之后，谁建议 B 与谁决定 B 还能区分吗？',
  subtitle: '保留历史决策的直接来源与不确定性',
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '上下文注入'],
  scenarios: ['上下文超长', '历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '工具给出建议 B，用户只问价格。第一轮摘要如果只剩一句“B 更受偏好”，第二轮已读不到原工具记录。DeerFlow 的内置模版把建议、明确采纳和来源不明作为不同历史事实。',
  keyFindings: [
    "第一次摘要传入带消息角色的原始输入，内置模板要求记住决定、偏好与建议的来源。",
    "第二次会把既有摘要和新增消息分块交给模型，要求保留既有标签，来源缺失时标不明。",
    "自定义模板完全接管提示约定，已有摘要仍会进入新请求，来源保留效果需要按自定义模板验证。"
  ],
  sourceFiles: [
    {
      id: 'prompt',
      path: 'backend/packages/harness/deerflow/agents/middlewares/summarization_middleware.py',
      symbol: '_DEERFLOW_SUMMARY_PROMPT',
      lines: [
        63,
        82
      ],
      role: '区分工具、助手、用户及失去来源的历史'
    },
    {
      id: 'roles',
      path: 'backend/packages/harness/deerflow/agents/middlewares/summarization_middleware.py',
      symbol: '_summary_source_text',
      lines: [
        431,
        448
      ],
      role: '原消息转为带角色的摘要来源'
    },
    {
      id: 'carry',
      path: 'backend/packages/harness/deerflow/agents/middlewares/summarization_middleware.py',
      symbol: '_build_summary_input_text',
      lines: [
        848,
        880
      ],
      role: '模板渲染及旧摘要、新消息的输入分块'
    },
    {
      id: 'test',
      path: 'backend/tests/test_summarization_middleware.py',
      symbol: 'test_decision_sources_across_compactions',
      lines: [
        1432,
        1488
      ],
      role: '对比询问、明确采纳和旧版无标签摘要的两次请求'
    }
  ],
  sections: [
    {
      heading: '同一句“B”经过两个角色，语义可能改变',
      body: [
        "给摘要模型一组消息，包括用户让比较 A、B，工具建议 B，另一个用户消息只问 B 的成本。这和用户回一句“我选 B”有不同后果。内置模板约定 `[tool result]` 代表工具提议，`[user message]` 仅用于用户直接表达或明确采纳。助手建议也有自己的标签，引用文字里恰好出现角色名不改变发言者。",
        "工具带来的数据可以启发模型下一步，但不能授权写入或扩大动作范围。模板还要求记录用户给过哪些操作范围和批准文句，已有结构化审批仍负责真正的许可判断。"
      ],
      evidence: [
        "prompt",
        "roles"
      ]
    },
    {
      heading: '增量压缩只能从上轮留下的依据继续',
      body: [
        "第二次调用时，旧消息被移出摘要输入，模板的 `<existing_summary>` 内带上次产出，`<new_messages>` 才含最近新提问。若旧摘要保留了“工具建议 B”和“用户选择 B”两项，下一次仍可分别归因。对于旧格式的“B 更受偏好”，内置模板要求填 `[source unclear]`，因为问题“B 要多少钱”也能产生该摘要。",
        "回归把第一次摘要结果写成夹具，捕获自动压缩和显式压缩的两次模型提示。打开自定义模板后，既有摘要和角色包装仍传入，但内置的归因规则只在内置提示出现。这组测试检查发送了什么；摘要模型最终有没有遵守，要用另外的可判分数据验证。"
      ],
      evidence: [
        "carry",
        "test"
      ]
    }
  ],
  verification: {
    input: '同一工具建议 B，分别让用户只追问价格或明确选择 B，另注入没有已知来源的旧摘要；比较内置和自定义模版。',
    assertion: '截获第一次请求看到工具和用户角色，第二次只看到已有摘要及新消息，内置模版指令保留或标记来源。',
    result: '静态核对固定提交的实现与测试断言，未运行上游测试。',
    limit: '使用夹具给出第一次摘要，未验证真实模型能稳定保留来源，也未验证任务审批逻辑。',
    command: 'uv run pytest tests/test_summarization_middleware.py -k decision_sources_across_compactions'
  },
  invariants: [
    "二次压缩可能只保有上一份摘要，已经遗失的来源不能靠角色名猜回。",
    "默认模板的来源标签属于历史描述。"
  ],
  engineeringChecklist: [
    "记录两轮压缩的实际模型输入，核对原工具消息何时消失。",
    "用‘追问价格’和‘明确选择’作配对案例，给摘要正确归因设置独立断言。",
    "自定义模板单独运行同一案例，确认所需归因规则仍出现在实际输入。"
  ]
} satisfies SourceTeardown;
