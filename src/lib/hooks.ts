import { isPlus, useSession } from "./auth";
import { db, useDB } from "./db";
import { buildCVData, DEFAULT_SECTIONS, DEFAULT_THEME, type CVData } from "./cvdata";
import { getFramework } from "./frameworks";
import { buildPortfolio, portfolioUrl } from "./share";
import type { Activity, CVCore, CVDoc, Profile, Skill, User } from "./types";
import { normalize, nowISO, uid } from "./util";
import { getTemplate } from "../cv/registry";

export function limits(u?: User) {
  const s = db.s.settings;
  const plus = isPlus(u);
  return {
    plus,
    cvMax: plus ? Infinity : s.basicCvLimit,
    storageMB: plus ? s.storage.plusMB : s.storage.basicMB,
    allTemplates: plus,
    versions: plus,
    portfolio: plus,
    bilingual: plus,
    lettersMax: plus ? Infinity : 1,
  };
}

/** Dữ liệu của người dùng hiện tại (sinh viên). */
export function useMe() {
  const user = useSession();
  const id = user?.id ?? "__none__";
  const profile = useDB((s) => s.profiles.find((p) => p.userId === id));
  const activities = useDB((s) => s.activities.filter((a) => a.userId === id));
  const evidence = useDB((s) => s.evidence.filter((e) => e.userId === id));
  const skills = useDB((s) => s.skills.filter((k) => k.userId === id));
  const cvs = useDB((s) => s.cvs.filter((c) => c.userId === id));
  const shares = useDB((s) => s.shares.filter((c) => c.userId === id));
  const notifications = useDB((s) => s.notifications.filter((n) => n.userId === id));
  return { user: user!, profile, activities, evidence, skills, cvs, shares, notifications, lim: limits(user) };
}

/** Liên kết portfolio đang hoạt động (dạng rút gọn để in mã QR lên CV). */
export function portfolioLinkFor(userId: string) {
  const s = db.s;
  const share = s.shares.find((x) => x.userId === userId && x.kind === "portfolio" && !x.revoked && (!x.expiresAt || new Date(x.expiresAt) > new Date()));
  const profile = s.profiles.find((p) => p.userId === userId);
  if (!share || !profile) return undefined;
  const url = portfolioUrl(
    buildPortfolio(share, profile, s.activities.filter((a) => a.userId === userId), s.skills.filter((k) => k.userId === userId), s.evidence.filter((e) => e.userId === userId), true)
  );
  return url.length <= 2900 ? { url, share } : undefined;
}

/** Dựng dữ liệu hiển thị của một CV từ hồ sơ chủ sở hữu. */
export function cvDataFor(cv: CVCore & { userId: string }): CVData | undefined {
  const s = db.s;
  const profile = s.profiles.find((p) => p.userId === cv.userId);
  if (!profile) return undefined;
  const qr = cv.showQR ? portfolioLinkFor(cv.userId)?.url : undefined;
  return buildCVData(
    cv, profile, s.activities.filter((a) => a.userId === cv.userId), s.skills.filter((k) => k.userId === cv.userId), s.evidence.filter((e) => e.userId === cv.userId), qr
  );
}

/** Gợi ý hoạt động và kỹ năng phù hợp nhất với vị trí (dựa trên từ khóa + minh chứng, không tự thêm nội dung). */
export function suggestContent(frameworkId: string | undefined, acts: Activity[], skills: Skill[]) {
  const fw = getFramework(frameworkId);
  const kws = fw ? [...fw.keywords, ...fw.skills.map((s) => s.name)].map(normalize) : [];
  const scoreA = (a: Activity) => {
    const text = normalize([a.title, a.role, a.contribution, a.outcome, a.skills.join(" ")].join(" "));
    return kws.filter((k) => text.includes(k)).length * 3 + a.evidenceIds.length * 2 + (a.pinned ? 4 : 0) + (a.year >= 3 ? 1 : 0);
  };
  const activityIds = [...acts].sort((a, b) => scoreA(b) - scoreA(a)).slice(0, 8).map((a) => a.id);
  const scoreS = (k: Skill) => (fw && fw.skills.some((s) => normalize(s.name).includes(normalize(k.name)) || normalize(k.name).includes(normalize(s.name))) ? 10 : 0) + k.level;
  const skillIds = [...skills].sort((a, b) => scoreS(b) - scoreS(a)).slice(0, 12).map((k) => k.id);
  return { activityIds, skillIds };
}

export function createCV(opts: { user: User; profile?: Profile; activities: Activity[]; skills: Skill[]; name: string; targetRole: string; frameworkId?: string; templateId: string; auto: boolean }): CVDoc {
  const t = getTemplate(opts.templateId);
  const sug = opts.auto ? suggestContent(opts.frameworkId, opts.activities, opts.skills) : { activityIds: [], skillIds: [] };
  const now = nowISO();
  return {
    id: uid("cv"), userId: opts.user.id, name: opts.name, targetRole: opts.targetRole, frameworkId: opts.frameworkId, templateId: t.id,
    theme: { ...DEFAULT_THEME, color: t.color, font: t.font, photo: t.photo },
    sections: DEFAULT_SECTIONS.map((s) => ({ ...s })), activityIds: sug.activityIds, skillIds: sug.skillIds,
    headline: opts.targetRole || opts.profile?.headline, showQR: t.id === "evidence",
    createdAt: now, updatedAt: now, versions: [], downloads: 0,
  };
}
