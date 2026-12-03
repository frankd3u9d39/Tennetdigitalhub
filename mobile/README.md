# Tennet — Mobile app (Expo / React Native)

A native iOS + Android app for Tennet Digital Services. It reuses the **existing backend** — your
Supabase project for auth and the `tennetdigitalhub.com.ng` API for wallet, verification and history —
so there is no duplicated business logic.

## What's here (v1)

- Email/password **sign in & sign up** (Supabase, session persisted across launches)
- **Bottom-tab** navigation: Home, Wallet, Verify, History, Settings
- **Home** — wallet balance, quick actions, recent activity
- **Wallet** — fund via Paystack (opens secure checkout), withdraw to a bank with live account-name verification
- **Verify** — NIN / BVN lookup with photo + details
- **History** — full transaction ledger
- **Settings** — profile + sign out

## One-time setup

1. **Install [Node.js](https://nodejs.org)** (LTS) and the Expo tooling comes via `npx`.

2. **Add your Supabase anon key.** Open `lib/config.ts` and replace `PASTE_YOUR_SUPABASE_PUBLISHABLE_KEY`
   with your **anon / publishable** key from **Supabase → Project Settings → API**. (It's a public key — safe
   to ship. `apiBase` and `supabaseUrl` are already filled in.)

3. Install dependencies:

```bash
cd mobile
npm install
```

## Run it on your phone (fastest)

```bash
npx expo start
```

- Install **Expo Go** from the App Store / Play Store.
- Scan the QR code shown in the terminal. The app opens on your phone, talking to your live backend.

> First time: if Expo reports an SDK or package-version mismatch, run `npx expo install --fix` and start again.

## Backend requirement (already done in this repo)

The web API now accepts a **Bearer token** (`Authorization: Bearer <supabase access token>`) in addition to
the browser cookie, via `getRequestUser()` in `src/lib/auth-server.ts`, and the proxy skips the CSRF check for
token requests. That's what lets this native app call the same `/api/*` routes the website uses. Deploy the web
app so those changes are live before testing the mobile app against production.

## Ship to the stores (later)

```bash
npm install -g eas-cli
eas login
eas build --platform android   # or ios
```

Then submit the build with `eas submit`. You'll need a Google Play ($25 one-time) and/or Apple Developer
($99/yr) account.

## Roadmap (not yet built)

- Google sign-in (via `expo-auth-session` + Supabase OAuth)
- PDF slips, phone/tracking/demography search, bill payments (airtime/data/electricity/cable)
- Push notifications, biometric lock, app icon & splash artwork
- Move the Supabase session into `expo-secure-store` for extra hardening
