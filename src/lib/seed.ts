import { DEFAULT_ARTICLES, DEFAULT_FAQS } from "./content";
import { DEFAULT_SECTIONS, DEFAULT_THEME } from "./cvdata";
import { db, defaultSettings } from "./db";
import { hashPassword, newSalt } from "./auth";
import type {
  Activity, ActivityType, AuditLog, ContactMessage, CVDoc, DBShape, Evidence, Order, Organization, Profile, Program,
  ServiceRequest, Share, Skill, User,
} from "./types";
import { addDays, rng, uid } from "./util";

/**
 * Dữ liệu mẫu MÔ PHỎNG — dùng để trình diễn hệ thống quản trị. Mọi bản ghi mang `seed: true`
 * và có thể xóa trong Admin › Cài đặt › Dữ liệu. Không phải số liệu người dùng thật.
 */

const LAST = ["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Phan", "Vũ", "Võ", "Đặng", "Bùi", "Đỗ", "Hồ", "Ngô", "Dương", "Lý", "Đinh", "Thái", "Hà", "Chu", "Lưu"];
const MID_F = ["Thị", "Ngọc", "Thu", "Phương", "Khánh", "Thanh", "Hải", "Bảo", "Minh", "Gia"];
const MID_M = ["Văn", "Minh", "Đức", "Quang", "Hoàng", "Thanh", "Hải", "Gia", "Bảo", "Công"];
const GIVEN_F = ["An", "Anh", "Châu", "Giang", "Hà", "Hạnh", "Hoa", "Lan", "Linh", "Mai", "My", "Ngân", "Nhung", "Quyên", "Thảo", "Trang", "Uyên", "Vy", "Yến", "Hiền", "Ly", "Nhi"];
const GIVEN_M = ["Bình", "Dũng", "Dương", "Hải", "Hiếu", "Hùng", "Huy", "Khánh", "Long", "Minh", "Nam", "Phong", "Phúc", "Quân", "Sơn", "Trung", "Tùng", "Đạt", "Kiên", "Lâm", "Vinh", "Thắng"];
const RESERVED = ["Nguyễn Anh Tuấn", "Bùi Hoàng Anh", "Hoàng Hoắc Đô", "Trương Thanh Thủy", "Lê Thị Cẩm Tú", "Ngô Hà Châu Loan"];

const MAJOR_W: [string, string, number][] = [
  ["Công nghệ thông tin", "Khoa Công nghệ thông tin", 34],
  ["Kế toán", "Khoa Kinh tế", 22],
  ["Quản trị kinh doanh", "Khoa Kinh tế", 12],
  ["Marketing", "Khoa Kinh tế", 10],
  ["Kinh tế", "Khoa Kinh tế", 6],
  ["Tài chính – Ngân hàng", "Khoa Kinh tế", 6],
  ["Logistics và chuỗi cung ứng", "Khoa Kinh tế", 5],
  ["Thương mại điện tử", "Khoa Kinh tế", 5],
];

const ACT_POOL: Record<string, { t: string; ty: ActivityType; o: string; r: string; c: string; out: string; sk: string[] }[]> = {
  "Công nghệ thông tin": [
    { t: "Bài thực hành HTML/CSS", ty: "course", o: "Học phần Lập trình Web", r: "Thực hiện cá nhân", c: "Xây dựng trang giới thiệu cá nhân với HTML và CSS.", out: "Hoàn thành bài thực hành đạt điểm 9.", sk: ["HTML/CSS"] },
    { t: "Đồ án quản lý ký túc xá", ty: "project", o: "Học phần Phân tích thiết kế hệ thống", r: "Phụ trách cơ sở dữ liệu · nhóm 5", c: "Thiết kế 14 bảng dữ liệu và viết truy vấn báo cáo.", out: "Bảo vệ đồ án đạt loại giỏi.", sk: ["SQL", "Thiết kế CSDL"] },
    { t: "CLB Lập trình NAU Dev", ty: "club", o: "Trường Đại học Nghệ An", r: "Thành viên ban kỹ thuật", c: "Hỗ trợ tổ chức 4 buổi chia sẻ kiến thức Git.", out: "Hơn 80 lượt sinh viên tham gia.", sk: ["Git", "Làm việc nhóm"] },
    { t: "Hackathon sinh viên", ty: "competition", o: "Tỉnh Đoàn Nghệ An", r: "Thành viên nhóm", c: "Phát triển giao diện ứng dụng trong 36 giờ.", out: "Lọt vào vòng chung kết.", sk: ["React"] },
    { t: "Chứng chỉ Responsive Web Design", ty: "certificate", o: "freeCodeCamp", r: "", c: "Hoàn thành 300 giờ học trực tuyến.", out: "Được cấp chứng chỉ.", sk: ["Responsive design"] },
    { t: "Thực tập sinh phát triển phần mềm", ty: "internship", o: "Doanh nghiệp phần mềm tại Vinh", r: "Thực tập sinh", c: "Viết API quản lý khách hàng bằng ASP.NET Core.", out: "Hoàn thành 3 module được đưa vào sử dụng.", sk: ["C#/.NET", "REST API"] },
  ],
  "Kế toán": [
    { t: "Thực hành kế toán doanh nghiệp", ty: "course", o: "Học phần Kế toán tài chính", r: "Thực hiện cá nhân", c: "Lập sổ nhật ký chung cho bộ chứng từ 1 tháng.", out: "Hoàn thành đúng hạn, sai sót dưới 1%.", sk: ["Kế toán tài chính", "Excel"] },
    { t: "Cuộc thi Olympic Kế toán", ty: "competition", o: "Khoa Kinh tế", r: "Thí sinh", c: "Giải 40 tình huống nghiệp vụ.", out: "Đạt giải Ba cấp khoa.", sk: ["Kế toán tài chính"] },
    { t: "CLB Kế toán – Kiểm toán", ty: "club", o: "Trường Đại học Nghệ An", r: "Thành viên ban học thuật", c: "Biên soạn 10 bộ đề ôn tập nghiệp vụ.", out: "Được 120 sinh viên sử dụng.", sk: ["Thuyết trình"] },
    { t: "Thực tập kế toán", ty: "internship", o: "Công ty thương mại tại Nghệ An", r: "Thực tập sinh kế toán", c: "Đối soát 320 chứng từ thu chi và nhập liệu MISA.", out: "Hoàn thành báo cáo thực tập loại tốt.", sk: ["Phần mềm kế toán (MISA)", "Thuế"] },
    { t: "Chứng chỉ Tin học văn phòng", ty: "certificate", o: "Trung tâm tin học", r: "", c: "Hoàn thành khóa Excel nâng cao.", out: "Được cấp chứng chỉ.", sk: ["Excel"] },
  ],
  default: [
    { t: "Dự án nghiên cứu thị trường", ty: "project", o: "Học phần Nghiên cứu Marketing", r: "Trưởng nhóm · nhóm 4", c: "Thiết kế bảng hỏi và khảo sát 150 người tiêu dùng.", out: "Báo cáo được giảng viên đánh giá cao.", sk: ["Nghiên cứu thị trường", "Phân tích số liệu"] },
    { t: "Tình nguyện Mùa hè xanh", ty: "volunteer", o: "Đoàn Thanh niên trường", r: "Tình nguyện viên", c: "Tổ chức lớp học hè cho 40 em nhỏ.", out: "Nhận giấy khen của Đoàn trường.", sk: ["Làm việc nhóm"] },
    { t: "Cuộc thi Ý tưởng khởi nghiệp", ty: "competition", o: "Trường Đại học Nghệ An", r: "Thành viên nhóm", c: "Xây dựng kế hoạch kinh doanh và thuyết trình.", out: "Đạt giải Khuyến khích.", sk: ["Lập kế hoạch", "Thuyết trình"] },
    { t: "Quản trị fanpage CLB", ty: "club", o: "CLB Truyền thông", r: "Phụ trách nội dung", c: "Viết 24 bài đăng và thiết kế ấn phẩm trên Canva.", out: "Tăng 35% lượt tương tác trong học kỳ.", sk: ["Content marketing", "Canva/Design cơ bản"] },
    { t: "Bán hàng bán thời gian", ty: "job", o: "Cửa hàng bán lẻ tại Vinh", r: "Nhân viên bán hàng", c: "Tư vấn khách hàng và quản lý quầy.", out: "Đạt nhân viên xuất sắc tháng 10.", sk: ["Chăm sóc khách hàng", "Giao tiếp"] },
  ],
};

