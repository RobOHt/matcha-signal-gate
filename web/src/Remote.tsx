import { useState } from "react";
import { badgeCodes } from "@core/places";
import { checkRemote } from "@core/remote";
import { BADGES } from "./examples";

export default function Remote() {
  const [badge, setBadge] = useState(BADGES[0].badge);
  const [text, setText] = useState(BADGES[0].text);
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
        Matcha’s blog says it catches a posting that claims fully remote and buries three office days in the text. The MedMe one
        got through, so this checks each sentence against the badge. Paste any posting to try it.
      </p>
      <p className="row examples">
        {BADGES.map((e) => (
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
