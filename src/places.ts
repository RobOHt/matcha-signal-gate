// Countries, the cities and states that imply them, and the regions that contain them.
// Row: code | country names ; people and languages | cities, states and provinces | regions
const TABLE = `
US|united states of america,united states,usa,u.s.a.,u.s.,the states,america,états-unis,etats-unis,estados unidos,vereinigte staaten;american,americans|new york city,new york,nyc,san francisco,bay area,silicon valley,los angeles,austin,boston,seattle,chicago,denver,miami,atlanta,dallas,houston,philadelphia,san diego,portland,phoenix,nashville,minneapolis,detroit,salt lake city,pittsburgh,charlotte,raleigh,brooklyn,manhattan,columbus,tampa,orlando,las vegas,sacramento,kansas city,st. louis,washington dc,washington d.c.,texas,california,colorado,florida,illinois,massachusetts,arizona,oregon,utah,ohio,michigan,north carolina,south carolina,tennessee,virginia,pennsylvania,new jersey,minnesota,wisconsin,missouri,maryland,connecticut,nevada,indiana,kentucky,oklahoma,louisiana,alabama,iowa,kansas,nebraska,idaho,montana,hawaii,alaska,vermont,new mexico,new hampshire,rhode island,boulder,san jose,oakland,palo alto,boise,omaha,tulsa,reno,tucson,madison,milwaukee,cleveland,cincinnati,buffalo,des moines,albuquerque,anchorage,honolulu,baltimore,richmond,savannah,memphis,new orleans|NA
CA|canada,kanada,canadá;canadian,canadians|toronto,vancouver,montreal,montréal,ottawa,calgary,edmonton,winnipeg,halifax,waterloo,kitchener,quebec city,quebec,québec,ontario,british columbia,alberta,manitoba,saskatchewan,nova scotia,new brunswick,mississauga,saskatoon,regina|NA
MX|mexico,méxico,mexique,mexiko;mexican|mexico city,cdmx,guadalajara,monterrey,tijuana,puebla,queretaro,mérida,merida|NA,LATAM
GB|united kingdom,great britain,britain,england,scotland,wales,northern ireland,u.k.,royaume-uni,reino unido,vereinigtes königreich,grossbritannien,großbritannien;british|london,manchester,edinburgh,glasgow,bristol,leeds,liverpool,birmingham,belfast,cardiff,brighton,sheffield,newcastle,nottingham,shoreditch,farringdon,cambridge,oxford,reading,southampton,york,bath,exeter|EUROPE,EMEA
IE|ireland,irlande,irland,irlanda;irish|dublin,cork,galway,limerick|EU,EUROPE,EMEA
FR|france,frankreich,francia;french|paris,lyon,marseille,toulouse,bordeaux,lille,nantes,strasbourg,montpellier|EU,EUROPE,EMEA
DE|germany,deutschland,allemagne,alemania;german|berlin,munich,münchen,hamburg,frankfurt,cologne,köln,stuttgart,düsseldorf,dusseldorf,leipzig,dresden|EU,EUROPE,EMEA,DACH
AT|austria,österreich,autriche;austrian|vienna,wien,graz,salzburg,linz|EU,EUROPE,EMEA,DACH
CH|switzerland,schweiz,suisse,suiza;swiss|zurich,zürich,geneva,basel,lausanne,bern|EUROPE,EMEA,DACH
NL|netherlands,the netherlands,holland,pays-bas,niederlande,países bajos;dutch|amsterdam,rotterdam,utrecht,eindhoven,the hague,den haag|EU,EUROPE,EMEA,BENELUX
BE|belgium,belgique,belgien,bélgica;belgian|brussels,antwerp,ghent,leuven|EU,EUROPE,EMEA,BENELUX
LU|luxembourg||EU,EUROPE,EMEA,BENELUX
ES|spain,españa,espagne,spanien;spanish|madrid,barcelona,valencia,seville,sevilla,malaga,málaga,bilbao|EU,EUROPE,EMEA
PT|portugal;portuguese|lisbon,lisboa,porto,braga,coimbra|EU,EUROPE,EMEA
IT|italy,italia,italie,italien;italian|rome,milan,milano,turin,torino,bologna,naples,florence|EU,EUROPE,EMEA
GR|greece;greek|athens,thessaloniki|EU,EUROPE,EMEA
SE|sweden;swedish|stockholm,gothenburg,göteborg,malmö,malmo,uppsala|EU,EUROPE,EMEA,NORDICS
NO|norway;norwegian|oslo,bergen,trondheim|EUROPE,EMEA,NORDICS
DK|denmark;danish|copenhagen,københavn,aarhus|EU,EUROPE,EMEA,NORDICS
FI|finland;finnish|helsinki,tampere,espoo|EU,EUROPE,EMEA,NORDICS
IS|iceland;icelandic|reykjavik|EUROPE,EMEA,NORDICS
PL|poland,pologne,polen,polonia;polish|warsaw,krakow,kraków,wroclaw,wrocław,gdansk,gdańsk,poznan,poznań,lodz,łódź|EU,EUROPE,EMEA,CEE
CZ|czech republic,czechia;czech|prague,praha,brno,ostrava|EU,EUROPE,EMEA,CEE
SK|slovakia;slovak|bratislava,kosice|EU,EUROPE,EMEA,CEE
HU|hungary;hungarian|budapest,debrecen|EU,EUROPE,EMEA,CEE
RO|romania;romanian|bucharest,cluj,cluj-napoca,timisoara,iasi|EU,EUROPE,EMEA,CEE
BG|bulgaria;bulgarian|sofia,plovdiv,varna|EU,EUROPE,EMEA,CEE
HR|croatia;croatian|zagreb,split,rijeka|EU,EUROPE,EMEA,CEE
SI|slovenia;slovenian|ljubljana,maribor|EU,EUROPE,EMEA,CEE
RS|serbia;serbian|belgrade,novi sad|EUROPE,EMEA,CEE
BA|bosnia,bosnia and herzegovina;bosnian|sarajevo|EUROPE,EMEA,CEE
ME|montenegro|podgorica|EUROPE,EMEA,CEE
MK|north macedonia,macedonia|skopje|EUROPE,EMEA,CEE
AL|albania;albanian|tirana|EUROPE,EMEA,CEE
XK|kosovo|pristina|EUROPE,EMEA,CEE
EE|estonia;estonian|tallinn,tartu|EU,EUROPE,EMEA,CEE,BALTICS
LV|latvia;latvian|riga|EU,EUROPE,EMEA,CEE,BALTICS
LT|lithuania;lithuanian|vilnius,kaunas|EU,EUROPE,EMEA,CEE,BALTICS
UA|ukraine;ukrainian|kyiv,kiev,lviv,kharkiv,odesa,odessa,dnipro|EUROPE,EMEA,CEE
MD|moldova|chisinau|EUROPE,EMEA,CEE
BY|belarus|minsk|EUROPE,EMEA,CEE
RU|russia;russian|moscow,saint petersburg,st. petersburg|EUROPE,EMEA
CY|cyprus;cypriot|nicosia,limassol|EU,EUROPE,EMEA
MT|malta;maltese|valletta|EU,EUROPE,EMEA
TR|turkey,türkiye,turkiye;turkish|istanbul,ankara,izmir|EUROPE,EMEA,MENA
IL|israel;israeli|tel aviv,haifa,jerusalem|EMEA,MENA
AE|united arab emirates,uae,the emirates;emirati|dubai,abu dhabi,sharjah|EMEA,MENA,GCC
SA|saudi arabia,ksa;saudi|riyadh,jeddah|EMEA,MENA,GCC
QA|qatar|doha|EMEA,MENA,GCC
KW|kuwait|kuwait city|EMEA,MENA,GCC
BH|bahrain|manama|EMEA,MENA,GCC
OM|oman|muscat|EMEA,MENA,GCC
JO|jordan;jordanian|amman|EMEA,MENA
LB|lebanon;lebanese|beirut|EMEA,MENA
EG|egypt;egyptian|cairo,alexandria|EMEA,MENA,AFRICA
MA|morocco;moroccan|casablanca,rabat,marrakech|EMEA,MENA,AFRICA
TN|tunisia;tunisian|tunis|EMEA,MENA,AFRICA
DZ|algeria;algerian|algiers|EMEA,MENA,AFRICA
NG|nigeria;nigerian|lagos,abuja,ibadan|EMEA,AFRICA
KE|kenya;kenyan|nairobi,mombasa|EMEA,AFRICA
GH|ghana;ghanaian|accra,kumasi|EMEA,AFRICA
ZA|south africa;south african|cape town,johannesburg,durban,pretoria,joburg|EMEA,AFRICA
RW|rwanda;rwandan|kigali|EMEA,AFRICA
UG|uganda;ugandan|kampala|EMEA,AFRICA
TZ|tanzania;tanzanian|dar es salaam|EMEA,AFRICA
ET|ethiopia;ethiopian|addis ababa|EMEA,AFRICA
SN|senegal;senegalese|dakar|EMEA,AFRICA
CI|ivory coast,côte d'ivoire,cote d'ivoire|abidjan|EMEA,AFRICA
CM|cameroon|douala,yaounde|EMEA,AFRICA
ZW|zimbabwe|harare|EMEA,AFRICA
ZM|zambia|lusaka|EMEA,AFRICA
BW|botswana|gaborone|EMEA,AFRICA
MU|mauritius|port louis|EMEA,AFRICA
IN|india;indian|bangalore,bengaluru,mumbai,delhi,new delhi,hyderabad,pune,chennai,kolkata,gurgaon,gurugram,noida,ahmedabad,jaipur,kochi|APAC,ASIA
PK|pakistan;pakistani|karachi,lahore,islamabad|APAC,ASIA
BD|bangladesh;bangladeshi|dhaka,chittagong|APAC,ASIA
LK|sri lanka;sri lankan|colombo|APAC,ASIA
NP|nepal;nepali|kathmandu|APAC,ASIA
SG|singapore;singaporean||APAC,ASIA,SEA
MY|malaysia;malaysian|kuala lumpur,penang|APAC,ASIA,SEA
ID|indonesia;indonesian|jakarta,bali,bandung,surabaya|APAC,ASIA,SEA
PH|philippines,the philippines;filipino,filipina|manila,cebu,davao,makati|APAC,ASIA,SEA
TH|thailand;thai|bangkok,chiang mai,phuket|APAC,ASIA,SEA
VN|vietnam;vietnamese|hanoi,ho chi minh city,saigon,da nang|APAC,ASIA,SEA
KH|cambodia|phnom penh|APAC,ASIA,SEA
CN|china;chinese|shanghai,beijing,shenzhen,guangzhou,hangzhou|APAC,ASIA
HK|hong kong||APAC,ASIA
TW|taiwan;taiwanese|taipei|APAC,ASIA
JP|japan;japanese|tokyo,osaka,kyoto,fukuoka|APAC,ASIA
KR|south korea,korea;korean|seoul,busan|APAC,ASIA
KZ|kazakhstan|almaty,astana|ASIA
UZ|uzbekistan|tashkent|ASIA
GE|georgia;georgian|tbilisi,batumi|EUROPE,EMEA
AM|armenia;armenian|yerevan|EUROPE,EMEA
AZ|azerbaijan|baku|EUROPE,EMEA
AU|australia;australian,aussie|sydney,melbourne,brisbane,perth,adelaide,canberra,gold coast,hobart,darwin,geelong,queensland,new south wales,tasmania|APAC,OCEANIA
NZ|new zealand;kiwi|auckland,wellington,christchurch|APAC,OCEANIA
BR|brazil,brasil,brésil,brasilien;brazilian|sao paulo,são paulo,rio de janeiro,belo horizonte,florianopolis,florianópolis,curitiba,porto alegre,recife,brasilia,brasília|LATAM
AR|argentina;argentinian,argentine|buenos aires,cordoba,córdoba,rosario,mendoza|LATAM
CO|colombia,colombie,kolumbien;colombian|bogota,bogotá,medellin,medellín,cali,barranquilla|LATAM
CL|chile;chilean|santiago,valparaiso|LATAM
PE|peru,perú;peruvian|lima,arequipa,cusco|LATAM
UY|uruguay;uruguayan|montevideo|LATAM
PY|paraguay|asuncion,asunción|LATAM
BO|bolivia|la paz,santa cruz de la sierra|LATAM
EC|ecuador;ecuadorian|quito,guayaquil|LATAM
VE|venezuela;venezuelan|caracas|LATAM
CR|costa rica;costa rican|san josé|LATAM
PA|panama,panamá|panama city|LATAM
GT|guatemala|guatemala city|LATAM
SV|el salvador|san salvador|LATAM
HN|honduras|tegucigalpa|LATAM
NI|nicaragua|managua|LATAM
DO|dominican republic|santo domingo|LATAM,CARIBBEAN
PR|puerto rico|san juan|LATAM,CARIBBEAN
JM|jamaica;jamaican|kingston|LATAM,CARIBBEAN
TT|trinidad and tobago,trinidad|port of spain|LATAM,CARIBBEAN
BB|barbados|bridgetown|LATAM,CARIBBEAN
`;

