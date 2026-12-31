import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-resume-index-rebuild',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "retrieval",
  commitSha: "df72cc885764adde36cdd7dbdb4aafbf2d1430fe",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "消息索引重建中断后，下一次从哪里继续？",
  subtitle: "索引批次和进度在同一事务提交，启动时重新检查正文存储",
  domain: '检索与RAG',
  mechanisms: ['索引构建', '事务与回滚', '断点恢复'],
  scenarios: ['检索结果不准', '运行中断后继续'],
  difficulty: "专家",
  readMinutes: 6,
  oneLiner: "Hermes 为 60 条消息重建损坏的全文索引。每批最多五条，执行两批后模拟进程退出。启动时即便暂时通过完整性快检，仍需要确认新索引是否处于施工中。",
  keyFindings: [
    "完整检查只发现可修复的全文索引受损时才开启重建。",
    "以消息 ID 的实际顺序确定每批，索引写入与进度标志原子提交。",
    "正常启动也检查 unfinished marker，已完成构建无需再启动一次。"
  ],
  sourceFiles: [
    {
      id: "safe",
      path: "gateway/lifecycle_ledger.py",
      symbol: "_search_index_rebuild_refusal",
      lines: [
        542,
        567
      ],
      role: "先复查数据库、身份和资源前提"
    },
    {
      id: "dispatch",
      path: "gateway/lifecycle_ledger.py",
      symbol: "_rebuild_damaged_search_index",
      lines: [
        570,
        653
      ],
      role: "按损坏发现或 unfinished marker 选择重建／恢复"
    },
    {
      id: "chunk",
      path: "persistence/sqlite/admin/_maintenance.py",
      symbol: "fts_rebuild_step",
      lines: [
        234,
        274
      ],
      role: "事务内读取位置、按消息批插入并更新进度"
    },
    {
      id: "resume",
      path: "persistence/sqlite/admin/_maintenance.py",
      symbol: "rebuild_fts_indexes",
      lines: [
        758,
        792
      ],
      role: "文件身份和权限检查，成功才清除持久重建标志"
    },
    {
      id: "restart",
      path: "tests/gateway/test_lifecycle_fts_self_repair.py",
      symbol: "test_a_rebuild_cut_off_by_a_restart_resumes_at_the_next_start",
      lines: [
        174,
        227
      ],
      role: "模拟两批后失败、恢复和正文索引损坏反例"
    },
    {
      id: "quiet",
      path: "tests/gateway/test_lifecycle_fts_self_repair.py",
      symbol: "test_a_clean_start_resumes_an_unfinished_rebuild_and_stays_quiet_otherwise",
      lines: [
        230,
        255
      ],
      role: "正常启动收尾，下一次启动不再重建"
    }
  ],
  sections: [
    {
      heading: "既要修搜索，也要保护原消息",
      body: [
        "网关首先确认完整检查只有全文索引故障。可用磁盘不足、发现其他页损坏或文件身份在检查期间改变，都能使恢复拒绝继续。使用旧文件的其它持有者也在适用条件内。确认后，重建器先准备当前索引，后续使用短事务批量填充，再清除旧表。"
      ],
      evidence: [
        "safe",
        "dispatch",
        "resume"
      ]
    },
    {
      heading: "将消息与进度放进同一次提交",
      body: [
        "每一批在写事务里重新读取 `fts_rebuild_progress`，查询高水位内接下来的实际消息，再插入同一段索引，并将进度更新到这一批末尾。消息 ID 存在空洞时，批次仍由行数限定。进程如果在提交前死掉，当前批和位置一起回滚，已提交批次仍能读到位置。夹具在两个五条批次之后抛错，恢复后快检通过，查询拿到预期的 59 条命中和无残留旧表。"
      ],
      evidence: [
        "chunk",
        "restart"
      ]
    },
    {
      heading: "崩溃需要恢复，正常启动也可能需要",
      body: [
        "WAL 存储正常启动仍会检查持久 marker。标志存在时，重新做检查，继续已有进度。夹具在完成后再启动一次，重建记录没有增加。故意让完整检查发现消息索引以外的问题时，即使快检给出 ok，也会记录拒绝原因并保持原数据库字节。"
      ],
      evidence: [
        "dispatch",
        "resume",
        "restart",
        "quiet"
      ]
    }
  ],
  verification: {
    input: "破坏测试库全文索引，固定每批 5 条并在两批后注入异常，再检查正常启动与其他索引损坏的对照。",
    assertion: "只修受支持的索引损坏；恢复后命中 59 条且无残留，第二次正常启动无额外记录。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "故障用测试注入模拟，未测真实崩溃、后台搜索期间的瞬时可见性或磁盘压力。"
  },
  invariants: [
    "进度不能先于该批索引数据提交。",
    "恢复时仍需核对当前的数据库身份和损坏范围。"
  ],
  engineeringChecklist: [
    "在批次入库与进度更新之间注入异常，比较两个表的状态。",
    "模拟主消息索引报错，确认全文维护路径不会触碰该文件。",
    "在带进度和无进度情况下各启动两次，查看恢复日志数量。"
  ]
};

export default article;
