import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  AUDIT_DATE,
  DEDUPE_TEST_PAIRS,
  LIVE_AI_CA_SKILLS_BEFORE,
  LIVE_AUDIT_JOBS,
  LIVE_CHAT_BENCHMARK,
  LIVE_DIRECTORY_COUNTER_BUGS,
  LIVE_NEW_JOB_PAGE1_STATS,
  ONBOARDING_PATCH_DIFF,
  SANDBOX_PRESETS,
  SQL_MIGRATION_SOURCE,
  buildFixedPreferencesBlob,
  canonicalizeAtsUrl,
  canonicalizeCompany,
  canonicalizeTitle,
  comparePostingPair,
  computeAiSkillsBeforeAfter,
  computeFixedDirectoryCounter,
  deduplicatePostings,
  evaluateJobGate,
  evaluateLiveChatBenchmark,
  evaluateSurfaceBatch,
  extractOnboardingCoverage,
  runEvalSuite,
  sanitizeCompanyHygiene,
} from "../src/engine/index";

describe("Matcha Signal Gate — Live Audit Snapshot & Artifact Integrity", () => {
  it("exports accurate 2026-12-21 live audit corpus and headline metrics", () => {
    expect(AUDIT_DATE).toBe("2026-12-21");
    expect(LIVE_AUDIT_JOBS.length).toBeGreaterThanOrEqual(38);
    expect(LIVE_NEW_JOB_PAGE1_STATS).toEqual({
      totalCards: 85,
      exactDuplicateCards: 11,
      bilingualDuplicateCards: 1,
      totalDuplicateCards: 12,
      duplicateRatePct: 14.1,
      over500Employees: 27,
      over1000Employees: 17,
      brokenFundingStrings: 8,
    });
    expect(SANDBOX_PRESETS.length).toBe(12);
    expect(DEDUPE_TEST_PAIRS.length).toBe(6);
    expect(LIVE_CHAT_BENCHMARK.length).toBe(8);
    expect(LIVE_DIRECTORY_COUNTER_BUGS.length).toBe(4);
    expect(LIVE_AI_CA_SKILLS_BEFORE.length).toBe(10);
  });

  it("keeps SQL_MIGRATION_SOURCE and ONBOARDING_PATCH_DIFF byte-identical to disk artifacts", () => {
    const sqlOnDisk = fs
      .readFileSync(path.resolve("sql/001_canonical_signal_gate.sql"), "utf8")
      .replace(/\r\n/g, "\n")
      .trim();
    const diffOnDisk = fs
      .readFileSync(path.resolve("patches/onboarding-chat-fix.diff"), "utf8")
      .replace(/\r\n/g, "\n")
      .trim();

    expect(SQL_MIGRATION_SOURCE.replace(/\r\n/g, "\n").trim()).toBe(sqlOnDisk);
    expect(ONBOARDING_PATCH_DIFF.replace(/\r\n/g, "\n").trim()).toBe(diffOnDisk);
    expect(sqlOnDisk).toContain("canonical_job_groups");
    expect(sqlOnDisk).toContain("pg_trgm");
    expect(sqlOnDisk).toContain("ON CONFLICT (canonical_fingerprint) DO UPDATE");
    expect(diffOnDisk).toContain("module 2811");
    expect(diffOnDisk).toContain("zed.dev");
  });
});

