import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'codex-mcp-selected-filesystem-catalog',
  repo: "openai/codex",
  repoUrl: "https://github.com/openai/codex",
  language: "Rust",
  subsystem: "runtime-protocol",
  commitSha: "95318026c5530d58db114495d3f0ea81bc01c248",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "执行器换了，原路径的插件会继续提供旧 MCP 工具吗？",
  subtitle: "将文件系统身份和读取句柄绑定到同一次插件查找",
  domain: 'MCP与外部协议',
  mechanisms: ['工具发现', '缓存复用', '身份绑定'],
  scenarios: ['工具不可用'],
  difficulty: "进阶",
  readMinutes: 7,
  oneLiner: "线程选择路径 P 上的插件。执行器换成另一个实例，环境 ID 与路径 P 没变，但插件声明和执行器环境变了。如果缓存只靠路径或环境名，模型会看到旧命名空间。",
  keyFindings: [
    "查询先取得本次已选文件系统，用同一个句柄派生缓存键和读插件。",
    "插件元数据的缓存命中检查 root 与文件系统身份，归属结果另检查沙箱上下文。",
    "上游在原路径换执行器与 manifest，断言旧工具消失而新工具出现。"
  ],
  sourceFiles: [
    {
      id: "bind-fs",
      path: "codex-rs/core-plugins/src/executor_provider.rs",
      symbol: "bind_root",
      lines: [
        136,
        175
      ],
      role: "一次绑定实际读取的文件系统并计算键"
    },
    {
      id: "reads",
      path: "codex-rs/ext/mcp/src/plugin.rs",
      symbol: "metadata_for_root",
      lines: [
        100,
        146
      ],
      role: "缓存命中和实际解析共用绑定句柄"
    },
    {
      id: "ownership",
      path: "codex-rs/ext/mcp/src/plugin.rs",
      symbol: "ownership_for_root",
      lines: [
        37,
        90
      ],
      role: "归属还核对沙箱上下文"
    },
    {
      id: "cache-equality",
      path: "codex-rs/ext/mcp/src/plugin_contributor_state.rs",
      symbol: "same_file_system",
      lines: [
        183,
        198
      ],
      role: "root 与具体文件系统共同决定命中"
    },
    {
      id: "rebind-slot",
      path: "codex-rs/ext/mcp/src/plugin_contributor_state.rs",
      symbol: "cache_root",
      lines: [
        81,
        91
      ],
      role: "相同 root 换绑后替换槽位"
    },
    {
      id: "selected-call",
      path: "codex-rs/app-server/tests/suite/v2/executor_mcp.rs",
      symbol: "MCP function output should be text",
      lines: [
        1364,
        1391
      ],
      role: "选中执行器的 echo 输出"
    },
    {
      id: "thread-scope",
      path: "codex-rs/app-server/tests/suite/v2/executor_mcp.rs",
      symbol: "unselected_server_names",
      lines: [
        1475,
        1550
      ],
      role: "原线程、未选择线程与重绑执行环境的模型工具对照"
    }
  ],
  sections: [
    {
      heading: "让缓存按实际读取句柄命中",
      body: [
        "`bind_root` 为选定 root 找到一次具体文件系统，返回绑定的 provider 及该文件系统派生的 `EnvironmentAccessKey`。Bound provider 只给相同 root 返回这个文件系统。这样即便随后路由表有变化，这个查找的 key 和加载源仍来自同一次绑定。无法绑定时元数据查询直接返回空结果。",
        "插件贡献器仅在同一 root 与同一文件系统下复用已加载元数据，其余路径从绑定 provider 读取。归属查询额外比较沙箱上下文；在 rebind 时，同 root 的缓存槽位替换，避免把新归属与旧元数据拼起来。"
      ],
      evidence: [
        "bind-fs",
        "reads",
        "ownership",
        "cache-equality",
        "rebind-slot"
      ]
    },
    {
      heading: "以模型请求里的工具名判定是否复用错目录",
      body: [
        "选中插件的线程先执行 echo，工具结果来自所选执行器，服务列表记录插件归属。创建另一个没有选这个 root 的线程，其服务列表不含该插件注册的 MCP。最后同一 root 路径重绑配置，替换 manifest 指向 `replacement`，仅新执行器为它提供匹配的夹具选项。下一条模拟模型请求中旧命名空间的 echo 消失，`mcp__replacement` 出现 `js`。",
        "这个对照比测缓存时间更直接。目录正确需要 manifest 与工具启动使用同一个选择，夹具观察的是最终模型输入里列出的工具。"
      ],
      evidence: [
        "selected-call",
        "thread-scope"
      ]
    }
  ],
  verification: {
    input: "两个执行器先后注册同一个环境 ID，同一路径换 manifest；还启动不选择该 root 的线程。",
    assertion: "首个选中线程使用旧工具；未选择线程无旧工具；重绑后模型只看到 replacement 的新工具。",
    result: "仅静态核对固定版本源码与对应测试断言，未本地执行上游测试。",
    limit: "仅固定提交的本地假执行器与模拟 Responses 配置，未运行上游集成测试。"
  },
  invariants: [
    "root 路径相同不意味着文件系统缓存身份相同。",
    "被绑定的 provider 不回到可变化的注册表重新选同一次读取的文件系统。"
  ],
  engineeringChecklist: [
    "替换执行器时保持环境 ID 和 root 路径相同，核对请求列出的新旧命名空间。",
    "同一执行器中改变沙箱上下文时，分别检查元数据与归属缓存是否依其各自条件命中。"
  ]
};

export default article;
