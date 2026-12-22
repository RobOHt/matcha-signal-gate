import type {
  CompanyHygieneResult,
  EvidenceSpan,
  GateReport,
  GateVerdict,
  RawJobPosting,
  Violation,
  ViolationCategory,
  ViolationSeverity,
} from "../types";

function nowMs(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function findSpan(
  text: string,
  pattern: RegExp,
  field: EvidenceSpan["field"]
): EvidenceSpan | undefined {
  const match = pattern.exec(text);
  if (!match || match.index === undefined) return undefined;
  return {
    start: match.index,
    end: match.index + match[0].length,
    text: match[0],
    field,
  };
}

function isNegatedAt(text: string, index: number): boolean {
  const prefix = text.slice(Math.max(0, index - 24), index).toLowerCase();
  return /\b(?:no|not|never|zero|0|without|non[-\s]?)\s*$/.test(prefix);
}

const RAW_URL_COMPANY_RE = /^(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+)\.(?:eu|com|io|ai|co|dev|org|net|app|xyz)(?:\/.*)?$/i;
const CAREERS_SUFFIX_RE = /\s+(?:careers|jobs|hiring|recruiting|talent)$/i;
const LLM_FAILURE_BLURB_PATTERNS: RegExp[] = [
  /corporate content didn't resemble/i,
  /didn't resemble .+'s style/i,
  /as an ai(?: language)? model/i,
  /i cannot (?:generate|provide|write|access)/i,
  /unable to (?:summarize|describe|generate|find)/i,
  /error generating/i,
  /\[insert [^\]]+\]/i,
  /no description available/i,
];

const PUBLIC_OR_PE_FUNDING_RE =
  /\b(?:public\s+company|nyse\s*:|nasdaq\s*:|etr\s*:|post-?ipo|private\s+equity|pe-?backed|acquisition\s+by)\b/i;

const STARTUP_FUNDING_RE =
  /\b(?:pre-?seed|seed|series\s+[abc]|bootstrapped|yc\b|y\s+combinator|angel|growth)\b/i;

function formatCompactDollars(rawNumberStr: string): string {
  const numeric = Number(rawNumberStr.replace(/,/g, ""));
  if (!Number.isFinite(numeric)) return `$${rawNumberStr}`;
  if (numeric >= 1_000_000_000) {
    const val = (numeric / 1_000_000_000).toFixed(2).replace(/\.00$/, "");
    return `$${val}B`;
  }
  if (numeric >= 1_000_000) {
    const val = (numeric / 1_000_000).toFixed(2).replace(/\.00$/, "");
    return `$${val}M`;
  }
  return `$${numeric.toLocaleString("en-US")}`;
}

function cleanFundingString(fundingRaw?: string | null): string | null {
  if (!fundingRaw || !fundingRaw.trim()) return null;
  let cleaned = fundingRaw.trim().replace(/\s+/g, " ");

  // Collapse duplicate "raised raised"
  cleaned = cleaned.replace(/\braised\s+raised\b/gi, "raised");

  // Format unformatted raw 7+ digit dollar integers (e.g. "$1,307,887,955 total raised")
  cleaned = cleaned.replace(/\$([0-9]{1,3}(?:,[0-9]{3}){2,}|[0-9]{7,})/g, (_, digits: string) =>
    formatCompactDollars(digits)
  );

  // Round over-precise decimals like "$1.8115B" -> "$1.81B"
  cleaned = cleaned.replace(/\$(\d+\.\d{3,})([MBK]\+?)/gi, (_, num: string, unit: string) => {
    const rounded = Number(num).toFixed(2).replace(/0$/, "").replace(/\.$/, "");
    return `$${rounded}${unit.toUpperCase()}`;
  });

  // Clean awkward "... public company (NYSE: IOT) raised"
  if (/\bpublic\s+company\b/i.test(cleaned)) {
    const tickerMatch = /\(((?:NYSE|NASDAQ|ETR):\s*[A-Z0-9.-]+)\)/i.exec(cleaned);
    const amountMatch = /(\$[0-9.]+[MBK]\+?)/i.exec(cleaned);
    if (tickerMatch && amountMatch) {
      cleaned = `${amountMatch[1]} (Public: ${tickerMatch[1]})`;
    } else if (tickerMatch) {
      cleaned = `Public company (${tickerMatch[1]})`;
    } else {
      cleaned = cleaned.replace(/\s+raised$/i, "");
    }
  } else if (/\bpost-?ipo\s+debt\s+raised\b/i.test(cleaned)) {
    cleaned = cleaned.replace(/\s+raised$/i, "");
  } else if (/\bprivate\s+equity\s+acquisition\s+by\s+(.+?)\s+raised$/i.test(cleaned)) {
    cleaned = cleaned.replace(
      /\bprivate\s+equity\s+acquisition\s+by\s+(.+?)\s+raised$/i,
      "Private equity acquisition ($1)"
    );
  } else if (/\bprivate\s+equity\b/i.test(cleaned) && /\braised$/i.test(cleaned)) {
    cleaned = cleaned
      .replace(/\s*\(plus\s+prior\s+venture\/post-?ipo\s+funding\)/i, "")
      .replace(/\s+raised$/i, "");
  } else if (/\btotal\s+funding\s+raised$/i.test(cleaned)) {
    cleaned = cleaned.replace(/\btotal\s+funding\s+raised$/i, "total funding");
  }

  return cleaned.trim();
}

