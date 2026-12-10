import { useSyncExternalStore } from "react";
import { audit, db, notify, setActor, useDB } from "./db";
import type { Profile, Role, User } from "./types";
import { addDays, nowISO, uid } from "./util";

const SESSION_KEY = "careerid.session";
const ITER = 60000;

const enc = new TextEncoder();
const toHex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");

export function newSalt() {
  const a = new Uint8Array(16);
  crypto.getRandomValues(a);
  return toHex(a.buffer);
}

/** PBKDF2-SHA256 — mật khẩu không bao giờ được lưu dạng gốc */
export async function hashPassword(password: string, salt: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: ITER },
    key,
    256
  );
  return toHex(bits);
}

export function passwordStrength(p: string) {
  let s = 0;
  if (p.length >= 8) s++;
  if (p.length >= 12) s++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  const labels = ["Rất yếu", "Yếu", "Trung bình", "Khá", "Mạnh", "Rất mạnh"];
  return { score: s, label: labels[s] };
}

// ===== Phiên đăng nhập =====
type Session = { userId: string; at: string } | null;
let session: Session = null;
const subs = new Set<() => void>();
try {
  session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
} catch {
  session = null;
}
window.addEventListener("storage", (e) => {
  if (e.key === SESSION_KEY) {
    try {
      session = JSON.parse(e.newValue || "null");
    } catch {
      session = null;
    }
    subs.forEach((f) => f());
  }
});

function setSession(s: Session) {
  session = s;
  if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  else localStorage.removeItem(SESSION_KEY);
  subs.forEach((f) => f());
}

export function currentUser(): User | undefined {
  if (!session) return undefined;
  return db.get("users", session.userId);
}

export function useSession() {
  useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => session
  );
  const user = useDB((s) => (session ? s.users.find((u) => u.id === session!.userId) : undefined));
  if (user) setActor({ id: user.id, name: user.name });
  else setActor({ name: "Khách" });
  return user;
}

export const isPlus = (u?: User) => !!u && u.plan === "plus" && (!u.plusUntil || new Date(u.plusUntil) > new Date());

export const roleHome = (r: Role) =>
  r === "admin" ? "/admin" : r === "mentor" ? "/mentor" : r === "org" ? "/to-chuc" : "/app";

export const roleLabel: Record<Role, string> = {
  student: "Sinh viên",
  mentor: "Người hướng dẫn",
  org: "Cán bộ tổ chức",
  admin: "Quản trị viên",
};

export class AuthError extends Error {}

export async function login(email: string, password: string) {
  const u = db.all("users").find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
  if (!u || u.passHash === "!") {
    audit("Đăng nhập thất bại", email, "Không tìm thấy tài khoản", "security");
    throw new AuthError("Email hoặc mật khẩu không đúng.");
  }
  const h = await hashPassword(password, u.salt);
  if (h !== u.passHash) {
    setActor({ id: u.id, name: u.name });
    audit("Đăng nhập thất bại", u.email, "Sai mật khẩu", "security");
    throw new AuthError("Email hoặc mật khẩu không đúng.");
  }
  if (u.status === "locked") {
    throw new AuthError("Tài khoản đang bị tạm khóa. Vui lòng liên hệ quản trị viên.");
  }
  db.update("users", u.id, { lastActiveAt: nowISO() });
  setActor({ id: u.id, name: u.name });
  audit("Đăng nhập", u.email);
  setSession({ userId: u.id, at: nowISO() });
  return u;
}

export function logout() {
  const u = currentUser();
  if (u) audit("Đăng xuất", u.email);
  setSession(null);
}

export function emptyProfile(userId: string, name: string, email: string): Profile {
  return {
    userId,
    fullName: name,
    headline: "",
    email,
    university: "Trường Đại học Nghệ An",
    faculty: "",
    major: "",
    cohort: "",
    currentYear: 1,
    summary: "",
    careerGoal: "",
    targetRoleIds: [],
    education: [],
    languages: [],
    hobbies: "",
    updatedAt: nowISO(),
  };
}

