import { useState } from "react";
import { groupPostings } from "@core/dedupe";
import { FIVE_COPIES, HYBRID, link, type Seen } from "@core/observed";
import { checkRemote } from "@core/remote";
import Database from "./Database";

const SEEN = [...FIVE_COPIES, HYBRID];

function Card({ s, children }: { s: Seen; children?: React.ReactNode }) {
  return (
    <li className="card">
      <p className="card-title">{s.title}</p>
      <p className="card-company">{s.company}</p>
      {children}
    </li>
  );
}

const Badges = ({ s }: { s: Seen }) => (
  <span className="badges">
    {s.badge.map((b) => (
      <span className="badge" key={b}>
        Remote · {b}
      </span>
    ))}
  </span>
);

export default function Feed() {
  const [after, setAfter] = useState(false);

  const held = SEEN.flatMap((s) => {
    const found = s.quote ? checkRemote(s.quote, s.badge) : [];
    return found.length ? [{ s, found: found[0] }] : [];
  });
  const kept = groupPostings(SEEN.filter((s) => !held.some((h) => h.s.id === s.id)));

  return (
    <section id="copies">
      <h2>One job, five cards</h2>
      <p>
        On December 21, five cards in a row on the first page of featured jobs were this one 360dialog role. The five postings
        are word for word the same. That page had 85 cards that day, and 12 of them repeated a job already on it. The sixth
        card below comes from the Canada list, and its badge says remote.
      </p>

      <div className="toggle" role="group" aria-label="Show the feed before or after the checks">
        <button type="button" aria-pressed={!after} onClick={() => setAfter(false)}>
          Before
        </button>
        <button type="button" aria-pressed={after} onClick={() => setAfter(true)}>
          After
        </button>
      </div>

      {after ? (
        <ul className="cards" aria-live="polite">
          {kept.map((g) => (
            <Card s={g.members[0]} key={g.members[0].id}>
              <p className="card-meta">
                <Badges s={g.members[0]} />
                <span className="note good">
                  {g.members.length} postings, one card. They have {g.why}.
                </span>
              </p>
              <p className="card-links">
                Open the originals
                {g.members.map((m, i) => (
                  <a href={link(m)} key={m.id} aria-label={`Original posting ${i + 1} on Matcha`}>
                    {i + 1}
                  </a>
                ))}
              </p>
            </Card>
          ))}
          {held.map(({ s, found }) => (
            <Card s={s} key={s.id}>
              <p className="card-meta">
                <Badges s={s} />
                <span className="note held">Held back, because the text {found.why}.</span>
              </p>
              <blockquote>{found.quote}</blockquote>
              <p className="fine">
                The posting adds that remote candidates may be considered as an exception, so a person should make the final call.{" "}
                <a href={link(s)}>Read it on Matcha</a>
              </p>
            </Card>
          ))}
        </ul>
      ) : (
        <ul className="cards">
          {SEEN.map((s) => (
            <Card s={s} key={s.id}>
              <p className="card-meta">
                <Badges s={s} />
                <a href={link(s)}>Open on Matcha</a>
              </p>
            </Card>
          ))}
        </ul>
      )}

      <Database />
    </section>
  );
}
