import { LIVE_CHAT_BENCHMARK } from "../data/liveAuditSnapshot";
import type {
  LiveChatBenchmarkRow,
  OnboardingCoverage,
  OnboardingExtractionDetail,
} from "../types";

const ROLE_PATTERNS: RegExp[] = [
  /\b(?:ai|ml|machine\s+learning)\s+(?:or\s+full[\s-]?stack\s+)?(?:software\s+)?engineer\b/gi,
  /\bfull[\s-]?stack\s+(?:software\s+)?(?:engineer|developer|dev)\b/gi,
  /\b(?:backend|back[\s-]?end|frontend|front[\s-]?end|product|software|platform|systems|infrastructure|data|devops|sre|mobile|ios|android|security)\s+(?:engineer|developer|scientist|architect)\b/gi,
  /\b(?:data\s+scientist|product\s+designer|product\s+manager|engineering\s+manager|ux\s+designer|recruiter|account\s+executive|sdr|bdr)\b/gi,
  /\b(?:software\s+dev(?:eloper)?|swe)\b/gi,
];

const LEVEL_PATTERNS: RegExp[] = [
  /\b0\s*to\s*1\s+founding\b/gi,
  /\b(?:new\s+grad(?:uate)?|recent\s+grad(?:uate)?|entry[\s-]?level|junior|jr\.?|intern(?:ship)?|mid[\s-]?level|senior|sr\.?|staff|principal|lead|founding|distinguished|director|vp|head\s+of|manager|ic[1-8]|l[3-8]|e[3-8])\b/gi,
];

const SALARY_PATTERNS: RegExp[] = [
  /(?:CA\$|US\$|C\$|A\$|\$|£|€)\s*\d{2,3}(?:,\d{3}|\.\d+)?\s*[kK]?(?:\s*[–-]\s*(?:CA\$|US\$|C\$|A\$|\$|£|€)?\s*\d{2,3}(?:,\d{3}|\.\d+)?\s*[kK]?)?\+?(?:\s*(?:USD|CAD|EUR|GBP|\/yr|\/year|per\s+year))?/g,
  /\b\d{2,3}\s*[kK](?:\s*[–-]\s*\d{2,3}\s*[kK]?)?\+?\s*(?:CAD|USD|EUR|GBP)\b/gi,
  /\b(?:above|over|at\s+least|targeting|minimum|min|higher\s+than)\s+(?:CA\$|US\$|C\$|\$|£|€)?\d{2,3}[kK]\+?(?:\s*(?:CAD|USD|EUR|GBP))?\b/gi,
];

const COUNTRY_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: "Canada", regex: /\b(?:canada|canadian)\b/i },
  { label: "Toronto (Canada)", regex: /\b(?:toronto|vancouver|montreal|waterloo|ottawa|calgary)\b/i },
  { label: "EU", regex: /\b(?:eu|european\s+union|europe|emea)\b/i },
  { label: "United States", regex: /\b(?:us|u\.s\.|usa|united\s+states)\b/i },
  { label: "United Kingdom", regex: /\b(?:uk|u\.k\.|united\s+kingdom|london|britain)\b/i },
  { label: "Worldwide", regex: /\b(?:worldwide|global|anywhere|international)\b/i },
  { label: "Spain", regex: /\b(?:spain|madrid|barcelona)\b/i },
  { label: "Germany", regex: /\b(?:germany|berlin|munich)\b/i },
  { label: "France", regex: /\b(?:france|paris)\b/i },
  { label: "Portugal", regex: /\b(?:portugal|lisbon)\b/i },
  { label: "Brazil", regex: /\b(?:brazil|sao\s+paulo)\b/i },
  { label: "India", regex: /\b(?:india|bangalore|bengaluru|hyderabad)\b/i },
  { label: "LATAM", regex: /\b(?:latam|latin\s+america)\b/i },
  { label: "APAC", regex: /\b(?:apac|asia[\s-]?pacific|australia|singapore)\b/i },
];

const EXPERIENCE_PATTERNS: RegExp[] = [
  /\b\d{1,2}\+?\s*(?:years?|yrs?)(?:\s+(?:of|in|at|shipping|building|production|working))?[^.,;\n]{0,60}/gi,
  /\b(?:built|shipped|shipping|worked\s+at|led|architected|maintained|deployed)\s+[^.,;\n]{3,70}/gi,
  /\b(?:waterloo|mcgill|stanford|mit|berkeley|uoft|ubc|cmu|harvard|caltech)?\s*(?:cs|computer\s+science|software\s+engineering|math|engineering)\s+(?:student|grad(?:uate)?|major|undergrad)\b/gi,
  /\b(?:two|three|four|\d+)\s+(?:co-?ops?|internships?)\b/gi,
];

