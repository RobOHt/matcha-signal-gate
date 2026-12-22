# matcha-signal-gate

**Live workbench:** https://roboht.github.io/matcha-signal-gate/

A deterministic pre-index Signal Gate, cross-ATS and cross-language deduplicator, `/api/open/chat` coverage classifier fix, PostgreSQL upsert migration, and 64-case evaluation workbench built from a firsthand live audit of [matcha.fm](https://matcha.fm) on 2026-12-21.

![matcha-signal-gate Live Audit & Diff desktop screenshot](docs/uat/01-desktop-audit-diff.png)

## Why I built this

In *Why build Matcha and how it works*, Matcha's core thesis is catching job-description contradictions that dropdown filters miss, such as a posting claiming "fully remote" while burying in-office or regional restrictions inside the text. Walking Matcha's live product on 2026-12-21 across the homepage onboarding agent (`POST /api/open/chat`), `/new-job`, `/jobs/full-stack-engineer/ca`, `/jobs/new-grad`, `/jobs/ai/ca`, `/jobs/full-stack-engineer/junior`, and `/companies` surfaced six repeatable ingestion, classification, and UI failure modes that let noise back into the index:

1. **Cross-ATS and cross-language duplicate explosion (`12 / 85` cards = `14.1%` on `/new-job` Page 1):**
   - `360dialog GmbH` (`Senior Community Marketing Manager | Remote`) appears **5 times** on Page 1 with 5 separate UUIDs pointing to distinct Workable country-slot URLs (`uR7ePRLKk2eRiKieWrcbAC` vs `2FSnMiYnrxWyRRKZZQ6svz`), despite the JD explicitly stating *"please disregard the listed countries, which are included only due to system requirements"*.
   - `Samsara` (`Regional Sales Director`) appears **4 times** across distinct Greenhouse `gh_jid` URLs; `Airbnb` (`Senior Manager, Partner Service Delivery`) appears **4 times** (3 English + 1 French `Gestionnaire principal(e), Prestation de services des partenaires – Amériques`); `Resend` (`Recruiter`), `Veeam Software` (`Sales Systems Engineer III`), `Clearer.io` (Lever USD vs GBP), `Awesome Motive`, and `Push Operations` all split into multiple rows instead of collapsing into one canonical record.
2. **Remote and work-authorization contradictions passing directory filters:**
   - `MedMe Health` (`/new-job/d3ce4c2f-e3d2-437a-a150-c1261044ac33`) is badged `Remote · Canada` on `/jobs/full-stack-engineer/ca` while its own summary states *"US citizen/visa only, hybrid Toronto 2–3 days/week or exceptional remote US"*.
   - `Whatnot` (`/new-job/14571bc1-1c3b-496c-9e96-da14722ec811`) is badged `Remote · United States` on `/jobs/new-grad` while requiring candidates *"within 50 miles of Los Angeles, San Francisco, or New York hubs"*.
   - `HUD` on `/jobs/full-stack-engineer/junior` is badged `Remote US, Canada and Asia-Pacific` while requiring *"US citizen/visa only"*.
   - `Grafana Labs` (`/new-job/136ab8ee-e2d2-4642-8ea7-e35705e3edd7`) has `Germany` in the title, *"located in the Netherlands"* in the summary, and all 27 EU countries in JSON-LD `applicantLocationRequirements`.
3. **Seniority leaks into `/jobs/new-grad` despite existing `monthsOfExperience` metadata:**
   - `TerraPower LLC.` (`Principal Nuclear Licensing Engineer`, `15–20+ years`, JSON-LD `monthsOfExperience: 120`), `AUTO1 Group` (`Expert (Staff) Data Scientist`, `5+ years`), and both `Grafana Labs` (`Senior Observability Architect`, `monthsOfExperience: 60`) listings appear on `/jobs/new-grad`.
4. **Role taxonomy leaks and published market-stat pollution:**
   - `/jobs/full-stack-engineer/ca` includes `Windsor AI` (`Full Stack Marketer`, SEO/GA4/Google Ads) and `Affirm` (`Analytics Lead, Full Stack (Merchant Pricing)`, Finance/Excel), plus `SignalFire` VC talent-network pools.
   - `/jobs/ai/ca` contains **22 `Aptura` domain-expert AI data-annotation contractor gigs out of 53 roles (41.5%)**, skewing Matcha's weekly *"Skills in demand in remote AI jobs in Canada"* table to show `Attention to detail: 38%`, `Task design: 17%`, and `Excel: 17%` ahead of `Vector databases: 15%`.
5. **Company stage, funding string, and LLM-error hygiene leaks:**
   - `27 / 85` (`31.8%`) of `/new-job` Page 1 postings belong to 500+ employee or public/PE companies (`Airbnb` 73,459, `Snowflake` 11,906, `Samsara` 5,846 `NYSE: IOT`, `GitLab` 3,673, `NinjaOne` 2,694).
   - `Monzo` on `/companies` displays an LLM scraper failure string verbatim as its description: *"Corporate content didn't resemble Monzo's style."*
   - Funding strings emit double suffixes (`"$930M+ raised, public company (NYSE: IOT) raised"`, `"$7.57B total raised raised"`, `"Private equity acquisition by Genstar Capital raised"`), 4-decimal floats (`"$1.8115B"`), and unformatted 10-digit integers (`"$1,307,887,955"`).
6. **Live `/api/open/chat` onboarding coverage misses and deterministic frontend bugs:**
   - Testing 8 real candidate prompts directly against `POST https://matcha.fm/api/open/chat` scored **33/40 fields (82.5%)**, including **Matcha's own homepage placeholder** (*"0 to 1 founding fullstack engineer... Remote authorized to work in the EU or Canada"*) returning `country: false`, and `"New grad ..."` returning `level: false`.
   - In the client bundle (`page-9df061a3607c3217.js`, module `2811`), the `m[u]` label map only keys on single-question prompts, so multi-question turns (`"Cool, quick questions:\n\n- ..."`) drop structured field prefixes before `/api/open/chat/save`.
   - Every `/jobs/*` directory page computes `"+N more"` as `total - unlockedCards` instead of `total - renderedCards` (off by 2 across all 4 audited routes), every role directory page's `India` region chip links to `/jobs/india` instead of `/jobs/<role>/india`, and every page attempts to load `https://zed.dev/_next/static/media/noise.0e24d0e5.png` (`net::ERR_BLOCKED_BY_ORB`).

## What is in this repository

- `src/engine/contradictionGate.ts` — Zero-dependency deterministic policy gate with character-offset `EvidenceSpan` highlighting across remote/hybrid, work-auth, seniority, role taxonomy, AI gig, and company hygiene rules.
- `src/engine/deduplicator.ts` — Cross-ATS (Workable, Greenhouse, Lever, Ashby) and EN/FR bilingual canonical deduplicator using normalized titles and token 3-gram Jaccard similarity, merging distinct regions and multi-currency salary bands into one canonical posting.
- `src/engine/onboardingClassifier.ts` — Hybrid `/api/open/chat` coverage extractor (`40/40` = `100%` vs live `33/40` = `82.5%`) plus the fixed multi-question preference serializer for module `2811`.
- `src/engine/skillsImpact.ts` — Recomputes `/jobs/ai/ca` skills-in-demand after quarantining the 22 Aptura gigs (`Vector databases` `15% -> 25.8%`, `Excel` `17% -> 0%`) and validates `+N more` / `India` chip URL fixes.
- `src/engine/evalHarness.ts` — 64 deterministic evaluation cases spanning all 6 defect categories (true positives and true negatives).
- `sql/001_canonical_signal_gate.sql` — Ready-to-run PostgreSQL migration (`canonical_job_groups`, `job_postings`, `pg_trgm` indexes, idempotent `upsert_canonical_job_posting(...)` with array region/salary merges, and `v_directory_eligible_jobs`).
- `patches/onboarding-chat-fix.diff` — Unified diff addressing module `2811`, `+N more`, the `India` region chip, the ORB-blocked `zed.dev` noise asset, and the `"loosly"` testimonial typo.
- `web/` — React 19 + Vite interactive 5-tab workbench deployed to GitHub Pages.
- `docs/uat/` — Desktop (`1280px`) and mobile (`390px`) screenshots captured during live end-to-end UAT against the deployed URL.

## Scope & honesty note

This workbench handles the deterministic, fast-path pre-index gate (`<2 ms` per posting) and exact ingestion hygiene checks that run before LLM ranking. It does not replace Matcha's crawler infrastructure, full semantic LLM matcher over unindexed Notion/Google Doc boards, or personalized email-digest delivery.

## How it was tested

```bash
npm ci
npm run typecheck   # tsc --noEmit (strict, noUnusedLocals, noUnusedParameters)
npm test            # 14 Vitest unit & integration suites
npm run eval        # 64/64 deterministic eval harness + corpus audit report
npm run build       # Vite 6 production bundle
```

End-to-end UAT screenshots captured against the live GitHub Pages deployment (`docs/uat/`):

| View | Screenshot |
| --- | --- |
| Live Audit & Diff (Desktop 1280px) | `docs/uat/01-desktop-audit-diff.png` |
| JD Contradiction Sandbox (Desktop 1280px) | `docs/uat/02-desktop-contradiction-sandbox.png` |
| Cross-ATS Dedupe & PostgreSQL Migration (Desktop 1280px) | `docs/uat/03-desktop-dedupe-sql.png` |
| Onboarding Classifier & UI Patch Diff (Desktop 1280px) | `docs/uat/04-desktop-onboarding-fixes.png` |
| 64-Case Eval Harness (Desktop 1280px) | `docs/uat/05-desktop-eval-suite.png` |
| Mobile Layout (390px) | `docs/uat/06-mobile-audit-diff.png` |
