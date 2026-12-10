import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { ArrowRight, Menu, X } from "lucide-react";
import { Avatar, Logo } from "../components/ui";
import { roleHome, useSession } from "../lib/auth";
import { useDB } from "../lib/db";
import { cx } from "../lib/util";

const NAV = [
  { to: "/mau-cv", label: "Mẫu CV" },
  { to: "/bang-gia", label: "Bảng giá" },
  { to: "/nha-truong", label: "Nhà trường" },
  { to: "/cam-nang", label: "Cẩm nang" },
  { to: "/gioi-thieu", label: "Về CareerID" },
  { to: "/hoi-dap", label: "Hỏi đáp" },
];

export function SiteHeader() {
  const loc = useLocation();
  const user = useSession();
  const isHome = loc.pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 24);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  useEffect(() => setOpen(false), [loc.pathname]);
  const clear = isHome && !scrolled && !open;
  return (
    <header className={cx("site-header", clear ? "clear" : "solid")}>
      <div className="container bar">
        <Link to="/" aria-label="CareerID — Trang chủ">
          <Logo dark={clear} size={32} />
        </Link>
        <nav className="site-nav">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => cx(isActive && "active")}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="row gap-8 desk-only">
          {user ? (
            <Link to={roleHome(user.role)} className={cx("btn", clear ? "btn-sun" : "btn-primary")}>
              <Avatar name={user.name} size={24} />
              Không gian của tôi
            </Link>
          ) : (
            <>
              <Link to="/dang-nhap" className={cx("btn", clear ? "btn-glass" : "btn-ghost")}>
                Đăng nhập
              </Link>
              <Link to="/dang-ky" className={cx("btn", clear ? "btn-sun" : "btn-primary")}>
                Tạo hồ sơ miễn phí <ArrowRight />
              </Link>
            </>
          )}
        </div>
        <button className={cx("btn btn-icon burger", clear ? "btn-glass" : "btn-outline")} onClick={() => setOpen((o) => !o)} aria-label="Mở menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="mobile-nav">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to}>
              {n.label}
            </Link>
          ))}
          <div className="row gap-8 mt-8">
            {user ? (
              <Link to={roleHome(user.role)} className="btn btn-primary btn-block">
                Không gian của tôi
              </Link>
            ) : (
              <>
                <Link to="/dang-nhap" className="btn btn-outline grow">
                  Đăng nhập
                </Link>
                <Link to="/dang-ky" className="btn btn-primary grow">
                  Tạo hồ sơ
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  const email = useDB((s) => s.settings.contactEmail);
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="foot-grid">
          <div className="stack gap-16">
            <Logo dark size={34} tagline />
            <p style={{ maxWidth: 360, fontSize: 14.5 }}>
              Nền tảng hồ sơ nghề nghiệp số tích lũy xuyên suốt 4 năm đại học — ghi nhận hành trình, làm rõ năng lực, ứng tuyển có minh chứng.
            </p>
            <p className="xs" style={{ maxWidth: 380, color: "rgba(255,255,255,.45)" }}>
              Dự án khởi nghiệp của sinh viên Khoa Công nghệ thông tin & Khoa Kinh tế, Trường Đại học Nghệ An. Số liệu thị trường có trích nguồn; chỉ tiêu kinh doanh là kế hoạch, giả định cần kiểm chứng.
            </p>
          </div>
          <div>
            <h5>Sản phẩm</h5>
            <Link to="/mau-cv">Thư viện mẫu CV</Link>
            <Link to="/bang-gia">Bảng giá</Link>
            <Link to="/dang-ky">Tạo hồ sơ miễn phí</Link>
            <Link to="/nha-truong">Chương trình cho nhà trường</Link>
          </div>
          <div>
            <h5>Tài nguyên</h5>
            <Link to="/cam-nang">Cẩm nang hồ sơ</Link>
            <Link to="/hoi-dap">Câu hỏi thường gặp</Link>
            <Link to="/gioi-thieu">Về dự án</Link>
            <Link to="/lien-he">Liên hệ</Link>
          </div>
          <div>
            <h5>Pháp lý & dữ liệu</h5>
            <Link to="/chinh-sach">Chính sách quyền riêng tư</Link>
            <Link to="/dieu-khoan">Điều khoản sử dụng</Link>
            {email && <a href={`mailto:${email}`}>{email}</a>}
            <Link to="/lien-he">Gửi yêu cầu hỗ trợ</Link>
          </div>
        </div>
        <div className="foot-bottom">
          <span>© 2026 CareerID · Ghi nhận hành trình – Làm rõ năng lực</span>
          <span>Nghệ An, Việt Nam</span>
        </div>
      </div>
    </footer>
  );
}

export function Announcement() {
  const a = useDB((s) => s.settings.announcement);
  const [hidden, setHidden] = useState(() => sessionStorage.getItem("cid.ann") === a.text);
  if (!a.enabled || hidden || !a.text) return null;
  return (
    <div className={cx("announce", a.tone !== "brand" && a.tone)}>
      <span>{a.text}</span>
      <button
        onClick={() => {
          sessionStorage.setItem("cid.ann", a.text);
          setHidden(true);
        }}
        aria-label="Ẩn thông báo"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export default function PublicLayout() {
  const maintenance = useDB((s) => s.settings.maintenance);
  return (
    <>
      <Announcement />
      <SiteHeader />
      {maintenance && (
        <div className="callout sun" style={{ borderRadius: 0, justifyContent: "center" }}>
          Hệ thống đang bảo trì định kỳ — một số chức năng có thể tạm gián đoạn.
        </div>
      )}
      <main>
        <Outlet />
      </main>
      <SiteFooter />
    </>
  );
}
