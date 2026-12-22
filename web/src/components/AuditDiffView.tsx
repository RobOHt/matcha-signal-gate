import { useMemo, useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  BarChart3,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Filter,
  GitMerge,
  Globe,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
} from "lucide-react";
import {
  LIVE_AUDIT_JOBS,
  LIVE_NEW_JOB_PAGE1_STATS,
  computeAiSkillsBeforeAfter,
  deduplicatePostings,
  evaluateJobGate,
  evaluateSurfaceBatch,
} from "@core/engine";
import type {
  CanonicalCluster,
  GateReport,
  GateVerdict,
  MatchaSurface,
  RawJobPosting,
  Violation,
} from "@core/types";

interface AuditDiffViewProps {
  onInspectJob: (job: RawJobPosting) => void;
}

type SurfaceFilter = "all" | MatchaSurface;
type ViewMode = "before" | "after";

const SURFACE_OPTIONS: Array<{ id: SurfaceFilter; label: string }> = [
  { id: "all", label: "All Audited Surfaces" },
  { id: "new-job", label: "/new-job" },
  { id: "full-stack-ca", label: "/jobs/full-stack-engineer/ca" },
  { id: "new-grad", label: "/jobs/new-grad" },
  { id: "ai-ca", label: "/jobs/ai/ca" },
  { id: "junior-full-stack", label: "/jobs/full-stack-engineer/junior" },
  { id: "companies", label: "/companies" },
];

const SURFACE_LABELS: Record<MatchaSurface, string> = {
  "new-job": "/new-job",
  "full-stack-ca": "/jobs/full-stack-engineer/ca",
  "new-grad": "/jobs/new-grad",
  "ai-ca": "/jobs/ai/ca",
  "junior-full-stack": "/jobs/full-stack-engineer/junior",
  companies: "/companies",
};

function verdictMeta(verdict: GateVerdict): {
  label: string;
  badgeClass: string;
} {
  switch (verdict) {
    case "pass":
      return { label: "Pass", badgeClass: "badge badge-pass" };
    case "rewrite_and_pass":
      return { label: "Rewrite & Pass", badgeClass: "badge badge-rewrite" };
    case "quarantine":
      return { label: "Quarantine", badgeClass: "badge badge-quarantine" };
    case "reject":
      return { label: "Reject", badgeClass: "badge badge-reject" };
  }
}

function stageLabel(stage: GateReport["hygiene"]["stageClass"]): string {
  switch (stage) {
    case "startup":
      return "Startup";
    case "scaleup":
      return "Scaleup (500+)";
    case "public_or_pe":
      return "Public / PE";
    case "unknown":
      return "Unclassified";
  }
}

function ViolationPill({ v }: { v: Violation }) {
  const Icon =
    v.severity === "block"
      ? AlertOctagon
      : v.severity === "quarantine"
      ? ShieldAlert
      : AlertTriangle;
  return (
    <div className={`violation-inline ${v.severity}`}>
      <Icon size={14} style={{ flexShrink: 0, marginTop: 1 }} />
      <div style={{ minWidth: 0 }}>
        <span className="mono" style={{ fontWeight: 600, marginRight: 6 }}>
          {v.code}
        </span>
        <span>{v.message}</span>
      </div>
    </div>
  );
}

