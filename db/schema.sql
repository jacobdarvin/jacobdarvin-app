create table if not exists posts (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  content text not null default '',
  image text,
  video text,
  audio text,
  song_title text,
  song_url text,
  created_at timestamptz not null default now()
);

create index if not exists posts_created_at_idx on posts (created_at desc);
