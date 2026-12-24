import { useState } from "react";
import { sameJob } from "@core/dedupe";
import { PAIRS } from "./examples";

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
