# Friends UCLA Phase 1 Implementation Plan

## Document Status
- Version: `v0.1`
- Status: `Ready for execution`
- Last updated: `2026-04-06`
- Depends on: [friends-ucla-product-spec.md](/Users/vedvyas/Desktop/ACMW/docs/specs/friends-ucla-product-spec.md)

## 1. Purpose
Phase 1 is the foundation pass. The goal is to turn the current prototype into a stable MVP base we can safely build on.

This phase is intentionally focused on:
- Real user identity instead of fake sign-in
- Cleaner event domain rules and validation
- More maintainable app structure
- Basic reliability checks around the core flows

This phase is not for advanced product expansion. Realtime sync, notifications, waitlists, private-event enforcement, and moderator tooling stay out of scope until the foundation is solid.

## 2. Phase 1 Outcome
By the end of Phase 1, we should have:
- Real Supabase Auth-backed sign-in
- UCLA-specific email restrictions
- Normalized event categories and input validation
- A refactored frontend structure with less logic concentrated in [`App.tsx`](/Users/vedvyas/Desktop/ACMW/App.tsx)
- Tests covering onboarding, event creation, join rules, and messaging basics
- A cleaner path into Phase 2 features

## 3. Working Assumptions
These are the assumptions this plan uses so we can keep moving:
- Access is restricted to UCLA domains only: `ucla.edu` and `g.ucla.edu`
- Phase 1 optimizes for meeting new people around campus, not private friend-group coordination
- Events are effectively public for now
- Messaging remains event-scoped only; no DMs in Phase 1
- We keep Expo + React Native + TypeScript + Supabase as the stack

If any of these assumptions change, the plan should be updated before implementation continues.

## 4. Current State Summary
The repo already has a usable prototype, but several important areas are still prototype-grade:
- Sign-in is client-side only and accepts any `.edu` email
- Event categories are inconsistent between create flow and feed filter logic
- Some future-facing UI exists without real behavior, such as private/public visibility
- Core app state, navigation, and feature logic are heavily centralized in [`App.tsx`](/Users/vedvyas/Desktop/ACMW/App.tsx)
- The database schema in [`supabase/schema.sql`](/Users/vedvyas/Desktop/ACMW/supabase/schema.sql) uses permissive open policies intended only for MVP speed
- There is no automated test coverage yet

## 5. Phase 1 Epics
## Epic 1: Identity and Authentication
### Goal
Replace fake email/password onboarding with real authentication and a trustworthy UCLA-only gate.

### Deliverables
- Supabase Auth integration
- Session persistence
- Sign-in and sign-up flows using real auth APIs
- Domain restriction to UCLA email addresses
- Profile creation/update after auth
- Clear signed-in user source of truth

### Requirements
- Users can create an account and sign in with UCLA email addresses only.
- Non-UCLA addresses are rejected before auth submission when possible.
- Authenticated user identity is separate from display name.
- Profile rows are linked to the authenticated user.

### Acceptance criteria
- A signed-out user cannot access the main app shell.
- A user with `name@ucla.edu` or `name@g.ucla.edu` can complete auth.
- A user with `name@other.edu` or `name@gmail.com` is blocked.
- Refreshing the app restores the session when valid.
- Profile creation no longer depends on inferred fake IDs.

### Technical notes
- Current `handleSignIn` in [App.tsx](/Users/vedvyas/Desktop/ACMW/App.tsx) should be replaced, not extended.
- The backend layer in [src/lib/backend.ts](/Users/vedvyas/Desktop/ACMW/src/lib/backend.ts) should stop treating `display_name` as the main stable key.
- The `profiles` table should move toward auth-linked ownership instead of open write access.

## Epic 2: Event Domain Cleanup and Validation
### Goal
Make event data consistent, validated, and ready for future features.

### Deliverables
- Canonical event category list
- Shared validation rules for event creation
- Cleaner event create payload shape
- Removal or deferral of fake “private/public” behavior from the UI if not implemented
- Better date/time handling strategy

### Requirements
- The same category list is used in event creation, feed filtering, and persistence.
- Required fields are validated consistently in one place.
- Invalid capacities and malformed event times are rejected.
- Event objects are shaped consistently across UI and backend.

### Acceptance criteria
- Category mapping hacks like `Study -> Classes` and `Sports -> Outdoors` are removed.
- Feed filters and create form use the same source of truth.
- Empty or malformed event submissions fail with user-readable feedback.
- The stored event shape matches the frontend type definitions.

### Technical notes
- Current category drift is visible in [src/types/index.ts](/Users/vedvyas/Desktop/ACMW/src/types/index.ts) and `mapCreateCategoryToEventCategory` in [App.tsx](/Users/vedvyas/Desktop/ACMW/App.tsx).
- If private events remain out of scope, the visibility selector should either be removed or explicitly disabled with copy explaining that it is coming later.