const TEMPLATE_IDS = ["aurora", "ivy", "nordic", "journey", "spark", "executive", "devcode", "evidence", "compact", "editorial", "fresh", "midnight", "mosaic", "zen"];
const TPL_W = [16, 14, 9, 12, 6, 5, 8, 7, 6, 4, 9, 4, 4, 3];

export async function seedDatabase() {
  const r = rng(20261211);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const wpick = <T,>(a: T[], w: number[]) => {
    const t = w.reduce((s, x) => s + x, 0);
    let x = r() * t;
    for (let i = 0; i < a.length; i++) {
      x -= w[i];
      if (x <= 0) return a[i];
    }
    return a[a.length - 1];
  };
  const NOW = new Date("2026-12-11T09:00:00+07:00").getTime();
  const iso = (t: number) => new Date(t).toISOString();

  const users: User[] = [];
  const profiles: Profile[] = [];
  const activities: Activity[] = [];
  const evidence: Evidence[] = [];
  const skills: Skill[] = [];
  const cvs: CVDoc[] = [];
  const orders: Order[] = [];
  const services: ServiceRequest[] = [];
  const shares: Share[] = [];
  const audit: AuditLog[] = [];

  // ===== Tổ chức & chương trình =====
  const orgs: Organization[] = [
    { id: "org-cntt", name: "Khoa Công nghệ thông tin – Trường Đại học Nghệ An", type: "faculty", contactName: "Phạm Thị Hồng", contactEmail: "khoa@careerid.test", city: "Nghệ An", createdAt: "2026-09-02T08:00:00.000Z" },
    { id: "org-kt", name: "Khoa Kinh tế – Trường Đại học Nghệ An", type: "faculty", contactName: "Đầu mối Khoa Kinh tế", contactEmail: "kinhte@careerid.test", city: "Nghệ An", createdAt: "2026-10-12T08:00:00.000Z", seed: true },
    { id: "org-ttht", name: "Trung tâm Hỗ trợ sinh viên (đối tác tiềm năng)", type: "center", contactName: "Đầu mối Trung tâm", contactEmail: "trungtam@careerid.test", city: "Nghệ An", createdAt: "2026-11-18T08:00:00.000Z", seed: true },
  ];
  const programs: Program[] = [
    { id: "pg-cntt-k11", orgId: "org-cntt", name: "Đồng hành hồ sơ nghề nghiệp K11 CNTT", seats: 30, price: 7900000, code: "CNTT-K11", status: "active", paid: true, startAt: "2026-09-15T00:00:00.000Z", endAt: "2027-06-30T00:00:00.000Z", createdAt: "2026-09-05T08:00:00.000Z" },
    { id: "pg-kt-k12", orgId: "org-kt", name: "Hồ sơ thực tập Kế toán K12", seats: 30, price: 7900000, code: "KETOAN-K12", status: "contract", paid: false, startAt: "2027-01-10T00:00:00.000Z", endAt: "2027-07-30T00:00:00.000Z", createdAt: "2026-11-20T08:00:00.000Z", seed: true },
    { id: "pg-tt-pilot", orgId: "org-ttht", name: "Thí điểm định hướng nghề nghiệp năm nhất", seats: 30, price: 7900000, code: "NAMNHAT-27", status: "proposal", paid: false, startAt: "2027-02-15T00:00:00.000Z", endAt: "2027-06-15T00:00:00.000Z", createdAt: "2026-12-03T08:00:00.000Z", seed: true },
  ];

  // ===== Tài khoản demo =====
  const mk = async (id: string, email: string, name: string, role: User["role"], pass: string, extra: Partial<User> = {}): Promise<User> => {
    const salt = newSalt();
    return { id, email, name, role, salt, passHash: await hashPassword(pass, salt), status: "active", plan: "basic", createdAt: "2026-08-20T08:00:00.000Z", lastActiveAt: iso(NOW - 3600e3), emailVerified: true, ...extra };
  };
  const demoStudent = await mk("u-minhanh", "sinhvien@careerid.test", "Nguyễn Minh Anh", "student", "CareerID@2026", { plan: "plus", plusUntil: "2027-09-20T00:00:00.000Z", programId: "pg-cntt-k11", createdAt: "2026-09-16T08:00:00.000Z" });
  const admin = await mk("u-admin", "admin@careerid.test", "Quản trị CareerID", "admin", "Admin@2026", { createdAt: "2026-08-01T08:00:00.000Z" });
  const mentor = await mk("u-mentor", "mentor@careerid.test", "Trần Thu Hà", "mentor", "Mentor@2026", { createdAt: "2026-08-10T08:00:00.000Z" });
  const orgUser = await mk("u-khoa", "khoa@careerid.test", "Phạm Thị Hồng", "org", "Khoa@2026", { orgId: "org-cntt", createdAt: "2026-09-02T08:00:00.000Z" });
  const mentor2: User = { id: "u-mentor2", email: "mentor2@careerid.test", name: "Lê Quang Huy", role: "mentor", salt: "x", passHash: "!", status: "active", plan: "basic", createdAt: "2026-09-01T08:00:00.000Z", lastActiveAt: iso(NOW - 86400e3 * 2), seed: true };
  users.push(demoStudent, admin, mentor, orgUser, mentor2);

  buildDemoStudent(demoStudent.id, { profiles, activities, evidence, skills, cvs, shares, orders, services }, mentor.id);

  // ===== Sinh viên mô phỏng =====
  const START = new Date("2026-06-15").getTime();
  const SPAN = NOW - START;
  const N = 168;
  const usedNames = new Set<string>(["Nguyễn Minh Anh"]);
  for (let i = 0; i < N; i++) {
    const female = r() < 0.56;
    let name = "";
    do {
      name = `${pick(LAST)} ${pick(female ? MID_F : MID_M)} ${pick(female ? GIVEN_F : GIVEN_M)}`;
    } while (usedNames.has(name) || RESERVED.includes(name));
    usedNames.add(name);
    const created = START + Math.pow(r(), 0.62) * SPAN; // tăng trưởng dần về cuối kỳ
    const [major, faculty] = wpick(MAJOR_W.map((m) => [m[0], m[1]] as [string, string]), MAJOR_W.map((m) => m[2]));
    const year = wpick([1, 2, 3, 4], [34, 28, 22, 16]) as 1 | 2 | 3 | 4;
    const engaged = r();
    const id = "u-s" + i.toString().padStart(3, "0");
    const inProgram = major === "Công nghệ thông tin" && i % 5 === 0 && users.filter((u) => u.programId === "pg-cntt-k11").length < 22;
    const plusBuy = !inProgram && engaged > 0.62 && r() < 0.62;
    const lastActive = Math.min(NOW - r() * 3600e3, created + engaged * (NOW - created) * (0.7 + r() * 0.3) + 3600e3);
    const u: User = {
      id, email: `sv${i + 1}@sinhvien.test`, name, role: "student", salt: "x", passHash: "!",
      status: r() < 0.015 ? "locked" : "active",
      plan: inProgram || plusBuy ? "plus" : "basic",
      plusUntil: inProgram || plusBuy ? iso(created + 365 * 86400e3) : undefined,
      programId: inProgram ? "pg-cntt-k11" : undefined,
      createdAt: iso(created), lastActiveAt: iso(lastActive), emailVerified: r() < 0.8, seed: true,
    };
    users.push(u);
    const filled = engaged > 0.25;
    profiles.push({
      userId: id, fullName: name, headline: filled ? pick(["Thực tập sinh", "Sinh viên năm " + year, "Ứng viên thực tập"]) + " " + major : "",
      email: u.email, phone: filled && r() < 0.8 ? "09" + Math.floor(10000000 + r() * 89999999) : undefined,
      city: "Nghệ An", university: r() < 0.88 ? "Trường Đại học Nghệ An" : "Trường Đại học Vinh", faculty, major,
      cohort: `Khóa ${2027 - year}–${2031 - year}`, currentYear: year,
      summary: filled ? `Sinh viên năm ${year} ngành ${major}, đang tích lũy kinh nghiệm qua học tập, dự án và hoạt động câu lạc bộ. Mong muốn phát triển nghề nghiệp trong lĩnh vực ${major.toLowerCase()} tại doanh nghiệp năng động.` : "",
      careerGoal: filled ? "Tìm vị trí thực tập phù hợp ngành học" : "",
      targetRoleIds: filled ? [major === "Công nghệ thông tin" ? pick(["frontend", "backend", "data", "uiux"]) : major === "Kế toán" ? "accountant" : major === "Marketing" ? "marketing" : "business"] : [],
      education: filled ? [{ id: uid("ed"), school: "Trường Đại học Nghệ An", degree: "Cử nhân", major, from: `${2026 - year + 1}-09` }] : [],
      languages: engaged > 0.5 ? [{ name: "Tiếng Anh", level: pick(["Giao tiếp cơ bản", "B1", "TOEIC 550", "IELTS 5.5"]) }] : [],
      hobbies: "", avatar: undefined, updatedAt: iso(lastActive), seed: true,
    });
    const pool = ACT_POOL[major] || ACT_POOL.default;
    const nAct = engaged < 0.2 ? 0 : Math.min(pool.length, Math.floor(engaged * 6.5));
    for (let k = 0; k < nAct; k++) {
      const p = pool[k % pool.length];
      const at = created + (k / Math.max(1, nAct)) * (lastActive - created);
      const ym = new Date(at - r() * 120 * 86400e3).toISOString().slice(0, 7);
      const aid = `a-${id}-${k}`;
      const evIds: string[] = [];
      if (r() < 0.62) {
        const eid = `e-${id}-${k}`;
        evIds.push(eid);
        const verified = u.programId && r() < 0.35;
        evidence.push({
          id: eid, userId: id, title: (p.ty === "certificate" ? "Chứng chỉ " : "Minh chứng ") + p.t.toLowerCase(), kind: r() < 0.5 ? "link" : "file",
          url: "https://example.com/minh-chung", fileName: "minh-chung.pdf", size: Math.floor(80e3 + r() * 2e6), mime: "application/pdf",
          activityId: aid, status: verified ? "verified" : "attached", verifiedBy: verified ? "org-cntt" : undefined,
          sharing: r() < 0.5 ? "private" : "link", rightsConfirmed: true, createdAt: iso(at), seed: true,
        });
      }
      activities.push({
        id: aid, userId: id, title: p.t, type: p.ty, org: p.o, start: ym, end: ym, year: Math.max(1, Math.min(year, (k % year) + 1)) as 1, semester: (k % 2) + 1 as 1,
        role: p.r, context: p.o, contribution: p.c, outcome: p.out, skills: p.sk, evidenceIds: evIds,
        visibility: r() < 0.5 ? "portfolio" : "private", createdAt: iso(at), updatedAt: iso(at), revisions: [{ at: iso(at), note: "Tạo bản ghi" }], seed: true,
      });
    }
    const nSk = engaged < 0.3 ? 0 : 3 + Math.floor(engaged * 7);
    const skPool = [...new Set(pool.flatMap((p) => p.sk)), "Làm việc nhóm", "Giao tiếp", "Tiếng Anh", "Quản lý thời gian"];
    for (let k = 0; k < Math.min(nSk, skPool.length); k++)
      skills.push({ id: `s-${id}-${k}`, userId: id, name: skPool[k], category: k < 4 ? "hard" : "soft", level: (2 + Math.floor(r() * 3)) as 3, seed: true });
    const nCv = engaged < 0.35 ? 0 : u.plan === "plus" ? 1 + Math.floor(r() * 3) : 1;
    for (let k = 0; k < nCv; k++) {
      const ct = created + (0.3 + r() * 0.7) * (lastActive - created);
      cvs.push({
        id: `cv-${id}-${k}`, userId: id, name: `CV ${major}${k ? " – bản " + (k + 1) : ""}`, targetRole: profiles[profiles.length - 1].headline || major,
        templateId: wpick(TEMPLATE_IDS, TPL_W), theme: { ...DEFAULT_THEME }, sections: DEFAULT_SECTIONS, activityIds: [], skillIds: [], showQR: false,
        createdAt: iso(ct), updatedAt: iso(ct), versions: [], downloads: Math.floor(r() * 6), seed: true,
      });
    }
    // Đơn hàng
    if (plusBuy) {
      const t = created + r() * (lastActive - created) * 0.6;
      orders.push({ id: `o-p-${id}`, code: orderCode(t, i), userId: id, item: "plus", amount: 99000, net: 99000, status: "paid", method: r() < 0.7 ? "bank" : "ewallet", createdAt: iso(t), paidAt: iso(t + 3 * 3600e3), confirmedBy: "u-admin", seed: true });
    }
    if (engaged > 0.55 && year >= 3 && r() < 0.34) {
      const t = created + (0.4 + r() * 0.6) * (lastActive - created);
      const oid = `o-c-${id}`;
      const st: Order["status"] = t > NOW - 2 * 86400e3 ? "reviewing" : "paid";
      orders.push({ id: oid, code: orderCode(t, i + 500), userId: id, item: "cv_support", amount: 249000, net: Math.round(249000 / 1.1), status: st, method: "bank", createdAt: iso(t), paidAt: st === "paid" ? iso(t + 5 * 3600e3) : undefined, confirmedBy: st === "paid" ? "u-admin" : undefined, seed: true });
      if (st === "paid") {
        const age = (NOW - t) / 86400e3;
        const status: ServiceRequest["status"] = age > 6 ? "closed" : age > 3 ? "delivered" : age > 1.5 ? "in_progress" : age > 0.6 ? "assigned" : "new";
        services.push({
          id: `sv-${id}`, userId: id, orderId: oid, targetRole: profiles[profiles.length - 1].headline || "Thực tập sinh " + major, jobDesc: "Mô tả công việc do sinh viên cung cấp.", goal: "Hoàn thiện CV cho đợt thực tập",
          status, mentorId: status === "new" ? undefined : r() < 0.6 ? "u-mentor" : "u-mentor2", dueAt: iso(t + 3 * 86400e3), createdAt: iso(t),
          deliveredAt: status === "delivered" || status === "closed" ? iso(t + (1.5 + r() * 1.8) * 86400e3) : undefined,
          feedback: [], rating: status === "closed" ? (r() < 0.75 ? 5 : 4) : undefined, seed: true,
        });
      }
    }
    if (engaged > 0.6 && r() < 0.18) {
      const t = created + r() * (lastActive - created);
      orders.push({ id: `o-a-${id}`, code: orderCode(t, i + 900), userId: id, item: "plus", amount: 99000, net: 99000, status: r() < 0.5 ? "awaiting" : "cancelled", method: "bank", createdAt: iso(t), seed: true });
    }
    if (u.plan === "plus" && engaged > 0.7 && r() < 0.5)
      shares.push({ id: `sh-${id}`, userId: id, kind: "portfolio", label: "Portfolio công khai", createdAt: iso(lastActive - 86400e3 * 3), revoked: r() < 0.15, views: Math.floor(r() * 40), seed: true });
  }
  orders.push({ id: "o-prog-cntt", code: "CID-PG-0915", userId: "u-khoa", item: "program", amount: 7900000, net: Math.round(7900000 / 1.1), status: "paid", method: "bank", createdAt: "2026-09-10T08:00:00.000Z", paidAt: "2026-09-18T08:00:00.000Z", confirmedBy: "u-admin", programId: "pg-cntt-k11", seed: true });
  orders.push({ id: "o-prog-kt", code: "CID-PG-1121", userId: "u-khoa", item: "program", amount: 7900000, net: Math.round(7900000 / 1.1), status: "awaiting", method: "bank", createdAt: "2026-11-21T08:00:00.000Z", programId: "pg-kt-k12", note: "Chờ đến kỳ thanh toán theo hợp đồng", seed: true });

  // ===== Nhật ký mô phỏng =====
  for (const u of users.filter((x) => x.seed && x.role === "student"))
    audit.push({ id: uid("lg"), at: u.createdAt, actorId: u.id, actorName: u.name, action: "Tạo tài khoản", target: u.email, level: "info", seed: true });
  for (const o of orders.filter((x) => x.status === "paid"))
    audit.push({ id: uid("lg"), at: o.paidAt!, actorId: "u-admin", actorName: "Quản trị CareerID", action: "Xác nhận thanh toán", target: o.code, detail: o.item, level: "info", seed: true });
  audit.push({ id: uid("lg"), at: iso(NOW - 5 * 3600e3), actorName: "Khách", action: "Đăng nhập thất bại", target: "admin@careerid.test", detail: "Sai mật khẩu", level: "security", seed: true });
  audit.sort((a, b) => b.at.localeCompare(a.at));

  const messages: ContactMessage[] = [
    { id: "m1", name: "Đầu mối Trung tâm Hỗ trợ SV", email: "trungtam@careerid.test", org: "Trung tâm Hỗ trợ sinh viên", topic: "Chương trình tổ chức", message: "Chúng tôi muốn tìm hiểu chương trình đồng hành 30 suất cho sinh viên năm nhất học kỳ 2.", at: iso(NOW - 2 * 86400e3), status: "new", seed: true },
    { id: "m2", name: "Hoàng Thu Trang", email: "sv45@sinhvien.test", topic: "Hỗ trợ tài khoản", message: "Em muốn hỏi khi hết hạn Plus thì CV đã tạo có bị mất không ạ?", at: iso(NOW - 4 * 86400e3), status: "replied", seed: true },
    { id: "m3", name: "Đại diện doanh nghiệp tài trợ", email: "taitro@careerid.test", org: "Doanh nghiệp địa phương", topic: "Tài trợ / hợp tác", message: "Doanh nghiệp quan tâm tài trợ suất Plus cho sinh viên có hoàn cảnh khó khăn.", at: iso(NOW - 6 * 86400e3), status: "new", seed: true },
    { id: "m4", name: "Phan Đức Huy", email: "sv12@sinhvien.test", topic: "Góp ý sản phẩm", message: "Mong có thêm mẫu CV tiếng Anh cho ngành Logistics.", at: iso(NOW - 9 * 86400e3), status: "closed", seed: true },
  ];

  const settings = defaultSettings();
  const tplCfg: DBShape["settings"]["templates"] = {};
  TEMPLATE_IDS.forEach((t) => (tplCfg[t] = { enabled: true, plusOnly: ["spark", "executive", "evidence", "editorial", "midnight", "mosaic"].includes(t), featured: ["aurora", "journey", "evidence", "spark"].includes(t) }));
  settings.templates = tplCfg;

  db.replaceAll({
    users, profiles, activities, evidence, skills, cvs, shares, orders, services, orgs, programs, audit, messages,
    letters: [demoLetter(demoStudent.id)],
    notifications: demoNotifications(demoStudent.id),
    articles: DEFAULT_ARTICLES.map((a, i) => ({ ...a, id: "ar" + i, views: 0 })),
    faqs: DEFAULT_FAQS.map((f, i) => ({ ...f, id: "fq" + i })),
    settings,
    meta: { version: 2, seededAt: new Date().toISOString() },
  });
}

