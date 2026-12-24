// Are two postings the same job? Compares company, title and text, in that order, and says why.
import { findPlaces } from "./places";
import { overlap, sentences, stripAccents, trigrams, words } from "./text";

export interface Posting {
  company: string;
  title: string;
  regions?: string[];
  salary?: string | null;
  body: string;
  /** Fingerprint of the full text, for comparing copies without storing the text twice. */
  textHash?: string;
}

export interface Verdict {
  same: boolean;
  why: string;
  titleScore: number;
  textScore: number;
}

const LEGAL = /\b(?:incorporated|inc|llc|ltd|limited|gmbh|ag|se|sarl|sas|sa|bv|nv|ab|oy|aps|pty|plc|corp|corporation|co|company|srl|spa|kg|ug)\b/g;
const HIRING_WORDS = /\b(?:careers?|jobs?|hiring|recruiting|recruitment|talent|team|hq)\b/g;

export function companyKey(name: string): string {
  return stripAccents(name)
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\.(?:com|io|ai|co|dev|app|net|org|eu|fm|xyz|tech|so|ca|de|fr|es|uk)(?:\/.*)?$/, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(LEGAL, " ")
    .replace(HIRING_WORDS, " ")
    .replace(/\s+/g, "");
}

// Job words in French, German and Spanish, longest first, so a translated posting can meet its original.
const TITLE_WORDS: Array<[string, string]> = Object.entries({
  "charge de recrutement": "recruiter", "chargee de recrutement": "recruiter", "responsable du recrutement": "recruiter",
  "charge de clientele": "account manager", "chargee de clientele": "account manager",
  "responsable de compte": "account manager", "gestionnaire de comptes": "account manager", "responsable grands comptes": "key account manager",
  "service client": "customer support", "support client": "customer support", "relation client": "customer success", "reussite client": "customer success", "succes client": "customer success", "succes clients": "customer success",
  "chef de projet": "project manager", "cheffe de projet": "project manager", "chef de produit": "product manager", "cheffe de produit": "product manager",
  "developpeur": "developer", "developpeuse": "developer", "ingenieur": "engineer", "ingenieure": "engineer", "logiciel": "software", "logiciels": "software",
  "donnees": "data", "analyste": "analyst", "comptable": "accountant", "juriste": "counsel", "redacteur": "writer", "redactrice": "writer", "technique": "technical",
  "concepteur": "designer", "conceptrice": "designer", "produit": "product", "produits": "product", "ventes": "sales", "commercial": "sales", "commerciale": "sales",
  "directeur": "director", "directrice": "director", "responsable": "manager", "gestionnaire": "manager", "principal": "principal", "adjoint": "assistant",
  "recruteur": "recruiter", "recruteuse": "recruiter", "paie": "payroll", "finances": "finance", "contenu": "content", "communaute": "community", "securite": "security", "exploitation": "operations", "operations": "operations",
  "softwareentwickler": "software developer", "softwareentwicklerin": "software developer", "softwareingenieur": "software engineer", "entwickler": "developer", "entwicklerin": "developer",
  "ingenieurin": "engineer", "daten": "data", "dateningenieur": "data engineer", "datenanalyst": "data analyst", "datenanalystin": "data analyst", "produktmanager": "product manager", "produktmanagerin": "product manager", "projektmanager": "project manager", "projektmanagerin": "project manager", "produktdesigner": "product designer", "produktdesignerin": "product designer",
  "kundenerfolg": "customer success", "kundenbetreuung": "customer support", "kundenservice": "customer support", "kundensupport": "customer support", "kundenbetreuer": "account manager", "kundenbetreuerin": "account manager",
  "vertrieb": "sales", "vertriebsmitarbeiter": "sales representative", "vertriebsleiter": "sales manager", "leiter": "manager", "leiterin": "manager", "leitender": "lead", "leitende": "lead", "leitung": "manager", "buchhalter": "accountant", "buchhalterin": "accountant", "personalreferent": "recruiter", "personalreferentin": "recruiter", "redakteur": "editor", "redakteurin": "editor", "inhalte": "content", "technischer": "technical", "technische": "technical", "sicherheit": "security", "betrieb": "operations", "lohnbuchhalter": "payroll accountant", "lohnbuchhaltung": "payroll",
  "conseiller clientele": "customer support representative", "conseillere clientele": "customer support representative", "analyste financier": "financial analyst", "analyste financiere": "financial analyst", "controleur de gestion": "financial controller", "chef d equipe": "team lead", "cheffe d equipe": "team lead", "assistant de direction": "executive assistant", "assistante de direction": "executive assistant", "gestionnaire de paie": "payroll specialist", "gestionnaire de la paie": "payroll specialist", "technicien": "technician", "technicienne": "technician", "specialiste": "specialist", "charge de": "manager", "chargee de": "manager", "marque": "brand", "croissance": "growth", "recherche": "research", "chercheur": "researcher", "chercheuse": "researcher", "qualite": "quality", "juridique": "legal", "avocat": "lawyer", "avocate": "lawyer",
  "teamleiter": "team lead", "teamleiterin": "team lead", "teamleitung": "team lead", "kundenberater": "customer support representative", "kundenberaterin": "customer support representative", "finanzanalyst": "financial analyst", "finanzanalystin": "financial analyst", "finanzbuchhalter": "accountant", "finanzbuchhalterin": "accountant", "sachbearbeiter": "specialist", "sachbearbeiterin": "specialist", "mitarbeiter": "representative", "mitarbeiterin": "representative", "spezialist": "specialist", "spezialistin": "specialist", "assistenz der geschaftsfuhrung": "executive assistant", "qualitatssicherung": "quality assurance", "forschung": "research", "marke": "brand", "wachstum": "growth", "einkaufer": "buyer", "einkauf": "procurement", "personalvermittler": "recruiter", "recht": "legal", "syndikusrechtsanwalt": "counsel",
  "atencion al cliente": "customer support", "exito del cliente": "customer success", "lider de equipo": "team lead", "jefe de equipo": "team lead", "jefa de equipo": "team lead", "ejecutivo de cuentas": "account executive", "ejecutiva de cuentas": "account executive", "representante": "representative", "especialista": "specialist", "financiero": "financial", "financiera": "financial", "asistente ejecutivo": "executive assistant", "asistente ejecutiva": "executive assistant", "gestor": "manager", "gestora": "manager", "lider": "lead", "marca": "brand", "crecimiento": "growth", "investigador": "researcher", "investigadora": "researcher", "calidad": "quality", "abogado": "lawyer", "abogada": "lawyer", "desarrollo": "development", "compras": "procurement", "comercial": "sales",
  "ingeniero": "engineer", "ingeniera": "engineer", "desarrollador": "developer", "desarrolladora": "developer", "datos": "data", "analista": "analyst", "gerente": "manager", "jefe": "manager", "jefa": "manager", "encargado": "manager", "encargada": "manager", "contable": "accountant", "contador": "accountant", "contadora": "accountant", "disenador": "designer", "disenadora": "designer", "producto": "product", "proyecto": "project", "proyectos": "project", "cuentas": "account", "cuenta": "account", "exito": "success", "cliente": "customer", "clientes": "customer", "atencion": "support", "soporte": "support", "reclutador": "recruiter", "reclutadora": "recruiter", "seguridad": "security", "contenido": "content", "contenidos": "content", "redactor": "writer", "redactora": "writer", "tecnico": "technical", "tecnica": "technical", "nominas": "payroll", "operaciones": "operations", "comunidad": "community", "director de": "director", "responsable de": "manager",
}).sort((a, b) => b[0].length - a[0].length) as Array<[string, string]>;