function cleanCompanyName(raw: string): string {
  const trimmed = raw.trim().replace(/\s+/g, " ");
  const urlMatch = RAW_URL_COMPANY_RE.exec(trimmed);
  if (urlMatch) {
    const stem = urlMatch[1];
    return stem.charAt(0).toUpperCase() + stem.slice(1);
  }
  if (CAREERS_SUFFIX_RE.test(trimmed)) {
    return trimmed.replace(CAREERS_SUFFIX_RE, "").trim();
  }
  return trimmed;
}

function cleanJobTitle(title: string, companyClean: string): string {
  let cleaned = title.trim().replace(/\s+/g, " ");
  const escapedCompany = escapeRegex(companyClean);
  const atCompanyRe = new RegExp(`\\bat\\s+${escapedCompany}\\b`, "gi");
  const matches = cleaned.match(atCompanyRe);

  if (matches && matches.length >= 2) {
    // Strip trailing "at <Company>" and embedded remote/comp suffix (e.g. AIOS bug)
    cleaned = cleaned
      .replace(new RegExp(`\\s+at\\s+${escapedCompany}\\s*$`, "i"), "")
      .replace(/\s*[—–-]\s*Remote,\s*\$[\d.,$kKmM–-]+\/yr.*$/i, "")
      .replace(new RegExp(`\\s+at\\s+${escapedCompany}\\s*$`, "i"), "")
      .trim();
  }

  return cleaned;
}

export function sanitizeCompanyHygiene(
  company: string,
  title: string,
  fundingRaw?: string | null,
  blurb?: string | null,
  employees?: number | null
): CompanyHygieneResult {
  const cleanName = cleanCompanyName(company);
  const cleanTitle = cleanJobTitle(title, cleanName);
  const cleanFunding = cleanFundingString(fundingRaw);

  let cleanBlurb: string | null = blurb ? blurb.trim() : null;
  if (cleanBlurb && LLM_FAILURE_BLURB_PATTERNS.some((re) => re.test(cleanBlurb!))) {
    cleanBlurb = null;
  }

  const fundingText = fundingRaw ?? "";
  let stageClass: CompanyHygieneResult["stageClass"] = "unknown";

  if (
    PUBLIC_OR_PE_FUNDING_RE.test(fundingText) ||
    (typeof employees === "number" && employees >= 2000)
  ) {
    stageClass = "public_or_pe";
  } else if (typeof employees === "number" && employees >= 500) {
    stageClass = "scaleup";
  } else if (
    (typeof employees === "number" && employees > 0 && employees < 500) ||
    STARTUP_FUNDING_RE.test(fundingText)
  ) {
    stageClass = "startup";
  }

  return {
    cleanCompanyName: cleanName,
    cleanTitle,
    cleanFunding,
    cleanBlurb,
    stageClass,
    isStartupEligible: stageClass === "startup" || stageClass === "unknown",
  };
}

// =========================================================================
// Remote, Work Auth, Geography, Seniority, Role & AI Taxonomy Detectors
// =========================================================================