const REGION_NAMES: Record<string, string[]> = {
  WORLD: ["worldwide", "weltweit", "monde entier", "todo el mundo", "world wide", "world-wide", "anywhere in the world", "anywhere", "global", "globally", "around the world", "any country", "international", "location independent", "location-independent", "fully distributed worldwide"],
  EU: ["european union", "eu countries"],
  EUROPE: ["europe", "european", "europa"],
  EMEA: ["emea"],
  MENA: ["mena", "middle east"],
  GCC: ["gcc", "gulf states", "the gulf"],
  AFRICA: ["africa", "african"],
  LATAM: ["latam", "latin america", "south america", "central america", "latin american"],
  CARIBBEAN: ["caribbean"],
  APAC: ["apac", "asia pacific", "asia-pacific"],
  ASIA: ["asia", "asian"],
  SEA: ["southeast asia", "south east asia", "south-east asia"],
  OCEANIA: ["oceania", "anz"],
  NA: ["north america", "north american"],
  NORDICS: ["nordics", "nordic countries", "nordic", "scandinavia", "scandinavian"],
  BALTICS: ["baltics", "baltic states"],
  BENELUX: ["benelux"],
  DACH: ["dach"],
  CEE: ["cee", "eastern europe", "central europe", "the balkans", "balkans"],
};

