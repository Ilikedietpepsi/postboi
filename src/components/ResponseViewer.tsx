import React from "react";
import type { ResponseData } from "../state/store";

export function ResponseViewer({ res }: { res: ResponseData | null }) {
  if (!res) return <div style={{ color: "#666" }}>No response yet.</div>;

  const isJson = (res.headers["content-type"] || "").includes("application/json");
  let pretty = res.bodyText;
  if (isJson) {
    try { pretty = JSON.stringify(JSON.parse(res.bodyText), null, 2); } catch {}
  }

  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <span style={{
          padding: "2px 8px", borderRadius: 6,
          color: "white", background: res.status < 400 ? "#16a34a" : "#dc2626"
        }}>
          {res.status} {res.statusText}
        </span>
        <span>{res.millis} ms</span>
        <span>{res.size} B</span>
      </div>

      <details open style={{ marginTop: 8 }}>
        <summary>Headers</summary>
        <pre style={{ background: "#f8fafc", padding: 8, border: "1px solid #e5e7eb", borderRadius: 6, overflow: "auto" }}>
{Object.entries(res.headers).map(([k,v]) => `${k}: ${v}`).join("\n")}
        </pre>
      </details>

      <details open style={{ marginTop: 8 }}>
        <summary>Body</summary>
        <pre style={{ background: "#f8fafc", padding: 8, border: "1px solid #e5e7eb", borderRadius: 6, overflow: "auto", maxHeight: 320 }}>
{pretty}
        </pre>
      </details>
    </div>
  );
}
