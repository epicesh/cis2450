import test from "node:test";
import assert from "node:assert/strict";
import { initialShow, change, current } from "../src/show.js";
test("rehearsal: ready, hold, resume, skip, targeted alert, acknowledgement, GO, reset", () => {
  let s = initialShow();
  function run(type, role = "manager", data = {}) {
    s = change(
      s,
      { type, revision: s.controlRevision ?? s.revision, ...data },
      role,
    );
  }
  run("go");
  run("ready", "tom", { id: "slam" });
  assert.equal(s.ready.slam, true);
  run("hold");
  assert.throws(() => run("go"));
  run("hold");
  run("skip");
  assert.equal(current(s).id, "hands");
  run("notify");
  assert.deepEqual(Object.keys(s.alerts).sort(), ["maya", "tom"]);
  run("ack", "maya", { key: s.alerts.maya.key });
  assert.equal(s.alerts.maya.ack, true);
  assert.throws(() => run("go", "bob"));
  run("go");
  assert.equal(current(s), undefined);
  run("reset");
  assert.equal(current(s).id, "blackout");
});
test("rejects stale commands and changes to the fixed demo sequence", () => {
  const s = initialShow();
  assert.throws(() => change(s, { type: "go", revision: 8 }, "manager"));
  assert.throws(() =>
    change(
      s,
      { type: "edit", revision: 0, cues: s.cues.toReversed() },
      "manager",
    ),
  );
});
test("crew acknowledgements do not invalidate a manager call", () => {
  const s = change(initialShow(), { type: "ready", id: "slam" }, "tom");
  const next = change(s, { type: "go", revision: 0 }, "manager");
  assert.equal(current(next).id, "slam");
  assert.throws(() => change(next, { type: "go", revision: 0 }, "manager"));
});
