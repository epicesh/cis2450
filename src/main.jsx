import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import { listen, send, hosted, logout } from "./sync";
import { crew, current } from "./show";
import Editor from "./Editor";
import "./style.css";
const scene = "Act 2 · Scene 4";
function Pill({ children, tone = "" }) {
  return <span className={"pill " + tone}>{children}</span>;
}
const Dependencies = React.lazy(() => import("./Dependencies"));
import Account from "./Account";
function App({ assigned }) {
  const [s, update] = useState(null),
    [status, setStatus] = useState("Connecting"),
    [error, err] = useState(""),
    [role, setRole] = useState(assigned || sessionStorage.role || "manager"),
    [page, view] = useState("Live cueboard"),
    [edit, editing] = useState(false),
    [selected, select] = useState(""),
    [busy, setBusy] = useState(false);
  function receive(next) {
    if (next)
      update((previous) =>
        !previous || previous.revision <= next.revision ? next : previous,
      );
  }
  useEffect(() => {
    return listen(receive, setStatus);
  }, []);
  function switchRole(id) {
    setRole(id);
    sessionStorage.role = id;
    view("Live cueboard");
    editing(false);
    err("");
  }
  async function act(type, data = {}) {
    if (busy || status !== "Connected") return false;
    setBusy(true);
    err("");
    try {
      const response = await send(role, {
        type,
        revision: s.controlRevision ?? s.revision,
        ...data,
      });
      receive(response.show);
      return true;
    } catch (e) {
      err(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  const [graph, setGraph] = useState(false);
  const manager = role === "manager",
    c = s && current(s),
    q = s?.cues.find((x) => x.owner === role && !s.results?.[x.id]),
    alert = s?.alerts?.[role];
  const ready = (id) => !!s?.ready?.[id],
    next = (id) => s.cues.find((x) => x.owner === id && !s.results?.[x.id]);
  const waiting = s ? Object.keys(crew).filter((id) => next(id)) : [],
    count = waiting.filter((id) => ready(next(id).id)).length;
  const pages = manager
    ? ["Live cueboard", "Crew readiness"]
    : ["Operator", "Watch glance"];
  const active = manager ? page : page === "Watch glance" ? page : "Operator";
  function roster() {
    return (
      <div>
        {Object.entries(crew).map(([id, p]) => {
          const n = next(id),
            a = s.alerts?.[id];
          return (
            <div className="person" key={id}>
              <i>{p.name[0]}</i>
              <div>
                <strong>
                  {p.name} · {p.department}
                </strong>
                <small>
                  {n ? n.code + " · " + n.name : "Sequence complete"}
                </small>
                {a && (
                  <small className={a.ack ? "acknowledged" : "pending"}>
                    {a.ack ? "Alert acknowledged" : "Alert awaiting tap"}
                  </small>
                )}
              </div>
              <Pill tone={!n || ready(n.id) ? "green" : "amber"}>
                {!n ? "Done" : ready(n.id) ? "Ready" : "Standby"}
              </Pill>
            </div>
          );
        })}
      </div>
    );
  }
  function command(type, label, primary = false) {
    return (
      <button
        disabled={
          !c || busy || status !== "Connected" || (type === "go" && s.held)
        }
        className={primary ? "primary" : ""}
        onClick={() => act(type)}
      >
        {label}
      </button>
    );
  }
  function readyButton() {
    return (
      <button
        className="primary wide"
        disabled={!q || ready(q.id) || busy || status !== "Connected"}
        onClick={() => act("ready", { id: q.id })}
      >
        {q && ready(q.id)
          ? "✓ Ready sent"
          : active === "Watch glance"
            ? "Tap · Ready"
            : "✓ Ready"}
      </button>
    );
  }
  return (
    <>
      <header>
        <div className="brand">
          <b>✦</b> stagehand <span>Show control</span>
        </div>
        <div className="headright">
          <span className="live">
            <em /> Live rehearsal
          </span>
          {hosted ? (
            <button onClick={logout}>
              {crew[role]?.name || "Stage manager"} · Sign out
            </button>
          ) : (
            <select
              aria-label="Role on this device"
              value={role}
              onChange={(e) => switchRole(e.target.value)}
            >
              <option value="manager">Stage manager</option>
              {Object.entries(crew).map(([id, p]) => (
                <option key={id} value={id}>
                  {p.name} · {p.department}
                </option>
              ))}
            </select>
          )}
        </div>
      </header>
      <div className="layout">
        <aside>
          <label>Tonight</label>
          <div className="scene">
            <strong>{scene}</strong>
            <small>Romeo &amp; Juliet · rehearsal</small>
          </div>
          <label>Workspace</label>
          <nav>
            {pages.map((p, i) => (
              <button
                key={p}
                className={p === active ? "chosen" : ""}
                onClick={() => {
                  view(p);
                  editing(false);
                }}
              >
                <span>{i ? "◉" : "▤"}</span>
                {p}
              </button>
            ))}
          </nav>
          <div className="connection">
            <em />
            {status}
          </div>
        </aside>
        <main>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          {!s ? (
            <h2>{status}…</h2>
          ) : (
            <>
              <div className="title">
                <div>
                  <label>{active}</label>
                  <h1>
                    {active === "Live cueboard"
                      ? scene
                      : active === "Operator"
                        ? "Hi, " + crew[role].name
                        : active === "Watch glance"
                          ? crew[role].department
                          : active}
                  </h1>
                  <small>
                    {manager
                      ? "Tonight’s sequence · " +
                        s.cues.length +
                        " cues · 3 departments"
                      : scene + " · Live rehearsal"}
                  </small>
                </div>
                {manager && !edit && (
                  <div className="actions">
                    {command("hold", s.held ? "▶ Resume" : "Ⅱ Hold")}
                    {command("go", "▶ Send GO", true)}
                  </div>
                )}
              </div>
              {s.held && (
                <p className="warning" role="status">
                  Show on HOLD · Wait for the stage manager.
                </p>
              )}
              {edit ? (
                <Editor show={s} act={act} close={() => editing(false)} />
              ) : active === "Live cueboard" ? (
                <>
                  <div className="sectionhead">
                    <label>Sequence</label>
                    <button
                      className="link"
                      disabled={busy || status !== "Connected"}
                      onClick={() => editing(true)}
                    >
                      Edit sequence
                    </button>
                  </div>
                  <div className="sequence">
                    {s.cues.map((x) => (
                      <button
                        key={x.id}
                        className={"stop " + (c?.id === x.id ? "now" : "")}
                        onClick={() => select(x.id)}
                      >
                        <i>
                          {s.results?.[x.id] === "Done"
                            ? "✓"
                            : s.results?.[x.id] === "Skipped"
                              ? "×"
                              : c?.id === x.id
                                ? "●"
                                : "○"}
                        </i>
                        <strong>
                          {x.code} · {x.name}
                        </strong>
                        <small>
                          {crew[x.owner].name} ·{" "}
                          {s.results?.[x.id] ||
                            (c?.id === x.id ? "Up next" : "Upcoming")}
                        </small>
                      </button>
                    ))}
                  </div>
                  <div className="grid">
                    <section className="card feature">
                      <div className="sectionhead">
                        <label>
                          {selected ? "Selected cue" : "Up next"} ·{" "}
                          {crew[
                            (s.cues.find((x) => x.id === selected) || c)?.owner
                          ]?.department || "Scene"}
                        </label>
                        {selected ? (
                          <button className="link" onClick={() => select("")}>
                            Back to live
                          </button>
                        ) : (
                          <Pill tone="amber">{c ? "Standby" : "Done"}</Pill>
                        )}
                      </div>
                      {(() => {
                        const x = s.cues.find((x) => x.id === selected) || c;
                        return x ? (
                          <>
                            <h2>{x.code}</h2>
                            <h3>{x.name}</h3>
                            <small>
                              Controlled by {crew[x.owner].name} ·{" "}
                              {crew[x.owner].department}
                            </small>
                            <div className="trigger">
                              <label>Waiting for</label>
                              <strong>{x.trigger}</strong>
                              {s.flags?.[x.id] && (
                                <p className="warning">{s.flags[x.id]}</p>
                              )}
                              <small>
                                Depends on{" "}
                                {s.cues.find((n) => n.id === x.after)?.name ||
                                  "scene start"}
                              </small>
                            </div>
                          </>
                        ) : (
                          <h2>Scene complete</h2>
                        );
                      })()}
                    </section>
                    <section className="card">
                      <div className="sectionhead">
                        <label>Crew check-in</label>
                        <button
                          className="link"
                          onClick={() => view("Crew readiness")}
                        >
                          View all ›
                        </button>
                      </div>
                      {roster()}
                    </section>
                  </div>
                  <section className="bar">
                    <div>
                      <label>Last call</label>
                      <strong aria-live="polite">{s.last}</strong>
                    </div>
                    {command("skip", "Skip cue")}
                  </section>
                  <div className="footer">
                    <button className="link" onClick={() => setGraph(!graph)}>
                      {graph ? "Close dependencies" : "Inspect dependencies"}
                    </button>
                    <button
                      className="link"
                      onClick={() => {
                        if (
                          window.confirm(
                            "Restore the original scene for every connected device?",
                          )
                        ) {
                          select("");
                          act("reset");
                        }
                      }}
                    >
                      Reset show
                    </button>
                  </div>
                  {graph && (
                    <React.Suspense fallback={<p>Opening dependencies…</p>}>
                      <Dependencies show={s} act={act} />
                    </React.Suspense>
                  )}
                </>
              ) : active === "Crew readiness" ? (
                <section className="card readiness">
                  <label>Live check-in</label>
                  <h2>
                    {count} of {waiting.length} ready
                  </h2>
                  <progress value={count} max={waiting.length || 1} />
                  {roster()}
                  <div className="trigger">
                    <label>Last call</label>
                    <strong>{s.last}</strong>
                  </div>
                </section>
              ) : (
                <section
                  className={
                    active === "Watch glance" ? "watch" : "card operator"
                  }
                >
                  <label>
                    {crew[role].department} · {crew[role].name}
                  </label>
                  <div>
                    <Pill tone={q && ready(q.id) ? "green" : "amber"}>
                      {q ? (ready(q.id) ? "Ready" : "Standby") : "Done"}
                    </Pill>
                  </div>
                  <h2>{q?.code || "All clear"}</h2>
                  <h3>{q?.name || "Sequence complete"}</h3>
                  {q && (
                    <div className="trigger">
                      <label>Waiting for</label>
                      <strong>{q.trigger}</strong>
                      {s.flags?.[q.id] && (
                        <p className="warning">{s.flags[q.id]}</p>
                      )}
                    </div>
                  )}
                  {readyButton()}
                  <small aria-live="polite">{s.last}</small>
                </section>
              )}
              {manager && s.impact?.owners?.length > 0 && (
                <section className="bar warning">
                  <div>
                    <label>Affected crew</label>
                    <strong>
                      {s.impact.owners.map((id) => crew[id].name).join(", ")} ·{" "}
                      {s.impact.message}
                    </strong>
                  </div>
                  <button onClick={() => act("notify")}>
                    Notify affected crew
                  </button>
                </section>
              )}
              {!manager && alert && !alert.ack && (
                <div
                  role="alertdialog"
                  aria-label="Recovery alert"
                  className="overlay"
                >
                  <section className="card">
                    <label>Recovery alert · Stage manager</label>
                    <h2>{alert.message}</h2>
                    <p>Your sequence has changed. Check your next cue.</p>
                    <button
                      className="primary"
                      onClick={() => act("ack", { key: alert.key })}
                    >
                      Got it
                    </button>
                  </section>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </>
  );
}
createRoot(document.getElementById("root")).render(
  hosted ? <Account>{(role) => <App assigned={role} />}</Account> : <App />,
);
