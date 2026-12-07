# Stagehand

A shared rehearsal cueboard for a stage manager and three crew roles. The React/Vite app fits an iPad, a phone, and a compact watch-style browser view. The four workspaces follow boards 01 (manager), 03 (operator), 04 (watch glance), and 05 (readiness). Dependency inspection lives inside the manager cueboard.

**Live demo:** https://cis2450.vercel.app — open it on each device, choose a position, and tap **Join rehearsal**.

## Run a classroom rehearsal

Use Node 24. On the host computer:

```sh
npm ci
npm run dev
```

Open Vite’s **Network** URL on each device on the same Wi-Fi. Leave the host running. Choose **Stage manager** on the iPad, **Tom · Sound** on one phone, and **Maya · Deck** on another. In this trusted classroom mode each device chooses its role. The host streams updates and saves the scene under the ignored `.stagehand/` directory.

1. The manager calls **Send GO** for Bob’s LX 12 · Blackout. Tom taps **Ready** for SQ 7. The manager sees the badge change in Crew check-in and Crew readiness.
2. Call **Hold** and verify both phones show the hold banner. **Resume** releases it.
3. Open **Inspect dependencies**, select SQ 7, then **Skip selected cue**. FLY 2 now needs trigger review. **Notify affected crew** sends an alert to Tom and Maya. Each taps **Got it**. The manager sees their acknowledgments.
4. Call **Send GO** for FLY 2. **Reset show** restores the scene on every device.

To demonstrate manager editing, open **Edit sequence**, change SQ 7’s name or prerequisite, and **Save changes**. Open the updated cue on Tom’s phone and use **Notify affected crew**. **Reset show** restores the hardcoded cue sheet. To demonstrate reordering on an iPad, set the cue’s prerequisite to **Scene start** before dragging it ahead of its previous prerequisite.

The default cue sheet runs Bob’s **LX 12 · Blackout**, Tom’s **SQ 7 · Door slam**, then Maya’s **FLY 2 · All hands**. Reset show starts all three at standby. Guests joining mid-scene see the current call. Change role returns just that device to the position picker.

## Firebase and Vercel

Each guest selects a position on the call sheet. The server issues a Firebase custom token for that position and checks it on each command. Realtime Database listeners update all connected devices. Anyone with the link can choose stage manager for this shared class demo.

1. Create a Firebase project, register a Web app, and create a Realtime Database. Publish the included rules with `npx firebase-tools deploy --only database --project YOUR_PROJECT_ID`.
2. Import this repository into Vercel with the Vite preset. Copy the three public Firebase values in `.env.example` from the Firebase Web app settings into Vercel environment variables. Use the full regional database URL if applicable.
3. Set the server-only `FIREBASE_SERVICE_ACCOUNT_JSON` to a service account JSON for that project with access to Firebase Authentication and Realtime Database. Keep the value in Vercel’s environment settings. Add the deployment domain to Firebase Authentication’s authorized domains.
4. Deploy. Open the deployment on each device, select a position, and click **Join rehearsal**. For local cloud-backed development, the same environment variables in an ignored `.env.local` file enable the API adapter in Vite.

A static-only host needs a live sync backend. The LAN server is built into Vite dev/preview. The Firebase backend is built into the Vercel API function.

## Verify

```sh
npm test
npm run build
npx playwright install chromium
STAGEHAND_TEST_URL=http://localhost:5173 node checks/rehearsal.mjs
```

The browser check resets the running rehearsal and uses three isolated sessions. Set `CHROME_CHANNEL=chrome` to use an installed Chrome. To verify cloud behavior without a Firebase project, start the official emulators (requires Java 21+):

```sh
npx firebase-tools emulators:start --only auth,database --project demo-stagehand
```

In another terminal:

```sh
VITE_FIREBASE_API_KEY=demo-key VITE_FIREBASE_PROJECT_ID=demo-stagehand \
VITE_FIREBASE_DATABASE_URL=https://demo-stagehand-default-rtdb.firebaseio.com \
VITE_EMULATOR=true FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 \
FIREBASE_DATABASE_EMULATOR_HOST=127.0.0.1:9000 npm run dev -- --port 5180
```

Run the browser check with `STAGEHAND_TEST_URL=http://127.0.0.1:5180`. It joins as three guests.

## Handoff

- `src/style.css` contains visual tokens, Inter typography, layouts, and responsive rules.
- `src/main.jsx`, `GuestEntry.jsx`, and `Dependencies.jsx` implement the boards, guest call sheet, and React Flow inspector.
- `src/show.js` contains the scene and command rules shared by both backends.
- `src/sync.js`, `api/show.js`, and `database.rules.json` implement hosted synchronization and access control.

## React Native iPad milestone

The separate Expo app in `mobile/` opens on **Hello World**. Tap **View style guide** to see every color, type style (Inter, IBM Plex Mono, Libre Baskerville), Lucide icon, button type, and status pill from the Stagehand style guide. **Open live rehearsal in browser** opens the shared Stagehand deployment. The native sample and the browser rehearsal can be demonstrated independently.

With Node 24 and Expo Go compatible with SDK 58:

```sh
cd mobile
npm ci
npm start
```

Open the QR code on an iPad on the same Wi-Fi. For an iPad simulator, start an iPad in Xcode Simulator, then open the Metro URL in Expo Go. The style tokens live in `mobile/src/theme.ts` and fonts load from @expo-google-fonts.

## AI use

All design decisions in Stagehand (the concept, user flows, screens, and visual direction) were made by our team. We used Claude (Anthropic) as an assistant in these coding areas:
- Helped write and debug parts of the implementation, including:
  - `src/style.css`: consolidating color tokens and button styles to match our style guide
  - `mobile/src/theme.ts`, `mobile/src/app/_layout.tsx`, `mobile/src/app/styles.tsx`: the mobile style guide screen
  - Small fixes in `src/main.jsx` and `src/Dependencies.jsx` (aligning button styling to prototype, integrating our Lucide icons, etc.)
- **Setup help:** Node version issues, local running, and deployment questions.

The exact prompts for non-code AI use are listed in our synopsis document.

