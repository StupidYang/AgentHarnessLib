import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'octop-cancel-blocked-stream',
  repo: 'TencentCloud/octop-harness',
  repoUrl: 'https://github.com/TencentCloud/octop-harness',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'a0150d3c244c249f2cb066e683ec80e2e2ce205f',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '流停在 await 时，Octop 怎样响应取消，又不让清理器抢走检查点？',
  subtitle: '并行等待读取和取消信号，图层等到最后写入才释放活动保护',
  domain: '会话与持久化',
  mechanisms: ['取消传播', '锁与租约', '检查点'],
  scenarios: ['用户中途打断', '流式输出不完整'],
  difficulty: '专家',
  readMinutes: 7,
  oneLiner: '响应已经吐出 first，之后的生成器停在一次网络或工具 await。用户此时点停止，下一片可能永远不到。另一方面，最后的检查点写入还有可能正在后台退出。停止向用户交付流和允许回收线程状态需要不同的确认。',
  keyFindings: [
    '读取与取消事件做 first-completed 竞逐；检查事件已设时取消 pending read 并关闭迭代器。',
    '图执行持 checkpoint activity 直到输出流关闭且受支持的 saver 收尾完成。',
    '最终 flush 被挂住时，即使再次取消，测试也要求工作仍受保护，直到写入结束。',
  ],
  sourceFiles: [
    {
      id: 'cancel-race',
      path: 'src/octop_harness/agent.py',
      symbol: '_iter_until_cancelled',
      lines: [541, 591],
      role: '让读与取消并行，不等待上游下一片',
    },
    {
      id: 'cancel-regressions',
      path: 'tests/test_cancel_preempt.py',
      symbol: 'test_cancel_preempts_blocked_anext',
      lines: [37, 117],
      role: '阻塞、正常耗尽和公开 stream 边界的对照',
    },
    {
      id: 'activity-scope',
      path: 'src/octop_harness/memory/checkpoint_activity.py',
      symbol: 'checkpoint_activity',
      lines: [23, 74],
      role: '按 saver 支持情况管理活动及等待退出写入',
    },
    {
      id: 'shared-context',
      path: 'src/octop_harness/memory/checkpoint_activity.py',
      symbol: '_guarded_checkpoint_stream',
      lines: [85, 108],
      role: '递进与关闭统一 saver 上下文',
    },
    {
      id: 'activity-test',
      path: 'tests/test_checkpoint_activity.py',
      symbol: 'test_graph_activity_covers_final_checkpoint',
      lines: [54, 126],
      role: '正常或取消时观测最后关闭及 lease',
    },
    {
      id: 'flush-test',
      path: 'tests/test_checkpoint_activity.py',
      symbol: 'test_cancel_during_final_flush_keeps_activity_until_memory_io_finishes',
      lines: [230, 285],
      role: '重复取消时仍等写入，区分 SQLite 与可选 PostgreSQL 断言',
    },
  ],
  sections: [
    {
      heading: '不用等下一片才能看见取消',
      body: [
        '每一轮创建 anext 任务和 cancel_event.wait 任务，等待先完成。如果两者同时就绪且取消已设置，取消分支先执行，当前片不会再交付。回收等待任务后收尾 aclose。普通输入迭代完毕照常发 a、b。测试把上游挂在第一片后，发 cancel 后只见 first，完整 stream 入口也检查活动取消标记已清理。',
        '实现对 drain 和 aclose 传入常量超时，但 asyncio.wait_for 仍依赖任务配合取消。挂住的 fixture 能迅速退出，没有覆盖吞掉取消的底层 I/O 或远端服务是否继续执行。',
      ],
      evidence: [
        'cancel-race',
        'cancel-regressions',
      ],
    },
    {
      heading: '最后写入由图和 saver 决定，不能靠流长短猜',
      body: [
        '外层图包装使用 checkpoint_activity。提供异步 hook 的 saver 可自行管理 lease，仅提供同步 hook 的 saver 则在 worker 线程获取和释放，取消也等待这些操作结算；无 hook 时保留兼容的透明包装。图流每次可以在不同任务中递进，包装用同一个 context 保留 saver 活动令牌，关闭上游后才退 lease。',
        '假的 activity saver 在节点 finally 里检查 lease 还在。另一个回归堵住实际 Memory 的最后一次 put，连发两次取消仍不能提前完成 task，PostgreSQL 可用时还检查维护锁此刻无法取得。放开后取消异常才出口，图读回的最后一条消息为 finished。',
      ],
      evidence: [
        'activity-scope',
        'shared-context',
        'activity-test',
        'flush-test',
      ],
    },
  ],
  verification: {
    input: '假生成器在第一片后永不返回；另堵住 saver 最后 put，再发两次取消。',
    assertion: '阻塞流不多送一片且释放活动入口。图执行取消直到最后 put 放行才完成。',
    result: '仅静态核对固定版实现和等待断言，未执行上游测试。',
    limit: '无真实供应商，无破坏性进程退出；PostgreSQL 维护锁用例需要独立测试库。',
  },
  invariants: [
    '在可能停止送流的时间之后仍可能有图端持久写。',
    'lease 的退出顺序覆盖底层流 close。',
  ],
  engineeringChecklist: [
    '给阻塞 anext 与取消事件各打标记，分别对照同时就绪与纯 EOF。',
    '堵住 checkpoint 最后一次写，观察取消返回和维护资格变化是否与写入完成对应。',
  ],
};

export default article;