const REMOTE_CONTRADICTION_PATTERNS: Array<{ code: string; regex: RegExp; reason: string }> = [
  {
    code: "REMOTE_HYBRID_MANDATE",
    regex:
      /\bhybrid\b[^.;\n]{0,50}(?:\d\s*[–-]\s*\d|\d)\s*days?(?:\s*\/\s*|\s+per\s+|\s+a\s+)(?:week|wk)\b/i,
    reason: "Posting claims remote while requiring hybrid weekly office attendance.",
  },
  {
    code: "REMOTE_IN_OFFICE_DAYS",
    regex:
      /\b(?:\d\s*[–-]\s*\d|\d)\s*days?(?:\s*\/\s*|\s+per\s+|\s+a\s+)(?:week|wk)?\s+(?:in[\s-]?office|on[\s-]?site|in\s+our\s+office)\b/i,
    reason: "Posting buries mandatory weekly in-office attendance inside a remote listing.",
  },
  {
    code: "REMOTE_HUB_RADIUS",
    regex: /\bwithin\s+\d+\s*(?:miles?|km)\s+of\b[^.;\n]{0,80}/i,
    reason: "Posting requires living within a fixed commuter radius of physical office hubs.",
  },
  {
    code: "REMOTE_COLOCATED_HUB",
    regex: /\b(?:remote\s+co-located|anchored\s+in\s+(?:our\s+)?hubs?|commutable\s+to\s+(?:our\s+)?(?:office|hub))\b/i,
    reason: "Posting is a co-located hub role rather than truly remote.",
  },
  {
    code: "REMOTE_ONSITE_MANDATORY",
    regex: /\b(?:in[\s-]?office|on[\s-]?site)\s+(?:required|mandatory|only)\b/i,
    reason: "Posting explicitly requires on-site/in-office presence.",
  },
];

const US_ONLY_WORK_AUTH_PATTERNS: RegExp[] = [
  /\bUS\s+citizen(?:s)?(?:\s*\/\s*|\s+or\s+)(?:visa|green\s*card|permanent\s+resident)\s+only\b/i,
  /\b(?:US|U\.S\.|United\s+States)\s+(?:work\s+)?authorization\s+(?:only|required)\b/i,
  /\b(?:authorized|eligible)\s+to\s+work\s+in\s+the\s+(?:US|U\.S\.|United\s+States)\s+only\b/i,
  /\b(?:US|U\.S\.|United\s+States)\s+only\b(?!\s+roles?\))/i,
];

const MULTI_COUNTRY_AUTH_RE =
  /\bauthorized\s+to\s+work\s+in\s+(?:the\s+)?(?:us|u\.s\.|united\s+states)\s+(?:or|and)\s+(?:canada|uk|eu|europe)\b/i;

const KNOWN_COUNTRIES: Array<{ canonical: string; regex: RegExp }> = [
  { canonical: "Germany", regex: /\bgermany\b/i },
  { canonical: "Netherlands", regex: /\b(?:the\s+)?netherlands\b/i },
  { canonical: "United Kingdom", regex: /\b(?:uk|united\s+kingdom)\b/i },
  { canonical: "France", regex: /\bfrance\b/i },
  { canonical: "Canada", regex: /\bcanada\b/i },
  { canonical: "Spain", regex: /\bspain\b/i },
  { canonical: "Portugal", regex: /\bportugal\b/i },
  { canonical: "Brazil", regex: /\bbrazil\b/i },
  { canonical: "India", regex: /\bindia\b/i },
];

const NON_US_REGION_RE =
  /\b(canada|ca|worldwide|global|europe|eu|uk|united\s+kingdom|asia-pacific|apac|latam|latin\s+america|emea|india|brazil|spain|portugal|germany|france|netherlands|mea)\b/i;

const SENIOR_TITLE_RE =
  /\b(principal|staff|distinguished|fellow|director|vp|vice\s+president|head\s+of|chief|architect|expert\s*\(staff\)|senior|sr\.?|lead)\b/i;

const FULL_STACK_NON_ENG_TITLE_RE =
  /\bfull[\s-]?stack\s+(?:marketer|marketing|growth|designer|recruiter|sales|writer|analyst|accountant)\b/i;

const NON_ENG_ANALYTICS_TITLE_RE =
  /\b(?:analytics\s+lead|merchant\s+pricing|pricing\s+analyst|financial\s+analyst|growth\s+marketer|seo\s+specialist|media\s+buyer|sales\s+development|business\s+development|account\s+executive)\b/i;

const SOFTWARE_ENG_TITLE_RE =
  /\b(?:engineer|developer|swe|programmer|architect|devops|sre)\b/i;

const AI_GIG_TITLE_RE =
  /\b(?:ai\s+research\s+contributor|ai\s+data\s+trainer|ai\s+tutor|data\s+annotator|rlhf\s+contributor|prompt\s+writer|eval(?:uation)?\s+contributor)\b/i;