const ABBREVIATIONS: Record<string, string> = {
  sr: "senior", snr: "senior", jr: "junior", eng: "engineer", engr: "engineer", dev: "developer", developer: "engineer", programmer: "engineer", swe: "software engineer", sde: "software engineer",
  mgr: "manager", rep: "representative", reps: "representative", ae: "account executive", sdr: "sales development representative", bdr: "business development representative", csm: "customer success manager", pm: "product manager",
  frontend: "front end", backend: "back end", fullstack: "full stack", ml: "machine learning", qa: "quality assurance", ops: "operations", hr: "human resources", ux: "ux", ui: "ui", iii: "3", ii: "2", i: "1", iv: "4", intl: "international",
};

const FILLER = new Set(["remote", "remotely", "fully", "100", "worldwide", "anywhere", "global", "hybrid", "the", "a", "an", "of", "and", "for", "to", "in", "at", "with", "de", "des", "du", "la", "le", "les", "der", "die", "das", "und", "et", "y", "el", "los", "las", "del", "fur", "im", "en", "m", "f", "d", "w", "x", "h", "e", "div", "gn", "all", "genders", "full", "time", "fulltime", "permanent", "contract", "homeoffice", "home", "office", "teletravail", "remoto", "job", "role", "opening", "new", "urgent", "now", "team"]);
const RANKS = ["intern", "junior", "associate", "mid", "intermediate", "senior", "staff", "principal", "lead", "director", "head", "vp", "chief", "manager", "1", "2", "3", "4", "5"];

