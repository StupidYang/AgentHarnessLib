import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-shutdown-late-input',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'f4e57c4f29c78750ffc27192ac49a446efc327f8',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'Codex 暂停线程时收到迟到消息，恢复后会出现几次？',
  subtitle: '用活动回合状态和第三次请求里的消息 ID 检查恢复',
  domain: '会话与持久化',
  mechanisms: ['队列调度', '幂等与去重', '断点恢复'],
  scenarios: ['运行中断后继续', '历史重复或丢失'],
  difficulty: '专家',
  readMinutes: 3,
  oneLiner: '一次注入发生在活动回合已经结束、线程还没完成暂停的间隙。测试需要同时排除两种错误，提前启动新回合和恢复后漏读。',
  keyFindings: ['暂停期间记录输入，恢复后再把它交给模型。', '信箱里的后续注入项按消息标识去重，不能靠比较文本判断是否重复。'],
  sourceFiles: [
    {
      id: 'ref-1',
      path: 'codex-rs/core/src/session/input_queue.rs',
      symbol: 'try_enqueue_after_followup',
      lines: [286, 318],
      role: '识别可延后注入的消息并按 ID 排重',
    },
    {
      id: 'ref-2',
      path: 'codex-rs/core/tests/suite/pending_input_persistence.rs',
      symbol: 'suspend_turn_and_shutdown',
      lines: [515, 565],
      role: '并发暂停与注入，核对活动回合和请求次数',
    },
    {
      id: 'ref-3',
      path: 'codex-rs/core/tests/suite/pending_input_persistence.rs',
      symbol: 'late_id',
      lines: [582, 617],
      role: '恢复后检查请求携带的迟到条目',
    },
  ],
  diagramTitle: '模型请求次数与迟到消息',
  diagramCaption: '上游托管暂停测试在恢复后的第三次请求里按消息 ID 计数。',
  diagramSvg: `<svg viewBox="0 0 820 256" width="820" height="256" role="img" aria-label="模型请求次数与迟到消息">
<rect x="1" y="1" width="818" height="254" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
<text x="26" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">时点</text>
<text x="299" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">观察对象</text>
<text x="551" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">测试预期</text>
<path d="M16 48H804" stroke="var(--border)" />
<text x="26" y="79" font-size="15" font-weight="500" fill="var(--text)">注入之前</text>
<text x="299" y="79" font-size="15" font-weight="500" fill="var(--text)">当前活动回合</text>
<text x="551" y="79" font-size="15" font-weight="650" fill="var(--accent)">无</text>
<path d="M16 96H804" stroke="var(--border)" />
<text x="26" y="127" font-size="15" font-weight="500" fill="var(--text)">注入之后</text>
<text x="299" y="127" font-size="15" font-weight="500" fill="var(--text)">当前活动回合</text>
<text x="551" y="127" font-size="15" font-weight="650" fill="var(--accent)">仍然没有</text>
<path d="M16 144H804" stroke="var(--border)" />
<text x="26" y="175" font-size="15" font-weight="500" fill="var(--text)">暂停完成</text>
<text x="299" y="175" font-size="15" font-weight="500" fill="var(--text)">总请求数</text>
<text x="551" y="175" font-size="15" font-weight="650" fill="var(--accent)">2 次</text>
<path d="M16 192H804" stroke="var(--border)" />
<text x="26" y="223" font-size="15" font-weight="500" fill="var(--text)">恢复之后</text>
<text x="299" y="223" font-size="15" font-weight="500" fill="var(--text)">第三次请求</text>
<text x="551" y="223" font-size="15" font-weight="650" fill="var(--accent)">迟到消息恰好 1 条</text>
</svg>`,
  sections: [
    {
      heading: '为什么要单独保留排队消息？',
      body: [
        '`try_enqueue_after_followup` 先检查信箱里是否存在触发回合的消息，再检查待注入项是否没有元数据且属于可处理的纯文本代理消息。满足条件时才进入这条路径。',
        '对已有标识的条目，代码在待注入集合中查重，把剩余内容附在队尾之后。这让新消息不会抢在待处理任务之前。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '用请求次数区分唤醒与恢复',
      body: [
        '上游测试让 `suspend_turn_and_shutdown` 与注入交错。注入前后都没有活动回合，暂停完成时服务端仍只收到两次请求。',
        '恢复之后再检查第三次请求。按迟到消息的 ID 过滤，结果恰好包含原来的那一条。只检查磁盘里有文本，还不能证明它会被正确消费。',
      ],
      evidence: ['ref-2', 'ref-3'],
    },
  ],
  verification: {
    input: '在线程已经没有活动回合时注入 late，暂停后启动恢复。',
    assertion: '暂停结束时只有两次请求；恢复后的第三次请求中，late 只出现一次。',
    result: '已在固定版本 f4e57c4f 核对 try_enqueue_after_followup、suspend_turn_and_shutdown、late_id。',
    limit: '本次未运行上游测试。该测试覆盖托管暂停路径，不代表强制结束进程时也能保存输入。',
  },
  invariants: ['持久化待处理消息不应被当成启动本轮执行的指令。'],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: 'f4e57c4',
      url: 'https://github.com/openai/codex/commit/f4e57c4f29c78750ffc27192ac49a446efc327f8',
      change: '在 `session/input_queue.rs` 与 `pending_input_persistence.rs` 中确立关停期迟到输入只持久化保留、不重启回合的边界。',
    },
    {
      date: '2026.12.24',
      ref: '审校 f4e57c4f',
      url: 'https://github.com/openai/codex/commit/f4e57c4f29c78750ffc27192ac49a446efc327f8',
      change: '原测试引用只列出接口声明，实际断言在托管暂停与恢复场景。',
    },
  ],
  engineeringChecklist: ['在活动回合结束与暂停完成之间注入带固定 ID 的消息。', '记录暂停前请求数，恢复后检查下一条请求里该 ID 只出现一次。'],
  relatedLessonIds: ['background-tasks', 'agent-loop-protocol'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
