// All hosted writes pass through this endpoint. Clients subscribe read-only.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  try {
    const [{ getApps, initializeApp, cert }, { getAuth }, { getDatabase }, { crew, initialShow, change }] = await Promise.all([
      import("firebase-admin/app"), import("firebase-admin/auth"), import("firebase-admin/database"), import("../src/show.js")
    ]);
    if (!getApps().length)
      initializeApp(
        process.env.FIREBASE_DATABASE_EMULATOR_HOST
          ? {
              projectId: "demo-stagehand",
              databaseURL: "https://demo-stagehand-default-rtdb.firebaseio.com",
            }
          : {
              credential: cert(
                JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON),
              ),
              databaseURL: process.env.VITE_FIREBASE_DATABASE_URL,
            },
      );
    const { action, role } = req.body;
    if (action?.type === "guest") {
      if (role !== "manager" && !Object.hasOwn(crew, role))
        return res.status(400).json({ error: "Choose a listed role." });
      // One shared guest identity per rehearsal position keeps the demo roster bounded.
      const uid = "stagehand-guest-" + role;
      await getDatabase()
        .ref("roles/" + uid)
        .set(role);
      await getDatabase()
        .ref("rehearsal")
        .transaction((show) => show || initialShow());
      res.setHeader("Cache-Control", "no-store");
      return res.json({ token: await getAuth().createCustomToken(uid) });
    }
    let user;
    try {
      user = await getAuth().verifyIdToken(
        (req.headers.authorization || "").replace(/^Bearer /, ""),
      );
    } catch {
      return res.status(401).json({ error: "Sign in to join rehearsal." });
    }
    const db = getDatabase(),
      profile = db.ref("roles/" + user.uid),
      room = db.ref("rehearsal");
    if (action.type === "join") {
      if (role !== "manager" && !Object.hasOwn(crew, role))
        throw Error("Choose a listed role.");
      const result = await profile.transaction((existing) => existing || role);
      await room.transaction((s) => s || initialShow());
      return res.json({ role: result.snapshot.val() });
    }
    const assigned = (await profile.get()).val();
    if (!assigned)
      return res.status(403).json({ error: "Choose your rehearsal role." });
    const result = await room.transaction((s) =>
      s === null ? null : change(s, action, assigned),
    );
    return res.json({ show: result.snapshot.val() });
  } catch (e) {
    return res.status(400).json({ error: e.code === "ERR_MODULE_NOT_FOUND" ? e.message : "Rehearsal request failed: " + (e.code || "check the server configuration or refresh the cueboard") });
  }
}
