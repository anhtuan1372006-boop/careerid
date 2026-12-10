// Tính toán số liệu quản trị từ dữ liệu hệ thống (dùng chung cho Tổng quan & Cổng kiểm chứng).
import { profileCompletion } from "../../lib/analyze";
import { isPlus } from "../../lib/auth";
import type { DBShape } from "../../lib/types";

export function lastMonths(n: number, end = new Date()) {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(end.getFullYear(), end.getMonth() - i, 1);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return out;
}
export const monthLabel = (ym: string) => `T${Number(ym.slice(5))}/${ym.slice(2, 4)}`;

export function computeStats(s: DBShape) {
  const students = s.users.filter((u) => u.role === "student");
  const by = <T extends { userId: string }>(arr: T[]) => {
    const m = new Map<string, T[]>();
    arr.forEach((x) => m.set(x.userId, [...(m.get(x.userId) || []), x]));
    return m;
  };
  const acts = by(s.activities), evs = by(s.evidence), sks = by(s.skills), cvs = by(s.cvs);
  const profiles = new Map(s.profiles.map((p) => [p.userId, p]));
  const now = Date.now();
  const d30 = now - 30 * 86400e3;
  const d60 = now - 60 * 86400e3;

  const per = students.map((u) => {
    const a = acts.get(u.id) || [], e = evs.get(u.id) || [];
    const comp = profileCompletion(profiles.get(u.id), a, e, sks.get(u.id) || []).pct;
    return { u, comp, acts: a.length, evid: e.length, verified: e.filter((x) => x.status === "verified").length, cvs: (cvs.get(u.id) || []).length, plus: isPlus(u), active30: !!u.lastActiveAt && new Date(u.lastActiveAt).getTime() > d30 };
  });

  const total = students.length || 1;
  const paid = s.orders.filter((o) => o.status === "paid");
  const plusCount = per.filter((p) => p.plus).length;
  const new30 = students.filter((u) => new Date(u.createdAt).getTime() > d30).length;
  const prev30 = students.filter((u) => { const t = new Date(u.createdAt).getTime(); return t > d60 && t <= d30; }).length;
  const months = lastMonths(7);

  return {
    students,
    per,
    total: students.length,
    new30,
    prev30,
    plusCount,
    plusRate: plusCount / total,
    complete60: per.filter((p) => p.comp >= 60).length,
    twoRecords: per.filter((p) => p.acts >= 2 && p.evid >= 1).length,
    active30: per.filter((p) => p.active30).length,
    cvSupportPaid: paid.filter((o) => o.item === "cv_support").length,
    programsPaid: s.programs.filter((p) => p.paid).length,
    programsTotal: s.programs.length,
    repeatOrgs: Object.values(s.programs.reduce((m, p) => ((m[p.orgId] = (m[p.orgId] || 0) + 1), m), {} as Record<string, number>)).filter((n) => n >= 2).length,
    revenueNet: paid.reduce((t, o) => t + o.net, 0),
    revenueGross: paid.reduce((t, o) => t + o.amount, 0),
    pendingOrders: s.orders.filter((o) => o.status === "reviewing" || o.status === "awaiting").length,
    months,
    signups: months.map((m) => ({ label: monthLabel(m), value: students.filter((u) => u.createdAt.startsWith(m)).length })),
    revenue: months.map((m) => {
      const inM = paid.filter((o) => (o.paidAt || o.createdAt).startsWith(m));
      return {
        label: monthLabel(m),
        plus: inM.filter((o) => o.item === "plus").reduce((t, o) => t + o.net, 0),
        cv: inM.filter((o) => o.item === "cv_support").reduce((t, o) => t + o.net, 0),
        program: inM.filter((o) => o.item === "program").reduce((t, o) => t + o.net, 0),
      };
    }),
    funnel: [
      { label: "Đăng ký tài khoản", value: students.length },
      { label: "Hồ sơ nền ≥ 60%", value: per.filter((p) => p.comp >= 60).length },
      { label: "≥ 2 bản ghi + minh chứng", value: per.filter((p) => p.acts >= 2 && p.evid >= 1).length },
      { label: "Tạo CV", value: per.filter((p) => p.cvs > 0).length },
      { label: "Nâng cấp Plus", value: plusCount },
    ],
    majors: Object.entries(
      s.profiles.filter((p) => students.some((u) => u.id === p.userId)).reduce((m, p) => ((m[p.major || "Khác"] = (m[p.major || "Khác"] || 0) + 1), m), {} as Record<string, number>)
    ).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value),
    templates: Object.entries(s.cvs.reduce((m, c) => ((m[c.templateId] = (m[c.templateId] || 0) + 1), m), {} as Record<string, number>))
      .map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value),
    years: [1, 2, 3, 4].map((y) => ({ label: `Năm ${y}`, value: s.profiles.filter((p) => p.currentYear === y && students.some((u) => u.id === p.userId)).length })),
  };
}
export type Stats = ReturnType<typeof computeStats>;
