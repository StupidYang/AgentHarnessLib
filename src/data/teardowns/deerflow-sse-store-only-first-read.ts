import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-sse-store-only-first-read',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '02c707933b2713740dccc223509de36372b7b37f',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'DeerFlow SSE 流在第一次读前消失，怎样回到持久记录而不是误报仍在运行？',
  subtitle: '拆解 `app/gateway/services.py` 与 `test_redis_stream_cleanup_gap.py`：区分流缺失、生产者过期与已恢复终态，在首读前流被清理时重查持久记录。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '当客户端连上 SSE 并在第一次读取流之前，Redis 里的临时事件流已经被清理（store-only 状态）时，如果网关直接按“流还没数据”继续干等或误报“仍在运行”，客户端就会卡死。DeerFlow 在 `services.py` 中明确区分 `_TERMINAL_STREAM_MISSING` / `_TERMINAL_STREAM_RECOVERED` / `_TERMINAL_STREAM_PRODUCER_EXPIRED`，在首读缺失流入口时重查持久记录返回真实终态。',
  keyFindings: [
    '`backend/app/gateway/services.py`（`02c70793` L182-290）定义 `_TERMINAL_STREAM_MISSING`、`_TERMINAL_STREAM_RECOVERED`、`_TERMINAL_STREAM_PRODUCER_EXPIRED` 与 `_run_is_terminal`，把临时传输流与持久 `RunRecord` 终态判定解耦。',
    '`backend/tests/test_redis_stream_cleanup_gap.py`（L434-575）通过 `test_sse_rechecks_store_only_run_after_cleanup_before_first_read`、`test_wait_completes_when_gap_has_no_retained_tail` 与 `test_wait_survives_cleanup_with_real_bridge` 构造“首读前删除流入口”的精确窗口，验证 SSE 与等待接口都会重查持久存储并落定终态。',
    '测试使用本地内存/桥接夹具模拟 Redis 流清理窗口，不验证真实多节点 Redis 集群的主从复制延迟。',
  ],
  sourceFiles: [
    {
      id: 'deerflow-sse-store-only-recheck',
      path: 'backend/app/gateway/services.py',
      symbol: '_TERMINAL_STREAM_MISSING',
      lines: [182, 290],
      role: '定义流缺失/恢复/生产者过期状态常量与 `_run_is_terminal`，支持在临时流消失时回退重查持久运行记录。',
    },
    {
      id: 'test-deerflow-sse-cleanup-gap',
      path: 'backend/tests/test_redis_stream_cleanup_gap.py',
      symbol: 'test_sse_rechecks_store_only_run_after_cleanup_before_first_read',
      lines: [434, 575],
      role: '在第一次读取前删除流入口，对照仍有流与仅剩持久结果（store-only）两种状态，验证重查持久终态不卡死。',
    },
  ],
  sections: [
    {
      heading: '临时流清理窗口下的“权威回查”：流没了，去看持久存储',
      body: [
        '高吞吐网关通常会定期清理已结束运行的 Redis Stream 以控制内存。但如果某个运行刚结束、流刚被清理，客户端才发起第一次 SSE 读取，只盯 Redis Stream 的实现就会看到一个空流，进而要么永久阻塞、要么误判为“运行仍在进行中”。',
        'DeerFlow 在 `app/gateway/services.py` 中用 `_TERMINAL_STREAM_MISSING` / `_TERMINAL_STREAM_RECOVERED` / `_TERMINAL_STREAM_PRODUCER_EXPIRED` 与 `_run_is_terminal` 建立持久存储回查路径：一旦首读发现流入口不存在，立即重查持久化的 `RunRecord` 并按真实终态收尾（`test_redis_stream_cleanup_gap.py` L434-575 静态核验；未验证真实 Redis 集群）。',
      ],
      evidence: ['deerflow-sse-store-only-recheck', 'test-deerflow-sse-cleanup-gap'],
    },
  ],
  verification: {
    input: '固定提交 `02c70793` 的 `app/gateway/services.py` 与 `test_redis_stream_cleanup_gap.py`：在首读前删掉流入口，对照仍有流与已有持久结果（store-only）。',
    assertion: '首读前流被清理时触发持久存储重查并返回准确终态，不误报仍在运行也不无限阻塞。',
    result: '本轮未在本地安装 DeerFlow 测试依赖运行 pytest；结论基于固定提交 `02c70793` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且未覆盖真实多节点 Redis 集群故障切换或复制延迟。',
    command: '在 deer-flow/backend 目录安装依赖后运行：pytest -q tests/test_redis_stream_cleanup_gap.py -k "store_only or cleanup"',
  },
  invariants: [
    '临时 SSE/Redis 流只是传输缓存而非唯一真相源；首读缺失流入口时必须回查持久化 `RunRecord` 判定真实终态。',
    '流清理窗口不得导致客户端卡死或把已结束运行误报为仍在运行。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: '02c7079',
      url: 'https://github.com/bytedance/deer-flow/commit/02c707933b2713740dccc223509de36372b7b37f',
      change: '【T-245 首次建立】拆解 DeerFlow SSE 首读前流消失时回查持久运行记录防误报机制（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '把“热传输流（Redis Stream/SSE）”和“冷持久终态（DB RunRecord）”分开，任何空流或缺失流分支都先回查持久状态。',
    '在测试里专门构造“运行结束 → 清流 → 客户端首次订阅”的清理竞态窗口。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'memory-and-long-running'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
