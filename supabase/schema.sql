create extension if not exists pgcrypto;

create table if not exists profiles (
  id text primary key,
  display_name text not null,
  year text not null,
  pfp_url text not null,
  about text not null default 'UCLA student looking for low-pressure plans, good conversations, and new campus friends.',
  rating numeric not null default 5.0 check (rating >= 0 and rating <= 5),
  created_at timestamptz not null default now()
);

alter table profiles drop constraint if exists profiles_display_name_key;
alter table profiles add column if not exists about text not null default 'UCLA student looking for low-pressure plans, good conversations, and new campus friends.';
alter table profiles add column if not exists rating numeric not null default 5.0;

create table if not exists events (
  id text primary key,
  title text not null,
  description text not null,
  host_id text not null,
  host_name text not null,
  category text not null,
  location text not null,
  starts_at text not null,
  max_size integer not null check (max_size > 1),
  attendee_ids text[] not null default '{}',
  attendees text[] not null default '{}',
  image_url text,
  created_at timestamptz not null default now()
);

alter table events add column if not exists host_id text;
alter table events add column if not exists attendee_ids text[] not null default '{}';
alter table events add column if not exists image_url text;

update events
set host_id = coalesce(
  host_id,
  'legacy-user-' || regexp_replace(lower(host_name), '[^a-z0-9]+', '-', 'g')
);

update events
set attendee_ids = (
  select coalesce(
    array_agg('legacy-user-' || regexp_replace(lower(attendee), '[^a-z0-9]+', '-', 'g')),
    '{}'::text[]
  )
  from unnest(attendees) attendee
)
where attendee_ids is null or array_length(attendee_ids, 1) is null;

alter table events alter column host_id set not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'events_host_id_fkey'
  ) then
    alter table events
      add constraint events_host_id_fkey
      foreign key (host_id) references profiles(id) on delete cascade
      not valid;
    alter table events validate constraint events_host_id_fkey;
  end if;
end
$$;
create table if not exists messages (
  id text primary key,
  conversation_id text not null,
  sender_id text not null,
  sender text not null,
  text text not null,
  sent_at text not null,
  image_url text,
  reply_to_message_id text,
  reactions jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table messages add column if not exists sender_id text;
alter table messages add column if not exists image_url text;
alter table messages add column if not exists reply_to_message_id text;
alter table messages add column if not exists reactions jsonb not null default '{}'::jsonb;

update messages
set sender_id = coalesce(
  sender_id,
  'legacy-user-' || regexp_replace(lower(sender), '[^a-z0-9]+', '-', 'g')
);

alter table messages alter column sender_id set not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'messages_sender_id_fkey'
  ) then
    alter table messages
      add constraint messages_sender_id_fkey
      foreign key (sender_id) references profiles(id) on delete cascade
      not valid;
    alter table messages validate constraint messages_sender_id_fkey;
  end if;
end
$$;
create table if not exists moderation_entries (
  id text primary key,
  target_type text not null check (target_type in ('user', 'event')),
  target_id text not null,
  target_label text not null,
  rating integer not null check (rating between 1 and 5),
  report_reason text not null default '',
  notes text not null default '',
  status text not null default 'open' check (status in ('open', 'reviewed', 'dismissed')),
  submitted_by text not null,
  created_at timestamptz not null default now()
);

alter table moderation_entries add column if not exists notes text not null default '';
alter table moderation_entries add column if not exists status text not null default 'open';
alter table moderation_entries alter column report_reason set default 'other';

update moderation_entries
set report_reason = 'other'
where report_reason not in ('spam', 'unsafe', 'harassment', 'misleading', 'other');

update moderation_entries
set status = 'open'
where status not in ('open', 'reviewed', 'dismissed');

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'moderation_entries_report_reason_check'
  ) then
    alter table moderation_entries
      add constraint moderation_entries_report_reason_check
      check (report_reason in ('spam', 'unsafe', 'harassment', 'misleading', 'other'));
  end if;
