import { useRef, useState } from "react";
import type { PGlite } from "@electric-sql/pglite";
import { FIVE_COPIES, HYBRID, link } from "@core/observed";
import { checkRemote } from "@core/remote";
import MIGRATION from "../../sql/001_one_row_per_job.sql?raw";

interface Row {
  company: string;
  posting_count: number;
  regions: string[];
  links: number;
  visible: boolean;
}

/** Runs the real migration in PostgreSQL compiled to WebAssembly, inside this page. */
export default function Database() {
  const db = useRef<PGlite | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "ready" | "failed">("idle");
  const [crawls, setCrawls] = useState<Row[][]>([]);

  async function crawl() {
    try {
      if (!db.current) {
        setState("loading");
        const { PGlite } = await import("@electric-sql/pglite");
        db.current = new PGlite();
        await db.current.exec(MIGRATION);
      }
      for (const p of [...FIVE_COPIES, HYBRID]) {
        const found = p.quote ? checkRemote(p.quote, p.badge) : [];
        await db.current.query("select ingest_posting($1, $2, $3, $4, $5, $6::text[], null, $7, $8)", [
          `${p.company}::${p.textHash}`,
          p.company,
          "matcha",
          p.id,
          p.title,
          p.badge,
          link(p),
          found[0]?.why ?? null,
        ]);
      }
      const { rows } = await db.current.query<Row>(
        "select company, posting_count, regions, cardinality(apply_urls) as links, visible from jobs order by company"
      );
      setCrawls((c) => [...c, rows]);
      setState("ready");
    } catch (e) {
      console.error(e);
      setState("failed");
    }
  }

  const last = crawls.at(-1);
  const same = crawls.length > 1 && JSON.stringify(crawls[0]) === JSON.stringify(last);

  return (
    <div className="panel">
      <h3>The same thing in PostgreSQL</h3>
      <p>
        One row per job, rebuilt from its postings every time one comes in, so crawling the same posting twice changes nothing.
        This runs the actual migration in a real Postgres inside your browser.
      </p>
      <p className="row">
        <button type="button" className="primary" onClick={crawl} disabled={state === "loading"}>
          {state === "loading" ? "Starting Postgres…" : crawls.length ? "Crawl all six again" : "Crawl the six postings"}
        </button>
        {crawls.length === 0 && state !== "loading" ? <span className="fine">Downloads about 5.5 MB the first time.</span> : null}
      </p>
      {state === "failed" ? (
        <p className="note held">Postgres did not start in this browser. The same migration is tested in the repository.</p>
      ) : null}
      {last ? (
        <div aria-live="polite">
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>company</th>
                  <th>posting_count</th>
                  <th>regions</th>
                  <th>visible</th>
                </tr>
              </thead>
              <tbody>
                {last.map((r) => (
                  <tr key={r.company}>
                    <td>{r.company}</td>
                    <td>{r.posting_count}</td>
                    <td>{r.regions.join(", ") || "none"}</td>
                    <td>{r.visible ? "yes" : "no, held back"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="fine">
            {crawls.length === 1
              ? "After one crawl. Run it again and the counts should stay where they are."
              : same
                ? `After ${crawls.length} crawls. Nothing changed since the first one.`
                : `After ${crawls.length} crawls. Something changed, which should not happen.`}
          </p>
        </div>
      ) : null}
      <details>
        <summary>Read the SQL</summary>
        <pre>{MIGRATION}</pre>
      </details>
    </div>
  );
}
