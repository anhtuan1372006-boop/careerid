import type { Activity, ActivityType, CVCore, CVTheme, Evidence, Language, Profile, SectionKey, Skill } from "./types";
import { monthRange } from "./util";

export interface CVEvidenceRef {
  title: string;
  status: Evidence["status"];
  url?: string;
  issuer?: string;
}

export interface CVItem {
  id: string;
  type: ActivityType;
  title: string;
  org: string;
  period: string;
  role: string;
  bullets: string[];
  skills: string[];
  link?: string;
  evidence: CVEvidenceRef[];
}

export interface CVData {
  name: string;
  headline: string;
  photo?: string;
  contacts: { kind: "phone" | "email" | "city" | "web" | "linkedin" | "github"; value: string }[];
  summary: string;
  education: { id: string; school: string; degree: string; major: string; period: string; gpa?: string; note?: string }[];
  experience: CVItem[];
  projects: CVItem[];
  activities: CVItem[];
  awards: CVItem[];
  certificates: CVItem[];
  skills: { name: string; level: number; category: Skill["category"] }[];
  languages: Language[];
  hobbies: string;
  evidence: CVEvidenceRef[];
  qr?: string;
  templateId: string;
  theme: CVTheme;
  sections: SectionKey[];
  stats: { records: number; evidence: number; verified: number };
}

export const SECTION_TYPE: Record<ActivityType, "experience" | "projects" | "activities" | "awards" | "certificates"> = {
  internship: "experience",
  job: "experience",
  project: "projects",
  course: "projects",
  research: "projects",
  club: "activities",
  volunteer: "activities",
  other: "activities",
  competition: "awards",
  award: "awards",
  certificate: "certificates",
};

export const ACTIVITY_TYPES: { id: ActivityType; label: string; color: string }[] = [
  { id: "course", label: "Bài thực hành / Môn học", color: "#6366F1" },
  { id: "project", label: "Dự án / Đồ án", color: "#4338F5" },
  { id: "research", label: "Nghiên cứu khoa học", color: "#0EA5E9" },
  { id: "club", label: "Câu lạc bộ", color: "#14B8A6" },
  { id: "volunteer", label: "Tình nguyện", color: "#22C55E" },
  { id: "competition", label: "Cuộc thi", color: "#F97316" },
  { id: "award", label: "Giải thưởng / Học bổng", color: "#EAB308" },
  { id: "certificate", label: "Chứng chỉ", color: "#A855F7" },
  { id: "internship", label: "Thực tập", color: "#EC4899" },
  { id: "job", label: "Việc làm / Bán thời gian", color: "#EF4444" },
  { id: "other", label: "Khác", color: "#64748B" },
];
export const typeLabel = (t: ActivityType) => ACTIVITY_TYPES.find((x) => x.id === t)?.label ?? t;
export const typeColor = (t: ActivityType) => ACTIVITY_TYPES.find((x) => x.id === t)?.color ?? "#64748B";

export const SECTION_META: Record<SectionKey, { vi: string; en: string }> = {
  summary: { vi: "Giới thiệu", en: "Profile" },
  education: { vi: "Học vấn", en: "Education" },
  experience: { vi: "Kinh nghiệm", en: "Experience" },
  projects: { vi: "Dự án", en: "Projects" },
  activities: { vi: "Hoạt động", en: "Activities" },
  awards: { vi: "Giải thưởng & Cuộc thi", en: "Awards" },
  certificates: { vi: "Chứng chỉ", en: "Certificates" },
  skills: { vi: "Kỹ năng", en: "Skills" },
  languages: { vi: "Ngoại ngữ", en: "Languages" },
  hobbies: { vi: "Sở thích", en: "Interests" },
  evidence: { vi: "Minh chứng CareerID", en: "Verified evidence" },
};

export const UI_LABELS = {
  vi: { contact: "Liên hệ", present: "Hiện tại", gpa: "GPA", verified: "Đã xác nhận", attached: "Có minh chứng", scan: "Quét để xem minh chứng", role: "Vai trò" },
  en: { contact: "Contact", present: "Present", gpa: "GPA", verified: "Verified", attached: "Evidence attached", scan: "Scan for evidence", role: "Role" },
};

export const DEFAULT_SECTIONS: { key: SectionKey; visible: boolean }[] = [
  { key: "summary", visible: true },
  { key: "experience", visible: true },
  { key: "projects", visible: true },
  { key: "education", visible: true },
  { key: "skills", visible: true },
  { key: "activities", visible: true },
  { key: "awards", visible: true },
  { key: "certificates", visible: true },
  { key: "languages", visible: true },
  { key: "evidence", visible: false },
  { key: "hobbies", visible: false },
];