end
$$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'moderation_entries_status_check'
  ) then
    alter table moderation_entries
      add constraint moderation_entries_status_check
      check (status in ('open', 'reviewed', 'dismissed'));
  end if;
end
$$;

alter table profiles add column if not exists is_moderator boolean not null default false;

create table if not exists push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references profiles(id) on delete cascade,
  expo_push_token text not null,
  platform text not null,
  device_name text not null default '',
  enabled boolean not null default true,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create unique index if not exists push_tokens_user_token_key
on push_tokens(user_id, expo_push_token);

create table if not exists saved_events (
  user_id text not null references profiles(id) on delete cascade,
  event_id text not null references events(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, event_id)
);

create table if not exists analytics_events (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references profiles(id) on delete cascade,
  event_name text not null check (
    event_name in (
      'app_open',
      'sign_in',
      'event_view',
      'event_save',
      'event_create',
      'event_join',
      'message_send',
      'notification_opt_in',
      'report_submit'
    )
  ),
  screen text not null default '',
  target_id text,
  properties jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists notification_events (
  id uuid primary key default gen_random_uuid(),
  recipient_id text not null references profiles(id) on delete cascade,
  actor_id text references profiles(id) on delete set null,
  type text not null check (type in ('message', 'event_join', 'event_update')),
  event_id text references events(id) on delete cascade,
  message_id text references messages(id) on delete set null,
  status text not null default 'queued' check (status in ('queued', 'sent', 'failed', 'skipped')),
  error text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

create table if not exists blocked_users (
  blocker_id text not null references profiles(id) on delete cascade,
  blocked_id text not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

insert into storage.buckets (id, name, public)
values
  ('profile-images', 'profile-images', true),
  ('event-images', 'event-images', true),
  ('message-images', 'message-images', true)
on conflict (id) do update set public = excluded.public;

alter table profiles enable row level security;
alter table events enable row level security;
alter table messages enable row level security;
alter table moderation_entries enable row level security;
alter table push_tokens enable row level security;
alter table saved_events enable row level security;
alter table analytics_events enable row level security;
alter table notification_events enable row level security;
alter table blocked_users enable row level security;

drop policy if exists profiles_open_rw on profiles;
drop policy if exists profiles_read_authenticated on profiles;
drop policy if exists profiles_insert_self on profiles;
drop policy if exists profiles_update_self on profiles;

drop policy if exists events_open_rw on events;
drop policy if exists events_read_authenticated on events;
drop policy if exists events_insert_self_hosted on events;
drop policy if exists events_update_authenticated_guarded on events;
drop policy if exists events_delete_host on events;

drop policy if exists messages_open_rw on messages;
drop policy if exists messages_read_joined_events on messages;
drop policy if exists messages_insert_joined_events on messages;
drop policy if exists messages_update_joined_events on messages;

drop policy if exists moderation_open_rw on moderation_entries;
drop policy if exists moderation_insert_own_reports on moderation_entries;
drop policy if exists moderation_read_own_or_moderator on moderation_entries;

drop policy if exists storage_public_image_read on storage.objects;
drop policy if exists storage_image_insert_own_folder on storage.objects;
drop policy if exists storage_image_update_own_folder on storage.objects;
drop policy if exists storage_image_delete_own_folder on storage.objects;

drop policy if exists push_tokens_select_self on push_tokens;
drop policy if exists push_tokens_insert_self on push_tokens;
drop policy if exists push_tokens_update_self on push_tokens;
drop policy if exists push_tokens_delete_self on push_tokens;

drop policy if exists saved_events_select_self on saved_events;
drop policy if exists saved_events_insert_self on saved_events;
drop policy if exists saved_events_update_self on saved_events;
drop policy if exists saved_events_delete_self on saved_events;

drop policy if exists analytics_events_insert_self on analytics_events;
drop policy if exists analytics_events_read_moderator on analytics_events;

drop policy if exists notification_events_read_recipient_or_moderator on notification_events;

drop policy if exists blocked_users_select_self on blocked_users;
drop policy if exists blocked_users_insert_self on blocked_users;
drop policy if exists blocked_users_delete_self on blocked_users;

create policy profiles_read_authenticated
on profiles for select
to authenticated
using (
  id = auth.uid()::text
  or not exists (
    select 1
    from blocked_users
    where blocked_users.blocker_id = auth.uid()::text
      and blocked_users.blocked_id = profiles.id
  )
);

create policy profiles_insert_self
on profiles for insert
to authenticated
with check (auth.uid()::text = id);

create policy profiles_update_self
on profiles for update
to authenticated
using (auth.uid()::text = id)
with check (auth.uid()::text = id);

create or replace function public.guard_event_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id text := auth.uid()::text;
begin
  if current_setting('request.jwt.claim.role', true) = 'service_role' then
    return new;
  end if;

  if current_user_id is null then
    raise exception 'Authentication required to update events';
  end if;

  if cardinality(new.attendee_ids) <> cardinality(new.attendees) then
    raise exception 'Event attendee identity and display arrays must stay aligned';
  end if;

  if cardinality(new.attendee_ids) > new.max_size then
    raise exception 'Event is already full';
  end if;

  if old.host_id = current_user_id then
    if new.host_id <> old.host_id then
      raise exception 'Event ownership cannot be transferred';
    end if;

    return new;
  end if;

  if current_user_id = any(old.attendee_ids) then
    raise exception 'Only hosts can edit joined events';
  end if;

  if not current_user_id = any(new.attendee_ids) then
    raise exception 'Users can only add themselves to events';
  end if;

  if not new.attendee_ids @> old.attendee_ids then
    raise exception 'Joining cannot remove existing attendees';
  end if;

  if cardinality(new.attendee_ids) <> cardinality(old.attendee_ids) + 1 then
    raise exception 'Joining can add only one attendee';
  end if;

  if new.id <> old.id
    or new.title <> old.title
    or new.description <> old.description
    or new.host_id <> old.host_id
    or new.host_name <> old.host_name
    or new.category <> old.category
    or new.location <> old.location
    or new.starts_at <> old.starts_at
    or new.max_size <> old.max_size
    or coalesce(new.image_url, '') <> coalesce(old.image_url, '')
  then
    raise exception 'Only hosts can edit event details';
  end if;

  return new;
end
$$;

drop trigger if exists events_guard_updates on events;
create trigger events_guard_updates
before update on events
for each row
execute function public.guard_event_update();

create policy events_read_authenticated
on events for select
to authenticated
using (
  not exists (
    select 1
    from blocked_users
    where blocked_users.blocker_id = auth.uid()::text
      and blocked_users.blocked_id = events.host_id
  )
);

create policy events_insert_self_hosted
on events for insert
to authenticated
with check (
  auth.uid()::text = host_id
  and auth.uid()::text = any(attendee_ids)
);

create policy events_update_authenticated_guarded
on events for update
to authenticated
using (true)
with check (auth.uid() is not null);

create policy events_delete_host
on events for delete
to authenticated
using (auth.uid()::text = host_id);

create policy messages_read_joined_events
on messages for select
to authenticated
using (
  not exists (
    select 1
    from blocked_users
    where blocked_users.blocker_id = auth.uid()::text
      and blocked_users.blocked_id = messages.sender_id
  )
  and
  exists (
    select 1
    from events
    where messages.conversation_id = 'event-' || events.id
      and auth.uid()::text = any(events.attendee_ids)
  )
);

create policy messages_insert_joined_events
on messages for insert
to authenticated
with check (
  sender_id = auth.uid()::text
  and exists (
    select 1
    from events
    where messages.conversation_id = 'event-' || events.id
      and auth.uid()::text = any(events.attendee_ids)
  )
);

create policy messages_update_joined_events
on messages for update
to authenticated
using (
  sender_id = auth.uid()::text
  and exists (
    select 1
    from events
    where messages.conversation_id = 'event-' || events.id
      and auth.uid()::text = any(events.attendee_ids)
  )
)
with check (
  sender_id = auth.uid()::text
  and exists (
    select 1
    from events
    where messages.conversation_id = 'event-' || events.id
      and auth.uid()::text = any(events.attendee_ids)
  )
);

create policy moderation_insert_own_reports
on moderation_entries for insert
to authenticated
with check (submitted_by = auth.uid()::text);

create policy moderation_read_own_or_moderator
on moderation_entries for select
to authenticated
using (
  submitted_by = auth.uid()::text
  or exists (
    select 1
    from profiles
    where profiles.id = auth.uid()::text
      and profiles.is_moderator = true
  )
);

create policy push_tokens_select_self
on push_tokens for select
to authenticated
using (user_id = auth.uid()::text);

create policy push_tokens_insert_self
on push_tokens for insert
to authenticated
with check (user_id = auth.uid()::text);

create policy push_tokens_update_self
on push_tokens for update
to authenticated
using (user_id = auth.uid()::text)
with check (user_id = auth.uid()::text);

create policy push_tokens_delete_self
on push_tokens for delete
to authenticated
using (user_id = auth.uid()::text);

create policy saved_events_select_self
on saved_events for select
to authenticated
using (user_id = auth.uid()::text);

create policy saved_events_insert_self
on saved_events for insert
to authenticated
with check (user_id = auth.uid()::text);

create policy saved_events_update_self
on saved_events for update
to authenticated
using (user_id = auth.uid()::text)
with check (user_id = auth.uid()::text);

create policy saved_events_delete_self
on saved_events for delete
to authenticated
using (user_id = auth.uid()::text);

create policy analytics_events_insert_self
on analytics_events for insert
to authenticated
with check (user_id = auth.uid()::text);

create policy analytics_events_read_moderator
on analytics_events for select
to authenticated
using (
  exists (
    select 1
    from profiles
    where profiles.id = auth.uid()::text
      and profiles.is_moderator = true
  )
);

create policy notification_events_read_recipient_or_moderator
on notification_events for select
to authenticated
using (
  recipient_id = auth.uid()::text
  or exists (
    select 1
    from profiles
    where profiles.id = auth.uid()::text
      and profiles.is_moderator = true
  )
);

create policy blocked_users_select_self
on blocked_users for select
to authenticated
using (blocker_id = auth.uid()::text);

create policy blocked_users_insert_self
on blocked_users for insert
to authenticated
with check (
  blocker_id = auth.uid()::text
  and blocker_id <> blocked_id
);

create policy blocked_users_delete_self
on blocked_users for delete
to authenticated
using (blocker_id = auth.uid()::text);

create policy storage_public_image_read
on storage.objects for select
using (bucket_id in ('profile-images', 'event-images', 'message-images'));

create policy storage_image_insert_own_folder
on storage.objects for insert
to authenticated
with check (
  bucket_id in ('profile-images', 'event-images', 'message-images')
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy storage_image_update_own_folder
on storage.objects for update
to authenticated
using (
  bucket_id in ('profile-images', 'event-images', 'message-images')
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id in ('profile-images', 'event-images', 'message-images')
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy storage_image_delete_own_folder
on storage.objects for delete
to authenticated
using (
  bucket_id in ('profile-images', 'event-images', 'message-images')
  and (storage.foldername(name))[1] = auth.uid()::text
);

do $$
begin
  if not exists (
    select 1
    from pg_publication
    where pubname = 'supabase_realtime'
  ) then
    create publication supabase_realtime;
  end if;
end
$$;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'events'
  ) then
    alter publication supabase_realtime add table public.events;
  end if;
end
$$;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end
$$;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'moderation_entries'
  ) then
    alter publication supabase_realtime add table public.moderation_entries;
  end if;
end
$$;
