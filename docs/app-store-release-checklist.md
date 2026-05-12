# App Store Release Checklist

## Current Release Target

- App name: `Friends UCLA`
- Bundle identifier: `com.vedvyas.friendsucla`
- Version: `1.0.0`
- iOS build number: `1`
- First release target: iPhone only

## Required Accounts

1. Enroll in the Apple Developer Program.
2. Make sure the Apple account has access to App Store Connect.
3. Log in to Expo/EAS from the project machine:

```bash
npx eas-cli@latest login
```

## Required App Store Connect Setup

1. Create a new app record in App Store Connect.
2. Use the bundle identifier from `app.json`: `com.vedvyas.friendsucla`.
3. Set the SKU to something unique, for example `com.vedvyas.friendsucla`.
4. Choose an appropriate primary category, likely `Social Networking`.
5. Add a privacy policy URL and support URL.
6. Fill out App Privacy answers honestly.
7. Add iPhone screenshots.
8. Add App Review notes and a reviewer login.

## App Review Notes Draft

Friends UCLA is a UCLA student social planning app. Users sign in with a UCLA email, create lightweight campus plans, join events, and chat with joined attendees.

The app includes user-generated profiles, event descriptions, event images, chat text, and chat images. It includes reporting for users and events, standardized report reasons, and a moderation queue for reviewing reports.

Reviewer account:

```text
Email: <confirmed reviewer test email>
Password: <reviewer test password>
```

If using a UCLA email restriction during review, create and confirm a dedicated reviewer account before submitting.

## Compliance Notes

- Do not use official UCLA logos, seals, mascots, or marks unless you have permission.
- The App Store listing should avoid implying the app is officially operated by UCLA unless that is true.
- Because the app contains user-generated content, keep report flows, moderation review, and contact information working before submission.
- The app asks for photo-library access only when users choose profile, event, or message photos.
- Push notifications are optional and must not block the app when denied.

## Local Verification Before Build

```bash
npm run typecheck
npm test
npx expo install --check
```

## Production Build

Configure EAS if this project has not been linked yet:

```bash
npx eas-cli@latest build:configure
```

Create the production iOS build:

```bash
npx eas-cli@latest build --profile production --platform ios
```

Production iOS builds cannot be installed directly on a simulator or side-loaded device. They go through App Store Connect/TestFlight.

## Submit Binary

After the production build succeeds:

```bash
npx eas-cli@latest submit --platform ios
```

Then open App Store Connect, wait for Apple to process the build, attach the build to the app version, complete metadata/screenshots/privacy/review notes, and submit for review.

## First Release Recommendation

Use TestFlight before public App Store release:

1. Upload the production build with EAS Submit.
2. Add internal testers in App Store Connect.
3. Run the smoke test from `docs/beta-testing-runbook.md`.
4. Fix any crash/auth/moderation issues.
5. Submit to App Review after TestFlight is stable.