export const DEFAULT_THEME: CVTheme = { color: "#4338F5", font: "Be Vietnam Pro", size: "md", spacing: "normal", photo: true, lang: "vi" };

function splitBullets(text: string) {
  return text
    .split(/\n|(?<=\.)\s+(?=[A-ZĐÂĂÊÔƠƯÁÀẢÃẠ])/)
    .map((s) => s.replace(/^[-•·\s]+/, "").trim())
    .filter(Boolean);
}

export function activityToItem(a: Activity, ev: Evidence[], lang: "vi" | "en" = "vi"): CVItem {
  const bullets = [...splitBullets(a.contribution), ...splitBullets(a.outcome)].slice(0, 5);
  return {
    id: a.id,
    type: a.type,
    title: a.title,
    org: a.org,
    period: monthRange(a.start, a.end, lang),
    role: a.role,
    bullets,
    skills: a.skills,
    link: a.link,
    evidence: ev
      .filter((e) => a.evidenceIds.includes(e.id) || e.activityId === a.id)
      .map((e) => ({ title: e.title, status: e.status, url: e.url, issuer: e.issuer })),
  };
}

export function buildCVData(
  cv: CVCore,
  profile: Profile,
  activities: Activity[],
  skills: Skill[],
  evidence: Evidence[],
  qr?: string
): CVData {
  const lang = cv.theme.lang;
  const chosen = activities
    .filter((a) => cv.activityIds.includes(a.id))
    .sort((a, b) => (b.start || "").localeCompare(a.start || ""));
  const items = chosen.map((a) => activityToItem(a, evidence, lang));
  const bucket = (k: CVItem["type"][]) => items.filter((i) => k.includes(i.type));
  const contacts: CVData["contacts"] = [];
  if (profile.phone) contacts.push({ kind: "phone", value: profile.phone });
  if (profile.email) contacts.push({ kind: "email", value: profile.email });
  if (profile.city) contacts.push({ kind: "city", value: profile.city });
  if (profile.website) contacts.push({ kind: "web", value: profile.website });
  if (profile.linkedin) contacts.push({ kind: "linkedin", value: profile.linkedin });
  if (profile.github) contacts.push({ kind: "github", value: profile.github });
  const chosenEv = evidence.filter((e) => chosen.some((a) => a.evidenceIds.includes(e.id) || e.activityId === a.id));
  return {
    name: profile.fullName,
    headline: cv.headline || profile.headline || cv.targetRole,
    photo: cv.theme.photo ? profile.avatar : undefined,
    contacts,
    summary: cv.summary ?? profile.summary,
    education: profile.education.map((e) => ({
      id: e.id,
      school: e.school,
      degree: e.degree,
      major: e.major,
      period: monthRange(e.from, e.to, lang),
      gpa: e.gpa,
      note: e.note,
    })),
    experience: bucket(["internship", "job"]),
    projects: bucket(["project", "course", "research"]),
    activities: bucket(["club", "volunteer", "other"]),
    awards: bucket(["competition", "award"]),
    certificates: bucket(["certificate"]),
    skills: skills
      .filter((s) => cv.skillIds.includes(s.id))
      .sort((a, b) => b.level - a.level)
      .map((s) => ({ name: s.name, level: s.level, category: s.category })),
    languages: profile.languages,
    hobbies: profile.hobbies,
    evidence: chosenEv
      .filter((e) => e.status !== "self")
      .map((e) => ({ title: e.title, status: e.status, url: e.url, issuer: e.issuer })),
    qr: cv.showQR ? qr : undefined,
    templateId: cv.templateId,
    theme: cv.theme,
    sections: cv.sections.filter((s) => s.visible).map((s) => s.key),
    stats: {
      records: chosen.length,
      evidence: chosenEv.length,
      verified: chosenEv.filter((e) => e.status === "verified").length,
    },
  };
}

