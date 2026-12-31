import type { SourceTeardown } from '../../types';

export default {
  id: 'deerflow-extension-overlay-precedence',
  repo: "bytedance/deer-flow",
  repoUrl: "https://github.com/bytedance/deer-flow",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "a8c9ba4c803170b35331bdf3c3ba7aa446387a3d",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "扩展已经装好，DeerFlow 启动时采用谁的配置？",
  subtitle: "部署配置优先，安装清单独立持久化",
  domain: '执行循环',
  mechanisms: ['插件扩展', '幂等与去重', '事务与回滚'],
  scenarios: ['环境启动或退出'],
  difficulty: "进阶",
  readMinutes: 5,
  oneLiner: "同一扩展既有安装清单条目，又在部署配置明确出现。运行时若把两份配置无条件追加，可能重复初始化；即使 operator 已显式禁用，遗留的必需扩展也可能阻止启动。",
  keyFindings: [
    "显式部署配置决定同身份条目的装载。",
    "缺失安装的错误先考虑是否已被遮蔽。",
    "安装清单的持久升级与运行期合并分别验收。"
  ],
  sourceFiles: [
    {
      id: "merge",
      path: "backend/packages/harness/deerflow/extensions/overlay.py",
      symbol: "overlay_plugin_specs",
      lines: [
        772,
        816
      ],
      role: "单次清单读取、身份匹配及阻断校验优先级",
      commitSha: "a8c9ba4c803170b35331bdf3c3ba7aa446387a3d"
    },
    {
      id: "loader",
      path: "backend/packages/harness/deerflow/extensions/loader.py",
      symbol: "overlay_plugin_specs",
      lines: [
        167,
        190
      ],
      role: "实际启动 loader 合并和错误处理",
      commitSha: "a8c9ba4c803170b35331bdf3c3ba7aa446387a3d"
    },
    {
      id: "explicit",
      path: "backend/tests/test_extension_overlay.py",
      symbol: "test_config_yaml_entry_wins_over_an_overlay_spec_and_is_reported",
      lines: [
        621,
        640
      ],
      role: "只初始化一次且保留两份配置状态",
      commitSha: "a8c9ba4c803170b35331bdf3c3ba7aa446387a3d"
    },
    {
      id: "disabled",
      path: "backend/tests/test_extension_overlay.py",
      symbol: "test_disabled_config_shadows_missing_required_overlay",
      lines: [
        802,
        811
      ],
      role: "显式禁用遮蔽缺失的必需项",
      commitSha: "a8c9ba4c803170b35331bdf3c3ba7aa446387a3d"
    },
    {
      id: "restart",
      path: "backend/tests/test_extension_overlay.py",
      symbol: "test_a_fresh_process_loads_the_persisted_overlay",
      lines: [
        593,
        640
      ],
      role: "新进程加载与配置独立",
      commitSha: "a8c9ba4c803170b35331bdf3c3ba7aa446387a3d"
    },
    {
      id: "rollback",
      path: "backend/tests/test_extension_overlay.py",
      symbol: "test_failed_upgrade_restores_the_previous_install_and_manifest",
      lines: [
        534,
        572
      ],
      role: "安装失败还原旧文件并重新加载",
      commitSha: "a8c9ba4c803170b35331bdf3c3ba7aa446387a3d"
    }
  ],
  sections: [
    {
      heading: "合并注册入口之前先按照身份判重",
      body: [
        "启动从单份安装清单激活依赖路径，再将扩展规格与部署配置对照。同入口、同非空名称或同分发包即可命中；安装规格被遮蔽，留下 warning。随后才判断安装项缺目录或依赖不满足是否属于必需失败。禁用的部署条目仍参与前面的身份匹配。",
        "测试让同一扩展以显式部署配置和 overlay 安装各出现一次，安装器只调用一次，配置列表只见部署条目，可查到遮蔽说明。另一个用例先删必需 overlay 的安装目录，未设覆盖时启动报错。再给同一入口配置显式禁用，加载只留警告，模块没有进入 `sys.modules`。"
      ],
      evidence: [
        "merge",
        "loader",
        "explicit",
        "disabled"
      ]
    },
    {
      heading: "启动结果与安装记录分别验证",
      body: [
        "遮蔽只决定当前生效项，安装清单仍记已有条目。测试禁用部署项后观察 config.yaml 已改，安装条目仍 enabled。另有重启测试在新进程正常加载安装清单，确认持久配置仍能复用。",
        "安装升级也会出错。模拟新 manifest 落盘失败，测试要求旧 manifest 字节完全相同，旧包元数据还在，新包与 staging 清空，随后旧版入口仍可加载。否则一次失败安装会使后续启动读到半份状态。"
      ],
      evidence: [
        "restart",
        "rollback"
      ]
    }
  ],
  verification: {
    input: "给同一插件用不同名字重复定义，禁用显式条目并移走旧安装资源；另让升级的 manifest 持久化失败。",
    assertion: "只初始化一次，显式禁用时不导入；清单未因遮蔽被改，失败升级仍能加载前一版。",
    result: "静态核对固定提交的源码和测试断言，未运行上游测试。",
    limit: "本地构造 Python 扩展包和新进程的测试，未连接公共包仓或生产宿主。"
  },
  invariants: [
    "同一身份不会通过安装条目和部署条目重复初始化。",
    "失败升级不提交半份安装。"
  ],
  engineeringChecklist: [
    "用同入口但不同显示名造冲突并查初始化计数。",
    "切换显式禁用，造成 overlay 丢失及升级写失败，检查启动结果和持久记录。"
  ]
} satisfies SourceTeardown;