const AI_GIG_BODY_RE =
  /\b(?:grading\s+rubrics?|scoring\s+rubrics?|evaluate\s+ai\s+outputs?|evaluate\s+ai\s+model\s+responses?|domain\s+expert\s+contributor|data\s+annotation|prompt\s+tasks?)\b/i;

const TALENT_NETWORK_RE =
  /\b(?:vc\s+backed\s+startups|portfolio\s+talent\s+network|talent\s+network|submit\s+once\s+to\s+\d+\+?\s+startups)\b/i;

function extractMinYearsMentioned(
  text: string,
  field: "summary" | "description"
): { minYears: number; span: EvidenceSpan } | null {
  const regex =
    /\b(\d{1,2})\s*(?:[–-]\s*\d{1,2})?\s*\+?\s*(?:years?|yrs?)(?:\s+of)?(?:\s+[a-z0-9/+,-]+){0,5}\s+experience\b|\b(\d{1,2})\s*(?:[–-]\s*\d{1,2})?\+\s*(?:years?|yrs?)\b/gi;
  let best: { minYears: number; span: EvidenceSpan } | null = null;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const rawNum = match[1] ?? match[2];
    const minYears = Number.parseInt(rawNum, 10);
    if (!Number.isFinite(minYears)) continue;
    if (!best || minYears > best.minYears) {
      best = {
        minYears,
        span: {
          start: match.index,
          end: match.index + match[0].length,
          text: match[0],
          field,
        },
      };
    }
  }
  return best;
}

