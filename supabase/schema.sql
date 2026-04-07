create table if not exists profiles (
  id text primary key,
  email text not null,
  display_name text not null,
  year text not null,
  pfp_url text not null,
  created_at timestamptz default now()
);

create table if not exists events (
  id text primary key,
  title text not null,
  description text not null,
  host_name text not null,
  host_id text not null,
  category text not null,
  location text not null,
  starts_at timestamptz not null,
  max_size int not null check (max_size > 0),
  attendees text[] not null default '{}',
  created_at timestamptz default now()
);

create table if not exists chat_messages (
  id text primary key,
  conversation_id text not null references events(id) on delete cascade,
  sender text not null,
  sender_id text not null,
  text text not null,
  sent_at timestamptz not null,
  created_at timestamptz default now()
);

create table if not exists moderation_entries (
  id text primary key,
  target_type text not null check (target_type in ('event', 'user')),
  target_id text not null,
  target_label text not null,
  rating int not null check (rating between 1 and 5),
  report_reason text not null,
  submitted_by text not null,
  created_at timestamptz not null
);
