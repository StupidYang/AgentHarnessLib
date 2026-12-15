import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { candidates, classifyDiff, inspectRepo, parseFeed } from './radar.mjs';

const { repos, livenessPolicy: policy } = JSON.parse(fs.readFileSync('watch/repos.json', 'utf8'));
const day = '2026-12-15';
const makeDiff = (...paths) => paths.map((p) => 'diff --git a/' + p + ' b/' + p).join('\n');
const sample = { repo: 'demo/agent', pathPrefixes: ['src/runtime'] };
const change = (date, title) => ({ date, title, url: 'https://github.com/demo/agent/commit/test' });

test('Atom preserves full SHA-1 and SHA-256 URLs and safely decodes titles', () => {
  for (const length of [40, 64]) {
    const id = 'a'.repeat(length);
    const [entry] = parseFeed('<entry><id>tag:github.com,2008:Grit::Commit/' + id +
      '</id><title>Save &amp; retry</title><updated>2026-12-15T00:02:00Z</updated></entry>', 'a/b');
    assert.equal(entry.url, 'https://github.com/a/b/commit/' + id);
    assert.equal(entry.title, 'Save & retry');
    assert.equal(entry.date, day);
  }
  assert.throws(() => parseFeed('<html>error</html>', 'a/b'));
});

test('a clipped Atom subject can hide the scoring keyword', () => {
  const prefix = 'fix: hedged multiple-choice answers like "ANSWER: A/B" no longer scor';
  const feed = '<entry><id>commit/' + 'b'.repeat(40) + '</id><title>' + prefix + '…</title>' +
    '<updated>2026-12-13T00:43:54Z</updated><content type="html">&lt;pre&gt;' + prefix +
    'e CORRECT against the first choice (#7238)\nDetails&lt;/pre&gt;</content></entry>';
  const [scorer] = parseFeed(feed, 'a/b');
  assert.match(scorer.title, /score CORRECT/);
  assert.ok(candidates([...Array(10)].map(() => change(day, 'minor edit')).concat(scorer), 9).includes(scorer));
});

test('use the PR description when a merge subject only names the branch', () => {
  const subject = 'Merge pull request #3546 from user/fix/creation';
  const feed = '<entry><id>commit/' + 'f'.repeat(40) + '</id><title>' + subject + '</title>' +
    '<updated>2026-12-15T02:43:52Z</updated><content type="html">&lt;pre&gt;' + subject +
    '\n\nfix(server): settle creation before rollback&lt;/pre&gt;</content></entry>';
  const [item] = candidates(parseFeed(feed, 'a/b'), 9);
  assert.equal(item.title, 'fix(server): settle creation before rollback (#3546)');
});

test('file boundaries and noise filtering prevent unsupported evidence', () => {
  assert.equal(classifyDiff(makeDiff('src/runtime2/run.py'), sample.pathPrefixes, 'Update').match, null);
  assert.equal(classifyDiff(makeDiff('tests/test_agent.py', 'docs/agent.py', 'Cargo.lock'), [], 'agent'), null);
  assert.equal(classifyDiff(makeDiff('src/runtime/index.ts'), sample.pathPrefixes, 'Update').match, 'path');
  assert.equal(classifyDiff(makeDiff('new/package.rs'), [], 'fix: checkpoint').match, 'title');
  assert.throws(() => classifyDiff('<html>bad gateway</html>', [], 'agent'));
  assert.equal(candidates(['chore(deps): bump agent', 'docs: agent', 'ci: agent'].map(t => change(day, t)), 9).length, 0);
});

test('fresh docs and tests cannot turn a 21-day-old runtime change hot', async () => {
  const rows = [change(day, 'docs: session'), change(day, 'test: worker'), change('2026-11-24', 'fix: ordering')];
  const r = await inspectRepo(sample, rows, async c => makeDiff(c === rows[1] ? 'src/runtime/a.test.ts' : 'src/runtime/a.ts'), day, policy);
  assert.equal(r.status, 'WATCH');
  assert.equal(r.latest.date, day);
  assert.equal(r.code.date, '2026-11-24');
  assert.equal(r.notable.length, 1);
});

test('an empty code sample is inconclusive unless the head itself is stale', async () => {
  const inspect = (date) => inspectRepo(sample, [change(date, 'docs: update')], async () => '', day, policy);
  assert.equal((await inspect(day)).status, 'UNKNOWN');
  assert.equal((await inspect('2026-09-01')).status, 'STALE');
});

test('a missing diff does not prevent later verification or go unreported', async (t) => {
  t.mock.method(console, 'error', () => {});
  const rows = [change(day, 'fix: worker'), change('2026-12-01', 'fix: state')];
  const r = await inspectRepo(sample, rows, async c => c === rows[0] ? '' : makeDiff('src/runtime/state.go'), day, policy);
  assert.equal(r.status, 'HOT');
  assert.equal(r.failed, 1);
  assert.equal(r.inspected, 1);
  assert.equal(r.code.date, '2026-12-01');
});

const cases = [
  [
    "harbor-framework/harbor",
    "532f244",
    "fix(regrade): do not retry a regrade for its source trial's errors (#4771)",
    "src/harbor/trial/queue.py",
    "tests/unit/test_regrade.py"
  ],
  [
    "UKGovernmentBEIS/inspect_ai",
    "8de4b92",
    "fix: hedged multiple-choice answers like \"ANSWER: A/B\" no longer score CORRECT against the first choice (#7238)",
    "src/inspect_ai/scorer/_answer.py",
    "tests/solver/test_multiple_choice.py"
  ],
  [
    "langchain-ai/langgraph",
    "067c03a",
    "fix(langgraph): stop an async run once one of its saves has failed (#10139)",
    "libs/langgraph/langgraph/pregel/_loop.py",
    "libs/langgraph/tests/test_pregel.py"
  ],
  [
    "OpenHands/software-agent-sdk",
    "861f347",
    "fix(trajectory): preserve journals across failed writes and interrupted uploads (#7538)",
    "openhands-sdk/openhands/sdk/trajectory/journal.py",
    "tests/sdk/trajectory/test_capture.py"
  ],
  [
    "agentscope-ai/agentscope",
    "082d600",
    "fix(utils): reject stream-stable repairs that rewrite argument values (#4535)",
    "src/agentscope/_utils/_common.py",
    "tests/tool_argument_repair_test.py"
  ]
];
for (const [repo, sha, title, implementation, regression] of cases) {
  test('real title and changed paths · ' + repo + ' ' + sha, async () => {
    const config = repos.find((r) => r.repo === repo);
    const entries = Array.from({ length: 15 }, () => change(day, 'minor edit'));
    entries.push(change(day, title));
    const r = await inspectRepo(config, entries, async (c) => c.title === title
      ? makeDiff(implementation, regression) : makeDiff('LICENSE'), day, policy);
    assert.equal(r.notable.length, 1);
    assert.equal(r.notable[0].match, 'path');
    assert.equal(r.notable[0].testPath, regression);
  });
}