## Epic 3: App Architecture Refactor
### Goal
Reduce risk and speed up future work by moving away from the single large app file.

### Deliverables
- Feature-based folder structure
- Extracted screen components
- Shared state management approach for user, events, messages, and sync status
- Reusable hooks or controller logic for auth, events, messaging, and moderation

### Requirements
- `App.tsx` becomes a thin app shell, not the place where all business logic lives.
- Feature logic is grouped by concern.
- Shared types and validation helpers live in stable modules.

### Acceptance criteria
- Main user flows no longer require editing one monolithic file.
- A new engineer can find auth, events, and messages logic in obvious locations.
- Refactor preserves existing user-visible behavior.

### Technical notes
- Keep this refactor pragmatic. We want better boundaries, not architecture theater.
- For the current app, a sensible split is:
  - `src/features/auth`
  - `src/features/events`
  - `src/features/messages`
  - `src/features/moderation`
  - `src/screens`
  - `src/lib`

## Epic 4: Core Flow Testing
### Goal
Put a basic safety net under the MVP before Phase 2 adds concurrency and realtime complexity.

### Deliverables
- Test runner setup
- Unit tests for validation and domain logic
- Integration-style tests for core happy paths and guardrails

### Requirements
- Core business rules are testable outside UI rendering where possible.
- The most failure-prone flows are covered first.

### Minimum test coverage
- UCLA email validation
- Event creation validation
- Prevent duplicate joins
- Prevent joins when event is full
- Message send rejects empty input
- Category normalization remains consistent

### Acceptance criteria
- Tests run locally from a single command.
- Failing business-rule regressions are caught before manual QA.

## 6. Execution Order
This is the recommended build order. It keeps dependencies under control and avoids wasted rework.

### Slice 1: Domain foundations
- Introduce canonical constants and validation helpers
- Normalize event categories
- Remove category mapping hacks
- Add tests for the shared rules

### Slice 2: Auth foundation
- Add Supabase Auth client support
- Implement UCLA email restriction
- Replace fake onboarding with real session-based auth
- Link profiles to authenticated users

### Slice 3: Architecture refactor
- Extract auth, event, and messaging flows from `App.tsx`
- Create feature modules and screen boundaries
- Preserve current UI behavior while moving logic

### Slice 4: Reliability hardening
- Finish tests around joins, creation, and messaging
- Tighten error handling and loading states
- Clean up dead UI or placeholder behavior

## 7. Detailed Task Breakdown
## Track A: Shared domain and validation
1. Create a canonical event category module.
2. Create reusable validators for email, event creation, and join rules.
3. Update frontend types to match the canonical domain.
4. Update backend request mapping to use the same domain rules.

## Track B: Authentication
1. Add Supabase Auth client utilities.
2. Add auth session bootstrapping on app load.
3. Replace fake sign-in with real sign-up/sign-in flows.
4. Update profile creation to use auth user IDs.
5. Add signed-out and signed-in routing behavior.

## Track C: Refactor
1. Extract onboarding screen.
2. Extract feed/explore/event detail/create/messages/profile screens.
3. Move business logic into feature-level modules or hooks.
4. Reduce `App.tsx` to composition and app bootstrap.

## Track D: Testing
1. Add test tooling.
2. Add domain validation tests.
3. Add join-rule tests.
4. Add message validation tests.
5. Add regression tests for onboarding restrictions.

## 8. Risks and Mitigations
### Risk
Auth integration changes the shape of user identity and could ripple through events, messages, and profiles.

### Mitigation
Stabilize the domain layer first, then swap auth, then refactor.

### Risk
Refactoring and auth work together could create too much moving surface at once.

### Mitigation
Keep auth changes behavior-focused and defer deeper structural cleanup until the auth path works.

### Risk
Open RLS policies create misleading confidence in multi-user behavior.

### Mitigation
Document policy hardening as a Phase 2 dependency and avoid overclaiming security in Phase 1.

## 9. Definition of Done
Phase 1 is done when all of the following are true:
- Real UCLA-only auth works end-to-end
- Event categories and validation are consistent
- Core flows are no longer concentrated in one large file
- Tests exist for the highest-risk business rules
- The app remains usable in development with clear failure states

## 10. Recommended First Build Ticket
Start with `Domain foundations`.

Reason:
- It is the lowest-risk change.
- It reduces ambiguity before auth work.
- It gives us a testable unit of progress immediately.
- It removes product inconsistency that will otherwise leak into every later feature.

## 11. Next Artifact After This Plan
Once we agree on this Phase 1 plan, the next useful artifact is a sprint-ready task list for Slice 1 with explicit file-level changes and acceptance checks.
