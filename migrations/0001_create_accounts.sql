create table accounts (
  id integer primary key,
  email text not null unique,
  password text not null,
  handle text unique,
  page text,
  created_at integer not null
) strict;

create table sessions (
  token_hash text primary key,
  account_id integer not null references accounts (id) on delete cascade,
  expires_at integer not null
) strict, without rowid;

create index sessions_by_account on sessions (account_id);
create index sessions_by_expiry on sessions (expires_at);

create table attempts (
  key text primary key,
  count integer not null,
  resets_at integer not null
) strict, without rowid;

create index attempts_by_reset on attempts (resets_at);
