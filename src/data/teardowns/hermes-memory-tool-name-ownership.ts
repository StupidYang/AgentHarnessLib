import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-memory-tool-name-ownership',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "memory",
  commitSha: "d9530315ff00408a173a8d523e424ee9a3912291",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "两个工具声明同一个名字，会话恢复后由谁执行？",
  subtitle: "随模型工具目录一起保存调度归属",
  domain: '工具调用',
  mechanisms: ['工具发现', '身份绑定', '版本校验'],
  scenarios: ['工具不可用', '记忆过期或串用'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "记忆扩展先为一个会话提供 search。恢复前，同名插件加入注册表，甚至给出完全相同的 schema。Hermes 还需要恢复执行来源，否则模型看到的工具和实际运行的实现可能不一致。",
  keyFindings: [
    "记忆扩展只能认领真正加入工具列表且未被当前 registry 保留的名字。",
    "保留原工具前缀与显式重建允许不同的执行归属。",
    "同版本 pin 还要验证记忆实现仍在；schema 相同也允许重新对齐执行者。"
  ],
  sourceFiles: [
    {
      id: "reserve",
      path: "agent/memory_manager_tools.py",
      symbol: "memory_tool_name_reserved_by_registry",
      lines: [
        65,
        116
      ],
      role: "区分记忆自身注册与已选或明确禁用的注册项"
    },
    {
      id: "inject",
      path: "agent/memory_manager_tools.py",
      symbol: "registry_reservation_sets",
      lines: [
        148,
        180
      ],
      role: "在实际注入时同步认领执行名"
    },
    {
      id: "collision",
      path: "tests/agent/test_memory_tool_ownership.py",
      symbol: "test_colliding_non_core_tool_does_not_route_to_memory_provider",
      lines: [
        80,
        125
      ],
      role: "已展示的 MCP/插件 schema 不被记忆分支抢占"
    },
    {
      id: "reload",
      path: "tests/agent/test_memory_tool_ownership.py",
      symbol: "test_equal_schema_reload_swaps_execution_owner",
      lines: [
        155,
        242
      ],
      role: "前缀保留、同 schema 重建和撤销分别观察执行来源"
    },
    {
      id: "restore",
      path: "tests/agent/test_memory_tool_ownership.py",
      symbol: "test_pinned_owner_restore_reconciles_dead_memory_registry_pin_version_bump_and_equal_schema",
      lines: [
        323,
        421
      ],
      role: "恢复存活或消失的所有者、版本变化和完全相同 schema"
    }
  ],
  sections: [
    {
      heading: "记忆管理器有处理函数，仍需要先认领名字",
      body: [
        "夹具里 MCP 的 `mcp__docs__search` 和插件的 `docs_search` 已出现在模型工具列表。即使记忆扩展也声明这两个名字，注入器仍跳过，仅加入无冲突的 `stubmem_recall`，并记入实际由记忆管理器执行的名字。测试对照前两项没有拿到记忆执行器，第三项真正调用了记忆 handler。已选择但延后发现的 registry 工具也能保留名字，明确禁用项不会让记忆 provider 借同名重新暴露。"
      ],
      evidence: [
        "reserve",
        "inject",
        "collision"
      ]
    },
    {
      heading: "重新加载时别只比较 schema",
      body: [
        "第一次构造目录时 `late_search` 归记忆扩展。新的 registry 工具晚到，选择保留请求前缀时仍沿原归属。显式重建后，由 registry schema 替换并撤掉记忆认领。再用完全相同的描述与参数重做一遍，归属照样切换并持久化。未提交压缩撤销工具刷新时，测试核对认领集合重新恢复。"
      ],
      evidence: [
        "reload"
      ]
    },
    {
      heading: "从保存快照恢复也有失效条件",
      body: [
        "同版本已经保存记忆 tool 的会话恢复时，如果该 provider 仍能提供原工具，测试保留原 schema 和记忆执行归属，即便现在有同名插件。记忆 provider 消失后同名 registry 可接任。旧版本 pin 则采用这次构建出的目录和来源。测试读取的是最终 schema 和调度归属，生效仍以 provider 实际存在为前提。"
      ],
      evidence: [
        "restore"
      ]
    }
  ],
  verification: {
    input: "已存在的两条注册工具、记忆独有工具、之后加入的同名插件，以及同版本不同来源和旧版本的保存目录。",
    assertion: "调用分派与已采用的工具目录匹配，每次切换或撤销都核对认领集合，记忆工具已不存在时不继续使用旧归属。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "固定版本的单进程工具注册和假会话快照。未测第三方 MCP 服务或缓存命中。"
  },
  invariants: [
    "工具名、schema 和负责执行者是各自需要校验的状态。",
    "保留旧归属前确认其实现仍然可用。"
  ],
  engineeringChecklist: [
    "用完全相同的 schema 切换两个 handler，测试实际执行函数。",
    "恢复保存的工具目录时分别保留和移除原 provider。",
    "模拟显式重建失败后撤销，再比较 schema 与执行归属是否一起恢复。"
  ]
};

export default article;
