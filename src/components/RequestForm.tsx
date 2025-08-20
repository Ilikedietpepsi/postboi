import React, { useState } from "react";
import { useStore } from "../state/store";
import { KeyValueEditor } from "./KeyValueEditor";
import { ResponseViewer } from "./ResponseViewer";
//import { sendNativeHttp } from "../lib/send";
import { send_via_proxy } from "../lib/send";

export default function RequestForm() {
  const { draft, setDraft, pushHistory } = useStore();
  const [res, setRes] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const send = async () => {
    setBusy(true);
    try {
      const response = await send_via_proxy(draft);
      setRes(response);
      pushHistory(draft, response);
    } catch (e: any) {
      setRes({ status: 0, statusText: "Network error", millis: 0, size: 0, headers:{}, bodyText:String(e) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: "flex", gap: 8 }}>
        <select value={draft.method} onChange={e => setDraft({ method: e.target.value as any })}>
          <option>GET</option>
          <option>POST</option>
        </select>
        <input
          placeholder="https://api.example.com/..."
          value={draft.url}
          onChange={e=> setDraft({ url: e.target.value })}
          style={{ flex: 1 }}
        />
        <button onClick={send} disabled={busy || !draft.url}>
          {busy ? "Sending..." : "Send"}
        </button>
      </div>

      <KeyValueEditor
        title="Headers"
        rows={draft.headers}
        onChange={(rows) => setDraft({ headers: rows })}
      />

      {draft.method === "POST" && (
        <div style={{ padding: 8 }}>
          <div style={{ fontWeight: 600, marginBottom: 6 }}>Body (raw)</div>
          <textarea
            value={draft.body}
            onChange={e => setDraft({ body: e.target.value })}
            style={{ width: "100%", height: 160 }}
          />
          <div style={{ fontSize: 12, color: "#555", marginTop: 4 }}>
            Tip: set <code>Content-Type</code> in headers (e.g., <code>application/json</code>).
          </div>
        </div>
      )}

      <ResponseViewer res={res}/>
    </div>
  );
}
