// ===== Mô hình dữ liệu CareerID =====
// Toàn bộ thực thể được lưu qua lớp db (src/lib/db.ts). Trường `seed: true`
// đánh dấu dữ liệu mẫu mô phỏng để quản trị viên có thể xóa riêng.

export type Role = "student" | "mentor" | "org" | "admin";
export type Plan = "basic" | "plus";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  passHash: string;
  salt: string;
  status: "active" | "locked";
  plan: Plan;
  plusUntil?: string;
  orgId?: string; // tài khoản cán bộ tổ chức
  programId?: string; // sinh viên tham gia chương trình
  createdAt: string;
  lastActiveAt?: string;
  emailVerified?: boolean;
  seed?: boolean;
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  major: string;
  from: string; // YYYY-MM
  to?: string;
  gpa?: string;
  note?: string;
}

export interface Language {
  name: string;
  level: string;
}

export interface Profile {
  userId: string;
  fullName: string;
  headline: string;
  avatar?: string;
  dob?: string;
  gender?: string;
  phone?: string;
  email?: string;
  city?: string;
  website?: string;
  linkedin?: string;
  github?: string;
  university: string;
  faculty: string;
  major: string;
  cohort: string;
  currentYear: 1 | 2 | 3 | 4 | 5;
  studentCode?: string;
  summary: string;
  careerGoal: string;
  targetRoleIds: string[];
  education: Education[];
  languages: Language[];
  hobbies: string;
  updatedAt: string;
  seed?: boolean;
}

export type ActivityType =
  | "course"
  | "project"
  | "club"
  | "competition"
  | "internship"
  | "job"
  | "volunteer"
  | "certificate"
  | "award"
  | "research"
  | "other";

export interface Revision {
  at: string;
  note: string;
}

export interface Activity {
  id: string;
  userId: string;
  title: string;
  type: ActivityType;
  org: string;
  start: string; // YYYY-MM
  end?: string;
  year: 1 | 2 | 3 | 4 | 5;
  semester: 1 | 2 | 3; // 3 = học kỳ hè
  role: string;
  context: string;
  contribution: string;
  outcome: string;
  skills: string[];
  link?: string;
  evidenceIds: string[];
  visibility: "private" | "portfolio";
  pinned?: boolean;
  createdAt: string;
  updatedAt: string;
  revisions: Revision[];
  seed?: boolean;
}

export type EvidenceStatus = "self" | "attached" | "verified";

export interface Evidence {
  id: string;
  userId: string;
  title: string;
  kind: "file" | "image" | "link" | "certificate";
  fileId?: string;
  fileName?: string;
  mime?: string;
  size?: number;
  url?: string;
  activityId?: string;
  status: EvidenceStatus;
  verifyRequest?: { orgId: string; at: string; state: "pending" | "approved" | "rejected"; note?: string };
  verifiedBy?: string;
  verifiedAt?: string;
  sharing: "private" | "link" | "public";
  rightsConfirmed: boolean;
  issuer?: string;
  issuedAt?: string;
  note?: string;
  createdAt: string;
  seed?: boolean;
}

export interface Skill {
  id: string;
  userId: string;
  name: string;
  category: "hard" | "soft" | "tool" | "language";
  level: 1 | 2 | 3 | 4 | 5;
  note?: string;
  seed?: boolean;
}

export type SectionKey =
  | "summary"
  | "education"
  | "experience"
  | "projects"
  | "activities"
  | "awards"
  | "certificates"
  | "skills"
  | "languages"
  | "hobbies"
  | "evidence";

export interface CVTheme {
  color: string;
  font: string;
  size: "sm" | "md" | "lg";
  spacing: "tight" | "normal" | "airy";
  photo: boolean;
  lang: "vi" | "en";
}

export interface CVCore {
  name: string;
  targetRole: string;
  frameworkId?: string;
  templateId: string;
  theme: CVTheme;
  sections: { key: SectionKey; visible: boolean }[];
  activityIds: string[];
  skillIds: string[];
  headline?: string;
  summary?: string;
  showQR: boolean;
}

export interface CVVersion {
  id: string;
  at: string;
  label: string;
  snapshot: CVCore;
}

