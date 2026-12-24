import { useState } from "react";
import { FIELDS, whatTheySaid } from "@core/chat";
import { CHAT_RUN } from "@core/observed";

export default function Chat() {
  const [message, setMessage] = useState(CHAT_RUN[0].message);
  const said = whatTheySaid(message);
  const missed = CHAT_RUN.reduce((n, r) => n + r.missed.length, 0);
  const caught = CHAT_RUN.reduce((n, r) => n + r.missed.filter((f) => whatTheySaid(r.message)[f].length > 0).length, 0);

  return (
    <section id="chat">
      <h2>The chat asked twice</h2>
      <p>
        I wrote “New grad AI or full-stack software engineer” in the box on the homepage, and the chat came back with “What level
        are you targeting?” So I sent seven more messages, and across the eight it missed {missed} things that were
        already written down. This is a net under the model. It looks for what the person said outright, and drops the question
        if the answer is there.
      </p>
      <label>
        Message
        <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
      </label>
      <ul className="fields" aria-live="polite">
        {FIELDS.map((f) => (
          <li key={f} className={said[f].length ? "good" : ""}>
            <span className="field-name">{f}</span>
            <span>{said[f].length ? [...new Set(said[f].map((s) => s.text))].slice(0, 3).join(", ") : "not said, so ask"}</span>
          </li>
        ))}
      </ul>
      <details>
        <summary>
          The eight messages, and the {missed} misses ({caught} of them caught here)
        </summary>
        <ul className="runs">
          {CHAT_RUN.map((r) => (
            <li key={r.message}>
              <button type="button" className="linkish" onClick={() => setMessage(r.message)}>
                {r.message}
              </button>
              <span className="fine">
                {r.missed.length ? `missed ${r.missed.join(", ")}` : "got everything"}
                {r.note ? `, ${r.note}` : ""}
              </span>
            </li>
          ))}
        </ul>
        <p className="fine">
          I wrote the rules after seeing these eight, so catching them proves little. The scores below use messages the rules had
          never seen.
        </p>
      </details>
    </section>
  );
}
