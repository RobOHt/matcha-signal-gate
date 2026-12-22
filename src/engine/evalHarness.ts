import {
  DEDUPE_TEST_PAIRS,
  LIVE_AUDIT_JOBS,
  LIVE_CHAT_BENCHMARK,
  LIVE_DIRECTORY_COUNTER_BUGS,
} from "../data/liveAuditSnapshot";
import type {
  EvalCaseResult,
  EvalCategory,
  EvalSuiteSummary,
  RawJobPosting,
} from "../types";
import { evaluateJobGate, sanitizeCompanyHygiene } from "./contradictionGate";
import { comparePostingPair, deduplicatePostings } from "./deduplicator";
import {
  buildFixedPreferencesBlob,
  evaluateLiveChatBenchmark,
  extractOnboardingCoverage,
} from "./onboardingClassifier";
import {
  computeAiSkillsBeforeAfter,
  computeFixedDirectoryCounter,
} from "./skillsImpact";

function nowMs(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function getAuditJob(id: string): RawJobPosting {
  const job = LIVE_AUDIT_JOBS.find((j) => j.id === id);
  if (!job) {
    throw new Error(`Eval harness missing audit job id: ${id}`);
  }
  return job;
}

function makeSyntheticJob(overrides: Partial<RawJobPosting>): RawJobPosting {
  return {
    id: "synthetic-eval-job",
    matchaUrl: "https://matcha.fm/new-job",
    surface: "full-stack-ca",
    company: "Northstar Labs",
    companyBlurb: "Early-stage developer infrastructure startup.",
    companyEmployees: 28,
    fundingRaw: "$12M Seed",
    title: "Full Stack Software Engineer",
    claimedRegions: ["Canada", "United States"],
    claimedDirectory: "full-stack-engineer",
    salaryRaw: "$135k - $165k",
    employmentType: "FULL TIME",
    monthsOfExperience: 24,
    summary: "Build TypeScript, React, and Postgres product workflows; 100% remote.",
    description:
      "Ship production web apps and APIs across TypeScript, React, Node.js, and PostgreSQL.",
    isLiveAuditRow: false,
    ...overrides,
  };
}

interface CaseSpec {
  id: string;
  category: EvalCategory;
  name: string;
  sourceRef?: string;
  run: () => { passed: boolean; expected: string; actual: string };
}

function buildEvalCases(): CaseSpec[] {
  return [
    // =======================================================================
    // 1. remote_work_auth (12 cases: 8 TP + 4 TN)
    // =======================================================================
    {
      id: "RW-01",
      category: "remote_work_auth",
      name: "MedMe Health hybrid Toronto 2-3 days/week rejected on Canada remote board",
      sourceRef: "/new-job/d3ce4c2f-e3d2-437a-a150-c1261044ac33",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("d3ce4c2f-e3d2-437a-a150-c1261044ac33"));
        const hasRemote = rep.violations.some(
          (v) => v.category === "remote_contradiction" && v.evidence?.text.toLowerCase().includes("hybrid")
        );
        return {
          passed: rep.verdict === "reject" && hasRemote,
          expected: "verdict=reject + remote_contradiction evidence span",
          actual: `verdict=${rep.verdict}, violations=[${rep.violations.map((v) => v.code).join(",")}]`,
        };
      },
    },
    {
      id: "RW-02",
      category: "remote_work_auth",
      name: "MedMe Health US citizen/visa only flagged as work_auth_contradiction on Canada board",
      sourceRef: "/new-job/d3ce4c2f-e3d2-437a-a150-c1261044ac33",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("d3ce4c2f-e3d2-437a-a150-c1261044ac33"));
        const hasAuth = rep.violations.some((v) => v.category === "work_auth_contradiction");
        const strippedToUs =
          rep.normalizedRegions.length === 1 && rep.normalizedRegions[0] === "United States";
        return {
          passed: hasAuth && strippedToUs && rep.blockedDirectories.includes("ca"),
          expected: "work_auth_contradiction + normalizedRegions=['United States'] + blocked ca",
          actual: `hasAuth=${hasAuth}, regions=[${rep.normalizedRegions.join(",")}], blocked=[${rep.blockedDirectories.join(",")}]`,
        };
      },
    },
    {
      id: "RW-03",
      category: "remote_work_auth",
      name: "Whatnot 50-mile hub radius & co-located hubs rejected on /jobs/new-grad",
      sourceRef: "/new-job/14571bc1-1c3b-496c-9e96-da14722ec811",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("14571bc1-1c3b-496c-9e96-da14722ec811"));
        const hasHub = rep.violations.some((v) => v.code === "REMOTE_HUB_RADIUS");
        return {
          passed: rep.verdict === "reject" && hasHub,
          expected: "verdict=reject + REMOTE_HUB_RADIUS",
          actual: `verdict=${rep.verdict}, codes=[${rep.violations.map((v) => v.code).join(",")}]`,
        };
      },
    },
    {
      id: "RW-04",
      category: "remote_work_auth",
      name: "HUD US citizen/visa only badged US/Canada/APAC rejected with region strip",
      sourceRef: "/jobs/full-stack-engineer/junior (HUD)",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("hud-jr-fs-01"));
        const hasAuth = rep.violations.some((v) => v.code === "WORK_AUTH_US_ONLY_LEAK");
        return {
          passed:
            rep.verdict === "reject" &&
            hasAuth &&
            rep.normalizedRegions.join(",") === "United States",
          expected: "verdict=reject + WORK_AUTH_US_ONLY_LEAK + regions=['United States']",
          actual: `verdict=${rep.verdict}, codes=[${rep.violations.map((v) => v.code).join(",")}], regions=[${rep.normalizedRegions.join(",")}]`,
        };
      },
    },
    {
      id: "RW-05",
      category: "remote_work_auth",
      name: "Grafana Labs Germany title vs Netherlands summary geo contradiction caught",
      sourceRef: "/new-job/136ab8ee-e2d2-4642-8ea7-e35705e3edd7",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("136ab8ee-e2d2-4642-8ea7-e35705e3edd7"));
        const hasGeo = rep.violations.some((v) => v.code === "GEO_TITLE_BODY_CONFLICT");
        return {
          passed: hasGeo && rep.normalizedRegions.includes("Netherlands"),
          expected: "GEO_TITLE_BODY_CONFLICT + normalizedRegions includes Netherlands",
          actual: `codes=[${rep.violations.map((v) => v.code).join(",")}], regions=[${rep.normalizedRegions.join(",")}]`,
        };
      },
    },
    {
      id: "RW-06",
      category: "remote_work_auth",
      name: "Buried '3 days in office' inside 'Fully Remote' JD rejected (Fico blog promise)",
      sourceRef: "/blog/why-build-matcha-and-how-it-works",
      run: () => {
        const job = makeSyntheticJob({
          title: "Senior Full Stack Engineer — Fully Remote",
          summary: "Fully remote engineering role building modern React web apps.",
          description:
            "Join our team shipping TypeScript apps. After onboarding, engineers are expected 3 days per week in-office in Austin.",
        });
        const rep = evaluateJobGate(job);
        const span = rep.violations.find((v) => v.category === "remote_contradiction")?.evidence;
        return {
          passed: rep.verdict === "reject" && span?.field === "description" && span.start > 0,
          expected: "verdict=reject with description character-offset evidence span",
          actual: `verdict=${rep.verdict}, span=${span ? `${span.field}[${span.start}:${span.end}]` : "none"}`,
        };
      },
    },
    {
      id: "RW-07",
      category: "remote_work_auth",
      name: "Commuter radius in kilometers ('within 30 km of London office') rejected",
      run: () => {
        const job = makeSyntheticJob({
          claimedRegions: ["United Kingdom"],
          summary: "Remote UK engineer; candidates must live within 30 km of London office.",
        });
        const rep = evaluateJobGate(job);
        return {
          passed: rep.verdict === "reject" && rep.violations.some((v) => v.code === "REMOTE_HUB_RADIUS"),
          expected: "verdict=reject + REMOTE_HUB_RADIUS",
          actual: `verdict=${rep.verdict}, codes=[${rep.violations.map((v) => v.code).join(",")}]`,
        };
      },
    },
    {
      id: "RW-08",
      category: "remote_work_auth",
      name: "US-only authorization on Worldwide badge strips Worldwide to United States",
      run: () => {
        const job = makeSyntheticJob({
          claimedRegions: ["Worldwide"],
          summary: "Must be authorized to work in the United States only.",
        });
        const rep = evaluateJobGate(job);
        return {
          passed:
            rep.verdict === "reject" &&
            rep.normalizedRegions.join(",") === "United States" &&
            rep.blockedDirectories.includes("worldwide"),
          expected: "verdict=reject + normalizedRegions=['United States'] + blocked worldwide",
          actual: `verdict=${rep.verdict}, regions=[${rep.normalizedRegions.join(",")}], blocked=[${rep.blockedDirectories.join(",")}]`,
        };
      },
    },
    {
      id: "RW-09",
      category: "remote_work_auth",
      name: "[True Negative] Spruce Systems US work auth badged ONLY United States passes",
      sourceRef: "/jobs/full-stack-engineer/junior (Spruce Systems, Inc.)",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("spruce-jr-fs-01"));
        return {
          passed: rep.verdict === "pass" && rep.violations.length === 0,
          expected: "verdict=pass, 0 violations",
          actual: `verdict=${rep.verdict}, violations=${rep.violations.length}`,
        };
      },
    },
    {
      id: "RW-10",
      category: "remote_work_auth",
      name: "[True Negative] Negated office phrase ('0 days in office; no hybrid') passes",
      run: () => {
        const job = makeSyntheticJob({
          summary: "Truly distributed startup with 0 days in office and no hybrid requirement.",
          description: "Never on-site; async-first engineering culture across Canada and US.",
        });
        const rep = evaluateJobGate(job);
        return {
          passed: rep.verdict === "pass" && rep.violations.length === 0,
          expected: "verdict=pass, 0 violations",
          actual: `verdict=${rep.verdict}, codes=[${rep.violations.map((v) => v.code).join(",")}]`,
        };
      },
    },
    {
      id: "RW-11",
      category: "remote_work_auth",
      name: "[True Negative] Dual 'authorized to work in the US or Canada' passes on US/CA board",
      sourceRef: "/jobs/full-stack-engineer/ca (Finni Health)",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("finni-fs-ca-01"));
        return {
          passed: rep.verdict === "pass" && rep.violations.length === 0,
          expected: "verdict=pass, 0 violations",
          actual: `verdict=${rep.verdict}, violations=${rep.violations.length}`,
        };
      },
    },
    {
      id: "RW-12",
      category: "remote_work_auth",
      name: "[True Negative] AeroVect remote Canada Staff Full Stack passes cleanly",
      sourceRef: "/jobs/full-stack-engineer/ca (AeroVect)",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("aerovect-fs-ca-01"));
        return {
          passed: rep.verdict === "pass" && rep.violations.length === 0,
          expected: "verdict=pass, 0 violations",
          actual: `verdict=${rep.verdict}, violations=${rep.violations.length}`,
        };
      },
    },

    // =======================================================================
    // 2. seniority_new_grad (10 cases: 6 TP + 4 TN)
    // =======================================================================
    {
      id: "SN-01",
      category: "seniority_new_grad",
      name: "TerraPower Principal Nuclear Licensing (monthsOfExperience=120) rejected on /jobs/new-grad",
      sourceRef: "/new-job/7977ea76-b43e-4396-a88a-499efcf6c97f",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("7977ea76-b43e-4396-a88a-499efcf6c97f"));
        const hasStructured = rep.violations.some((v) => v.code === "NEW_GRAD_STRUCTURED_YOE_EXCEEDED");
        const hasTitle = rep.violations.some((v) => v.code === "SENIOR_TITLE_ON_ENTRY_BOARD");
        return {
          passed: rep.verdict === "reject" && hasStructured && hasTitle,
          expected: "verdict=reject + NEW_GRAD_STRUCTURED_YOE_EXCEEDED + SENIOR_TITLE_ON_ENTRY_BOARD",
          actual: `verdict=${rep.verdict}, codes=[${rep.violations.map((v) => v.code).join(",")}]`,
        };
      },
    },
    {
      id: "SN-02",
      category: "seniority_new_grad",
      name: "AUTO1 Group Expert (Staff) Data Scientist (5+ yrs) rejected on /jobs/new-grad",
      sourceRef: "/job/23db0470-ca9c-4ffe-ad61-7f637f48f1a4",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("23db0470-ca9c-4ffe-ad61-7f637f48f1a4"));
        return {
          passed:
            rep.verdict === "reject" &&
            rep.violations.some((v) => v.category === "seniority_mismatch") &&
            rep.blockedDirectories.includes("new-grad"),
          expected: "verdict=reject + seniority_mismatch + blocked new-grad",
          actual: `verdict=${rep.verdict}, blocked=[${rep.blockedDirectories.join(",")}]`,
        };
      },
    },
    {
      id: "SN-03",
      category: "seniority_new_grad",
      name: "Grafana Labs UK Senior Observability Architect (60 mos) rejected on /jobs/new-grad",
      sourceRef: "/new-job#48289277",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("48289277"));
        return {
          passed:
            rep.verdict === "reject" &&
            rep.violations.some((v) => v.code === "NEW_GRAD_STRUCTURED_YOE_EXCEEDED"),
          expected: "verdict=reject + NEW_GRAD_STRUCTURED_YOE_EXCEEDED",
          actual: `verdict=${rep.verdict}, codes=[${rep.violations.map((v) => v.code).join(",")}]`,
        };
      },
    },
    {
      id: "SN-04",
      category: "seniority_new_grad",
      name: "Grafana Labs Germany Senior Observability Architect (60 mos) rejected on /jobs/new-grad",
      sourceRef: "/new-job/136ab8ee-e2d2-4642-8ea7-e35705e3edd7",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("136ab8ee-e2d2-4642-8ea7-e35705e3edd7"));
        return {
          passed:
            rep.verdict === "reject" &&
            rep.violations.some((v) => v.category === "seniority_mismatch"),
          expected: "verdict=reject + seniority_mismatch",
          actual: `verdict=${rep.verdict}, codes=[${rep.violations.map((v) => v.code).join(",")}]`,
        };
      },
    },
    {
      id: "SN-05",
      category: "seniority_new_grad",
      name: "Unstructured '5+ years experience' without monthsOfExperience rejected on /jobs/new-grad",
      run: () => {
        const job = makeSyntheticJob({
          surface: "new-grad",
          claimedDirectory: "new-grad",
          title: "Backend Software Engineer",
          monthsOfExperience: null,
          summary: "Own distributed Go APIs; requires 5+ years of backend engineering experience.",
        });
        const rep = evaluateJobGate(job);
        return {
          passed:
            rep.verdict === "reject" &&
            rep.violations.some((v) => v.code === "NEW_GRAD_TEXT_YOE_EXCEEDED"),
          expected: "verdict=reject + NEW_GRAD_TEXT_YOE_EXCEEDED",
          actual: `verdict=${rep.verdict}, codes=[${rep.violations.map((v) => v.code).join(",")}]`,
        };
      },
    },
    {
      id: "SN-06",
      category: "seniority_new_grad",
      name: "Junior directory rejects 60-month / Staff-level role",
      run: () => {
        const job = makeSyntheticJob({
          surface: "junior-full-stack",
          claimedDirectory: "junior-full-stack",
          title: "Staff Full Stack Engineer",
          monthsOfExperience: 60,
          summary: "Lead architecture across core frontend and backend services.",
        });
        const rep = evaluateJobGate(job);
        return {
          passed:
            rep.verdict === "reject" &&
            rep.violations.some((v) => v.code === "JUNIOR_STRUCTURED_YOE_EXCEEDED"),
          expected: "verdict=reject + JUNIOR_STRUCTURED_YOE_EXCEEDED",
          actual: `verdict=${rep.verdict}, codes=[${rep.violations.map((v) => v.code).join(",")}]`,
        };
      },
    },
    {
      id: "SN-07",
      category: "seniority_new_grad",
      name: "[True Negative] Arzana Forward Deployed Engineer (YC seed, 0-1 yrs) passes /jobs/new-grad",
      sourceRef: "/jobs/new-grad (Arzana)",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("arzana-ng-01"));
        return {
          passed: rep.verdict === "pass" && rep.violations.length === 0,
          expected: "verdict=pass, 0 violations",
          actual: `verdict=${rep.verdict}, violations=${rep.violations.length}`,
        };
      },
    },
    {
      id: "SN-08",
      category: "seniority_new_grad",
      name: "[True Negative] Evio Software Engineer (New Grad, 0+ yrs) passes /jobs/new-grad",
      sourceRef: "/jobs/new-grad (Evio)",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("evio-ng-01"));
        return {
          passed: rep.verdict === "pass" && rep.violations.length === 0,
          expected: "verdict=pass, 0 violations",
          actual: `verdict=${rep.verdict}, violations=${rep.violations.length}`,
        };
      },
    },
    {
      id: "SN-09",
      category: "seniority_new_grad",
      name: "[True Negative] Canonical Graduate Software Engineer passes /jobs/new-grad",
      sourceRef: "/jobs/new-grad (Canonical)",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("canonical-ng-01"));
        return {
          passed: rep.verdict === "pass" && rep.violations.length === 0,
          expected: "verdict=pass, 0 violations",
          actual: `verdict=${rep.verdict}, violations=${rep.violations.length}`,
        };
      },
    },
    {
      id: "SN-10",
      category: "seniority_new_grad",
      name: "[True Negative] Finni Health Junior SWE mentioning 'pair with senior engineers' passes",
      sourceRef: "/jobs/full-stack-engineer/junior (Finni Health)",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("finni-jr-fs-01"));
        return {
          passed: rep.verdict === "pass" && rep.violations.length === 0,
          expected: "verdict=pass, 0 violations",
          actual: `verdict=${rep.verdict}, violations=${rep.violations.length}`,
        };
      },
    },

    // =======================================================================
    // 3. role_and_ai_taxonomy (10 cases: 7 TP + 3 TN)
    // =======================================================================
    {
      id: "RT-01",
      category: "role_and_ai_taxonomy",
      name: "Windsor AI 'Full Stack Marketer' rejected on /jobs/full-stack-engineer/ca",
      sourceRef: "/jobs/full-stack-engineer/ca#0cc3273e",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("0cc3273e"));
        return {
          passed:
            rep.verdict === "reject" &&
            rep.violations.some((v) => v.code === "ROLE_SUBSTRING_LEAK"),
          expected: "verdict=reject + ROLE_SUBSTRING_LEAK",
          actual: `verdict=${rep.verdict}, codes=[${rep.violations.map((v) => v.code).join(",")}]`,
        };
      },
    },
    {
      id: "RT-02",
      category: "role_and_ai_taxonomy",
      name: "Affirm 'Analytics Lead, Full Stack (Merchant Pricing)' rejected on full-stack board",
      sourceRef: "/jobs/full-stack-engineer/ca#24cb76e4",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("24cb76e4"));
        return {
          passed:
            rep.verdict === "reject" &&
            rep.violations.some((v) => v.code === "ROLE_SUBSTRING_LEAK"),
          expected: "verdict=reject + ROLE_SUBSTRING_LEAK",
          actual: `verdict=${rep.verdict}, codes=[${rep.violations.map((v) => v.code).join(",")}]`,
        };
      },
    },
    {
      id: "RT-03",
      category: "role_and_ai_taxonomy",
      name: "Aptura Public Sector Finance AI Research Contributor rejected on /jobs/ai/ca",
      sourceRef: "/jobs/ai/ca#19aabb01",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("19aabb01"));
        return {
          passed:
            rep.verdict === "reject" &&
            rep.violations.some((v) => v.code === "AI_GIG_ANNOTATION_POLLUTION"),
          expected: "verdict=reject + AI_GIG_ANNOTATION_POLLUTION",
          actual: `verdict=${rep.verdict}, codes=[${rep.violations.map((v) => v.code).join(",")}]`,
        };
      },
    },
    {
      id: "RT-04",
      category: "role_and_ai_taxonomy",
      name: "Aptura CPA Financial Reporting AI Research Contributor rejected on /jobs/ai/ca",
      sourceRef: "/jobs/ai/ca#207f4c73",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("207f4c73"));
        return {
          passed:
            rep.verdict === "reject" &&
            rep.violations.some((v) => v.code === "AI_GIG_ANNOTATION_POLLUTION"),
          expected: "verdict=reject + AI_GIG_ANNOTATION_POLLUTION",
          actual: `verdict=${rep.verdict}, codes=[${rep.violations.map((v) => v.code).join(",")}]`,
        };
      },
    },
    {
      id: "RT-05",
      category: "role_and_ai_taxonomy",
      name: "SignalFire VC talent network quarantined on /jobs/full-stack-engineer/ca",
      sourceRef: "/jobs/full-stack-engineer/ca#1a502867",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("1a502867"));
        return {
          passed:
            rep.verdict === "quarantine" &&
            rep.violations.some((v) => v.code === "VC_TALENT_NETWORK_AGGREGATOR"),
          expected: "verdict=quarantine + VC_TALENT_NETWORK_AGGREGATOR",
          actual: `verdict=${rep.verdict}, codes=[${rep.violations.map((v) => v.code).join(",")}]`,
        };
      },
    },
    {
      id: "RT-06",
      category: "role_and_ai_taxonomy",
      name: "SignalFire VC talent network quarantined on /jobs/ai/ca",
      sourceRef: "/jobs/ai/ca#599ed1e1",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("599ed1e1"));
        return {
          passed:
            rep.verdict === "quarantine" &&
            rep.violations.some((v) => v.code === "VC_TALENT_NETWORK_AGGREGATOR"),
          expected: "verdict=quarantine + VC_TALENT_NETWORK_AGGREGATOR",
          actual: `verdict=${rep.verdict}, codes=[${rep.violations.map((v) => v.code).join(",")}]`,
        };
      },
    },
    {
      id: "RT-07",
      category: "role_and_ai_taxonomy",
      name: "Removing 22 Aptura rows lifts Vector databases & RAG above Attention to detail & Excel",
      sourceRef: "/jobs/ai/ca skills table (53 -> 31 roles)",
      run: () => {
        const impact = computeAiSkillsBeforeAfter();
        const vec = impact.skills.find((s) => s.skill === "Vector databases")!;
        const rag = impact.skills.find((s) => s.skill === "RAG")!;
        const attn = impact.skills.find((s) => s.skill === "Attention to detail")!;
        const excel = impact.skills.find((s) => s.skill === "Excel")!;
        return {
          passed:
            impact.beforeTotal === 53 &&
            impact.apturaCount === 22 &&
            impact.afterTotal === 31 &&
            vec.afterPct > attn.afterPct &&
            rag.afterPct > excel.afterPct &&
            excel.afterPct === 0,
          expected: "53->31 roles; Vector DB & RAG > Attention to detail & Excel (0%)",
          actual: `after=${impact.afterTotal}, VecDB=${vec.afterPct}%, RAG=${rag.afterPct}%, Attn=${attn.afterPct}%, Excel=${excel.afterPct}%`,
        };
      },
    },
    {
      id: "RT-08",
      category: "role_and_ai_taxonomy",
      name: "[True Negative] TRM Labs Senior AI Engineer passes /jobs/ai/ca cleanly",
      sourceRef: "/jobs/ai/ca (TRM Labs)",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("trm-ai-ca-01"));
        return {
          passed: rep.verdict === "pass" && rep.violations.length === 0,
          expected: "verdict=pass, 0 violations",
          actual: `verdict=${rep.verdict}, violations=${rep.violations.length}`,
        };
      },
    },
    {
      id: "RT-09",
      category: "role_and_ai_taxonomy",
      name: "[True Negative] Novisto & Kalepa AI Engineers pass /jobs/ai/ca cleanly",
      sourceRef: "/jobs/ai/ca (Novisto, Kalepa)",
      run: () => {
        const r1 = evaluateJobGate(getAuditJob("novisto-ai-ca-01"));
        const r2 = evaluateJobGate(getAuditJob("kalepa-ai-ca-01"));
        return {
          passed: r1.verdict === "pass" && r2.verdict === "pass",
          expected: "both pass",
          actual: `Novisto=${r1.verdict}, Kalepa=${r2.verdict}`,
        };
      },
    },
    {
      id: "RT-10",
      category: "role_and_ai_taxonomy",
      name: "[True Negative] Cardata & Infisical Full Stack Engineers pass /jobs/full-stack-engineer/ca",
      sourceRef: "/jobs/full-stack-engineer/ca (Cardata, Infisical)",
      run: () => {
        const r1 = evaluateJobGate(getAuditJob("cardata-fs-ca-01"));
        const r2 = evaluateJobGate(getAuditJob("infisical-fs-ca-01"));
        return {
          passed: r1.verdict === "pass" && r2.verdict === "pass",
          expected: "both pass",
          actual: `Cardata=${r1.verdict}, Infisical=${r2.verdict}`,
        };
      },
    },

    // =======================================================================
    // 4. deduplication (10 cases: 8 TP + 2 TN)
    // =======================================================================
    {
      id: "DD-01",
      category: "deduplication",
      name: "5x 360dialog GmbH Workable country-slot duplicates collapse into 1 canonical cluster",
      sourceRef: "/new-job (360dialog x5)",
      run: () => {
        const subset = LIVE_AUDIT_JOBS.filter((j) => j.company === "360dialog GmbH");
        const res = deduplicatePostings(subset);
        return {
          passed: res.inputCount === 5 && res.canonicalCount === 1 && res.collapsedCount === 4,
          expected: "5 -> 1 cluster (collapsed=4)",
          actual: `${res.inputCount} -> ${res.canonicalCount} (collapsed=${res.collapsedCount})`,
        };
      },
    },
    {
      id: "DD-02",
      category: "deduplication",
      name: "4x Samsara Greenhouse multi-ID duplicates collapse into 1 canonical cluster",
      sourceRef: "/new-job (Samsara x4)",
      run: () => {
        const subset = LIVE_AUDIT_JOBS.filter((j) => j.company === "Samsara");
        const res = deduplicatePostings(subset);
        return {
          passed: res.inputCount === 4 && res.canonicalCount === 1 && res.collapsedCount === 3,
          expected: "4 -> 1 cluster (collapsed=3)",
          actual: `${res.inputCount} -> ${res.canonicalCount} (collapsed=${res.collapsedCount})`,
        };
      },
    },
    {
      id: "DD-03",
      category: "deduplication",
      name: "4x Airbnb (3 EN + 1 FR bilingual) collapse into 1 cluster with crossLanguage=true",
      sourceRef: "/new-job (Airbnb EN x3 + FR a0009e78)",
      run: () => {
        const subset = LIVE_AUDIT_JOBS.filter((j) => j.company === "Airbnb");
        const res = deduplicatePostings(subset);
        const cluster = res.clusters[0];
        return {
          passed:
            res.inputCount === 4 &&
            res.canonicalCount === 1 &&
            cluster?.crossLanguage === true,
          expected: "4 -> 1 cluster with crossLanguage=true",
          actual: `${res.inputCount} -> ${res.canonicalCount}, crossLanguage=${cluster?.crossLanguage}`,
        };
      },
    },
    {
      id: "DD-04",
      category: "deduplication",
      name: "2x Clearer.io Lever duplicates (USD vs GBP) collapse and merge both salary bands",
      sourceRef: "/jobs/ai/ca (db531fa4 vs ee0ce2b2)",
      run: () => {
        const subset = LIVE_AUDIT_JOBS.filter((j) => j.company === "Clearer.io");
        const res = deduplicatePostings(subset);
        const salaries = res.clusters[0]?.mergedSalaries ?? [];
        return {
          passed: res.canonicalCount === 1 && salaries.length === 2,
          expected: "2 -> 1 cluster with 2 merged currency bands",
          actual: `${res.inputCount} -> ${res.canonicalCount}, salaries=[${salaries.join(" | ")}]`,
        };
      },
    },
    {
      id: "DD-05",
      category: "deduplication",
      name: "2x Resend region-split duplicates collapse and merge Europe + Americas regions",
      sourceRef: "/new-job (cffe9485 vs 048dfb2b)",
      run: () => {
        const subset = LIVE_AUDIT_JOBS.filter((j) => j.company === "Resend");
        const res = deduplicatePostings(subset);
        const regions = res.clusters[0]?.mergedRegions ?? [];
        return {
          passed:
            res.canonicalCount === 1 &&
            regions.includes("Europe") &&
            regions.includes("Canada") &&
            regions.includes("United States"),
          expected: "2 -> 1 cluster merging Europe + US + Canada + LATAM",
          actual: `${res.inputCount} -> ${res.canonicalCount}, regions=[${regions.join(", ")}]`,
        };
      },
    },
    {
      id: "DD-06",
      category: "deduplication",
      name: "2x Veeam Software Sales Systems Engineer III collapse to 1 canonical posting",
      sourceRef: "/new-job (74c799d5 vs 4f85c49f)",
      run: () => {
        const subset = LIVE_AUDIT_JOBS.filter((j) => j.company === "Veeam Software");
        const res = deduplicatePostings(subset);
        return {
          passed: res.inputCount === 2 && res.canonicalCount === 1,
          expected: "2 -> 1 cluster",
          actual: `${res.inputCount} -> ${res.canonicalCount}`,
        };
      },
    },
    {
      id: "DD-07",
      category: "deduplication",
      name: "2x Push Operations Platform SWE duplicates collapse on /jobs/full-stack-engineer/ca",
      sourceRef: "/jobs/full-stack-engineer/ca (1ee61daf vs e0759b1a)",
      run: () => {
        const subset = LIVE_AUDIT_JOBS.filter((j) => j.company === "Push Operations");
        const res = deduplicatePostings(subset);
        return {
          passed: res.inputCount === 2 && res.canonicalCount === 1,
          expected: "2 -> 1 cluster",
          actual: `${res.inputCount} -> ${res.canonicalCount}`,
        };
      },
    },
    {
      id: "DD-08",
      category: "deduplication",
      name: "2x Awesome Motive AI Engineer duplicates collapse on /jobs/ai/ca",
      sourceRef: "/jobs/ai/ca (3d5e57a8 vs 30703586)",
      run: () => {
        const subset = LIVE_AUDIT_JOBS.filter((j) => j.company === "Awesome Motive");
        const res = deduplicatePostings(subset);
        return {
          passed: res.inputCount === 2 && res.canonicalCount === 1,
          expected: "2 -> 1 cluster",
          actual: `${res.inputCount} -> ${res.canonicalCount}`,
        };
      },
    },
    {
      id: "DD-09",
      category: "deduplication",
      name: "[True Negative] Two distinct roles at Arzana (FDE vs BDR) do NOT collapse",
      sourceRef: "DEDUPE_TEST_PAIRS[pair-arzana-negative]",
      run: () => {
        const pair = DEDUPE_TEST_PAIRS.find((p) => p.id === "pair-arzana-negative")!;
        const check = comparePostingPair(pair.jobA, pair.jobB);
        return {
          passed: check.sameCompany && !check.isDuplicate,
          expected: "sameCompany=true, isDuplicate=false",
          actual: `sameCompany=${check.sameCompany}, isDuplicate=${check.isDuplicate}, sim=${check.similarityScore}`,
        };
      },
    },
    {
      id: "DD-10",
      category: "deduplication",
      name: "[True Negative] Identical title at different companies (Finni vs Infisical) do NOT collapse",
      run: () => {
        const check = comparePostingPair(
          getAuditJob("finni-fs-ca-01"),
          getAuditJob("infisical-fs-ca-01")
        );
        return {
          passed: !check.sameCompany && !check.isDuplicate,
          expected: "sameCompany=false, isDuplicate=false",
          actual: `sameCompany=${check.sameCompany}, isDuplicate=${check.isDuplicate}`,
        };
      },
    },

    // =======================================================================
    // 5. company_hygiene (10 cases: 9 TP + 1 TN)
    // =======================================================================
    {
      id: "CH-01",
      category: "company_hygiene",
      name: "Monzo raw LLM failure blurb stripped + BLURB_LLM_FAILURE flagged",
      sourceRef: "/companies (Monzo)",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("monzo-co-01"));
        return {
          passed:
            rep.hygiene.cleanBlurb === null &&
            rep.violations.some((v) => v.code === "BLURB_LLM_FAILURE") &&
            rep.verdict === "quarantine",
          expected: "cleanBlurb=null + BLURB_LLM_FAILURE + verdict=quarantine",
          actual: `cleanBlurb=${rep.hygiene.cleanBlurb}, verdict=${rep.verdict}`,
        };
      },
    },
    {
      id: "CH-02",
      category: "company_hygiene",
      name: "Samsara double 'raised' + NYSE public company funding cleaned & quarantined",
      sourceRef: "/new-job#1e4bb035 (Samsara)",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("1e4bb035"));
        return {
          passed:
            rep.hygiene.stageClass === "public_or_pe" &&
            !rep.hygiene.isStartupEligible &&
            rep.hygiene.cleanFunding === "$930M+ (Public: NYSE: IOT)" &&
            rep.verdict === "quarantine",
          expected: "public_or_pe + cleanFunding='$930M+ (Public: NYSE: IOT)'",
          actual: `stage=${rep.hygiene.stageClass}, funding='${rep.hygiene.cleanFunding}', verdict=${rep.verdict}`,
        };
      },
    },
    {
      id: "CH-03",
      category: "company_hygiene",
      name: "Affirm '$7.57B total raised raised' deduplicated to '$7.57B total raised'",
      sourceRef: "/jobs/full-stack-engineer/ca#24cb76e4",
      run: () => {
        const h = sanitizeCompanyHygiene("Affirm", "Software Engineer", "$7.57B total raised raised", null, 2300);
        return {
          passed: h.cleanFunding === "$7.57B total raised" && h.stageClass === "public_or_pe",
          expected: "'$7.57B total raised' + public_or_pe",
          actual: `'${h.cleanFunding}' + ${h.stageClass}`,
        };
      },
    },
    {
      id: "CH-04",
      category: "company_hygiene",
      name: "OneSpan '$100M post-IPO debt raised' cleaned & stage marked public_or_pe",
      sourceRef: "/new-job (OneSpan)",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("onespan-new-job-01"));
        return {
          passed:
            rep.hygiene.cleanFunding === "$100M post-IPO debt" &&
            rep.hygiene.stageClass === "public_or_pe" &&
            rep.verdict === "quarantine",
          expected: "'$100M post-IPO debt' + public_or_pe + quarantine",
          actual: `'${rep.hygiene.cleanFunding}' + ${rep.hygiene.stageClass} + ${rep.verdict}`,
        };
      },
    },
    {
      id: "CH-05",
      category: "company_hygiene",
      name: "Numerix & New Relic private equity funding strings cleaned & marked public_or_pe",
      sourceRef: "/new-job (Numerix, New Relic)",
      run: () => {
        const rNum = evaluateJobGate(getAuditJob("numerix-new-job-01"));
        const rNr = evaluateJobGate(getAuditJob("new-relic-new-job-01"));
        return {
          passed:
            rNum.hygiene.cleanFunding === "Private equity acquisition (Genstar Capital)" &&
            rNr.hygiene.cleanFunding === "$6.5B private equity" &&
            rNum.hygiene.stageClass === "public_or_pe" &&
            rNr.hygiene.stageClass === "public_or_pe",
          expected: "cleaned PE strings + both public_or_pe",
          actual: `Numerix='${rNum.hygiene.cleanFunding}', NewRelic='${rNr.hygiene.cleanFunding}'`,
        };
      },
    },
    {
      id: "CH-06",
      category: "company_hygiene",
      name: "NinjaOne '$1.8115B total funding raised' rounded to '$1.81B total funding' + >500 headcount",
      sourceRef: "/new-job (NinjaOne)",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("ninjaone-new-job-01"));
        return {
          passed:
            rep.hygiene.cleanFunding === "$1.81B total funding" &&
            rep.violations.some((v) => v.code === "FUNDING_OVER_PRECISE_DECIMAL") &&
            rep.violations.some((v) => v.category === "company_stage_leak"),
          expected: "'$1.81B total funding' + FUNDING_OVER_PRECISE_DECIMAL + company_stage_leak",
          actual: `'${rep.hygiene.cleanFunding}', codes=[${rep.violations.map((v) => v.code).join(",")}]`,
        };
      },
    },
    {
      id: "CH-07",
      category: "company_hygiene",
      name: "Lightspeed '$1,307,887,955 total raised' formatted to '$1.31B total raised'",
      sourceRef: "/companies (Lightspeed Commerce, Inc.)",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("lightspeed-co-01"));
        return {
          passed:
            rep.hygiene.cleanFunding === "$1.31B total raised" &&
            rep.violations.some((v) => v.code === "FUNDING_UNFORMATTED_INTEGER"),
          expected: "'$1.31B total raised' + FUNDING_UNFORMATTED_INTEGER",
          actual: `'${rep.hygiene.cleanFunding}', codes=[${rep.violations.map((v) => v.code).join(",")}]`,
        };
      },
    },
    {
      id: "CH-08",
      category: "company_hygiene",
      name: "'www.polarise.eu' -> 'Polarise' (rewrite_and_pass) & 'AccuWeather Careers' -> 'AccuWeather'",
      sourceRef: "/jobs/new-grad#effc35dd & /new-job (AccuWeather Careers)",
      run: () => {
        const rPol = evaluateJobGate(getAuditJob("effc35dd"));
        const rAccu = evaluateJobGate(getAuditJob("accuweather-new-job-01"));
        return {
          passed:
            rPol.hygiene.cleanCompanyName === "Polarise" &&
            rPol.verdict === "rewrite_and_pass" &&
            rAccu.hygiene.cleanCompanyName === "AccuWeather" &&
            rAccu.violations.some((v) => v.code === "COMPANY_CAREERS_SUFFIX"),
          expected: "Polarise (rewrite_and_pass) + AccuWeather (COMPANY_CAREERS_SUFFIX)",
          actual: `Polarise='${rPol.hygiene.cleanCompanyName}'(${rPol.verdict}), Accu='${rAccu.hygiene.cleanCompanyName}'(${rAccu.verdict})`,
        };
      },
    },
    {
      id: "CH-09",
      category: "company_hygiene",
      name: "AIOS duplicate 'at AIOS' & salary clutter stripped from title (rewrite_and_pass)",
      sourceRef: "/new-job (AIOS)",
      run: () => {
        const rep = evaluateJobGate(getAuditJob("aios-new-job-01"));
        return {
          passed:
            rep.hygiene.cleanTitle === "Head of Lifecycle" &&
            rep.verdict === "rewrite_and_pass" &&
            rep.violations.some((v) => v.code === "TITLE_DUPLICATE_COMPANY"),
          expected: "cleanTitle='Head of Lifecycle', verdict=rewrite_and_pass",
          actual: `cleanTitle='${rep.hygiene.cleanTitle}', verdict=${rep.verdict}`,
        };
      },
    },
    {
      id: "CH-10",
      category: "company_hygiene",
      name: "[True Negative] Clean remote startup cohort (6 startups incl. Matcha.fm) all pass 100%",
      sourceRef: "Statusphere, vCluster, Andesite, Escape, ScaleOps, Matcha.fm",
      run: () => {
        const ids = [
          "statusphere-new-job-01",
          "vcluster-new-job-01",
          "andesite-new-job-01",
          "escape-new-job-01",
          "scaleops-co-01",
          "matcha-fse-01",
        ];
        const verdicts = ids.map((id) => ({ id, rep: evaluateJobGate(getAuditJob(id)) }));
        const allPass = verdicts.every(
          ({ rep }) => rep.verdict === "pass" && rep.hygiene.isStartupEligible
        );
        return {
          passed: allPass,
          expected: "6/6 verdict=pass & isStartupEligible=true",
          actual: verdicts.map((v) => `${v.id}:${v.rep.verdict}`).join(", "),
        };
      },
    },

    // =======================================================================
    // 6. onboarding_and_ui (12 cases: 8 live chat prompts + benchmark + module 2811 + counters + India chip)
    // =======================================================================
    ...LIVE_CHAT_BENCHMARK.map((row, idx): CaseSpec => ({
      id: `OU-0${idx + 1}`,
      category: "onboarding_and_ui",
      name: `Onboarding prompt #${idx + 1}: ${row.label}`,
      sourceRef: "POST https://matcha.fm/api/open/chat (2026-12-21)",
      run: () => {
        const detail = extractOnboardingCoverage(row.prompt);
        const keys = ["role", "level", "salary", "country", "experience"] as const;
        const mismatches = keys.filter((k) => detail.covered[k] !== row.expectedCovered[k]);
        return {
          passed: mismatches.length === 0,
          expected: JSON.stringify(row.expectedCovered),
          actual: JSON.stringify(detail.covered),
        };
      },
    })),
    {
      id: "OU-09",
      category: "onboarding_and_ui",
      name: "Live /api/open/chat 8-prompt benchmark improves from 82.5% (33/40) to 100% (40/40)",
      sourceRef: "POST https://matcha.fm/api/open/chat benchmark (8 prompts x 5 fields)",
      run: () => {
        const bench = evaluateLiveChatBenchmark();
        return {
          passed:
            bench.totalFields === 40 &&
            bench.liveCorrect === 33 &&
            bench.liveAccuracyPct === 82.5 &&
            bench.fixedCorrect === 40 &&
            bench.fixedAccuracyPct === 100,
          expected: "live=33/40 (82.5%), fixed=40/40 (100%)",
          actual: `live=${bench.liveCorrect}/${bench.totalFields} (${bench.liveAccuracyPct}%), fixed=${bench.fixedCorrect}/${bench.totalFields} (${bench.fixedAccuracyPct}%)`,
        };
      },
    },
    {
      id: "OU-10",
      category: "onboarding_and_ui",
      name: "module 2811 multi-question m[u] preference label loss fixed by structured accumulator",
      sourceRef: "page-9df061a3607c3217.js (module 2811)",
      run: () => {
        const blob = buildFixedPreferencesBlob([
          {
            role: "user",
            content:
              "New grad AI or full-stack software engineer at an early-stage startup. Remote from Canada.",
          },
          {
            role: "assistant",
            content:
              "Cool, quick questions:\n\n- What level are you targeting? (e.g. junior, senior, lead)\n- What yearly pay are you targeting?",
          },
          {
            role: "user",
            content: "New grad / junior (0-2 years), targeting CAD 90k-140k.",
          },
        ]);
        return {
          passed:
            blob.missingLabelsInLegacy === 1 &&
            blob.fixedStructured.includes("Level + Salary: New grad / junior"),
          expected: "missingLabelsInLegacy=1, fixed includes 'Level + Salary:'",
          actual: `missingLabelsInLegacy=${blob.missingLabelsInLegacy}, hasLabel=${blob.fixedStructured.includes("Level + Salary:")}`,
        };
      },
    },
    {
      id: "OU-11",
      category: "onboarding_and_ui",
      name: "All 4 live /jobs/* '+N more' counters fix off-by-two overcount (+30->+28, +31->+29, +543->+541, +4->+2)",
      sourceRef: "All 4 audited /jobs/* directory pages",
      run: () => {
        const checks = LIVE_DIRECTORY_COUNTER_BUGS.map((row) => {
          const slug = row.route.replace(/^\/jobs\//, "").replace(/\/ca$/, "");
          const fixed = computeFixedDirectoryCounter(
            row.totalCount,
            row.unlockedCards,
            row.blurredCards,
            slug
          );
          return (
            fixed.livePlusMore === row.livePlusMore &&
            fixed.fixedPlusMore === row.fixedPlusMore &&
            fixed.offBy === 2
          );
        });
        return {
          passed: checks.every(Boolean),
          expected: "4/4 directory counters fixed with offBy=2",
          actual: `${checks.filter(Boolean).length}/${checks.length} matched`,
        };
      },
    },
    {
      id: "OU-12",
      category: "onboarding_and_ui",
      name: "All 4 live directory India region chips preserve role slug instead of /jobs/india",
      sourceRef: "All 4 audited /jobs/* directory pages",
      run: () => {
        const checks = LIVE_DIRECTORY_COUNTER_BUGS.map((row) => {
          const slug = row.route.replace(/^\/jobs\//, "").replace(/\/ca$/, "");
          const fixed = computeFixedDirectoryCounter(
            row.totalCount,
            row.unlockedCards,
            row.blurredCards,
            slug
          );
          return (
            fixed.liveIndiaHref === "/jobs/india" &&
            fixed.fixedIndiaHref === row.fixedIndiaHref
          );
        });
        return {
          passed: checks.every(Boolean),
          expected: "4/4 India chip URLs preserve /jobs/<role>/india",
          actual: `${checks.filter(Boolean).length}/${checks.length} matched`,
        };
      },
    },
  ];
}

