import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'mem0-ts-owned-vector-store',
  repo: 'mem0ai/mem0',
  repoUrl: 'https://github.com/mem0ai/mem0',
  language: 'TypeScript',
  subsystem: 'memory',
  commitSha: '0cb85aede67ed1f814ec3e243f6c02622c902208',
  analyzedDate: '2026.12',
  sortOrder: 20261217,
  title: 'Mem0 TypeScript 的 Memory 重置或关闭时，谁负责关闭向量存储连接？',
  subtitle: '拆解 `Memory.reset()` / `close()` 的连接所有权边界：实例自建连接统一回收、调用方传入客户端不越权关闭。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '一个 `Memory` 实例同时持有主向量库 `vectorStore`、按需创建的 `_entityStore` 和历史库 `db`。当初始化中途失败、调用 `reset()` 重建或多次并发 `close()` 时，旧连接如果没关会泄漏连接池，如果关错调用方传入的外部客户端又会拖垮同进程其他模块。',
  keyFindings: [
    '`close()` 把清理挂在单例 `this._closePromise` 上：先等待 `_initPromise` 完成，再用 `Promise.allSettled` 并行关闭主向量库与 `_entityStore`，并在 `finally` 中必关 `db.close()`，即使一个存储抛错也不会漏关其余资源。',
    '`reset()` 删除集合后调用 `_closeVectorStores().catch(...)` 吞掉旧客户端关闭异常，再清空 `_entityStore` 并重新初始化新向量库，保证旧连接关闭失败不会把 `Memory` 卡死在半废状态。',
    '连接所有权下沉到具体存储适配器：实例自己创建的 `pgvector` 客户端由 `reset()`/`close()` 回收，而像 `MongoDB({ client })` 这样由调用方传入的外部客户端，在 `store.close()` 时保持打开、不越权关闭。',
  ],
  sourceFiles: [
    {
      id: 'close-lifecycle',
      path: 'mem0-ts/src/oss/src/memory/index.ts',
      symbol: '_closeVectorStores',
      lines: [1805, 1826],
      role: '实现幂等终态 `close()` 与 `_closeVectorStores()`：等初始化结束、用 `Promise.allSettled` 逐一释放向量存储并在 `finally` 关闭历史库。',
    },
    {
      id: 'reset-rebuild',
      path: 'mem0-ts/src/oss/src/memory/index.ts',
      symbol: 'async reset',
      lines: [1828, 1883],
      role: '清空集合、容错关闭旧向量存储、重置 `_entityStore` 并通过 `_autoInitialize()` 重建新客户端。',
    },
    {
      id: 'test-reset-close',
      path: 'mem0-ts/src/oss/tests/memory.init.test.ts',
      symbol: 'reset closes both pgvector clients and close preserves the new collection',
      lines: [186, 223],
      role: '对照 `reset()` 关闭 2 个旧 pgvector 客户端并建第 3 个、并发 `close()` 只关第 3 个且拒绝后续操作，以及旧客户端 `end()` 失败后仍可重建可用存储。',
    },
    {
      id: 'test-ownership',
      path: 'mem0-ts/src/oss/tests/memory.init.test.ts',
      symbol: 'MongoDB leaves a caller-provided client open',
      lines: [232, 253],
      role: '验证主存储关闭报错时 `_entityStore` 与 `db` 仍被关闭，且外部传入的 MongoDB `client` 在 `store.close()` 时不被关闭。',
    },
  ],
  diagramTitle: 'Mem0-TS Memory 的资源生命周期与连接所有权分界',
  diagramCaption: '由 Memory 工厂自建的客户端随 reset/close 释放；调用方外部注入的客户端由调用方自行管理。',
  diagramSvg: `<svg viewBox="0 0 820 246" width="820" height="246" role="img" aria-label="Mem0-TS Memory 资源生命周期与所有权分界">
  <rect x="1" y="1" width="818" height="244" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="16" y="18" width="246" height="164" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="139" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">reset() 重建路径</text>
  <text x="139" y="78" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">1. 删除集合（langchain 除外）</text>
  <text x="139" y="104" font-size="11.5" text-anchor="middle" fill="var(--text)">2. _closeVectorStores().catch</text>
  <text x="139" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">旧端关闭失败不阻断重建</text>
  <text x="139" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">3. _autoInitialize() 建新客户端</text>

  <rect x="287" y="18" width="246" height="164" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="410" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">close() 终态路径</text>
  <text x="410" y="78" font-size="11.5" text-anchor="middle" fill="var(--text)">复用单例 _closePromise</text>
  <text x="410" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">Promise.allSettled 关双库</text>
  <text x="410" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">finally 必关 history db</text>
  <text x="410" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">之后调用抛 Memory is closed</text>

  <rect x="558" y="18" width="246" height="164" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="681" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">谁创建，谁关闭</text>
  <text x="681" y="78" font-size="11.5" text-anchor="middle" fill="var(--text)">工厂自建（如 pgvector）</text>
  <text x="681" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">→ store.close() 调 client.end()</text>
  <text x="681" y="130" font-size="11.5" text-anchor="middle" fill="var(--text)">外部传入（如 MongoDB client）</text>
  <text x="681" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">→ store.close() 保持打开</text>

  <rect x="16" y="196" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="219" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">注意：单测用 mock pg / mock MongoDB 验证控制流，未实测真实第三方数据库驱动的连接池现场占用。</text>
</svg>`,
  sections: [
    {
      heading: '一次 reset 背后其实藏着几个客户端？',
      body: [
        '在 `mem0-ts` 中，一个 `Memory` 实例并不只持有一个向量库连接：除了主 `vectorStore`，启用实体存储时还会按需拉起 `_entityStore`，另外还有历史记录库 `db`。如果 `reset()` 只清数据不关旧客户端，每次重置都会多泄出 1～2 条数据库连接；反过来，如果 `close()` 遇到其中一个存储抛错就提前退出，剩下的存储和历史库句柄就会永久泄漏。',
        '固定提交 `0cb85aed` 把这两个生命周期理顺了：`Memory.close()` 用 `this._closePromise ??= this._initPromise.then(...)` 保证并发或重复调用共享同一份清理，内部用 `Promise.allSettled` 同时关闭 `vectorStore` 和 `_entityStore`，再用 `finally` 确保 `this.db.close()` 必然执行，之后所有操作统一拒绝并抛出 `"Memory is closed"`。',
      ],
      evidence: ['close-lifecycle', 'test-ownership'],
    },
    {
      heading: 'reset 的容错重建与“谁创建谁关闭”的所有权原则',
      body: [
        '在 `reset()` 中，删除集合之后调用 `await this._closeVectorStores().catch(...)` 刻意吞掉旧存储关闭时的异常，再清空 `_entityStore` 并通过 `_autoInitialize()` 重建新客户端。上游单测对照了两种情况：正常 `reset()` 关闭 2 个旧 pgvector 客户端并建出第 3 个，随后并发 `Promise.all([mem.close(), mem.close()])` 只关闭第 3 个且不再触发建表查询；即便旧客户端的 `end()` 抛错，`reset()` 依然重建出可用的第 2 个客户端。',
        '同样关键的是所有权划分：如果向量存储是由调用方把已有的数据库连接传进去的（例如 `new MongoDB({ client, collectionName })`），`store.close()` 必须尊重“谁创建、谁关闭”，不能越权调用外部 `client.close()`，以免同进程共享该连接池的其他服务突然断连。',
      ],
      evidence: ['reset-rebuild', 'test-reset-close', 'test-ownership'],
      callout: {
        type: 'warning',
        title: '静态核对与驱动边界',
        content:
          '上游测试通过 `jest.mock("pg")` 与内存假对象验证关闭与重建次数，并未连接真实 PostgreSQL、MongoDB 或其他第三方向量驱动；各驱动是否都正确实现了 `close()` 及外部客户端所有权标记仍需逐个核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `0cb85aed` 的 `memory.init.test.ts`：mock `pg.Client` 验证建连/关闭次数，分别测试 `reset()` + 并发 `close()`、旧客户端 `end()` 抛错、`vectorStore.close()` 抛错，以及外部传入 `MongoDB({ client })`。',
    assertion:
      '`reset()` 关闭 2 个旧 pgvector 客户端并创建第 3 个；旧客户端关闭失败后新存储仍可用；`vectorStore.close()` 报错时 `_entityStore` 与 `db` 仍被关闭；外部传入的 MongoDB `client.close` 不被调用。',
    result:
      '本轮未在本地安装 `mem0-ts` 依赖运行 jest；结论基于固定提交 `0cb85aede67ed1f814ec3e243f6c02622c902208` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 4 条引用路径、行号与符号文本。',
    limit:
      '未执行本地 jest，未验证真实第三方向量驱动的底层 socket/连接池回收，也未逐一检查所有其他存储适配器是否都遵循外部客户端不关闭原则。',
    command:
      '在 mem0/mem0-ts 目录安装依赖后运行：npx jest src/oss/tests/memory.init.test.ts',
  },
  invariants: [
    '`close()` 必须幂等且等待初始化完成，且通过 `Promise.allSettled` + `finally` 保证单个存储关闭失败不阻断其他存储与历史库释放。',
    '`reset()` 在旧存储关闭失败时不得卡死或遗留指向已关闭旧实例的引用，必须清空 `_entityStore` 并重建新存储。',
    '调用方外部注入的客户端（如 `MongoDB({ client })`）在 `store.close()` 时不得被越权关闭。',
  ],
  codeExcerpts: [
    {
      title: '终态幂等关闭与故障隔离释放',
      lang: 'typescript',
      code: `close(): Promise<void> {
  return (this._closePromise ??= this._initPromise.then(async () => {
    try {
      const results = await Promise.allSettled([
        this.vectorStore?.close?.(),
        this._entityStore?.close?.(),
      ]);
      const failed = results.find((r) => r.status === 'rejected');
      if (failed) throw failed.reason;
    } finally {
      this.db.close();
    }
  }));
}`,
      caption: '本站精简示意，展示 `Memory.close()` 如何在多次调用与部分关闭失败时保证所有自有句柄都被释放。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.17',
      ref: '0cb85ae',
      url: 'https://github.com/mem0ai/mem0/commit/0cb85aede67ed1f814ec3e243f6c02622c902208',
      change: '补齐 `Memory.close()` 幂等终态关闭、`reset()` 容错关闭旧向量存储并重建，以及外部传入客户端不越权关闭的所有权边界。',
    },
  ],
  engineeringChecklist: [
    '封装多存储组件（主库 + 辅助库 + 历史库）的 `close()` 时，使用 `Promise.allSettled` + `finally`，防止首个关闭报错导致后续连接泄漏。',
    '区分“由组件工厂自建的连接”和“调用方注入的连接池”：只有自建连接才在 `close()` / `reset()` 中关闭。',
    '在 `reset()` 场景里捕获旧客户端关闭异常并继续重建，避免清理异常把实例留在半关闭状态。',
  ],
  relatedLessonIds: ['memory-and-long-running'],
  relatedArticleIds: ['anthropic-agent-memory', 'google-adk-context-architecture'],
};

export default teardown;
