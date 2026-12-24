import data from "../../eval/results.json";

const BLIND = "https://github.com/RobOHt/matcha-signal-gate/tree/main/eval/blind";

interface Score {
  found: number;
  of: number;
  falseAlarms: number;
  clean: number;
}

interface Results {
  cases: { remote: number; pairs: number; chat: number };
  rules: { remote: Score; pairs: Score; chat: Score };
  modelScores: { remote: Score; pairs: Score; chat: Score };
  either: { remote: Score; chat: Score };
  remoteWrong: Array<{ id: string; badge: string[]; text: string; contradicts: boolean }>;
  pairsWrong: Array<{ id: string; a: string; b: string; same: boolean; truth: string }>;
}
const results = data as unknown as Results;

const Cells = ({ s }: { s?: Score }) =>
  s ? (
    <>
      <td>
        {s.found} of {s.of}
      </td>
      <td>{s.falseAlarms}</td>
    </>
  ) : (
    <>
      <td>n/a</td>
      <td>n/a</td>
    </>
  );

export default function Scores() {
  const { cases, rules, modelScores, either, remoteWrong, pairsWrong } = results;
  const rows: Array<{ name: string; of: string; rules: Score; model: Score; either?: Score }> = [
    { name: "Copies of a job", of: `${cases.pairs} pairs`, rules: rules.pairs, model: modelScores.pairs },
    { name: "Text that breaks the badge", of: `${cases.remote} postings`, rules: rules.remote, model: modelScores.remote, either: either.remote },
    { name: "Things said in chat", of: `${cases.chat} messages`, rules: rules.chat, model: modelScores.chat, either: either.chat },
  ];
  return (
    <section id="scores">
      <h2>How often the rules are right</h2>
      <p>
        I did not want to grade my own rules on my own examples. A separate AI agent that never saw them wrote these cases, with
        made up companies, and I ran the final rules on them once. The small model is Claude Haiku 5.5, asked the same questions
        one case at a time.
      </p>
      <div className="scroll">
        <table className="scores">
          <thead>
            <tr>
              <th rowSpan={2}>Check</th>
              <th colSpan={2}>Rules alone</th>
              <th colSpan={2}>Small model alone</th>
              <th colSpan={2}>Either one</th>
            </tr>
            <tr>
              <th>caught</th>
              <th>false alarms</th>
              <th>caught</th>
              <th>false alarms</th>
              <th>caught</th>
              <th>false alarms</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name}>
                <th scope="row">
                  {r.name}
                  <span className="fine">{r.of}</span>
                </th>
                <Cells s={r.rules} />
                <Cells s={r.model} />
                <Cells s={r.either} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <details>
        <summary>
          What the rules got wrong on postings and pairs ({remoteWrong.length + pairsWrong.length} cases)
        </summary>
        <ul className="runs">
          {remoteWrong.map((c) => (
            <li key={c.id}>
              <span>{c.text}</span>
              <span className="fine">
                Badge {c.badge.join(", ")}. {c.contradicts ? "The rules let this one through." : "The rules held this one back for no good reason."}
              </span>
            </li>
          ))}
          {pairsWrong.map((c) => (
            <li key={c.id}>
              <span>
                {c.a} / {c.b}
              </span>
              <span className="fine">
                {c.same ? "The same job, and the rules kept both." : "Two jobs, and the rules merged them."} {c.truth}
              </span>
            </li>
          ))}
        </ul>
      </details>
      <p className="fine">
        The cases, the model’s answers and the script that scores them are <a href={BLIND}>in the repository</a>. They are short
        and invented, so real postings will score differently.
      </p>
    </section>
  );
}