function detectTitleVsBodyCountryConflict(
  job: RawJobPosting
): { titleCountry: string; bodyCountry: string; span: EvidenceSpan } | null {
  let titleCountry: string | null = null;
  for (const country of KNOWN_COUNTRIES) {
    if (country.regex.test(job.title)) {
      titleCountry = country.canonical;
      break;
    }
  }
  if (!titleCountry) return null;

  const anchorRe =
    /\b(?:located\s+in|based\s+in|must\s+reside\s+in|residing\s+in)\s+(?:the\s+)?([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/g;
  const fields: Array<{ field: "summary" | "description"; text: string }> = [
    { field: "summary", text: job.summary },
    { field: "description", text: job.description },
  ];

  for (const { field, text } of fields) {
    anchorRe.lastIndex = 0;
    const match = anchorRe.exec(text);
    if (!match) continue;
    const candidate = match[1];
    for (const country of KNOWN_COUNTRIES) {
      if (country.regex.test(candidate) && country.canonical !== titleCountry) {
        return {
          titleCountry,
          bodyCountry: country.canonical,
          span: {
            start: match.index,
            end: match.index + match[0].length,
            text: match[0],
            field,
          },
        };
      }
    }
  }

  return null;
}

function computeVerdict(violations: Violation[]): GateVerdict {
  if (violations.some((v) => v.severity === "block")) return "reject";
  if (violations.some((v) => v.severity === "quarantine")) return "quarantine";
  if (violations.some((v) => v.severity === "rewrite")) return "rewrite_and_pass";
  return "pass";
}

function computeScore(violations: Violation[]): number {
  const penaltyBySeverity: Record<ViolationSeverity, number> = {
    block: 40,
    quarantine: 25,
    rewrite: 10,
    warn: 5,
  };
  let score = 100;
  for (const v of violations) {
    score -= penaltyBySeverity[v.severity];
  }
  return Math.max(0, Math.min(100, score));
}

export function evaluateJobGate(job: RawJobPosting): GateReport {
  const startMs = nowMs();
  const violations: Violation[] = [];
  const blockedDirs = new Set<string>();
  let normalizedRegions = [...job.claimedRegions];

  const hygiene = sanitizeCompanyHygiene(
    job.company,
    job.title,
    job.fundingRaw,
    job.companyBlurb,
    job.companyEmployees
  );

  // -----------------------------------------------------------------------
  // 1. Remote / Hybrid / Commuter-Radius Contradictions
  // -----------------------------------------------------------------------
  const textFields: Array<{ field: "summary" | "description"; text: string }> = [
    { field: "summary", text: job.summary },
    { field: "description", text: job.description },
  ];

  let foundRemoteContradiction = false;
  for (const rule of REMOTE_CONTRADICTION_PATTERNS) {
    if (foundRemoteContradiction) break;
    for (const { field, text } of textFields) {
      const span = findSpan(text, rule.regex, field);
      if (span && !isNegatedAt(text, span.start)) {
        violations.push({
          code: rule.code,
          category: "remote_contradiction",
          severity: "block",
          message: `${rule.reason} Matched: "${span.text}".`,
          evidence: span,
          fixSuggestion:
            "Reject from fully-remote directories or reclassify as Hybrid / Hub-Anchored.",
        });
        blockedDirs.add("remote");
        if (job.claimedDirectory) blockedDirs.add(job.claimedDirectory);
        foundRemoteContradiction = true;
        break;
      }
    }
  }

  // Title vs Body Geography Contradiction (e.g., Grafana Labs Germany title vs Netherlands body)
  const geoConflict = detectTitleVsBodyCountryConflict(job);
  if (geoConflict) {
    violations.push({
      code: "GEO_TITLE_BODY_CONFLICT",
      category: "remote_contradiction",
      severity: "quarantine",
      message: `Title claims ${geoConflict.titleCountry} while ${geoConflict.span.field} specifies "${geoConflict.span.text}" (${geoConflict.bodyCountry}).`,
      evidence: geoConflict.span,
      fixSuggestion: `Quarantine geo metadata and reconcile country eligibility (${geoConflict.titleCountry} vs ${geoConflict.bodyCountry}).`,
    });
    normalizedRegions = [geoConflict.bodyCountry];
  }

  // -----------------------------------------------------------------------
  // 2. Work-Authorization Contradiction (US-only leaked onto non-US boards)
  // -----------------------------------------------------------------------
  const claimsNonUs = job.claimedRegions.some((r) => NON_US_REGION_RE.test(r));
  if (claimsNonUs) {
    let authSpan: EvidenceSpan | undefined;
    for (const { field, text } of textFields) {
      if (MULTI_COUNTRY_AUTH_RE.test(text)) continue;
      for (const re of US_ONLY_WORK_AUTH_PATTERNS) {
        const span = findSpan(text, re, field);
        if (span && !isNegatedAt(text, span.start)) {
          authSpan = span;
          break;
        }
      }
      if (authSpan) break;
    }

    if (authSpan) {
      violations.push({
        code: "WORK_AUTH_US_ONLY_LEAK",
        category: "work_auth_contradiction",
        severity: "block",
        message: `Listing requires US work authorization ("${authSpan.text}") but claims non-US regions [${job.claimedRegions.join(", ")}].`,
        evidence: authSpan,
        fixSuggestion:
          "Strip non-US regions to ['United States'] and block from Canada / Worldwide / APAC directories.",
      });
      normalizedRegions = ["United States"];
      blockedDirs.add("ca");
      blockedDirs.add("worldwide");
      blockedDirs.add("apac");
    }
  }

  // -----------------------------------------------------------------------
  // 3. Seniority Enforcement on /jobs/new-grad and /jobs/full-stack-engineer/junior
  // -----------------------------------------------------------------------
  const isNewGradTarget =
    job.claimedDirectory === "new-grad" || job.surface === "new-grad";
  const isJuniorTarget =
    job.claimedDirectory === "junior-full-stack" || job.surface === "junior-full-stack";

  if (isNewGradTarget || isJuniorTarget) {
    const maxMonths = isNewGradTarget ? 24 : 36;
    const maxTextYears = isNewGradTarget ? 3 : 4;
    const targetLabel = isNewGradTarget ? "new-grad" : "junior-full-stack";

    if (
      typeof job.monthsOfExperience === "number" &&
      job.monthsOfExperience > maxMonths
    ) {
      const span =
        findSpan(job.summary, /\d+\s*(?:[–-]\s*\d+)?\+?\s*(?:years?|yrs?)/i, "summary") ??
        findSpan(job.title, SENIOR_TITLE_RE, "title");
      violations.push({
        code: isNewGradTarget
          ? "NEW_GRAD_STRUCTURED_YOE_EXCEEDED"
          : "JUNIOR_STRUCTURED_YOE_EXCEEDED",
        category: "seniority_mismatch",
        severity: "block",
        message: `Structured monthsOfExperience=${job.monthsOfExperience} exceeds ${targetLabel} cap (${maxMonths} months).`,
        evidence: span,
        fixSuggestion: `Block from /jobs/${targetLabel} using structured monthsOfExperience <= ${maxMonths} check.`,
      });
      blockedDirs.add(targetLabel);
    } else {
      const yoeFromSummary = extractMinYearsMentioned(job.summary, "summary");
      const yoeFromDesc = extractMinYearsMentioned(job.description, "description");
      const highestYoe =
        yoeFromSummary && yoeFromDesc
          ? yoeFromSummary.minYears >= yoeFromDesc.minYears
            ? yoeFromSummary
            : yoeFromDesc
          : yoeFromSummary ?? yoeFromDesc;

      if (highestYoe && highestYoe.minYears >= maxTextYears) {
        violations.push({
          code: isNewGradTarget
            ? "NEW_GRAD_TEXT_YOE_EXCEEDED"
            : "JUNIOR_TEXT_YOE_EXCEEDED",
          category: "seniority_mismatch",
          severity: "block",
          message: `Posting requires ${highestYoe.minYears}+ years of experience ("${highestYoe.span.text}"), ineligible for /jobs/${targetLabel}.`,
          evidence: highestYoe.span,
          fixSuggestion: `Block from /jobs/${targetLabel} and route to mid/senior tier.`,
        });
        blockedDirs.add(targetLabel);
      }
    }

    const seniorTitleSpan = findSpan(job.title, SENIOR_TITLE_RE, "title");
    if (seniorTitleSpan) {
      violations.push({
        code: "SENIOR_TITLE_ON_ENTRY_BOARD",
        category: "seniority_mismatch",
        severity: "block",
        message: `Title contains senior/leadership rank ("${seniorTitleSpan.text}") on /jobs/${targetLabel}.`,
        evidence: seniorTitleSpan,
        fixSuggestion: `Exclude Senior/Staff/Principal/Architect titles from /jobs/${targetLabel}.`,
      });
      blockedDirs.add(targetLabel);
    }
  }

  // -----------------------------------------------------------------------
  // 4. Role Taxonomy Substring Leaks (/jobs/full-stack-engineer/*)
  // -----------------------------------------------------------------------
  const isFullStackTarget =
    job.claimedDirectory === "full-stack-engineer" ||
    job.claimedDirectory === "junior-full-stack" ||
    job.surface === "full-stack-ca" ||
    job.surface === "junior-full-stack";

  if (isFullStackTarget) {
    const nonEngFullStack = findSpan(job.title, FULL_STACK_NON_ENG_TITLE_RE, "title");
    const nonEngAnalytics =
      !SOFTWARE_ENG_TITLE_RE.test(job.title)
        ? findSpan(job.title, NON_ENG_ANALYTICS_TITLE_RE, "title")
        : undefined;
    const taxSpan = nonEngFullStack ?? nonEngAnalytics;

    if (taxSpan) {
      violations.push({
        code: "ROLE_SUBSTRING_LEAK",
        category: "role_taxonomy_leak",
        severity: "block",
        message: `Non-engineering role ("${taxSpan.text}") hijacked substring "Full Stack" into Software Engineering directory.`,
        evidence: taxSpan,
        fixSuggestion:
          "Require verified software-engineering taxonomy classification instead of substring matching on 'Full Stack'.",
      });
      blockedDirs.add("full-stack-engineer");
    }
  }

  // -----------------------------------------------------------------------
  // 5. AI Data-Annotation / SME Contractor Gig Pollution (/jobs/ai/*)
  // -----------------------------------------------------------------------
  const aiGigTitleSpan = findSpan(job.title, AI_GIG_TITLE_RE, "title");
  const aiGigBodySpan =
    job.employmentType === "CONTRACTOR" && !/\b(?:ai|ml|machine\s+learning|software)\s+engineer\b/i.test(job.title)
      ? findSpan(job.summary, AI_GIG_BODY_RE, "summary") ??
        findSpan(job.description, AI_GIG_BODY_RE, "description")
      : undefined;

  if (aiGigTitleSpan || aiGigBodySpan) {
    const span = aiGigTitleSpan ?? aiGigBodySpan!;
    violations.push({
      code: "AI_GIG_ANNOTATION_POLLUTION",
      category: "ai_gig_pollution",
      severity: "block",
      message: `Domain-expert AI annotation/rubric gig ("${span.text}") pollutes technical AI engineering directory & skills table.`,
      evidence: span,
      fixSuggestion:
        "Quarantine/exclude non-engineering AI contributor gigs from /jobs/ai/* and weekly engineering skills aggregates.",
    });
    blockedDirs.add("ai");
  }

  // -----------------------------------------------------------------------
  // 6. VC Portfolio Talent Network Aggregators
  // -----------------------------------------------------------------------
  const talentSpan =
    findSpan(job.company, TALENT_NETWORK_RE, "companyName") ??
    findSpan(job.title, TALENT_NETWORK_RE, "title") ??
    findSpan(job.summary, TALENT_NETWORK_RE, "summary") ??
    findSpan(job.description, TALENT_NETWORK_RE, "description");

  if (talentSpan) {
    violations.push({
      code: "VC_TALENT_NETWORK_AGGREGATOR",
      category: "talent_network",
      severity: "quarantine",
      message: `VC portfolio talent network listing ("${talentSpan.text}") is an aggregator rather than a direct company opening.`,
      evidence: talentSpan,
      fixSuggestion:
        "Tag as talent-network aggregator and exclude from direct startup role feeds.",
    });
    blockedDirs.add("direct-startup-roles");
  }

  // -----------------------------------------------------------------------
  // 7. Company Stage & Headcount Leaks (500+ employees / Public / PE)
  // -----------------------------------------------------------------------
  if (hygiene.stageClass === "public_or_pe") {
    const fundingSpan = job.fundingRaw
      ? findSpan(job.fundingRaw, PUBLIC_OR_PE_FUNDING_RE, "funding")
      : undefined;
    violations.push({
      code: "COMPANY_PUBLIC_OR_PE",
      category: "company_stage_leak",
      severity: "quarantine",
      message: `${hygiene.cleanCompanyName} is a public or PE-owned enterprise${
        typeof job.companyEmployees === "number"
          ? ` (${job.companyEmployees.toLocaleString("en-US")} employees)`
          : ""
      }, violating Matcha's startup-only positioning.`,
      evidence: fundingSpan ?? {
        start: 0,
        end: job.company.length,
        text: job.company,
        field: "companyName",
      },
      fixSuggestion:
        "Quarantine from 'hand-picked remote startups' feeds or move to an explicit Enterprise tier.",
    });
    blockedDirs.add("startup-only");
  } else if (hygiene.stageClass === "scaleup") {
    violations.push({
      code: "COMPANY_OVER_500_HEADCOUNT",
      category: "company_stage_leak",
      severity: "quarantine",
      message: `${hygiene.cleanCompanyName} has ${job.companyEmployees?.toLocaleString("en-US")} employees (>= 500 startup threshold).`,
      evidence: {
        start: 0,
        end: job.company.length,
        text: job.company,
        field: "companyName",
      },
      fixSuggestion:
        "Apply consistent <500 employee startup gate or surface an explicit company-size filter.",
    });
    blockedDirs.add("startup-only");
  }

  // -----------------------------------------------------------------------
  // 8. Company / Title / Funding / Blurb Hygiene Rewrites
  // -----------------------------------------------------------------------
  if (RAW_URL_COMPANY_RE.test(job.company.trim())) {
    violations.push({
      code: "COMPANY_RAW_URL_NAME",
      category: "company_hygiene",
      severity: "rewrite",
      message: `Raw URL used as company name ("${job.company}"); rewritten to "${hygiene.cleanCompanyName}".`,
      evidence: {
        start: 0,
        end: job.company.length,
        text: job.company,
        field: "companyName",
      },
      fixSuggestion: `Normalize company display name to "${hygiene.cleanCompanyName}".`,
    });
  } else if (CAREERS_SUFFIX_RE.test(job.company.trim())) {
    const span = findSpan(job.company, CAREERS_SUFFIX_RE, "companyName");
    violations.push({
      code: "COMPANY_CAREERS_SUFFIX",
      category: "company_hygiene",
      severity: "rewrite",
      message: `Recruiting suffix leaked into company name ("${job.company}"); rewritten to "${hygiene.cleanCompanyName}".`,
      evidence: span,
      fixSuggestion: `Strip recruiting suffix to "${hygiene.cleanCompanyName}".`,
    });
  }

  if (hygiene.cleanTitle !== job.title.trim().replace(/\s+/g, " ")) {
    const escapedCompany = escapeRegex(hygiene.cleanCompanyName);
    const span = findSpan(
      job.title,
      new RegExp(`at\\s+${escapedCompany}.*$`, "i"),
      "title"
    );
    violations.push({
      code: "TITLE_DUPLICATE_COMPANY",
      category: "company_hygiene",
      severity: "rewrite",
      message: `Job title contains duplicated company/comp clutter; rewritten to "${hygiene.cleanTitle}".`,
      evidence: span,
      fixSuggestion: `Normalize title to "${hygiene.cleanTitle}".`,
    });
  }

  if (job.fundingRaw && hygiene.cleanFunding && job.fundingRaw.trim() !== hygiene.cleanFunding) {
    let code = "FUNDING_STRING_MALFORMED";
    let msg = `Malformed funding badge ("${job.fundingRaw}") normalized to "${hygiene.cleanFunding}".`;
    let span: EvidenceSpan | undefined;

    if (/\braised\s+raised\b/i.test(job.fundingRaw) || /\b(?:post-?ipo|private\s+equity|public\s+company).*\braised$/i.test(job.fundingRaw)) {
      code = "FUNDING_DOUBLE_RAISED";
      span = findSpan(job.fundingRaw, /\braised\s+raised\b|\braised$/i, "funding");
      msg = `Redundant/double "raised" suffix in funding badge ("${job.fundingRaw}") -> "${hygiene.cleanFunding}".`;
    } else if (/\$\d+\.\d{3,}[MBK]/i.test(job.fundingRaw)) {
      code = "FUNDING_OVER_PRECISE_DECIMAL";
      span = findSpan(job.fundingRaw, /\$\d+\.\d{3,}[MBK]\+?/i, "funding");
      msg = `Unrounded decimal funding string ("${job.fundingRaw}") -> "${hygiene.cleanFunding}".`;
    } else if (/\$(?:[0-9]{1,3}(?:,[0-9]{3}){2,}|[0-9]{7,})/.test(job.fundingRaw)) {
      code = "FUNDING_UNFORMATTED_INTEGER";
      span = findSpan(job.fundingRaw, /\$(?:[0-9]{1,3}(?:,[0-9]{3}){2,}|[0-9]{7,})/, "funding");
      msg = `Unformatted raw integer funding ("${job.fundingRaw}") -> "${hygiene.cleanFunding}".`;
    }

    violations.push({
      code,
      category: "company_hygiene",
      severity: "rewrite",
      message: msg,
      evidence: span ?? {
        start: 0,
        end: job.fundingRaw.length,
        text: job.fundingRaw,
        field: "funding",
      },
      fixSuggestion: `Render canonical funding string "${hygiene.cleanFunding}".`,
    });
  }

  if (job.companyBlurb && hygiene.cleanBlurb === null) {
    const matchedPattern =
      LLM_FAILURE_BLURB_PATTERNS.find((re) => re.test(job.companyBlurb!)) ??
      /.+/;
    const span = findSpan(job.companyBlurb, matchedPattern, "companyBlurb");
    violations.push({
      code: "BLURB_LLM_FAILURE",
      category: "company_hygiene",
      severity: "rewrite",
      message: `Raw LLM generation failure published as company description: "${job.companyBlurb}".`,
      evidence: span,
      fixSuggestion:
        "Reject LLM meta-error blurbs at write time and fall back to verified website meta description.",
    });
  }

  const verdict = computeVerdict(violations);
  const score = computeScore(violations);
  const latencyMs = Number((nowMs() - startMs).toFixed(3));

  return {
    jobId: job.id,
    verdict,
    score,
    violations,
    hygiene,
    normalizedRegions,
    blockedDirectories: Array.from(blockedDirs),
    latencyMs,
  };
}

export function evaluateSurfaceBatch(jobs: RawJobPosting[]): {
  reports: GateReport[];
  passed: number;
  rewritten: number;
  quarantined: number;
  rejected: number;
  byCategory: Record<string, number>;
} {
  const reports = jobs.map((job) => evaluateJobGate(job));
  let passed = 0;
  let rewritten = 0;
  let quarantined = 0;
  let rejected = 0;
  const byCategory: Record<string, number> = {};

  for (const report of reports) {
    switch (report.verdict) {
      case "pass":
        passed += 1;
        break;
      case "rewrite_and_pass":
        rewritten += 1;
        break;
      case "quarantine":
        quarantined += 1;
        break;
      case "reject":
        rejected += 1;
        break;
    }
    for (const v of report.violations) {
      const cat: ViolationCategory = v.category;
      byCategory[cat] = (byCategory[cat] ?? 0) + 1;
    }
  }

  return {
    reports,
    passed,
    rewritten,
    quarantined,
    rejected,
    byCategory,
  };
}
