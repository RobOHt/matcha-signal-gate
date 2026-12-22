import { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Database,
  ExternalLink,
  GitCompare,
  GitMerge,
  Globe,
  Link2,
  MapPin,
  XCircle,
} from "lucide-react";
import {
  DEDUPE_TEST_PAIRS,
  LIVE_AUDIT_JOBS,
  SQL_MIGRATION_SOURCE,
  comparePostingPair,
  deduplicatePostings,
} from "@core/engine";
import type { RawJobPosting } from "@core/types";

export default function DedupeLabView() {
  const dedupeSummary = useMemo(() => deduplicatePostings(LIVE_AUDIT_JOBS), []);

  const [dupesOnly, setDupesOnly] = useState(true);
  const [expandedClusterIds, setExpandedClusterIds] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const c of dedupeSummary.clusters) {
      if (c.duplicates.length > 0) {
        init[c.clusterId] = true;
      }
    }
    return init;
  });

  const initialPair = DEDUPE_TEST_PAIRS[0];
  const [activePairId, setActivePairId] = useState<string>(initialPair.id);
  const [jobA, setJobA] = useState<RawJobPosting>(() => ({ ...initialPair.jobA }));
  const [jobB, setJobB] = useState<RawJobPosting>(() => ({ ...initialPair.jobB }));
  const [sqlExpanded, setSqlExpanded] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const visibleClusters = useMemo(() => {
    const sorted = [...dedupeSummary.clusters].sort(
      (a, b) => b.duplicates.length - a.duplicates.length
    );
    return dupesOnly ? sorted.filter((c) => c.duplicates.length > 0) : sorted;
  }, [dedupeSummary, dupesOnly]);

  const multiCardClusterCount = useMemo(
    () => dedupeSummary.clusters.filter((c) => c.duplicates.length > 0).length,
    [dedupeSummary]
  );

  const pairComparison = useMemo(() => comparePostingPair(jobA, jobB), [jobA, jobB]);

  const loadPair = (pairId: string) => {
    const found = DEDUPE_TEST_PAIRS.find((p) => p.id === pairId);
    if (!found) return;
    setActivePairId(found.id);
    setJobA({ ...found.jobA });
    setJobB({ ...found.jobB });
  };

  const toggleCluster = (clusterId: string) => {
    setExpandedClusterIds((prev) => ({ ...prev, [clusterId]: !prev[clusterId] }));
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SQL_MIGRATION_SOURCE);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 1800);
    } catch {
      setCopiedSql(false);
    }
  };

  const sqlLineCount = useMemo(() => SQL_MIGRATION_SOURCE.split("\n").length, []);

  return (
    <div className="section-stack">
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <GitMerge size={16} color="#15803D" />
              Cross-ATS &amp; Bilingual Live Cluster Explorer
            </h2>
            <p className="panel-desc">
              Collapses multi-region Greenhouse/Workable/Lever clones and bilingual EN/FR mirrors
              into single canonical postings with merged regions and multi-currency salary bands.
            </p>
          </div>
          <label className={`toggle-chip ${dupesOnly ? "checked" : ""}`}>
            <input
              type="checkbox"
              checked={dupesOnly}
              onChange={(e) => setDupesOnly(e.target.checked)}
            />
            Duplicate Clusters Only ({multiCardClusterCount})
          </label>
        </div>

        <div className="mini-stats-bar cols-4" style={{ marginBottom: 16 }}>
          <div className="mini-stat">
            <span className="mini-stat-label">Audited Input</span>
            <span className="mini-stat-val mono">{dedupeSummary.inputCount}</span>
          </div>
          <div className="mini-stat">
            <span className="mini-stat-label">Canonical Jobs</span>
            <span className="mini-stat-val mono" style={{ color: "var(--matcha-dark)" }}>
              {dedupeSummary.canonicalCount}
            </span>
          </div>
          <div className="mini-stat">
            <span className="mini-stat-label">Collapsed Duplicates</span>
            <span className="mini-stat-val mono" style={{ color: "var(--quarantine-fg)" }}>
              {dedupeSummary.collapsedCount}
            </span>
          </div>
          <div className="mini-stat">
            <span className="mini-stat-label">Audit Sample Dupe Rate</span>
            <span className="mini-stat-val mono">{dedupeSummary.duplicateRatePct.toFixed(1)}%</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {visibleClusters.map((cluster) => {
            const totalInCluster = cluster.duplicates.length + 1;
            const expanded = Boolean(expandedClusterIds[cluster.clusterId]);
            const allMembers = [cluster.primaryJob, ...cluster.duplicates];

            return (
              <div key={cluster.clusterId} className="cluster-card">
                <div className="cluster-head">
                  <div style={{ minWidth: 0, flex: "1 1 320px" }}>
                    <div className="job-company-row" style={{ marginBottom: 3 }}>
                      <span className="job-company-name" style={{ fontSize: 13.5 }}>
                        {cluster.company}
                      </span>
                      {cluster.duplicates.length > 0 ? (
                        <span className="badge badge-quarantine mono">
                          {totalInCluster} postings → 1 canonical
                        </span>
                      ) : (
                        <span className="badge badge-pass mono">Unique</span>
                      )}
                      {cluster.crossLanguage ? (
                        <span className="badge badge-info">
                          <Globe size={11} />
                          Bilingual EN / FR Match
                        </span>
                      ) : null}
                      <span className="badge badge-neutral mono">
                        {Math.round(cluster.similarityScore * 100)}% similarity
                      </span>
                    </div>

                    <div style={{ fontSize: 15, fontWeight: 650, color: "var(--ink-primary)" }}>
                      {cluster.primaryJob.title}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--ink-secondary)", marginTop: 3 }}>
                      {cluster.matchReason} · key:{" "}
                      <span className="mono">{cluster.canonicalKey}</span>
                    </div>

                    <div className="job-meta-pills" style={{ marginTop: 8 }}>
                      {cluster.mergedRegions.map((region) => (
                        <span key={`${cluster.clusterId}-reg-${region}`} className="meta-tag fixed">
                          <MapPin size={11} />
                          {region}
                        </span>
                      ))}
                      {cluster.mergedSalaries.map((sal) => (
                        <span key={`${cluster.clusterId}-sal-${sal}`} className="meta-tag mono">
                          {sal}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn-outline btn-sm"
                    onClick={() => toggleCluster(cluster.clusterId)}
                  >
                    {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    {expanded ? "Hide" : "Inspect"} {totalInCluster} member
                    {totalInCluster === 1 ? "" : "s"}
                  </button>
                </div>

                {expanded ? (
                  <div className="cluster-members">
                    {allMembers.map((member, idx) => (
                      <div key={member.id} className="cluster-member-row">
                        <div style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                            <span
                              className={`badge ${idx === 0 ? "badge-pass" : "badge-neutral"}`}
                              style={{ fontSize: 10.5 }}
                            >
                              {idx === 0 ? "Primary" : `Duplicate #${idx}`}
                            </span>
                            <strong>{member.title}</strong>
                            <span className="mono" style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>
                              [{member.claimedRegions.join(", ")}]
                            </span>
                            {member.salaryRaw ? (
                              <span className="mono" style={{ fontSize: 11.5, color: "var(--matcha-dark)" }}>
                                {member.salaryRaw}
                              </span>
                            ) : null}
                          </div>
                          {member.applyUrl ? (
                            <div
                              className="mono"
                              style={{
                                fontSize: 11,
                                color: "var(--ink-muted)",
                                display: "flex",
                                alignItems: "center",
                                gap: 4,
                                wordBreak: "break-all",
                              }}
                            >
                              <Link2 size={11} style={{ flexShrink: 0 }} />
                              {member.applyUrl}
                            </div>
                          ) : null}
                        </div>

                        <a
                          href={member.matchaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-ghost btn-sm"
                        >
                          matcha.fm
                          <ExternalLink size={12} />
                        </a>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <GitCompare size={16} color="#15803D" />
              Interactive Pairwise Dedupe Comparator
            </h2>
            <p className="panel-desc">
              Test real live duplicate pairs (including Airbnb EN vs FR and the Arzana FDE vs BDR
              negative control) or edit Posting A &amp; Posting B live to watch similarity metrics
              recalculate.
            </p>
          </div>
        </div>

        <div className="preset-grid">
          {DEDUPE_TEST_PAIRS.map((pair) => (
            <button
              key={pair.id}
              type="button"
              className={`preset-chip ${activePairId === pair.id ? "active" : ""}`}
              onClick={() => loadPair(pair.id)}
            >
              {pair.label}
            </button>
          ))}
        </div>

        <div
          className={`verdict-hero ${pairComparison.isDuplicate ? "rewrite_and_pass" : "pass"}`}
          style={{ marginBottom: 16 }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              {pairComparison.isDuplicate ? (
                <span className="badge badge-quarantine" style={{ fontSize: 12.5, padding: "3px 10px" }}>
                  <GitMerge size={14} />
                  DUPLICATE — COLLAPSE INTO 1 CANONICAL CARD
                </span>
              ) : (
                <span className="badge badge-pass" style={{ fontSize: 12.5, padding: "3px 10px" }}>
                  <CheckCircle2 size={14} />
                  DISTINCT ROLES — KEEP SEPARATE
                </span>
              )}
              {pairComparison.crossLanguageMatch ? (
                <span className="badge badge-info">
                  <Globe size={12} />
                  Bilingual EN/FR Normalized
                </span>
              ) : null}
              {!pairComparison.sameCompany ? (
                <span className="badge badge-neutral">
                  <XCircle size={12} />
                  Different Companies
                </span>
              ) : null}
            </div>
            <div style={{ fontSize: 12.5, color: "var(--ink-secondary)" }}>
              {pairComparison.reason}
            </div>
            <div className="mono" style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>
              Canonical A: &quot;{pairComparison.canonicalTitleA}&quot; vs Canonical B: &quot;
              {pairComparison.canonicalTitleB}&quot;
            </div>
          </div>

          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            <div style={{ textAlign: "right" }}>
              <div className="eyebrow" style={{ margin: 0 }}>
                Overall Sim
              </div>
              <div className="mono" style={{ fontSize: 18, fontWeight: 700 }}>
                {(pairComparison.similarityScore * 100).toFixed(1)}%
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="eyebrow" style={{ margin: 0 }}>
                Title Sim
              </div>
              <div className="mono" style={{ fontSize: 18, fontWeight: 700 }}>
                {(pairComparison.titleSimilarity * 100).toFixed(1)}%
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="eyebrow" style={{ margin: 0 }}>
                Body Shingle
              </div>
              <div className="mono" style={{ fontSize: 18, fontWeight: 700 }}>
                {(pairComparison.bodyShingleJaccard * 100).toFixed(1)}%
              </div>
            </div>
          </div>
        </div>

        <div className="equal-grid">
          <div className="panel" style={{ padding: 14, background: "var(--bg-canvas)" }}>
            <p className="eyebrow">Posting A</p>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="pair-a-company">Company</label>
                <input
                  id="pair-a-company"
                  className="input"
                  value={jobA.company}
                  onChange={(e) => setJobA((p) => ({ ...p, company: e.target.value }))}
                />
              </div>
              <div className="field">
                <label htmlFor="pair-a-salary">Salary</label>
                <input
                  id="pair-a-salary"
                  className="input mono"
                  value={jobA.salaryRaw ?? ""}
                  onChange={(e) =>
                    setJobA((p) => ({
                      ...p,
                      salaryRaw: e.target.value.trim() === "" ? null : e.target.value,
                    }))
                  }
                />
              </div>
              <div className="field full">
                <label htmlFor="pair-a-title">Title</label>
                <input
                  id="pair-a-title"
                  className="input"
                  value={jobA.title}
                  onChange={(e) => setJobA((p) => ({ ...p, title: e.target.value }))}
                />
              </div>
              <div className="field full">
                <label htmlFor="pair-a-desc">Summary / Description</label>
                <textarea
                  id="pair-a-desc"
                  className="textarea"
                  rows={4}
                  value={jobA.description}
                  onChange={(e) =>
                    setJobA((p) => ({ ...p, description: e.target.value, summary: e.target.value }))
                  }
                />
              </div>
            </div>
          </div>

          <div className="panel" style={{ padding: 14, background: "var(--bg-canvas)" }}>
            <p className="eyebrow">Posting B</p>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="pair-b-company">Company</label>
                <input
                  id="pair-b-company"
                  className="input"
                  value={jobB.company}
                  onChange={(e) => setJobB((p) => ({ ...p, company: e.target.value }))}
                />
              </div>
              <div className="field">
                <label htmlFor="pair-b-salary">Salary</label>
                <input
                  id="pair-b-salary"
                  className="input mono"
                  value={jobB.salaryRaw ?? ""}
                  onChange={(e) =>
                    setJobB((p) => ({
                      ...p,
                      salaryRaw: e.target.value.trim() === "" ? null : e.target.value,
                    }))
                  }
                />
              </div>
              <div className="field full">
                <label htmlFor="pair-b-title">Title</label>
                <input
                  id="pair-b-title"
                  className="input"
                  value={jobB.title}
                  onChange={(e) => setJobB((p) => ({ ...p, title: e.target.value }))}
                />
              </div>
              <div className="field full">
                <label htmlFor="pair-b-desc">Summary / Description</label>
                <textarea
                  id="pair-b-desc"
                  className="textarea"
                  rows={4}
                  value={jobB.description}
                  onChange={(e) =>
                    setJobB((p) => ({ ...p, description: e.target.value, summary: e.target.value }))
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <Database size={16} color="#15803D" />
              Drop-in PostgreSQL Migration
              <span className="badge badge-neutral mono">
                sql/001_canonical_signal_gate.sql · {sqlLineCount} lines
              </span>
            </h2>
            <p className="panel-desc">
              Idempotent canonical-job schema, deduplicating upsert RPC, trigram/ATS constraints,
              and pre-index quarantine columns ready for Supabase / Postgres.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn-outline btn-sm"
              onClick={() => setSqlExpanded((prev) => !prev)}
            >
              {sqlExpanded ? "Collapse View" : "Expand Full SQL"}
            </button>
            <button type="button" className="btn-primary btn-sm" onClick={handleCopySql}>
              {copiedSql ? <Check size={13} /> : <Copy size={13} />}
              {copiedSql ? "Copied SQL" : "Copy SQL"}
            </button>
          </div>
        </div>

        <pre className={`code-box mono ${sqlExpanded ? "expanded" : ""}`}>
          {SQL_MIGRATION_SOURCE}
        </pre>
      </section>
    </div>
  );
}