describe("Contradiction Gate & Company Hygiene", () => {
  it("catches MedMe Health dual hybrid + US-only work-auth contradiction with exact character offsets", () => {
    const medme = LIVE_AUDIT_JOBS.find((j) => j.id === "d3ce4c2f-e3d2-437a-a150-c1261044ac33")!;
    const report = evaluateJobGate(medme);

    expect(report.verdict).toBe("reject");
    const remoteViolation = report.violations.find((v) => v.category === "remote_contradiction");
    const authViolation = report.violations.find((v) => v.category === "work_auth_contradiction");

    expect(remoteViolation?.evidence).toBeDefined();
    expect(
      medme.summary.slice(remoteViolation!.evidence!.start, remoteViolation!.evidence!.end)
    ).toBe(remoteViolation!.evidence!.text);

    expect(authViolation?.evidence).toBeDefined();
    expect(
      medme.summary.slice(authViolation!.evidence!.start, authViolation!.evidence!.end)
    ).toBe(authViolation!.evidence!.text);

    expect(report.normalizedRegions).toEqual(["United States"]);
    expect(report.blockedDirectories).toContain("ca");
  });

  it("allows US work authorization when listing ONLY claims United States (Spruce Systems true negative)", () => {
    const spruce = LIVE_AUDIT_JOBS.find((j) => j.id === "spruce-jr-fs-01")!;
    const report = evaluateJobGate(spruce);
    expect(report.verdict).toBe("pass");
    expect(report.violations).toHaveLength(0);
    expect(report.score).toBe(100);
  });

  it("sanitizes every audited funding, company name, title, and LLM-failure blurb defect", () => {
    expect(
      sanitizeCompanyHygiene("www.polarise.eu", "Junior Engineer").cleanCompanyName
    ).toBe("Polarise");
    expect(
      sanitizeCompanyHygiene("AccuWeather Careers", "Data Engineer").cleanCompanyName
    ).toBe("AccuWeather");
    expect(
      sanitizeCompanyHygiene(
        "AIOS",
        "Head of Lifecycle at AIOS — Remote, $175k–$275k/yr + bonus + equity at AIOS"
      ).cleanTitle
    ).toBe("Head of Lifecycle");
    expect(
      sanitizeCompanyHygiene("Samsara", "Sales", "$930M+ raised, public company (NYSE: IOT) raised")
        .cleanFunding
    ).toBe("$930M+ (Public: NYSE: IOT)");
    expect(
      sanitizeCompanyHygiene("Affirm", "SWE", "$7.57B total raised raised").cleanFunding
    ).toBe("$7.57B total raised");
    expect(
      sanitizeCompanyHygiene("NinjaOne", "SWE", "$1.8115B total funding raised").cleanFunding
    ).toBe("$1.81B total funding");
    expect(
      sanitizeCompanyHygiene("Lightspeed Commerce, Inc.", "SWE", "$1,307,887,955 total raised")
        .cleanFunding
    ).toBe("$1.31B total raised");
    expect(
      sanitizeCompanyHygiene("Monzo", "Backend", "$1.84B total funding", "Corporate content didn't resemble Monzo's style.", 5702)
        .cleanBlurb
    ).toBeNull();
  });

  it("evaluates the entire live audit corpus cleanly in evaluateSurfaceBatch", () => {
    const batch = evaluateSurfaceBatch(LIVE_AUDIT_JOBS);
    expect(batch.reports.length).toBe(LIVE_AUDIT_JOBS.length);
    expect(batch.passed + batch.rewritten + batch.quarantined + batch.rejected).toBe(
      LIVE_AUDIT_JOBS.length
    );
    expect(batch.passed).toBeGreaterThanOrEqual(15);
    expect(batch.rejected).toBeGreaterThanOrEqual(10);
    expect(batch.quarantined).toBeGreaterThanOrEqual(10);
    expect(batch.rewritten).toBeGreaterThanOrEqual(2);
  });
});

describe("Cross-ATS & Bilingual Deduplicator", () => {
  it("normalizes bilingual French and English Airbnb titles to the exact same canonical key", () => {
    const en = canonicalizeTitle("Senior Manager, Partner Service Delivery");
    const fr = canonicalizeTitle(
      "Gestionnaire principal(e), Prestation de services des partenaires – Amériques"
    );
    expect(en).toBe("senior manager partner service delivery");
    expect(fr).toBe(en);
    expect(canonicalizeCompany("360dialog GmbH")).toBe("360dialog");
    expect(canonicalizeCompany("www.polarise.eu")).toBe("polarise");
  });

  it("canonicalizes Workable, Greenhouse, Lever, and Ashby ATS URLs", () => {
    expect(canonicalizeAtsUrl("https://jobs.workable.com/view/uR7ePRLKk2eRiKieWrcbAC?utm_source=matcha")).toEqual({
      ats: "workable",
      canonicalId: "uR7ePRLKk2eRiKieWrcbAC",
      strippedUrl: "https://jobs.workable.com/view/uR7ePRLKk2eRiKieWrcbAC",
    });
    expect(canonicalizeAtsUrl("https://boards.greenhouse.io/samsara/jobs/7536651?gh_jid=7536651")).toEqual({
      ats: "greenhouse",
      canonicalId: "7536651",
      strippedUrl: "https://boards.greenhouse.io/samsara/jobs/7536651",
    });
    expect(canonicalizeAtsUrl("https://jobs.lever.co/clearer/db531fa4-usd")).toEqual({
      ats: "lever",
      canonicalId: "db531fa4-usd",
      strippedUrl: "https://jobs.lever.co/clearer/db531fa4-usd",
    });
  });

  it("passes all 6 DEDUPE_TEST_PAIRS (5 true duplicates + 1 same-company negative control)", () => {
    for (const pair of DEDUPE_TEST_PAIRS) {
      const result = comparePostingPair(pair.jobA, pair.jobB);
      if (pair.id === "pair-arzana-negative") {
        expect(result.sameCompany).toBe(true);
        expect(result.isDuplicate).toBe(false);
      } else {
        expect(result.isDuplicate).toBe(true);
        if (pair.id === "pair-airbnb-bilingual") {
          expect(result.crossLanguageMatch).toBe(true);
        }
      }
    }
  });

  it("collapses all duplicate clusters across LIVE_AUDIT_JOBS while merging regions and currencies", () => {
    const deduped = deduplicatePostings(LIVE_AUDIT_JOBS);
    expect(deduped.collapsedCount).toBeGreaterThanOrEqual(15);

    const dialogCluster = deduped.clusters.find((c) => c.company === "360dialog GmbH")!;
    expect(dialogCluster.duplicates.length).toBe(4);

    const airbnbCluster = deduped.clusters.find((c) => c.company === "Airbnb")!;
    expect(airbnbCluster.duplicates.length).toBe(3);
    expect(airbnbCluster.crossLanguage).toBe(true);

    const clearerCluster = deduped.clusters.find((c) => c.company === "Clearer.io")!;
    expect(clearerCluster.mergedSalaries).toEqual(["$160K - $190K USD", "£90K - £100K GBP"]);
  });
});

