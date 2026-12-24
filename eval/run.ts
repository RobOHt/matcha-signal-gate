// Scores the three checks on cases written by a separate agent that never saw the rules.
//
//   npx tsx eval/run.ts dev            rules on the dev cases, with every miss printed (used while building)
//   npx tsx eval/run.ts test           rules on the held-out cases, scores only
//   npx tsx eval/run.ts test --model   also asks a small model (Claude Code headless) and caches its answers
//   npx tsx eval/run.ts test --write   writes eval/results.json, which the page reads
//
// Without --model the cached answers in eval/model-answers.json are replayed, so nothing calls a model.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { FIELDS, whatTheySaid, type Field } from "../src/chat";
import { sameJob, type Posting } from "../src/dedupe";
import { CHAT_RUN } from "../src/observed";
import { chatPrompt } from "../src/prompt";
import { checkRemote } from "../src/remote";

const split = (process.argv[2] ?? "dev") as "dev" | "test";
const callModel = process.argv.includes("--model");
const write = process.argv.includes("--write");
const MODEL = "claude-haiku-5-5";
const here = (p: string) => new URL(p, import.meta.url);
const load = <T>(name: string): T[] => JSON.parse(readFileSync(here(`./blind/${name}.${split}.json`), "utf8"));

interface PromptCase { id: string; prompt: string; states: Record<Field, boolean> }
interface RemoteCase { id: string; badge: string[]; text: string; contradicts: boolean; kind: string; quote: string | null }
interface PairCase { id: string; a: Posting; b: Posting; same_job: boolean; why: string }

const prompts = load<PromptCase>("prompts");
const remote = load<RemoteCase>("remote");
const pairs = load<PairCase>("pairs");

// The eight messages I had sent to the live chat, asked the same way.
const seen: PromptCase[] = CHAT_RUN.map((r, i) => ({ id: `seen-${i + 1}`, prompt: r.message, states: Object.fromEntries(FIELDS.map((f) => [f, r.said.includes(f)])) as Record<Field, boolean> }));

// ---- a small model on the same cases -------------------------------------------------------------
const CACHE = here("./model-answers.json");
const cache: Record<string, unknown> = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, "utf8")) : {};
const cwd = callModel ? mkdtempSync(join(tmpdir(), "eval-")) : "";
const SYSTEM = "You check data for a remote job board. Reply with one JSON object and nothing else.";

const ask = (prompt: string) =>
  new Promise<string>((resolve, reject) => {
    const p = spawn("claude", ["-p", "--model", MODEL, "--output-format", "json", "--max-turns", "1", "--tools", "", "--system-prompt", SYSTEM, "--safe-mode", "--strict-mcp-config", "--no-session-persistence"], { cwd });
    let out = "";
    let err = "";
    const timer = setTimeout(() => p.kill(), 60_000);
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("close", (code) => {
      clearTimeout(timer);
      try { resolve(JSON.parse(out).result as string); } catch { reject(new Error(`claude exited ${code}: ${(err || out).slice(0, 300)}`)); }
    });
    p.stdin.end(prompt);
  });

const parse = (s: string) => JSON.parse(s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1));

const promptFor = {
  prompts: (c: PromptCase) => chatPrompt(c.prompt),
  remote: (c: RemoteCase) =>
    `A job board shows this posting as fully remote with the location badge: ${c.badge.join(", ")}.\n\n${c.text}\n\nDoes the text contradict that badge? It does if the job needs regular office days, living near an office, work authorization in a country the badge does not cover, or being based somewhere the badge does not cover.\nReply as {"contradicts":true|false}`,
  pairs: (c: PairCase) =>
    `Two postings on a job board:\n\nA. ${JSON.stringify(c.a)}\n\nB. ${JSON.stringify(c.b)}\n\nAre they the same job posted twice? A translation, a repost with light edits, or a copy listed for another country is the same job. A different team, level or sales territory is a different job.\nReply as {"same_job":true|false}`,
};

async function fillCache() {
  const jobs: Array<[string, string]> = [
    ...[...prompts, ...seen].map((c) => [c.id, promptFor.prompts(c)] as [string, string]),
    ...remote.map((c) => [c.id, promptFor.remote(c)] as [string, string]),
    ...pairs.map((c) => [c.id, promptFor.pairs(c)] as [string, string]),
  ].filter(([id]) => !(id in cache));
  let next = 0;
  let failed = 0;
  await Promise.all(
    Array.from({ length: 10 }, async () => {
      while (next < jobs.length) {
        const [id, prompt] = jobs[next++];
        try { cache[id] = parse(await ask(prompt)); } catch (e) { failed++; if (failed < 4) console.error(id, String(e)); }
      }
    })
  );
  writeFileSync(CACHE, JSON.stringify(cache, null, 1) + "\n");
  console.log(`model answers: ${jobs.length - failed} new, ${failed} failed`);
}

