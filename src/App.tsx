import { lazy, Suspense, useEffect } from "react";
import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { UIProvider, useUI } from "./components/ui";
import { db } from "./lib/db";
import { roleHome, useSession } from "./lib/auth";
import type { Role } from "./lib/types";
import PublicLayout from "./layouts/PublicLayout";
import Home from "./pages/public/Home";
import Templates from "./pages/public/Templates";
import Pricing from "./pages/public/Pricing";
import { Login, Register, Forgot } from "./pages/public/Auth";

const ForSchools = lazy(() => import("./pages/public/ForSchools"));
const About = lazy(() => import("./pages/public/About"));
const Guides = lazy(() => import("./pages/public/Guides"));
const Article = lazy(() => import("./pages/public/Guides").then((m) => ({ default: m.ArticlePage })));
const Contact = lazy(() => import("./pages/public/Contact"));
const FAQPage = lazy(() => import("./pages/public/FAQPage"));
const Legal = lazy(() => import("./pages/public/Legal"));
const PublicPortfolio = lazy(() => import("./pages/public/PublicShare"));
const PublicCV = lazy(() => import("./pages/public/PublicShare").then((m) => ({ default: m.PublicCV })));
const PrintCV = lazy(() => import("./pages/app/Print"));
const PrintLetter = lazy(() => import("./pages/app/Print").then((m) => ({ default: m.PrintLetter })));

const AppLayout = lazy(() => import("./layouts/AppLayout"));
const Dashboard = lazy(() => import("./pages/app/Dashboard"));
const ProfilePage = lazy(() => import("./pages/app/Profile"));
const Timeline = lazy(() => import("./pages/app/Timeline"));
const EvidencePage = lazy(() => import("./pages/app/Evidence"));
const SkillsPage = lazy(() => import("./pages/app/Skills"));
const CVList = lazy(() => import("./pages/app/CVList"));
const CVEditor = lazy(() => import("./pages/app/CVEditor"));
const Letters = lazy(() => import("./pages/app/Letters"));
const Sharing = lazy(() => import("./pages/app/Sharing"));
const Services = lazy(() => import("./pages/app/Services"));
const Checkout = lazy(() => import("./pages/app/Checkout"));
const SettingsPage = lazy(() => import("./pages/app/Settings"));
const Notifications = lazy(() => import("./pages/app/Notifications"));

const PortalLayout = lazy(() => import("./layouts/PortalLayout"));
const MentorHome = lazy(() => import("./pages/portal/Mentor"));
const OrgHome = lazy(() => import("./pages/portal/Org"));
const OrgVerify = lazy(() => import("./pages/portal/Org").then((m) => ({ default: m.OrgVerify })));

const AdminLayout = lazy(() => import("./layouts/AdminLayout"));
const AdminOverview = lazy(() => import("./pages/admin/Overview"));
const AdminGates = lazy(() => import("./pages/admin/Gates"));
const AdminUsers = lazy(() => import("./pages/admin/Users"));
const AdminOrders = lazy(() => import("./pages/admin/Orders"));
const AdminServices = lazy(() => import("./pages/admin/ServicesAdmin"));
const AdminOrgs = lazy(() => import("./pages/admin/Orgs"));
const AdminTemplates = lazy(() => import("./pages/admin/TemplatesAdmin"));
const AdminContent = lazy(() => import("./pages/admin/Content"));
const AdminInbox = lazy(() => import("./pages/admin/Inbox"));
const AdminAudit = lazy(() => import("./pages/admin/Audit"));
const AdminSettings = lazy(() => import("./pages/admin/SettingsAdmin"));

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Guard({ roles, children }: { roles: Role[]; children: React.ReactNode }) {
  const user = useSession();
  const loc = useLocation();
  if (!user) return <Navigate to={`/dang-nhap?next=${encodeURIComponent(loc.pathname)}`} replace />;
  if (!roles.includes(user.role)) return <Navigate to={roleHome(user.role)} replace />;
  return <>{children}</>;
}