function orderCode(t: number, i: number) {
  const d = new Date(t);
  return `CID-${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}-${(1000 + i).toString(36).toUpperCase()}`;
}

function buildDemoStudent(
  userId: string,
  out: { profiles: Profile[]; activities: Activity[]; evidence: Evidence[]; skills: Skill[]; cvs: CVDoc[]; shares: Share[]; orders: Order[]; services: ServiceRequest[] },
  mentorId: string
) {
  out.profiles.push({
    userId,
    fullName: "Nguyễn Minh Anh",
    headline: "Thực tập sinh Lập trình Front-end",
    phone: "0912 345 678",
    email: "minhanh.sv@email.test",
    city: "TP. Vinh, Nghệ An",
    github: "github.com/minhanh-dev",
    website: "minhanh.dev",
    university: "Trường Đại học Nghệ An",
    faculty: "Khoa Công nghệ thông tin",
    major: "Công nghệ thông tin",
    cohort: "Khóa 2024–2028",
    currentYear: 3,
    studentCode: "K11A1-024",
    summary:
      "Sinh viên năm 3 ngành Công nghệ thông tin, yêu thích xây dựng sản phẩm web dễ dùng. Đã phụ trách giao diện trong 2 đồ án nhóm, thực tập 3 tháng tại doanh nghiệp phần mềm và duy trì hồ sơ có minh chứng từ năm nhất.",
    careerGoal: "Trở thành lập trình viên Front-end, hướng tới vị trí thực tập chính thức trong năm 2027.",
    targetRoleIds: ["frontend", "uiux"],
    education: [
      { id: "ed1", school: "Trường Đại học Nghệ An", degree: "Cử nhân", major: "Công nghệ thông tin", from: "2024-09", to: "2028-06", gpa: "3.42/4", note: "Học bổng khuyến khích học tập HK2 2025–2026" },
      { id: "ed2", school: "Trường THPT chuyên Phan Bội Châu", degree: "Tốt nghiệp THPT", major: "Chuyên Tin", from: "2021-09", to: "2024-06" },
    ],
    languages: [
      { name: "Tiếng Anh", level: "TOEIC 750" },
      { name: "Tiếng Nhật", level: "Sơ cấp N5" },
    ],
    hobbies: "Chạy bộ, nhiếp ảnh đường phố, đọc sách công nghệ",
    updatedAt: "2026-12-09T10:00:00.000Z",
  });
  const A = (id: string, a: Omit<Activity, "id" | "userId" | "createdAt" | "updatedAt" | "revisions" | "visibility"> & { visibility?: Activity["visibility"] }): Activity => ({
    id, userId, visibility: "portfolio", createdAt: a.start + "-15T08:00:00.000Z", updatedAt: a.start + "-20T08:00:00.000Z",
    revisions: [{ at: a.start + "-15T08:00:00.000Z", note: "Tạo bản ghi" }, { at: a.start + "-20T08:00:00.000Z", note: "Bổ sung kết quả và minh chứng" }], ...a,
  });
  out.activities.push(
    A("da1", { title: "Bài thực hành HTML/CSS đầu tiên", type: "course", org: "Học phần Nhập môn lập trình Web", start: "2024-11", end: "2024-12", year: 1, semester: 1, role: "Thực hiện cá nhân", context: "Bài tập nhập môn phát triển giao diện web năm nhất.", contribution: "Xây dựng trang giới thiệu cá nhân gồm 4 phần bằng HTML và CSS thuần.", outcome: "Hoàn thành bài thực hành đạt 9,5 điểm.", skills: ["HTML/CSS"], evidenceIds: ["de1"] }),
    A("da2", { title: "CLB Lập trình NAU Dev", type: "club", org: "Trường Đại học Nghệ An", start: "2024-10", end: undefined, year: 1, semester: 1, role: "Trưởng ban Kỹ thuật (từ 09/2025)", context: "CLB học thuật của Khoa Công nghệ thông tin, sinh hoạt hằng tuần.", contribution: "Tổ chức 8 buổi chia sẻ kiến thức về Git, React và kỹ năng làm đồ án.\nHướng dẫn 12 thành viên mới thiết lập môi trường lập trình.", outcome: "Hơn 150 lượt sinh viên tham gia các buổi chia sẻ.", skills: ["Lãnh đạo", "Thuyết trình", "Git"], evidenceIds: ["de2"] }),
    A("da3", { title: "Chứng chỉ Responsive Web Design", type: "certificate", org: "freeCodeCamp", start: "2024-12", end: "2024-12", year: 1, semester: 1, role: "", context: "Khóa học trực tuyến tự học trong kỳ nghỉ.", contribution: "Hoàn thành 5 dự án bắt buộc về bố cục responsive.", outcome: "Được cấp chứng chỉ 300 giờ học.", skills: ["Responsive design"], evidenceIds: ["de3"] }),
    A("da4", { title: "Website quản lý thư viện", type: "project", org: "Đồ án học phần Lập trình Web", start: "2025-03", end: "2025-05", year: 1, semester: 2, role: "Phụ trách giao diện · nhóm 4 người", context: "Đồ án học phần xây dựng ứng dụng web quản lý mượn trả sách.", contribution: "Thiết kế luồng mượn – trả và trang danh sách 2.000 đầu sách.\nKiểm thử dữ liệu nhập, phát hiện và sửa 18 lỗi trước buổi bảo vệ.", outcome: "Đồ án đạt 9,0 điểm, được chọn trình bày mẫu trước lớp.", skills: ["HTML/CSS", "JavaScript", "Kiểm thử"], link: "github.com/minhanh-dev/library", evidenceIds: ["de4", "de5"] }),
    A("da5", { title: "Tình nguyện Mùa hè xanh 2025", type: "volunteer", org: "Đoàn Thanh niên Trường Đại học Nghệ An", start: "2025-07", end: "2025-08", year: 1, semester: 3, role: "Tình nguyện viên · nhóm Tin học", context: "Chiến dịch tình nguyện hè tại huyện miền núi.", contribution: "Dạy tin học cơ bản cho 35 học sinh THCS trong 3 tuần.", outcome: "Nhận giấy khen của Đoàn trường.", skills: ["Giao tiếp", "Làm việc nhóm"], evidenceIds: ["de6"] }),
    A("da6", { title: "Giải Nhì Hackathon Sinh viên Nghệ An", type: "competition", org: "Tỉnh Đoàn Nghệ An", start: "2025-11", end: "2025-11", year: 2, semester: 1, role: "Trưởng nhóm · nhóm 3 người", context: "Cuộc thi lập trình 36 giờ chủ đề “Công nghệ vì cộng đồng”.", contribution: "Dẫn dắt nhóm xây dựng ứng dụng kết nối tình nguyện viên với các điểm cần hỗ trợ.\nPhát triển toàn bộ giao diện bằng React.", outcome: "Đạt giải Nhì trên 24 đội tham gia.", skills: ["React", "Lãnh đạo"], evidenceIds: ["de7"] }),
    A("da7", { title: "Portfolio cá nhân minhanh.dev", type: "project", org: "Dự án cá nhân", start: "2025-10", end: "2025-12", year: 2, semester: 1, role: "Thực hiện cá nhân", context: "Website giới thiệu bản thân và các dự án đã làm.", contribution: "Thiết kế và lập trình responsive bằng React, TypeScript.\nTối ưu ảnh và tải chậm thành phần.", outcome: "Đạt 98 điểm hiệu năng Lighthouse.", skills: ["React", "TypeScript", "Responsive design"], link: "minhanh.dev", evidenceIds: ["de8"] }),
    A("da8", { title: "Học bổng khuyến khích học tập", type: "award", org: "Trường Đại học Nghệ An", start: "2026-03", end: "2026-03", year: 2, semester: 2, role: "", context: "Xét theo kết quả học tập và rèn luyện HK2 2025–2026.", contribution: "Đạt điểm trung bình học kỳ 3,68/4.", outcome: "Nhận học bổng loại Khá.", skills: [], evidenceIds: ["de9"] }),
    A("da9", { title: "TOEIC 750", type: "certificate", org: "IIG Việt Nam", start: "2026-04", end: "2026-04", year: 2, semester: 2, role: "", context: "Kỳ thi TOEIC Listening & Reading.", contribution: "Tự ôn luyện 3 tháng.", outcome: "Đạt 750/990 điểm.", skills: ["Tiếng Anh"], evidenceIds: ["de10"] }),
    A("da10", { title: "Thực tập sinh Front-end", type: "internship", org: "Công ty Phần mềm Sông Lam (mô phỏng)", start: "2026-06", end: "2026-08", year: 2, semester: 3, role: "Thực tập sinh Front-end", context: "Kỳ thực tập hè tại doanh nghiệp phần mềm phát triển hệ thống quản lý bán hàng.", contribution: "Xây dựng 6 màn hình quản lý đơn hàng bằng React và TypeScript.\nPhối hợp với back-end để chuyển phân trang sang phía máy chủ.\nViết tài liệu hướng dẫn sử dụng cho 12 nhân viên vận hành.", outcome: "Giảm 35% thời gian tải trang danh sách đơn hàng.", skills: ["React", "TypeScript", "REST API", "Git"], evidenceIds: ["de11"] }),
    A("da11", { title: "Đồ án quản lý ký túc xá", type: "project", org: "Học phần Công nghệ phần mềm", start: "2026-09", end: undefined, year: 3, semester: 1, role: "Phụ trách giao diện và kiểm thử · nhóm 5 người", context: "Đồ án xây dựng hệ thống quản lý phòng, hợp đồng và hóa đơn ký túc xá.", contribution: "Phụ trách chức năng quản lý phòng và kiểm tra dữ liệu nhập.\nViết 40 ca kiểm thử giao diện.", outcome: "Đang thực hiện — dự kiến bảo vệ 01/2027.", skills: ["React", "Kiểm thử"], evidenceIds: [], visibility: "private" }),
  );
  const E = (id: string, e: Omit<Evidence, "id" | "userId" | "createdAt" | "rightsConfirmed"> & { rightsConfirmed?: boolean; createdAt?: string }): Evidence => ({
    id, userId, rightsConfirmed: true, createdAt: "2026-05-20T08:00:00.000Z", ...e,
  });
  out.evidence.push(
    E("de1", { title: "Sản phẩm thực hành HTML/CSS", kind: "link", url: "https://github.com/", activityId: "da1", status: "attached", sharing: "public", createdAt: "2024-12-10T08:00:00.000Z" }),
    E("de2", { title: "Quyết định bổ nhiệm Trưởng ban Kỹ thuật CLB", kind: "file", fileName: "quyet-dinh-clb.pdf", mime: "application/pdf", size: 182000, activityId: "da2", status: "verified", verifiedBy: "org-cntt", verifiedAt: "2025-09-20T08:00:00.000Z", sharing: "public", issuer: "Khoa Công nghệ thông tin" }),
    E("de3", { title: "Chứng chỉ Responsive Web Design", kind: "certificate", url: "https://www.freecodecamp.org/", activityId: "da3", status: "attached", sharing: "public", issuer: "freeCodeCamp", issuedAt: "2024-12" }),
    E("de4", { title: "Báo cáo đồ án quản lý thư viện", kind: "file", fileName: "bao-cao-do-an-thu-vien.pdf", mime: "application/pdf", size: 2400000, activityId: "da4", status: "attached", sharing: "link", note: "Sản phẩm nhóm — đã được 4 thành viên đồng ý chia sẻ" }),
    E("de5", { title: "Mã nguồn website thư viện", kind: "link", url: "https://github.com/", activityId: "da4", status: "attached", sharing: "public" }),
    E("de6", { title: "Giấy khen Mùa hè xanh 2025", kind: "image", fileName: "giay-khen-mhx.jpg", mime: "image/jpeg", size: 640000, activityId: "da5", status: "verified", verifiedBy: "org-cntt", verifiedAt: "2025-09-05T08:00:00.000Z", sharing: "public", issuer: "Đoàn Thanh niên trường" }),
    E("de7", { title: "Giấy chứng nhận Giải Nhì Hackathon", kind: "certificate", fileName: "chung-nhan-hackathon.pdf", mime: "application/pdf", size: 420000, activityId: "da6", status: "verified", verifiedBy: "org-cntt", verifiedAt: "2025-12-02T08:00:00.000Z", sharing: "public", issuer: "Tỉnh Đoàn Nghệ An" }),
    E("de8", { title: "Website portfolio trực tuyến", kind: "link", url: "https://example.com/", activityId: "da7", status: "attached", sharing: "public" }),
    E("de9", { title: "Quyết định học bổng HK2 2025–2026", kind: "file", fileName: "quyet-dinh-hoc-bong.pdf", mime: "application/pdf", size: 210000, activityId: "da8", status: "self", sharing: "private", verifyRequest: { orgId: "org-cntt", at: "2026-12-08T08:00:00.000Z", state: "pending" } }),
    E("de10", { title: "Phiếu điểm TOEIC 750", kind: "certificate", fileName: "toeic-750.pdf", mime: "application/pdf", size: 300000, activityId: "da9", status: "attached", sharing: "link", issuer: "IIG Việt Nam", issuedAt: "2026-04" }),
    E("de11", { title: "Giấy xác nhận hoàn thành thực tập", kind: "file", fileName: "xac-nhan-thuc-tap.pdf", mime: "application/pdf", size: 350000, activityId: "da10", status: "attached", sharing: "private", note: "Không chia sẻ tài liệu nội bộ của doanh nghiệp" }),
  );
  const S = (id: string, name: string, category: Skill["category"], level: Skill["level"]): Skill => ({ id, userId, name, category, level });
  out.skills.push(
    S("dk1", "HTML/CSS", "hard", 5), S("dk2", "JavaScript", "hard", 4), S("dk3", "TypeScript", "hard", 4), S("dk4", "React", "hard", 4),
    S("dk5", "Responsive design", "hard", 5), S("dk6", "REST API", "hard", 3), S("dk7", "Kiểm thử", "hard", 3), S("dk8", "Git", "tool", 4),
    S("dk9", "Figma", "tool", 3), S("dk10", "Làm việc nhóm", "soft", 5), S("dk11", "Thuyết trình", "soft", 4), S("dk12", "Lãnh đạo", "soft", 4),
  );
  const allAct = ["da10", "da7", "da4", "da6", "da2", "da3", "da9", "da8"];
  const core = (over: Partial<CVDoc>): CVDoc => ({
    id: "", userId, name: "", targetRole: "", templateId: "aurora", theme: { ...DEFAULT_THEME }, sections: DEFAULT_SECTIONS.map((s) => ({ ...s })),
    activityIds: allAct, skillIds: ["dk1", "dk2", "dk3", "dk4", "dk5", "dk6", "dk8", "dk9", "dk10", "dk11"], showQR: true,
    createdAt: "2026-10-02T08:00:00.000Z", updatedAt: "2026-12-09T08:00:00.000Z", versions: [], downloads: 4, ...over,
  });
  const cv1 = core({ id: "dcv1", name: "CV Front-end – Thực tập 2027", targetRole: "Thực tập sinh Lập trình Front-end", frameworkId: "frontend", templateId: "aurora" });
  cv1.versions = [
    { id: "v1", at: "2026-10-02T08:00:00.000Z", label: "Bản đầu tiên", snapshot: { ...cv1, templateId: "nordic", activityIds: ["da4", "da6", "da2"] } as any },
    { id: "v2", at: "2026-11-15T08:00:00.000Z", label: "Sau phản hồi của người hướng dẫn", snapshot: { ...cv1 } as any },
  ];
  const cv2 = core({ id: "dcv2", name: "CV tiếng Anh – Software Intern", targetRole: "Software Engineering Intern", frameworkId: "frontend", templateId: "ivy", theme: { ...DEFAULT_THEME, lang: "en", color: "#14123A", font: "Lora", photo: false }, createdAt: "2026-11-20T08:00:00.000Z", downloads: 2 });
  const cv3 = core({ id: "dcv3", name: "CV Minh chứng – Ngày hội việc làm", targetRole: "Lập trình viên Front-end", frameworkId: "frontend", templateId: "evidence", sections: DEFAULT_SECTIONS.map((s) => ({ ...s, visible: s.key === "hobbies" ? false : true })), createdAt: "2026-12-05T08:00:00.000Z", downloads: 1 });
  out.cvs.push(cv1, cv2, cv3);
  out.shares.push({ id: "dsh1", userId, kind: "portfolio", label: "Portfolio – Ngày hội việc làm 12/2026", createdAt: "2026-12-05T08:00:00.000Z", expiresAt: "2027-03-31T00:00:00.000Z", revoked: false, views: 23, lastViewAt: "2026-12-10T15:00:00.000Z" });
  out.shares.push({ id: "dsh2", userId, kind: "cv", refId: "dcv1", label: "CV gửi đợt thực tập hè", createdAt: "2026-11-16T08:00:00.000Z", revoked: true, views: 7 });
  out.orders.push({ id: "do1", code: "CID-0920-MA01", userId, item: "plus", amount: 99000, net: 99000, status: "paid", method: "bank", createdAt: "2026-09-20T08:00:00.000Z", paidAt: "2026-09-20T10:00:00.000Z", confirmedBy: "u-admin", note: "Kích hoạt qua chương trình CNTT-K11" });
  out.orders.push({ id: "do2", code: "CID-1102-MA02", userId, item: "cv_support", amount: 249000, net: Math.round(249000 / 1.1), status: "paid", method: "ewallet", createdAt: "2026-11-02T08:00:00.000Z", paidAt: "2026-11-02T11:00:00.000Z", confirmedBy: "u-admin" });
  out.services.push({
    id: "dsv1", userId, orderId: "do2", cvId: "dcv1", targetRole: "Thực tập sinh Front-end", jobDesc: "Thực tập 3–6 tháng, làm việc với React, TypeScript, REST API; ưu tiên ứng viên có sản phẩm cá nhân.", goal: "Chuẩn bị CV cho đợt tuyển thực tập tháng 01/2027",
    status: "closed", mentorId, dueAt: "2026-11-05T08:00:00.000Z", createdAt: "2026-11-02T11:00:00.000Z", deliveredAt: "2026-11-04T16:00:00.000Z", rating: 5,
    feedback: [
      { id: "f1", at: "2026-11-03T09:00:00.000Z", by: mentorId, byName: "Trần Thu Hà", section: "Kinh nghiệm", text: "Đưa kỳ thực tập lên đầu và mở đầu bằng kết quả “giảm 35% thời gian tải trang” — đây là điểm mạnh nhất của hồ sơ." },
      { id: "f2", at: "2026-11-03T09:20:00.000Z", by: mentorId, byName: "Trần Thu Hà", section: "Dự án", text: "Đồ án thư viện: ghi rõ quy mô nhóm 4 người và phần việc cá nhân như hiện tại là tốt. Nên gắn liên kết mã nguồn." },
      { id: "f3", at: "2026-11-04T15:30:00.000Z", by: mentorId, byName: "Trần Thu Hà", section: "Tổng thể", text: "Rút gọn phần giới thiệu còn 2 câu, chuyển hoạt động tình nguyện xuống cuối để CV vừa 1 trang." },
    ],
  });
}

