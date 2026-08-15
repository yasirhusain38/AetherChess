-- Aether Chess — target relational schema (Postgres / Supabase).
-- Apply in the Supabase SQL editor when migrating off localStorage.
-- The Next.js app now has @/utils/supabase clients; tables are not auto-created.
-- Indexes sized for millions of games.

CREATE TABLE users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         citext UNIQUE,
  username      citext UNIQUE NOT NULL,
  password_hash text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  banned_at     timestamptz
);
CREATE INDEX users_created_idx ON users (created_at);

CREATE TABLE profiles (
  user_id     uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name text NOT NULL,
  country     text,
  fide_id     text,
  chesscom    text,
  lichess     text,
  bio         text,
  locale      text NOT NULL DEFAULT 'en',
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE ratings (
  user_id   uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category  text NOT NULL,
  rating    integer NOT NULL,
  rd        integer NOT NULL,
  vol       double precision NOT NULL DEFAULT 0.06,
  games     integer NOT NULL DEFAULT 0,
  peak      integer NOT NULL,
  PRIMARY KEY (user_id, category)
);

CREATE TABLE rating_history (
  id        bigserial PRIMARY KEY,
  user_id   uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category  text NOT NULL,
  rating    integer NOT NULL,
  delta     integer NOT NULL,
  at        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX rating_history_user_at_idx ON rating_history (user_id, at DESC);

CREATE TABLE games (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  white_id      uuid REFERENCES users(id),
  black_id      uuid REFERENCES users(id),
  white_name    text NOT NULL,
  black_name    text NOT NULL,
  result        text NOT NULL,
  time_control  text,
  variant       text NOT NULL DEFAULT 'standard',
  rated         boolean NOT NULL DEFAULT true,
  pgn           text NOT NULL,
  eco           text,
  opening       text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  visibility    text NOT NULL DEFAULT 'private'
);
CREATE INDEX games_created_idx ON games (created_at DESC);
CREATE INDEX games_white_idx ON games (white_id, created_at DESC);
CREATE INDEX games_black_idx ON games (black_id, created_at DESC);
CREATE INDEX games_eco_idx ON games (eco);

CREATE TABLE game_moves (
  game_id   uuid NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  ply       integer NOT NULL,
  san       text NOT NULL,
  uci       text,
  clock_ms  integer,
  PRIMARY KEY (game_id, ply)
);

CREATE TABLE puzzles (
  id          text PRIMARY KEY,
  fen         text NOT NULL,
  solution    text[] NOT NULL,
  theme       text,
  rating      integer,
  source      text
);

CREATE TABLE puzzle_attempts (
  id         bigserial PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  puzzle_id  text NOT NULL REFERENCES puzzles(id),
  solved     boolean NOT NULL,
  at         timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX puzzle_attempts_user_idx ON puzzle_attempts (user_id, at DESC);

CREATE TABLE chess_dna (
  user_id     uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  payload     jsonb NOT NULL,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE clubs (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        citext UNIQUE NOT NULL,
  name        text NOT NULL,
  visibility  text NOT NULL DEFAULT 'public',
  owner_id    uuid NOT NULL REFERENCES users(id)
);

CREATE TABLE club_members (
  club_id  uuid NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
  user_id  uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role     text NOT NULL DEFAULT 'member',
  PRIMARY KEY (club_id, user_id)
);

CREATE TABLE messages (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread     text NOT NULL,
  from_id    uuid NOT NULL REFERENCES users(id),
  body       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX messages_thread_idx ON messages (thread, created_at);

CREATE TABLE reports (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind        text NOT NULL,
  reporter_id uuid REFERENCES users(id),
  target_id   uuid,
  detail      text NOT NULL,
  status      text NOT NULL DEFAULT 'open',
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX reports_status_idx ON reports (status, created_at DESC);

CREATE TABLE fairplay_cases (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id  uuid NOT NULL REFERENCES users(id),
  game_id     uuid REFERENCES games(id),
  risk        text NOT NULL,
  payload     jsonb NOT NULL,
  status      text NOT NULL DEFAULT 'open',
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX fairplay_status_idx ON fairplay_cases (status, created_at DESC);

CREATE TABLE subscriptions (
  user_id    uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  plan       text NOT NULL DEFAULT 'free',
  renews_at  timestamptz
);

CREATE TABLE xp_events (
  id       bigserial PRIMARY KEY,
  user_id  uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount   integer NOT NULL,
  reason   text,
  at       timestamptz NOT NULL DEFAULT now()
);
