// The examples behind the buttons on the page. test/rules.test.ts holds each one to its label.
import type { Posting } from "@core/dedupe";
import { HYBRID } from "@core/observed";

const SHARED =
  "You will own the onboarding of new clinics from the signed contract to the first live week. You will run kickoff calls, import their patient lists, train front desk staff and hand over to support. We are 24 people across nine time zones and we write things down.";

export const PAIRS: Array<{ label: string; same: boolean; a: Posting; b: Posting }> = [
  {
    label: "A repost with a new title",
    same: true,
    a: { company: "Harbourlight Inc.", title: "Sr. Onboarding Manager (Remote, Canada)", body: `${SHARED} Pay is C$85k to C$100k.` },
    b: { company: "Harbourlight", title: "Senior Onboarding Manager", body: `Harbourlight is growing again. ${SHARED} Pay is US$65k to US$75k.` },
  },
  {
    label: "The same company, another team",
    same: false,
    a: { company: "Harbourlight", title: "Software Engineer", body: "Build the scheduling product that front desks use all day. You will work in TypeScript and React with two designers, and ship to clinics every week." },
    b: { company: "Harbourlight", title: "Software Engineer", body: "Run the claims pipeline that talks to forty insurers. You will work in Go and PostgreSQL, own the retry logic, and be on call one week in six." },
  },
  {
    label: "Translated into French",
    same: true,
    a: { company: "Harbourlight", title: "Customer Success Manager", body: "You will look after 60 clinics in Quebec, work in HubSpot and Zendesk, and keep renewals above 95%. Reports to Marianne Côté." },
    b: { company: "Harbourlight", title: "Responsable de la réussite client", body: "Vous accompagnerez 60 cliniques au Québec, avec HubSpot et Zendesk, et vous maintiendrez les renouvellements au-dessus de 95 %. Vous relevez de Marianne Côté." },
  },
];

export const BADGES: Array<{ label: string; holds: boolean; badge: string; text: string }> = [
  { label: "The MedMe line", holds: true, badge: HYBRID.badge.join(", "), text: HYBRID.quote! },
  {
    label: "Office nobody has to visit",
    holds: false,
    badge: "Canada",
    text: "We keep a small office in Toronto and nobody has to be there. Most of the team works from home all year and we meet twice a year for a retreat.",
  },
  {
    label: "Hidden in the last line",
    holds: true,
    badge: "Worldwide",
    text: "Work from wherever you do your best thinking. We are async by default and care about output, not hours. For payroll reasons we can only hire people who are authorized to work in the United States.",
  },
];
