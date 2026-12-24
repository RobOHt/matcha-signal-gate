import { useState } from "react";
import { sameJob, type Posting } from "@core/dedupe";

const SHARED =
  "You will own the onboarding of new clinics from the signed contract to the first live week. You will run kickoff calls, import their patient lists, train front desk staff and hand over to support. We are 24 people across nine time zones and we write things down.";

const PAIRS: Array<{ label: string; a: Posting; b: Posting }> = [
  {
    label: "A repost with a new title",
    a: { company: "Harbourlight Inc.", title: "Sr. Onboarding Manager (Remote, Canada)", body: `${SHARED} Pay is C$85k to C$100k.` },
    b: { company: "Harbourlight", title: "Senior Onboarding Manager", body: `Harbourlight is growing again. ${SHARED} Pay is US$65k to US$75k.` },
  },
  {
    label: "The same company, another team",
    a: { company: "Harbourlight", title: "Software Engineer", body: "Build the scheduling product that front desks use all day. You will work in TypeScript and React with two designers, and ship to clinics every week." },
    b: { company: "Harbourlight", title: "Software Engineer", body: "Run the claims pipeline that talks to forty insurers. You will work in Go and PostgreSQL, own the retry logic, and be on call one week in six." },
  },
  {
    label: "Translated into French",
    a: { company: "Harbourlight", title: "Customer Success Manager", body: "You will look after 60 clinics in Quebec, work in HubSpot and Zendesk, and keep renewals above 95%. Reports to Marianne Côté." },
    b: { company: "Harbourlight", title: "Responsable de la réussite client", body: "Vous accompagnerez 60 cliniques au Québec, avec HubSpot et Zendesk, et vous maintiendrez les renouvellements au-dessus de 95 %. Vous relevez de Marianne Côté." },
  },
];

export default function Compare() {
  const [pair, setPair] = useState(PAIRS[0]);
  const v = sameJob(pair.a, pair.b);
  const edit = (side: "a" | "b", field: "company" | "title" | "body", value: string) =>
    setPair((p) => ({ ...p, label: "", [side]: { ...p[side], [field]: value } }));

  return (
    <section id="compare">
      <h3>Try two postings of your own</h3>
      <p>
        Identical text is the easy case. These examples are harder, and the company in them is made up. Everything is editable.
      </p>
      <p className="row examples">
        {PAIRS.map((p) => (
          <button type="button" key={p.label} onClick={() => setPair(p)} aria-pressed={pair.label === p.label}>
            {p.label}
          </button>
        ))}
      </p>
      <div className="two">
        {(["a", "b"] as const).map((side) => (
          <fieldset key={side}>
            <legend>{side === "a" ? "First posting" : "Second posting"}</legend>
            <label>
              Company
              <input value={pair[side].company} onChange={(e) => edit(side, "company", e.target.value)} />
            </label>
            <label>
              Title
              <input value={pair[side].title} onChange={(e) => edit(side, "title", e.target.value)} />
            </label>
            <label>
              Text
              <textarea rows={7} value={pair[side].body} onChange={(e) => edit(side, "body", e.target.value)} />
            </label>
          </fieldset>
        ))}
      </div>
      <div className={`result ${v.same ? "good" : ""}`} aria-live="polite">
        <p className="verdict">
          {v.same ? "One job, posted twice." : "Two different jobs."} <span>{v.why[0].toUpperCase() + v.why.slice(1)}.</span>
        </p>
      </div>
    </section>
  );
}
