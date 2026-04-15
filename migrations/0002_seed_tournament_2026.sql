-- ============================================================================
-- 0002_seed_tournament_2026.sql
--
-- Seed data for the 2026 IIHF Men's World Championship (Switzerland).
-- Runs after 0001_initial_schema.sql against an empty DB:
--
--     psql "$DATABASE_URL" -f 0002_seed_tournament_2026.sql
--
-- Contents:
--   * 16 teams (Group A — Zurich, Group B — Fribourg)
--   * 12 match days (Pá 15. 5. ... Út 26. 5.)
--   * 56 group-stage matches (28 per group)
--   * tournament_settings updated (start + lockout = first puck-drop)
--
-- NOT included (fill in later via admin UI):
--   * Bonus questions on match_days (bonus_question / type / options / answer)
--   * Playoff matches — quarterfinal pairings depend on group standings and
--     aren't known until after the group stage ends. Add via /matches using
--     group_code = 'playoff-quarter' / 'playoff-semi' / 'playoff-final'.
--   * tournament_winner_team_id — only known after the final.
--
-- Time-zone note: all kick-off times in the source schedule are Europe/Prague
-- (CEST = UTC+2 in May 2026). All starts_at values below are stored in UTC.
-- 12:15 CEST → 10:15 UTC
-- 16:15 CEST → 14:15 UTC
-- 20:15 CEST → 18:15 UTC
-- ============================================================================

begin;

-- ---------------------------------------------------------------------------
-- Teams
-- ---------------------------------------------------------------------------
insert into teams (name, flag_code, group_code) values
  -- Group A (Zurich)
  ('Finsko',          'fi', 'a'),
  ('Německo',         'de', 'a'),
  ('Švýcarsko',       'ch', 'a'),
  ('USA',             'us', 'a'),
  ('Rakousko',        'at', 'a'),
  ('Velká Británie',  'gb', 'a'),
  ('Maďarsko',        'hu', 'a'),
  ('Lotyšsko',        'lv', 'a'),
  -- Group B (Fribourg)
  ('Švédsko',         'se', 'b'),
  ('Kanada',          'ca', 'b'),
  ('Dánsko',          'dk', 'b'),
  ('ČESKO',           'cz', 'b'),
  ('Slovensko',       'sk', 'b'),
  ('Norsko',          'no', 'b'),
  ('Slovinsko',       'si', 'b'),
  ('Itálie',          'it', 'b');

-- ---------------------------------------------------------------------------
-- Match days (one per tournament date)
-- ---------------------------------------------------------------------------
insert into match_days (name, date) values
  ('Pá 15. 5.', date '2026-05-15'),
  ('So 16. 5.', date '2026-05-16'),
  ('Ne 17. 5.', date '2026-05-17'),
  ('Po 18. 5.', date '2026-05-18'),
  ('Út 19. 5.', date '2026-05-19'),
  ('St 20. 5.', date '2026-05-20'),
  ('Čt 21. 5.', date '2026-05-21'),
  ('Pá 22. 5.', date '2026-05-22'),
  ('So 23. 5.', date '2026-05-23'),
  ('Ne 24. 5.', date '2026-05-24'),
  ('Po 25. 5.', date '2026-05-25'),
  ('Út 26. 5.', date '2026-05-26');

