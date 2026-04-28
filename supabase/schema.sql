-- Events
create table if not exists events (
  id text primary key,
  title text not null,
  description text,
  host_name text,
  host_id text,
  category text,
  location text,
  starts_at timestamptz,
  max_size integer default 10,
  attendees text[] default '{}',
  created_at timestamptz default now()
);

-- Profiles (referenced by profileService.ts)
create table if not exists profiles (
  id text primary key,
  display_name text,
  year text,
  email text unique,
  bio text default '',
  pfp_url text,
  created_at timestamptz default now()
);

-- Event attendees join table (referenced by eventsService.ts)
create table if not exists event_attendees (
  event_id text not null references events(id) on delete cascade,
  user_id text not null,
  joined_at timestamptz default now(),
  primary key (event_id, user_id)
);

-- Messages
create table if not exists messages (
  id text primary key,
  conversation_id text not null,
  sender text,
  sender_id text,
  text text not null,
  sent_at timestamptz default now()
);

-- Moderation entries
create table if not exists moderation_entries (
  id text primary key,
  target_type text,
  target_id text,
  target_label text,
  rating integer,
  report_reason text,
  submitted_by text,
  created_at timestamptz default now()
);

-- Open read/write for MVP (tighten with RLS in Phase 2)
alter table events enable row level security;
alter table messages enable row level security;
alter table moderation_entries enable row level security;
alter table profiles enable row level security;
alter table event_attendees enable row level security;

create policy "public read events" on events for select using (true);
create policy "public insert events" on events for insert with check (true);

create policy "public read messages" on messages for select using (true);
create policy "public insert messages" on messages for insert with check (true);

create policy "public insert reports" on moderation_entries for insert with check (true);

create policy "public read profiles" on profiles for select using (true);
create policy "public upsert profiles" on profiles for insert with check (true);
create policy "public update profiles" on profiles for update using (true);

create policy "public read event_attendees" on event_attendees for select using (true);
create policy "public upsert event_attendees" on event_attendees for insert with check (true);
