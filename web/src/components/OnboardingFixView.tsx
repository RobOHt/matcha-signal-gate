import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  FileCode2,
  MessageSquare,
  Sparkles,
  Wrench,
  XCircle,
} from "lucide-react";
import {
  LIVE_CHAT_BENCHMARK,
  LIVE_DIRECTORY_COUNTER_BUGS,
  ONBOARDING_PATCH_DIFF,
  buildFixedPreferencesBlob,
  evaluateLiveChatBenchmark,
  extractOnboardingCoverage,
} from "@core/engine";
import type { OnboardingCoverage } from "@core/types";

const COVERAGE_FIELDS: Array<keyof OnboardingCoverage> = [
  "role",
  "level",
  "salary",
  "country",
  "experience",
];

function CoverageCell({
  expected,
  liveVal,
  fixedVal,
}: {
  expected: boolean;
  liveVal: boolean;
  fixedVal: boolean;
}) {
  const liveMatches = liveVal === expected;
  const fixedMatches = fixedVal === expected;
  return (
    <div className="cov-pair mono" style={{ fontSize: 11.5 }}>
      <span
        title={`Live API: ${String(liveVal)} (expected ${String(expected)})`}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 2,
          padding: "1px 5px",
          borderRadius: 5,
          background: liveMatches ? "var(--bg-subtle)" : "var(--reject-bg)",
          color: liveMatches ? "var(--ink-secondary)" : "var(--reject-fg)",
          fontWeight: liveMatches ? 500 : 700,
        }}
      >
        {liveVal ? "T" : "F"}
      </span>
      <ArrowRight size={11} color="#9CA3AF" />
      <span
        title={`Fixed extractor: ${String(fixedVal)} (expected ${String(expected)})`}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 2,
          padding: "1px 5px",
          borderRadius: 5,
          background: fixedMatches ? "var(--pass-bg)" : "var(--reject-bg)",
          color: fixedMatches ? "var(--pass-fg)" : "var(--reject-fg)",
          fontWeight: 700,
        }}
      >
        {fixedVal ? "T" : "F"}
      </span>
    </div>
  );
}

function classifyDiffLine(line: string): string {
  if (line.startsWith("+++") || line.startsWith("---") || line.startsWith("diff ")) {
    return "meta";
  }
  if (line.startsWith("@@")) {
    return "hunk";
  }
  if (line.startsWith("+")) {
    return "add";
  }
  if (line.startsWith("-")) {
    return "del";
  }
  return "";
}