export async function register(input: {
  name: string;
  email: string;
  password: string;
  major?: string;
  year?: number;
  programCode?: string;
}) {
  const s = db.s.settings;
  if (!s.registrationOpen) throw new AuthError("Hệ thống đang tạm dừng nhận đăng ký mới.");
  const email = input.email.trim().toLowerCase();
  if (db.all("users").some((u) => u.email.toLowerCase() === email))
    throw new AuthError("Email này đã được đăng ký. Hãy đăng nhập hoặc dùng email khác.");
  let programId: string | undefined;
  if (input.programCode) {
    const p = db.all("programs").find((x) => x.code.toUpperCase() === input.programCode!.trim().toUpperCase());
    if (!p) throw new AuthError("Mã chương trình không hợp lệ.");
    const used = db.all("users").filter((u) => u.programId === p.id).length;
    if (used >= p.seats) throw new AuthError("Chương trình này đã đủ số suất.");
    programId = p.id;
  }
  const salt = newSalt();
  const passHash = await hashPassword(input.password, salt);
  const user: User = {
    id: uid("u"),
    email,
    name: input.name.trim(),
    role: "student",
    passHash,
    salt,
    status: "active",
    plan: programId ? "plus" : "basic",
    plusUntil: programId ? addDays(nowISO(), 365) : undefined,
    programId,
    createdAt: nowISO(),
    lastActiveAt: nowISO(),
    emailVerified: false,
  };
  db.insert("users", user);
  const profile = emptyProfile(user.id, user.name, email);
  profile.major = input.major || "";
  profile.currentYear = (input.year as Profile["currentYear"]) || 1;
  db.insert("profiles", profile);
  setActor({ id: user.id, name: user.name });
  audit("Tạo tài khoản", email, programId ? "Qua mã chương trình" : "Tự đăng ký");
  notify(
    user.id,
    "Chào mừng bạn đến với CareerID!",
    "Bắt đầu bằng việc hoàn thiện hồ sơ nền và ghi lại hoạt động đầu tiên của bạn.",
    "/app/ho-so",
    "success"
  );
  if (programId)
    notify(user.id, "Bạn đã tham gia chương trình đồng hành", "Tài khoản được kích hoạt CareerID Plus trong 12 tháng.", "/app/dich-vu", "success");
  setSession({ userId: user.id, at: nowISO() });
  return user;
}

export async function changePassword(userId: string, oldPass: string, newPass: string) {
  const u = db.get("users", userId);
  if (!u) throw new AuthError("Không tìm thấy tài khoản.");
  if ((await hashPassword(oldPass, u.salt)) !== u.passHash) throw new AuthError("Mật khẩu hiện tại không đúng.");
  const salt = newSalt();
  db.update("users", userId, { salt, passHash: await hashPassword(newPass, salt) });
  audit("Đổi mật khẩu", u.email, undefined, "security");
}

export async function adminResetPassword(userId: string, newPass: string) {
  const salt = newSalt();
  const u = db.update("users", userId, { salt, passHash: await hashPassword(newPass, salt) });
  audit("Đặt lại mật khẩu (quản trị)", u?.email, undefined, "security");
}

export function deleteAccount(userId: string) {
  const u = db.get("users", userId);
  for (const k of ["activities", "evidence", "skills", "cvs", "letters", "shares", "notifications"] as const)
    db.remove(k, (x: any) => x.userId === userId);
  db.remove("profiles", (p) => p.userId === userId);
  db.remove("users", userId);
  audit("Xóa tài khoản theo yêu cầu", u?.email, "Đã xóa toàn bộ dữ liệu cá nhân", "security");
  if (session?.userId === userId) setSession(null);
}

export const DEMO_ACCOUNTS = [
  { role: "student" as Role, label: "Sinh viên", email: "sinhvien@careerid.test", password: "CareerID@2026", desc: "Hồ sơ Năm 3 · CareerID Plus" },
  { role: "admin" as Role, label: "Quản trị viên", email: "admin@careerid.test", password: "Admin@2026", desc: "Toàn quyền hệ thống" },
  { role: "mentor" as Role, label: "Người hướng dẫn", email: "mentor@careerid.test", password: "Mentor@2026", desc: "Biên tập CV chuyên sâu" },
  { role: "org" as Role, label: "Khoa / Trường", email: "khoa@careerid.test", password: "Khoa@2026", desc: "Báo cáo tổng hợp chương trình" },
];
