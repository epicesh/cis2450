import React, { useState } from "react";
import { ReactFlow, Background, Controls } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { affected, crew, current } from "./show";
export default function Dependencies({ show, act }) {
  const [id, select] = useState(current(show)?.id || show.cues[0].id);
  const cue = show.cues.find((c) => c.id === id) || show.cues[0];
  const impact = affected(show.cues, cue.id);
  const nodes = show.cues.map((c, i) => ({
    id: c.id,
    position: { x: i * 200, y: (i % 2) * 55 },
    data: { label: c.code + " · " + c.name },
    style: {
      borderColor: c.id === cue.id ? "#315fd5" : "#b8c7da",
      background:
        show.results?.[c.id] === "Skipped"
          ? "#ffe5df"
          : show.flags?.[c.id]
            ? "#fff1cd"
            : show.results?.[c.id] === "Done"
              ? "#e2f5ed"
              : "#fff",
    },
  }));
  const edges = show.cues
    .filter((c) => c.after)
    .map((c) => ({ id: c.id + "-dependency", source: c.after, target: c.id }));
  return (
    <section className="card">
      <label>Recovery · Dependencies</label>
      <h3>
        {cue.code} · {cue.name}
      </h3>
      <div style={{ height: 240 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          fitView
          nodesDraggable={false}
          nodesConnectable={false}
          onNodeClick={(_, node) => select(node.id)}
        >
          <Background />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
      <label>Selected cue</label>
      <select
        aria-label="Inspect dependency"
        value={cue.id}
        onChange={(e) => select(e.target.value)}
      >
        {show.cues.map((c) => (
          <option key={c.id} value={c.id}>
            {c.code} · {c.name}
          </option>
        ))}
      </select>
      <p>
        Depends on{" "}
        {show.cues.find((c) => c.id === cue.after)?.name || "scene start"}.
        Affected crew:{" "}
        {[...new Set(impact.map((c) => crew[c.owner].name))].join(", ")}.
      </p>
      <button
        disabled={!!show.results?.[cue.id]}
        onClick={() => act("skip", { id: cue.id })}
      >
        Skip selected cue
      </button>
    </section>
  );
}