function QuotaWatch() {
  const { toast } = useUI();
  useEffect(() => {
    db.onQuota(() => toast("Bộ nhớ trình duyệt đã đầy — hãy xuất dữ liệu sao lưu hoặc xóa bớt minh chứng.", "error"));
  }, [toast]);
  return null;
}

const Loading = () => (
  <div className="boot">
    <div className="spinner dark" />
  </div>
);

export default function App() {
  return (
    <HashRouter>
      <UIProvider>
        <QuotaWatch />
        <ScrollTop />
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<Home />} />
              <Route path="mau-cv" element={<Templates />} />
              <Route path="bang-gia" element={<Pricing />} />
              <Route path="nha-truong" element={<ForSchools />} />
              <Route path="gioi-thieu" element={<About />} />
              <Route path="cam-nang" element={<Guides />} />
              <Route path="cam-nang/:slug" element={<Article />} />
              <Route path="lien-he" element={<Contact />} />
              <Route path="hoi-dap" element={<FAQPage />} />
              <Route path="chinh-sach" element={<Legal kind="privacy" />} />
              <Route path="dieu-khoan" element={<Legal kind="terms" />} />
            </Route>
            <Route path="dang-nhap" element={<Login />} />
            <Route path="dang-ky" element={<Register />} />
            <Route path="quen-mat-khau" element={<Forgot />} />
            <Route path="p/:data" element={<PublicPortfolio />} />
            <Route path="xem/:data" element={<PublicCV />} />
            <Route path="in/cv/:id" element={<Guard roles={["student", "mentor", "admin"]}><PrintCV /></Guard>} />
            <Route path="in/thu/:id" element={<Guard roles={["student"]}><PrintLetter /></Guard>} />

            <Route path="app" element={<Guard roles={["student"]}><AppLayout /></Guard>}>
              <Route index element={<Dashboard />} />
              <Route path="ho-so" element={<ProfilePage />} />
              <Route path="hanh-trinh" element={<Timeline />} />
              <Route path="minh-chung" element={<EvidencePage />} />
              <Route path="ky-nang" element={<SkillsPage />} />
              <Route path="cv" element={<CVList />} />
              <Route path="cv/:id" element={<CVEditor />} />
              <Route path="thu-ung-tuyen" element={<Letters />} />
              <Route path="chia-se" element={<Sharing />} />
              <Route path="dich-vu" element={<Services />} />
              <Route path="thanh-toan/:id" element={<Checkout />} />
              <Route path="cai-dat" element={<SettingsPage />} />
              <Route path="thong-bao" element={<Notifications />} />
            </Route>

            <Route path="mentor" element={<Guard roles={["mentor"]}><PortalLayout kind="mentor" /></Guard>}>
              <Route index element={<MentorHome />} />
              <Route path="thong-bao" element={<Notifications />} />
            </Route>
            <Route path="to-chuc" element={<Guard roles={["org"]}><PortalLayout kind="org" /></Guard>}>
              <Route index element={<OrgHome />} />
              <Route path="xac-nhan" element={<OrgVerify />} />
              <Route path="thong-bao" element={<Notifications />} />
            </Route>

            <Route path="admin" element={<Guard roles={["admin"]}><AdminLayout /></Guard>}>
              <Route index element={<AdminOverview />} />
              <Route path="thong-bao" element={<Notifications />} />
              <Route path="cong-kiem-chung" element={<AdminGates />} />
              <Route path="nguoi-dung" element={<AdminUsers />} />
              <Route path="don-hang" element={<AdminOrders />} />
              <Route path="ho-tro-cv" element={<AdminServices />} />
              <Route path="to-chuc" element={<AdminOrgs />} />
              <Route path="mau-cv" element={<AdminTemplates />} />
              <Route path="noi-dung" element={<AdminContent />} />
              <Route path="hop-thu" element={<AdminInbox />} />
              <Route path="nhat-ky" element={<AdminAudit />} />
              <Route path="cai-dat" element={<AdminSettings />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </UIProvider>
    </HashRouter>
  );
}
