import React, { useState, useEffect } from "react";
import { observeAccount, assignedRole, join, login, logout } from "./sync";
import { crew } from "./show";
export default function Account({ children }) {
  const [user, setUser] = useState(undefined),
    [role, setRole] = useState(undefined),
    [choice, choose] = useState("tom"),
    [error, err] = useState(""),
    [create, mode] = useState(false),
    [busy, wait] = useState(false);
  useEffect(
    () =>
      observeAccount((u) => {
        setUser(u);
        setRole(undefined);
      }),
    [],
  );
  useEffect(() => {
    let active = true;
    if (user)
      assignedRole(user.uid)
        .then((r) => {
          if (active) setRole(r);
        })
        .catch((e) => {
          if (active) err(e.message);
        });
    return () => {
      active = false;
    };
  }, [user]);
  if (user && role) return children(role);
  async function submit(event) {
    event.preventDefault();
    wait(true);
    err("");
    try {
      if (user) setRole(await join(choice));
      else {
        const form = new FormData(event.target);
        await login(form.get("email"), form.get("password"), create);
      }
    } catch (e) {
      err(e.message);
    } finally {
      wait(false);
    }
  }
  return (
    <main className="login">
      <section className="card">
        <label>Stagehand / Show control</label>
        <h1>
          {user ? "Join rehearsal" : create ? "Create account" : "Crew sign-in"}
        </h1>
        {error && <p role="alert">{error}</p>}
        {user === undefined || (user && role === undefined) ? (
          <p>Connecting…</p>
        ) : (
          <form onSubmit={submit}>
            {user ? (
              <label>
                Assigned role
                <select value={choice} onChange={(e) => choose(e.target.value)}>
                  <option value="manager">Stage manager</option>
                  {Object.entries(crew).map(([id, p]) => (
                    <option key={id} value={id}>
                      {p.name} · {p.department}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <>
                <label>
                  Email
                  <input
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                  />
                </label>
                <label>
                  Password
                  <input
                    name="password"
                    type="password"
                    required
                    minLength={6}
                    autoComplete={create ? "new-password" : "current-password"}
                  />
                </label>
              </>
            )}
            <button className="primary" disabled={busy}>
              {user ? "Join show" : create ? "Create account" : "Sign in"}
            </button>
          </form>
        )}
        {user ? (
          <button className="link" onClick={logout}>
            Sign out
          </button>
        ) : (
          <button className="link" onClick={() => mode(!create)}>
            {create ? "Use existing account" : "Create an account"}
          </button>
        )}
      </section>
    </main>
  );
}
