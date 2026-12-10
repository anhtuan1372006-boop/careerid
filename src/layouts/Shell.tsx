import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Bell, ExternalLink, Home, LogOut, Menu, Search, Settings, UserRound } from "lucide-react";
import { Avatar, Dropdown, Logo } from "../components/ui";
import { logout, roleLabel, useSession } from "../lib/auth";
import { useDB } from "../lib/db";
import { cx, timeAgo } from "../lib/util";

export interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
  count?: number;
  countTone?: "sun";
}

export function Shell({
  groups, variant, foot, search, settingsTo, bellTo,
}: { groups: { title?: string; items: NavItem[] }[]; variant?: "admin"; foot?: ReactNode; search?: ReactNode; settingsTo?: string; bellTo?: string }) {
  const [open, setOpen] = useState(false);
  const user = useSession()!;
  const loc = useLocation();
  const nav = useNavigate();
  const notes = useDB((s) => s.notifications.filter((n) => n.userId === user.id).sort((a, b) => b.at.localeCompare(a.at)));
  const unread = notes.filter((n) => !n.read).length;
  useEffect(() => setOpen(false), [loc.pathname]);
  return (
    <div className={cx("shell", variant, open && "open")}>
      <div className="side-scrim" onClick={() => setOpen(false)} />
      <aside className="side">
        <div className="side-top">
          <Link to="/"><Logo dark={variant === "admin"} size={30} /></Link>
        </div>
        <nav className="side-nav">
          {groups.map((g, i) => (
            <div key={i} className="stack" style={{ gap: 2 }}>
              {g.title && <div className="side-group">{g.title}</div>}
              {g.items.map((it) => (
                <NavLink key={it.to} to={it.to} end={it.end} className={({ isActive }) => cx("side-link", isActive && "active")}>
                  {it.icon}
                  <span>{it.label}</span>
                  {!!it.count && <span className={cx("cnt", it.countTone)}>{it.count}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        {foot && <div className="side-foot">{foot}</div>}
      </aside>
      <div className="stack" style={{ minWidth: 0 }}>
        <header className="topbar">
          <button className="btn btn-outline btn-icon btn-sm side-toggle" onClick={() => setOpen(true)} aria-label="Mở menu">
            <Menu />
          </button>
          <div className="search">{search}</div>
          <div className="grow" />
          <Link to="/" className="btn btn-ghost btn-sm desk-hide-sm" title="Trang chủ CareerID">
            <Home /> <span className="hide-sm">Trang chủ</span>
          </Link>
          {bellTo && (
            <Dropdown
              trigger={() => (
                <button className="btn btn-ghost btn-icon icon-btn" aria-label="Thông báo">
                  <Bell />
                  {unread > 0 && <span className="pip" />}
                </button>
              )}
            >
              {(close) => (
                <div style={{ width: 340 }}>
                  <div className="row between" style={{ padding: "8px 10px" }}>
                    <b>Thông báo</b>
                    <span className="badge badge-brand">{unread} chưa đọc</span>
                  </div>
                  {notes.slice(0, 5).map((n) => (
                    <button key={n.id} className="menu-item" style={{ alignItems: "flex-start" }} onClick={() => { close(); nav(n.link || bellTo); }}>
                      <span className="dot" style={{ marginTop: 7, background: n.read ? "var(--line-2)" : "var(--indigo-600)" }} />
                      <span className="stack" style={{ gap: 2 }}>
                        <span className="semi" style={{ fontSize: 13.5 }}>{n.title}</span>
                        <span className="xs muted">{timeAgo(n.at)}</span>
                      </span>
                    </button>
                  ))}
                  {notes.length === 0 && <div className="muted small" style={{ padding: 12 }}>Chưa có thông báo.</div>}
                  <div className="menu-sep" />
                  <button className="menu-item" onClick={() => { close(); nav(bellTo); }}>Xem tất cả thông báo</button>
                </div>
              )}
            </Dropdown>
          )}
          <Dropdown
            trigger={() => (
              <button className="btn btn-ghost" style={{ paddingLeft: 6, paddingRight: 10, height: 44 }}>
                <Avatar name={user.name} size={32} />
                <span className="stack hide-sm" style={{ alignItems: "flex-start", gap: 0, lineHeight: 1.2 }}>
                  <span style={{ fontSize: 13.5 }}>{user.name}</span>
                  <span className="xs muted" style={{ fontWeight: 500 }}>{roleLabel[user.role]}</span>
                </span>
              </button>
            )}
          >
            {(close) => (
              <>
                <div style={{ padding: "8px 11px 10px" }}>
                  <div className="semi">{user.name}</div>
                  <div className="xs muted">{user.email}</div>
                </div>
                <div className="menu-sep" />
                {settingsTo && (
                  <button className="menu-item" onClick={() => { close(); nav(settingsTo); }}>
                    <Settings /> Cài đặt tài khoản
                  </button>
                )}
                {user.role === "student" && (
                  <button className="menu-item" onClick={() => { close(); nav("/app/ho-so"); }}>
                    <UserRound /> Hồ sơ của tôi
                  </button>
                )}
                <button className="menu-item" onClick={() => { close(); window.open(location.pathname + "#/", "_blank"); }}>
                  <ExternalLink /> Mở trang chủ ở tab mới
                </button>
                <div className="menu-sep" />
                <button className="menu-item danger" onClick={() => { close(); logout(); nav("/"); }}>
                  <LogOut /> Đăng xuất
                </button>
              </>
            )}
          </Dropdown>
        </header>
        <Outlet />
      </div>
    </div>
  );
}

export function TopSearch({ placeholder, onSearch }: { placeholder: string; onSearch: (q: string) => void }) {
  const [q, setQ] = useState("");
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSearch(q); }} className="input-icon">
      <Search />
      <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} />
    </form>
  );
}
