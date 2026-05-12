# Friends UCLA Product Spec

## Document Status
- Version: `v0.1`
- Status: `Draft`
- Last updated: `2026-04-06`
- Product: `Friends UCLA`

## 1. Product Summary
Friends UCLA is a mobile-first app for UCLA students to discover casual social plans, create lightweight events, join relevant activities, and talk with other attendees in one place.

The current codebase already covers a functional MVP shell:
- Email-gated onboarding
- Student profile bootstrap
- Event feed and category filtering
- Event creation
- Join flow with capacity checks
- Event chat
- Safety/moderation submission
- Supabase persistence with local fallback

This spec defines the product direction so implementation can be driven by explicit requirements instead of ad hoc UI work.

## 2. Problem
UCLA students often want low-friction ways to meet people for small, near-term activities like meals, study sessions, walks, and dorm hangouts. Existing options are fragmented across group chats, social feeds, club pages, and word of mouth.

Core pain points:
- Students do not know what casual plans are happening nearby.
- Starting a plan is socially awkward if it requires heavy coordination.
- Messaging and attendance are scattered across tools.
- Trust and safety signals are weak in informal social settings.

## 3. Vision
Make it easy for a UCLA student to go from “I want to do something with people today” to “I found a relevant plan, joined it, and started talking to attendees” in under 2 minutes.

## 4. Target Users
### Primary
- UCLA undergraduates looking for casual social interaction
- Students new to campus, dorms, or friend groups
- Students organizing small, spontaneous activities

### Secondary
- Resident assistants or dorm community builders
- Club members running lightweight side events
- Students looking for study partners or activity groups

## 5. Product Principles
- Low friction: creating or joining an event should take under a minute.
- Campus trust: UCLA identity should be clear and eventually verified.
- Intentional scope: optimize for small-group coordination, not full event management.
- Safety by design: reporting, moderation, and participation controls are first-class.
- Mobile-first: core flows must be comfortable on a phone.

## 6. Goals and Non-Goals
### Goals
- Help students discover nearby, relevant, near-term activities.
- Enable any student to create a lightweight event without setup overhead.
- Provide basic communication after joining.
- Establish a minimum viable safety and moderation layer.
- Validate whether UCLA-specific social coordination has repeat usage.

### Non-Goals
- Full social network profiles and content feeds
- Club management, ticketing, or payments
- Complex calendar planning or recurring event tooling
- Rich media messaging
- Cross-campus expansion before UCLA retention is proven

## 7. MVP Scope
### In scope for MVP
- UCLA-only sign-in gate
- Basic student profile
- Event feed with category-based discovery
- Event detail view
- Event creation with title, category, date, time, location, capacity, and description
- Join event flow with full-capacity prevention
- Event chat
- Safety reporting and lightweight ratings
- Supabase-backed persistence
- Graceful offline/local fallback for development

### Out of scope for MVP
- Real authentication and session management
- Push notifications
- Waitlists
- Invite-only/private event enforcement
- Realtime sync
- Moderator console
- Location maps
- Matching or recommendation ranking

## 8. Core User Stories
1. As a UCLA student, I want to sign in with a campus email so the app feels UCLA-specific.
2. As a student, I want to browse events by interest so I can quickly find something relevant.
3. As a student, I want to create a casual plan in under a minute so I can invite people without friction.
4. As a student, I want to see whether an event has space before I join.
5. As a student, I want to message other attendees once I join so coordination stays in one place.
6. As a student, I want to report unsafe or misleading experiences so the app remains usable.
7. As the product team, we want to measure event creation, join conversion, and repeat participation to know if the product has value.

## 9. Functional Requirements
### 9.1 Onboarding and Identity
- Users must enter a `.edu` email to proceed through onboarding.
- The system should create a lightweight profile containing display name, year/affiliation, and profile image.
- The initial MVP may infer the display name from email, but production should support user-edited identity fields.
- The system should persist the profile when backend configuration is available.

Acceptance criteria:
- A user with a non-`.edu` email cannot continue.
- A successful sign-in produces a usable in-app identity.
- Profile creation failure does not block local MVP use; the app shows a sync error instead.

### 9.2 Event Discovery
- Users must be able to view a feed of current events.
- Users must be able to filter events by category.
- Users must be able to tap into an event detail view.
- Users should be able to search events by title, location, category, or description.

Acceptance criteria:
- Events render with title, time, location, host, and attendee count.
- Filter chips change the visible result set.
- Search returns matching events across key text fields.

### 9.3 Event Creation
- Users must be able to create an event with title, category, location, date, time, description, and max size.
- The event creator should automatically become the first attendee.
- Newly created events should appear in the feed immediately.
- Visibility may exist in the UI, but private-event behavior is not required until a later phase.

Acceptance criteria:
- Title, date, time, and location are required.
- Created events are inserted into local state immediately.
- When backend sync is available, the event is persisted.

### 9.4 Joining an Event
- Users must be able to join an event if capacity is available.
- Users cannot join the same event twice.
- Users cannot join full events.
- Joined state should be visible in the UI.

Acceptance criteria:
- Joining increments attendees locally.
- Full events show a non-joinable state.
- Duplicate joins are prevented.