function collectMatches(text: string, patterns: RegExp[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const pattern of patterns) {
    const re = new RegExp(pattern.source, pattern.flags);
    let match: RegExpExecArray | null;
    while ((match = re.exec(text)) !== null) {
      const value = match[0].trim();
      const key = value.toLowerCase();
      if (value && !seen.has(key)) {
        seen.add(key);
        out.push(value);
      }
    }
  }
  return out;
}

function stripNegatedCountryClauses(prompt: string): string {
  // Prevent "(no US-only roles)" or "not US-only" from being falsely extracted as US eligibility
  return prompt
    .replace(/\(\s*no\s+[^)]+\)/gi, " ")
    .replace(/\bno\s+(?:us|u\.s\.|united\s+states)[\s-]?only(?:\s+roles?)?/gi, " ")
    .replace(/\bexcluding\s+(?:us|u\.s\.|united\s+states|canada|uk|eu)\b/gi, " ");
}

const FOLLOW_UP_QUESTIONS: Record<keyof OnboardingCoverage, string> = {
  role: "What role are you looking for?",
  level: "What level are you targeting? (e.g. junior, senior, lead)",
  country: "Where are you based or authorized to work?",
  salary: "What yearly pay are you targeting?",
  experience:
    "Can you tell me a little bit more about your past experience, so I don't send you anything irrelevant?",
};

export function extractOnboardingCoverage(
  prompt: string
): OnboardingExtractionDetail {
  const role = collectMatches(prompt, ROLE_PATTERNS);
  const level = collectMatches(prompt, LEVEL_PATTERNS);
  const salary = collectMatches(prompt, SALARY_PATTERNS);

  const countrySearchText = stripNegatedCountryClauses(prompt);
  const country: string[] = [];
  const seenCountry = new Set<string>();
  for (const item of COUNTRY_PATTERNS) {
    if (item.regex.test(countrySearchText) && !seenCountry.has(item.label)) {
      // Avoid duplicate "Canada" if "Toronto (Canada)" already captured Canada, or vice versa
      if (item.label === "Toronto (Canada)" && seenCountry.has("Canada")) continue;
      if (item.label === "Canada" && seenCountry.has("Toronto (Canada)")) continue;
      // Avoid matching "Waterloo" as Canada unless not only a student label when worldwide is already specified
      if (
        item.label === "Toronto (Canada)" &&
        /\bwaterloo\s+cs\s+student\b/i.test(countrySearchText) &&
        /\bworldwide\b/i.test(countrySearchText)
      ) {
        continue;
      }
      seenCountry.add(item.label);
      country.push(item.label);
    }
  }

  const experience = collectMatches(prompt, EXPERIENCE_PATTERNS);

  const covered: OnboardingCoverage = {
    role: role.length > 0,
    level: level.length > 0,
    salary: salary.length > 0,
    country: country.length > 0,
    experience: experience.length > 0,
  };

  const missingQuestions: string[] = [];
  const order: Array<keyof OnboardingCoverage> = [
    "role",
    "level",
    "country",
    "salary",
    "experience",
  ];
  for (const key of order) {
    if (!covered[key]) {
      missingQuestions.push(FOLLOW_UP_QUESTIONS[key]);
    }
  }

  const lines: string[] = [];
  if (role.length > 0) lines.push(`Role: ${role.join(", ")}`);
  if (level.length > 0) lines.push(`Level: ${level.join(", ")}`);
  if (country.length > 0) lines.push(`Country/Region: ${country.join(", ")}`);
  if (salary.length > 0) lines.push(`Salary: ${salary.join(", ")}`);
  if (experience.length > 0) lines.push(`Experience: ${experience.join("; ")}`);

  let legacyBugNote: string | undefined;
  const matchedLiveRow = LIVE_CHAT_BENCHMARK.find((r) => r.prompt === prompt.trim());
  if (matchedLiveRow) {
    const missedInLive = order.filter(
      (k) => matchedLiveRow.expectedCovered[k] !== matchedLiveRow.liveApiCovered[k]
    );
    if (missedInLive.length > 0) {
      legacyBugNote = `Live /api/open/chat (2026-12-21) misclassified [${missedInLive.join(
        ", "
      )}] as false on this prompt.`;
    }
  }

  return {
    covered,
    extracted: {
      role,
      level,
      salary,
      country,
      experience,
    },
    missingQuestions,
    structuredPreferences: lines.join("\n"),
    legacyBugNote,
  };
}

