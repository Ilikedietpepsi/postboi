import { create } from "zustand";

export type KV = { key: string; value: string };
export type Method = "GET" | "POST";

export interface RequestDraft {
  method: Method;
  url: string;
  headers: KV[];
  body?: string;
}

export interface ResponseData {
  status: number;
  statusText: string;
  millis: number;
  size: number;
  headers: Record<string, string>;
  bodyText: string;
}

interface Store {
  draft: RequestDraft;
  history: { req: RequestDraft; res: ResponseData }[];
  setDraft: (d: Partial<RequestDraft>) => void;
  pushHistory: (req: RequestDraft, res: ResponseData) => void;
}

export const useStore = create<Store>((set, get) => ({
  draft: { method: "GET", url: "", headers: [], body: "" },
  history: [],
  setDraft: (d) => set((s) => ({ draft: { ...s.draft, ...d } })),
  pushHistory: (req, res) => {
    const next = [{ req, res }, ...get().history].slice(0, 50);
    set({ history: next });
  },
}));
