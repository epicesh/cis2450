export const crew = {
  bob: { name: "Bob", department: "Lights" },
  tom: { name: "Tom", department: "Sound" },
  maya: { name: "Maya", department: "Deck" },
};
export function initialShow() {
  return {
    cues: [
      {
        id: "amber",
        code: "LX 11",
        name: "Amber lights",
        owner: "bob",
        trigger: "Romeo enters",
        after: "",
      },
      {
        id: "wind",
        code: "SQ 6",
        name: "Wind",
        owner: "tom",
        trigger: "Window opens",
        after: "amber",
      },
      {
        id: "blackout",
        code: "LX 12",
        name: "Blackout",
        owner: "bob",
        trigger: "Juliet finishes the line",
        after: "wind",
      },
      {
        id: "slam",
        code: "SQ 7",
        name: "Door slam",
        owner: "tom",
        trigger: "Actor exits · line 42",
        after: "blackout",
      },
      {
        id: "hands",
        code: "FLY 2",
        name: "All hands",
        owner: "maya",
        trigger: "Door clears the stage",
        after: "slam",
      },
    ],
    flags: {},
    results: { amber: "Done", wind: "Done", blackout: "Done" },
    ready: {},
    held: false,
    alerts: {},
    impact: null,
    last: "Standing by for SQ 7",
    revision: 0,
    controlRevision: 0,
  };
}
export const current = (s) => s.cues.find((c) => !s.results?.[c.id]);
export function affected(cues, id) {
  const ids = new Set([id]);
  for (let i = 0; i < cues.length; i++)
    for (const c of cues) if (ids.has(c.after)) ids.add(c.id);
  return cues.filter((c) => ids.has(c.id));
}
export function change(state, action, role) {
  const s = structuredClone(state),
    c =
      action.type === "skip" && action.id
        ? s.cues.find((q) => q.id === action.id && !s.results?.[q.id])
        : current(s);
  s.flags ??= {};
  s.results ??= {};
  s.ready ??= {};
  s.alerts ??= {};
  if (action.type === "ready") {
    const next = s.cues.find((q) => q.owner === role && !s.results[q.id]);
    if (!next || next.id !== action.id)
      throw Error("The cue changed. Check your next cue.");
    s.ready[next.id] = true;
  } else if (action.type === "ack") {
    if (s.alerts[role]?.key === action.key) s.alerts[role].ack = true;
  } else {
    if (role !== "manager") throw Error("Stage manager control");
    if (action.revision !== (s.controlRevision ?? s.revision))
      throw Error("The show changed. Review and try again.");
    s.controlRevision = (s.controlRevision ?? s.revision) + 1;
    if (action.type === "reset")
      return {
        ...initialShow(),
        revision: s.revision + 1,
        controlRevision: s.controlRevision,
      };
    if (action.type === "edit") {
      const qs = action.cues;
      if (!Array.isArray(qs) || !qs.length || qs.length > 100)
        throw Error("Use 1–100 cues.");
      const seen = new Set();
      for (const q of qs) {
        if (
          !/^[\w-]+$/.test(q.id) ||
          seen.has(q.id) ||
          !Object.hasOwn(crew, q.owner) ||
          ![q.code, q.name, q.trigger].every(
            (v) => typeof v === "string" && v.trim(),
          ) ||
          (q.after && !seen.has(q.after))
        )
          throw Error(
            "Each cue needs a name, code, trigger, operator and an earlier dependency.",
          );
        seen.add(q.id);
      }
      const changed = qs.filter((q) => {
        const old = s.cues.find((o) => o.id === q.id);
        return (
          !old ||
          ["name", "code", "owner", "after", "trigger"].some(
            (key) => q[key] !== old[key],
          )
        );
      });
      const impacted = qs.filter((q) =>
        changed.some((x) => affected(qs, x.id).some((y) => y.id === q.id)),
      );
      const removed = s.cues.filter((q) => !seen.has(q.id));
      const oldOwners = s.cues
        .filter((q) =>
          [...changed, ...removed].some((x) =>
            affected(s.cues, x.id).some((y) => y.id === q.id),
          ),
        )
        .map((q) => q.owner);
      for (const q of [...impacted, ...removed]) {
        delete s.ready[q.id];
        delete s.flags[q.id];
      }

      s.results = Object.fromEntries(
        Object.entries(s.results).filter(([id]) => seen.has(id)),
      );
      s.cues = qs;
      s.last = "Cueboard updated";
      s.impact = {
        message:
          s.last +
          " · " +
          [...changed, ...removed].map((q) => q.code).join(", "),
        owners: [...new Set([...oldOwners, ...impacted.map((q) => q.owner)])],
      };
    } else if (action.type === "notify") {
      for (const owner of s.impact?.owners || [])
        s.alerts[owner] = {
          message: s.impact.message,
          key: String(s.revision),
          ack: false,
        };
      s.impact = null;
    } else {
      if (!c || !["hold", "go", "skip"].includes(action.type))
        throw Error("No active cue.");
      if (action.type === "hold") {
        s.held = !s.held;
        s.last = (s.held ? "HOLD · " : "Resumed · ") + c.name;
      } else {
        if (action.type === "go" && s.held)
          throw Error("Resume the show before GO.");
        if (action.type === "skip") {
          for (const q of affected(s.cues, c.id).filter(
            (q) => q.id !== c.id && !s.results[q.id],
          )) {
            s.flags[q.id] = "Review trigger · " + c.code + " was skipped";
            delete s.ready[q.id];
          }
        }
        delete s.flags[c.id];
        s.results[c.id] = action.type === "go" ? "Done" : "Skipped";
        if (c.id === current(state)?.id) s.held = false;
        s.last =
          (action.type === "go" ? "GO · " : "Skipped · ") +
          c.code +
          " · " +
          c.name;
      }
      s.impact =
        action.type === "skip" || s.held
          ? {
              message: s.last,
              owners: [...new Set(affected(s.cues, c.id).map((q) => q.owner))],
            }
          : null;
    }
  }
  s.revision++;
  return s;
}
