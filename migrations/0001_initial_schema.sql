-- ============================================================================
-- 0001_initial_schema.sql
--
-- Fresh schema for the 2026 rewrite of the CNC ice-hockey tipovačka.
-- No data is carried over from the 2025 edition. Run against an empty
-- database:
--
--     createdb tipovacka_2026
--     psql "postgres://.../tipovacka_2026" -f 0001_initial_schema.sql
--
-- Applied manually by a human — this project does not use a migration
-- runner. Nothing at runtime reads from the migrations/ directory.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Helper trigger function: bumps updated_at on every UPDATE. Applied via
-- BEFORE UPDATE triggers on each mutable table below.
-- ---------------------------------------------------------------------------
create function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- teams
--
-- One row per national team. `flag_code` matches a filename under
-- frontend/public/flags/<flag_code>.svg so the FE renders a flag from it.
-- `group_code` here is the team's tournament group (A or B). Note that a
-- match has its own `group_code` with a larger domain (playoff rounds too).
-- ---------------------------------------------------------------------------
create table teams (
  id          bigint generated always as identity primary key,
  name        text not null unique,
  flag_code   text not null unique,
  group_code  text not null check (group_code in ('a','b')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger teams_set_updated_at
  before update on teams
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- match_days
--
-- One row per tournament day. Holds the day-level bonus question (Y/N or
-- ABCD) plus its help text, options, and the correct answer the admin
-- sets after the day's matches end.
-- ---------------------------------------------------------------------------
create table match_days (
  id                            bigint generated always as identity primary key,
  name                          text not null,
  date                          date not null,
  bonus_question                text,
  bonus_question_help           text,
  bonus_question_type           text check (bonus_question_type in ('yes_no','abcd')),
  bonus_question_options        jsonb,     -- string[] for ABCD; null for yes_no
  bonus_question_correct_answer text,      -- 'yes'/'no' or one of the ABCD strings
  bonus_question_evaluated      boolean not null default false,
  created_at                    timestamptz not null default now(),
  updated_at                    timestamptz not null default now()
);

create trigger match_days_set_updated_at
  before update on match_days
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- users
--
-- One row per Porta-authenticated player. `tournament_winner_team_id` is
-- the user's pick for who wins the whole tournament; `tournament_winner_points`
-- is set to 0 or 20 after admin triggers the tournament-winner evaluation.
-- `tag` tracks VIP / iSport flags that drive the tagged-leaderboards page.
-- `banned_at` is a nullable timestamp — non-null means the user is banned.
-- ---------------------------------------------------------------------------
create table users (
  id                          bigint generated always as identity primary key,
  email                       text not null unique,
  username                    text not null unique,
  tournament_winner_team_id   bigint references teams(id) on delete set null,
  tournament_winner_evaluated boolean not null default false,
  tournament_winner_points    int,
  tag                         text check (tag in ('vip','isport')),
  total_points                int not null default 0,
  banned_at                   timestamptz,
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now()
);

create trigger users_set_updated_at
  before update on users
  for each row execute function set_updated_at();

create index users_total_points_idx on users (total_points desc);
create index users_tag_idx           on users (tag) where tag is not null;

-- ---------------------------------------------------------------------------
-- matches
--
-- `regulation_score_a/b` is the score at end of regulation time and is the
-- only score used for tip evaluation (per the 2026 rules). No final_score
-- columns — the schema is deliberately silent on overtime / shoot-out
-- results because they don't affect scoring.
--
-- The CHECK `matches_evaluated_requires_regulation` prevents marking a
-- match evaluated without first recording its regulation score.
-- ---------------------------------------------------------------------------
create table matches (
  id                 bigint generated always as identity primary key,
  match_day_id       bigint not null references match_days(id) on delete restrict,
  team_a_id          bigint not null references teams(id)       on delete restrict,
  team_b_id          bigint not null references teams(id)       on delete restrict,
  starts_at          timestamptz not null,
  group_code         text not null check (group_code in ('a','b','playoff-quarter','playoff-semi','playoff-final')),
  regulation_score_a int check (regulation_score_a is null or regulation_score_a >= 0),
  regulation_score_b int check (regulation_score_b is null or regulation_score_b >= 0),
  evaluated          boolean not null default false,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint matches_teams_distinct
    check (team_a_id <> team_b_id),
  constraint matches_evaluated_requires_regulation
    check (evaluated = false or (regulation_score_a is not null and regulation_score_b is not null))
);

create trigger matches_set_updated_at
  before update on matches
  for each row execute function set_updated_at();

create index matches_match_day_idx on matches (match_day_id);
create index matches_starts_at_idx on matches (starts_at);

-- ---------------------------------------------------------------------------
-- tip_matches
--
-- A user's score tip for a specific match. `evaluated` flips to true and
-- `points` is written when the admin triggers match evaluation. The
-- unique constraint enforces one tip per user per match and is the
-- ON CONFLICT target used by the API's upsert.
-- ---------------------------------------------------------------------------
create table tip_matches (
  id         bigint generated always as identity primary key,
  user_id    bigint not null references users(id)   on delete cascade,
  match_id   bigint not null references matches(id) on delete cascade,
  tip_a      int not null check (tip_a >= 0),
  tip_b      int not null check (tip_b >= 0),
  points     int,
  evaluated  boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, match_id)
);

create trigger tip_matches_set_updated_at
  before update on tip_matches
  for each row execute function set_updated_at();

create index tip_matches_match_idx on tip_matches (match_id);

-- ---------------------------------------------------------------------------
-- tip_bonuses
--
-- A user's answer to a match day's bonus question. `answer` is the
-- canonical string form ('yes'/'no' or 'A'/'B'/'C'/'D') — the backend
-- compares with strict equality to the `bonus_question_correct_answer`
-- on match_days.
-- ---------------------------------------------------------------------------
create table tip_bonuses (
  id           bigint generated always as identity primary key,
  user_id      bigint not null references users(id)      on delete cascade,
  match_day_id bigint not null references match_days(id) on delete cascade,
  answer       text not null,
  points       int,
  evaluated    boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (user_id, match_day_id)
);

create trigger tip_bonuses_set_updated_at
  before update on tip_bonuses
  for each row execute function set_updated_at();

create index tip_bonuses_match_day_idx on tip_bonuses (match_day_id);

-- ---------------------------------------------------------------------------
-- minileagues
--
-- User-created private leagues with an invite_code others use to join.
-- `price_pool` and `price_pool_division` drive the "calculator" UI in the
-- minileague detail page; they are informational only and don't feed
-- scoring.
-- ---------------------------------------------------------------------------
create table minileagues (
  id                  bigint generated always as identity primary key,
  name                text not null,
  invite_code         text not null unique,
  owner_user_id       bigint not null references users(id) on delete cascade,
  price_pool          numeric,
  price_pool_division jsonb,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create trigger minileagues_set_updated_at
  before update on minileagues
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- minileague_members
--
-- Join table. Composite PK (minileague_id, user_id) guarantees one row
-- per (league, user). The secondary index on user_id supports the
-- "my leagues" lookup in the player FE.
-- ---------------------------------------------------------------------------
create table minileague_members (
  minileague_id bigint not null references minileagues(id) on delete cascade,
  user_id       bigint not null references users(id)       on delete cascade,
  joined_at     timestamptz not null default now(),
  primary key (minileague_id, user_id)
);

create index minileague_members_user_idx on minileague_members (user_id);

-- ---------------------------------------------------------------------------
-- tournament_settings (singleton)
--
-- A single row (enforced by `id = 1` check) holding tournament-level
-- configuration: start date, tournament-winner lockout moment, and the
-- correct winning team (set by the admin after the tournament ends).
-- ---------------------------------------------------------------------------
create table tournament_settings (
  id                           int  primary key default 1 check (id = 1),
  tournament_start_at          timestamptz,
  tournament_winner_lockout_at timestamptz,
  tournament_winner_team_id    bigint references teams(id) on delete set null,
  updated_at                   timestamptz not null default now()
);

create trigger tournament_settings_set_updated_at
  before update on tournament_settings
  for each row execute function set_updated_at();

-- Seed the singleton row. All fields are null — admin populates them via
-- the admin UI once available.
insert into tournament_settings (id) values (1);