export function titleParts(title: string, company = ""): { core: Set<string>; ranks: Set<string>; places: Set<string> } {
  const places = new Set(findPlaces(title).filter((p) => p.code !== "WORLD").map((p) => p.text.toLowerCase()));
  let t = stripAccents(title).toLowerCase();
  // full stack must survive the filler list, which drops "full" from "full time"
  t = t.replace(/\bfull[\s-]?stack\b/g, "fullstack");
  for (const [from, to] of TITLE_WORDS) t = t.replace(new RegExp(`(?<![a-z])${from}(?:\\([a-z]+\\)|[*:_/]in(?:nen)?)?(?![a-z])`, "g"), to);
  for (const p of places) t = t.replace(stripAccents(p), " ");
  t = t.replace(/[$€£]\s?[\d.,]+\s?k?(?:\s?[-–]\s?[$€£]?\s?[\d.,]+\s?k?)?/g, " ");
  const companyWords = new Set(words(company.replace(/\.(?:com|io|ai|co|dev|app|fm)\b/, "")));
  const core = new Set<string>();
  const ranks = new Set<string>();
  for (const raw of words(t))
    for (const w of (ABBREVIATIONS[raw] ?? raw).split(" ").map((x) => (x === "developer" ? "engineer" : x))) {
      if (FILLER.has(w) || companyWords.has(w)) continue;
      (RANKS.includes(w) ? ranks : core).add(w);
    }
  return { core, ranks, places };
}

const STOPWORDS: Record<string, Set<string>> = {
  en: new Set("the and you our with for will are your this that from have who".split(" ")),
  fr: new Set("les des vous nous avec pour votre notre dans une est sur qui aux".split(" ")),
  de: new Set("und die der das mit fur wir sie ist den ein eine von im auf dich du".split(" ")),
  es: new Set("los las con para una que nuestro nuestra del por tu en el es y".split(" ")),
};
const LANGUAGE_NAMES: Record<string, string> = { en: "English", fr: "French", de: "German", es: "Spanish" };

export function language(text: string): string {
  const w = words(text);
  let best = "en";
  let bestScore = 0;
  for (const [lang, set] of Object.entries(STOPWORDS)) {
    const score = w.filter((x) => set.has(x)).length;
    if (score > bestScore) [best, bestScore] = [lang, score];
  }
  return best;
}

const NUMBER_WORDS: Record<string, string> = Object.fromEntries(
  [
    "one un une ein eine uno una",
    "two deux zwei dos",
    "three trois drei tres",
    "four quatre vier cuatro",
    "five cinq funf cinco",
    "six six sechs seis",
    "seven sept sieben siete",
    "eight huit acht ocho",
    "nine neuf neun nueve",
    "ten dix zehn diez",
    "eleven onze elf once",
    "twelve douze zwolf doce",
  ].flatMap((row, i) => row.split(" ").map((w) => [w, String(i + 1)]))
);

