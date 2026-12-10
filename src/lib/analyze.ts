import type { CVData } from "./cvdata";
import { ACTION_VERBS, type Framework } from "./frameworks";
import type { Activity, Evidence, Profile, Skill } from "./types";
import { normalize } from "./util";

export interface Check {
  id: string;
  label: string;
  pass: boolean;
  weight: number;
  tip: string;
  group: "Nội dung" | "Minh chứng" | "Trình bày" | "Phù hợp vị trí";
}

const hasNumber = (s: string) => /\d/.test(s);
const startsWithVerb = (s: string) => ACTION_VERBS.some((v) => normalize(s).startsWith(normalize(v)));

/** Trợ lý hồ sơ: chấm điểm CV theo quy tắc minh bạch (không dùng AI, không tự thêm thành tích). */
export function analyzeCV(d: CVData, fw?: Framework) {
  const items = [...d.experience, ...d.projects, ...d.activities, ...d.awards];
  const bullets = items.flatMap((i) => i.bullets);
  const withNum = bullets.filter(hasNumber).length;
  const withVerb = bullets.filter(startsWithVerb).length;
  const withRole = items.filter((i) => i.role.trim().length > 2).length;
  const withEv = items.filter((i) => i.evidence.length > 0).length;
  const words = [d.summary, ...bullets].join(" ").split(/\s+/).filter(Boolean).length;
  const kw = keywordMatch(d, fw);

  const checks: Check[] = [
    { id: "contact", group: "Trình bày", label: "Có ít nhất 2 thông tin liên hệ", pass: d.contacts.length >= 2, weight: 8, tip: "Bổ sung số điện thoại và email trong Hồ sơ nền." },
    { id: "headline", group: "Trình bày", label: "Có tiêu đề nghề nghiệp rõ ràng", pass: d.headline.trim().length >= 4, weight: 6, tip: "Đặt tiêu đề theo vị trí ứng tuyển, ví dụ “Thực tập sinh Kế toán”." },
    { id: "summary", group: "Nội dung", label: "Giới thiệu bản thân 25–90 từ", pass: inRange(d.summary.split(/\s+/).filter(Boolean).length, 25, 90), weight: 8, tip: "Viết 2–3 câu: bạn là ai, thế mạnh, mục tiêu với vị trí này." },
    { id: "items", group: "Nội dung", label: "Có từ 3 trải nghiệm trở lên", pass: items.length >= 3, weight: 10, tip: "Chọn thêm hoạt động từ Dòng thời gian vào CV này." },
    { id: "role", group: "Nội dung", label: "Mỗi trải nghiệm nêu rõ vai trò cá nhân", pass: items.length > 0 && withRole / items.length >= 0.8, weight: 10, tip: "Ghi rõ “phụ trách gì” thay vì chỉ ghi tên hoạt động — đặc biệt với dự án nhóm." },
    { id: "verbs", group: "Nội dung", label: "Gạch đầu dòng bắt đầu bằng động từ hành động", pass: bullets.length > 0 && withVerb / bullets.length >= 0.6, weight: 8, tip: "Bắt đầu bằng: Xây dựng, Tổ chức, Phân tích, Tối ưu, Phụ trách…" },
    { id: "numbers", group: "Nội dung", label: "Có kết quả định lượng (số liệu)", pass: bullets.length > 0 && withNum / bullets.length >= 0.35, weight: 10, tip: "Thêm số liệu: số người tham gia, % cải thiện, số sản phẩm hoàn thành." },
    { id: "evidence", group: "Minh chứng", label: "≥ 50% trải nghiệm có minh chứng", pass: items.length > 0 && withEv / items.length >= 0.5, weight: 12, tip: "Gắn tệp/liên kết minh chứng cho hoạt động trong Kho minh chứng." },
    { id: "verified", group: "Minh chứng", label: "Có minh chứng được đơn vị xác nhận", pass: d.stats.verified > 0, weight: 6, tip: "Gửi yêu cầu xác nhận tới khoa/đơn vị tổ chức hoạt động." },
    { id: "skills", group: "Trình bày", label: "Liệt kê 5–12 kỹ năng", pass: inRange(d.skills.length, 5, 12), weight: 6, tip: "Chọn kỹ năng liên quan nhất đến vị trí, tránh liệt kê quá dài." },
    { id: "length", group: "Trình bày", label: "Độ dài phù hợp (180–650 từ)", pass: inRange(words, 180, 650), weight: 6, tip: words < 180 ? "CV còn ngắn — bổ sung kết quả cụ thể." : "CV dài — rút gọn để vừa 1–2 trang." },
    { id: "keywords", group: "Phù hợp vị trí", label: fw ? `Khớp ≥ 50% từ khóa “${fw.title}”` : "Chọn vị trí ứng tuyển để đối chiếu", pass: !!fw && kw.ratio >= 0.5, weight: 10, tip: fw ? `Từ khóa còn thiếu: ${kw.missing.slice(0, 5).join(", ")}.` : "Chọn vị trí mục tiêu trong phần Thiết lập CV." },
  ];
  const total = checks.reduce((s, c) => s + c.weight, 0);
  const got = checks.filter((c) => c.pass).reduce((s, c) => s + c.weight, 0);
  const score = Math.round((got / total) * 100);
  return { score, checks, keyword: kw, stats: { items: items.length, bullets: bullets.length, withNum, withVerb, withEv, words } };
}