// Short codes are only trusted in capitals, because "us", "in" and "it" are also words. "US$" is money.
const CAPITAL_CODES: Array<[RegExp, string]> = [
  [/\bUS\b(?!\$)/g, "US"], [/\bNYC\b/g, "US"], [/\bSF\b/g, "US"], [/\bLA\b/g, "US"], [/\bDC\b/g, "US"],
  [/\bUK\b/g, "GB"], [/\bUAE\b/g, "AE"], [/\bGTA\b/g, "CA"], [/\bBC\b/g, "CA"], [/\bNZ\b(?!\$)/g, "NZ"], [/\bEU\b/g, "EU"], [/\bEEA\b/g, "EU"],
];
// Lowercase chat messages still say these unambiguously.
const LOOSE_CODES: Array<[RegExp, string]> = [
  [/\b(?:the|remote|remotely|from|based in|in|within|anywhere in|across)\s+(?:the\s+)?us\b(?!\s+(?:to|grow|a|know|all|both|in\s+the\s+office))/gi, "US"],
  [/\bus[\s-](?:based|citizen|remote|residents?|time|hours|timezones?)\b/gi, "US"],
  [/\b(?:nyc|sf bay)\b/gi, "US"], [/\buk\b/gi, "GB"], [/\beu\b/gi, "EU"], [/\bnz\b/gi, "NZ"], [/\bgta\b/gi, "CA"],
];

