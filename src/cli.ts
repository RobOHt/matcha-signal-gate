import {
  AUDIT_DATE,
  LIVE_AUDIT_JOBS,
  LIVE_DIRECTORY_COUNTER_BUGS,
  LIVE_NEW_JOB_PAGE1_STATS,
  computeAiSkillsBeforeAfter,
  computeFixedDirectoryCounter,
  deduplicatePostings,
  evaluateLiveChatBenchmark,
  evaluateSurfaceBatch,
  runEvalSuite,
} from "./engine/index";

function pad(text: string, width: number): string {
  return text.length >= width ? text.slice(0, width) : text + " ".repeat(width - text.length);
}

function main(): void {
  console.log("========================================================================");
  console.log(` MATCHA SIGNAL GATE — Deterministic Pre-Index Gate & Eval Harness`);
  console.log(` Live Audit Baseline: https://matcha.fm (${AUDIT_DATE})`);
  console.log("========================================================================\n");

  // 1. Live Audit Corpus Batch Gate
  const batch = evaluateSurfaceBatch(LIVE_AUDIT_JOBS);
  console.log(`[1] Pre-Index Signal Gate on Live Audited Corpus (${LIVE_AUDIT_JOBS.length} postings)`);
  console.log(
    `    Pass: ${batch.passed} | Rewrite & Pass: ${batch.rewritten} | Quarantine: ${batch.quarantined} | Reject: ${batch.rejected}`
  );
  console.log(
    `    Violations by category: ${Object.entries(batch.byCategory)
      .map(([k, v]) => `${k}=${v}`)
      .join(", ")}\n`
  );

  // 2. Cross-ATS & Bilingual Deduplication
  const dedupe = deduplicatePostings(LIVE_AUDIT_JOBS);
  const multiClusters = dedupe.clusters.filter((c) => c.duplicates.length > 0);
  console.log(`[2] Cross-ATS & Bilingual Deduplicator`);
  console.log(
    `    Live /new-job Page 1 baseline: ${LIVE_NEW_JOB_PAGE1_STATS.totalDuplicateCards}/${LIVE_NEW_JOB_PAGE1_STATS.totalCards} duplicates (${LIVE_NEW_JOB_PAGE1_STATS.duplicateRatePct}%)`
  );
  console.log(
    `    Audit corpus collapsed: ${dedupe.inputCount} -> ${dedupe.canonicalCount} canonical roles (${dedupe.collapsedCount} duplicates collapsed, ${dedupe.duplicateRatePct}%)`
  );
  for (const c of multiClusters) {
    console.log(
      `      - ${c.company}: ${1 + c.duplicates.length}x -> 1 (${c.canonicalTitle})${
        c.crossLanguage ? " [EN/FR cross-language]" : ""
      } | regions=[${c.mergedRegions.join(", ")}]`
    );
  }
  console.log("");

  // 3. Live /api/open/chat Benchmark
  const chatBench = evaluateLiveChatBenchmark();
  console.log(`[3] Onboarding Classifier Benchmark (8 real prompts vs live POST /api/open/chat)`);
  console.log(
    `    Live matcha.fm API: ${chatBench.liveCorrect}/${chatBench.totalFields} fields (${chatBench.liveAccuracyPct}%)`
  );
  console.log(
    `    Fixed Gate Engine : ${chatBench.fixedCorrect}/${chatBench.totalFields} fields (${chatBench.fixedAccuracyPct}%)\n`
  );

  // 4. AI Skills Table Impact & Directory Counters
  const skills = computeAiSkillsBeforeAfter();
  const vec = skills.skills.find((s) => s.skill === "Vector databases")!;
  const attn = skills.skills.find((s) => s.skill === "Attention to detail")!;
  const excel = skills.skills.find((s) => s.skill === "Excel")!;
  console.log(
    `[4] /jobs/ai/ca Skills Cleanup (${skills.beforeTotal} -> ${skills.afterTotal} roles after removing ${skills.apturaCount} Aptura gigs)`
  );
  console.log(
    `    Vector databases: ${vec.beforePct}% -> ${vec.afterPct}% (+${vec.deltaPct}pp) | Attention to detail: ${attn.beforePct}% -> ${attn.afterPct}% | Excel: ${excel.beforePct}% -> ${excel.afterPct}%`
  );
  console.log(`    Directory counter & India chip fixes (${LIVE_DIRECTORY_COUNTER_BUGS.length} routes):`);
  for (const row of LIVE_DIRECTORY_COUNTER_BUGS) {
    const slug = row.route.replace(/^\/jobs\//, "").replace(/\/ca$/, "");
    const check = computeFixedDirectoryCounter(
      row.totalCount,
      row.unlockedCards,
      row.blurredCards,
      slug
    );
    console.log(
      `      - ${pad(row.route, 34)} +${check.livePlusMore} -> +${check.fixedPlusMore} more | India: ${check.liveIndiaHref} -> ${check.fixedIndiaHref}`
    );
  }
  console.log("");

  // 5. 64-Case Deterministic Eval Suite
  const suite = runEvalSuite();
  console.log(`[5] 64-Case Deterministic Eval Suite (${suite.totalDurationMs} ms)`);
  console.log("    ----------------------------------------------------------------");
  console.log(`    ${pad("Category", 26)} ${pad("Passed", 12)} Status`);
  console.log("    ----------------------------------------------------------------");
  for (const [cat, stats] of Object.entries(suite.byCategory)) {
    const ok = stats.passed === stats.total ? "PASS" : "FAIL";
    console.log(`    ${pad(cat, 26)} ${pad(`${stats.passed}/${stats.total}`, 12)} ${ok}`);
  }
  console.log("    ----------------------------------------------------------------");
  console.log(
    `    TOTAL: ${suite.passed}/${suite.total} (${suite.passRatePct}%) in ${suite.totalDurationMs} ms`
  );

  if (suite.failed > 0) {
    console.error("\nFAILED EVAL CASES:");
    for (const r of suite.results.filter((x) => !x.passed)) {
      console.error(`  [${r.id}] ${r.name}`);
      console.error(`    expected: ${r.expected}`);
      console.error(`    actual  : ${r.actual}`);
    }
    process.exit(1);
  }
}

main();