export function keywordMatch(d: CVData, fw?: Framework) {
  if (!fw) return { matched: [] as string[], missing: [] as string[], ratio: 0, skillMatched: [] as string[], skillMissing: [] as string[] };
  const text = normalize(
    [d.headline, d.summary, ...[...d.experience, ...d.projects, ...d.activities, ...d.awards, ...d.certificates].flatMap((i) => [i.title, i.role, ...i.bullets, ...i.skills]), ...d.skills.map((s) => s.name)].join(" ")
  );
  const matched = fw.keywords.filter((k) => text.includes(normalize(k)));
  const missing = fw.keywords.filter((k) => !matched.includes(k));
  const skillNames = d.skills.map((s) => normalize(s.name));
  const skillMatched = fw.skills.filter((s) => skillNames.some((n) => n.includes(normalize(s.name)) || normalize(s.name).includes(n))).map((s) => s.name);
  const skillMissing = fw.skills.map((s) => s.name).filter((n) => !skillMatched.includes(n));
  const ratio = (matched.length / fw.keywords.length) * 0.6 + (skillMatched.length / fw.skills.length) * 0.4;
  return { matched, missing, ratio, skillMatched, skillMissing };
}

const inRange = (n: number, a: number, b: number) => n >= a && n <= b;

/** Mức hoàn thiện hồ sơ nền (0–100) và các bước còn thiếu. */
export function profileCompletion(p?: Profile, acts: Activity[] = [], ev: Evidence[] = [], skills: Skill[] = []) {
  if (!p) return { pct: 0, missing: [] as { label: string; link: string }[] };
  const steps: [boolean, string, string][] = [
    [!!p.avatar, "Ảnh đại diện", "/app/ho-so"],
    [!!p.headline, "Tiêu đề nghề nghiệp", "/app/ho-so"],
    [p.summary.split(/\s+/).filter(Boolean).length >= 20, "Giới thiệu bản thân (≥ 20 từ)", "/app/ho-so"],
    [!!p.phone && !!p.email, "Số điện thoại và email", "/app/ho-so"],
    [!!p.major, "Ngành học", "/app/ho-so"],
    [p.education.length > 0, "Quá trình học vấn", "/app/ho-so"],
    [!!p.careerGoal, "Mục tiêu nghề nghiệp", "/app/ho-so"],
    [p.targetRoleIds.length > 0, "Vị trí mục tiêu", "/app/ky-nang"],
    [acts.length >= 2, "Ít nhất 2 hoạt động", "/app/hanh-trinh"],
    [ev.length >= 2, "Ít nhất 2 minh chứng", "/app/minh-chung"],
    [skills.length >= 5, "Ít nhất 5 kỹ năng", "/app/ky-nang"],
    [p.languages.length > 0, "Ngoại ngữ", "/app/ho-so"],
  ];
  const done = steps.filter((s) => s[0]).length;
  return {
    pct: Math.round((done / steps.length) * 100),
    missing: steps.filter((s) => !s[0]).map((s) => ({ label: s[1], link: s[2] })),
  };
}

/** Chất lượng một bản ghi hoạt động theo khung Bối cảnh – Vai trò – Đóng góp – Kết quả. */
export function activityQuality(a: Partial<Activity>) {
  const tips: string[] = [];
  let s = 0;
  if ((a.context || "").length >= 20) s += 20; else tips.push("Mô tả bối cảnh: hoạt động diễn ra ở đâu, nhằm mục đích gì.");
  if ((a.role || "").length >= 4) s += 20; else tips.push("Ghi rõ vai trò của bạn (ví dụ “Phụ trách giao diện”).");
  if ((a.contribution || "").length >= 30) s += 20; else tips.push("Nêu cụ thể phần việc cá nhân bạn đã làm.");
  if ((a.outcome || "").length >= 15) s += 15; else tips.push("Ghi kết quả đạt được.");
  if (hasNumber((a.contribution || "") + (a.outcome || ""))) s += 10; else tips.push("Thêm số liệu để kết quả thuyết phục hơn.");
  if (startsWithVerb(a.contribution || "")) s += 5; else tips.push("Bắt đầu phần đóng góp bằng động từ hành động.");
  if ((a.evidenceIds || []).length > 0) s += 10; else tips.push("Gắn ít nhất một minh chứng.");
  return { score: s, tips };
}
