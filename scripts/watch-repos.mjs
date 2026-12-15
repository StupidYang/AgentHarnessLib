import fs from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { inspectRepo, parseFeed } from './radar.mjs';

const config = JSON.parse(fs.readFileSync('watch/repos.json', 'utf8'));
const { hotMaxDays, staleAfterDays } = config.livenessPolicy;
// Store scanner and commit dates in UTC so results are independent of the host timezone.
const generatedAt = new Date().toISOString().slice(0, 10);
const cacheDir = 'node_modules/.cache/agent-harness-radar';
fs.mkdirSync(cacheDir, { recursive: true });

async function getText(url) {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'AgentHarnessLib-Radar/3.0' },
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) {
        await res.body?.cancel();
        throw new Error('HTTP ' + res.status);
      }
      return await res.text();
    } catch (error) {
      if (attempt || /HTTP 4/.test(error.message)) throw error;
      await delay(1200);
    }
  }
}

async function readDiff(commit) {
  // The commit is immutable. Store only its file headers, never source or credentials.
  const key = commit.url.split('/').pop();
  const file = cacheDir + '/' + key + '.txt';
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
  let headers;
  try {
    const diff = await getText(commit.url + '.diff');
    headers = diff.split('\n').filter((line) => line.startsWith('diff --git ')).join('\n');
  } catch (error) {
    // Large diffs can fail even when GitHub still exposes the file list.
    if (!/HTTP (403|406|502|503)/.test(error.message)) throw error;
    const url = commit.url.replace('github.com/', 'api.github.com/repos/').replace('/commit/', '/commits/');
    const info = JSON.parse(await getText(url));
    if (info.sha !== key || !info.files?.length || info.files.length >= 300) throw error;
    headers = info.files.map(({ filename }) => 'diff --git a/' + filename + ' b/' + filename).join('\n');
  }
  if (headers) fs.writeFileSync(file, headers, 'utf8');
  return headers;
}

const repos = new Array(config.repos.length);
const pending = config.repos.entries();
async function scan() {
  for (const [i, entry] of pending) {
    const { repo, track, language, subsystems } = entry;
    try {
      const feed = await getText('https://github.com/' + repo + '/commits.atom');
      const entries = parseFeed(feed, repo);
      repos[i] = await inspectRepo(entry, entries, readDiff, generatedAt, config.livenessPolicy);
    } catch (error) {
      console.error(repo, error.message);
      repos[i] = { repo, track, language, subsystems, status: 'ERROR', daysAgo: null,
        latest: null, code: null, inspected: 0, failed: 0, notable: [] };
    }
    repos[i].aliases = entry.aliases ?? [];
    console.log(repo, repos[i].status, repos[i].inspected, 'diffs,', repos[i].failed, 'unavailable');
  }
}
await Promise.all(Array.from({ length: 4 }, scan));

const missed = repos.filter((r) => r.status === 'ERROR' || r.failed > 0);
if (missed.length && !process.argv.includes('--allow-partial')) {
  console.error('不覆盖已有快照。请重试或明确选择 --allow-partial。未完整扫描的项目', missed.map((r) => r.repo));
  process.exitCode = 1;
} else {
  const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replace(/([\\|[\]*_`])/g, '\\$1');
  const codePath = (s) => s.replaceAll('`', '&#96;');
  const link = (c) => c ? '[' + c.date + ' · ' + c.sha + '](' + c.url + ')' : '—';
  const lines = [
    '# 前沿雷达 · ' + generatedAt + ' UTC', '',
    '共 ' + repos.length + ' 个仓库。查看默认分支的近期 Atom 样本，每仓最多核对 ' +
      config.livenessPolicy.maxDiffs + ' 个提交的文件差异。最近代码指样本内可确认的非测试源码改动，日期采用 UTC。',
    '', 'HOT ≤ ' + hotMaxDays + ' 天，WATCH ≤ ' + staleAfterDays +
      ' 天。只有最新提交超过观察期才判 STALE。UNKNOWN 表示证据不足，ERROR 表示未读到提交。候选仍需人工读实现与测试。', '',
    '| 仓库 | 赛道 | 状态 | 最近提交 | 最近代码 | 已查差异 / 失败 |',
    '| --- | --- | --- | --- | --- | --- |',
    ...repos.map((r) => '| ' + [r.repo, r.track, r.status, link(r.latest), link(r.code),
      r.inspected + ' / ' + r.failed].join(' | ') + ' |'),
    '', '## 待复核的提交', '',
  ];
  for (const r of repos) {
    if (!r.notable.length) continue;
    lines.push('### ' + r.repo, '');
    for (const c of r.notable) {
      lines.push('- ' + link(c) + ' ' + esc(c.title),
        '  - ' + (c.match === 'path' ? '关注路径' : '标题命中，另核源码') + ' `' + codePath(c.path) + '`' +
        (c.testPath ? '，同提交测试 `' + codePath(c.testPath) + '`' : ''));
    }
    lines.push('');
  }
  fs.writeFileSync('watch/radar-latest.md', lines.join('\n'));
  fs.writeFileSync('src/data/radarSnapshot.json', JSON.stringify({ generatedAt, hotMaxDays, staleAfterDays, repos }, null, 2) + '\n');
  console.log('已写入雷达快照，候选 ' + repos.reduce((sum, r) => sum + r.notable.length, 0) + ' 条。');
}
