// What did the person already say? A net under the chat model, so it never asks for something
// that is written in the message. It only reports what is stated outright and leaves the rest to the model.
import { findPlaces } from "./places";
import type { Span } from "./text";

export type Field = "role" | "level" | "country" | "salary" | "experience";
export const FIELDS: Field[] = ["role", "level", "country", "salary", "experience"];

const all = (text: string, re: RegExp): Span[] =>
  [...text.matchAll(new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g"))].map((m) => ({
    start: m.index,
    end: m.index + m[0].length,
    text: m[0].trim(),
  }));

const ROLE = new RegExp(
  "\\b(?:" +
    [
      "(?:software|frontend|front[\\s-]?end|backend|back[\\s-]?end|full[\\s-]?stack|web|mobile|ios|android|data|ml|ai|cloud|platform|security|devops|qa|test|product|growth|sales|solutions?|support|site reliability|embedded|firmware|blockchain|game|rust|go|golang|python|java|ruby|rails|php|react|node|typescript|javascript|salesforce|systems?|infrastructure|network|analytics|design|hardware|implementation|integration|machine learning)\\s+(?:engineers?|engineering|developers?|devs?|programmers?|architects?|scientists?|analysts?|specialists?|administrators?|admins?)",
      "(?:engineering|people|eng) managers?", "(?:head|vp|director|chief|lead) of [a-z]+", "(?:vp|svp|evp|director),? [a-z]+", "infra(?:structure)?", "platform", "back[\\s-]?end", "front[\\s-]?end", "full[\\s-]?stack", "eng", "engineers?", "developers?", "devs?", "programmers?", "coders?", "swe", "sde", "devops", "sre", "dba", "sysadmin",
      "(?:product|ux|ui|graphic|brand|motion|visual|web|interaction|service|content|instructional|game|ui/ux|ux/ui)\\s+(?:designers?|design|writers?|researchers?|animators?)", "designers?", "illustrators?", "animators?", "ux", "art directors?", "creative directors?",
      "(?:product|project|program|programme|community|account|partnerships?|partner|office|operations|ops|customer success|support|marketing|growth|social media|brand|content|event|events|sales|success|delivery|engagement|finance|people|hr|talent|supply chain|logistics|category|campaign|release|general)\\s+(?:managers?|management|coordinators?|specialists?|leads?|associates?|assistants?|directors?|partners?|executives?|analysts?|reps?|representatives?|marketers?|generalists?)",
      "pm", "tpm", "csm", "csms", "sdrs?", "bdrs?", "aes?", "account executives?", "chief of staff",
      "customer (?:success|support|service|experience|care)", "(?:tech(?:nical)?|it|user|product|client|application) support", "help ?desk", "support", "onboarding", "implementation",
      "marketers?", "marketing", "copywriters?", "copywriting", "writers?", "writing", "editors?", "editing", "proofread(?:ing|ers?)", "journalists?", "moderat(?:ion|ors?)", "photograph(?:y|ers?)", "translators?", "translation", "seo", "ppc", "paid ads", "demand gen(?:eration)?", "social media", "community", "content creators?", "video editors?", "videographers?", "podcast producers?",
      "sales", "business development", "biz ?dev", "partnerships", "revops", "sales ?ops", "revenue operations", "growth",
      "recruiters?", "recruiting", "recruitment", "talent acquisition", "sourcers?", "hr", "people ops", "people operations", "human resources",
      "accountants?", "accounting", "bookkeepers?", "bookkeeping", "controllers?", "fp&a", "payroll", "treasury", "auditors?", "tax", "finance", "financial analysts?", "cfo", "coo", "cto", "cmo", "cpo", "ceo",
      "lawyers?", "attorneys?", "paralegals?", "counsel", "legal", "compliance", "contracts manager",
      "data scientists?", "data science", "data analysts?", "data entry", "analysts?", "statisticians?", "researchers?", "research", "economists?", "scientists?", "bi",
      "qa", "testers?", "quality assurance", "operations", "ops", "logistics", "procurement", "supply chain",
      "virtual assistants?", "va", "executive assistants?", "ea", "admin", "administrative", "assistants?", "receptionists?", "coordinators?", "teachers?", "tutors?", "trainers?", "coach(?:es)?", "consultants?", "consulting", "architects?", "nurses?", "therapists?", "project management", "product management", "product", "scrum masters?", "agile coach",
    ].join("|") +
    ")\\b",
  "gi"
);
// "sales software", "a support team that cares", "grow the product" describe a company, not the job.
const ROLE_NOT =
  /^(?:\s+(?:tool|tools|software|saas|company|companies|startups?|space|industry|platform|led|market fit|teams?\s+that|i\s+(?:love|believe)|roadmaps?|stage))\b/i;