export const COUNTRY_REGIONS = new Map<string, Set<string>>();
const NAMES: Array<{ name: string; code: string }> = [];
const PEOPLE = new Set(["european", "african", "asian", "latin american", "north american", "scandinavian", "nordic"]);
for (const line of TABLE.trim().split("\n")) {
  const [code, names, places, regions] = line.split("|");
  const [countries, people = ""] = names.split(";");
  COUNTRY_REGIONS.set(code, new Set([code, "WORLD", ...regions.split(",")]));
  for (const name of [...countries.split(","), ...people.split(","), ...places.split(",")]) if (name) NAMES.push({ name, code });
  for (const name of people.split(",")) if (name) PEOPLE.add(name);
}
for (const [code, names] of Object.entries(REGION_NAMES)) for (const name of names) NAMES.push({ name, code });
NAMES.sort((a, b) => b.name.length - a.name.length);

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const CODE_BY_NAME = new Map(NAMES.map((n) => [n.name, n.code]));
const NAME_RE = new RegExp(`(?<![\\p{L}\\p{N}])(?:${NAMES.map((n) => esc(n.name)).join("|")})(?![\\p{L}\\p{N}])`, "giu");
// Names that are also ordinary words or first names, so they only count when capitalized.
const NEEDS_CAPITAL = new Set(["split", "cork", "jordan", "turkey", "georgia", "sofia", "florence", "regina", "chile", "bergen", "perth", "colombo", "austin", "phoenix", "charlotte", "polish", "swiss", "thai", "santiago", "victoria", "bern", "linz", "kiwi", "lima", "cali", "odessa", "kingston"]);