export function runEvalSuite(): EvalSuiteSummary {
  const suiteStart = nowMs();
  const specs = buildEvalCases();

  const byCategory: Record<EvalCategory, { total: number; passed: number }> = {
    remote_work_auth: { total: 0, passed: 0 },
    seniority_new_grad: { total: 0, passed: 0 },
    role_and_ai_taxonomy: { total: 0, passed: 0 },
    deduplication: { total: 0, passed: 0 },
    company_hygiene: { total: 0, passed: 0 },
    onboarding_and_ui: { total: 0, passed: 0 },
  };

  const results: EvalCaseResult[] = [];
  let passed = 0;

  for (const spec of specs) {
    const t0 = nowMs();
    const outcome = spec.run();
    const durationMs = Number((nowMs() - t0).toFixed(3));

    byCategory[spec.category].total += 1;
    if (outcome.passed) {
      passed += 1;
      byCategory[spec.category].passed += 1;
    }

    results.push({
      id: spec.id,
      category: spec.category,
      name: spec.name,
      passed: outcome.passed,
      expected: outcome.expected,
      actual: outcome.actual,
      durationMs,
      sourceRef: spec.sourceRef,
    });
  }

  const total = results.length;
  const failed = total - passed;
  const passRatePct = total === 0 ? 0 : Number(((passed / total) * 100).toFixed(1));
  const totalDurationMs = Number((nowMs() - suiteStart).toFixed(3));

  return {
    total,
    passed,
    failed,
    passRatePct,
    totalDurationMs,
    byCategory,
    results,
  };
}
