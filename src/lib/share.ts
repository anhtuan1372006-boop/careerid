import LZ from "lz-string";
import QRCode from "qrcode";
import type { CVData } from "./cvdata";
import type { Activity, Evidence, Profile, Share, Skill } from "./types";
import { monthRange } from "./util";

/**
 * Liên kết chia sẻ tự chứa: nội dung được nén vào URL nên người nhận mở được trên mọi thiết bị
 * mà không cần máy chủ. Mỗi liên kết có mã định danh, hạn dùng; chủ hồ sơ thu hồi trong mục Chia sẻ.
 * Khi nối backend, payload được thay bằng mã ngắn tra cứu trên máy chủ (thu hồi có hiệu lực toàn cục).
 */

export interface PortfolioPayload {
  v: 1;
  sid: string;
  exp?: string;
  name: string;
  headline: string;
  school: string;
  major: string;
  year: number;
  summary: string;
  goal: string;
  contacts: { k: string; v: string }[];
  skills: { n: string; l: number }[];
  items: { t: string; ty: string; o: string; p: string; r: string; c: string; out: string; sk: string[]; ev: { t: string; s: string; u?: string }[]; l?: string }[];
  stats: { records: number; evidence: number; verified: number; years: number };
  at: string;
}

export interface CVPayload {
  v: 1;
  sid: string;
  exp?: string;
  data: CVData;
}

export const baseUrl = () => location.origin + location.pathname;

export const encode = (o: unknown) => LZ.compressToEncodedURIComponent(JSON.stringify(o));
export function decode<T>(s: string): T | null {
  try {
    const j = LZ.decompressFromEncodedURIComponent(s);
    return j ? (JSON.parse(j) as T) : null;
  } catch {
    return null;
  }
}

export function buildPortfolio(
  share: Share,
  profile: Profile,
  acts: Activity[],
  skills: Skill[],
  evidence: Evidence[],
  compact = false
): PortfolioPayload {
  const visible = acts
    .filter((a) => a.visibility === "portfolio")
    .sort((a, b) => (b.start || "").localeCompare(a.start || ""))
    .slice(0, compact ? 6 : 40);
  const cut = (s: string, n: number) => (compact && s.length > n ? s.slice(0, n - 1) + "…" : s);
  const contacts: { k: string; v: string }[] = [];
  if (profile.email) contacts.push({ k: "email", v: profile.email });
  if (profile.website) contacts.push({ k: "web", v: profile.website });
  if (profile.linkedin) contacts.push({ k: "linkedin", v: profile.linkedin });
  if (profile.github) contacts.push({ k: "github", v: profile.github });
  const shareable = evidence.filter((e) => e.sharing !== "private" && e.rightsConfirmed);
  return {
    v: 1,
    sid: share.id,
    exp: share.expiresAt,
    name: profile.fullName,
    headline: profile.headline,
    school: profile.university,
    major: profile.major,
    year: profile.currentYear,
    summary: cut(profile.summary, 220),
    goal: cut(profile.careerGoal, 140),
    contacts,
    skills: skills.sort((a, b) => b.level - a.level).slice(0, compact ? 8 : 30).map((s) => ({ n: s.name, l: s.level })),
    items: visible.map((a) => ({
      t: a.title,
      ty: a.type,
      o: a.org,
      p: monthRange(a.start, a.end),
      r: a.role,
      c: cut(a.contribution, 160),
      out: cut(a.outcome, 120),
      sk: a.skills.slice(0, 5),
      l: a.link,
      ev: shareable
        .filter((e) => a.evidenceIds.includes(e.id) || e.activityId === a.id)
        .map((e) => ({ t: e.title, s: e.status, u: e.kind === "link" ? e.url : undefined })),
    })),
    stats: {
      records: acts.length,
      evidence: evidence.length,
      verified: evidence.filter((e) => e.status === "verified").length,
      years: new Set(acts.map((a) => a.year)).size,
    },
    at: new Date().toISOString(),
  };
}

export const portfolioUrl = (p: PortfolioPayload) => `${baseUrl()}#/p/${encode(p)}`;
export const cvUrl = (p: CVPayload) => `${baseUrl()}#/xem/${encode(p)}`;

export async function qrDataUrl(text: string, dark = "#14123A") {
  return QRCode.toDataURL(text, {
    errorCorrectionLevel: text.length > 1200 ? "L" : "M",
    margin: 1,
    width: 512,
    color: { dark, light: "#FFFFFF" },
  });
}

export const QR_SAFE_LENGTH = 2300;
