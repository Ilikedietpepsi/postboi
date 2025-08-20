import React from "react";
import type { KV } from "../state/store";

export function KeyValueEditor({
  rows, onChange, title,
}: { rows: KV[]; onChange: (rows: KV[]) => void; title: string }) {
  const update = (i: number, k: Partial<KV>) => {
    const copy = [...rows];
    copy[i] = { ...copy[i], ...k };
    onChange(copy);
  };
  const add = () => onChange([...rows, { key: "", value: "" }]);
  const remove = (i: number) => onChange(rows.filter((_, idx) => idx !== i));

  return (
    <div style={{ padding: 8 }}>
      <div style={{ fontWeight: 600, marginBottom: 6 }}>{title}</div>
      {rows.map((r, i) => (
        <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
          <input placeholder="Key" value={r.key}
            onChange={e => update(i, { key: e.target.value })} style={{ flex: 1 }}/>
          <input placeholder="Value" value={r.value}
            onChange={e => update(i, { value: e.target.value })} style={{ flex: 1 }}/>
          <button onClick={() => remove(i)}>–</button>
        </div>
      ))}
      <button onClick={add}>+ Add</button>
    </div>
  );
}
