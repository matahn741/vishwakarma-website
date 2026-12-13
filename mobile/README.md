# Vishwakarma Orders

Staff-only Expo application for Vishwakarma Designs. Android is the primary build; the app and EAS profiles are iOS-ready.

## Local setup

1. Install Node.js 22.13+ and Android Studio (Android SDK + emulator) or connect a USB-debugging Android phone.
2. From this folder run `npm install` and `npx expo install --fix`.
3. Set `EXPO_PUBLIC_API_URL=https://vishwakarmadesigns.in` in a local `.env` (or use a staging URL). Do not point a development app at live orders until staff access and test accounts are approved.
4. Start with `npm start`. Push notifications and biometric APIs require an Expo development build, not Expo Go. Run `npx expo run:android` or use the EAS preview build.

## Push setup

Create an Expo/EAS project, replace `REPLACE_WITH_EAS_PROJECT_ID` in `app.json`, and configure the Android Firebase Cloud Messaging V1 service account in EAS credentials. Expo Notifications routes push messages through FCM for Android and APNs for iOS. Keep the Firebase service account JSON out of Git. Register device tokens in app settings after login. The app creates the high-importance Android channel `new-orders` and includes the custom `new-order.wav` sound.

## Builds

- `eas build --platform android --profile preview` creates an installable APK.
- `eas build --platform android --profile production` creates an AAB for Google Play.
- `eas build --platform ios --profile preview` or `production` creates an iOS build when Apple signing credentials are configured.

The app requires the website migration to be deployed and these backend variables: `MOBILE_JWT_ACCESS_SECRET`, `MOBILE_JWT_REFRESH_SECRET`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN`. Staff accounts use the same account and password as the admin site.

## Tests

Run `npm test` for mobile unit tests and `npm run typecheck` before a build. See [QA-CHECKLIST.md](./QA-CHECKLIST.md) for hands-on device and order-flow verification.
