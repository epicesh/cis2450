import React, { useState } from "react";
import { DndContext, closestCenter } from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  arrayMove,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { crew } from "./show";
function Row({ q, items, setItems }) {
  const drag = useSortable({ id: q.id });
  const edit = (key, value) =>
    setItems(items.map((c) => (c.id === q.id ? { ...c, [key]: value } : c)));
  return (
    <fieldset
      ref={drag.setNodeRef}
      style={{
        transform: CSS.Transform.toString(drag.transform),
        transition: drag.transition,
      }}
    >
      <legend>{q.code}</legend>
      <button
        className="handle"
        {...drag.attributes}
        {...drag.listeners}
        aria-label={"Drag " + q.code}
      >
        ⠿ Move
      </button>
      {["code", "name", "trigger"].map((key) => (
        <label key={key}>
          {key}
          <input value={q[key]} onChange={(e) => edit(key, e.target.value)} />
        </label>
      ))}
      <label>
        Operator
        <select value={q.owner} onChange={(e) => edit("owner", e.target.value)}>
          {Object.entries(crew).map(([id, p]) => (
            <option key={id} value={id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Depends on
        <select
          value={q.after || ""}
          onChange={(e) => edit("after", e.target.value)}
        >
          <option value="">Scene start</option>
          {items
            .filter((c) => c.id !== q.id)
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.code}
              </option>
            ))}
        </select>
      </label>
      <button
        onClick={() =>
          setItems(
            items
              .filter((c) => c.id !== q.id)
              .map((c) => (c.after === q.id ? { ...c, after: "" } : c)),
          )
        }
      >
        Remove
      </button>
    </fieldset>
  );
}
export default function Editor({ show, act, close }) {
  const [items, setItems] = useState(show.cues),
    [revision] = useState(show.controlRevision ?? show.revision);
  return (
    <section className="card">
      <h2>Edit cueboard</h2>
      <p>
        Drag cues into order. Each dependency must come earlier in the sequence.
        Save changes to update every device.
      </p>
      <DndContext
        collisionDetection={closestCenter}
        onDragEnd={({ active, over }) => {
          if (over)
            setItems(
              arrayMove(
                items,
                items.findIndex((c) => c.id === active.id),
                items.findIndex((c) => c.id === over.id),
              ),
            );
        }}
      >
        <SortableContext
          items={items.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          {items.map((q) => (
            <Row key={q.id} {...{ q, items, setItems }} />
          ))}
        </SortableContext>
      </DndContext>
      <div className="actions">
        <button
          onClick={() =>
            setItems([
              ...items,
              {
                id: "cue-" + Date.now(),
                name: "New cue",
                code:
                  "SQ " +
                  (1 +
                    Math.max(
                      0,
                      ...items.map((q) =>
                        Number(/^SQ (\d+)$/.exec(q.code)?.[1] || 0),
                      ),
                    )),
                trigger: "Manager calls GO",
                owner: "tom",
                after: "",
              },
            ])
          }
        >
          Add cue
        </button>
        <button onClick={close}>Cancel</button>
        <button
          className="primary"
          onClick={async () => {
            if (await act("edit", { cues: items, revision })) close();
          }}
        >
          Save changes
        </button>
      </div>
    </section>
  );
}
