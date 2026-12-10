export const uid = (p = "") =>
  p + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 8);

export const nowISO = () => new Date().toISOString();

export const vnd = (n: number) =>
  new Intl.NumberFormat("vi-VN").format(Math.round(n)) + "đ";

export const vndShort = (n: number) => {
  if (Math.abs(n) >= 1e9) return (n / 1e9).toFixed(1).replace(".", ",") + " tỷ";
  if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(1).replace(".", ",") + " tr";
  if (Math.abs(n) >= 1e3) return Math.round(n / 1e3) + "k";
  return String(n);
};

export const num = (n: number) => new Intl.NumberFormat("vi-VN").format(n);

export const pct = (n: number, digits = 0) =>
  (n * 100).toFixed(digits).replace(".", ",") + "%";

export function fmtDate(iso?: string, opts: "short" | "long" | "time" = "short") {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  if (opts === "time")
    return d.toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" });
  if (opts === "long")
    return d.toLocaleDateString("vi-VN", { day: "numeric", month: "long", year: "numeric" });
  return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

/** "2026-05" -> "05/2026" */
export function fmtMonth(ym?: string, lang: "vi" | "en" = "vi") {
  if (!ym) return lang === "vi" ? "Hiện tại" : "Present";
  const [y, m] = ym.split("-");
  if (!m) return y;
  if (lang === "en") {
    const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${names[Number(m) - 1]} ${y}`;
  }
  return `${m}/${y}`;
}

export function monthRange(start?: string, end?: string, lang: "vi" | "en" = "vi") {
  if (!start) return "";
  if (start === end) return fmtMonth(start, lang);
  return `${fmtMonth(start, lang)} – ${fmtMonth(end, lang)}`;
}

export function timeAgo(iso?: string) {
  if (!iso) return "—";
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "vừa xong";
  if (s < 3600) return Math.floor(s / 60) + " phút trước";
  if (s < 86400) return Math.floor(s / 3600) + " giờ trước";
  if (s < 86400 * 30) return Math.floor(s / 86400) + " ngày trước";
  if (s < 86400 * 365) return Math.floor(s / (86400 * 30)) + " tháng trước";
  return Math.floor(s / (86400 * 365)) + " năm trước";
}

export const addDays = (iso: string, days: number) =>
  new Date(new Date(iso).getTime() + days * 86400000).toISOString();

export function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function shortName(name: string) {
  const p = name.trim().split(/\s+/);
  return p.slice(-2).join(" ");
}

export const fmtSize = (b?: number) => {
  if (!b) return "—";
  if (b < 1024) return b + " B";
  if (b < 1024 * 1024) return (b / 1024).toFixed(0) + " KB";
  return (b / 1024 / 1024).toFixed(1).replace(".", ",") + " MB";
};

export const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));

export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase();

/** Học kỳ hiện tại theo lịch đại học Việt Nam */
export function currentSemester(d = new Date()) {
  const m = d.getMonth() + 1;
  const y = d.getFullYear();
  if (m >= 9) return { semester: 1 as const, label: `HK1 ${y}–${y + 1}`, from: `${y}-09` };
  if (m === 1) return { semester: 1 as const, label: `HK1 ${y - 1}–${y}`, from: `${y - 1}-09` };
  if (m <= 6) return { semester: 2 as const, label: `HK2 ${y - 1}–${y}`, from: `${y}-02` };
  return { semester: 3 as const, label: `Học kỳ hè ${y}`, from: `${y}-07` };
}

export function downloadFile(name: string, content: string | Blob, mime = "application/json") {
  const blob = typeof content === "string" ? new Blob([content], { type: mime }) : content;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function toCSV(rows: (string | number | undefined)[][]) {
  return (
    "﻿" +
    rows
      .map((r) =>
        r
          .map((c) => {
            const s = c === undefined ? "" : String(c);
            return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
          })
          .join(",")
      )
      .join("\n")
  );
}

export function cx(...a: (string | false | null | undefined)[]) {
  return a.filter(Boolean).join(" ");
}

/** PRNG có hạt giống để dữ liệu mẫu ổn định giữa các lần tạo */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export async function resizeImage(file: File, max = 360): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * scale);
    c.height = Math.round(img.height * scale);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.86);
  } finally {
    URL.revokeObjectURL(url);
  }
}
