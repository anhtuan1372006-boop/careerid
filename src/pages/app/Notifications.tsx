import { useNavigate } from "react-router-dom";
import { Bell, CheckCheck, CheckCircle2, Info, Trash2, TriangleAlert } from "lucide-react";
import { useSession } from "../../lib/auth";
import { db, useDB } from "../../lib/db";
import { cx, fmtDate, timeAgo } from "../../lib/util";
import { Empty, PageHead } from "../../components/ui";

/** Trang thông báo dùng chung cho mọi vai trò. */
export default function Notifications() {
  const user = useSession()!;
  const nav = useNavigate();
  const list = useDB((s) => s.notifications.filter((n) => n.userId === user.id)).sort((a, b) => b.at.localeCompare(a.at));
  const unread = list.filter((n) => !n.read).length;
  const markAll = () => list.filter((n) => !n.read).forEach((n) => db.update("notifications", n.id, { read: true }));
  return (
    <div className="content" style={{ maxWidth: 880 }}>
      <PageHead eyebrow={<><Bell size={14} /> Tài khoản</>} title="Thông báo" sub={unread ? `${unread} thông báo chưa đọc` : "Bạn đã đọc hết thông báo"}
        actions={<>
          <button className="btn btn-outline btn-sm" onClick={markAll} disabled={!unread}><CheckCheck /> Đánh dấu đã đọc</button>
          <button className="btn btn-ghost btn-sm" onClick={() => db.remove("notifications", (n) => n.userId === user.id && n.read)}><Trash2 /> Xóa thông báo đã đọc</button>
        </>} />
      <div className="card">
        {list.length === 0 ? <Empty icon={<Bell />} title="Chưa có thông báo" text="Nhắc nhở cập nhật hồ sơ, kết quả xác nhận minh chứng và trạng thái đơn hàng sẽ xuất hiện ở đây." /> : list.map((n) => (
          <div key={n.id} className={cx("notif", !n.read && "unread")} style={{ cursor: n.link ? "pointer" : undefined }}
            onClick={() => { db.update("notifications", n.id, { read: true }); if (n.link) nav(n.link); }}>
            <span className={cx("stat-ico", n.tone === "success" ? "ico-mint" : n.tone === "warning" ? "ico-sun" : "ico-brand")}>
              {n.tone === "success" ? <CheckCircle2 /> : n.tone === "warning" ? <TriangleAlert /> : <Info />}
            </span>
            <div className="stack grow" style={{ gap: 3 }}>
              <div className="row between gap-12"><b style={{ fontSize: 14.5 }}>{n.title}</b><span className="xs muted nowrap" title={fmtDate(n.at, "time")}>{timeAgo(n.at)}</span></div>
              <span className="small muted">{n.body}</span>
            </div>
            <button className="btn btn-ghost btn-icon btn-xs" onClick={(e) => { e.stopPropagation(); db.remove("notifications", n.id); }} aria-label="Xóa"><Trash2 /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
