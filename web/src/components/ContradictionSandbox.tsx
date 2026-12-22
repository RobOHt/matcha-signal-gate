import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sliders,
} from "lucide-react";
import { SANDBOX_PRESETS, evaluateJobGate } from "@core/engine";
import type {
  EvidenceSpan,
  GateVerdict,
  MatchaSurface,
  RawJobPosting,
  Violation,
  ViolationSeverity,
} from "@core/types";

interface ContradictionSandboxProps {
  externalJob: RawJobPosting | null;
}

const SURFACE_LIST: Array<{ value: MatchaSurface; label: string }> = [
  { value: "new-job", label: "/new-job" },
  { value: "full-stack-ca", label: "/jobs/full-stack-engineer/ca" },
  { value: "new-grad", label: "/jobs/new-grad" },
  { value: "ai-ca", label: "/jobs/ai/ca" },
  { value: "junior-full-stack", label: "/jobs/full-stack-engineer/junior" },
  { value: "companies", label: "/companies" },
];

const DIRECTORY_LIST: Array<{
  value: NonNullable<RawJobPosting["claimedDirectory"]> | "";
  label: string;
}> = [
  { value: "", label: "None / General Feed" },
  { value: "full-stack-engineer", label: "full-stack-engineer" },
  { value: "new-grad", label: "new-grad" },
  { value: "ai", label: "ai" },
  { value: "junior-full-stack", label: "junior-full-stack" },
  { value: "featured", label: "featured" },
];

const SEVERITY_RANK: Record<ViolationSeverity, number> = {
  block: 4,
  quarantine: 3,
  rewrite: 2,
  warn: 1,
};

interface HighlightRange {
  start: number;
  end: number;
  severity: ViolationSeverity;
  code: string;
  message: string;
}

function renderHighlightedField(
  text: string,
  field: EvidenceSpan["field"],
  violations: Violation[]
): ReactNode {
  const rawRanges: HighlightRange[] = [];
  for (const v of violations) {
    if (!v.evidence || v.evidence.field !== field) continue;
    const start = Math.max(0, Math.min(text.length, v.evidence.start));
    const end = Math.max(start, Math.min(text.length, v.evidence.end));
    if (end > start) {
      rawRanges.push({
        start,
        end,
        severity: v.severity,
        code: v.code,
        message: v.message,
      });
    }
  }

  if (rawRanges.length === 0) {
    return text;
  }

  rawRanges.sort((a, b) => a.start - b.start || SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity]);

  const merged: HighlightRange[] = [];
  for (const r of rawRanges) {
    const prev = merged[merged.length - 1];
    if (!prev || r.start >= prev.end) {
      merged.push({ ...r });
    } else if (r.end > prev.end) {
      prev.end = r.end;
      if (SEVERITY_RANK[r.severity] > SEVERITY_RANK[prev.severity]) {
        prev.severity = r.severity;
        prev.code = r.code;
        prev.message = r.message;
      }
    }
  }

  const nodes: ReactNode[] = [];
  let cursor = 0;
  merged.forEach((range, idx) => {
    if (range.start > cursor) {
      nodes.push(text.slice(cursor, range.start));
    }
    nodes.push(
      <mark
        key={`${field}-${range.start}-${range.end}-${idx}`}
        className={`evidence-mark severity-${range.severity}`}
        title={`${range.code}: ${range.message}`}
      >
        {text.slice(range.start, range.end)}
        <span className="evidence-code-sup mono">{range.code}</span>
      </mark>
    );
    cursor = range.end;
  });

  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }

  return nodes;
}

function verdictVisuals(verdict: GateVerdict): {
  label: string;
  badgeClass: string;
  barColor: string;
} {
  switch (verdict) {
    case "pass":
      return { label: "PASS", badgeClass: "badge badge-pass", barColor: "#16A34A" };
    case "rewrite_and_pass":
      return { label: "REWRITE & PASS", badgeClass: "badge badge-rewrite", barColor: "#D97706" };
    case "quarantine":
      return { label: "QUARANTINE", badgeClass: "badge badge-quarantine", barColor: "#EA580C" };
    case "reject":
      return { label: "REJECT", badgeClass: "badge badge-reject", barColor: "#DC2626" };
  }
}