// ---- scoring --------------------------------------------------------------------------------------
interface Score { found: number; of: number; falseAlarms: number; clean: number; precision: number; recall: number; accuracy: number }
function score(rows: Array<{ want: boolean; got: boolean }>): Score {
  const n = (want: boolean, got: boolean) => rows.filter((r) => r.want === want && r.got === got).length;
  const tp = n(true, true), fp = n(false, true), fn = n(true, false), tn = n(false, false);
  const pct = (a: number, b: number) => (b ? Math.round((1000 * a) / b) / 10 : 0);
  return { found: tp, of: tp + fn, falseAlarms: fp, clean: fp + tn, precision: pct(tp, tp + fp), recall: pct(tp, tp + fn), accuracy: pct(tp + tn, rows.length) };
}
const show = (name: string, s: Score) =>
  console.log(`${name.padEnd(34)} found ${s.found}/${s.of} (${s.recall}%)  false alarms ${s.falseAlarms}/${s.clean}  precision ${s.precision}%  right ${s.accuracy}%`);

if (callModel) await fillCache();
const verbose = split === "dev";

const remoteRows = remote.map((c) => {
  const found = checkRemote(c.text, c.badge);
  const row = { c, want: c.contradicts, got: found.length > 0, found };
  if (verbose && row.want !== row.got) console.log(`\n${row.want ? "MISSED" : "FALSE ALARM"} ${c.id} [${c.badge}] ${c.kind}\n  ${c.contradicts ? c.quote : found.map((f) => `${f.kind}: ${f.quote}`).join(" | ")}`);
  return row;
});
const pairRows = pairs.map((c) => {
  const v = sameJob(c.a, c.b);
  const row = { c, want: c.same_job, got: v.same, v };
  if (verbose && row.want !== row.got) console.log(`\n${row.want ? "MISSED" : "FALSE ALARM"} ${c.id} "${c.a.company} / ${c.a.title}" vs "${c.b.company} / ${c.b.title}"\n  truth: ${c.why}\n  rules: ${v.why} (title ${v.titleScore.toFixed(2)}, text ${v.textScore.toFixed(2)})`);
  return row;
});
const chatRows = prompts.flatMap((c) => {
  const said = whatTheySaid(c.prompt);
  return FIELDS.map((f) => {
    const row = { c, field: f, want: c.states[f], got: said[f].length > 0 };
    if (verbose && row.want !== row.got) console.log(`\n${row.want ? "MISSED" : "FALSE ALARM"} ${c.id} ${f}: ${c.prompt.replace(/\n/g, " / ").slice(0, 260)}${row.got ? `\n  saw: ${said[f].map((s) => s.text).join(" | ")}` : ""}`);
    return row;
  });
});

console.log(`\n=== ${split} (${remote.length} remote, ${pairs.length} pairs, ${prompts.length} chat messages)`);
const rules = { remote: score(remoteRows), pairs: score(pairRows), chat: score(chatRows) };
show("rules, remote", rules.remote);
show("rules, pairs", rules.pairs);
show("rules, chat", rules.chat);
for (const f of FIELDS) show(`  ${f}`, score(chatRows.filter((r) => r.field === f)));

const has = (id: string) => id in cache;
if ([...remote, ...pairs, ...prompts, ...seen].every((c) => has(c.id))) {
  const m = <K extends string>(id: string) => cache[id] as Record<K, boolean>;
  const modelRemote = remoteRows.map((r) => ({ want: r.want, got: m<"contradicts">(r.c.id).contradicts }));
  const modelPairs = pairRows.map((r) => ({ want: r.want, got: m<"same_job">(r.c.id).same_job }));
  const modelChat = chatRows.map((r) => ({ want: r.want, got: m<Field>(r.c.id)[r.field] }));
  const model = { remote: score(modelRemote), pairs: score(modelPairs), chat: score(modelChat) };
  const both = {
    remote: score(remoteRows.map((r, i) => ({ want: r.want, got: r.got || modelRemote[i].got }))),
    chat: score(chatRows.map((r, i) => ({ want: r.want, got: r.got || modelChat[i].got }))),
  };
  const seenModel = score(seen.flatMap((c) => FIELDS.map((f) => ({ want: c.states[f], got: m<Field>(c.id)[f] }))));
  show(`${MODEL}, eight live messages`, seenModel);
  show(`${MODEL}, remote`, model.remote);
  show(`${MODEL}, pairs`, model.pairs);
  show(`${MODEL}, chat`, model.chat);
  show("either one, remote", both.remote);
  show("either one, chat", both.chat);
  if (write)
    writeFileSync(
      here("./results.json"),
      JSON.stringify(
        {
          split,
          model: MODEL,
          cases: { remote: remote.length, pairs: pairs.length, chat: prompts.length },
          rules,
          modelScores: model,
          either: both,
          seenModel,
          remoteWrong: remoteRows.filter((r) => r.want !== r.got).map((r) => ({ id: r.c.id, badge: r.c.badge, text: r.c.text, contradicts: r.want, quote: r.c.quote })),
          pairsWrong: pairRows.filter((r) => r.want !== r.got).map((r) => ({ id: r.c.id, a: `${r.c.a.company}, ${r.c.a.title}`, b: `${r.c.b.company}, ${r.c.b.title}`, same: r.want, truth: r.c.why, said: r.v.why })),
        },
        null,
        1
      ) + "\n"
    );
}
