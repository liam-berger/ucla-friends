# Bruin Plans MVP

Mobile-first MVP for a UCLA social event planner. (Not officially affiliated with UCLA.)

## Implemented (P0 + P1 + Backend + Phase 3 hardening)

- Real UCLA email auth with persisted Supabase sessions
- Student profile setup linked to auth user IDs
- Event ownership and attendance now use auth-backed user IDs under the hood
- Event creation (time, location, category, capacity)
- Discovery feed with category filtering
- Join event flow with capacity checks
- Event group chat is now gated to joined attendees
- Live event, message, and moderation updates via Supabase Realtime
- User/event report flow with standardized reasons and moderator notes
- User blocking and in-app account deletion for App Store UGC/account lifecycle requirements
- Supabase Storage-backed profile, event, and message photos
- Profile About sections with static trust ratings
- Chat reactions, replies, photo attachments, and in-app message notices
- Explore sorting and category filtering
- Saved events and a personal `Your Events` beta hub
- Optional Expo push notification registration for EAS development builds
- First-party beta analytics events in Supabase
- Host-only event edit/delete controls
- Auth-backed RLS policies for profiles, events, messages, moderation, and image buckets
- Supabase persistence for profiles, events, messages, and moderation records
- Local data fallback when sync fails, with clear auth/setup error states

## Quick start

1. Install dependencies:

```bash
npm install
```

2. Copy env template and set keys:

```bash
cp .env.example .env
```

Set:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

3. In Supabase dashboard, enable Email auth.

Use UCLA-only addresses in the app:

- `@ucla.edu`
- `@g.ucla.edu`

If email confirmation is enabled in Supabase Auth, new accounts will need to confirm their email before signing in.

4. In Supabase SQL editor, run:

- [supabase/schema.sql](supabase/schema.sql)

This updates the `profiles` table to use auth user IDs as the stable key.
It also adds auth-backed event host/attendee identity fields and message sender IDs.
It creates the `profile-images`, `event-images`, and `message-images` Storage buckets.
It replaces open MVP RLS with auth-backed policies for beta testing.
It also publishes `events`, `messages`, and `moderation_entries` to Supabase Realtime.
It adds Phase 5 beta tables for push tokens, saved events, analytics, and notification delivery records.
It also adds App Store safety tables for user blocking.

Deploy the Supabase Edge Functions used by notifications and account deletion:

```bash
npx supabase functions deploy send-push
npx supabase functions deploy delete-account
```

Optional: to let your account see the full internal moderation queue, mark yourself as a moderator after your profile exists:

```sql
update profiles
set is_moderator = true
where id = '<your-auth-user-id>';
```

5. Run app:

```bash
npm run start
```

Then use Expo Go (iOS/Android) or open web preview.

For push notification testing on iPhone, use the EAS development build flow in [docs/beta-testing-runbook.md](docs/beta-testing-runbook.md). Expo Go remains useful for non-push checks.

## Notes

- App shows current sync mode in UI: `live`, `connected`, or `offline fallback`.
- Auth sessions are persisted with AsyncStorage.
- Normal users can only read their own submitted reports; moderator accounts can review the full queue.
- App Store release prep lives in [docs/app-store-release-checklist.md](docs/app-store-release-checklist.md), [docs/app-review-notes.md](docs/app-review-notes.md), and [docs/privacy-policy.md](docs/privacy-policy.md).

## Tech

- Expo + React Native + TypeScript
- Supabase Auth via `@supabase/supabase-js`
- Supabase REST API via `fetch`

## Next build steps

- Test the EAS development build on two physical iPhones
- Moderator status/actions and report resolution workflow
- Waitlist and public/private event settings (P2)

## On Eduroam

On the Eduroam WiFi network, IPs are inconsistent, so the local PC server and phone are often on different subnetworks. For this reason, use `npx expo start --tunnel` to use Expo's servers instead of a LAN connection.
