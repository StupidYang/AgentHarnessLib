// GitHub's Atom feed is a bounded sample. A title alone is never proof of a code change.
const NOISE = /^(?:build\(deps[^)]*\)|chore\(deps[^)]*\)|bump\b|[a-z-]*release(?:\(|:| )|docs?(?:\([^)]*\))?:|typo\b|style(?:\([^)]*\))?:|ci(?:\([^)]*\))?:|merge\b|dependabot\b)/i;
const TOPIC = /\b(?:compact(?:ion)?|context|memor(?:y|ies)|skills?|subagents?|workers?|teams?|agents?|sandbox|approval|hooks?|mcp|cache|session|retrieval|rag|lsp|handoff|protocol|checkpoints?|trajector(?:y|ies)|regrade|trials?|scores?|scorers?|scoring|evals?|verifier|journals?|retries|replay|saves?|arguments?|leases?|traces?|interrupts?|resume|rollback|wakeups?)\b/i;
const SOURCE = /\.(?:[cm]?[jt]sx?|py|rs|go|java|kt|swift|rb|sh|c|cc|cpp|h|sql)$/i;
const TEST = /(?:^|\/)(?:__tests__|tests?|testing|unittests?|unit_tests|specs?|fixtures?|benchmarks?|e2e)(?:\/|$)|(?:^|\/)test_[^/]+$|(?:_test|\.test|\.spec|Tests?)\.[^.]+$/i;
const OTHER = /(?:^|\/)(?:\.github|docs?|examples?|cookbook|scripts|website|vendor|node_modules|dist|generated|mocks?|testdata)\//i;

function decodeXml(value) {
  return value.replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&');
}

export function parseFeed(xml, repo) {
  const field = (s, re) => (s.match(re)?.[1] ?? '').trim();
  const entries = [];
  for (const [, block] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const sha = field(block, /<id>[^<]*\/([0-9a-f]{40}|[0-9a-f]{64})<\/id>/);
    const updated = field(block, /<updated>([^<]+)<\/updated>/);
    const abbreviated = decodeXml(field(block, /<title>([\s\S]*?)<\/title>/)).replace(/\s+/g, ' ');
    // GitHub truncates the title in Atom. The escaped pre element has the full subject.
    const body = decodeXml(field(block, /<content type="html">([\s\S]*?)<\/content>/));
    const [subject, description] = decodeXml(field(body, /<pre[^>]*>([\s\S]*?)<\/pre>/)
      .replace(/<\/?a\b[^>]*>/g, '')).split(/\r?\n+/).map((s) => s.trim().replace(/\s+/g, ' '));
    const pull = subject.match(/^Merge pull request #(\d+) from /);
    const title = pull && description ? description + ' (#' + pull[1] + ')'
      : abbreviated.endsWith('…') && subject.startsWith(abbreviated.slice(0, -1)) ? subject : abbreviated;
    if (!sha || !title || !Number.isFinite(Date.parse(updated))) continue;
    entries.push({ sha: sha.slice(0, 8), date: new Date(updated).toISOString().slice(0, 10), title: title.slice(0, 280),
      url: 'https://github.com/' + repo + '/commit/' + sha });
  }
  if (!entries.length) throw new Error('未读到有效提交');
  return entries;
}

export function classifyDiff(diff, prefixes, title) {
  const paths = [...diff.matchAll(/^diff --git a\/.+? b\/(.+?)\r?$/gm)].map((m) => m[1]);
  if (!paths.length) throw new Error('未读到差异文件列表');
  const sources = paths.filter((p) => SOURCE.test(p) && !TEST.test(p) && !OTHER.test(p));
  const path = sources.find((p) => prefixes.some((prefix) => p === prefix || p.startsWith(prefix + '/')));
  if (!sources.length) return null;
  return {
    path: path ?? sources[0],
    testPath: paths.find((p) => SOURCE.test(p) && TEST.test(p)) ?? null,
    match: path ? 'path' : TOPIC.test(title) ? 'title' : null,
  };
}

export function candidates(entries, limit) {
  const eligible = entries.filter((c) => !NOISE.test(c.title));
  // Probe recent changes regardless of title, then reserve slots for topical older commits.
  const set = new Set([...eligible.slice(0, 3), ...eligible.filter((c) => TOPIC.test(c.title)), ...eligible].slice(0, limit));
  return eligible.filter((c) => set.has(c));
}

export async function inspectRepo(config, entries, readDiff, date, policy) {
  const latest = entries[0];
  const age = (day) => Math.max(0, Math.round((Date.parse(date) - Date.parse(day)) / 86400000));
  let code = null;
  let failed = 0;
  const notable = [];
  const sample = candidates(entries, policy.maxDiffs);
  for (const c of sample) {
    try {
      const evidence = classifyDiff(await readDiff(c), config.pathPrefixes, c.title);
      if (!evidence) continue;
      code ??= { ...c, path: evidence.path };
      if (evidence.match) notable.push({ ...c, ...evidence });
    } catch (error) {
      console.error(c.url, error.message);
      failed++;
    }
  }
  // Only the HEAD date can prove inactivity when the sample contains no verified code.
  const daysAgo = code ? age(code.date) : null;
  const status = age(latest.date) > policy.staleAfterDays ? 'STALE'
    : daysAgo === null || daysAgo > policy.staleAfterDays ? 'UNKNOWN'
    : daysAgo <= policy.hotMaxDays ? 'HOT' : 'WATCH';
  const { repo, track, language, subsystems } = config;
  return { repo, track, language, subsystems, status, daysAgo, latest, code,
    inspected: sample.length - failed, failed, notable };
}
