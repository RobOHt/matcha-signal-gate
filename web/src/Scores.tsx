import { results, type Score } from "./results";

const BLIND = "https://github.com/RobOHt/matcha-signal-gate/tree/main/eval/blind";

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
        made up companies, and I scored the finished rules on them and did not tune them afterwards. The small model is Claude
        Haiku 5.5 with a plain prompt, one case at a time.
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
      <p>
        The small model is better on every row. The rules are free and instant, so I would let them merge the obvious copies and
        ask the model about the rest. On badges each one caught things the other missed, and together they found{" "}
        {either.remote.found === either.remote.of ? "all" : either.remote.found} {either.remote.of}.
      </p>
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