// "I did agency recruiting", "ran operations for": what they used to do.
const ROLE_NOT_BEFORE =
  /\b(?:did|ran|was|were|been\s+(?:in|doing|running)|worked\s+(?:in|as|at|on|for|with)|working\s+(?:in|at|for)\s+(?:an?|the|my)|years?\s+(?:in|of|as|at|doing)|background\s+(?:in|is|as)|formerly|former|ex|taught|manage|managed|with|under|alongside|report(?:ing)?\s+to|friend|colleague)[\s-]+(?:an?\s+|the\s+|my\s+|some\s+)?(?:\w+\s+){0,1}$/i;

const LEVEL =
  /\b(?:new[\s-]?grads?(?:uate)?|recent(?:ly)?[\s-]?grad(?:uate)?s?|fresh(?:er|\s+grad(?:uate)?)|graduate(?=\s+(?:role|job|scheme|program|position|software|engineer|analyst))|(?:first|1st)\s+(?:real\s+|proper\s+|full[\s-]?time\s+|tech\s+|ever\s+)?(?:job|role|position|gig)|entry[\s-]?level|juniors?|jr\.?|interns?|internships?|trainees?|apprentice(?:ship)?s?|working\s+student|mid(?:dle)?(?:[\s-]?(?:level|senior|weight|career))?|medior|intermediate|semi[\s-]?senior|ssr|seniors?|sr\.?|staff|principal|distinguished|founding|(?:tech|team|engineering|design|product|qa|data|marketing|support|sales|project|growth|frontend|backend|squad)\s+leads?|leads?(?=\s+(?:engineer|developer|designer|analyst|scientist|role|position|recruiter|architect|data|product|software|qa|frontend|backend|marketing|writer))|leadership\s+(?:role|position)|head\s+of|heads?\b(?=\s+(?:role|position))|directors?|vps?|vice\s+president|chief|c[\s-]?level|c[\s-]?suite|cto|cfo|coo|cmo|ceo|cpo|chro|exec(?:utive)?(?=\s+(?:role|level|position))|(?:engineering|people|eng|line)\s+managers?|managerial|manager\s+level|management\s+(?:role|position|level)|ic\s?[1-9]|l[3-9]|e[3-9]|level\s+\d|career\s+(?:changer|switcher|change)|no\s+experience\s+yet)\b/gi;
