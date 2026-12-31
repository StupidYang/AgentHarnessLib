import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'pydantic-managed-prompt-durable-resolve',
  repo: "pydantic/pydantic-ai",
  repoUrl: "https://github.com/pydantic/pydantic-ai",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "deca884798c6673044ee43a10a81b603f7023485",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Pydantic AI 怎样在重放时复用托管提示版本",
  subtitle: "将动态解析变成持久化的操作输出",
  domain: '上下文工程',
  mechanisms: ['上下文注入', '事件重放', '版本校验'],
  scenarios: ['运行中断后继续'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "换 worker 继续时后台可能已发布新提示。持久运行重放使用原先结果。",
  keyFindings: [
    "`_resolve` 检查持久操作分派和回放标记。",
    "回归准备已记录的 `The recorded prompt.`，运行经历一次工具调用。"
  ],
  sourceFiles: [
    {
      id: "e-1-1",
      path: "src/pydantic_ai_harness/pydantic_ai_harness/logfire/_managed_prompt.py",
      symbol: "_resolve",
      lines: [
        323,
        350
      ],
      role: "按持久化派发与补丁状态选择记录后重用或即时解析"
    },
    {
      id: "e-2-1",
      path: "tests/harness/logfire_variables/test_managed_prompt.py",
      symbol: "test_a_durable_run_records_the_resolution",
      lines: [
        784,
        798
      ],
      role: "断言模型收到默认提示，持久化日志记录相同文本及解析元数据"
    },
    {
      id: "e-2-2",
      path: "tests/harness/logfire_variables/test_managed_prompt.py",
      symbol: "test_a_replayed_durable_run_reuses_the_recorded_resolution",
      lines: [
        801,
        823
      ],
      role: "覆盖当前提示为更新文本，断言重放仍使用旧文本及 production 版本 3"
    }
  ],
  sections: [
    {
      heading: "记录解析发生时的值",
      body: [
        "`_resolve` 检查持久操作分派和回放标记。新运行通过 `_resolve_recorded` 保存值、标签、版本与理由。重放重建 `ResolvedVariable`，不含异常与组合来源字段。旧运行没有标记时按 Logfire 原流程解析。例如首次运行得到生产版本 3，失败重跑前维护者已发布版本 4。如果重放时再向服务问当前版本，先前保存的工具决策可能面对一组不同的系统指令。记录实际解析结果后，这次重放仍沿用版本 3；另一个首次运行可以在自己的持久步骤解析版本 4。"
      ],
      evidence: [
        "e-1-1"
      ]
    },
    {
      heading: "同次重放两请求都用旧值",
      body: [
        "回归准备已记录的 `The recorded prompt.`，运行经历一次工具调用。两次模型请求均看到同一提示，工具读到标签 `production`、版本 3 和理由 `resolved`。另一用例断言请求使用默认提示，并检查默认解析结果本身已经写入持久操作记录，避免把服务缺值的分支留给下一次重放重新计算。"
      ],
      evidence: [
        "e-2-1",
        "e-2-2"
      ]
    }
  ],
  verification: {
    input: "持久解析后用既有记录重放。",
    assertion: "两个模型请求收到同一记录的提示，元数据可见。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "未联线上 Logfire 或运行多 worker 故障。"
  },
  invariants: [
    "`_resolve` 检查持久操作分派和回放标记。",
    "回归准备已记录的 `The recorded prompt.`，运行经历一次工具调用。"
  ],
  engineeringChecklist: [
    "回放记录中放旧提示版本，当前管理服务提供另一版本，观察模型输入与执行元数据。",
    "以旧 durable 补丁标记缺省场景测试原解析路径。"
  ]
};

export default article;