export default function ContradictionSandbox({ externalJob }: ContradictionSandboxProps) {
  const initialPreset = SANDBOX_PRESETS[0];
  const [activePresetId, setActivePresetId] = useState<string>(initialPreset.id);
  const [draft, setDraft] = useState<RawJobPosting>(() => ({ ...initialPreset.job }));
  const [regionsInput, setRegionsInput] = useState<string>(
    initialPreset.job.claimedRegions.join(", ")
  );
  const [copiedJson, setCopiedJson] = useState(false);

  useEffect(() => {
    if (!externalJob) return;
    const matchingPreset = SANDBOX_PRESETS.find((p) => p.job.id === externalJob.id);
    setActivePresetId(matchingPreset ? matchingPreset.id : "custom");
    setDraft({ ...externalJob });
    setRegionsInput(externalJob.claimedRegions.join(", "));
  }, [externalJob]);

  const selectPreset = (presetId: string) => {
    const preset = SANDBOX_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setDraft({ ...preset.job });
    setRegionsInput(preset.job.claimedRegions.join(", "));
  };

  const resetCurrentPreset = () => {
    const preset = SANDBOX_PRESETS.find((p) => p.id === activePresetId) ?? SANDBOX_PRESETS[0];
    setActivePresetId(preset.id);
    setDraft({ ...preset.job });
    setRegionsInput(preset.job.claimedRegions.join(", "));
  };

  const report = useMemo(() => evaluateJobGate(draft), [draft]);
  const visuals = verdictVisuals(report.verdict);
  const jsonOutput = useMemo(() => JSON.stringify(report, null, 2), [report]);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonOutput);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      setCopiedJson(false);
    }
  };

  const updateRegions = (raw: string) => {
    setRegionsInput(raw);
    const parsed = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setDraft((prev) => ({ ...prev, claimedRegions: parsed }));
  };

  const allEvidenceFields: Array<{
    field: EvidenceSpan["field"];
    label: string;
    value: string;
  }> = [
    { field: "companyName", label: "Company Name", value: draft.company },
    { field: "title", label: "Job Title", value: draft.title },
    { field: "funding", label: "Funding String", value: draft.fundingRaw ?? "" },
    { field: "companyBlurb", label: "Company Blurb", value: draft.companyBlurb ?? "" },
    { field: "summary", label: "Summary", value: draft.summary },
    { field: "description", label: "Full JD / Description", value: draft.description },
  ];
  const evidenceFields = allEvidenceFields.filter((f) => f.value.trim().length > 0);

  return (
    <div className="split-grid">
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <Sliders size={16} color="#15803D" />
              Live Contradiction &amp; Hygiene Sandbox
            </h2>
            <p className="panel-desc">
              Pick one of {SANDBOX_PRESETS.length} real audited matcha.fm listings or edit any field
              live to inspect deterministic rule execution and evidence offsets.
            </p>
          </div>
          <button type="button" className="btn-outline btn-sm" onClick={resetCurrentPreset}>
            <RefreshCw size={13} />
            Reset
          </button>
        </div>

        <p className="eyebrow">Real matcha.fm Audit Presets</p>
        <div className="preset-grid">
          {SANDBOX_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`preset-chip ${activePresetId === preset.id ? "active" : ""}`}
              onClick={() => selectPreset(preset.id)}
            >
              <span>{preset.label}</span>
              <span className="preset-badge">{preset.badge}</span>
            </button>
          ))}
        </div>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="sb-company">Company</label>
            <input
              id="sb-company"
              className="input"
              value={draft.company}
              onChange={(e) => setDraft((p) => ({ ...p, company: e.target.value }))}
            />
          </div>

          <div className="field">
            <label htmlFor="sb-title">Job Title</label>
            <input
              id="sb-title"
              className="input"
              value={draft.title}
              onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
            />
          </div>

          <div className="field">
            <label htmlFor="sb-directory">Claimed Directory</label>
            <select
              id="sb-directory"
              className="select"
              value={draft.claimedDirectory ?? ""}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  claimedDirectory:
                    e.target.value === ""
                      ? undefined
                      : (e.target.value as RawJobPosting["claimedDirectory"]),
                }))
              }
            >
              {DIRECTORY_LIST.map((d) => (
                <option key={d.value || "none"} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="sb-surface">Matcha Surface</label>
            <select
              id="sb-surface"
              className="select"
              value={draft.surface}
              onChange={(e) =>
                setDraft((p) => ({ ...p, surface: e.target.value as MatchaSurface }))
              }
            >
              {SURFACE_LIST.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field full">
            <label htmlFor="sb-regions">Claimed Regions (comma-separated)</label>
            <input
              id="sb-regions"
              className="input"
              value={regionsInput}
              placeholder="e.g. REMOTE - CA, REMOTE - US"
              onChange={(e) => updateRegions(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="sb-months">Months of Experience</label>
            <input
              id="sb-months"
              type="number"
              className="input mono"
              value={draft.monthsOfExperience ?? ""}
              placeholder="null"
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  monthsOfExperience: e.target.value === "" ? null : Number(e.target.value),
                }))
              }
            />
          </div>

          <div className="field">
            <label htmlFor="sb-employees">Company Employees</label>
            <input
              id="sb-employees"
              type="number"
              className="input mono"
              value={draft.companyEmployees ?? ""}
              placeholder="null"
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  companyEmployees: e.target.value === "" ? null : Number(e.target.value),
                }))
              }
            />
          </div>

          <div className="field">
            <label htmlFor="sb-emp-type">Employment Type</label>
            <select
              id="sb-emp-type"
              className="select"
              value={draft.employmentType ?? "FULL TIME"}
              onChange={(e) => setDraft((p) => ({ ...p, employmentType: e.target.value }))}
            >
              <option value="FULL TIME">FULL TIME</option>
              <option value="CONTRACTOR">CONTRACTOR</option>
              <option value="INTERN">INTERN</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="sb-funding">Raw Funding String</label>
            <input
              id="sb-funding"
              className="input"
              value={draft.fundingRaw ?? ""}
              placeholder="e.g. $930M+ raised, public company (NYSE: IOT) raised"
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  fundingRaw: e.target.value.trim() === "" ? null : e.target.value,
                }))
              }
            />
          </div>

          <div className="field full">
            <label htmlFor="sb-blurb">Company Blurb</label>
            <textarea
              id="sb-blurb"
              className="textarea"
              rows={2}
              value={draft.companyBlurb ?? ""}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  companyBlurb: e.target.value === "" ? undefined : e.target.value,
                }))
              }
            />
          </div>

          <div className="field full">
            <label htmlFor="sb-summary">Job Summary</label>
            <textarea
              id="sb-summary"
              className="textarea"
              rows={3}
              value={draft.summary}
              onChange={(e) => setDraft((p) => ({ ...p, summary: e.target.value }))}
            />
          </div>

          <div className="field full">
            <label htmlFor="sb-description">Full JD / Description</label>
            <textarea
              id="sb-description"
              className="textarea"
              rows={5}
              value={draft.description}
              onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))}
            />
          </div>
        </div>
      </section>

      <section className="section-stack">
        <div className="panel">
          <div className={`verdict-hero ${report.verdict}`}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span className={visuals.badgeClass} style={{ fontSize: 12.5, padding: "3px 10px" }}>
                  {report.verdict === "pass" ? (
                    <ShieldCheck size={14} />
                  ) : (
                    <ShieldAlert size={14} />
                  )}
                  {visuals.label}
                </span>
                <span className="badge badge-neutral mono">
                  <Clock size={12} />
                  {report.latencyMs.toFixed(2)} ms
                </span>
              </div>
              <div style={{ fontSize: 12.5, color: "var(--ink-secondary)" }}>
                {report.violations.length} rule violation
                {report.violations.length === 1 ? "" : "s"} detected · jobId{" "}
                <span className="mono">{report.jobId}</span>
              </div>
            </div>

            <div className="score-ring">
              <div className="mono" style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.1 }}>
                {report.score}
                <span style={{ fontSize: 13, fontWeight: 500, color: "var(--ink-muted)" }}>
                  /100
                </span>
              </div>
              <div className="score-bar-track">
                <div
                  className="score-bar-fill"
                  style={{ width: `${report.score}%`, backgroundColor: visuals.barColor }}
                />
              </div>
              <span style={{ fontSize: 11, color: "var(--ink-muted)" }}>Signal Quality Score</span>
            </div>
          </div>

          <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 14 }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 4 }}>
                Normalized Regions
              </div>
              <div className="pill-row">
                {report.normalizedRegions.length > 0 ? (
                  report.normalizedRegions.map((r) => (
                    <span key={r} className="badge badge-pass">
                      {r}
                    </span>
                  ))
                ) : (
                  <span className="badge badge-neutral">None</span>
                )}
              </div>
            </div>

            <div>
              <div className="eyebrow" style={{ marginBottom: 4 }}>
                Blocked Directories
              </div>
              <div className="pill-row">
                {report.blockedDirectories.length > 0 ? (
                  report.blockedDirectories.map((d) => (
                    <span key={d} className="badge badge-reject mono">
                      {d}
                    </span>
                  ))
                ) : (
                  <span className="badge badge-pass">None blocked</span>
                )}
              </div>
            </div>
          </div>

          <p className="eyebrow">Highlighted JD Evidence Viewer</p>
          <div className="evidence-box">
            {evidenceFields.map((item) => (
              <div key={item.field} className="evidence-field-block">
                <div className="evidence-field-label">{item.label}</div>
                <div>{renderHighlightedField(item.value, item.field, report.violations)}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <p className="eyebrow">Structured Violations ({report.violations.length})</p>
          {report.violations.length === 0 ? (
            <div className="callout-banner">
              <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>
                Zero contradictions, seniority leaks, or company hygiene defects detected. Safe to
                index on matcha.fm.
              </span>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {report.violations.map((v, idx) => {
                const Icon =
                  v.severity === "block"
                    ? AlertOctagon
                    : v.severity === "quarantine"
                    ? ShieldAlert
                    : AlertTriangle;
                const badgeClass =
                  v.severity === "block"
                    ? "badge-reject"
                    : v.severity === "quarantine"
                    ? "badge-quarantine"
                    : "badge-rewrite";
                return (
                  <div key={`${v.code}-${idx}`} className="violation-card">
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        flexWrap: "wrap",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                        <span className={`badge ${badgeClass}`}>
                          <Icon size={12} />
                          {v.severity.toUpperCase()}
                        </span>
                        <span className="mono" style={{ fontWeight: 600, fontSize: 12.5 }}>
                          {v.code}
                        </span>
                      </div>
                      <span className="badge badge-neutral mono">{v.category}</span>
                    </div>

                    <div style={{ fontSize: 13, color: "var(--ink-primary)" }}>{v.message}</div>

                    {v.evidence ? (
                      <div
                        className="mono"
                        style={{
                          fontSize: 11.5,
                          color: "var(--ink-secondary)",
                          background: "var(--bg-subtle)",
                          padding: "5px 8px",
                          borderRadius: 6,
                        }}
                      >
                        {v.evidence.field}[{v.evidence.start}..{v.evidence.end}]: &quot;
                        {v.evidence.text}&quot;
                      </div>
                    ) : null}

                    <div style={{ fontSize: 12, color: "var(--matcha-deep)" }}>
                      <strong>Fix:</strong> {v.fixSuggestion}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="panel">
          <p className="eyebrow">Sanitized Company Hygiene Output</p>
          <div className="hygiene-grid">
            <div className="hygiene-cell">
              <div className="hygiene-key">cleanCompanyName</div>
              <div className="hygiene-val">{report.hygiene.cleanCompanyName}</div>
            </div>
            <div className="hygiene-cell">
              <div className="hygiene-key">cleanTitle</div>
              <div className="hygiene-val">{report.hygiene.cleanTitle}</div>
            </div>
            <div className="hygiene-cell">
              <div className="hygiene-key">cleanFunding</div>
              <div className="hygiene-val mono">
                {report.hygiene.cleanFunding ?? "null"}
              </div>
            </div>
            <div className="hygiene-cell">
              <div className="hygiene-key">stageClass / isStartupEligible</div>
              <div className="hygiene-val mono">
                {report.hygiene.stageClass} ·{" "}
                <span
                  style={{
                    color: report.hygiene.isStartupEligible ? "var(--pass-fg)" : "var(--reject-fg)",
                    fontWeight: 600,
                  }}
                >
                  {report.hygiene.isStartupEligible ? "startup eligible" : "not startup"}
                </span>
              </div>
            </div>
            <div className="hygiene-cell" style={{ gridColumn: "1 / -1" }}>
              <div className="hygiene-key">cleanBlurb</div>
              <div className="hygiene-val">
                {report.hygiene.cleanBlurb ?? (
                  <span style={{ color: "var(--ink-muted)", fontStyle: "italic" }}>
                    null (empty or broken LLM error blurb suppressed)
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header" style={{ marginBottom: 10 }}>
            <h3 className="panel-title" style={{ fontSize: 14 }}>
              <Code2 size={15} color="#15803D" />
              Gate Report JSON
            </h3>
            <button type="button" className="btn-outline btn-sm" onClick={handleCopyJson}>
              {copiedJson ? <Check size={13} color="#15803D" /> : <Copy size={13} />}
              {copiedJson ? "Copied" : "Copy JSON"}
            </button>
          </div>
          <pre className="code-box mono">{jsonOutput}</pre>
        </div>
      </section>
    </div>
  );
}
