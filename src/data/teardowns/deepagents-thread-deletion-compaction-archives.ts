import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-thread-deletion-compaction-archives',
  repo: "langchain-ai/deepagents",
  repoUrl: "https://github.com/langchain-ai/deepagents",
  language: "Python",
  subsystem: "compaction",
  commitSha: "d2b1db6aa45f04b27a6dc967e9c9dbae14e77820",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "先删检查点，为什么反而找不到该删的压缩归档？",
  subtitle: "DeepAgents CLI 从线程的主、子命名空间读取归档归属，再删除数据库和本地文件",
  domain: '会话与持久化',
  mechanisms: ['检查点', '补偿清理', '锁与租约'],
  scenarios: ['历史重复或丢失', '排查运行异常'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "删除线程 `thread1` 后，压缩写出的 `session_main.md` 和 `session_subagent.md` 仍藏有旧对话。文件名用的是会话压缩 ID，而这两个 ID 原本只存在检查点里。因而删除也要先读取它们，再清理数据库。",
  keyFindings: [
    "每个 checkpoint 命名空间取最新记录，包括已经压缩的子代理；在数据库删除前从可读记录提取压缩会话 ID。",
    "检查点删除完成后，按旧名与实际压缩会话名删除本地归档，避免根据模糊文件前缀扫掉其他线程。",
    "文件清理尽力而为，返回值表示数据库检查点是否删除；它可以为 false 时仍清掉旧命名孤儿，也可以为 true 时留有归档。"
  ],
  sourceFiles: [
    {
      id: "owner",
      path: "libs/code/deepagents_code/sessions.py",
      symbol: "_load_summarization_session_ids",
      lines: [
        2171,
        2203
      ],
      role: "读取每个命名空间的压缩归属并跳过解码失败项"
    },
    {
      id: "order",
      path: "libs/code/deepagents_code/sessions.py",
      symbol: "delete_thread",
      lines: [
        2206,
        2277
      ],
      role: "取得线程写租约，先找归档，后删检查点，再尝试删除文件"
    },
    {
      id: "file-name",
      path: "libs/code/deepagents_code/offload.py",
      symbol: "_archive_named",
      lines: [
        418,
        433
      ],
      role: "限制归档名的可接受路径"
    },
    {
      id: "unlink",
      path: "libs/code/deepagents_code/offload.py",
      symbol: "delete_offloaded_history",
      lines: [
        437,
        493
      ],
      role: "尝试旧 thread 文件、各压缩会话文件和 handoff 归档"
    },
    {
      id: "real-archive",
      path: "libs/code/tests/unit_tests/test_sessions.py",
      symbol: "test_delete_thread_removes_archive_written_by_compaction",
      lines: [
        209,
        231
      ],
      role: "由 SDK 在本地实际生成两线程归档的回归夹具"
    },
    {
      id: "faults",
      path: "libs/code/tests/unit_tests/test_sessions.py",
      symbol: "test_delete_thread_removes_orphan_archive_without_checkpoints",
      lines: [
        588,
        624
      ],
      role: "对照清理失败和无检查点的老归档"
    },
    {
      id: "namespace",
      path: "libs/code/tests/unit_tests/test_sessions.py",
      symbol: "test_delete_thread_removes_subagent_archives",
      lines: [
        628,
        692
      ],
      role: "断言主、子归档一起清除，其他线程及解码故障处理符合归属"
    }
  ],
  sections: [
    {
      heading: "数据库行也是文件归属的索引",
      body: [
        "压缩后的对话正文等内容写入文件，线程的图状态保存 `_summarization_session_id`。主代理和子代理可以用不同命名空间，各生成自己的压缩会话名。CLI 先取得线程所有权，再对该线程每个命名空间读最新 checkpoint，将解码得到的会话 ID 留在内存，随后删除检查点和写入行并提交。只有在此之后才尝试清文件。",
        "上游先让两个线程分别发生真实 SDK 压缩，按目录差异识别两份档案，删一个后精确比对余下文件集。另一个夹具手工写入主、子命名空间的检查点，验证同属 `thread1` 的两份都删掉，同时 `session_other.md` 仍在。"
      ],
      evidence: [
        "owner",
        "order",
        "real-archive"
      ]
    },
    {
      heading: "成功删线程，与成功删文件分别验收",
      body: [
        "本地文件清理兼容旧的 `thread_id.md` 命名，在校验路径后的 ID 才生成候选。数据库找不到行时仍会尝试清理老命名孤儿，返回 `false`。反过来，若主命名空间的 checkpoint 已坏，数据库仍可完成删除，能解出的子命名空间归档仍会清理，无法取到 ID 的归档则不能靠猜文件名定位。",
        "SDK 可能在检查点提交前先生成文件。若随后取消或失败，检查点从未记录这份随机名称的归档，线程删除无法根据归属找回它。固定版源码将这种孤儿留给 `sweep_offloaded_history`，上述删除夹具未验证这个定期清理过程。"
      ],
      evidence: [
        "file-name",
        "unlink",
        "namespace",
        "faults"
      ]
    }
  ],
  verification: {
    input: "SDK 为两个线程生成归档；另为主与子 namespace 插入带会话 ID 的可读检查点，并造一个无法解码的主检查点和旧名孤儿。",
    assertion: "只删除目标主、子归档；可读命名空间不受坏检查点影响；数据库返回值与是否删过文件可以不同。",
    limit: "仅静态核对本地 CLI、SQLite 和临时归档用例。未测远端沙箱、备份或进程崩溃时持久化了哪些文件。",
    command: "在上游 CLI 测试环境中运行 `pytest -q libs/code/tests/unit_tests/test_sessions.py -k 'delete_thread and (archive or history)'`。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "清理依赖检查点里的归属关系时，先提取归属再删除检查点。",
    "数据库成功返回表示删过检查点，文件清理失败和孤儿文件清理有独立语义。"
  ],
  engineeringChecklist: [
    "给主代理、子代理及旁边线程各造一份归档，删线程后读取实际目录差集。",
    "分别注入坏检查点和文件删除失败，核对可读命名空间仍清理，数据库能否继续删除。",
    "在归档写出后而归属 ID 提交前中断一次，检查系统是否有孤儿发现路径。"
  ]
};

export default teardown;