describe("Onboarding Classifier, Skills Impact & Directory Counters", () => {
  it("achieves 100% (40/40) on the 8 real /api/open/chat prompts vs live API 82.5% (33/40)", () => {
    const bench = evaluateLiveChatBenchmark();
    expect(bench.totalFields).toBe(40);
    expect(bench.liveCorrect).toBe(33);
    expect(bench.liveAccuracyPct).toBe(82.5);
    expect(bench.fixedCorrect).toBe(40);
    expect(bench.fixedAccuracyPct).toBe(100);

    // Explicitly verify Matcha's own homepage placeholder #1 extracts EU and Canada
    const placeholder = extractOnboardingCoverage(LIVE_CHAT_BENCHMARK[2].prompt);
    expect(placeholder.covered.country).toBe(true);
    expect(placeholder.extracted.country).toContain("EU");
    expect(placeholder.extracted.country).toContain("Canada");
  });

  it("fixes module 2811 multi-question preference serialization", () => {
    const out = buildFixedPreferencesBlob([
      { role: "user", content: "New grad full-stack engineer remote Canada" },
      {
        role: "assistant",
        content:
          "Cool, quick questions:\n\n- What level are you targeting? (e.g. junior, senior, lead)\n- What yearly pay are you targeting?",
      },
      { role: "user", content: "New grad, targeting CAD 100k+" },
      {
        role: "assistant",
        content:
          "Can you tell me a little bit more about your past experience, so I don't send you anything irrelevant?",
      },
      { role: "user", content: "Waterloo CS, two AI engineering co-ops" },
    ]);

    expect(out.missingLabelsInLegacy).toBe(1);
    expect(out.fixedStructured).toContain("Level + Salary: New grad, targeting CAD 100k+");
    expect(out.fixedStructured).toContain("Experience: Waterloo CS, two AI engineering co-ops");
  });

  it("computes AI skills table cleanup and fixes all 4 directory +N more counters & India chip URLs", () => {
    const skills = computeAiSkillsBeforeAfter();
    expect(skills.beforeTotal).toBe(53);
    expect(skills.apturaCount).toBe(22);
    expect(skills.afterTotal).toBe(31);

    const python = skills.skills.find((s) => s.skill === "Python")!;
    const excel = skills.skills.find((s) => s.skill === "Excel")!;
    expect(python.afterPct).toBeGreaterThan(80);
    expect(excel.afterPct).toBe(0);

    const jrCheck = computeFixedDirectoryCounter(5, 1, 2, "full-stack-engineer/junior");
    expect(jrCheck.livePlusMore).toBe(4);
    expect(jrCheck.fixedPlusMore).toBe(2);
    expect(jrCheck.offBy).toBe(2);
    expect(jrCheck.fixedIndiaHref).toBe("/jobs/full-stack-engineer/junior/india");
  });
});

describe("64-Case Deterministic Eval Harness", () => {
  it("runs all 64 eval cases across all 6 buckets with 100% pass rate", () => {
    const summary = runEvalSuite();
    expect(summary.total).toBe(64);
    expect(summary.passed).toBe(64);
    expect(summary.failed).toBe(0);
    expect(summary.passRatePct).toBe(100);
    expect(summary.byCategory.remote_work_auth).toEqual({ total: 12, passed: 12 });
    expect(summary.byCategory.seniority_new_grad).toEqual({ total: 10, passed: 10 });
    expect(summary.byCategory.role_and_ai_taxonomy).toEqual({ total: 10, passed: 10 });
    expect(summary.byCategory.deduplication).toEqual({ total: 10, passed: 10 });
    expect(summary.byCategory.company_hygiene).toEqual({ total: 10, passed: 10 });
    expect(summary.byCategory.onboarding_and_ui).toEqual({ total: 12, passed: 12 });
  });
});
