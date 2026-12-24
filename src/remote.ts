// Does the text of a "remote" posting take back what its location badge promises?
// Plain rules, one sentence at a time. Every finding carries the sentence that caused it.
import { badgeCodes, covered, findPlaces, type PlaceHit } from "./places";
import { sentences } from "./text";

export type Kind = "office_days" | "commute_radius" | "work_authorization" | "location_mismatch";

export interface Finding {
  kind: Kind;
  start: number;
  end: number;
  quote: string;
  why: string;
}

const NUM = "(?:\\d|one|two|three|four|five|a few|a couple of|couple of|several|most|some|certain|alternate|half)";
const OFFICE =
  "(?:(?<!home[\\s-])offices?|studio|hq|headquarters|on[\\s-]?site|in[\\s-]person|in[\\s-]office|desks?|workspace|co-?working space|hub|lab|space|floor|building|warehouse|shop|clinic|campus|premises|workshop|plant|site)";
const DAY = "(?:mon|tues|wednes|thurs|fri)days?";
const PER_WEEK = `(?:${NUM})(?:\\s*(?:-|–|to|or)\\s*(?:${NUM}))?\\s+(?:\\w+\\s+)?(?:days?(?!\\s+off)|mornings?|afternoons?)`;

const OFFICE_DAYS: RegExp[] = [
  new RegExp(`\\b${PER_WEEK}\\b[^.]{0,70}\\b${OFFICE}\\b`, "i"),
  new RegExp(`\\b${OFFICE}\\b[^.]{0,60}\\b(?:${PER_WEEK}|${NUM}\\s+times|every\\s+(?:day|week|other\\s+week)|daily|weekly)\\b`, "i"),
  new RegExp(`\\b${DAY}\\b[^.]{0,60}\\b(?:${OFFICE}|together|face[\\s-]to[\\s-]face)\\b`, "i"),
  new RegExp(`\\b(?:${OFFICE}|together|face[\\s-]to[\\s-]face)\\b[^.]{0,60}\\b${DAY}\\b`, "i"),
  /\bhybrid\b(?!\s+(?:cloud|infrastructure|apps?|mobile|search|environments?|deployments?|retrieval|frameworks?|cars?|vehicles?|quantum|architectures?|events?|it\b|data|inference|workloads?|storage|network|seeds?|crops?|bikes?|engines?|plants?))/i,
  /\b(?:in[\s-]office|on[\s-]?site|in[\s-]person)\s+(?:presence|attendance|requirement|expectations?|role|position|work|days?|schedule|is\s+(?:required|expected|mandatory))\b/i,
  /\b(?:come|coming|came|report|reporting|gather|gathers|gathering|show up|turn up)\s+(?:in|into|to|at)\s+(?:the|our|its|a)\s+(?:[\w']+\s+){0,3}(?:office|studio|hq|headquarters|hub|lab|building|campus|workshop)\b/i,
  /\banchor days?\b/i,
  new RegExp(`\\b(?:team|core|office|collaboration)\\s+days?\\b[^.]{0,40}\\b${DAY}\\b`, "i"),
  new RegExp(`\\b(?:presence|attendance|attend|present)\\b[^.]{0,30}\\b(?:our|the)\\s+(?:[\\w']+\\s+){0,2}(?:office|studio|hq|headquarters|hub|campus)\\b`, "i"),
  new RegExp(`\\b${NUM}\\s+days?\\s+(?:at|from)\\s+home\\b`, "i"),
  /\bon\s+(?:our|the)\s+premises\b/i,
  /\b(?:the\s+)?rest\s+(?:of\s+the\s+(?:week|time)\s+)?(?:is\s+)?(?:from|at)\s+home\b/i,
  // "You can work from home on Fridays" says where the other four days are spent.
  new RegExp(`\\b(?:work(?:ing)?\\s+from\\s+home|wfh|remote(?:ly)?|home\\s+working)\\s+(?:on\\s+(?:an?\\s+)?${DAY}|(?:for\\s+|up\\s+to\\s+)?${NUM}\\s+days?\\b|once\\s+a\\s+week|twice\\s+a\\s+week)`, "i"),
  // "a 3-2 split", "our pattern is 2/3"
  /\b[1-4]\s?[-/:]\s?[1-4]\b[^.]{0,40}\b(?:split|pattern|model|schedule|rhythm|office|person|home)\b/i,
  /\b(?:split|pattern|model|schedule|rhythm)\b[^.]{0,20}\b[1-4]\s?[-/:]\s?[1-4]\b/i,
  new RegExp(`\\b(?:based|work(?:ing)?)\\s+(?:out\\s+of|at|in|from)\\s+(?:our|the)\\s+(?:[\\w']+\\s+){0,3}(?:office|studio|hq|headquarters|campus|workshop)\\b`, "i"),
  /\b(?:once|twice|three\s+times)\s+(?:a|per|each|every)\s+week\b[^.]{0,60}\b(?:office|studio|hq|hub|on[\s-]?site|in\s+person|campus)\b/i,
  /\b(?:office|studio|hq|hub|on[\s-]?site|in\s+person|campus)\b[^.]{0,60}\b(?:once|twice|three\s+times)\s+(?:a|per|each|every)\s+week\b/i,
  /\bfirst\s+(?:few\s+|two\s+|three\s+|six\s+|\d+\s+)?(?:weeks|months)\b[^.]{0,50}\b(?:office|studio|on[\s-]?site|in\s+person|campus)\b/i,
  new RegExp(`\\b${NUM}\\s+(?:home|remote|wfh)\\s+days?\\b`, "i"),
  /\b(?:office[\s-](?:based|first)|co-?located|physically\s+present|under\s+one\s+roof|in\s+the\s+same\s+room\s+(?:every|most|on))\b/i,
];

const NEAR_OFFICE = "(?:office|hq|headquarters|hub|studio|lab|airport|site|campus|workshop|warehouse|building|station|depot|store|clinic)";
const COMMUTE: RegExp[] = [
  /\bwithin\s+(?:an?\s+|about\s+|roughly\s+|approximately\s+)?(?:\d+|one|two|half an|ninety|sixty|thirty|forty|forty-five|fifty)?[\s-]*(?:miles?|mi|km|kms|kilomet(?:er|re)s?|minutes?|mins?|hours?|hour's|easy|reasonable|commut\w+)\b/i,
  /\b(?:no\s+(?:more|further|farther)\s+than|not\s+more\s+than|less\s+than|under|at\s+most|a\s+maximum\s+of|max(?:imum)?|up\s+to)\s+(?:an?\s+|about\s+)?(?:\d+|one|two|half\s+an|ninety|sixty|forty-five|thirty)?[\s-]*(?:miles?|km|kms|kilomet(?:er|re)s?|minutes?|mins?|hours?)\b[^.]{0,30}\b(?:from|of|away|by\s+(?:car|train|bus))\b/i,
  /\bcommut(?:able|ing\s+distance)\b/i,
  new RegExp(`\\bcommute\\s+(?:to|into)\\s+(?:the|our)\\b[^.]{0,30}\\b${NEAR_OFFICE}\\b`, "i"),
  /\b(?:live|living|based|located|reside|residing|be|home)\s+(?:near|nearby|close\s+(?:to|enough)|in\s+or\s+(?:near|around)|a\s+short\s+\w+\s+from|in\s+the\s+greater|inside\s+the)\b/i,
  /\b(?:driving|travel(?:ling)?|reasonable|easy|striking|walking|cycling)\s+(?:distance|reach)\b/i,
  /\blocal\s+to\b/i,
  /\bin\s+or\s+(?:near|around|close\s+to)\b/i,
  /\b(?:proximity\s+to|vicinity\s+of|same\s+city\s+as)\b/i,
  /\b(?:easy|short|quick|\d+[\s-]minute|one[\s-]hour)\s+(?:train|bus|car|tube|metro|drive|ride|trip|walk|cycle|bike|journey|hop)\b/i,
  /\b(?:live|living|based|located|reside|residing)\b[^.]{0,40}\barea\b/i,
  /\blocal\s+(?:candidates?|applicants?)\s+only\b/i,
  /\b(?:live|living|based|reside|home|address)\b[^.]{0,40}\b(?:metro(?:politan)?\s+area|surrounding\s+area|commuter\s+belt|city\s+limits)\b/i,
  // being able to turn up is the requirement, however the distance is put
  new RegExp(`\\b(?:able\\s+to|can|could|must|need\\s+to|have\\s+to)\\s+(?:get|reach|make\\s+it|travel|drive|drop\\s+(?:by|in|into)|pop\\s+(?:by|in|into)|be)\\b[^.]{0,20}\\b(?:our|the)\\s+(?:[\\w']+\\s+){0,3}${NEAR_OFFICE}\\b`, "i"),
  new RegExp(`\\bclose\\s+enough\\s+to\\b[^.]{0,40}\\b${NEAR_OFFICE}\\b`, "i"),
];

const AUTH =
  /\b(?:authori[sz](?:ed|ation)|eligib(?:le|ility)|right\s+to|rights|permits?|permitted|entitled|legally|citizens?|citizenship|nationals?|nationality|passports?|residents?|residency|residence|green\s+card|visas?|sponsor\w*|payroll|tax\s+resident|clearance|immigration|settled\s+status|leave\s+to\s+remain|take\s+up\s+employment|social\s+security\s+number|ssn|w-?2)\b/i;
const ONLY =
  /\b(?:only|solely|exclusively|restricted\s+to|limited\s+to|outside|unable\s+to|cannot|can't|can\s+not|not\s+able\s+to|must|need\s+to|needs\s+to|have\s+to|has\s+to|required?|requires|requirement)\b/i;
// Papers that only exist in one country.
const PAPERS: Array<[RegExp, string, string]> = [
  [/\b(?:green\s+card|w-?2|ssn|social\s+security\s+number|itar)\b/i, "US", "the United States"],
  [/\b(?:settled\s+status|indefinite\s+leave|leave\s+to\s+remain)\b/i, "GB", "the United Kingdom"],
  [/\b(?:pan\s+card|aadhaar)\b/i, "IN", "India"],
];

const PERSON_OR_ROLE =
  /\b(?:you|you'll|you'd|your|candidates?|applicants?|the\s+(?:role|position|job|hire|person|successful)|this\s+(?:role|position|job|is|hire|person|one|opening|seat)|roles?|positions?|seats?|openings?|vacanc(?:y|ies)|must|we're\s+hiring|we\s+are\s+hiring|join\s+(?:us|the|our)|relocat\w+|someone|new\s+(?:joiners?|hires?)|squad|working\s+from\s+home|engineer|designer|manager|person)\b/i;
const PLACED =
  /\b(?:based|located|sits?|sitting|situated|relocat\w+|reside|residing|resident|live|living|home|(?:position|role|seat|job|opening)s?\s+(?:is|are)|out\s+of|work(?:ing)?\s+(?:from|in|out)|hiring\s+(?:in|for)|join\s+(?:us|the|our)[^.]*\bin|office|move|squad|desk|contract|employed)\b/i;
const LABEL = /^\s*(?:locations?|where|based|base|place\s+of\s+work|office)\s*[:\-–]/i;

const NOT_REQUIRED =
  /\b(?:optional|optionally|if\s+you(?:'d)?\s+(?:like|want|prefer|ever|happen|fancy|feel)|when\s+we\s+feel|whenever\s+you|welcome\s+to|free\s+to|never|nobody|no\s+one|none\s+of\s+us|not\s+(?:required|expected|mandatory|hybrid|necessary|need|part\s+of|an?\s+office)|isn't\s+(?:required|expected|hybrid)|don't\s+(?:need|have)|doesn't\s+(?:need|have)|do\s+not\s+(?:need|have)|no\s+(?:fixed\s+|set\s+|physical\s+|required\s+)?(?:office|hybrid|commute|requirement|expectation|need|obligation|in-?office|building|contract\s+mentions)|without\s+(?:an?\s+)?(?:office|commut\w+)|instead\s+of|rather\s+than|used\s+to\s+(?:be|have|work|meet)|gave\s+up|handed\s+back|closed\s+our|got\s+rid|zero\s+(?:office|days?)|0\s+days?|up\s+to\s+you|your\s+choice|voluntary|by\s+choice|not\s+(?:an?\s+)?(?:hybrid|on-?site)|hybrid\b[^.]{0,25}\bnot|(?:stopped|dropped|scrapped|ended|tried)\s+(?:the\s+)?hybrid|asks?\s+(?:us\s+)?(?:whether|if)|wonder\s+(?:whether|if))\b/i;
// "We make desk booking software for hybrid offices" is about the product.
const PRODUCT = /\b(?:software|tools?|apps?|platform|product|furniture|hardware)\b[^.]{0,40}\b(?:for|that|which)\b[^.]{0,40}\b(?:hybrid|offices?|commut\w+)\b/i;
const RARE =
  /\b(?:(?:once|twice|two|three|four|\d)\s+(?:times?\s+)?(?:a|per|each|every)\s+(?:year|quarter)|quarterly|annual(?:ly)?|yearly|once\s+a\s+(?:year|quarter)|every\s+(?:six|few|three|four)\s+months|off-?sites?|retreats?|onboarding\s+(?:week|trip|days?)|first\s+(?:week|day|few\s+days)|summits?|conferences?|meet-?ups?|interviews?)\b/i;
const OTHERS =
  /\b(?:customers?|clients?|partners?|patients?|merchants?|hospitals?|stores?|schools?|shoppers|clinics?|market|report(?:s|ing)?\s+to|colleagues?|teammates?|(?<=,\s)who\s+(?:works?|lives?|is|sits)|founders?|servers?|racks?|data\s?cent(?:er|re)s?)\b/i;
const TIME_ZONE = /\b(?:time\s?zones?|overlap|cet|cest|gmt|utc|est|edt|pst|pdt|et|pt|bst|ist|business\s+hours|working\s+hours|core\s+hours|shift\s+runs)\b/i;
const ABOUT_COMPANY =
  /\b(?:our\s+(?:hq|headquarters|parent|company|legal|bank|users?|offices?)|head\s+office|headquartered|we(?:'re|\s+are)\s+(?:a|an|the)|founded|incorporated|backed|we\s+started|(?:is|are)\s+an?\s+[\w\s-]*company|pays?\s+its\s+taxes|spread\s+across|split\s+between)\b/i;

const TAKES_THE = /^(?:united\s|netherlands|philippines|czech republic|dominican republic|us$|uk$|uae$|eu$|nordics|baltics)/i;

function officeDays(s: string): boolean {
  if (!OFFICE_DAYS.some((re) => re.test(s)) || NOT_REQUIRED.test(s) || PRODUCT.test(s)) return false;
  if (RARE.test(s) && !/\b(?:week|weekly|month|monthly)\b/i.test(s)) return false;
  return !(OTHERS.test(s) && !/\b(?:our|the)\s+(?:[\w']+\s+){0,2}(?:office|studio|hq|hub|campus)\b/i.test(s) && !/\b(?:hybrid|together|in\s+person)\b/i.test(s));
}

function commute(s: string): boolean {
  if (!COMMUTE.some((re) => re.test(s)) || NOT_REQUIRED.test(s) || TIME_ZONE.test(s) || RARE.test(s)) return false;
  if (OTHERS.test(s) && !new RegExp(`\\bour\\s+(?:[\\w']+\\s+){0,3}${NEAR_OFFICE}\\b`, "i").test(s)) return false;
  // "within two days" is a reply time. A distance is measured to somewhere.
  const somewhere = findPlaces(s).some((p) => !p.people) || new RegExp(`\\b${NEAR_OFFICE}\\b`, "i").test(s) || /commut|\blocal\b|metro(?:politan)?\s+area/i.test(s);
  return somewhere;
}

/** A badge of "Worldwide" or "Europe" promises more than one country, so "US only" breaks it too. */
function narrower(places: PlaceHit[], badge: string[]): boolean {
  return badge.some((b) => b.length > 2) && places.length > 0 && places.every((p) => p.code.length === 2);
}

export function checkRemote(text: string, badgeLabels: string[]): Finding[] {
  const badge = badgeCodes(badgeLabels);
  const findings: Finding[] = [];
  for (const s of sentences(text)) {
    const add = (kind: Kind, why: string) => findings.push({ kind, start: s.start, end: s.end, quote: s.text, why });
    if (officeDays(s.text)) {
      add("office_days", "asks for regular time in an office");
      continue;
    }
    if (commute(s.text)) {
      add("commute_radius", "asks you to live near an office");
      continue;
    }
    if (!badge.length || (NOT_REQUIRED.test(s.text) && !AUTH.test(s.text))) continue;

    const auth = AUTH.test(s.text);
    const all = findPlaces(s.text);
    // Nationalities count for papers ("Canadian citizens"), languages do not count for places ("good French").
    const places = auth && all.some((p) => p.people) ? all.filter((p) => !/^[\s-]*(?:speak|language|fluen)/i.test(s.text.slice(p.end))) : all.filter((p) => !p.people);
    const papers = PAPERS.find(([re]) => re.test(s.text));
    if (!places.length && papers && !(covered(papers[1], badge) && !badge.some((b) => b.length > 2))) {
      add("work_authorization", `needs papers from ${papers[2]}`);
      continue;
    }
    if (!places.length) continue;
    const outside = places.filter((p) => !covered(p.code, badge));
    const noneInside = outside.length === places.length;
    const names = [...new Set((outside.length ? outside : places).map((p) => (TAKES_THE.test(p.text) ? `the ${p.text}` : p.text)))].join(", ");
    const tooNarrow = narrower(places, badge) && ONLY.test(s.text);

    if (auth && (ONLY.test(s.text) || PERSON_OR_ROLE.test(s.text)) && (noneInside || tooNarrow)) {
      add("work_authorization", `limits the job to people who can work in ${names}`);
      continue;
    }
    if (ONLY.test(s.text) && /\b(?:hire|hiring|employ|consider|accept|take\s+on|open|anyone|people|applications?|applicants?|candidates?)\b/i.test(s.text) && !OTHERS.test(s.text) && (noneInside || tooNarrow)) {
      add("work_authorization", `limits the job to people in ${names}`);
      continue;
    }
    if (TIME_ZONE.test(s.text) || OTHERS.test(s.text)) continue;
    const saysWhere = LABEL.test(s.text) || (PLACED.test(s.text) && PERSON_OR_ROLE.test(s.text) && !ABOUT_COMPANY.test(s.text));
    const mustLive = tooNarrow && /\b(?:live|living|based|located|reside|residing|relocate)\b/i.test(s.text) && PERSON_OR_ROLE.test(s.text);
    if ((noneInside && saysWhere) || mustLive) add("location_mismatch", `places the job in ${names}`);
  }
  return findings;
}
