# Stagehand

A shared rehearsal cueboard for a stage manager and three crew roles. The React/Vite app fits an iPad, a phone, and a compact watch-style browser view. The four workspaces follow boards 01 (manager), 03 (operator), 04 (watch glance), and 05 (readiness). Dependency inspection lives inside the manager cueboard.

## Run a classroom rehearsal

Use Node 22.12 or later. On the host computer:

```sh
npm ci
npm run dev
```

Open Vite’s **Network** URL on each device on the same Wi-Fi. Leave the host running. Choose **Stage manager** on the iPad, **Tom · Sound** on one phone, and **Maya · Deck** on another. In this trusted classroom mode each device chooses its role. The host streams updates and saves the scene under the ignored `.stagehand/` directory.

1. Tom taps **Ready** for SQ 7. The manager sees the badge change in Crew check-in and Crew readiness.
2. Call **Hold** and verify both phones show the hold banner. **Resume** releases it.
3. Open **Inspect dependencies**, select SQ 7, then **Skip selected cue**. FLY 2 now needs trigger review. **Notify affected crew** sends an alert to Tom and Maya. Each taps **Got it**. The manager sees their acknowledgments.
4. Call **Send GO** for FLY 2. **Reset show** restores the scene on every device.

The five-cue seed opens mid-scene with three cues complete and two remaining. GO is a manual stage-manager call. A hold blocks GO. Skipping a prerequisite flags downstream cues and clears their readiness. Operators acknowledge alerts separately from marking a cue ready.

**Edit sequence** supports drag reordering, adding/removing cues, and editing names, codes, operators, event triggers, and prerequisites. Dependencies must point to earlier cues. Changes stay local until saved. A stale manager action is rejected if another device has changed the show.

## Firebase and Vercel

The hosted mode uses Firebase Authentication (email/password) and Realtime Database listeners. Each new account chooses a role on first join. A Vercel function verifies the Firebase ID token, reads the stored role and applies each command in a database transaction. Clients have read-only access to the shared show. Self-selection of stage manager is intended for a trusted class rehearsal.

1. Create a Firebase project, register a Web app, enable Email/Password sign-in, and create a Realtime Database. Publish the included rules with `npx firebase-tools deploy --only database --project YOUR_PROJECT_ID`.
2. Import this repository into Vercel with the Vite preset. Copy the three public Firebase values in `.env.example` from the Firebase Web app settings into Vercel environment variables. Use the full regional database URL if applicable.
3. Set the server-only `FIREBASE_SERVICE_ACCOUNT_JSON` to a service account JSON for that project with access to Firebase Authentication and Realtime Database. Keep the value in Vercel’s environment settings. Add the deployment domain to Firebase Authentication’s authorized domains.
4. Deploy. Create one account per role and open the deployment on the rehearsal devices. For local cloud-backed development, the same environment variables in an ignored `.env.local` file enable the API adapter in Vite.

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

Run the browser check with `STAGEHAND_TEST_ACCOUNTS=emulated` and `STAGEHAND_TEST_URL=http://127.0.0.1:5180`. It creates disposable emulator accounts for the three roles.

## Handoff

- `src/style.css` contains visual tokens, Inter typography, layouts, and responsive rules.
- `src/main.jsx`, `Editor.jsx`, and `Dependencies.jsx` implement the boards, dnd-kit editor, and React Flow inspector.
- `src/show.js` contains the scene and command rules shared by both backends.
- `src/sync.js`, `api/show.js`, and `database.rules.json` implement hosted synchronization and access control.

Hosted guests can select **Continue as guest**, pick a rehearsal role and join the same live board. The server issues a Firebase custom token for that role using the configured service account. No additional sign-in provider is needed. Anyone with the link can choose a role, including stage manager. Set `STAGEHAND_TEST_ACCOUNTS=guest` to run the three-device browser check in guest mode against the emulator.
