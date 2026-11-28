import React, { useState } from "react";
import { crew } from "./show";
import { enterGuest, leaveGuest } from "./sync";

const roles = [
  ["manager", "Stage manager", "Call the show"],
  ...Object.entries(crew).map(([id, p]) => [id, p.name, p.department]),
];
export default function GuestEntry({ children }) {
  const [role, setRole] = useState(null),
    [choice, choose] = useState("manager"),
    [busy, wait] = useState(false),
    [error, report] = useState("");
  async function join() {
    wait(true);
    report("");
    try {
      await enterGuest(choice);
      setRole(choice);
    } catch {
      report(
        "Could not connect to rehearsal. Check your connection and try again.",
      );
    } finally {
      wait(false);
    }
  }
  async function leave() {
    await leaveGuest();
    setRole(null);
  }
  if (role) return children(role, leave);
  return (
    <div className="callhouse">
      <header>
        <div className="brand">
          <b>✦</b> stagehand <span>Show control</span>
        </div>
      </header>
      <main className="callsheet">
        <section className="playbill">
          <div className="rig" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className="playcopy">
            <span className="kicker">Rehearsal call sheet</span>
            <h1>
              Romeo <em>&amp;</em>
              <br /> Juliet
            </h1>
            <p>Act 2 · Scene 4</p>
          </div>
          <div className="billfoot">
            3 cues <span> / </span> Lights · Sound · Deck
          </div>
        </section>
        <section className="positions">
          <span className="kicker">Guest entry</span>
          <h2>Choose your position</h2>
          <p>Join the same live rehearsal from each device.</p>
          <fieldset className="rolelist">
            <legend>Rehearsal position</legend>
            {roles.map(([id, name, job]) => (
              <label key={id} className={choice === id ? "picked" : ""}>
                <input
                  type="radio"
                  name="position"
                  checked={choice === id}
                  onChange={() => choose(id)}
                  value={id}
                />
                <span className="rolecode" aria-hidden="true">
                  {{ manager: "SM", bob: "LX", tom: "SQ", maya: "FLY" }[id]}
                </span>
                <span>
                  <strong>{name}</strong>
                  <small>{job}</small>
                </span>
              </label>
            ))}
          </fieldset>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button className="primary wide" onClick={join} disabled={busy}>
            {busy ? "Connecting…" : "Join rehearsal as guest"}
          </button>
        </section>
      </main>
    </div>
  );
}
