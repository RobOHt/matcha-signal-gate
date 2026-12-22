export type MatchaSurface =
  | "new-job"
  | "full-stack-ca"
  | "new-grad"
  | "ai-ca"
  | "junior-full-stack"
  | "companies";

export type ViolationSeverity = "block" | "quarantine" | "rewrite" | "warn";

export type ViolationCategory =
  | "remote_contradiction"
  | "work_auth_contradiction"
  | "seniority_mismatch"
  | "role_taxonomy_leak"
  | "ai_gig_pollution"
  | "talent_network"
  | "company_stage_leak"
  | "company_hygiene"
  | "duplicate_cluster";

export interface EvidenceSpan {
  start: number;
  end: number;
  text: string;
  field: "title" | "summary" | "description" | "funding" | "companyName" | "companyBlurb";
}

export interface Violation {
  code: string;
  category: ViolationCategory;
  severity: ViolationSeverity;
  message: string;
  evidence?: EvidenceSpan;
  fixSuggestion: string;
}

export interface RawJobPosting {
  id: string;
  matchaUrl: string;
  applyUrl?: string;
  surface: MatchaSurface;
  company: string;
  companyBlurb?: string;
  companyEmployees?: number | null;
  fundingRaw?: string | null;
  title: string;
  claimedRegions: string[];
  claimedDirectory?: "full-stack-engineer" | "new-grad" | "ai" | "junior-full-stack" | "featured";
  salaryRaw?: string | null;
  employmentType?: "FULL TIME" | "CONTRACTOR" | "INTERN" | string;
  monthsOfExperience?: number | null;
  summary: string;
  description: string;
  skillsExtracted?: string[];
  postedLabel?: string;
  isLiveAuditRow?: boolean;
}

export interface CompanyHygieneResult {
  cleanCompanyName: string;
  cleanTitle: string;
  cleanFunding: string | null;
  cleanBlurb: string | null;
  stageClass: "startup" | "scaleup" | "public_or_pe" | "unknown";
  isStartupEligible: boolean;
}

export type GateVerdict = "pass" | "rewrite_and_pass" | "quarantine" | "reject";

export interface GateReport {
  jobId: string;
  verdict: GateVerdict;
  score: number; // 0-100 signal quality score
  violations: Violation[];
  hygiene: CompanyHygieneResult;
  normalizedRegions: string[];
  blockedDirectories: string[];
  latencyMs: number;
}

export interface CanonicalCluster {
  clusterId: string;
  canonicalKey: string;
  company: string;
  canonicalTitle: string;
  primaryJob: RawJobPosting;
  duplicates: RawJobPosting[];
  mergedRegions: string[];
  mergedSalaries: string[];
  applyUrls: string[];
  matchReason: string;
  similarityScore: number; // 0-1
  crossLanguage: boolean;
}

export interface DedupeResult {
  inputCount: number;
  canonicalCount: number;
  collapsedCount: number;
  duplicateRatePct: number;
  clusters: CanonicalCluster[];
}

export interface PairwiseDedupeCheck {
  isDuplicate: boolean;
  similarityScore: number;
  titleSimilarity: number;
  bodyShingleJaccard: number;
  sameCompany: boolean;
  crossLanguageMatch: boolean;
  canonicalTitleA: string;
  canonicalTitleB: string;
  reason: string;
}

export interface OnboardingCoverage {
  role: boolean;
  level: boolean;
  salary: boolean;
  country: boolean;
  experience: boolean;
}

export interface OnboardingExtractionDetail {
  covered: OnboardingCoverage;
  extracted: {
    role: string[];
    level: string[];
    salary: string[];
    country: string[];
    experience: string[];
  };
  missingQuestions: string[];
  structuredPreferences: string;
  legacyBugNote?: string;
}

export interface LiveChatBenchmarkRow {
  id: string;
  label: string;
  prompt: string;
  isMatchaHomepagePlaceholder?: boolean;
  liveApiCovered: OnboardingCoverage;
  expectedCovered: OnboardingCoverage;
}

export interface SkillStatComparison {
  skill: string;
  beforePct: number;
  afterPct: number;
  deltaPct: number;
  isNoiseSkill: boolean;
}

export interface DirectoryCounterCheck {
  route: string;
  totalCount: number;
  renderedCards: number;
  unlockedCards: number;
  blurredCards: number;
  livePlusMore: number;
  fixedPlusMore: number;
  liveIndiaHref: string;
  fixedIndiaHref: string;
}

export type EvalCategory =
  | "remote_work_auth"
  | "seniority_new_grad"
  | "role_and_ai_taxonomy"
  | "deduplication"
  | "company_hygiene"
  | "onboarding_and_ui";

export interface EvalCaseResult {
  id: string;
  category: EvalCategory;
  name: string;
  passed: boolean;
  expected: string;
  actual: string;
  durationMs: number;
  sourceRef?: string;
}

export interface EvalSuiteSummary {
  total: number;
  passed: number;
  failed: number;
  passRatePct: number;
  totalDurationMs: number;
  byCategory: Record<EvalCategory, { total: number; passed: number }>;
  results: EvalCaseResult[];
}
