import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jcode-sdk-send-cleanup',
  repo: '1jehuang/jcode',
  repoUrl: 'https://github.com/1jehuang/jcode',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '2e2c5b677761ef446eb903e774539aa782c9ef16',
  analyzedDate: '2026.12',
  sortOrder: 20261216,
  title: 'jcode TypeScript SDK 发送请求写入失败，先注册的等待器和事件流谁来收？',
  subtitle: '拆解 `client.ts` 的先注册后发送清理路径：`notify()` 抛错时立即 `accepted?.cancel()`，释放监听器与超时定时器。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '异步客户端为了防止竞态丢回执，通常会先注册事件等待器（`waitForEvent("message_accepted")`）和超时定时器，再往 socket 写入请求。但如果 `notify()` 同步抛出 `EPIPE`，而 `catch` 分支没有取消刚刚注册的等待器，事件监听器与 `setTimeout` 就会一路泄漏。jcode SDK 在 `try/catch` 中显式调用 `accepted?.cancel()`，确保失败路径零残留。',
  keyFindings: [
    '`sendMessage()`（`sdk/typescript/src/client.ts` L624-638）在写入前先通过 `waitForEvent(...)` 注册 `message_accepted` 等待器及超时定时器；一旦 `this.notify(...)` 抛错，`catch` 分支立刻执行 `accepted?.cancel()` 再重抛原错误，避免孤儿等待器与悬空定时器。',
    '正常路径下，收到 `message_accepted`（或 `turn_done`）后等待器自动解绑，`listenerCounts(client)` 回到调用前基线。',
    '`send-cleanup.test.ts` 同时拦截 `setTimeout`/`clearTimeout` 并注入 `EPIPE` 写失败，断言所有已启动的 accept 定时器都被清除、事件监听器计数完全复原，同时对照正常 `run()` 与 `sendMessage()` 行为不变。',
  ],
  sourceFiles: [
    {
      id: 'jcode-send-message-cleanup',
      path: 'sdk/typescript/src/client.ts',
      symbol: 'sendMessage',
      lines: [593, 639],
      role: '先注册 `message_accepted` 等待器再调用 `this.notify()`；写入抛错时在 `catch` 中执行 `accepted?.cancel()` 释放等待器与计时器。',
    },
    {
      id: 'test-jcode-send-cleanup',
      path: 'sdk/typescript/test/send-cleanup.test.ts',
      symbol: 'breakWrites',
      lines: [50, 101],
      role: '对照 `EPIPE` 写失败清理全部监听器与定时器，以及正常 `run()` / `sendMessage()` 完成后无监听器残留。',
    },
  ],
  diagramTitle: 'jcode TypeScript SDK：先注册等待器再写 Socket 的异常回收路径',
  diagramCaption: '先注册能避免丢回执竞态，但必须配对 try/catch cancel()，否则同步写失败会泄漏监听器与定时器。',
  diagramSvg: `<svg viewBox="0 0 820 236" width="820" height="236" role="img" aria-label="jcode SDK sendMessage 写失败清理等待器与定时器">
  <rect x="1" y="1" width="818" height="234" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="194" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="115" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">1. 预先注册等待器</text>
  <text x="115" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">waitForEvent(accepted)</text>
  <text x="115" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">挂载事件监听器</text>
  <text x="115" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">启动 10s accept 定时器</text>

  <path d="M216 94h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="248" y="24" width="184" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="340" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">2. 写入请求帧</text>
  <text x="340" y="86" font-size="11.5" text-anchor="middle" fill="var(--text)">this.notify(req)</text>
  <text x="340" y="114" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">可能同步抛 EPIPE</text>

  <path d="M436 64h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M436 128h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="468" y="24" width="334" height="62" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="484" y="46" font-size="12" font-weight="700" fill="var(--accent)">写入抛错 → accepted?.cancel() 后重抛</text>
  <text x="484" y="68" font-size="11.5" fill="var(--text-secondary)">立刻解绑事件监听 + clearTimeout，计数归零</text>

  <rect x="468" y="102" width="334" height="62" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="484" y="124" font-size="12" font-weight="700" fill="var(--accent)">写入成功 → await accepted?.promise</text>
  <text x="484" y="146" font-size="11.5" fill="var(--text-secondary)">收到 message_accepted 后正常解绑并返回</text>

  <rect x="18" y="180" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="203" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">本篇验证单次写失败的监听器与计时器回收；未做长时间内存轮廓压测或真实断网测试。</text>
</svg>`,
  sections: [
    {
      heading: '为什么“先挂监听再发包”在同步写失败时最容易漏资源',
      body: [
        '在基于本地 Socket / IPC 的双向流协议里，如果先 `write()` 再监听 `message_accepted`，极快响应的回执可能在监听注册前就溜过去。因此 `jcode` 的 `sendMessage()`（`sdk/typescript/src/client.ts` L624-638）必须先调用 `this.waitForEvent(...)` 挂上事件监听器和超时定时器，再去执行 `this.notify(...)`。',
        '隐患紧跟在后面：如果 `this.notify(...)` 在写 socket 时直接抛出 `EPIPE`，代码跳过 `await accepted?.promise` 直接退出函数——先前注册的监听器就会永远挂在 `EventEmitter` 上，10 秒超时定时器也会继续占着事件循环句柄。`sendMessage()` 在 `try/catch` 中显式执行 `accepted?.cancel()` 再重抛错误，彻底封住了这条泄漏路径。',
      ],
      evidence: ['jcode-send-message-cleanup'],
    },
    {
      heading: '单测如何同时锁死监听器数量与定时器句柄',
      body: [
        '`sdk/typescript/test/send-cleanup.test.ts` 用了一个非常干净的验证手法：在调用前记录 `listenerCounts(client)`，并用 `mock.method` 包裹全局 `setTimeout` 与 `clearTimeout` 追踪每个已创建的定时器，随后用 `breakWrites(client)` 让写入抛 `EPIPE`。',
        '断言不仅检查请求按预期拒绝（`/EPIPE/`），还验证了调用后 `listenerCounts(client)` 与调用前完全一致，且所有启动过的 accept 定时器全部出现在 `cleared` 数组中。随后两条对照测试确认正常 `run()` 与 `sendMessage()` 照常完成且同样不留任何残留监听器。',
      ],
      evidence: ['test-jcode-send-cleanup'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地执行 `jcode` SDK 的 Node 测试套件，也未做长时间内存轮廓（heap profile）或真实断网压测；结论基于固定提交 `2e2c5b67` 源码与单测静态核对。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `2e2c5b67` 的 `sdk/typescript/src/client.ts` 与 `test/send-cleanup.test.ts`：包含 `EPIPE` 写失败与正常 `run()`/`sendMessage()` 对照。',
    assertion:
      '写入抛出 `EPIPE` 时 `accepted?.cancel()` 清除全部已注册监听器与定时器；正常路径收到 `message_accepted` 后同样无监听器残留。',
    result:
      '本轮未在本地运行 `jcode` TypeScript SDK 测试；结论基于固定提交 `2e2c5b677761ef446eb903e774539aa782c9ef16` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地测试，未覆盖真实网络半开连接或高频重试下的长时内存曲线。',
    command:
      '在 jcode/sdk/typescript 目录安装依赖后运行：node --test test/send-cleanup.test.ts',
  },
  invariants: [
    '凡是先于写操作注册的事件等待器与超时定时器，必须在写操作失败的 `catch` 分支内同步调用 `cancel()` 释放。',
    '正常完成与写入失败两条路径退出后，客户端的监听器数量都必须回到调用前基线。',
  ],
  codeExcerpts: [
    {
      title: '先注册等待器 + 写失败同步取消',
      lang: 'ts',
      code: `const accepted = waitForAccept
  ? this.waitForEvent((f) => f.ev === "message_accepted" && f.session_id === sessionId, timeoutMs)
  : undefined;
try {
  this.notify({ req: "send_message", session_id: sessionId, content, images });
} catch (error) {
  accepted?.cancel(); // 立刻解绑监听器并 clearTimeout
  throw error;
}
await accepted?.promise;`,
      caption: '摘自 `client.ts` 核心结构，展示写失败时回收预注册等待器的最小防泄漏模式。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.16',
      ref: '2e2c5b6',
      url: 'https://github.com/1jehuang/jcode/commit/2e2c5b677761ef446eb903e774539aa782c9ef16',
      change: '在 TypeScript SDK 的发送路径中对预注册的 `message_accepted` 等待器补齐写失败 `cancel()` 清理及对应单测。',
    },
  ],
  engineeringChecklist: [
    '排查 Node.js `MaxListenersExceededWarning` 或进程退出挂起时，重点检查“先注册事件等待器再发消息”的 `catch` 分支是否漏掉 `cancel()`。',
    '给异步等待器设计返回 `{ promise, cancel }` 句柄，确保外部可以随时解绑监听并 `clearTimeout`。',
    '在单测里同时断言 `listenerCounts` 归零与所有 `setTimeout` 均被 `clearTimeout`，把资源泄漏变成确定性回归门禁。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'background-tasks'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