export interface PlaceHit {
  code: string;
  /** True for "French" or "Canadian", which can mean a language or a person and not a place. */
  people?: boolean;
  text: string;
  start: number;
  end: number;
}

/** Every place named in the text. `loose` also accepts lowercase short codes, for chat messages. */
export function findPlaces(text: string, loose = false): PlaceHit[] {
  const hits: PlaceHit[] = [];
  for (const m of text.matchAll(NAME_RE)) {
    const lower = m[0].toLowerCase();
    if (!loose && NEEDS_CAPITAL.has(lower) && !/^\p{Lu}/u.test(m[0])) continue;
    hits.push({ code: CODE_BY_NAME.get(lower)!, text: m[0], start: m.index, end: m.index + m[0].length, people: PEOPLE.has(lower) });
  }
  for (const [re, code] of loose ? [...CAPITAL_CODES, ...LOOSE_CODES] : CAPITAL_CODES)
    for (const m of text.matchAll(re)) {
      const start = m.index;
      const end = start + m[0].length;
      if (!hits.some((h) => start < h.end && end > h.start)) hits.push({ code, text: m[0], start, end });
    }
  return hits.sort((a, b) => a.start - b.start);
}

/** Codes a badge label stands for, e.g. "Canada" -> ["CA"], "US & Canada" -> ["US", "CA"]. */
export function badgeCodes(badge: string[]): string[] {
  const codes = badge.flatMap((label) => {
    const found = findPlaces(label, true).map((h) => h.code);
    if (/^\s*(?:us|usa)\s*$/i.test(label)) found.push("US");
    return found;
  });
  return [...new Set(codes)];
}

/** Is this country or region inside what the badge covers? */
export function covered(code: string, badge: string[]): boolean {
  if (badge.includes("WORLD") || badge.includes(code)) return true;
  const own = COUNTRY_REGIONS.get(code);
  if (own) return badge.some((b) => own.has(b));
  // A region is covered when every country in it is.
  const members = [...COUNTRY_REGIONS].filter(([, regions]) => regions.has(code));
  return members.length > 0 && members.every(([, regions]) => badge.some((b) => regions.has(b)));
}