export default function AuditDiffView({ onInspectJob }: AuditDiffViewProps) {
  const [surface, setSurface] = useState<SurfaceFilter>("all");
  const [mode, setMode] = useState<ViewMode>("before");
  const [violationsOnly, setViolationsOnly] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [expandedClusters, setExpandedClusters] = useState<Record<string, boolean>>({});

  const surfaceCounts = useMemo(() => {
    const counts: Record<SurfaceFilter, number> = {
      all: LIVE_AUDIT_JOBS.length,
      "new-job": 0,
      "full-stack-ca": 0,
      "new-grad": 0,
      "ai-ca": 0,
      "junior-full-stack": 0,
      companies: 0,
    };
    for (const job of LIVE_AUDIT_JOBS) {
      counts[job.surface] += 1;
    }
    return counts;
  }, []);

  const filteredJobs = useMemo(
    () => (surface === "all" ? LIVE_AUDIT_JOBS : LIVE_AUDIT_JOBS.filter((j) => j.surface === surface)),
    [surface]
  );

  const batchSummary = useMemo(() => evaluateSurfaceBatch(filteredJobs), [filteredJobs]);
  const dedupeResult = useMemo(() => deduplicatePostings(filteredJobs), [filteredJobs]);
  const aiSkills = useMemo(() => computeAiSkillsBeforeAfter(), []);

  const reportByJobId = useMemo(() => {
    const map = new Map<string, GateReport>();
    for (const r of batchSummary.reports) {
      map.set(r.jobId, r);
    }
    return map;
  }, [batchSummary]);

  const beforeCards = useMemo(() => {
    return filteredJobs
      .map((job) => ({
        job,
        report: reportByJobId.get(job.id) ?? evaluateJobGate(job),
      }))
      .filter((item) => (!violationsOnly ? true : item.report.violations.length > 0));
  }, [filteredJobs, reportByJobId, violationsOnly]);

  const afterPartition = useMemo(() => {
    const cleanClusters: Array<{ cluster: CanonicalCluster; report: GateReport }> = [];
    const blockedClusters: Array<{ cluster: CanonicalCluster; report: GateReport }> = [];

    for (const cluster of dedupeResult.clusters) {
      const report = reportByJobId.get(cluster.primaryJob.id) ?? evaluateJobGate(cluster.primaryJob);
      if (report.verdict === "pass" || report.verdict === "rewrite_and_pass") {
        if (!violationsOnly || report.violations.length > 0 || cluster.duplicates.length > 0) {
          cleanClusters.push({ cluster, report });
        }
      } else {
        blockedClusters.push({ cluster, report });
      }
    }

    return { cleanClusters, blockedClusters };
  }, [dedupeResult, reportByJobId, violationsOnly]);

  const toggleClusterMembers = (clusterId: string) => {
    setExpandedClusters((prev) => ({ ...prev, [clusterId]: !prev[clusterId] }));
  };

  const apturaPct = ((aiSkills.apturaCount / aiSkills.beforeTotal) * 100).toFixed(1);

  return (
    <div className="section-stack">
      <section className="panel audit-controls">
        <div className="audit-controls-row">
          <div>
            <h2 className="panel-title">
              <Filter size={16} color="#15803D" />
              Live matcha.fm Surface Audit
            </h2>
            <p className="panel-desc">
              Toggle between verbatim audited listings from live matcha.fm pages and the canonical,
              sanitized feed produced by the deterministic signal gate.
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <div className="segmented" role="group" aria-label="Before and after toggle">
              <button
                type="button"
                className={`segmented-btn ${mode === "before" ? "active" : ""}`}
                onClick={() => setMode("before")}
              >
                <ShieldAlert size={14} />
                Before (Live matcha.fm)
              </button>
              <button
                type="button"
                className={`segmented-btn ${mode === "after" ? "active matcha" : ""}`}
                onClick={() => setMode("after")}
              >
                <ShieldCheck size={14} />
                After (Signal Gate Applied)
              </button>
            </div>

            <label className={`toggle-chip ${violationsOnly ? "checked" : ""}`}>
              <input
                type="checkbox"
                checked={violationsOnly}
                onChange={(e) => setViolationsOnly(e.target.checked)}
              />
              Show Violations Only
            </label>
          </div>
        </div>

        <div className="pill-row" role="group" aria-label="Filter by audited surface">
          {SURFACE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`filter-pill ${surface === opt.id ? "active" : ""}`}
              onClick={() => setSurface(opt.id)}
            >
              <span>{opt.label}</span>
              <span className="pill-count mono">{surfaceCounts[opt.id]}</span>
            </button>
          ))}
        </div>

        <div className="mini-stats-bar">
          <div className="mini-stat">
            <span className="mini-stat-label">Audited Postings</span>
            <span className="mini-stat-val mono">{filteredJobs.length}</span>
          </div>
          <div className="mini-stat">
            <span className="mini-stat-label">Clean Pass</span>
            <span className="mini-stat-val mono" style={{ color: "var(--pass-fg)" }}>
              {batchSummary.passed}
            </span>
          </div>
          <div className="mini-stat">
            <span className="mini-stat-label">Hygiene Rewritten</span>
            <span className="mini-stat-val mono" style={{ color: "var(--rewrite-fg)" }}>
              {batchSummary.rewritten}
            </span>
          </div>
          <div className="mini-stat">
            <span className="mini-stat-label">Quarantined</span>
            <span className="mini-stat-val mono" style={{ color: "var(--quarantine-fg)" }}>
              {batchSummary.quarantined}
            </span>
          </div>
          <div className="mini-stat">
            <span className="mini-stat-label">Rejected / Blocked</span>
            <span className="mini-stat-val mono" style={{ color: "var(--reject-fg)" }}>
              {batchSummary.rejected}
            </span>
          </div>
          <div className="mini-stat">
            <span className="mini-stat-label">Dupes Collapsed</span>
            <span className="mini-stat-val mono" style={{ color: "var(--info-fg)" }}>
              {dedupeResult.collapsedCount}
            </span>
          </div>
        </div>

        {surface === "all" || surface === "new-job" ? (
          <div className="callout-banner warn">
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <strong>Live /new-job Page 1 Snapshot ({LIVE_NEW_JOB_PAGE1_STATS.totalCards} cards):</strong>{" "}
              <span className="mono">{LIVE_NEW_JOB_PAGE1_STATS.totalDuplicateCards}</span> duplicate
              cards ({LIVE_NEW_JOB_PAGE1_STATS.duplicateRatePct.toFixed(1)}%:{" "}
              {LIVE_NEW_JOB_PAGE1_STATS.exactDuplicateCards} exact +{" "}
              {LIVE_NEW_JOB_PAGE1_STATS.bilingualDuplicateCards} bilingual EN/FR),{" "}
              <span className="mono">{LIVE_NEW_JOB_PAGE1_STATS.over500Employees}</span> postings from
              500+ employee firms ({LIVE_NEW_JOB_PAGE1_STATS.over1000Employees} with 1,000+ employees),
              and <span className="mono">{LIVE_NEW_JOB_PAGE1_STATS.brokenFundingStrings}</span> broken
              funding strings (double &quot;raised&quot; or public-ticker leaks).
            </div>
          </div>
        ) : null}
      </section>

      {mode === "before" ? (
        <section className="section-stack" aria-label="Before mode live postings">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
            <h3 className="eyebrow" style={{ margin: 0 }}>
              Verbatim Live matcha.fm Listings ({beforeCards.length} shown)
            </h3>
            <span style={{ fontSize: 12, color: "var(--ink-muted)" }}>
              Inline badges reflect live rules triggered prior to indexing
            </span>
          </div>

          <div className="job-grid">
            {beforeCards.map(({ job, report }) => {
              const vMeta = verdictMeta(report.verdict);
              const hasFundingIssue = report.violations.some((v) => v.evidence?.field === "funding");
              const hasBlurbIssue = report.violations.some((v) => v.evidence?.field === "companyBlurb");

              return (
                <article key={job.id} className={`job-card verdict-${report.verdict}`}>
                  <div className="job-card-top">
                    <div style={{ minWidth: 0 }}>
                      <div className="job-company-row">
                        <span className="job-company-name">{job.company}</span>
                        <span className="badge badge-neutral mono">{SURFACE_LABELS[job.surface]}</span>
                        {job.companyEmployees != null ? (
                          <span
                            className={`badge mono ${
                              job.companyEmployees >= 500 ? "badge-quarantine" : "badge-neutral"
                            }`}
                          >
                            <Building2 size={11} />
                            {job.companyEmployees.toLocaleString()} emp
                          </span>
                        ) : null}
                      </div>
                      <h4 className="job-title">{job.title}</h4>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, flexShrink: 0 }}>
                      <span className={vMeta.badgeClass}>{vMeta.label}</span>
                      <span className="mono" style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>
                        Score {report.score}/100
                      </span>
                    </div>
                  </div>

                  <div className="job-meta-pills">
                    {job.claimedRegions.map((region) => (
                      <span key={`${job.id}-${region}`} className="meta-tag">
                        <MapPin size={11} />
                        {region}
                      </span>
                    ))}
                    {job.claimedDirectory ? (
                      <span className="meta-tag mono">dir:{job.claimedDirectory}</span>
                    ) : null}
                    {job.employmentType ? (
                      <span className="meta-tag">{job.employmentType}</span>
                    ) : null}
                    {job.salaryRaw ? (
                      <span className="meta-tag mono">{job.salaryRaw}</span>
                    ) : null}
                    {job.monthsOfExperience != null ? (
                      <span className="meta-tag mono">{job.monthsOfExperience} mo exp</span>
                    ) : null}
                    {job.fundingRaw ? (
                      <span className={`meta-tag ${hasFundingIssue ? "broken" : ""}`}>
                        {job.fundingRaw}
                      </span>
                    ) : null}
                  </div>

                  {job.companyBlurb ? (
                    <div className={`job-blurb ${hasBlurbIssue ? "broken" : ""}`}>
                      {job.companyBlurb}
                    </div>
                  ) : null}

                  <p className="job-summary">{job.summary}</p>

                  {report.violations.length > 0 ? (
                    <div className="violation-pills">
                      {report.violations.map((v, idx) => (
                        <ViolationPill key={`${job.id}-${v.code}-${idx}`} v={v} />
                      ))}
                    </div>
                  ) : (
                    <div className="callout-banner" style={{ padding: "7px 10px" }}>
                      <CheckCircle2 size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                      <span>Clean signal — zero contradictions or hygiene issues detected.</span>
                    </div>
                  )}

                  <div className="job-card-footer">
                    <a
                      href={job.matchaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12 }}
                    >
                      Open on matcha.fm
                      <ExternalLink size={12} />
                    </a>
                    <button
                      type="button"
                      className="btn-ghost btn-sm"
                      onClick={() => onInspectJob(job)}
                    >
                      <Sliders size={13} />
                      Inspect in Gate
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="section-stack" aria-label="After mode signal-gated feed">
          <div className="callout-banner">
            <ShieldCheck size={17} style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <strong>Signal Gate Applied:</strong> Collapsed{" "}
              <span className="mono">{dedupeResult.collapsedCount}</span> duplicate posting
              {dedupeResult.collapsedCount === 1 ? "" : "s"}, sanitized company funding/title/blurb
              hygiene on <span className="mono">{batchSummary.rewritten}</span> role
              {batchSummary.rewritten === 1 ? "" : "s"}, and routed{" "}
              <span className="mono">{afterPartition.blockedClusters.length}</span> contradictory,
              enterprise, or gig-polluted canonical posting
              {afterPartition.blockedClusters.length === 1 ? "" : "s"} to quarantine/reject.
            </div>
          </div>

          {afterPartition.blockedClusters.length > 0 ? (
            <div className="drawer">
              <button
                type="button"
                className="drawer-trigger"
                aria-expanded={drawerOpen}
                onClick={() => setDrawerOpen((prev) => !prev)}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  {drawerOpen ? <ChevronDown size={16} color="#C2410C" /> : <ChevronRight size={16} color="#C2410C" />}
                  <span style={{ fontWeight: 650, color: "#9A3412", fontSize: 13.5 }}>
                    Quarantined &amp; Blocked Drawer ({afterPartition.blockedClusters.length} caught
                    canonical postings)
                  </span>
                  <span className="badge badge-quarantine mono">
                    Filtered from clean feed
                  </span>
                </div>
                <span style={{ fontSize: 12, color: "#9A3412", fontWeight: 500 }}>
                  {drawerOpen ? "Hide caught leaks" : "Audit caught leaks"}
                </span>
              </button>

              {!drawerOpen ? (
                <div style={{ padding: "0 18px 12px", display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {afterPartition.blockedClusters.slice(0, 10).map(({ cluster, report }) => (
                    <span key={cluster.clusterId} className="badge badge-reject">
                      {cluster.company}: {report.violations[0]?.code ?? report.verdict}
                    </span>
                  ))}
                  {afterPartition.blockedClusters.length > 10 ? (
                    <span className="badge badge-neutral mono">
                      +{afterPartition.blockedClusters.length - 10} more
                    </span>
                  ) : null}
                </div>
              ) : (
                <div className="drawer-body">
                  <div className="job-grid">
                    {afterPartition.blockedClusters.map(({ cluster, report }) => {
                      const job = cluster.primaryJob;
                      const vMeta = verdictMeta(report.verdict);
                      return (
                        <article key={cluster.clusterId} className={`job-card verdict-${report.verdict}`}>
                          <div className="job-card-top">
                            <div style={{ minWidth: 0 }}>
                              <div className="job-company-row">
                                <span className="job-company-name">{report.hygiene.cleanCompanyName}</span>
                                <span className="badge badge-neutral mono">
                                  {SURFACE_LABELS[job.surface]}
                                </span>
                                {cluster.duplicates.length > 0 ? (
                                  <span className="badge badge-info mono">
                                    Collapsed {cluster.duplicates.length} dupes
                                  </span>
                                ) : null}
                              </div>
                              <h4 className="job-title">{report.hygiene.cleanTitle}</h4>
                            </div>
                            <span className={vMeta.badgeClass}>{vMeta.label}</span>
                          </div>

                          <div className="violation-pills">
                            {report.violations.map((v, idx) => (
                              <ViolationPill key={`${cluster.clusterId}-${v.code}-${idx}`} v={v} />
                            ))}
                          </div>

                          <div className="job-card-footer">
                            <a
                              href={job.matchaUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12 }}
                            >
                              Source listing
                              <ExternalLink size={12} />
                            </a>
                            <button
                              type="button"
                              className="btn-ghost btn-sm"
                              onClick={() => onInspectJob(job)}
                            >
                              <Sliders size={13} />
                              Inspect in Gate
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : null}

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
            <h3 className="eyebrow" style={{ margin: 0 }}>
              Canonical Signal-Gated Feed ({afterPartition.cleanClusters.length} listings)
            </h3>
            <span style={{ fontSize: 12, color: "var(--ink-muted)" }}>
              Duplicate clusters merged · funding, titles &amp; blurbs sanitized
            </span>
          </div>

          {afterPartition.cleanClusters.length === 0 ? (
            <div className="panel" style={{ textAlign: "center", color: "var(--ink-secondary)" }}>
              No canonical postings match the current filter on this surface. Toggle &quot;Show
              Violations Only&quot; off or expand the Quarantined &amp; Blocked drawer above.
            </div>
          ) : (
            <div className="job-grid">
              {afterPartition.cleanClusters.map(({ cluster, report }) => {
                const job = cluster.primaryJob;
                const vMeta = verdictMeta(report.verdict);
                const fundingChanged =
                  job.fundingRaw && report.hygiene.cleanFunding !== job.fundingRaw;
                const companyChanged = report.hygiene.cleanCompanyName !== job.company;
                const titleChanged = report.hygiene.cleanTitle !== job.title;
                const blurbSuppressed = Boolean(job.companyBlurb) && !report.hygiene.cleanBlurb;
                const isExpanded = Boolean(expandedClusters[cluster.clusterId]);

                const displayRegions =
                  cluster.mergedRegions.length > 0
                    ? cluster.mergedRegions
                    : report.normalizedRegions;

                return (
                  <article key={cluster.clusterId} className={`job-card verdict-${report.verdict}`}>
                    <div className="job-card-top">
                      <div style={{ minWidth: 0 }}>
                        <div className="job-company-row">
                          <span className="job-company-name">
                            {companyChanged ? (
                              <>
                                <span className="strike-raw">{job.company}</span>
                                {report.hygiene.cleanCompanyName}
                              </>
                            ) : (
                              report.hygiene.cleanCompanyName
                            )}
                          </span>
                          <span className="badge badge-neutral">
                            {stageLabel(report.hygiene.stageClass)}
                          </span>
                          {cluster.duplicates.length > 0 ? (
                            <span className="badge badge-pass mono">
                              <GitMerge size={11} />
                              Collapsed {cluster.duplicates.length} duplicate
                              {cluster.duplicates.length === 1 ? "" : "s"}
                            </span>
                          ) : null}
                          {cluster.crossLanguage ? (
                            <span className="badge badge-info">
                              <Globe size={11} />
                              Bilingual EN/FR
                            </span>
                          ) : null}
                        </div>

                        <h4 className="job-title">
                          {titleChanged ? (
                            <>
                              <span className="strike-raw" style={{ fontWeight: 400, fontSize: 13 }}>
                                {job.title}
                              </span>
                              {report.hygiene.cleanTitle}
                            </>
                          ) : (
                            report.hygiene.cleanTitle
                          )}
                        </h4>
                      </div>

                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, flexShrink: 0 }}>
                        <span className={vMeta.badgeClass}>{vMeta.label}</span>
                        <span className="mono" style={{ fontSize: 11.5, color: "var(--matcha-dark)" }}>
                          Score {report.score}/100
                        </span>
                      </div>
                    </div>

                    <div className="job-meta-pills">
                      {displayRegions.map((region) => (
                        <span key={`${cluster.clusterId}-r-${region}`} className="meta-tag fixed">
                          <MapPin size={11} />
                          {region}
                        </span>
                      ))}
                      {cluster.mergedSalaries.map((sal) => (
                        <span key={`${cluster.clusterId}-s-${sal}`} className="meta-tag mono">
                          {sal}
                        </span>
                      ))}
                      {report.hygiene.cleanFunding ? (
                        <span className={`meta-tag ${fundingChanged ? "fixed" : ""}`}>
                          {fundingChanged && job.fundingRaw ? (
                            <span className="strike-raw">{job.fundingRaw}</span>
                          ) : null}
                          {report.hygiene.cleanFunding}
                        </span>
                      ) : null}
                    </div>

                    {blurbSuppressed ? (
                      <div className="meta-tag fixed" style={{ alignSelf: "flex-start" }}>
                        <Sparkles size={12} />
                        Broken LLM blurb suppressed — queued for deterministic re-enrichment
                      </div>
                    ) : report.hygiene.cleanBlurb ? (
                      <div className="job-blurb">{report.hygiene.cleanBlurb}</div>
                    ) : null}

                    <p className="job-summary">{job.summary}</p>

                    {cluster.duplicates.length > 0 ? (
                      <div>
                        <button
                          type="button"
                          className="btn-ghost btn-sm"
                          style={{ paddingLeft: 0 }}
                          onClick={() => toggleClusterMembers(cluster.clusterId)}
                        >
                          {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                          <span>
                            {isExpanded ? "Hide" : "Show"} {cluster.duplicates.length} merged duplicate
                            listing{cluster.duplicates.length === 1 ? "" : "s"} (
                            {Math.round(cluster.similarityScore * 100)}% match)
                          </span>
                        </button>

                        {isExpanded ? (
                          <div style={{ display: "flex", flexDirection: "column", gap: 5, marginTop: 6 }}>
                            {cluster.duplicates.map((dup) => (
                              <div key={dup.id} className="cluster-member-row">
                                <div>
                                  <strong>{dup.title}</strong>{" "}
                                  <span style={{ color: "var(--ink-muted)" }}>
                                    · {dup.claimedRegions.join(", ")}
                                    {dup.salaryRaw ? ` · ${dup.salaryRaw}` : ""}
                                  </span>
                                </div>
                                <a
                                  href={dup.matchaUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mono"
                                  style={{ fontSize: 11.5 }}
                                >
                                  matcha.fm
                                </a>
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="job-card-footer">
                      <a
                        href={job.matchaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12 }}
                      >
                        Canonical listing
                        <ExternalLink size={12} />
                      </a>
                      <button
                        type="button"
                        className="btn-ghost btn-sm"
                        onClick={() => onInspectJob(job)}
                      >
                        <Sliders size={13} />
                        Inspect in Gate
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      <section className="panel" aria-label="AI Canada skills in demand impact chart">
        <div className="panel-header">
          <div>
            <h3 className="panel-title">
              <BarChart3 size={16} color="#15803D" />
              Live /jobs/ai/ca Skills-in-Demand Corruption (Before vs After Gate)
            </h3>
            <p className="panel-desc">
              Quarantining {aiSkills.apturaCount} Aptura AI-training gig listings ({apturaPct}% of the{" "}
              {aiSkills.beforeTotal} postings on live /jobs/ai/ca) removes annotation-gig artifacts
              from Canada AI engineering market stats and restores real engineering skill rankings.
            </p>
          </div>
          <div className="pill-row">
            <span className="badge badge-reject mono">
              Before: {aiSkills.beforeTotal} postings ({aiSkills.apturaCount} Aptura gigs)
            </span>
            <span className="badge badge-pass mono">
              After Gate: {aiSkills.afterTotal} AI engineering roles
            </span>
          </div>
        </div>

        <div className="skills-chart">
          {aiSkills.skills.map((item) => {
            const deltaSign = item.deltaPct > 0 ? `+${item.deltaPct}%` : `${item.deltaPct}%`;
            return (
              <div
                key={item.skill}
                className={`skill-row ${item.isNoiseSkill ? "noise" : ""}`}
              >
                <div className="skill-name-col">
                  <span className="skill-name">{item.skill}</span>
                  {item.isNoiseSkill ? (
                    <span className="badge badge-reject" style={{ alignSelf: "flex-start", fontSize: 10.5 }}>
                      Noise Gig Artifact
                    </span>
                  ) : (
                    <span className="badge badge-pass" style={{ alignSelf: "flex-start", fontSize: 10.5 }}>
                      Core AI Skill
                    </span>
                  )}
                </div>

                <div className="skill-bars">
                  <div className="bar-line">
                    <span className="bar-label">Before</span>
                    <div className="bar-track">
                      <div
                        className={`bar-fill ${
                          item.isNoiseSkill ? "before-noise" : "before-normal"
                        }`}
                        style={{ width: `${Math.min(100, item.beforePct)}%` }}
                      />
                    </div>
                    <span className="bar-pct mono">{item.beforePct}%</span>
                  </div>
                  <div className="bar-line">
                    <span className="bar-label">After</span>
                    <div className="bar-track">
                      <div
                        className="bar-fill after-clean"
                        style={{ width: `${Math.min(100, item.afterPct)}%` }}
                      />
                    </div>
                    <span className="bar-pct mono">{item.afterPct}%</span>
                  </div>
                </div>

                <div
                  className="skill-delta mono"
                  style={{
                    color: item.isNoiseSkill
                      ? "var(--pass-fg)"
                      : item.deltaPct >= 0
                      ? "var(--matcha-dark)"
                      : "var(--ink-muted)",
                  }}
                >
                  {deltaSign}
                  <div style={{ fontSize: 10.5, fontWeight: 500, color: "var(--ink-muted)" }}>
                    {item.isNoiseSkill ? "noise removed" : "signal lift"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