function demoLetter(userId: string) {
  return {
    id: "dl1", userId, cvId: "dcv1", company: "Công ty Phần mềm (ví dụ)", position: "Thực tập sinh Front-end", recipient: "Bộ phận Tuyển dụng",
    opening: "Em là Nguyễn Minh Anh, sinh viên năm 3 ngành Công nghệ thông tin, Trường Đại học Nghệ An. Em viết thư này để ứng tuyển vị trí Thực tập sinh Front-end được đăng tuyển trên trang của Quý công ty.",
    body: "Trong kỳ thực tập hè 2026, em đã xây dựng 6 màn hình quản lý đơn hàng bằng React và TypeScript, góp phần giảm 35% thời gian tải trang danh sách. Ở trường, em phụ trách giao diện trong đồ án quản lý thư viện và dẫn dắt nhóm đạt giải Nhì Hackathon Sinh viên Nghệ An.\n\nEm mong muốn được học hỏi trong môi trường chuyên nghiệp của Quý công ty và đóng góp vào các sản phẩm phục vụ người dùng thực tế. Hồ sơ minh chứng của em có thể xem qua mã QR trên CV.",
    closing: "Em xin chân thành cảm ơn Quý công ty đã dành thời gian xem xét hồ sơ và rất mong có cơ hội được trao đổi trực tiếp.",
    templateId: "modern" as const, color: "#4338F5", createdAt: "2026-12-06T08:00:00.000Z", updatedAt: "2026-12-06T08:00:00.000Z",
  };
}