// Live Matcha client bundle (page-9df061a3607c3217.js, module 2811) single-question lookup map
const LEGACY_SINGLE_PROMPT_MAP: Record<string, string> = {
  [FOLLOW_UP_QUESTIONS.role]: "Role",
  [FOLLOW_UP_QUESTIONS.level]: "Level",
  [FOLLOW_UP_QUESTIONS.country]: "Location",
  [FOLLOW_UP_QUESTIONS.salary]: "Salary",
  [FOLLOW_UP_QUESTIONS.experience]: "Experience",
};

function resolveAssistantPromptFields(assistantMessage: string): string[] {
  const fields: string[] = [];
  if (/role are you looking for/i.test(assistantMessage)) fields.push("Role");
  if (/level are you targeting/i.test(assistantMessage)) fields.push("Level");
  if (/where are you based|authorized to work/i.test(assistantMessage)) fields.push("Location");
  if (/yearly pay|salary|compensation/i.test(assistantMessage)) fields.push("Salary");
  if (/past experience/i.test(assistantMessage)) fields.push("Experience");
  if (/linkedin/i.test(assistantMessage)) fields.push("LinkedIn");
  if (/email/i.test(assistantMessage)) fields.push("Email");
  return fields;
}

export function buildFixedPreferencesBlob(
  turns: Array<{ role: "user" | "assistant"; content: string }>
): {
  legacyBroken: string;
  fixedStructured: string;
  missingLabelsInLegacy: number;
} {
  const legacyLines: string[] = [];
  const fixedLines: string[] = [];
  let missingLabelsInLegacy = 0;
  let lastAssistantMessage: string | null = null;

  for (const turn of turns) {
    if (turn.role === "assistant") {
      lastAssistantMessage = turn.content.trim();
      continue;
    }

    const userText = turn.content.trim();
    if (!lastAssistantMessage) {
      // Initial candidate query
      legacyLines.push(userText);
      const initialExtract = extractOnboardingCoverage(userText);
      fixedLines.push(`Initial Query: ${userText}`);
      if (initialExtract.structuredPreferences) {
        for (const line of initialExtract.structuredPreferences.split("\n")) {
          fixedLines.push(`  [extracted] ${line}`);
        }
      }
      continue;
    }

    // Legacy module 2811 behavior: exact string map m[u] fails when assistant asks 2+ questions
    const legacyLabel = LEGACY_SINGLE_PROMPT_MAP[lastAssistantMessage];
    if (legacyLabel) {
      legacyLines.push(`${legacyLabel}: ${userText}`);
    } else {
      missingLabelsInLegacy += 1;
      legacyLines.push(userText);
    }

    // Fixed accumulator: resolves every question present in single OR multi-question assistant turns
    const resolvedFields = resolveAssistantPromptFields(lastAssistantMessage);
    const fixedLabel =
      resolvedFields.length > 0 ? resolvedFields.join(" + ") : "Follow-up";
    fixedLines.push(`${fixedLabel}: ${userText}`);
  }

  return {
    legacyBroken: legacyLines.join("\n"),
    fixedStructured: fixedLines.join("\n"),
    missingLabelsInLegacy,
  };
}

export function evaluateLiveChatBenchmark(): {
  totalFields: number;
  liveCorrect: number;
  fixedCorrect: number;
  liveAccuracyPct: number;
  fixedAccuracyPct: number;
  rows: Array<
    LiveChatBenchmarkRow & {
      fixedDetail: OnboardingExtractionDetail;
      liveFailures: string[];
      fixedFailures: string[];
    }
  >;
} {
  const fields: Array<keyof OnboardingCoverage> = [
    "role",
    "level",
    "salary",
    "country",
    "experience",
  ];

  let totalFields = 0;
  let liveCorrect = 0;
  let fixedCorrect = 0;

  const rows = LIVE_CHAT_BENCHMARK.map((row) => {
    const fixedDetail = extractOnboardingCoverage(row.prompt);
    const liveFailures: string[] = [];
    const fixedFailures: string[] = [];

    for (const field of fields) {
      totalFields += 1;
      const expected = row.expectedCovered[field];
      if (row.liveApiCovered[field] === expected) {
        liveCorrect += 1;
      } else {
        liveFailures.push(field);
      }

      if (fixedDetail.covered[field] === expected) {
        fixedCorrect += 1;
      } else {
        fixedFailures.push(field);
      }
    }

    return {
      ...row,
      fixedDetail,
      liveFailures,
      fixedFailures,
    };
  });

  const liveAccuracyPct =
    totalFields === 0 ? 0 : Number(((liveCorrect / totalFields) * 100).toFixed(1));
  const fixedAccuracyPct =
    totalFields === 0 ? 0 : Number(((fixedCorrect / totalFields) * 100).toFixed(1));

  return {
    totalFields,
    liveCorrect,
    fixedCorrect,
    liveAccuracyPct,
    fixedAccuracyPct,
    rows,
  };
}
