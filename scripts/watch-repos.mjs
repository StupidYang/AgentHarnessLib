import fs from 'node:fs';
import path from 'node:path';

/**
 * Lightweight GitHub radar script (zero external deps, Node 20+).
 * Scans watch/repos.json for latest releases & recent non-trivial commits,
 * then writes watch/radar-latest.md for selecting high-value teardown candidates.
 *
 * Usage:
 *   GITHUB_TOKEN=ghp_... node scripts/watch-repos.mjs
 */

const root = process.cwd();
const configPath = path.join(root, 'watch/repos.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const token = process.env.GITHUB_TOKEN;
const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'AgentHarnessLib-Radar/1.0',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

const NOISE_RE = /^(chore(\(deps\))?|build\(deps\)|bump|docs?:|typo|style:|ci:|merge pull request|revert)/i;
const SIGNAL_RE = /\b(compact|compaction|memory|memories|dream|subagent|agent|sandbox|approval|hook|mcp|cache|kv|rollout|session|retrieval|rag|lsp|graph|handoff|protocol)\b/i;

async function ghJson(url) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(15_000) });
  if (!res.ok) return { error: `HTTP ${res.status}` };
  return res.json();
}

const report = [];
const now = new Date().toISOString().slice(0, 10);
const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();

for (const entry of config.repos) {
  const { repo, track, subsystems } = entry;
  const [releases, commits] = await Promise.all([
    ghJson(`https://api.github.com/repos/${repo}/releases?per_page=2`),
    ghJson(`https://api.github.com/repos/${repo}/commits?since=${encodeURIComponent(since)}&per_page=20`),
  ]);

  const latestRelease = Array.isArray(releases) && releases[0]
    ? { tag: releases[0].tag_name, date: releases[0].published_at?.slice(0, 10), url: releases[0].html_url }
    : null;

  const notableCommits = Array.isArray(commits)
    ? commits
        .map((c) => ({
          sha: c.sha?.slice(0, 7),
          fullSha: c.sha,
          date: c.commit?.author?.date?.slice(0, 10),
          title: (c.commit?.message || '').split('\n')[0],
          url: c.html_url,
        }))
        .filter((c) => c.title && !NOISE_RE.test(c.title) && SIGNAL_RE.test(c.title))
        .slice(0, 5)
    : [];

  report.push({ repo, track, subsystems, latestRelease, notableCommits });
}

const lines = [
  `# GitHub 演进雷达简报（${now}，近 14 天）`,
  '',
  '自动扫描 `watch/repos.json` 中 15 个前沿仓库的新版本与子系统相关提交。',
  '',
];

for (const item of report) {
  lines.push(`## ${item.repo} (${item.track})`);
  if (item.latestRelease) {
    lines.push(`- 最新 Release：[\`${item.latestRelease.tag}\`](${item.latestRelease.url}) (${item.latestRelease.date})`);
  }
  if (item.notableCommits.length === 0) {
    lines.push('- 近 14 天暂无命中核心子系统关键词的提交（或接口受限）。');
  } else {
    for (const c of item.notableCommits) {
      lines.push(`- [\`${c.sha}\`](${c.url}) (${c.date}) ${c.title}`);
    }
  }
  lines.push('');
}

fs.writeFileSync(path.join(root, 'watch/radar-latest.md'), lines.join('\n'), 'utf8');
console.log(`✅ Radar report written to watch/radar-latest.md (${report.length} repos scanned).`);
