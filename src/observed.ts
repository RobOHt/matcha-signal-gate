// What I saw on matcha.fm as a visitor on December 21, 2026, checked again on December 23.
// Links and short quotes only. The listings belong to Matcha, so none of their text is copied here.
import type { Field } from "./chat";
import type { Posting } from "./dedupe";

export interface Seen extends Posting {
  id: string;
  badge: string[];
  quote?: string;
}

const page = (id: string) => `https://matcha.fm/new-job/${id}`;
export const link = (s: Seen) => page(s.id);

const DIALOG = {
  company: "360dialog GmbH",
  title: "Senior Community Marketing Manager (with Tech Background) | Remote",
  badge: ["Worldwide"],
  regions: ["Worldwide"],
  body: "",
  // SHA-256 of the posting's text, first 16 characters. The same for all five.
  textHash: "3d64ddcc096249d9",
};

/** Five cards in a row on the first page of featured jobs. */
export const FIVE_COPIES: Seen[] = [
  "91518a10-b917-4f6e-9237-bb41877c8ac6",
  "d2f240de-5c16-4496-be40-de766d1c662a",
  "b179d7a6-dded-40a7-bd31-3e12222429d2",
  "d6381791-5f35-4ebb-bd90-a91ce6b6ae6a",
  "41c3cb73-06bd-4429-8e75-873149fbf47f",
].map((id) => ({ id, ...DIALOG }));

/** Listed under remote full stack jobs in Canada. */
export const HYBRID: Seen = {
  id: "d3ce4c2f-e3d2-437a-a150-c1261044ac33",
  company: "MedMe Health",
  title: "Sr. Full Stack Software Engineer (Backend - AI products)",
  badge: ["United States", "Canada"],
  regions: ["United States", "Canada"],
  body: "",
  textHash: "a84458f62aa7a10c",
  quote:
    "This is a hybrid position, based at our office located at the intersection of Adelaide and Spadina in Toronto, with in-person work required 2-3 days per week, aligned to operational needs.",
};

const ALL: Field[] = ["role", "level", "country", "salary", "experience"];
/** Eight messages sent to the homepage chat on December 21, what each one states, and what the chat missed. */
export const CHAT_RUN: Array<{ message: string; said: Field[]; missed: Field[]; note?: string }> = [
  { message: "New grad AI or full-stack software engineer at an early-stage startup using TypeScript, React, Python, or LangGraph. Remote from Canada (no US-only roles).", said: ["role", "level", "country"], missed: ["level"], note: "my own search, same answer on December 23" },
  { message: "Junior fullstack developer, remote in Canada, C$110k, 1 year shipping React and Node apps.", said: ALL, missed: [] },
  { message: "0 to 1 founding fullstack engineer looking for a funded startup with less than 10 people. Remote authorized to work in the EU or Canada.", said: ["role", "level", "country"], missed: ["country"], note: "the example in the box itself" },
  { message: "Entry-level backend engineer in Toronto, targeting 95k CAD, built FastAPI and Postgres services at two co-ops.", said: ALL, missed: [] },
  { message: "Staff ML engineer, fully remote US, $220k+, 8 years production PyTorch and distributed training.", said: ALL, missed: ["experience"] },
  { message: "Intern or new grad software engineer, remote worldwide, $80k+, Waterloo CS student.", said: ALL, missed: ["level", "country", "experience"] },
  { message: "Mid-level product engineer, TypeScript + React, remote UK, £85k, 3 years at fintech startups.", said: ALL, missed: [] },
  { message: "IC4 frontend engineer, remote in Spain, €75k-90k, 4 years Next.js design systems.", said: ALL, missed: ["experience"] },
];