export interface CVDoc extends CVCore {
  id: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  versions: CVVersion[];
  downloads: number;
  seed?: boolean;
}

export interface CoverLetter {
  id: string;
  userId: string;
  cvId?: string;
  company: string;
  position: string;
  recipient: string;
  opening: string;
  body: string;
  closing: string;
  templateId: "classic" | "modern" | "bold";
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface Share {
  id: string;
  userId: string;
  kind: "portfolio" | "cv";
  refId?: string;
  label: string;
  createdAt: string;
  expiresAt?: string;
  revoked: boolean;
  views: number;
  lastViewAt?: string;
  seed?: boolean;
}

export type OrderItem = "plus" | "cv_support" | "program";
export type OrderStatus = "awaiting" | "reviewing" | "paid" | "cancelled" | "refunded";

export interface Order {
  id: string;
  code: string;
  userId: string;
  item: OrderItem;
  amount: number;
  net: number;
  status: OrderStatus;
  method: "bank" | "ewallet";
  createdAt: string;
  paidAt?: string;
  confirmedBy?: string;
  note?: string;
  programId?: string;
  seed?: boolean;
}

export type ServiceStatus = "new" | "assigned" | "in_progress" | "delivered" | "closed";

export interface Feedback {
  id: string;
  at: string;
  by: string;
  byName: string;
  section?: string;
  text: string;
}

export interface ServiceRequest {
  id: string;
  userId: string;
  orderId?: string;
  cvId?: string;
  targetRole: string;
  jobDesc: string;
  goal: string;
  status: ServiceStatus;
  mentorId?: string;
  dueAt: string;
  createdAt: string;
  deliveredAt?: string;
  feedback: Feedback[];
  rating?: number;
  seed?: boolean;
}

export interface Organization {
  id: string;
  name: string;
  type: "faculty" | "school" | "center" | "sponsor";
  contactName: string;
  contactEmail: string;
  city: string;
  createdAt: string;
  seed?: boolean;
}

export interface Program {
  id: string;
  orgId: string;
  name: string;
  seats: number;
  price: number;
  code: string;
  status: "proposal" | "contract" | "active" | "completed";
  paid: boolean;
  startAt: string;
  endAt: string;
  createdAt: string;
  seed?: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  link?: string;
  at: string;
  read: boolean;
  tone?: "info" | "success" | "warning";
}

export interface AuditLog {
  id: string;
  at: string;
  actorId?: string;
  actorName: string;
  action: string;
  target?: string;
  detail?: string;
  level: "info" | "warn" | "security";
  seed?: boolean;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  cover: string;
  readMin: number;
  status: "draft" | "published";
  publishedAt: string;
  author: string;
  views: number;
}

export interface FAQ {
  id: string;
  q: string;
  a: string;
  group: string;
  order: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  org?: string;
  topic: string;
  message: string;
  at: string;
  status: "new" | "replied" | "closed";
  seed?: boolean;
}

export interface TemplateConfig {
  enabled: boolean;
  plusOnly: boolean;
  featured: boolean;
}

export interface Settings {
  siteName: string;
  prices: { plus: number; cvSupport: number; program: number };
  bank: { bankName: string; account: string; holder: string };
  contactEmail: string;
  announcement: { enabled: boolean; text: string; tone: "brand" | "sun" | "ink" };
  registrationOpen: boolean;
  maintenance: boolean;
  storage: { basicMB: number; plusMB: number };
  basicCvLimit: number;
  templates: Record<string, TemplateConfig>;
  updatedAt: string;
}

export interface DBShape {
  users: User[];
  profiles: Profile[];
  activities: Activity[];
  evidence: Evidence[];
  skills: Skill[];
  cvs: CVDoc[];
  letters: CoverLetter[];
  shares: Share[];
  orders: Order[];
  services: ServiceRequest[];
  orgs: Organization[];
  programs: Program[];
  notifications: Notification[];
  audit: AuditLog[];
  articles: Article[];
  faqs: FAQ[];
  messages: ContactMessage[];
  settings: Settings;
  meta: { version: number; seededAt?: string; seedRemoved?: boolean };
}