const LEVEL_NOT = /^\s+(?:engineers|people|folks|developers|designers|colleagues|staff|teammates|stakeholders|leadership|managers|members|devs|leaders)\b/i;
// Somebody else's seniority.
const LEVEL_NOT_BEFORE = /\b(?:under|with|from|report(?:ing|s)?\s+to|alongside|help(?:ing)?|mentor(?:ing|ed)?|by|our|their|other|two|three|several|many|some|hire|hired|managed|managing|coaching|coached|not\s+an?|not|isn't\s+an?|no)\s+(?:an?\s+|the\s+|really\s+|any\s+)?$/i;

const CURRENCY = "(?:ca\\$|us\\$|cad\\$?|usd\\$?|aud|nzd|sgd|hkd|eur|euros?|gbp|pounds?|quid|chf|sek|nok|dkk|pln|zł|zloty|czk|huf|ron|inr|rs\\.?|rupees?|lakhs?|lpa|brl|reais|reals|r\\$|mxn|pesos?|ars|cop|clp|zar|rand|ngn|naira|kes|ksh|php|idr|myr|thb|vnd|jpy|yen|krw|won|cny|rmb|ils|nis|shekels?|aed|dirhams?|sar|riyals?|qar|try|tl|liras?|uah|hryvnias?|dong|rupiahs?|baht|ringgits?|rm|taka|bdt|pkr|lkr|shillings?|ugx|tzs|cedis?|ghs|birr|dinars?|egp|mad|xof|cfa|gel|lari|amd|kzt|tenge|leu|lei|leva|lev|bgn|forints?|koruna|kronor|kroner|krona|francs?|yuan|soles?|pen|uyu|dollars?|bucks|\\$|€|£|¥|₹|₦|₱|₪|₺|₩|฿)";
const AMOUNT = "\\d[\\d.,'’\\s]*\\d|\\d";
const SCALE = "(?:k|m|mil|million|thousand|grand|lakhs?|lacs?|crores?|lpa)";
const SALARY = new RegExp(
  [
    `${CURRENCY}\\s*(?:${AMOUNT})\\s*(?:k|m|lakhs?|lpa|mil)?\\+?(?:\\s*(?:-|–|to)\\s*${CURRENCY}?\\s*(?:${AMOUNT})\\s*k?\\+?)?`,
    `(?<![\\w.,])(?:${AMOUNT})\\s*${SCALE}?\\+?(?:\\s*(?:-|–|to|and)\\s*(?:${AMOUNT})\\s*${SCALE}?\\+?)?\\s*${CURRENCY}(?![\\w])`,
    `(?<![\\w.,])\\d{2,3}(?:\\.\\d)?\\s*k\\b\\+?(?:\\s*(?:-|–|to)\\s*\\d{2,3}\\s*k\\b)?`,
    `(?<![\\w.,])(?:${AMOUNT})\\s*(?:\\/|per|an|a|each)\\s*(?:hour|hr|h|day|week|month|mo|year|yr|annum)\\b`,
    `(?<![\\w.,])\\d{2,3}(?:[.,\\s]\\d{3})+\\b(?!\\s*(?:users|people|customers|subscribers|employees))`,
    `(?:six|five|seven)[\\s-]figures?`,
    `\\b(?:thousand|grand)\\s+(?:a|per)\\s+(?:month|year)`,
    `\\b(?:sixty|seventy|eighty|ninety|hundred|fifty|forty|thirty|twenty)(?:[\\s-]\\w+)?\\s+(?:thousand|grand|k)\\b`,
  ].join("|"),
  "gi"
);
const SALARY_NOT =
  /^\s*(?:\+\s*)?(?:users?|people|customers?|employees|followers|subscribers?|mrr|arr|downloads?|installs?|lines|leads|accounts|tickets?|calls|emails|members|documents|records|requests|visitors|views|companies|clients|raised|in\s+(?:funding|arr|mrr|revenue|sales|pipeline|ad)|of\s+(?:arr|revenue|pipeline|ad)|arr|quota|budget|deals?|revenue|funding|seed|series|runway|developers|employee)\b/i;
const SALARY_NOT_BEFORE = /\b(?:raised|grew|scaled|closed|sold|quota\s+of|budget\s+of|managed|from\s+zero\s+to|to\s+over|over\s+a\s+team\s+of|hit|generated|brought\s+in)\s+(?:an?\s+|over\s+|about\s+|around\s+)?$/i;

const N = "(?:\\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|a\\s+couple\\s+of|a\\s+few|several|many|couple|half\\s+a)";
const EXPERIENCE = new RegExp(
  [
    `\\b${N}\\s*(?:\\+|plus|or\\s+so|-\\s*\\d+|–\\s*\\d+|and\\s+a\\s+half)?\\s*(?:years?|yrs?|yoe|months)\\b(?!\\s+(?:runway|old|contract|vesting))[^.,;\\n]{0,40}`,
    "\\b(?:a|over\\s+a|nearly\\s+a|almost\\s+a)\\s+(?:decade|year)\\b[^.,;\\n]{0,30}",
    "\\b(?:i've|i\\s+have|have|having|i)?\\s*(?:worked|been\\s+working|been\\s+(?:doing|an?|running|leading|building|selling|writing|in)|spent|freelanced|interned|co-?founded|founded|shipped|built|scaled|launched|led|managed|ran|closed|designed|wrote|taught|sold|handled|maintained|supported|automated|migrated|grew|did|coordinated|recruited|trained|studied|took|turned|opened|hired|doubled|tripled|increased|cut|reduced|worked\\s+on|started|graduated|finished\\s+(?:my|a)|completed)\\b[^.,;\\n]{2,60}",
    "\\b(?:background|experience|experienced|expertise|track\\s+record|portfolio)\\b(?!\\s+(?:required|needed|not))[^.,;\\n]{0,50}",
    "\\b(?:ex|former|formerly|previously|prev|currently|was|coming\\s+from|come\\s+from|came\\s+from|last\\s+(?:role|job)|past\\s+(?:roles?|jobs?))\\b[\\s:-]+[^.,;\\n]{2,50}",
    "\\b(?:bachelor'?s?|master'?s?|msc|bsc|mba|phd|degree|diploma|bootcamp|boot\\s+camp|certified|certification|student|grad(?:uate)?\\s+(?:of|from)|co-?ops?|internships?\\s+(?:at|in|with))\\b[^.,;\\n]{0,40}",
    "\\b(?:self[\\s-]taught|side\\s+projects?|open\\s+source\\s+contributor)\\b",
  ].join("|"),
  "gi"
);
const EXPERIENCE_NOT = /\b(?:no|without|zero|don't\s+have|do\s+not\s+have|any|lack)\s+(?:any\s+|much\s+|real\s+|prior\s+|professional\s+)?$/i;

// "not in the US", "no US-only roles", "anywhere except India": a place that is ruled out.
const RULED_OUT_BEFORE =
  /\b(?:no|not(?:\s+(?:in|from|based\s+in|interested\s+in|open\s+to|looking\s+(?:at|for|in)))?|except(?:\s+for)?|excluding|(?<!\b(?:just|right|live|living|bit)\s)outside(?:\s+of)?|other\s+than|avoid(?:ing)?|don't\s+want|can't\s+(?:work\s+in|move\s+to)|cannot\s+(?:work\s+in|move\s+to)|won't\s+(?:move|relocate)\s+to|left|never|without|instead\s+of|sick\s+of|tired\s+of|rather\s+than|isn't|aren't|dont\s+want)\s+(?:the\s+|to\s+be\s+(?:in\s+)?|another\s+|any\s+|more\s+|these\s+|be\s+)?(?:\w+\s+){0,1}$/i;
const PERSON_NAMED = /\b(?:friend|colleague|cousin|wife|husband|brother|sister|boss|manager|recruiter|named|called|mr|ms|mrs|thanks|hi|hello|hey|dear|name\s+is)\s+$/i;
const PLACE_AS_THING = /^\s*(?:time\s?zones?|hours|customers?|clients?|markets?|accounts|companies|speaking|language)\b/i;

export type Stated = Record<Field, Span[]>;

export function whatTheySaid(message: string): Stated {
  const before = (s: Span) => message.slice(Math.max(0, s.start - 40), s.start);
  const after = (s: Span) => message.slice(s.end, s.end + 30);

  const country = findPlaces(message, true)
    .filter((p) => !RULED_OUT_BEFORE.test(before(p)) && !PLACE_AS_THING.test(after(p)) && !PERSON_NAMED.test(before(p)))
    .filter((p) => !/^[\s-]*only\b/i.test(after(p)) || !/\b(?:no|not)\s+(?:\w+\s+)?$/i.test(before(p)));
  const salary = all(message, SALARY).filter((s) => !SALARY_NOT.test(after(s)) && !SALARY_NOT_BEFORE.test(before(s)));
  const level = all(message, LEVEL).filter((s) => !LEVEL_NOT_BEFORE.test(before(s)) && (!/^(?:senior|sr|junior|jr|staff|principal|mid)/i.test(s.text) || !LEVEL_NOT.test(after(s))));
  const role = all(message, ROLE).filter((s) => !ROLE_NOT.test(after(s)) && !ROLE_NOT_BEFORE.test(before(s)));
  const experience = all(message, EXPERIENCE).filter((s) => !EXPERIENCE_NOT.test(before(s)));
  return { role, level, country, salary, experience };
}

const QUESTIONS: Record<Field, string> = {
  role: "What role are you looking for?",
  level: "What level are you targeting?",
  country: "Where are you based or authorized to work?",
  salary: "What yearly pay are you targeting?",
  experience: "Can you tell me a little about your past experience?",
};

/** Drop the questions the message already answers. */
export function questionsLeft(asked: Field[], message: string): string[] {
  const said = whatTheySaid(message);
  return asked.filter((f) => said[f].length === 0).map((f) => QUESTIONS[f]);
}
