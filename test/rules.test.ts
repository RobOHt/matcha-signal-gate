// Regression tests for the three checks. I wrote these alongside the rules, so passing them only shows
// that nothing broke. How often the rules are right on unseen cases is measured in eval/.
import { describe, expect, it } from "vitest";
import { questionsLeft, whatTheySaid, type Field } from "../src/chat";
import { companyKey, groupPostings, sameJob, type Posting } from "../src/dedupe";
import { CHAT_RUN, FIVE_COPIES, HYBRID } from "../src/observed";
import { badgeCodes, covered, findPlaces } from "../src/places";
import { checkRemote } from "../src/remote";
import { sentences } from "../src/text";
import { BADGES, PAIRS } from "../web/src/examples";

const kinds = (text: string, ...badge: string[]) => checkRemote(text, badge).map((f) => f.kind);

describe("what I ran into on matcha.fm", () => {
  it("turns the five 360dialog cards into one", () => {
    const groups = groupPostings([...FIVE_COPIES, HYBRID]);
    expect(groups.map((g) => g.members.length)).toEqual([5, 1]);
  });

  it("notices the office days in the MedMe posting", () => {
    expect(kinds(HYBRID.quote!, ...HYBRID.badge)).toEqual(["office_days"]);
  });

  it.each(CHAT_RUN.map((r) => [r.message, r.missed] as const))("finds what the chat missed in: %s", (message, missed) => {
    const said = whatTheySaid(message);
    for (const field of missed) expect(said[field], field).not.toHaveLength(0);
  });

  it("does not ask for the level again after 'new grad'", () => {
    const asked: Field[] = ["level", "salary"];
    expect(questionsLeft(asked, CHAT_RUN[0].message)).toEqual(["What yearly pay are you targeting?"]);
  });
});

describe("the example buttons on the page", () => {
  it.each(PAIRS.map((p) => [p.label, p] as const))("%s", (_, p) => expect(sameJob(p.a, p.b).same).toBe(p.same));
  it.each(BADGES.map((b) => [b.label, b] as const))("%s", (_, b) => expect(checkRemote(b.text, b.badge.split(", ")).length > 0).toBe(b.holds));
});

describe("remote check", () => {
  it.each([
    "The team is in our Austin office three days a week.",
    "Tuesdays and Thursdays we are together at the studio.",
    "We ask everyone to come into the office on Mondays.",
  ])("holds: %s", (t) => expect(kinds(t, "United States")).toEqual(["office_days"]));

  it.each([
    "We are not hybrid and never will be.",
    "You will build our hybrid cloud platform.",
    "There is an office in Toronto and nobody has to be there.",
    "We meet twice a year for an offsite in Lisbon.",
    "You will overlap with our team at least four hours a day.",
    "Reply to customers within two hours of the first message.",
  ])("lets through: %s", (t) => expect(kinds(t, "Canada")).toEqual([]));

  it("compares work authorization with the badge", () => {
    const t = "You must be authorized to work in the United States.";
    expect(kinds(t, "Canada")).toEqual(["work_authorization"]);
    expect(kinds(t, "Worldwide")).toEqual(["work_authorization"]);
    expect(kinds(t, "United States")).toEqual([]);
  });

  it("points at the exact sentence", () => {
    const text = "Fully remote role. You will spend 2 days per week in our Berlin office. Great pay.";
    const [f] = checkRemote(text, ["Germany"]);
    expect(text.slice(f.start, f.end)).toBe("You will spend 2 days per week in our Berlin office.");
  });
});

describe("duplicate check", () => {
  const base: Posting = {
    company: "Northfold Inc.",
    title: "Senior Backend Engineer",
    body: "You will own the ledger that settles payouts for eight thousand merchants. We write Go, run PostgreSQL, and ship every day. You will work with two product engineers and a designer, and be on call one week in six.",
  };

  it("merges a repost with a new title and an added line", () =>
    expect(sameJob(base, { ...base, company: "Northfold", title: "Sr. Back-end Engineer (Remote)", body: `We are growing. ${base.body}` }).same).toBe(true));

  it("keeps a different level apart", () =>
    expect(sameJob(base, { ...base, title: "Staff Backend Engineer", body: `${base.body} You will set direction for four teams.` }).same).toBe(false));

  it("keeps the same title at two companies apart", () => expect(sameJob(base, { ...base, company: "Southfold" }).same).toBe(false));

  it("keeps the same title on another team apart", () =>
    expect(sameJob(base, { ...base, body: "Run the search index for our help center. You will tune ranking in Python, own the crawler, and sit with the support team every week." }).same).toBe(false));

  it("does not depend on the order of the two postings", () => {
    const other = { ...base, title: "Backend Engineer, Senior" };
    expect(sameJob(base, other).same).toBe(sameJob(other, base).same);
  });

  it.each([
    ["Northfold Inc.", "northfold"],
    ["northfold.io", "northfold"],
    ["Northfold Careers", "northfold"],
    ["Nörthfold GmbH", "northfold"],
  ])("reads %s as %s", (name, key) => expect(companyKey(name)).toBe(key));
});

describe("places", () => {
  it("does not read the word us as a country in a posting", () => expect(findPlaces("Join us in this role")).toEqual([]));
  it("does not read US$ as a country", () => expect(findPlaces("Pay is US$65k to US$75k")).toEqual([]));
  it("reads US in capitals", () => expect(findPlaces("Open to US residents").map((p) => p.code)).toEqual(["US"]));
  it("knows that Europe covers Portugal and not Brazil", () => {
    const europe = badgeCodes(["Europe"]);
    expect(covered("PT", europe)).toBe(true);
    expect(covered("BR", europe)).toBe(false);
  });
  it("splits sentences without breaking U.S. or 3.5", () =>
    expect(sentences("Open to U.S. residents. Pay is 3.5% above market. Apply now").map((s) => s.text)).toEqual([
      "Open to U.S. residents.",
      "Pay is 3.5% above market.",
      "Apply now",
    ]));
});
