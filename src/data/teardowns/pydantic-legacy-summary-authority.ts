import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'pydantic-legacy-summary-authority',
  repo: "pydantic/pydantic-ai",
  repoUrl: "https://github.com/pydantic/pydantic-ai",
  language: "Python",
  subsystem: "compaction",
  commitSha: "fd030eaed62d801b6cbc7d5b0153180d10de1a65",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Pydantic AI 如何恢复旧摘要的模型来源",
  subtitle: "从系统提示迁移到压缩记录，再看动态委派中的消息来源",
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '身份绑定', '上下文注入'],
  scenarios: ['历史重复或丢失', '限制操作权限'],
  difficulty: "入门",
  readMinutes: 6,
  oneLiner: "读取旧历史时把模型生成的摘要归回压缩记录。另一处委派修补则把父模型生成的任务标记为父代理消息。",
  keyFindings: [
    "旧版的纯前缀匹配有歧义，迁移还排除带来源、单请求、动态或有上下文标识的系统提示。",
    "历史中的第一条旧摘要是旧版最后生成的一条，早期压缩会把新摘要放在旧摘要前面。",
    "动态工作流注入 `DelegatedTask` 后，子模型收到的是父代理的话。"
  ],
  sourceFiles: [
    {
      id: "migration",
      path: "src/pydantic_ai_harness/pydantic_ai_harness/compaction/_summary.py",
      symbol: "migrate_legacy_summaries",
      lines: [
        102,
        157
      ],
      role: "识别旧系统提示里的摘要，保留最新正文并移入压缩记录"
    },
    {
      id: "standing",
      path: "tests/harness/compaction/test_standing_system_prompt.py",
      symbol: "test_a_summary_an_earlier_release_stored_as_a_system_prompt_leaves_the_standing_prompt",
      lines: [
        300,
        311
      ],
      role: "用相同前缀对照旧摘要、动态提示和带上下文标识的提示"
    },
    {
      id: "delegate",
      path: "src/pydantic_ai_harness/pydantic_ai_harness/dynamic_workflow/_toolset.py",
      commitSha: "9ceed8b30c08b8c8663a026dfee61f3fcde169be",
      symbol: "DelegatedTask",
      lines: [
        1204,
        1210
      ],
      role: "注入无用户权限的委派任务上下文"
    },
    {
      id: "voice",
      path: "tests/harness/dynamic_workflow/test_dynamic_workflow.py",
      commitSha: "9ceed8b30c08b8c8663a026dfee61f3fcde169be",
      symbol: "test_sub_agent_task_is_the_delegating_agents_message",
      lines: [
        1406,
        1430
      ],
      role: "验证子代理历史和模型入参都将任务归为父代理消息"
    }
  ],
  sections: [
    {
      heading: "按旧版写入顺序取摘要",
      body: [
        "旧版把摘要写成开头为 `Summary of previous conversation:` 的 `SystemPromptPart`。恢复时先识别缺少 Harness 来源的前缀，再检查 `scope`、`dynamic_ref` 与 `context_id`。命中过滤的摘要从原请求中移除，只把第一段转为 `CompactionPart`，时间戳随内容保留，放在原请求开头系统提示之后。",
        "如果业务自定义系统词恰好用同一前缀又没有标识，旧格式没有足够信息区分它。回归特意给动态提示和累加提示加上识别字段，断言两者仍可恢复。"
      ],
      evidence: [
        "migration",
        "standing"
      ]
    },
    {
      heading: "任务描述随父代理的身份到达",
      body: [
        "另一提交在动态工作流启动子代理前先安装 `DelegatedTask(..., task_authority='none')`。这样后面的能力看到的是委派身份。测试给任务文本附上自称已获用户批准的句子，检查历史中的 `ParentMessagePart`、下游请求中的 `agent` 声部和委派指令。该实验观察消息分类，模型只有固定文本输出。"
      ],
      evidence: [
        "delegate",
        "voice"
      ]
    }
  ],
  verification: {
    input: "带相同摘要前缀的三种历史提示，加上带自称用户授权语句的模拟委派。",
    assertion: "旧摘要退出常驻提示集合，动态和有上下文标识的提示保留。子代理收到父代理声部。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "旧纯文本格式有前缀冲突风险。委派测试没有执行实际权限操作。"
  },
  invariants: [
    "摘要迁移保留运行历史中的消息来源。",
    "委派文本的作者由运行时记录。"
  ],
  engineeringChecklist: [
    "用有标识和无标识的旧历史夹具验证迁移。",
    "检查数据落盘和传给模型后的来源字段。"
  ]
};

export default article;
