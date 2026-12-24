// Runs the real migration in a real PostgreSQL (PGlite, the Postgres engine compiled to WebAssembly).
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeEach, describe, expect, it } from "vitest";

const MIGRATION = readFileSync(new URL("../sql/001_one_row_per_job.sql", import.meta.url), "utf8");

let db: PGlite;

interface Posting {
  key?: string;
  id: string;
  regions?: string[];
  salary?: string | null;
  url?: string | null;
  held?: string | null;
  title?: string;
}

const ingest = (p: Posting) =>
  db.query("select ingest_posting($1, $2, $3, $4, $5, $6::text[], $7, $8, $9)", [
    p.key ?? "acme::support-lead",
    "Acme",
    "workable",
    p.id,
    p.title ?? "Support Lead",
    p.regions ?? ["Canada"],
    p.salary ?? null,
    p.url ?? null,
    p.held ?? null,
  ]);

const jobs = async () =>
  (
    await db.query<{ job_key: string; posting_count: number; regions: string[]; visible: boolean; salaries: string[] }>(
      "select job_key, posting_count, regions, visible, salaries from jobs order by job_key"
    )
  ).rows;

beforeEach(async () => {
  db = new PGlite();
  await db.exec(MIGRATION);
});

describe("one row per job", () => {
  it("can be applied twice", async () => {
    await expect(db.exec(MIGRATION)).resolves.toBeDefined();
  });

  it("merges five country copies into one job", async () => {
    for (const [i, r] of [["Canada"], ["Spain"], ["Canada"], ["Brazil"], ["Canada"]].entries())
      await ingest({ id: `slot-${i}`, regions: r });
    expect(await jobs()).toMatchObject([{ posting_count: 5, regions: ["Brazil", "Canada", "Spain"], visible: true }]);
  });

  it("changes nothing when the same postings are crawled again", async () => {
    for (const id of ["a", "b", "c"]) await ingest({ id });
    const first = await jobs();
    for (let crawl = 0; crawl < 3; crawl++) for (const id of ["a", "b", "c"]) await ingest({ id });
    expect(await jobs()).toEqual(first);
    expect(first[0].posting_count).toBe(3);
  });

  it("drops a region once no posting lists it any more", async () => {
    await ingest({ id: "a", regions: ["Canada"] });
    await ingest({ id: "b", regions: ["Spain"] });
    await ingest({ id: "b", regions: ["Portugal"] });
    expect((await jobs())[0].regions).toEqual(["Canada", "Portugal"]);
  });

  it("hides a job only while every posting is held back, and brings it back after", async () => {
    await ingest({ id: "a", regions: ["Canada"], held: "asks for 3 office days a week" });
    expect((await jobs())[0].visible).toBe(false);
    expect((await db.query("select * from job_feed")).rows).toHaveLength(0);
    await ingest({ id: "a", regions: ["Canada"], held: null });
    expect((await jobs())[0]).toMatchObject({ visible: true, regions: ["Canada"] });
  });

  it("does not let one held posting hide the good copies, or lend them its region", async () => {
    await ingest({ id: "a", regions: ["Canada"] });
    await ingest({ id: "b", regions: ["France"], held: "asks for French work authorization" });
    expect((await jobs())[0]).toMatchObject({ visible: true, posting_count: 2, regions: ["Canada"] });
  });

  it("moves a posting to another job and removes the job it left empty", async () => {
    await ingest({ id: "a", key: "acme::old" });
    await ingest({ id: "a", key: "acme::new" });
    expect(await jobs()).toMatchObject([{ job_key: "acme::new", posting_count: 1 }]);
  });

  it("keeps both salaries when the copies are priced in different currencies", async () => {
    await ingest({ id: "a", salary: "$160k - $190k" });
    await ingest({ id: "b", salary: "£90k - £100k" });
    expect((await jobs())[0].salaries).toHaveLength(2);
  });
});
