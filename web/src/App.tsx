import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  GitCompare,
  Layers,
  ListChecks,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Sliders,
} from "lucide-react";
import {
  AUDIT_DATE,
  LIVE_NEW_JOB_PAGE1_STATS,
  evaluateLiveChatBenchmark,
  runEvalSuite,
} from "@core/engine";
import type { RawJobPosting } from "@core/types";
import AuditDiffView from "./components/AuditDiffView";
import ContradictionSandbox from "./components/ContradictionSandbox";
import DedupeLabView from "./components/DedupeLabView";
import OnboardingFixView from "./components/OnboardingFixView";
import EvalHarnessView from "./components/EvalHarnessView";

type TabId = "audit" | "sandbox" | "dedupe" | "onboarding" | "evals";

const REPO_URL = "https://github.com/RobOHt/matcha-signal-gate";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>("audit");
  const [inspectedJob, setInspectedJob] = useState<RawJobPosting | null>(null);

  const chatBenchmark = useMemo(() => evaluateLiveChatBenchmark(), []);
  const evalSummary = useMemo(() => runEvalSuite(), []);

  const over500Pct = (
    (LIVE_NEW_JOB_PAGE1_STATS.over500Employees / LIVE_NEW_JOB_PAGE1_STATS.totalCards) *
    100
  ).toFixed(1);

  const handleInspectInSandbox = (job: RawJobPosting) => {
    setInspectedJob(job);
    setActiveTab("sandbox");
  };

  const tabs: Array<{
    id: TabId;
    label: string;
    icon: typeof Layers;
    badge?: string;
  }> = [
    { id: "audit", label: "Live Audit & Diff", icon: Layers },
    { id: "sandbox", label: "Contradiction Gate", icon: Sliders },
    { id: "dedupe", label: "Cross-ATS Dedupe & SQL", icon: GitCompare },
    { id: "onboarding", label: "Onboarding & UI Fixes", icon: MessageSquare },
    {
      id: "evals",
      label: "64-Case Eval Suite",
      icon: ListChecks,
      badge: `${evalSummary.passed}/${evalSummary.total}`,
    },
  ];

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-group">
          <div className="brand-mark" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 3L4.5 6.3V11.7C4.5 16.5 7.7 20.6 12 22C16.3 20.6 19.5 16.5 19.5 11.7V6.3L12 3Z"
                stroke="#15803D"
                strokeWidth="1.9"
                strokeLinejoin="round"
                fill="#DCFCE7"
              />
              <path
                d="M8.8 12.3L11 14.5L15.6 9.8"
                stroke="#15803D"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <div className="brand-title-row">
              <h1 className="brand-title">Matcha Signal Gate</h1>
              <span className="brand-audit-pill mono">
                <span className="brand-dot" />
                Live Audit · {AUDIT_DATE}
              </span>
            </div>
            <p className="brand-subtitle">
              Pre-index quality gate, cross-ATS deduplicator, and onboarding fix built from a live
              audit of matcha.fm ({AUDIT_DATE})
            </p>
          </div>
        </div>

        <div className="header-links">
          <a
            className="btn-outline"
            href="https://matcha.fm"
            target="_blank"
            rel="noopener noreferrer"
          >
            matcha.fm
            <ExternalLink size={14} />
          </a>
          <a
            className="btn-outline"
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
            <ExternalLink size={14} />
          </a>
        </div>
      </header>

      <section className="kpi-grid" aria-label="Live audit headline metrics">
        <div className="kpi-card">
          <div className="kpi-label">
            <span>Live /new-job Page 1 Dupes</span>
            <ShieldAlert size={15} color="#C2410C" />
          </div>
          <div className="kpi-value warn mono">
            {LIVE_NEW_JOB_PAGE1_STATS.totalDuplicateCards} / {LIVE_NEW_JOB_PAGE1_STATS.totalCards} ·{" "}
            {LIVE_NEW_JOB_PAGE1_STATS.duplicateRatePct.toFixed(1)}%
          </div>
          <div className="kpi-sub">
            {LIVE_NEW_JOB_PAGE1_STATS.exactDuplicateCards} exact +{" "}
            {LIVE_NEW_JOB_PAGE1_STATS.bilingualDuplicateCards} bilingual EN/FR duplicate cards
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span>Live /new-job 500+ Emp Leaks</span>
            <ShieldAlert size={15} color="#B91C1C" />
          </div>
          <div className="kpi-value danger mono">
            {LIVE_NEW_JOB_PAGE1_STATS.over500Employees} / {LIVE_NEW_JOB_PAGE1_STATS.totalCards} ·{" "}
            {over500Pct}%
          </div>
          <div className="kpi-sub">
            {LIVE_NEW_JOB_PAGE1_STATS.over1000Employees} over 1,000 emp ·{" "}
            {LIVE_NEW_JOB_PAGE1_STATS.brokenFundingStrings} broken funding strings
          </div>
        </div>

        <div className="kpi-card accent-matcha">
          <div className="kpi-label">
            <span>/api/open/chat Coverage</span>
            <ShieldCheck size={15} color="#15803D" />
          </div>
          <div className="kpi-value matcha mono">
            {chatBenchmark.liveAccuracyPct.toFixed(1)}% →{" "}
            {chatBenchmark.fixedAccuracyPct.toFixed(1)}%
          </div>
          <div className="kpi-sub">
            {chatBenchmark.liveCorrect}/{chatBenchmark.totalFields} live vs{" "}
            {chatBenchmark.fixedCorrect}/{chatBenchmark.totalFields} fixed fields across{" "}
            {chatBenchmark.rows.length} prompts
          </div>
        </div>

        <div className="kpi-card accent-matcha">
          <div className="kpi-label">
            <span>Deterministic Eval Suite</span>
            <CheckCircle2 size={15} color="#15803D" />
          </div>
          <div className="kpi-value matcha mono">
            {evalSummary.passed} / {evalSummary.total} · {evalSummary.passRatePct.toFixed(0)}%
          </div>
          <div className="kpi-sub">
            Zero-LLM pre-index engine · ran in {evalSummary.totalDurationMs.toFixed(2)} ms
          </div>
        </div>
      </section>

      <nav className="tab-bar-wrap" aria-label="Workbench sections">
        <div className="tab-bar" role="tablist">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`panel-${tab.id}`}
                className="tab-btn"
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
                {tab.badge ? <span className="tab-btn-count mono">{tab.badge}</span> : null}
              </button>
            );
          })}
        </div>
      </nav>

      <main>
        {activeTab === "audit" ? (
          <div role="tabpanel" id="panel-audit" aria-labelledby="tab-audit">
            <AuditDiffView onInspectJob={handleInspectInSandbox} />
          </div>
        ) : null}

        {activeTab === "sandbox" ? (
          <div role="tabpanel" id="panel-sandbox" aria-labelledby="tab-sandbox">
            <ContradictionSandbox externalJob={inspectedJob} />
          </div>
        ) : null}

        {activeTab === "dedupe" ? (
          <div role="tabpanel" id="panel-dedupe" aria-labelledby="tab-dedupe">
            <DedupeLabView />
          </div>
        ) : null}

        {activeTab === "onboarding" ? (
          <div role="tabpanel" id="panel-onboarding" aria-labelledby="tab-onboarding">
            <OnboardingFixView />
          </div>
        ) : null}

        {activeTab === "evals" ? (
          <div role="tabpanel" id="panel-evals" aria-labelledby="tab-evals">
            <EvalHarnessView />
          </div>
        ) : null}
      </main>

      <footer className="app-footer">
        <span>
          Matcha Signal Gate · Deterministic TypeScript engine + PostgreSQL migration · Audited{" "}
          <span className="mono">{AUDIT_DATE}</span>
        </span>
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
          github.com/RobOHt/matcha-signal-gate
        </a>
      </footer>
    </div>
  );
}