/** Hồ sơ mẫu dùng cho thư viện mẫu CV (nhân vật minh họa). */
export function sampleCVData(templateId: string, theme: Partial<CVTheme> = {}): CVData {
  const ev = (t: string, s: Evidence["status"] = "attached"): CVEvidenceRef => ({ title: t, status: s });
  return {
    name: "Nguyễn Minh Anh",
    headline: "Lập trình viên Front-end",
    photo: undefined,
    contacts: [
      { kind: "phone", value: "0912 345 678" },
      { kind: "email", value: "minhanh@email.com" },
      { kind: "city", value: "TP. Vinh, Nghệ An" },
      { kind: "github", value: "github.com/minhanh" },
    ],
    summary:
      "Sinh viên năm 3 ngành Công nghệ thông tin, yêu thích xây dựng sản phẩm web hữu ích. Đã hoàn thành 3 dự án có minh chứng, phụ trách giao diện trong đồ án nhóm và từng thực tập tại doanh nghiệp phần mềm địa phương.",
    education: [
      { id: "e1", school: "Trường Đại học Nghệ An", degree: "Cử nhân", major: "Công nghệ thông tin", period: "09/2024 – 06/2028", gpa: "3.42/4", note: "Học bổng khuyến khích học tập HK2 2025–2026" },
    ],
    experience: [
      {
        id: "x1", type: "internship", title: "Thực tập sinh Front-end", org: "Công ty Phần mềm Sông Lam", period: "06/2026 – 08/2026", role: "Thực tập sinh",
        bullets: ["Xây dựng 6 màn hình quản lý đơn hàng bằng React và TypeScript.", "Giảm 35% thời gian tải trang danh sách nhờ phân trang phía máy chủ.", "Viết tài liệu hướng dẫn sử dụng cho 12 nhân viên vận hành."],
        skills: ["React", "TypeScript"], evidence: [ev("Xác nhận thực tập", "verified")],
      },
    ],
    projects: [
      {
        id: "p1", type: "project", title: "Website quản lý thư viện", org: "Đồ án học phần", period: "03/2026 – 05/2026", role: "Phụ trách giao diện · nhóm 4 người",
        bullets: ["Thiết kế luồng mượn – trả sách và trang danh sách 2.000 đầu sách.", "Kiểm thử dữ liệu nhập, phát hiện và sửa 18 lỗi trước buổi bảo vệ."],
        skills: ["HTML/CSS", "JavaScript"], evidence: [ev("Báo cáo đồ án (PDF)"), ev("Mã nguồn GitHub")],
      },
      {
        id: "p2", type: "project", title: "Portfolio cá nhân", org: "Dự án cá nhân", period: "10/2025", role: "Thực hiện cá nhân",
        bullets: ["Thiết kế responsive, đạt 98 điểm Lighthouse về hiệu năng."], skills: ["Responsive design"], evidence: [ev("Bản demo trực tuyến")],
      },
    ],
    activities: [
      {
        id: "a1", type: "club", title: "CLB Lập trình NAU Dev", org: "Trường Đại học Nghệ An", period: "10/2024 – nay", role: "Trưởng ban Kỹ thuật",
        bullets: ["Tổ chức 8 buổi chia sẻ kiến thức cho hơn 150 lượt sinh viên."], skills: ["Lãnh đạo"], evidence: [ev("Quyết định ban chủ nhiệm", "verified")],
      },
    ],
    awards: [
      {
        id: "w1", type: "competition", title: "Giải Nhì Hackathon Sinh viên Nghệ An", org: "Tỉnh Đoàn Nghệ An", period: "11/2025", role: "Trưởng nhóm",
        bullets: ["Xây dựng ứng dụng kết nối tình nguyện viên trong 36 giờ."], skills: [], evidence: [ev("Giấy chứng nhận", "verified")],
      },
    ],
    certificates: [
      { id: "c1", type: "certificate", title: "TOEIC 750", org: "IIG Việt Nam", period: "08/2025", role: "", bullets: [], skills: [], evidence: [ev("Bảng điểm", "verified")] },
      { id: "c2", type: "certificate", title: "Responsive Web Design", org: "freeCodeCamp", period: "12/2024", role: "", bullets: [], skills: [], evidence: [ev("Chứng chỉ trực tuyến")] },
    ],
    skills: [
      { name: "React", level: 4, category: "hard" },
      { name: "TypeScript", level: 4, category: "hard" },
      { name: "HTML/CSS", level: 5, category: "hard" },
      { name: "REST API", level: 3, category: "hard" },
      { name: "Git", level: 4, category: "tool" },
      { name: "Figma", level: 3, category: "tool" },
      { name: "Làm việc nhóm", level: 5, category: "soft" },
      { name: "Thuyết trình", level: 4, category: "soft" },
    ],
    languages: [
      { name: "Tiếng Anh", level: "TOEIC 750" },
      { name: "Tiếng Nhật", level: "Sơ cấp N5" },
    ],
    hobbies: "Chạy bộ, nhiếp ảnh, đọc sách công nghệ",
    evidence: [ev("Xác nhận thực tập – Công ty Phần mềm Sông Lam", "verified"), ev("Giấy chứng nhận Hackathon", "verified"), ev("Báo cáo đồ án thư viện")],
    qr: "https://careerid.example/p/minhanh",
    templateId,
    theme: { ...DEFAULT_THEME, ...theme },
    sections: ["summary", "experience", "projects", "education", "skills", "activities", "awards", "certificates", "languages"],
    stats: { records: 7, evidence: 9, verified: 4 },
  };
}
