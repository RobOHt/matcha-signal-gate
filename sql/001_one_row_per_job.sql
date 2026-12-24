-- One row per real job, however many times it was posted.
--
-- Postings are the source of truth. A job row holds nothing of its own except its key:
-- every count, region and link on it is recomputed from its postings after each ingest.
-- That is what makes a second crawl of the same posting change nothing.
--
-- Needs PostgreSQL 13 or newer. No extensions.

begin;

create table if not exists jobs (
  id            uuid primary key default gen_random_uuid(),
  job_key       text not null unique,            -- company + normalized title + text fingerprint, from the dedupe step
  company       text not null,
  title         text not null,
  regions       text[] not null default '{}',    -- union over the postings that passed
  salaries      text[] not null default '{}',
  apply_urls    text[] not null default '{}',
  posting_count integer not null default 0,
  visible       boolean not null default false,  -- true while at least one posting passes
  updated_at    timestamptz not null default now()
);

create table if not exists postings (
  id            uuid primary key default gen_random_uuid(),
  job_id        uuid not null references jobs(id) on delete cascade,
  source        text not null,                   -- workable, greenhouse, lever, notion, ...
  source_id     text not null,                   -- the id that source uses, so a recrawl finds the same row
  title         text not null,
  regions       text[] not null default '{}',
  salary        text,
  apply_url     text,
  held_reason   text,                            -- why it is held back, null when it passes
  first_seen    timestamptz not null default now(),
  last_seen     timestamptz not null default now(),
  unique (source, source_id)
);

create index if not exists postings_job_id on postings (job_id);
create index if not exists jobs_feed on jobs (updated_at desc) where visible;

-- Rebuild one job row from its postings. A job with no postings left is removed.
create or replace function refresh_job(p_job_id uuid) returns void
language plpgsql as $$
begin
  delete from jobs j
  where j.id = p_job_id
    and not exists (select 1 from postings p where p.job_id = j.id);

  update jobs j set
    posting_count = (select count(*) from postings p where p.job_id = j.id),
    visible       = exists (select 1 from postings p where p.job_id = j.id and p.held_reason is null),
    regions       = array(select distinct r from postings p, unnest(p.regions) r
                          where p.job_id = j.id and p.held_reason is null order by r),
    salaries      = array(select distinct p.salary from postings p
                          where p.job_id = j.id and p.held_reason is null and p.salary is not null order by 1),
    apply_urls    = array(select distinct p.apply_url from postings p
                          where p.job_id = j.id and p.held_reason is null and p.apply_url is not null order by 1),
    updated_at    = now()
  where j.id = p_job_id;
end $$;

-- Ingest one crawled posting. Safe to call again with the same posting, with changed fields,
-- or with a different job_key when the dedupe step changes its mind.
create or replace function ingest_posting(
  p_job_key     text,
  p_company     text,
  p_source      text,
  p_source_id   text,
  p_title       text,
  p_regions     text[],
  p_salary      text default null,
  p_apply_url   text default null,
  p_held_reason text default null
) returns uuid
language plpgsql as $$
declare
  v_job_id uuid;
  v_old_job_id uuid;
begin
  -- The no-op update takes the row lock, so two crawlers adding to the same job go one after the other.
  insert into jobs (job_key, company, title)
  values (p_job_key, p_company, p_title)
  on conflict (job_key) do update set job_key = excluded.job_key
  returning id into v_job_id;

  select job_id into v_old_job_id from postings where source = p_source and source_id = p_source_id;

  insert into postings (job_id, source, source_id, title, regions, salary, apply_url, held_reason)
  values (v_job_id, p_source, p_source_id, p_title, coalesce(p_regions, '{}'), p_salary, p_apply_url, p_held_reason)
  on conflict (source, source_id) do update set
    job_id      = excluded.job_id,
    title       = excluded.title,
    regions     = excluded.regions,
    salary      = excluded.salary,
    apply_url   = excluded.apply_url,
    held_reason = excluded.held_reason,
    last_seen   = now();

  perform refresh_job(v_job_id);
  if v_old_job_id is not null and v_old_job_id <> v_job_id then
    perform refresh_job(v_old_job_id);
  end if;
  return v_job_id;
end $$;

-- What the feed reads.
create or replace view job_feed as
select id, company, title, regions, salaries, apply_urls, posting_count, updated_at
from jobs
where visible;

commit;
