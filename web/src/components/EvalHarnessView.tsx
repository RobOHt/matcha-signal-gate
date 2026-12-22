import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  ListChecks,
  RefreshCw,
  Search,
  XCircle,
} from "lucide-react";
import { runEvalSuite } from "@core/engine";
import type { EvalCategory, EvalSuiteSummary } from "@core/types";

const CATEGORY_ORDER: EvalCategory[] = [
  "remote_work_auth",
  "seniority_new_grad",
  "role_and_ai_taxonomy",
  "deduplication",
  "company_hygiene",
  "onboarding_and_ui",
];

const CATEGORY_LABELS: Record<EvalCategory, string> = {
  remote_work_auth: "Remote & Work Auth",
  seniority_new_grad: "Seniority & New Grad",
  role_and_ai_taxonomy: "Role & AI Taxonomy",
  deduplication: "Cross-ATS & Bilingual Dedupe",
  company_hygiene: "Company & Funding Hygiene",
  onboarding_and_ui: "Onboarding & UI Fixes",
};

type StatusFilter = "all" | "passed" | "failed";

export default function EvalHarnessView() {
  const [suite, setSuite] = useState<EvalSuiteSummary>(() => runEvalSuite());
  const [runCount, setRunCount] = useState<number>(1);
  const [selectedCategory, setSelectedCategory] = useState<"all" | EvalCategory>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const handleRerun = () => {
    setSuite(runEvalSuite());
    setRunCount((c) => c + 1);
  };

  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return suite.results.filter((row) => {
      if (selectedCategory !== "all" && row.category !== selectedCategory) return false;
      if (statusFilter === "passed" && !row.passed) return false;
      if (statusFilter === "failed" && row.passed) return false;
      if (q.length > 0) {
        const hay = [row.id, row.name, row.expected, row.actual, row.sourceRef ?? "", row.category]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [suite.results, selectedCategory, statusFilter, searchQuery]);

  return (
    <div className="section-stack">
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <ListChecks size={16} color="#15803D" />
              Deterministic {suite.total}-Case Eval Harness
            </h2>
            <p className="panel-desc">
              Runs live in your browser directly against the deterministic engine — zero LLM calls,
              zero network latency, anchored to real audited matcha.fm edge cases.
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span className="badge badge-pass mono" style={{ fontSize: 12.5, padding: "4px 10px" }}>
              <CheckCircle2 size={14} />
              {suite.passed} / {suite.total} Passed ({suite.passRatePct.toFixed(1)}%)
            </span>
            <span className="badge badge-neutral mono">
              <Clock size={12} />
              {suite.totalDurationMs.toFixed(2)} ms · Run #{runCount}
            </span>
            <button type="button" className="btn-primary btn-sm" onClick={handleRerun}>
              <RefreshCw size={13} />
              Re-run {suite.total} Evals
            </button>
          </div>
        </div>

        <div className="eval-cat-grid">
          {CATEGORY_ORDER.map((cat) => {
            const stat = suite.byCategory[cat];
            const pct = stat.total > 0 ? Math.round((stat.passed / stat.total) * 100) : 100;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                className={`eval-cat-card ${active ? "active" : ""}`}
                onClick={() => setSelectedCategory((prev) => (prev === cat ? "all" : cat))}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    width: "100%",
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-primary)" }}>
                    {CATEGORY_LABELS[cat]}
                  </span>
                  <span
                    className={`badge mono ${
                      stat.passed === stat.total ? "badge-pass" : "badge-reject"
                    }`}
                  >
                    {stat.passed}/{stat.total}
                  </span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 11.5,
                    color: "var(--ink-muted)",
                    width: "100%",
                  }}
                >
                  <span className="mono">{cat}</span>
                  <span className="mono">{pct}%</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="panel">
        <div className="audit-controls-row" style={{ marginBottom: 14 }}>
          <div className="pill-row">
            <button
              type="button"
              className={`filter-pill ${selectedCategory === "all" ? "active" : ""}`}
              onClick={() => setSelectedCategory("all")}
            >
              All Categories
              <span className="pill-count mono">{suite.total}</span>
            </button>
            <button
              type="button"
              className={`filter-pill ${statusFilter === "all" ? "active-matcha" : ""}`}
              onClick={() => setStatusFilter("all")}
            >
              All Status
            </button>
            <button
              type="button"
              className={`filter-pill ${statusFilter === "passed" ? "active-matcha" : ""}`}
              onClick={() => setStatusFilter("passed")}
            >
              Passed ({suite.passed})
            </button>
            <button
              type="button"
              className={`filter-pill ${statusFilter === "failed" ? "active-matcha" : ""}`}
              onClick={() => setStatusFilter("failed")}
            >
              Failed ({suite.failed})
            </button>
          </div>

          <div className="search-wrap">
            <Search size={14} className="search-icon" />
            <input
              type="search"
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search case ID, name, expected, source..."
              aria-label="Search eval cases"
            />
          </div>
        </div>

        <div style={{ fontSize: 12, color: "var(--ink-muted)", marginBottom: 10 }}>
          Showing <strong className="mono">{filteredCases.length}</strong> of{" "}
          <strong className="mono">{suite.total}</strong> deterministic eval cases
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Case ID</th>
                <th style={{ minWidth: 230 }}>Name &amp; Source Reference</th>
                <th>Category</th>
                <th style={{ minWidth: 160 }}>Expected</th>
                <th style={{ minWidth: 160 }}>Actual</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredCases.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: 24, color: "var(--ink-muted)" }}>
                    No eval cases match your current search or filter criteria.
                  </td>
                </tr>
              ) : (
                filteredCases.map((item) => (
                  <tr key={item.id}>
                    <td className="mono" style={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                      {item.id}
                    </td>
                    <td>
                      <div style={{ fontWeight: 500, color: "var(--ink-primary)" }}>{item.name}</div>
                      {item.sourceRef ? (
                        <div className="mono" style={{ fontSize: 11, color: "var(--ink-muted)", marginTop: 2 }}>
                          {item.sourceRef}
                        </div>
                      ) : null}
                    </td>
                    <td>
                      <span className="badge badge-neutral">
                        {CATEGORY_LABELS[item.category]}
                      </span>
                    </td>
                    <td className="mono" style={{ fontSize: 11.5, color: "var(--ink-secondary)" }}>
                      {item.expected}
                    </td>
                    <td className="mono" style={{ fontSize: 11.5, color: "var(--ink-primary)" }}>
                      {item.actual}
                    </td>
                    <td className="mono" style={{ whiteSpace: "nowrap", color: "var(--ink-muted)" }}>
                      {item.durationMs.toFixed(2)} ms
                    </td>
                    <td>
                      {item.passed ? (
                        <span className="badge badge-pass">
                          <CheckCircle2 size={12} />
                          PASS
                        </span>
                      ) : (
                        <span className="badge badge-reject">
                          <XCircle size={12} />
                          FAIL
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
