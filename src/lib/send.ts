import { fetch as nativeFetch } from "@tauri-apps/plugin-http";
import type { RequestDraft, ResponseData } from "../state/store";

const USE_PROXY = true; // flip to true to try the cloud path
const PROXY_URL = "http://localhost:7071/api/proxy"; // later: your Azure URL

function kvToHeaders(headers: { key: string; value: string }[]) {
    const h: Record<string, string> = {};
    for (const r of headers) if (r.key) h[r.key] = r.value;
    return h;
}
  

export async function sendNativeHttp(draft: RequestDraft): Promise<ResponseData> {
  const start = performance.now();

  const headers: Record<string, string> = {};
  for (const h of draft.headers) if (h.key) headers[h.key] = h.value;

  const method = draft.method || "GET";
  const options: any = { method, headers };

  if (method === "POST" && draft.body) {
    options.body = draft.body; // set Content-Type via headers
  }

  const res = await nativeFetch(draft.url, options);
  const bodyText = await res.text();
  const millis = Math.round(performance.now() - start);
  const size = new TextEncoder().encode(bodyText).length;

  const headersObj: Record<string, string> = {};
  for (const [k, v] of Object.entries(res.headers || {})) {
    headersObj[k.toLowerCase()] = String(v);
  }

  return {
    status: res.status,
    statusText: res.statusText || "",
    millis,
    size,
    headers: headersObj,
    bodyText,
  };
}

export async function sendViaProxy(draft: RequestDraft): Promise<ResponseData> {
    const start = performance.now();
    const res = await nativeFetch(PROXY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        method: draft.method,
        url: draft.url,
        headers: kvToHeaders(draft.headers),
        body: draft.method === "POST" ? draft.body : undefined,
      }),
    });
    const bodyText = await res.text();
    return {
      status: res.status,
      statusText: res.statusText || "",
      millis: Math.round(performance.now() - start),
      size: new TextEncoder().encode(bodyText).length,
      headers: Object.fromEntries((res as any).headers ? Object.entries((res as any).headers) : []),
      bodyText,
    };
}

export async function send_via_proxy(draft: RequestDraft) {
    return USE_PROXY ? sendViaProxy(draft) : sendNativeHttp(draft);
}
  