/** What survives translation: numbers, places, product names and acronyms. Single "one"s are too common to count. */
function anchors(p: Posting): Set<string> {
  const out = new Set<string>();
  for (const w of words(p.body)) if (NUMBER_WORDS[w] && NUMBER_WORDS[w] !== "1") out.add(NUMBER_WORDS[w]);
  for (const m of p.body.matchAll(/\d+(?:[.,\s]\d{3})*(?:[.,]\d+)?/g)) out.add(m[0].replace(/[.,\s]/g, ""));
  for (const h of findPlaces(p.body)) if (!h.people) out.add(`@${h.code}`);
  for (const m of p.body.matchAll(/(?<=[\p{Ll},;:(]\s)\p{Lu}[\p{L}\p{N}+#.-]+/gu)) if (!findPlaces(m[0]).length) out.add(stripAccents(m[0]).toLowerCase().replace(/[.-]+$/, ""));
  for (const m of p.body.matchAll(/\b[\p{Lu}\p{N}]{2,}\b/gu)) out.add(m[0].toLowerCase());
  return out;
}

/** Share of the anchors on one side that the other side has too. German capitalizes every noun, so it is never the side being counted. */
function anchorScore(a: Posting, b: Posting, langA: string): { score: number; shared: number } {
  const [from, to] = langA === "de" ? [anchors(b), anchors(a)] : [anchors(a), anchors(b)];
  const other = langA === "de" ? a : b;
  const text = stripAccents(other.body).toLowerCase();
  const shared = [...from].filter((x) => to.has(x) || (x.length > 3 && text.includes(x))).length;
  return { score: from.size ? shared / from.size : 0, shared };
}

/** Only the sentences about the work itself, without the company introduction and the benefits. */
function duties(p: Posting): string {
  return sentences(p.body)
    .filter((x) => /\b(?:you|you'll|your)\b/i.test(x.text) && !/\b(?:we\s+offer|benefits?|holidays?|vacation|insurance|equity|bonus|perks|stipend|package|pension|laptop|parental)\b/i.test(x.text))
    .map((x) => x.text)
    .join(" ");
}

const setScore = (a: Set<string>, b: Set<string>) => {
  if (!a.size && !b.size) return 1;
  const shared = [...a].filter((x) => b.has(x)).length;
  return shared / (a.size + b.size - shared || 1);
};
const equal = (a: Set<string>, b: Set<string>) => a.size === b.size && [...a].every((x) => b.has(x));

export function sameJob(a: Posting, b: Posting): Verdict {
  const keyA = companyKey(a.company);
  const keyB = companyKey(b.company);
  const ta = titleParts(a.title, a.company);
  const tb = titleParts(b.title, b.company);
  const titleScore = setScore(ta.core, tb.core);
  const { jaccard, contained } = overlap(trigrams(a.body), trigrams(b.body));
  const out = (same: boolean, why: string, textScore = jaccard): Verdict => ({ same, why, titleScore, textScore });

  if (!keyA || !keyB || !(keyA === keyB || (Math.min(keyA.length, keyB.length) >= 5 && (keyA.startsWith(keyB) || keyB.startsWith(keyA)))))
    return out(false, "different companies");
  if (a.textHash && a.textHash === b.textHash) return out(true, "the same company and word for word the same text", 1);
  if (!equal(ta.ranks, tb.ranks) && ta.ranks.size + tb.ranks.size > 0 && jaccard < 0.9) {
    const translated = language(a.body) !== language(b.body);
    if (!translated) return out(false, "different level in the title");
  }

  const langA = language(a.body);
  const langB = language(b.body);
  const both = `${LANGUAGE_NAMES[langA]} and ${LANGUAGE_NAMES[langB]}`;
  if (langA !== langB) {
    const { score, shared } = anchorScore(a, b, langA);
    if (titleScore >= 0.5 && score >= 0.4) return out(true, `same title in ${both}, and the same numbers, places and names in the text`, score);
    if (score >= 0.6 && shared >= 4) return out(true, `translated text (${both}) with the same numbers, places and names`, score);
    return out(false, `written in ${both}, and the details do not line up`, score);
  }

  // When each text names a place the other does not, they are two territories, unless the rest is a plain copy.
  const named = (p: Posting) => new Set(findPlaces(`${p.title}. ${p.body}`).filter((x) => x.code !== "WORLD" && !x.people).map((x) => x.text.toLowerCase()));
  const [placesA, placesB] = [named(a), named(b)];
  const swapped = [...placesA].some((x) => !placesB.has(x)) && [...placesB].some((x) => !placesA.has(x));
  const territory = /\b(?:territor(?:y|ies)|quota|patch|book\s+of\s+business|target|seat|region)\b/i;
  if (swapped && (jaccard < 0.9 || (jaccard < 0.97 && territory.test(a.body) && territory.test(b.body))))
    return out(false, "same kind of role, but each text names its own territory");

  const work = overlap(trigrams(duties(a)), trigrams(duties(b))).jaccard;
  if (jaccard >= 0.8) return out(true, `${Math.round(jaccard * 100)}% of the text is identical`);
  if (titleScore >= 0.99 && (jaccard >= 0.6 || (work >= 0.45 && contained >= 0.5))) return out(true, `same title, and ${Math.round(contained * 100)}% of the shorter text appears in the other`);
  if (titleScore >= 0.5 && work >= 0.6 && jaccard >= 0.5) return out(true, `close title, and ${Math.round(jaccard * 100)}% of the text is identical`);
  return out(false, titleScore >= 0.99 ? "same title, but the text describes different work" : "different title and different text");
}

export interface Group<T> {
  members: T[];
  why: string;
}

/** Group a feed. Each posting joins the first group whose first member is the same job. */
export function groupPostings<T extends Posting>(postings: T[]): Group<T>[] {
  const groups: Group<T>[] = [];
  for (const p of postings) {
    let joined = false;
    for (const g of groups) {
      const v = sameJob(g.members[0], p);
      if (v.same) {
        g.members.push(p);
        g.why = v.why;
        joined = true;
        break;
      }
    }
    if (!joined) groups.push({ members: [p], why: "" });
  }
  return groups;
}
