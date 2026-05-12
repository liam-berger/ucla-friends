# Friends UCLA Beta Testing Runbook

## Goal

Use this checklist to install a Phase 5 development build on an iPhone, verify core beta flows, and capture useful bug reports.

## One-Time Setup

1. Run the latest Supabase SQL from `supabase/schema.sql`.
2. Deploy the Edge Function:

```bash
supabase functions deploy send-push
```

3. Make sure the function has access to:

```bash
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
```

4. Configure EAS if this machine/project has not been linked yet:

```bash
npx eas-cli@latest login
npx eas-cli@latest build:configure
```

5. Create an iPhone development build:

```bash
npx eas-cli@latest build --profile development --platform ios
```

## Tester Install

1. Open the EAS build install link on the iPhone.
2. Install the Friends UCLA development build.
3. Open the app and sign in with a UCLA email account.
4. Go to Profile and tap `Enable Notifications`.
5. Accept the iOS notification prompt.

Push notifications require a physical device and the EAS development build. Expo Go is still fine for non-push UI checks.

## Smoke Test

1. Sign in, close the app, reopen it, and confirm the session restores.
2. Save an event from Feed or Explore, reload the app, and confirm it stays in `Your Events`.
3. Join an event and confirm it appears in `Your Events` as Going.
4. Create an event and confirm it appears as Hosting.
5. Send a message from User A in a joined event chat.
6. Confirm User B receives a push and tapping it opens that event chat.
7. Join User A's hosted event from User B.
8. Confirm User A receives a join push and tapping it opens event detail.
9. Report a user or event and verify the app leaves the report screen after submit.

## Bug Report Format

Ask testers to send:

- Device model and iOS version.
- Build link or build number.
- Account used, without password.
- What they tapped immediately before the bug.
- Screenshot or screen recording.
- Whether the app was foregrounded, backgrounded, or closed.