export default function OnboardingFixView() {
  const benchmark = useMemo(() => evaluateLiveChatBenchmark(), []);

  const defaultPromptRow =
    LIVE_CHAT_BENCHMARK.find((r) => r.isMatchaHomepagePlaceholder) ?? LIVE_CHAT_BENCHMARK[0];

  const [promptInput, setPromptInput] = useState<string>(defaultPromptRow.prompt);
  const [followUpReply1, setFollowUpReply1] = useState<string>("$170k - $200k USD");
  const [followUpReply2, setFollowUpReply2] = useState<string>(
    "Authorized in Canada & EU, 5+ years production full-stack"
  );
  const [copiedDiff, setCopiedDiff] = useState(false);

  const extraction = useMemo(() => extractOnboardingCoverage(promptInput), [promptInput]);

  const simulatedTurns = useMemo(() => {
    const q1 =
      extraction.missingQuestions[0] ?? "What salary range are you targeting for your next role?";
    const q2 =
      extraction.missingQuestions[1] ??
      "Which countries are you authorized to work in and how many years of experience do you have?";
    return [
      { role: "user" as const, content: promptInput },
      { role: "assistant" as const, content: q1 },
      { role: "user" as const, content: followUpReply1 },
      { role: "assistant" as const, content: q2 },
      { role: "user" as const, content: followUpReply2 },
    ];
  }, [promptInput, extraction.missingQuestions, followUpReply1, followUpReply2]);

  const blobComparison = useMemo(
    () => buildFixedPreferencesBlob(simulatedTurns),
    [simulatedTurns]
  );

  const diffLines = useMemo(() => ONBOARDING_PATCH_DIFF.split("\n"), []);

  const handleCopyDiff = async () => {
    try {
      await navigator.clipboard.writeText(ONBOARDING_PATCH_DIFF);
      setCopiedDiff(true);
      setTimeout(() => setCopiedDiff(false), 1800);
    } catch {
      setCopiedDiff(false);
    }
  };

  return (
    <div className="section-stack">
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <MessageSquare size={16} color="#15803D" />
              Live /api/open/chat Onboarding Benchmark (Live API vs Fixed Hybrid Extractor)
            </h2>
            <p className="panel-desc">
              Measured against production matcha.fm on 2026-12-21. Even Matcha&apos;s own homepage
              placeholder prompt failed live country detection (<code>country: false</code>),
              forcing redundant follow-up questions before showing matches.
            </p>
          </div>
          <div className="pill-row">
            <span className="badge badge-reject mono">
              Live API: {benchmark.liveCorrect}/{benchmark.totalFields} (
              {benchmark.liveAccuracyPct.toFixed(1)}%)
            </span>
            <span className="badge badge-pass mono">
              Fixed Hybrid: {benchmark.fixedCorrect}/{benchmark.totalFields} (
              {benchmark.fixedAccuracyPct.toFixed(1)}%)
            </span>
          </div>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ minWidth: 260 }}>Audited Prompt</th>
                <th>Role</th>
                <th>Level</th>
                <th>Salary</th>
                <th>Country</th>
                <th>Exp</th>
                <th>Live Errors</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {benchmark.rows.map((row) => (
                <tr
                  key={row.id}
                  className={row.isMatchaHomepagePlaceholder ? "highlight-row" : undefined}
                >
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 4 }}>
                      <strong>{row.label}</strong>
                      {row.isMatchaHomepagePlaceholder ? (
                        <span className="badge badge-pass">
                          <Sparkles size={11} />
                          Matcha Homepage Placeholder
                        </span>
                      ) : null}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--ink-secondary)", lineHeight: 1.4 }}>
                      &quot;{row.prompt}&quot;
                    </div>
                  </td>

                  {COVERAGE_FIELDS.map((field) => (
                    <td key={`${row.id}-${field}`}>
                      <CoverageCell
                        expected={row.expectedCovered[field]}
                        liveVal={row.liveApiCovered[field]}
                        fixedVal={row.fixedDetail.covered[field]}
                      />
                    </td>
                  ))}

                  <td>
                    {row.liveFailures.length === 0 ? (
                      <span className="badge badge-pass">0 misses</span>
                    ) : (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                        {row.liveFailures.map((f) => (
                          <span key={`${row.id}-miss-${f}`} className="badge badge-reject mono">
                            {f}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>

                  <td>
                    <button
                      type="button"
                      className="btn-outline btn-sm"
                      onClick={() => setPromptInput(row.prompt)}
                    >
                      Test
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <Sparkles size={16} color="#15803D" />
              Interactive Prompt Tester &amp; Preferences Blob Fix
            </h2>
            <p className="panel-desc">
              Type any candidate prompt or click &quot;Test&quot; in the benchmark table above to
              inspect deterministic slot extraction and the legacy <code>module 2811</code>{" "}
              missing-label bug.
            </p>
          </div>
        </div>

        <div className="field" style={{ marginBottom: 14 }}>
          <label htmlFor="onboarding-prompt">Candidate Search Prompt (Turn 1)</label>
          <textarea
            id="onboarding-prompt"
            className="textarea"
            rows={3}
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder="Describe your ideal role, seniority, compensation, work authorization, and years of experience..."
          />
        </div>

        <div className="coverage-grid" style={{ marginBottom: 14 }}>
          {COVERAGE_FIELDS.map((field) => {
            const isCovered = extraction.covered[field];
            const spans = extraction.extracted[field];
            return (
              <div key={field} className={`coverage-slot ${isCovered ? "covered" : "missing"}`}>
                <div className="slot-head">
                  <span>{field}</span>
                  {isCovered ? (
                    <CheckCircle2 size={15} className="cov-icon-ok" />
                  ) : (
                    <XCircle size={15} color="#B45309" />
                  )}
                </div>
                {spans.length > 0 ? (
                  <div className="slot-tags">
                    {spans.map((span, idx) => (
                      <span key={`${field}-${idx}`} className="slot-tag mono">
                        {span}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span style={{ fontSize: 11.5, color: "var(--rewrite-fg)" }}>
                    Not detected — ask follow-up
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {extraction.legacyBugNote ? (
          <div className="callout-banner warn" style={{ marginBottom: 14 }}>
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <strong>Live Production Bug Note:</strong> {extraction.legacyBugNote}
            </div>
          </div>
        ) : null}

        <div style={{ marginBottom: 18 }}>
          <p className="eyebrow">Remaining Follow-Up Questions ({extraction.missingQuestions.length})</p>
          {extraction.missingQuestions.length === 0 ? (
            <div className="callout-banner">
              <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>
                All 5 preference slots captured in turn 1 — skip redundant follow-ups and route
                straight to matched roles.
              </span>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {extraction.missingQuestions.map((q, idx) => (
                <div
                  key={`q-${idx}`}
                  style={{
                    padding: "8px 12px",
                    borderRadius: 8,
                    border: "1px solid var(--border-subtle)",
                    background: "var(--bg-subtle)",
                    fontSize: 12.5,
                  }}
                >
                  <span className="mono" style={{ fontWeight: 600, marginRight: 8, color: "var(--matcha-dark)" }}>
                    Q{idx + 1}
                  </span>
                  {q}
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="eyebrow">
          Multi-Turn Simulation: Legacy module 2811 vs Fixed State-Machine Preferences Blob
        </p>
        <div className="form-grid" style={{ marginBottom: 14 }}>
          <div className="field">
            <label htmlFor="sim-reply-1">Simulated User Reply #1 (after basics Q1)</label>
            <input
              id="sim-reply-1"
              className="input"
              value={followUpReply1}
              onChange={(e) => setFollowUpReply1(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="sim-reply-2">Simulated User Reply #2 (after basics Q2)</label>
            <input
              id="sim-reply-2"
              className="input"
              value={followUpReply2}
              onChange={(e) => setFollowUpReply2(e.target.value)}
            />
          </div>
        </div>

        <div className="equal-grid">
          <div className="panel" style={{ padding: 14, borderColor: "var(--reject-bd)", background: "#fffafa" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                marginBottom: 8,
                flexWrap: "wrap",
              }}
            >
              <strong style={{ fontSize: 13, color: "var(--reject-fg)" }}>
                Legacy module 2811 Blob (Broken)
              </strong>
              <span className="badge badge-reject mono">
                {blobComparison.missingLabelsInLegacy} missing field label
                {blobComparison.missingLabelsInLegacy === 1 ? "" : "s"}
              </span>
            </div>
            <pre className="code-box mono" style={{ background: "#ffffff", maxHeight: 220 }}>
              {blobComparison.legacyBroken}
            </pre>
          </div>

          <div className="panel" style={{ padding: 14, borderColor: "var(--border-matcha)", background: "#f7fef9" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                marginBottom: 8,
                flexWrap: "wrap",
              }}
            >
              <strong style={{ fontSize: 13, color: "var(--matcha-deep)" }}>
                Fixed State-Machine Blob
              </strong>
              <span className="badge badge-pass mono">Structured &amp; Labeled</span>
            </div>
            <pre className="code-box mono" style={{ background: "#ffffff", maxHeight: 220 }}>
              {blobComparison.fixedStructured}
            </pre>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <Wrench size={16} color="#15803D" />
              Directory Counter (+N more Off-by-Two) &amp; India Chip Routing Audit
            </h2>
            <p className="panel-desc">
              Live matcha.fm directory pages subtract unlocked cards instead of total rendered cards
              (unlocked + 2 blurred preview cards), inflating every &quot;+N more&quot; counter by 2,
              while the &quot;India&quot; country chip routes to broken <code>/ind</code> instead of{" "}
              <code>/in</code>.
            </p>
          </div>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Directory Route</th>
                <th>Total Jobs</th>
                <th>Rendered (Unlocked + Blurred)</th>
                <th>Live +N more</th>
                <th>Fixed +N more</th>
                <th>Live India Chip href</th>
                <th>Fixed India Chip href</th>
              </tr>
            </thead>
            <tbody>
              {LIVE_DIRECTORY_COUNTER_BUGS.map((row) => (
                <tr key={row.route}>
                  <td className="mono" style={{ fontWeight: 600 }}>
                    {row.route}
                  </td>
                  <td className="mono">{row.totalCount.toLocaleString()}</td>
                  <td className="mono">
                    {row.renderedCards} ({row.unlockedCards} + {row.blurredCards})
                  </td>
                  <td>
                    <span className="badge badge-reject mono">
                      +{row.livePlusMore.toLocaleString()} more
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-pass mono">
                      +{row.fixedPlusMore.toLocaleString()} more
                    </span>
                  </td>
                  <td className="mono" style={{ color: "var(--reject-fg)" }}>
                    {row.liveIndiaHref}
                  </td>
                  <td className="mono" style={{ color: "var(--pass-fg)", fontWeight: 600 }}>
                    {row.fixedIndiaHref}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              <FileCode2 size={16} color="#15803D" />
              Copyable Unified Patch Diff
              <span className="badge badge-neutral mono">patches/onboarding_and_ui_fixes.diff</span>
            </h2>
            <p className="panel-desc">
              Drop-in patch fixing hybrid coverage extraction, multi-turn preferences serialization,
              directory counter math, and India ISO-2 country slug routing.
            </p>
          </div>
          <button type="button" className="btn-primary btn-sm" onClick={handleCopyDiff}>
            {copiedDiff ? <Check size={13} /> : <Copy size={13} />}
            {copiedDiff ? "Copied Diff" : "Copy Patch Diff"}
          </button>
        </div>

        <div className="diff-view mono">
          {diffLines.map((line, idx) => (
            <div key={idx} className={`diff-line ${classifyDiffLine(line)}`}>
              {line.length === 0 ? " " : line}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
