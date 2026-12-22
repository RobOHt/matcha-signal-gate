import { LIVE_AI_CA_SKILLS_BEFORE } from "../data/liveAuditSnapshot";
import type { SkillStatComparison } from "../types";

const AI_CA_BEFORE_TOTAL = 53;
const AI_CA_APTURA_COUNT = 22;
const AI_CA_AFTER_TOTAL = AI_CA_BEFORE_TOTAL - AI_CA_APTURA_COUNT; // 31

// Estimated Aptura-attributable postings per skill on /jobs/ai/ca (22 non-engineering CPA/finance gigs)
const APTURA_SKILL_ATTRIBUTIONS: Record<string, number> = {
  Python: 0,
  "Attention to detail": 19,
  "AI evaluation": 12,
  "Machine learning": 0,
  Kubernetes: 0,
  "Written communication": 9,
  "Task design": 9,
  Excel: 9,
  RAG: 0,
  "Vector databases": 0,
};

export function computeAiSkillsBeforeAfter(): {
  beforeTotal: number;
  apturaCount: number;
  afterTotal: number;
  skills: SkillStatComparison[];
} {
  const skills: SkillStatComparison[] = LIVE_AI_CA_SKILLS_BEFORE.map((row) => {
    const beforeCount = Math.round((row.pct / 100) * AI_CA_BEFORE_TOTAL);
    const apturaJobsWithSkill = APTURA_SKILL_ATTRIBUTIONS[row.skill] ?? 0;
    const afterCount = Math.max(0, Math.min(AI_CA_AFTER_TOTAL, beforeCount - apturaJobsWithSkill));
    const afterPct = Number(((afterCount / AI_CA_AFTER_TOTAL) * 100).toFixed(1));
    const deltaPct = Number((afterPct - row.pct).toFixed(1));

    return {
      skill: row.skill,
      beforePct: row.pct,
      afterPct,
      deltaPct,
      isNoiseSkill: row.isNoiseSkill,
    };
  });

  return {
    beforeTotal: AI_CA_BEFORE_TOTAL,
    apturaCount: AI_CA_APTURA_COUNT,
    afterTotal: AI_CA_AFTER_TOTAL,
    skills,
  };
}

export function computeFixedDirectoryCounter(
  totalCount: number,
  unlockedCards: number,
  blurredCards: number,
  roleSlug: string
): {
  livePlusMore: number;
  fixedPlusMore: number;
  offBy: number;
  liveIndiaHref: string;
  fixedIndiaHref: string;
} {
  const livePlusMore = Math.max(0, totalCount - unlockedCards);
  const fixedPlusMore = Math.max(0, totalCount - (unlockedCards + blurredCards));
  const offBy = livePlusMore - fixedPlusMore;
  const cleanSlug = roleSlug.trim().replace(/^\/+|\/+$/g, "");
  const liveIndiaHref = "/jobs/india";
  const fixedIndiaHref = cleanSlug ? `/jobs/${cleanSlug}/india` : "/jobs/india";

  return {
    livePlusMore,
    fixedPlusMore,
    offBy,
    liveIndiaHref,
    fixedIndiaHref,
  };
}