### 9.5 Messaging
- Users must be able to send messages inside an event conversation.
- Messages should be scoped to the selected event conversation.
- Sent messages should appear immediately in the local UI.

Acceptance criteria:
- Empty messages cannot be sent.
- New messages append to the active conversation thread.
- Messages persist when backend sync is enabled.

### 9.6 Safety and Moderation
- Users must be able to submit a moderation/report entry against an event or user.
- Reports must capture the target, reporter, reason, and a simple rating.
- Moderation history should be retrievable for internal review.

Acceptance criteria:
- A report submission creates a moderation record in local state.
- When backend sync is enabled, the moderation record persists.

### 9.7 Sync and Reliability
- The app must function in a local-only fallback mode when backend environment variables are missing or the backend fails.
- The UI must communicate the current sync status.
- Backend failures should not crash the core experience.

Acceptance criteria:
- Missing backend configuration still allows onboarding, event creation, joins, and messaging in local state.
- The user sees a sync badge and warning state when backend connectivity is unavailable.

## 10. MVP UX Flows
### Flow A: First use
1. User opens app.
2. User enters UCLA email and password.
3. App validates email pattern and creates a local profile.
4. User lands on the feed.

### Flow B: Find and join an event
1. User opens feed or explore.
2. User filters or searches.
3. User opens an event.
4. User taps join.
5. User sees joined state and can participate in event chat.

### Flow C: Create an event
1. User opens create tab.
2. User enters title, location, date, time, category, description, and size.
3. User submits.
4. Event appears in feed with creator as an attendee.

### Flow D: Report a bad experience
1. User opens an event or profile context.
2. User submits a rating/report.
3. App stores the moderation entry and surfaces success implicitly via history/state.

## 11. Data Model
### UserProfile
- `id`
- `displayName`
- `year`
- `pfpUrl`

### EventItem
- `id`
- `title`
- `description`
- `hostName`
- `category`
- `location`
- `startsAt`
- `maxSize`
- `attendees[]`

### ChatMessage
- `id`
- `conversationId`
- `sender`
- `text`
- `sentAt`

### ModerationEntry
- `id`
- `targetType`
- `targetId`
- `targetLabel`
- `rating`
- `reportReason`
- `submittedBy`
- `createdAt`

## 12. Technical Constraints
- Frontend stack: Expo + React Native + TypeScript
- Backend stack: Supabase REST API over `fetch`
- Current app architecture is largely single-screen-state driven in [`App.tsx`](/Users/vedvyas/Desktop/ACMW/App.tsx)
- Current backend integration layer lives in [`src/lib/backend.ts`](/Users/vedvyas/Desktop/ACMW/src/lib/backend.ts)
- Current schema is bootstrapped in [`supabase/schema.sql`](/Users/vedvyas/Desktop/ACMW/supabase/schema.sql)

## 13. Known Product Gaps
- Sign-in is not real authentication; it is only client-side gating.
- The app accepts any `.edu` email, not specifically UCLA domains.
- Private/public event behavior is not implemented despite UI presence.
- Messaging is not gated by actual membership/authorization beyond client logic.
- There is no realtime sync, so multi-user behavior is limited.
- The current safety model stores reports but lacks moderation workflows.
- Event categories have inconsistent UI-to-data mapping and should be normalized.

## 14. Success Metrics
### Activation
- `% of new users who complete onboarding`
- `% of onboarded users who join or create an event on day 0`

### Engagement
- `events created per active user per week`
- `join rate per event impression`
- `messages sent per joined event`
- `% of users who return within 7 days`

### Safety and Quality
- `report rate per 100 events`
- `% of reported events reviewed`
- `event fill rate`

## 15. Roadmap
### Phase 1: Stabilize the MVP foundation
- Replace fake sign-in with real Supabase Auth
- Normalize event categories and validation rules
- Break `App.tsx` into feature modules
- Add tests around event creation, join limits, and messaging

### Phase 2: Make the app usable with real peers
- Add realtime subscriptions for events and messages
- Restrict event chat to joined attendees
- Implement actual public/private event rules
- Add basic host controls like cancel event and remove attendee

### Phase 3: Trust and retention
- Add notifications for joins and new messages
- Build moderation tooling and stricter RLS
- Add waitlists, attendance confirmations, and post-event feedback
- Improve recommendations using user interests and campus context

## 16. Initial Engineering Epics
1. Identity and auth hardening
2. Event domain cleanup and validation
3. Feed and discovery quality
4. Messaging permissions and realtime
5. Safety and moderation operations
6. Analytics and instrumentation

## 17. Open Questions
- Should the product be strictly limited to `ucla.edu` and `g.ucla.edu`, or allow any `.edu` during testing?
- Is the core use case more “meet new people” or “coordinate with friends you already know”?
- Should events default to public campus discovery, dorm-local discovery, or friend-of-friend visibility?
- Do we want 1:1 DMs in MVP, or keep messaging event-scoped until retention is proven?
- What trust signals matter most for launch: verified UCLA email, mutual friends, dorm affiliation, or host ratings?

## 18. Recommended Next Spec Artifacts
- A PRD for Phase 1 only
- A user journey map for onboarding, join, and chat
- A data/auth spec for Supabase Auth + RLS
- A component breakdown for refactoring the current single-file app
