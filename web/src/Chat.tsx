import { useState } from "react";
import { FIELDS, whatTheySaid } from "@core/chat";
import { CHAT_RUN } from "@core/observed";
import { chatPrompt } from "@core/prompt";
import { results } from "./results";

export default function Chat() {
  const [message, setMessage] = useState(CHAT_RUN[0].message);
  const said = whatTheySaid(message);
  const missed = CHAT_RUN.reduce((n, r) => n + r.missed.length, 0);
  const stated = CHAT_RUN.reduce((n, r) => n + r.said.length, 0);
  const caught = CHAT_RUN.reduce((n, r) => n + r.missed.filter((f) => whatTheySaid(r.message)[f].length > 0).length, 0);

  return (
    <section id="chat">
      <h2>The chat asked twice</h2>
      <p>
        I wrote “New grad AI or full-stack software engineer” in the box on the homepage, and the chat came back with “What level
        are you targeting?” So I sent seven more messages. The eight of them state {stated} things, and the chat missed {missed}.
      </p>
      <p>
        I think the fix is mostly the prompt. Claude Haiku 5.5 with the short prompt below found{" "}
        {results.seenModel.found === results.seenModel.of ? `all ${stated}` : `${results.seenModel.found} of those ${stated}`}, and {results.modelScores.chat.found} of {results.modelScores.chat.of} on sixty other
        messages. The box here is a simpler net that needs no model. It catches about nine in ten, which makes it a free test for
        whatever prompt you use.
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
          never seen. Haiku also read the list of tools in the first message as past experience, which I would not count.
        </p>
      </details>
      <details>
        <summary>The prompt</summary>
        <pre className="wrap">{chatPrompt("{message}")}</pre>
      </details>
    </section>
  );
}
