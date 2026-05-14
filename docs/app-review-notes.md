# App Review Notes

Use this as the starting point for the App Review Notes field in App Store Connect.

```text
Friends UCLA is a student-built social planning app for UCLA students. Users sign in with a UCLA email, create lightweight campus events, join public events, and chat with attendees after joining.

Reviewer access:
Email: apple.reviewer.bruinplans@gmail.com
Password: abcdef12345

The backend is Supabase and will be live during review. The reviewer account above is pre-confirmed and bypasses the UCLA-only email restriction (the build for this submission ships with a temporary reviewer-bypass flag enabled).

User-generated content:
The app includes user profiles, profile photos, event descriptions, event images, chat messages, chat image attachments, replies, and reactions.

Safety controls:
Users can report an event from the event detail screen. Users can report or block another user from that user's profile. Report submission requires a standardized reason and supports optional notes. Reports are stored in the moderation queue for review. Blocked users' hosted events and chat messages are hidden from the blocker, and blocked users cannot send push notifications to that blocker. The app also blocks obvious threatening/abusive text before posting.

Account deletion:
Users can delete their account from Profile -> Delete Account. This calls the Supabase delete-account Edge Function to remove the user's profile, hosted events, messages, saved events, push tokens, reports, blocking records, and user-owned uploaded files where available.

Privacy policy:
https://github.com/liamgd/ucla-friends/blob/main/docs/privacy-policy.md

Support:
https://github.com/liamgd/ucla-friends/issues

UCLA affiliation:
Friends UCLA is not an official UCLA application and is not operated by UCLA.
```
