import { useSyncExternalStore } from "react";
import type { AuditLog, DBShape, Notification, Settings } from "./types";
import { nowISO, uid } from "./util";

/**
 * Lớp lưu trữ CareerID.
 * Bản triển khai này dùng localStorage (dữ liệu có cấu trúc) + IndexedDB (tệp minh chứng)
 * để toàn bộ nền tảng chạy thật trên hosting tĩnh (GitHub Pages) mà không cần máy chủ.
 * Mọi thao tác đi qua API `db.*` nên có thể thay bằng REST/.NET API mà không đổi giao diện.
 */

const PREFIX = "careerid.v2.";
type Key = keyof DBShape;
const COLLECTIONS: Key[] = [
  "users", "profiles", "activities", "evidence", "skills", "cvs", "letters", "shares", "orders",
  "services", "orgs", "programs", "notifications", "audit", "articles", "faqs", "messages", "settings", "meta",
];

export const defaultSettings = (): Settings => ({
  siteName: "CareerID",
  prices: { plus: 99000, cvSupport: 249000, program: 7900000 },
  bank: { bankName: "", account: "", holder: "" },
  contactEmail: "",
  announcement: {
    enabled: true,
    text: "CareerID 2.0 — Chương trình dùng thử 90 ngày tại Trường Đại học Nghệ An bắt đầu từ 01/2027.",
    tone: "brand",
  },
  registrationOpen: true,
  maintenance: false,
  storage: { basicMB: 100, plusMB: 2048 },
  basicCvLimit: 1,
  templates: {},
  updatedAt: nowISO(),
});

const empty = (): DBShape => ({
  users: [], profiles: [], activities: [], evidence: [], skills: [], cvs: [], letters: [], shares: [],
  orders: [], services: [], orgs: [], programs: [], notifications: [], audit: [], articles: [], faqs: [],
  messages: [], settings: defaultSettings(), meta: { version: 2 },
});

let state: DBShape = empty();
let version = 0;
let loaded = false;
const listeners = new Set<() => void>();
const dirty = new Set<Key>();
let flushScheduled = false;
let quotaHandler: ((e: unknown) => void) | null = null;

function readKey<K extends Key>(k: K): DBShape[K] | undefined {
  try {
    const raw = localStorage.getItem(PREFIX + k);
    return raw ? (JSON.parse(raw) as DBShape[K]) : undefined;
  } catch {
    return undefined;
  }
}

export function loadDB() {
  if (loaded) return;
  const base = empty();
  for (const k of COLLECTIONS) {
    const v = readKey(k);
    if (v !== undefined) (base as any)[k] = v;
  }
  base.settings = { ...defaultSettings(), ...base.settings };
  state = base;
  loaded = true;
  window.addEventListener("storage", (e) => {
    if (!e.key || !e.key.startsWith(PREFIX)) return;
    const k = e.key.slice(PREFIX.length) as Key;
    if (!COLLECTIONS.includes(k)) return;
    const v = readKey(k);
    state = { ...state, [k]: v ?? empty()[k] };
    emit();
  });
}

export function hasData() {
  return state.users.length > 0;
}

function flush() {
  flushScheduled = false;
  for (const k of dirty) {
    try {
      localStorage.setItem(PREFIX + k, JSON.stringify(state[k]));
    } catch (e) {
      quotaHandler?.(e);
    }
  }
  dirty.clear();
}

function emit() {
  version++;
  listeners.forEach((l) => l());
}

function touch(k: Key) {
  dirty.add(k);
  if (!flushScheduled) {
    flushScheduled = true;
    queueMicrotask(flush);
  }
  emit();
}

type Item<K extends Key> = DBShape[K] extends (infer T)[] ? T : never;
type ListKey = { [K in Key]: DBShape[K] extends any[] ? K : never }[Key];

export const db = {
  get s() {
    return state;
  },
  all<K extends ListKey>(k: K): Item<K>[] {
    return state[k] as any;
  },
  get<K extends ListKey>(k: K, id: string): Item<K> | undefined {
    return (state[k] as any[]).find((x) => (k === "profiles" ? x.userId === id : x.id === id));
  },
  insert<K extends ListKey>(k: K, item: Item<K>) {
    state = { ...state, [k]: [item, ...(state[k] as any[])] };
    touch(k);
    return item;
  },
  insertMany<K extends ListKey>(k: K, items: Item<K>[]) {
    state = { ...state, [k]: [...items, ...(state[k] as any[])] };
    touch(k);
  },
  update<K extends ListKey>(k: K, id: string, patch: Partial<Item<K>> | ((x: Item<K>) => Item<K>)) {
    let out: Item<K> | undefined;
    const arr = (state[k] as any[]).map((x) => {
      const match = k === "profiles" ? x.userId === id : x.id === id;
      if (!match) return x;
      out = typeof patch === "function" ? (patch as any)(x) : { ...x, ...patch };
      return out;
    });
    state = { ...state, [k]: arr };
    touch(k);
    return out;
  },
  remove<K extends ListKey>(k: K, pred: string | ((x: Item<K>) => boolean)) {
    const fn = typeof pred === "string" ? (x: any) => x.id === pred : pred;
    state = { ...state, [k]: (state[k] as any[]).filter((x) => !fn(x)) };
    touch(k);
  },
  setSettings(patch: Partial<Settings>) {
    state = { ...state, settings: { ...state.settings, ...patch, updatedAt: nowISO() } };
    touch("settings");
  },
  setMeta(patch: Partial<DBShape["meta"]>) {
    state = { ...state, meta: { ...state.meta, ...patch } };
    touch("meta");
  },
  replaceAll(next: Partial<DBShape>) {
    state = { ...empty(), ...state, ...next };
    COLLECTIONS.forEach((k) => dirty.add(k));
    flush();
    emit();
  },
  wipe() {
    COLLECTIONS.forEach((k) => localStorage.removeItem(PREFIX + k));
    state = empty();
    emit();
  },
  sizeBytes() {
    let n = 0;
    for (const k of COLLECTIONS) n += (localStorage.getItem(PREFIX + k) || "").length * 2;
    return n;
  },
  onQuota(fn: (e: unknown) => void) {
    quotaHandler = fn;
  },
};

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** Hook đọc dữ liệu phản ứng theo thay đổi (kể cả từ tab khác). */
export function useDB<T>(selector: (s: DBShape) => T): T {
  useSyncExternalStore(subscribe, () => version);
  return selector(state);
}

// ===== Tiện ích hệ thống =====
let actor: { id?: string; name: string } = { name: "Khách" };
export const setActor = (a: { id?: string; name: string }) => (actor = a);

export function audit(action: string, target?: string, detail?: string, level: AuditLog["level"] = "info") {
  const entry: AuditLog = { id: uid("lg"), at: nowISO(), actorId: actor.id, actorName: actor.name, action, target, detail, level };
  const list = [entry, ...state.audit].slice(0, 3000);
  state = { ...state, audit: list };
  touch("audit");
}

export function notify(userId: string, title: string, body: string, link?: string, tone: Notification["tone"] = "info") {
  db.insert("notifications", { id: uid("nt"), userId, title, body, link, at: nowISO(), read: false, tone });
}
