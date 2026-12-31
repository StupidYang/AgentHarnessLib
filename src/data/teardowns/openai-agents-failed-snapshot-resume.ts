import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'openai-agents-failed-snapshot-resume',
  repo: "openai/openai-agents-python",
  repoUrl: "https://github.com/openai/openai-agents-python",
  language: "Python",
  subsystem: "sandbox",
  commitSha: "7a9ba33ad30c11ba9998943144c4f44e22a18c22",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Agents SDK 怎样保住上一次可恢复的沙箱快照",
  subtitle: "恢复失败、流读取取消、临时输入重新应用",
  domain: '沙箱与运行环境',
  mechanisms: ['检查点', '断点恢复', '资源回收'],
  scenarios: ['运行中断后继续', '审批后继续执行'],
  difficulty: "专家",
  readMinutes: 6,
  oneLiner: "已有快照下载失败时，清理不应让空的工作区覆盖上一次有效快照。",
  keyFindings: [
    "`stop()` 先完成暂态进程清理，只给完整、未在所有者取消中的工作区执行快照。",
    "另一版本在 cleanup 失败时将可恢复 checkpoint 改为不可恢复，成功后才发布保存的 sandbox 状态。",
    "快照排除临时输入路径。"
  ],
  sourceFiles: [
    {
      id: "sandbox-paused-save-approval",
      path: "tests/sandbox/test_runtime.py",
      symbol: "test_sandbox_save_controls_approval_retry",
      lines: [3883, 3971],
      role: "比较仅追加失败与沙箱保存失败可否恢复第二项",
      commitSha: "e1fc984a8e041484a37b80a6507b96ae031162b9",
    },
    {
      id: "e-1-1",
      path: "src/agents/sandbox/session/base_sandbox_session.py",
      symbol: "_persist_snapshot",
      lines: [
        399,
        427
      ],
      role: "只为完整且未被所有者取消的工作区保存快照"
    },
    {
      id: "e-1-2",
      path: "tests/sandbox/test_snapshot.py",
      symbol: "test_failed_snapshot_resume_preserves_files_for_retry",
      lines: [
        791,
        838
      ],
      role: "模拟快照下载失败，验证旧版本未被覆盖且下一次可恢复原文件"
    },
    {
      id: "e-2-1",
      path: "src/agents/sandbox/runtime.py",
      commitSha: "e1fc984a8e041484a37b80a6507b96ae031162b9",
      symbol: "cleanup",
      lines: [
        357,
        388
      ],
      role: "清理成功后才发布保存的沙箱状态，失败会封闭恢复"
    },
    {
      id: "e-2-2",
      path: "tests/sandbox/test_runtime.py",
      commitSha: "e1fc984a8e041484a37b80a6507b96ae031162b9",
      symbol: "test_pre_stop_cancellation_skips_persistence_and_completes_cleanup",
      lines: [
        558,
        587
      ],
      role: "预停止钩子取消时跳过持久化，仍关闭沙箱和依赖"
    },
    {
      id: "e-2-3",
      path: "tests/sandbox/test_snapshot.py",
      commitSha: "d3839c56bd38743dd704208509ad7b89472a211d",
      symbol: "test_cancelled_reader_preserves_snapshot_for_next_run",
      lines: [
        790,
        850
      ],
      role: "流读者取消后仍完成一次快照，下一次运行可恢复原字节"
    },
    {
      id: "e-3-1",
      path: "src/agents/sandbox/session/manifest_application.py",
      commitSha: "59f38a647811811e4ede7b0b9528426f88b609ed",
      symbol: "apply_manifest",
      lines: [
        57,
        90
      ],
      role: "按仅应用临时条目的模式从当前清单重建临时目录"
    },
    {
      id: "e-3-2",
      path: "tests/sandbox/test_snapshot.py",
      commitSha: "59f38a647811811e4ede7b0b9528426f88b609ed",
      symbol: "test_snapshot_restores_current_ephemeral_directory_inputs",
      lines: [
        910,
        953
      ],
      role: "验证恢复采用当前临时输入，持久修改及删除仍生效"
    }
  ],
  sections: [
    {
      heading: "缺完整工作区时跳过保存",
      body: [
        "`stop()` 先完成暂态进程清理，只给完整、未在所有者取消中的工作区执行快照。`shutdown()` 承担提供商资源清理。回归首次注入下载失败，确认工作区清掉且上传仍一次。用同样数据重新恢复读到 `work`，随后正常再上传。"
      ],
      evidence: [
        "e-1-1",
        "e-1-2"
      ]
    },
    {
      heading: "清理工作的拥有者影响能否交恢复状态",
      body: [
        "另一版本在 cleanup 失败时将可恢复 checkpoint 改为不可恢复，成功后才发布保存的 sandbox 状态。具体到同时有两个待审批调用的运行，先批准并执行第一项，再让历史追加报错。若工作区保存成功，重新序列化后的恢复仍可找到第二项。若沙箱保存失败或 writer 取消，即使快照里还有待审批项，再次批准和运行也会被标记为 `unrecoverable` 的状态门拦住。流式和普通入口都做对照，两种情况下第一个调用合计只执行一次。另一个预停止钩子取消测试看到跳过 `stop`，继续 shutdown 和依赖关闭。流读者取消的相邻测试让上传阻塞，释放后仅有一次上传，下一次运行从快照恢复原字节。"
      ],
      evidence: [
        "e-2-1",
        "sandbox-paused-save-approval",
        "e-2-2",
        "e-2-3"
      ]
    },
    {
      heading: "恢复归档后补当前的临时声明",
      body: [
        "快照排除临时输入路径。恢复时 `only_ephemeral` 重新应用当前 manifest 声明，包括目录条目。回归证明 `scratch/input.txt` 拿到当前值，近似命名的 `scratch-old` 还保有先前编辑，持久区之前删掉的文件不会被旧 manifest 重新创建。"
      ],
      evidence: [
        "e-3-1",
        "e-3-2"
      ]
    }
  ],
  verification: {
    input: "固定快照首次下载失败、读者取消和变化的临时目录声明。",
    assertion: "旧快照保留可重试，运行所有者清理确定，恢复目录包含当前临时输入。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "四个固定版本分别验证恢复、保存失败、流读取取消和临时声明。未验证真实远端快照服务。"
  },
  invariants: [
    "`stop()` 先完成暂态进程清理，只给完整、未在所有者取消中的工作区执行快照。",
    "另一版本在 cleanup 失败时将可恢复 checkpoint 改为不可恢复，成功后才发布保存的 sandbox 状态。",
    "快照排除临时输入路径。"
  ],
  engineeringChecklist: [
    "恢复失败分支同时断言没有上传新快照和用旧凭据仍可恢复。",
    "目录名前缀相似时检查临时条目的覆盖和持久文件的删除保留。"
  ]
};

export default article;
