import { useState } from "react";
import { HYBRID } from "@core/observed";
import { badgeCodes } from "@core/places";
import { checkRemote } from "@core/remote";

const EXAMPLES: Array<{ label: string; badge: string; text: string }> = [
  { label: "The MedMe line", badge: HYBRID.badge.join(", "), text: HYBRID.quote! },
  {
    label: "Office nobody has to visit",
    badge: "Canada",
    text: "We keep a small office in Toronto and nobody has to be there. Most of the team works from home all year and we meet twice a year for a retreat.",
  },
  {
    label: "Hidden in the last line",
    badge: "Worldwide",
    text: "Work from wherever you do your best thinking. We are async by default and care about output, not hours. For payroll reasons we can only hire people who are authorized to work in the United States.",
  },
];

export default function Remote() {
  const [badge, setBadge] = useState(EXAMPLES[0].badge);
  const [text, setText] = useState(EXAMPLES[0].text);
  const labels = badge.split(",").map((b) => b.trim()).filter(Boolean);
  const known = badgeCodes(labels).length > 0;
  const found = checkRemote(text, labels);

  const parts: Array<{ t: string; hit: boolean }> = [];
  let at = 0;
  for (const f of found) {
    if (f.start > at) parts.push({ t: text.slice(at, f.start), hit: false });
    parts.push({ t: text.slice(f.start, f.end), hit: true });
    at = f.end;
  }
  if (at < text.length) parts.push({ t: text.slice(at), hit: false });

  return (
    <section id="remote">
      <h2>Remote with office days</h2>
      <p>
        Your blog says Matcha catches a posting that says fully remote and buries three office days in the text. The MedMe one
        got through, so this checks each sentence against the badge. Paste any posting to try it.
      </p>
      <p className="row examples">
        {EXAMPLES.map((e) => (
          <button
            type="button"
            key={e.label}
            onClick={() => {
              setBadge(e.badge);
              setText(e.text);
            }}
          >
            {e.label}
          </button>
        ))}
      </p>
      <label>
        Badge on the card
        <input value={badge} onChange={(e) => setBadge(e.target.value)} placeholder="Canada, United States" />
      </label>
      {!known && badge.trim() ? <p className="fine">I do not know that place. Try a country, a region or Worldwide.</p> : null}
      <label>
        Text of the posting
        <textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <div className={`result ${found.length ? "held" : "good"}`} aria-live="polite">
        <p className="verdict">
          {text.trim() === ""
            ? "Nothing to check yet."
            : found.length
              ? `Does not match the badge. The text ${[...new Set(found.map((f) => f.why))].join(" and ")}.`
              : "Nothing here takes back the badge."}
        </p>
        {found.length ? (
          <p className="marked">
            {parts.map((p, i) => (p.hit ? <mark key={i}>{p.t}</mark> : <span key={i}>{p.t}</span>))}
          </p>
        ) : null}
      </div>
    </section>
  );
}
