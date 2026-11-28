import { initializeApp } from "firebase/app";
import {
  getDatabase,
  ref,
  onValue,
  get,
  connectDatabaseEmulator,
} from "firebase/database";
import {
  getAuth,
  signInWithCustomToken,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  connectAuthEmulator,
} from "firebase/auth";
const env = import.meta.env;
export const hosted = Boolean(env.VITE_FIREBASE_DATABASE_URL);
const app = hosted
  ? initializeApp({
      apiKey: env.VITE_FIREBASE_API_KEY,
      projectId: env.VITE_FIREBASE_PROJECT_ID,
      databaseURL: env.VITE_FIREBASE_DATABASE_URL,
    })
  : null;
const auth = app && getAuth(app);
if (hosted && env.VITE_EMULATOR === "true") {
  const host = location.hostname;
  connectAuthEmulator(auth, "http://" + host + ":9099", {
    disableWarnings: true,
  });
  connectDatabaseEmulator(getDatabase(app), host, 9000);
}
async function request(url, body, headers = {}) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw Error((await res.json()).error);
  return res.json();
}
async function cloud(role, action) {
  return request(
    "/api/show",
    { role, action },
    { Authorization: "Bearer " + (await auth.currentUser.getIdToken()) },
  );
}
export function observeAccount(fn) {
  return onAuthStateChanged(auth, fn);
}
export function login(email, password, create) {
  return (create ? createUserWithEmailAndPassword : signInWithEmailAndPassword)(
    auth,
    email,
    password,
  );
}
export async function enterGuest(role) {
  const { token } = await request("/api/show", {
    action: { type: "guest" },
    role,
  });
  return signInWithCustomToken(auth, token);
}
export function logout() {
  return signOut(auth);
}
export async function assignedRole(uid) {
  return (await get(ref(getDatabase(app), "roles/" + uid))).val();
}
export async function join(role) {
  return (await cloud(role, { type: "join" })).role;
}
export function listen(update, status) {
  if (hosted) {
    const db = getDatabase(app);
    const offStatus = onValue(ref(db, ".info/connected"), (v) =>
      status(v.val() ? "Connected" : "Reconnecting"),
    );
    const offShow = onValue(
      ref(db, "rehearsal"),
      (v) => update(v.val()),
      (e) => status(e.message),
    );
    return () => {
      offStatus();
      offShow();
    };
  }
  if (env.VITE_DEMO_LONG_POLL === "true") {
    const controller = new AbortController();
    async function poll() {
      let revision = -1;
      while (!controller.signal.aborted) {
        try {
          const response = await fetch("/api/snapshot?revision=" + revision, {
            cache: "no-store",
            signal: controller.signal,
          });
          if (!response.ok) throw Error("Disconnected");
          const s = await response.json();
          update(s);
          revision = s.revision;
          status("Connected");
        } catch {
          if (!controller.signal.aborted) {
            status("Reconnecting");
            await new Promise((resolve) => setTimeout(resolve, 1200));
          }
        }
      }
    }
    poll();
    return () => controller.abort();
  }
  const stream = new EventSource("/api/live");
  stream.onmessage = (e) => {
    try {
      update(JSON.parse(e.data));
      status("Connected");
    } catch {
      status("Invalid show data");
    }
  };
  stream.onerror = () => status("Reconnecting");
  return () => stream.close();
}
export function send(role, action) {
  return hosted ? cloud(role, action) : request("/api/live", { role, action });
}
