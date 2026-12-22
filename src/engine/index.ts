export {
  AUDIT_DATE,
  LIVE_AUDIT_JOBS,
  LIVE_NEW_JOB_PAGE1_STATS,
  LIVE_CHAT_BENCHMARK,
  LIVE_DIRECTORY_COUNTER_BUGS,
  SANDBOX_PRESETS,
  DEDUPE_TEST_PAIRS,
  LIVE_AI_CA_SKILLS_BEFORE,
  SQL_MIGRATION_SOURCE,
  ONBOARDING_PATCH_DIFF,
} from "../data/liveAuditSnapshot";

export {
  evaluateJobGate,
  sanitizeCompanyHygiene,
  evaluateSurfaceBatch,
} from "./contradictionGate";

export {
  deduplicatePostings,
  comparePostingPair,
  canonicalizeTitle,
  canonicalizeCompany,
  canonicalizeAtsUrl,
} from "./deduplicator";

export {
  extractOnboardingCoverage,
  buildFixedPreferencesBlob,
  evaluateLiveChatBenchmark,
} from "./onboardingClassifier";

export {
  computeAiSkillsBeforeAfter,
  computeFixedDirectoryCounter,
} from "./skillsImpact";

export { runEvalSuite } from "./evalHarness";

export type {
  MatchaSurface,
  ViolationSeverity,
  ViolationCategory,
  EvidenceSpan,
  Violation,
  RawJobPosting,
  CompanyHygieneResult,
  GateVerdict,
  GateReport,
  CanonicalCluster,
  DedupeResult,
  PairwiseDedupeCheck,
  OnboardingCoverage,
  OnboardingExtractionDetail,
  LiveChatBenchmarkRow,
  SkillStatComparison,
  DirectoryCounterCheck,
  EvalCategory,
  EvalCaseResult,
  EvalSuiteSummary,
} from "../types";
