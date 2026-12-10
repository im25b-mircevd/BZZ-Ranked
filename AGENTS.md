This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## BZZ Ranked – read this first

School project (BZZ, module M426, class IM25b). Talk to the user in **German**, in simple words.

- **Project notes & decisions:** Obsidian vault in `vault/` – start with `vault/Home.md`. Record new decisions in `vault/Entscheidungen/` (+ row in `Entscheidungs-Log.md`) and work in `vault/Protokoll/YYYY-MM-DD.md`.
- **Design source:** Figma prototype V2, file key `CixDiIC6FmDlUR02xCjK1u` (see `vault/Design – Figma-Prototyp.md`). Tokens in `src/constants/theme.ts`, icons/images from Figma in `assets/` (registered in `src/components/icon.tsx`). Match Figma exactly (Definition of Done).
- **Data:** Supabase (`.env` has URL + publishable key; client in `src/lib/supabase.ts`; all screens read via `useAppData()` in `src/data/app-data.tsx`). Schema/RLS/server functions in `supabase/schema.sql`, setup steps in `vault/Supabase-Einrichtung.md`. XP/points are only awarded on the server when a teacher approves (`review_submission` / `review_quest`, both call the internal `award_xp`); points are spent via `buy_reward`. The app never sends XP values for students – Kaggle XP comes from the edge function `estimate-xp`, which stores them in `kaggle_estimates` (decision 011). Login = email OTP code (custom SMTP via Brevo, templates use `{{ .Token }}` – see decision 006), only addresses in table `allowed_emails` (class list – personal data, never commit it). `src/data/mock.ts` only holds static content (images, external quests). Sprint-1 spots are marked `TODO Sprint 1 (DevX)`. Never put a secret/service_role key in the app.
- **Git:** never add Claude/AI co-author lines to commits. Do **not** push unless the user explicitly says so. GitHub repo: `im25b-mircevd/BZZ-Ranked` – its `main` currently only has an empty "Initial commit". The code is shared as a ZIP (without `.git`); before pushing, connect it to that repo and build on top of `origin/main` – never force-push over it without asking.

### Starting the app (Windows laptops of the team)

The project folder can be anywhere (each team member has a different path, the project is also passed around as a ZIP). Always work from the folder that contains `package.json`.

```powershell
cd <project folder>          # the folder with package.json
npm install                  # once, after cloning/unzipping (node_modules is not included)
npx.cmd expo start           # QR code for Expo Go on the phone
npx.cmd expo start --web     # browser preview
```

- PowerShell blocks `npx.ps1` → always use **`npx.cmd`** (in cmd.exe: `cd /d …` and plain `npx`; `;` does not chain commands there).
- Phone (iPhone, Expo Go): needs an **Expo account** – `npx.cmd expo login` on the laptop and the same account in Expo Go, otherwise "You need to be signed in".
- Network: school Wi-Fi / ngrok tunnel did not work. What works: **phone hotspot**, laptop connected to it, plain `npx.cmd expo start`.
- The user usually runs their own Expo server on port 8081 – use another port (e.g. 8082) for your own preview.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