-- ---------------------------------------------------------------------------
-- Matches
-- Each row resolves FK ids via subqueries so the file stays readable.
-- `starts_at` is UTC (Prague local time minus 2 hours for CEST).
-- ---------------------------------------------------------------------------
insert into matches (match_day_id, team_a_id, team_b_id, starts_at, group_code) values
  -- ------- Pá 15. 5. -------
  ((select id from match_days where date = '2026-05-15'),
   (select id from teams where name = 'Finsko'),
   (select id from teams where name = 'Německo'),
   timestamptz '2026-05-15 14:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-15'),
   (select id from teams where name = 'Švýcarsko'),
   (select id from teams where name = 'USA'),
   timestamptz '2026-05-15 18:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-15'),
   (select id from teams where name = 'Švédsko'),
   (select id from teams where name = 'Kanada'),
   timestamptz '2026-05-15 14:15:00+00', 'b'),
  ((select id from match_days where date = '2026-05-15'),
   (select id from teams where name = 'Dánsko'),
   (select id from teams where name = 'ČESKO'),
   timestamptz '2026-05-15 18:15:00+00', 'b'),

  -- ------- So 16. 5. -------
  ((select id from match_days where date = '2026-05-16'),
   (select id from teams where name = 'Rakousko'),
   (select id from teams where name = 'Velká Británie'),
   timestamptz '2026-05-16 10:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-16'),
   (select id from teams where name = 'Finsko'),
   (select id from teams where name = 'Maďarsko'),
   timestamptz '2026-05-16 14:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-16'),
   (select id from teams where name = 'Švýcarsko'),
   (select id from teams where name = 'Lotyšsko'),
   timestamptz '2026-05-16 18:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-16'),
   (select id from teams where name = 'Slovensko'),
   (select id from teams where name = 'Norsko'),
   timestamptz '2026-05-16 10:15:00+00', 'b'),
  ((select id from match_days where date = '2026-05-16'),
   (select id from teams where name = 'Kanada'),
   (select id from teams where name = 'Itálie'),
   timestamptz '2026-05-16 14:15:00+00', 'b'),
  ((select id from match_days where date = '2026-05-16'),
   (select id from teams where name = 'Slovinsko'),
   (select id from teams where name = 'ČESKO'),
   timestamptz '2026-05-16 18:15:00+00', 'b'),

  -- ------- Ne 17. 5. -------
  ((select id from match_days where date = '2026-05-17'),
   (select id from teams where name = 'USA'),
   (select id from teams where name = 'Velká Británie'),
   timestamptz '2026-05-17 10:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-17'),
   (select id from teams where name = 'Rakousko'),
   (select id from teams where name = 'Maďarsko'),
   timestamptz '2026-05-17 14:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-17'),
   (select id from teams where name = 'Německo'),
   (select id from teams where name = 'Lotyšsko'),
   timestamptz '2026-05-17 18:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-17'),
   (select id from teams where name = 'Itálie'),
   (select id from teams where name = 'Slovensko'),
   timestamptz '2026-05-17 10:15:00+00', 'b'),
  ((select id from match_days where date = '2026-05-17'),
   (select id from teams where name = 'Švédsko'),
   (select id from teams where name = 'Dánsko'),
   timestamptz '2026-05-17 14:15:00+00', 'b'),
  ((select id from match_days where date = '2026-05-17'),
   (select id from teams where name = 'Norsko'),
   (select id from teams where name = 'Slovinsko'),
   timestamptz '2026-05-17 18:15:00+00', 'b'),

  -- ------- Po 18. 5. -------
  ((select id from match_days where date = '2026-05-18'),
   (select id from teams where name = 'Finsko'),
   (select id from teams where name = 'USA'),
   timestamptz '2026-05-18 14:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-18'),
   (select id from teams where name = 'Švýcarsko'),
   (select id from teams where name = 'Německo'),
   timestamptz '2026-05-18 18:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-18'),
   (select id from teams where name = 'Kanada'),
   (select id from teams where name = 'Dánsko'),
   timestamptz '2026-05-18 14:15:00+00', 'b'),
  ((select id from match_days where date = '2026-05-18'),
   (select id from teams where name = 'ČESKO'),
   (select id from teams where name = 'Švédsko'),
   timestamptz '2026-05-18 18:15:00+00', 'b'),

  -- ------- Út 19. 5. -------
  ((select id from match_days where date = '2026-05-19'),
   (select id from teams where name = 'Lotyšsko'),
   (select id from teams where name = 'Rakousko'),
   timestamptz '2026-05-19 14:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-19'),
   (select id from teams where name = 'Maďarsko'),
   (select id from teams where name = 'Velká Británie'),
   timestamptz '2026-05-19 18:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-19'),
   (select id from teams where name = 'Itálie'),
   (select id from teams where name = 'Norsko'),
   timestamptz '2026-05-19 14:15:00+00', 'b'),
  ((select id from match_days where date = '2026-05-19'),
   (select id from teams where name = 'Slovinsko'),
   (select id from teams where name = 'Slovensko'),
   timestamptz '2026-05-19 18:15:00+00', 'b'),

  -- ------- St 20. 5. -------
  ((select id from match_days where date = '2026-05-20'),
   (select id from teams where name = 'Švýcarsko'),
   (select id from teams where name = 'Rakousko'),
   timestamptz '2026-05-20 14:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-20'),
   (select id from teams where name = 'USA'),
   (select id from teams where name = 'Německo'),
   timestamptz '2026-05-20 18:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-20'),
   (select id from teams where name = 'ČESKO'),
   (select id from teams where name = 'Itálie'),
   timestamptz '2026-05-20 14:15:00+00', 'b'),
  ((select id from match_days where date = '2026-05-20'),
   (select id from teams where name = 'Švédsko'),
   (select id from teams where name = 'Slovinsko'),
   timestamptz '2026-05-20 18:15:00+00', 'b'),

  -- ------- Čt 21. 5. -------
  ((select id from match_days where date = '2026-05-21'),
   (select id from teams where name = 'Finsko'),
   (select id from teams where name = 'Lotyšsko'),
   timestamptz '2026-05-21 14:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-21'),
   (select id from teams where name = 'Švýcarsko'),
   (select id from teams where name = 'Velká Británie'),
   timestamptz '2026-05-21 18:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-21'),
   (select id from teams where name = 'Norsko'),
   (select id from teams where name = 'Kanada'),
   timestamptz '2026-05-21 14:15:00+00', 'b'),
  ((select id from match_days where date = '2026-05-21'),
   (select id from teams where name = 'Dánsko'),
   (select id from teams where name = 'Slovensko'),
   timestamptz '2026-05-21 18:15:00+00', 'b'),

  -- ------- Pá 22. 5. -------
  ((select id from match_days where date = '2026-05-22'),
   (select id from teams where name = 'Maďarsko'),
   (select id from teams where name = 'Německo'),
   timestamptz '2026-05-22 14:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-22'),
   (select id from teams where name = 'Finsko'),
   (select id from teams where name = 'Velká Británie'),
   timestamptz '2026-05-22 18:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-22'),
   (select id from teams where name = 'Kanada'),
   (select id from teams where name = 'Slovinsko'),
   timestamptz '2026-05-22 14:15:00+00', 'b'),
  ((select id from match_days where date = '2026-05-22'),
   (select id from teams where name = 'Itálie'),
   (select id from teams where name = 'Švédsko'),
   timestamptz '2026-05-22 18:15:00+00', 'b'),

  -- ------- So 23. 5. -------
  ((select id from match_days where date = '2026-05-23'),
   (select id from teams where name = 'USA'),
   (select id from teams where name = 'Lotyšsko'),
   timestamptz '2026-05-23 10:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-23'),
   (select id from teams where name = 'Švýcarsko'),
   (select id from teams where name = 'Maďarsko'),
   timestamptz '2026-05-23 14:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-23'),
   (select id from teams where name = 'Německo'),
   (select id from teams where name = 'Rakousko'),
   timestamptz '2026-05-23 18:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-23'),
   (select id from teams where name = 'Dánsko'),
   (select id from teams where name = 'Slovinsko'),
   timestamptz '2026-05-23 10:15:00+00', 'b'),
  ((select id from match_days where date = '2026-05-23'),
   (select id from teams where name = 'Slovensko'),
   (select id from teams where name = 'ČESKO'),
   timestamptz '2026-05-23 14:15:00+00', 'b'),
  ((select id from match_days where date = '2026-05-23'),
   (select id from teams where name = 'Švédsko'),
   (select id from teams where name = 'Norsko'),
   timestamptz '2026-05-23 18:15:00+00', 'b'),

  -- ------- Ne 24. 5. -------
  ((select id from match_days where date = '2026-05-24'),
   (select id from teams where name = 'Lotyšsko'),
   (select id from teams where name = 'Velká Británie'),
   timestamptz '2026-05-24 14:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-24'),
   (select id from teams where name = 'Finsko'),
   (select id from teams where name = 'Rakousko'),
   timestamptz '2026-05-24 18:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-24'),
   (select id from teams where name = 'Dánsko'),
   (select id from teams where name = 'Itálie'),
   timestamptz '2026-05-24 14:15:00+00', 'b'),
  ((select id from match_days where date = '2026-05-24'),
   (select id from teams where name = 'Kanada'),
   (select id from teams where name = 'Slovensko'),
   timestamptz '2026-05-24 18:15:00+00', 'b'),

  -- ------- Po 25. 5. -------
  ((select id from match_days where date = '2026-05-25'),
   (select id from teams where name = 'USA'),
   (select id from teams where name = 'Maďarsko'),
   timestamptz '2026-05-25 14:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-25'),
   (select id from teams where name = 'Německo'),
   (select id from teams where name = 'Velká Británie'),
   timestamptz '2026-05-25 18:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-25'),
   (select id from teams where name = 'ČESKO'),
   (select id from teams where name = 'Norsko'),
   timestamptz '2026-05-25 14:15:00+00', 'b'),
  ((select id from match_days where date = '2026-05-25'),
   (select id from teams where name = 'Slovinsko'),
   (select id from teams where name = 'Itálie'),
   timestamptz '2026-05-25 18:15:00+00', 'b'),

  -- ------- Út 26. 5. -------
  ((select id from match_days where date = '2026-05-26'),
   (select id from teams where name = 'Maďarsko'),
   (select id from teams where name = 'Lotyšsko'),
   timestamptz '2026-05-26 10:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-26'),
   (select id from teams where name = 'USA'),
   (select id from teams where name = 'Rakousko'),
   timestamptz '2026-05-26 14:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-26'),
   (select id from teams where name = 'Švýcarsko'),
   (select id from teams where name = 'Finsko'),
   timestamptz '2026-05-26 18:15:00+00', 'a'),
  ((select id from match_days where date = '2026-05-26'),
   (select id from teams where name = 'Norsko'),
   (select id from teams where name = 'Dánsko'),
   timestamptz '2026-05-26 10:15:00+00', 'b'),
  ((select id from match_days where date = '2026-05-26'),
   (select id from teams where name = 'Slovensko'),
   (select id from teams where name = 'Švédsko'),
   timestamptz '2026-05-26 14:15:00+00', 'b'),
  ((select id from match_days where date = '2026-05-26'),
   (select id from teams where name = 'ČESKO'),
   (select id from teams where name = 'Kanada'),
   timestamptz '2026-05-26 18:15:00+00', 'b');

-- ---------------------------------------------------------------------------
-- Tournament settings
-- First puck-drop: Finsko vs Německo and Švédsko vs Kanada,
-- Pá 15. 5. 2026, 16:15 Europe/Prague = 14:15 UTC.
-- ---------------------------------------------------------------------------
update tournament_settings
set tournament_start_at          = timestamptz '2026-05-15 14:15:00+00',
    tournament_winner_lockout_at = timestamptz '2026-05-15 14:15:00+00'
where id = 1;

commit;
