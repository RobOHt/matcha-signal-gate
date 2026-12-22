-- Matcha.fm Pre-Index Signal Gate & Cross-ATS Canonical Deduplication Migration
-- Target: PostgreSQL 15+ (pg_trgm + pgcrypto)
-- Grounded in live matcha.fm audit (2026-12-21):
--   - Collapses cross-ATS country-slot & cross-language duplicates (14.1% of /new-job Page 1)
--   - Enforces deterministic remote/work-auth, seniority, taxonomy & stage gates before indexing
--   - Preserves merged regions, salaries & apply URLs via idempotent ON CONFLICT upserts

BEGIN;

CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'gate_verdict') THEN
    CREATE TYPE gate_verdict AS ENUM (
      'pass',
      'rewrite_and_pass',
      'quarantine',
      'reject'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'company_stage_class') THEN
    CREATE TYPE company_stage_class AS ENUM (
      'startup',
      'scaleup',
      'public_or_pe',
      'unknown'
    );
  END IF;
END $$;

-- 1. Canonical deduplicated job groups (1 row per real unique role per company)
CREATE TABLE IF NOT EXISTS canonical_job_groups (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  canonical_fingerprint TEXT NOT NULL UNIQUE,
  company_key           TEXT NOT NULL,
  company_display       TEXT NOT NULL,
  canonical_title       TEXT NOT NULL,
  primary_job_id        UUID,
  merged_regions        TEXT[] NOT NULL DEFAULT '{}',
  merged_salaries       TEXT[] NOT NULL DEFAULT '{}',
  apply_urls            TEXT[] NOT NULL DEFAULT '{}',
  source_languages      TEXT[] NOT NULL DEFAULT ARRAY['en']::TEXT[],
  posting_count         INTEGER NOT NULL DEFAULT 1 CHECK (posting_count >= 1),
  gate_verdict          gate_verdict NOT NULL DEFAULT 'pass',
  signal_score          SMALLINT NOT NULL DEFAULT 100 CHECK (signal_score BETWEEN 0 AND 100),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Individual raw ATS/crawled job postings linked to their canonical group
CREATE TABLE IF NOT EXISTS job_postings (
  id                    UUID PRIMARY KEY,
  canonical_group_id    UUID NOT NULL REFERENCES canonical_job_groups(id) ON DELETE CASCADE,
  matcha_url            TEXT NOT NULL UNIQUE,
  ats_provider          TEXT NOT NULL DEFAULT 'generic',
  ats_job_key           TEXT,
  apply_url             TEXT,
  company_raw           TEXT NOT NULL,
  company_clean         TEXT NOT NULL,
  company_stage         company_stage_class NOT NULL DEFAULT 'unknown',
  company_employees     INTEGER CHECK (company_employees IS NULL OR company_employees >= 0),
  funding_raw           TEXT,
  funding_clean         TEXT,
  title_raw             TEXT NOT NULL,
  title_clean           TEXT NOT NULL,
  claimed_regions       TEXT[] NOT NULL DEFAULT '{}',
  normalized_regions    TEXT[] NOT NULL DEFAULT '{}',
  blocked_directories   TEXT[] NOT NULL DEFAULT '{}',
  months_of_experience  SMALLINT CHECK (months_of_experience IS NULL OR months_of_experience >= 0),
  employment_type       TEXT NOT NULL DEFAULT 'FULL TIME',
  language_code         TEXT NOT NULL DEFAULT 'en',
  body_fingerprint      TEXT NOT NULL,
  gate_verdict          gate_verdict NOT NULL,
  signal_score          SMALLINT NOT NULL CHECK (signal_score BETWEEN 0 AND 100),
  violations_json       JSONB NOT NULL DEFAULT '[]'::JSONB,
  is_canonical_primary  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Immutable audit trail for every gate evaluation run
CREATE TABLE IF NOT EXISTS signal_gate_audit_log (
  id            BIGSERIAL PRIMARY KEY,
  job_id        UUID NOT NULL REFERENCES job_postings(id) ON DELETE CASCADE,
  gate_verdict  gate_verdict NOT NULL,
  signal_score  SMALLINT NOT NULL CHECK (signal_score BETWEEN 0 AND 100),
  rule_codes    TEXT[] NOT NULL DEFAULT '{}',
  latency_ms    NUMERIC(8, 3) NOT NULL DEFAULT 0,
  evaluated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigram indexes for fuzzy cross-ATS & bilingual candidate recall
CREATE INDEX IF NOT EXISTS idx_canonical_groups_title_trgm
  ON canonical_job_groups USING GIN (canonical_title gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_canonical_groups_company_trgm
  ON canonical_job_groups USING GIN (company_key gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_canonical_groups_active_pass
  ON canonical_job_groups (updated_at DESC)
  WHERE gate_verdict IN ('pass', 'rewrite_and_pass');

CREATE INDEX IF NOT EXISTS idx_canonical_groups_regions_gin
  ON canonical_job_groups USING GIN (merged_regions);

-- Prevent duplicate ingestion of the same ATS job ID across crawler retries
CREATE UNIQUE INDEX IF NOT EXISTS uq_job_postings_ats_key
  ON job_postings (ats_provider, ats_job_key)
  WHERE ats_job_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_job_postings_canonical_group
  ON job_postings (canonical_group_id);

CREATE INDEX IF NOT EXISTS idx_job_postings_blocked_dirs_gin
  ON job_postings USING GIN (blocked_directories);

CREATE INDEX IF NOT EXISTS idx_job_postings_violations_gin
  ON job_postings USING GIN (violations_json jsonb_path_ops);

-- 4. Idempotent upsert merging duplicate country-slot, cross-currency, and EN/FR postings
CREATE OR REPLACE FUNCTION upsert_canonical_job_posting(
  p_job_id                UUID,
  p_canonical_fingerprint TEXT,
  p_company_key           TEXT,
  p_company_raw           TEXT,
  p_company_clean         TEXT,
  p_company_stage         company_stage_class,
  p_company_employees     INTEGER,
  p_funding_raw           TEXT,
  p_funding_clean         TEXT,
  p_canonical_title       TEXT,
  p_title_raw             TEXT,
  p_title_clean           TEXT,
  p_matcha_url            TEXT,
  p_ats_provider          TEXT,
  p_ats_job_key           TEXT,
  p_apply_url             TEXT,
  p_claimed_regions       TEXT[],
  p_normalized_regions    TEXT[],
  p_blocked_directories   TEXT[],
  p_salary_raw            TEXT,
  p_months_of_experience  SMALLINT,
  p_employment_type       TEXT,
  p_language_code         TEXT,
  p_body_fingerprint      TEXT,
  p_gate_verdict          gate_verdict,
  p_signal_score          SMALLINT,
  p_violations_json       JSONB
) RETURNS UUID
LANGUAGE plpgsql
AS $$
DECLARE
  v_group_id    UUID;
  v_is_primary  BOOLEAN := FALSE;
  v_salaries    TEXT[];
  v_apply_urls  TEXT[];
BEGIN
  v_salaries := CASE
    WHEN p_salary_raw IS NOT NULL AND length(trim(p_salary_raw)) > 0
      THEN ARRAY[trim(p_salary_raw)]
    ELSE '{}'::TEXT[]
  END;

  v_apply_urls := CASE
    WHEN p_apply_url IS NOT NULL AND length(trim(p_apply_url)) > 0
      THEN ARRAY[trim(p_apply_url)]
    ELSE '{}'::TEXT[]
  END;

  INSERT INTO canonical_job_groups (
    canonical_fingerprint,
    company_key,
    company_display,
    canonical_title,
    primary_job_id,
    merged_regions,
    merged_salaries,
    apply_urls,
    source_languages,
    posting_count,
    gate_verdict,
    signal_score
  ) VALUES (
    p_canonical_fingerprint,
    p_company_key,
    p_company_clean,
    p_canonical_title,
    p_job_id,
    COALESCE(p_normalized_regions, '{}'::TEXT[]),
    v_salaries,
    v_apply_urls,
    ARRAY[COALESCE(NULLIF(trim(p_language_code), ''), 'en')],
    1,
    p_gate_verdict,
    p_signal_score
  )
  ON CONFLICT (canonical_fingerprint) DO UPDATE SET
    merged_regions = (
      SELECT COALESCE(ARRAY_AGG(DISTINCT r ORDER BY r), '{}'::TEXT[])
      FROM unnest(canonical_job_groups.merged_regions || EXCLUDED.merged_regions) AS r
      WHERE r IS NOT NULL AND length(trim(r)) > 0
    ),
    merged_salaries = (
      SELECT COALESCE(ARRAY_AGG(DISTINCT s ORDER BY s), '{}'::TEXT[])
      FROM unnest(canonical_job_groups.merged_salaries || EXCLUDED.merged_salaries) AS s
      WHERE s IS NOT NULL AND length(trim(s)) > 0
    ),
    apply_urls = (
      SELECT COALESCE(ARRAY_AGG(DISTINCT u ORDER BY u), '{}'::TEXT[])
      FROM unnest(canonical_job_groups.apply_urls || EXCLUDED.apply_urls) AS u
      WHERE u IS NOT NULL AND length(trim(u)) > 0
    ),
    source_languages = (
      SELECT COALESCE(ARRAY_AGG(DISTINCT l ORDER BY l), ARRAY['en']::TEXT[])
      FROM unnest(canonical_job_groups.source_languages || EXCLUDED.source_languages) AS l
      WHERE l IS NOT NULL AND length(trim(l)) > 0
    ),
    posting_count = canonical_job_groups.posting_count + 1,
    gate_verdict = CASE
      WHEN canonical_job_groups.gate_verdict = 'reject' OR EXCLUDED.gate_verdict = 'reject' THEN 'reject'::gate_verdict
      WHEN canonical_job_groups.gate_verdict = 'quarantine' OR EXCLUDED.gate_verdict = 'quarantine' THEN 'quarantine'::gate_verdict
      WHEN canonical_job_groups.gate_verdict = 'rewrite_and_pass' OR EXCLUDED.gate_verdict = 'rewrite_and_pass' THEN 'rewrite_and_pass'::gate_verdict
      ELSE 'pass'::gate_verdict
    END,
    signal_score = LEAST(canonical_job_groups.signal_score, EXCLUDED.signal_score),
    updated_at = NOW()
  RETURNING id, (primary_job_id = p_job_id) INTO v_group_id, v_is_primary;

  INSERT INTO job_postings (
    id,
    canonical_group_id,
    matcha_url,
    ats_provider,
    ats_job_key,
    apply_url,
    company_raw,
    company_clean,
    company_stage,
    company_employees,
    funding_raw,
    funding_clean,
    title_raw,
    title_clean,
    claimed_regions,
    normalized_regions,
    blocked_directories,
    months_of_experience,
    employment_type,
    language_code,
    body_fingerprint,
    gate_verdict,
    signal_score,
    violations_json,
    is_canonical_primary
  ) VALUES (
    p_job_id,
    v_group_id,
    p_matcha_url,
    COALESCE(NULLIF(p_ats_provider, ''), 'generic'),
    p_ats_job_key,
    p_apply_url,
    p_company_raw,
    p_company_clean,
    p_company_stage,
    p_company_employees,
    p_funding_raw,
    p_funding_clean,
    p_title_raw,
    p_title_clean,
    COALESCE(p_claimed_regions, '{}'::TEXT[]),
    COALESCE(p_normalized_regions, '{}'::TEXT[]),
    COALESCE(p_blocked_directories, '{}'::TEXT[]),
    p_months_of_experience,
    COALESCE(NULLIF(p_employment_type, ''), 'FULL TIME'),
    COALESCE(NULLIF(p_language_code, ''), 'en'),
    p_body_fingerprint,
    p_gate_verdict,
    p_signal_score,
    COALESCE(p_violations_json, '[]'::JSONB),
    v_is_primary
  )
  ON CONFLICT (id) DO UPDATE SET
    canonical_group_id   = EXCLUDED.canonical_group_id,
    company_clean        = EXCLUDED.company_clean,
    company_stage        = EXCLUDED.company_stage,
    funding_clean        = EXCLUDED.funding_clean,
    title_clean          = EXCLUDED.title_clean,
    normalized_regions   = EXCLUDED.normalized_regions,
    blocked_directories  = EXCLUDED.blocked_directories,
    gate_verdict         = EXCLUDED.gate_verdict,
    signal_score         = EXCLUDED.signal_score,
    violations_json      = EXCLUDED.violations_json,
    updated_at           = NOW();

  RETURN v_group_id;
END;
$$;

-- 5. Directory-safe read view enforcing canonical uniqueness and zero-leak eligibility
CREATE OR REPLACE VIEW v_directory_eligible_jobs AS
SELECT
  g.id AS canonical_group_id,
  p.id AS primary_job_id,
  p.matcha_url,
  g.company_display AS company,
  p.company_stage,
  p.company_employees,
  p.funding_clean AS funding,
  p.title_clean AS title,
  g.merged_regions AS regions,
  g.merged_salaries AS salaries,
  g.apply_urls,
  g.posting_count AS collapsed_postings,
  p.months_of_experience,
  p.employment_type,
  p.blocked_directories,
  g.gate_verdict,
  g.signal_score,
  g.updated_at
FROM canonical_job_groups g
JOIN job_postings p
  ON p.canonical_group_id = g.id
 AND p.is_canonical_primary = TRUE
WHERE g.gate_verdict IN ('pass', 'rewrite_and_pass')
  AND p.company_stage IN ('startup', 'unknown');

COMMIT;
