import type {
  CanonicalCluster,
  DedupeResult,
  PairwiseDedupeCheck,
  RawJobPosting,
} from "../types";

function stripAccents(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

const DOMAIN_COMPANY_RE =
  /^(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+)\.(?:eu|com|io|ai|co|dev|org|net|app|xyz)(?:\/.*)?$/i;

const LEGAL_SUFFIX_RE =
  /\b(?:gmbh|inc\.?|llc\.?|ltd\.?|corp\.?|corporation|plc|s\.a\.|b\.v\.|careers|jobs|hiring|recruiting)\b/gi;

export function canonicalizeCompany(company: string): string {
  const trimmed = company.trim();
  const domainMatch = DOMAIN_COMPANY_RE.exec(trimmed);
  const base = domainMatch ? domainMatch[1] : trimmed;

  return stripAccents(base)
    .toLowerCase()
    .replace(LEGAL_SUFFIX_RE, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

const FRENCH_MARKERS_RE =
  /\b(?:gestionnaire|prestation|partenaires|ameriques|equipes|developpeur|ingenieur|directeur|recruteur|recruteuse|affichage|bilingue|diriger|fournisseurs|clients|travail|avec|pour|afin|dans)\b/i;

function detectLanguage(text: string): "fr" | "en" {
  const ascii = stripAccents(text);
  const matches = ascii.match(new RegExp(FRENCH_MARKERS_RE.source, "gi"));
  return matches && matches.length >= 2 ? "fr" : "en";
}

// Bilingual FR -> EN canonical phrase & role dictionary (ordered longest phrase first)
const BILINGUAL_TITLE_PHRASES: Array<[RegExp, string]> = [
  [/\bgestionnaire\s+principal(?:e)?\b/g, "senior manager"],
  [/\bprestation\s+de\s+services\s+(?:des|aux)\s+partenaires\b/g, "partner service delivery"],
  [/\bprestation\s+de\s+services\b/g, "service delivery"],
  [/\bdirecteur\s+regional\s+des\s+ventes\b/g, "regional sales director"],
  [/\bingenieu?r(?:e)?\s+logiciel\b/g, "software engineer"],
  [/\bdeveloppeu?r(?:se)?\s+logiciel\b/g, "software engineer"],
  [/\bdeveloppeu?r(?:se)?\s+full[\s-]?stack\b/g, "full stack engineer"],
  [/\bchef\s+de\s+produit\b/g, "product manager"],
  [/\brecruteu?r(?:se)?\b/g, "recruiter"],
  [/\bpartenaires\b/g, "partner"],
];

const TRAILING_GEO_SEGMENT_RE =
  /(?:\s*[|—–-]\s*(?:remote|worldwide|global|americas|ameriques|europe|emea|apac|latam|us|usa|uk|united\s+kingdom|united\s+states|canada|germany|france|spain|portugal|netherlands|india|brazil))+$/i;

export function canonicalizeTitle(title: string): string {
  let normalized = stripAccents(title).toLowerCase();

  // Strip gender-inclusive markers like (f/m/x), (m/f/d), (h/f), (e)
  normalized = normalized
    .replace(/\(\s*(?:f\/m\/x|m\/f\/d|m\/w\/d|h\/f|f\/h|e)\s*\)/gi, "")
    .replace(/\bprincipal\(e\)/gi, "principal");

  // Strip duplicated trailing "at <company>" and inline salary strings
  normalized = normalized.replace(/\s*[—–-]\s*remote,\s*\$[\d.,$kKmM–-]+\/yr.*$/i, "");

  // Strip trailing region / remote tags (e.g. "| Germany | Remote", "– Amériques")
  normalized = normalized.replace(TRAILING_GEO_SEGMENT_RE, "");
  normalized = normalized.replace(/\(\s*remote\s*\)/gi, "");

  // Translate known bilingual French role phrases into canonical English
  for (const [pattern, replacement] of BILINGUAL_TITLE_PHRASES) {
    normalized = normalized.replace(pattern, replacement);
  }

  // Normalize standard engineering abbreviations
  normalized = normalized
    .replace(/\bsr\.?\b/g, "senior")
    .replace(/\bjr\.?\b/g, "junior")
    .replace(/\bfull[\s-]?stack\b/g, "full stack")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");

  return normalized;
}

export function canonicalizeAtsUrl(url?: string): {
  ats: string;
  canonicalId: string | null;
  strippedUrl: string;
} {
  if (!url || !url.trim()) {
    return { ats: "none", canonicalId: null, strippedUrl: "" };
  }

  const raw = url.trim();
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return { ats: "generic", canonicalId: null, strippedUrl: raw };
  }

  const host = parsed.hostname.toLowerCase();
  const path = parsed.pathname.replace(/\/+$/, "");

  // Strip tracking query params
  const cleanParams = new URLSearchParams();
  parsed.searchParams.forEach((value, key) => {
    if (!/^(?:utm_|ref$|src$|gh_src$|source$|lever-source)/i.test(key)) {
      cleanParams.set(key, value);
    }
  });

  if (host.includes("workable.com")) {
    const viewMatch = /\/(?:view|j)\/([A-Za-z0-9_-]+)/.exec(path);
    return {
      ats: "workable",
      canonicalId: viewMatch ? viewMatch[1] : null,
      strippedUrl: `${parsed.origin}${path}`,
    };
  }

  if (host.includes("greenhouse.io")) {
    const pathMatch = /\/jobs\/(\d+)/.exec(path);
    const ghJid = parsed.searchParams.get("gh_jid");
    return {
      ats: "greenhouse",
      canonicalId: pathMatch ? pathMatch[1] : ghJid,
      strippedUrl: `${parsed.origin}${path}`,
    };
  }

  if (host.includes("lever.co")) {
    const segments = path.split("/").filter(Boolean);
    const id = segments.length >= 2 ? segments[segments.length - 1] : null;
    return {
      ats: "lever",
      canonicalId: id,
      strippedUrl: `${parsed.origin}${path}`,
    };
  }

  if (host.includes("ashbyhq.com")) {
    const segments = path.split("/").filter(Boolean);
    const id = segments.length >= 2 ? segments[segments.length - 1] : null;
    return {
      ats: "ashby",
      canonicalId: id,
      strippedUrl: `${parsed.origin}${path}`,
    };
  }

  if (host.includes("smartrecruiters.com")) {
    const segments = path.split("/").filter(Boolean);
    const id = segments.length >= 2 ? segments[segments.length - 1] : null;
    return {
      ats: "smartrecruiters",
      canonicalId: id,
      strippedUrl: `${parsed.origin}${path}`,
    };
  }

  const query = cleanParams.toString();
  return {
    ats: "generic",
    canonicalId: null,
    strippedUrl: `${parsed.origin}${path}${query ? `?${query}` : ""}`,
  };
}

function buildTokenShingles(text: string, n = 3): Set<string> {
  const tokens = stripAccents(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  const shingles = new Set<string>();
  if (tokens.length === 0) return shingles;
  if (tokens.length < n) {
    shingles.add(tokens.join(" "));
    return shingles;
  }
  for (let i = 0; i <= tokens.length - n; i++) {
    shingles.add(tokens.slice(i, i + n).join(" "));
  }
  return shingles;
}

function jaccardSets(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 1;
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const item of a) {
    if (b.has(item)) intersection += 1;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function computeTitleSimilarity(canonicalA: string, canonicalB: string): number {
  if (!canonicalA && !canonicalB) return 1;
  if (canonicalA === canonicalB) return 1;
  const setA = new Set(canonicalA.split(/\s+/).filter(Boolean));
  const setB = new Set(canonicalB.split(/\s+/).filter(Boolean));
  return Number(jaccardSets(setA, setB).toFixed(3));
}

function round3(val: number): number {
  return Number(val.toFixed(3));
}

export function comparePostingPair(
  a: RawJobPosting,
  b: RawJobPosting
): PairwiseDedupeCheck {
  const companyA = canonicalizeCompany(a.company);
  const companyB = canonicalizeCompany(b.company);
  const sameCompany = companyA.length > 0 && companyA === companyB;

  const canonicalTitleA = canonicalizeTitle(a.title);
  const canonicalTitleB = canonicalizeTitle(b.title);
  const titleSimilarity = computeTitleSimilarity(canonicalTitleA, canonicalTitleB);

  const shinglesA = buildTokenShingles(`${a.summary} ${a.description}`, 3);
  const shinglesB = buildTokenShingles(`${b.summary} ${b.description}`, 3);
  const bodyShingleJaccard = round3(jaccardSets(shinglesA, shinglesB));

  const langA = detectLanguage(`${a.title} ${a.summary} ${a.description}`);
  const langB = detectLanguage(`${b.title} ${b.summary} ${b.description}`);
  const crossLanguageMatch = sameCompany && langA !== langB && titleSimilarity >= 0.75;

  const atsA = canonicalizeAtsUrl(a.applyUrl);
  const atsB = canonicalizeAtsUrl(b.applyUrl);

  if (!sameCompany) {
    return {
      isDuplicate: false,
      similarityScore: round3(0.4 * titleSimilarity + 0.6 * bodyShingleJaccard),
      titleSimilarity,
      bodyShingleJaccard,
      sameCompany: false,
      crossLanguageMatch: false,
      canonicalTitleA,
      canonicalTitleB,
      reason: `Different companies ("${companyA}" vs "${companyB}").`,
    };
  }

  let isDuplicate = false;
  let reason = "Distinct roles at same company (canonical titles and JD shingles diverge).";

  if (crossLanguageMatch) {
    isDuplicate = true;
    reason = `Cross-language EN/FR duplicate: canonical titles match (${(
      titleSimilarity * 100
    ).toFixed(0)}%) across ${langA.toUpperCase()}/${langB.toUpperCase()} postings.`;
  } else if (titleSimilarity >= 0.85 && bodyShingleJaccard >= 0.35) {
    isDuplicate = true;
    if (atsA.ats === "workable" && atsB.ats === "workable") {
      reason = `Workable country-slot duplicate (${atsA.canonicalId ?? "slotA"} vs ${
        atsB.canonicalId ?? "slotB"
      }; JD 3-gram Jaccard ${bodyShingleJaccard}).`;
    } else if (atsA.ats === "greenhouse" && atsB.ats === "greenhouse") {
      reason = `Greenhouse multi-ID duplicate (gh_jid ${atsA.canonicalId ?? "A"} vs ${
        atsB.canonicalId ?? "B"
      }; JD 3-gram Jaccard ${bodyShingleJaccard}).`;
    } else if (
      a.salaryRaw &&
      b.salaryRaw &&
      a.salaryRaw !== b.salaryRaw &&
      atsA.ats === "lever" &&
      atsB.ats === "lever"
    ) {
      reason = `Cross-currency Lever duplicate (${a.salaryRaw} vs ${b.salaryRaw}; JD 3-gram Jaccard ${bodyShingleJaccard}).`;
    } else if (a.claimedRegions.join(",") !== b.claimedRegions.join(",")) {
      reason = `Region-split duplicate (${a.claimedRegions.join("/")} vs ${b.claimedRegions.join(
        "/"
      )}; merged into one canonical role).`;
    } else {
      reason = `Exact canonical title + high JD 3-gram overlap (Jaccard ${bodyShingleJaccard}).`;
    }
  } else if (titleSimilarity >= 0.65 && bodyShingleJaccard >= 0.7) {
    isDuplicate = true;
    reason = `Near-identical JD body (3-gram Jaccard ${bodyShingleJaccard}) with closely matching title at same company.`;
  }

  const similarityScore = crossLanguageMatch
    ? round3(Math.min(1, 0.85 * titleSimilarity + 0.15 * Math.max(bodyShingleJaccard, 0.65)))
    : round3(0.55 * titleSimilarity + 0.45 * bodyShingleJaccard);

  return {
    isDuplicate,
    similarityScore,
    titleSimilarity,
    bodyShingleJaccard,
    sameCompany,
    crossLanguageMatch,
    canonicalTitleA,
    canonicalTitleB,
    reason,
  };
}

function mergeUnique(values: Array<string | null | undefined>): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const val of values) {
    if (!val) continue;
    const trimmed = val.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out;
}

export function deduplicatePostings(jobs: RawJobPosting[]): DedupeResult {
  const clusters: CanonicalCluster[] = [];

  for (const job of jobs) {
    let matchedCluster: CanonicalCluster | null = null;
    let matchedCheck: PairwiseDedupeCheck | null = null;

    for (const cluster of clusters) {
      const check = comparePostingPair(cluster.primaryJob, job);
      if (check.isDuplicate) {
        matchedCluster = cluster;
        matchedCheck = check;
        break;
      }
    }

    if (matchedCluster && matchedCheck) {
      matchedCluster.duplicates.push(job);
      matchedCluster.mergedRegions = mergeUnique([
        ...matchedCluster.mergedRegions,
        ...job.claimedRegions,
      ]);
      matchedCluster.mergedSalaries = mergeUnique([
        ...matchedCluster.mergedSalaries,
        job.salaryRaw,
      ]);
      matchedCluster.applyUrls = mergeUnique([
        ...matchedCluster.applyUrls,
        job.applyUrl ? canonicalizeAtsUrl(job.applyUrl).strippedUrl : undefined,
      ]);
      if (matchedCheck.crossLanguageMatch) {
        matchedCluster.crossLanguage = true;
      }
      matchedCluster.similarityScore = round3(
        Math.min(matchedCluster.similarityScore, matchedCheck.similarityScore)
      );
      if (matchedCluster.duplicates.length === 1 || matchedCheck.crossLanguageMatch) {
        matchedCluster.matchReason = matchedCheck.reason;
      }
    } else {
      const companyKey = canonicalizeCompany(job.company);
      const canonicalTitle = canonicalizeTitle(job.title);
      const canonicalKey = `${companyKey}::${canonicalTitle}`;
      clusters.push({
        clusterId: `cluster-${clusters.length + 1}-${companyKey.replace(/\s+/g, "-")}`,
        canonicalKey,
        company: job.company,
        canonicalTitle,
        primaryJob: job,
        duplicates: [],
        mergedRegions: mergeUnique(job.claimedRegions),
        mergedSalaries: mergeUnique([job.salaryRaw]),
        applyUrls: mergeUnique([
          job.applyUrl ? canonicalizeAtsUrl(job.applyUrl).strippedUrl : undefined,
        ]),
        matchReason: "Unique canonical posting",
        similarityScore: 1,
        crossLanguage: false,
      });
    }
  }

  const inputCount = jobs.length;
  const canonicalCount = clusters.length;
  const collapsedCount = inputCount - canonicalCount;
  const duplicateRatePct =
    inputCount === 0 ? 0 : Number(((collapsedCount / inputCount) * 100).toFixed(1));

  return {
    inputCount,
    canonicalCount,
    collapsedCount,
    duplicateRatePct,
    clusters,
  };
}
