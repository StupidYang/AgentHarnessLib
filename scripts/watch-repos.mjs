import fs from 'node:fs';
import path from 'node:path';

/**
 * Zero-dependency GitHub evolution radar & liveness auditor (Node 20+).
 * - Uses GitHub Atom feeds (commits.atom) by default so it never hits the 60 req/hr unauthenticated API limit.
 * - Flags any repo with >90 days since last commit as STALE (candidate for eviction).
 * - Writes watch/radar-latest.md for picking fresh high-signal teardown tasks.
 *
 * Usage:
 *   npm run watch:repos
 */

const root = process.cwd();
const config = JSON.parse(fs.readFileSync(path.join(root, 'watch/repos.json'), 'utf8'));
const hotMaxDays = config.livenessPolicy?.hotMaxDays ?? 14;
const staleAfterDays = config.livenessPolicy?.staleAfterDays ?? 90;

const NOISE_RE = /^(chore(\(deps\))?|build\(deps\)|bump|docs?:|typo|style:|ci:|merge pull request|revert)/i;
const SIGNAL_RE = /\b(compact|compaction|context|memory|memories|dream|wiki|skill|evolv|subagent|worker|team|leader|swarm|agent|sandbox|approval|hook|mcp|cache|kv|rollout|session|retrieval|rag|lsp|graph|handoff|protocol|gateway|secret|knowledge)\b/i;

function decodeXml(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function parseAtomEntries(xml) {
  const entries = [];
  for (const m of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const block = m[1];
    const id = block.match(/<id>([^<]+)<\/id>/)?.[1] ?? '';
    const sha = id.split('/').pop() ?? '';
    const updated = block.match(/<updated>([^<]+)<\/updated>/)?.[1] ?? '';
    const titleRaw = block.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '';
    const link = block.match(/<link[^>]+href="([^"]+)"/)?.[1] ?? '';
    const title = decodeXml(titleRaw.trim().replace(/\s+/g, ' '));
    entries.push({
      sha: sha.slice(0, 7),
      fullSha: sha,
      date: updated.slice(0, 10),
      updatedAt: updated,
      title,
      url: link,
    });
  }
  return entries;
}

const nowMs = Date.now();
const nowDate = new Date(nowMs).toISOString().slice(0, 10);

const results = await Promise.all(
  config.repos.map(async (entry) => {
    try {
      const res = await fetch(`https://github.com/${entry.repo}/commits.atom`, {
        headers: { 'User-Agent': 'AgentHarnessLib-Radar/2.0' },
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) return { ...entry, error: `HTTP ${res.status}`, entries: [] };
      const xml = await res.text();
      const entries = parseAtomEntries(xml);
      const latest = entries[0];
      const daysAgo = latest?.updatedAt
        ? Math.max(0, Math.floor((nowMs - Date.parse(latest.updatedAt)) / 86400000))
        : 9999;
      const status =
        daysAgo > staleAfterDays ? 'STALE' : daysAgo <= hotMaxDays ? 'HOT' : 'WATCH';
      const notable = entries
        .filter((c) => c.title && !NOISE_RE.test(c.title) && SIGNAL_RE.test(c.title))
        .slice(0, 5);
      return { ...entry, latest, daysAgo, status, notable };
    } catch (err) {
      return { ...entry, error: err.message, entries: [] };
    }
  })
);

const hotCount = results.filter((r) => r.status === 'HOT').length;
const staleRepos = results.filter((r) => r.status === 'STALE');

const lines = [
  `# GitHub 演进雷达与活跃度验活简报（${nowDate}）`,
  '',
  `- 扫描仓库：**${results.length}** 个 | 🔥 高频活跃（≤${hotMaxDays}天）：**${hotCount}** | 🗑️ 建议淘汰（>${staleAfterDays}天无提交）：**${staleRepos.length}**`,
  '- 数据源：GitHub `commits.atom`（免 Token 不限流，按最近提交日期实时验活）。',
  '',
  '| 仓库 | 赛道 | 活跃度 | 最近提交 | 最新 HEAD |',
  '| --- | --- | --- | --- | --- |',
];

for (const r of results) {
  if (r.error) {
    lines.push(`| \`${r.repo}\` | ${r.track} | ⚠️ ${r.error} | — | — |`);
  } else {
    const badge = r.status === 'HOT' ? `🔥 HOT (${r.daysAgo}d)` : r.status === 'WATCH' ? `🟡 WATCH (${r.daysAgo}d)` : `🗑️ STALE (${r.daysAgo}d)`;
    const head = r.latest ? `[\`${r.latest.sha}\`](${r.latest.url})` : '—';
    lines.push(`| \`${r.repo}\` | ${r.track} | ${badge} | ${r.latest?.date ?? '—'} | ${head} |`);
  }
}

lines.push('', '---', '', '## 近期命中核心子系统关键词的高价值提交', '');

for (const r of results) {
  if (r.error || !r.notable?.length) continue;
  lines.push(`### ${r.repo}（${r.track}）`);
  for (const c of r.notable) {
    lines.push(`- [\`${c.sha}\`](${c.url}) (${c.date}) ${c.title}`);
  }
  lines.push('');
}

fs.writeFileSync(path.join(root, 'watch/radar-latest.md'), lines.join('\n'), 'utf8');

const snapshot = {
  generatedAt: nowDate,
  hotMaxDays,
  staleAfterDays,
  repos: results.map((r) => ({
    repo: r.repo,
    track: r.track,
    language: r.language,
    subsystems: r.subsystems,
    status: r.error ? 'ERROR' : r.status,
    daysAgo: r.daysAgo ?? null,
    latestDate: r.latest?.date ?? null,
    latestSha: r.latest?.sha ?? null,
    latestUrl: r.latest?.url ?? null,
    latestTitle: r.latest?.title ?? null,
    notable: (r.notable ?? []).slice(0, 3).map((c) => ({
      sha: c.sha,
      date: c.date,
      title: c.title,
      url: c.url,
    })),
  })),
};

fs.writeFileSync(
  path.join(root, 'src/data/radarSnapshot.json'),
  JSON.stringify(snapshot, null, 2) + '\n',
  'utf8'
);

console.log(
  `✅ Radar complete: ${results.length} repos scanned (${hotCount} HOT, ${staleRepos.length} STALE) -> watch/radar-latest.md & src/data/radarSnapshot.json`
);
