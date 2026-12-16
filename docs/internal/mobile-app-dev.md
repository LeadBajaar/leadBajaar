# Mobile app (React Native)

Repository: `leadbajaarApp`. React Native 0.77 (CLI, not Expo), TypeScript, React Navigation 7, Axios, Firebase Messaging. Android package `com.leadbajaar`, version **1.0.20** (build 21). Latest work is on branch `app-update` (see [release status](#release-status)).

## In plain words

The phone app is the pocket version of LeadBajaar for people who are out of the office: salespeople see their leads, call or WhatsApp them, check today's meetings, reply to chats, and get a notification when a new lead arrives. It does not hold the data itself; it asks the same backend as the website. Log in on the phone and on the web with the same account and you see the same leads.

## What the app contains

| Area | Screens | Notes |
|---|---|---|
| Sign-in | Login, Signup, Forgot password, Contact support | Signup calls `/register` then logs in |
| Dashboard (tab) | Dashboard, Analytics, Notifications, Search | Stat cards, meetings overview, revenue, quick actions, notification bell |
| Leads (tab) | Leads list, Lead profile, Lead reports | Search, filters, sort, bulk assign, import/export, notes, deal value, payments, WhatsApp and call actions |
| Meetings (tab) | Meetings, Meeting details, History, Search, Event types, Event type editor and wizard | Create, reschedule, assign host, mark outcome |
| Chat (tab) | Live chat, Chat details, AI bot, Chatbot builder | Cloud and device (Evolution) conversations |
| Settings (tab) | Settings, Profile, Integrations, Notification settings, Plans, Billing and usage | |
| Global | Subscription guard, Promotion modal, in-app update prompt, global error modal | |

Bottom tabs: **Dashboard, Leads, Meetings, Chat, Settings**. Other screens are pushed on a stack above the tabs.

## Project structure

```
App.tsx                         app entry: providers, navigation, in-app update check
index.js                        registers the app and the background push handler
src/
  navigation/                   AppNavigator (stack + auth switch), MainTabNavigator
  screens/{auth,dashboard,leads,meetings,chat,settings,common}
  components/                   modals, cards, sheets (AddLeadModal, FilterModal, PaymentsModal, ...)
  contexts/AuthContext.tsx      user, login, signup, logout, FCM sync
  lib/api.ts                    ALL backend calls + Axios setup + typed models
  lib/authEvents.ts             tiny event bus (401, subscription expired, promotion, permission prompts)
  lib/notifications.ts          push permission, token, foreground handler
  lib/phone.ts                  phone formatting
  lib/*Helpers.ts, eventType*   meeting and event-type logic
  constants/theme.ts            colours and spacing tokens
android/  ios/                  native projects
```

## Configuration

- **API address:** a constant at the top of `src/lib/api.ts` (`API_BASE_URL = 'https://api.leadbajaar.com/api'`). Edit it there to point at a local backend (use your computer's LAN IP on a real phone, `10.0.2.2` on the Android emulator). It is **not** driven by an env file.
- **Timeout and retry:** 15 seconds; network errors and timeouts retry twice with 1 s then 2 s back-off.
- **Auth storage:** token in AsyncStorage key `token`, user in `user`.
- **Firebase:** `android/app/google-services.json` (committed) and the native Firebase setup.
- **Theme:** brand colour `#e84c3a`, navy `#1A237E` (`src/constants/theme.ts`). The mobile palette is older than the web's coral `#D42A2F` / `#FE4548`.

## How it works

### Authentication flow
1. `AuthContext` reads `token` and `user` from AsyncStorage at launch. If present, the user goes straight to the tabs.
2. Login calls `POST /login` with email, password, platform `mobile` and the device's push token; the backend returns a token and user.
3. Every request gets `Authorization: Bearer <token>` from an Axios interceptor.
4. A **401** clears the stored session and emits `authEvents.unauthorized`; `AuthContext` sets the user to null and the navigator shows Login.
5. A **402/403** (or any message mentioning "subscription") emits `subscriptionExpired`; `SubscriptionGuard` covers the app with a renewal screen that links to the web billing page.

### Push notifications
1. After login the app shows its own permission explainer once, then the OS prompt (Android 13+ uses `POST_NOTIFICATIONS`; Android 10 to 12 only reads the OS toggle; iOS uses the Firebase prompt).
2. The FCM token is sent to `POST /save-fcm-token` and with login.
3. The backend (`FcmService`) pushes new-lead and meeting events. Foreground messages are shown as an in-app banner (`InAppNotification`); background ones by the OS.
4. Per-event switches live in Notification settings (`/notifications/settings`).

### Data loading
Screens call functions from `src/lib/api.ts` and keep state in hooks. Chat details **poll** the backend on an interval (the app does not use websockets). There is no offline database; the app needs a connection.

### Other behaviours
- **In-app updates:** `sp-react-native-in-app-updates` checks the Play Store for a newer version on launch (Android).
- **Promotions:** admin broadcasts arrive as notifications and open a modal with a call-to-action link.
- **Import and export:** CSV and Excel via `papaparse` and `xlsx` with document picker and blob util.
- **Calls and WhatsApp:** phone dialing and WhatsApp action sheets open the device apps.

## Running it

Prerequisites: Node 18+, JDK 17, Android Studio (SDK and an emulator or a USB-debugging phone); Xcode and CocoaPods for iOS.

```bash
npm install
npm start                 # Metro bundler
npm run android           # in another terminal
cd ios && bundle install && bundle exec pod install && cd ..
npm run ios
npm test                  # jest (helpers: phone, availability, event types, meeting actions)
```

## Building a release (Android)

1. Put the release keystore **outside git** (the repo ignores `*.keystore` and `*.jks`; keep a backup in a password manager).
2. Add to `~/.gradle/gradle.properties`: `MYAPP_RELEASE_STORE_FILE`, `MYAPP_RELEASE_STORE_PASSWORD`, `MYAPP_RELEASE_KEY_ALIAS`, `MYAPP_RELEASE_KEY_PASSWORD`.
3. Bump `versionCode` (must increase every upload) and `versionName` in `android/app/build.gradle`.
4. `cd android && ./gradlew bundleRelease` produces `app/build/outputs/bundle/release/app-release.aab` for the Play Console.
5. Test the release build on a device (login, push, a lead, a meeting) before rolling out in stages.

Launcher icons are in `android/app/src/main/res/mipmap-*`. The in-app logo is `src/assets/images/logo-sm.png`.

## Release status

- Branch **`app-update`** carries the new brand logo, WhatsApp inbox actions, billing and plans screens, request retries, and the no-show label. It is pushed but **not merged** to the app's `main`; merging is a pending decision.
- **iOS is not release-ready:** the bundle identifier is still the React Native template value (`org.reactjs.native.example...`), and the Xcode project is named `myApp`. Set a real bundle id, signing team, push capability and APNs key before shipping.
- Launcher icons have not been regenerated from the new logo.

## Known issues and risks

| Issue | Impact | Suggested fix |
|---|---|---|
| **The login screen saves email and password in plain text** (`saved_logins` in AsyncStorage) and refills them | Anyone with device access or a backup could read passwords | Remove password saving (the web app already did); store only the email, or use the OS keychain |
| `API_BASE_URL` is hard-coded | Switching environments means editing code | Read from a config file or build flavour |
| No offline mode, no biometric unlock, no websockets | Features listed in older marketing notes are **not** in this code | Do not promise them to customers |
| Chat uses polling | Delay of seconds; battery use | Move to push-triggered refresh or websockets |
| `google-services.json` is committed | Normal for Firebase client config, but treat the Firebase project as public-facing | Restrict API keys by package and SHA in Google Cloud |
| Untracked build leftovers (`android/.kotlin`, `hs_err_pid*.log`) | Clutter | Add to `.gitignore` |