function demoNotifications(userId: string) {
  return [
    { id: "n1", userId, title: "Đến mốc cập nhật học kỳ", body: "HK1 2026–2027 sắp kết thúc. Hãy ghi lại tiến độ đồ án ký túc xá và minh chứng mới.", link: "/app/hanh-trinh", at: "2026-12-10T07:00:00.000Z", read: false, tone: "warning" as const },
    { id: "n2", userId, title: "Yêu cầu xác nhận minh chứng đã gửi", body: "Khoa Công nghệ thông tin đang xem xét “Quyết định học bổng HK2 2025–2026”.", link: "/app/minh-chung", at: "2026-12-08T08:05:00.000Z", read: false, tone: "info" as const },
    { id: "n3", userId, title: "Portfolio có 5 lượt xem mới", body: "Liên kết “Portfolio – Ngày hội việc làm 12/2026” vừa được mở 5 lần.", link: "/app/chia-se", at: "2026-12-07T15:00:00.000Z", read: true, tone: "success" as const },
    { id: "n4", userId, title: "Người hướng dẫn đã hoàn thành phản hồi CV", body: "Trần Thu Hà đã gửi 3 góp ý cho “CV Front-end – Thực tập 2027”.", link: "/app/dich-vu", at: "2026-11-04T16:00:00.000Z", read: true, tone: "success" as const },
  ];
}
