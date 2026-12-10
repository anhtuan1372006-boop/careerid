import { useNavigate } from "react-router-dom";
import {
  Building2, ClipboardList, FileSearch, FileStack, Flag, Gauge, Inbox, LayoutTemplate, Newspaper, Settings, ShoppingCart, Users,
} from "lucide-react";
import { Shell, TopSearch } from "./Shell";
import { useDB } from "../lib/db";

export default function AdminLayout() {
  const nav = useNavigate();
  const pendingOrders = useDB((s) => s.orders.filter((o) => o.status === "reviewing" || o.status === "awaiting").length);
  const newServices = useDB((s) => s.services.filter((r) => r.status === "new").length);
  const newMsgs = useDB((s) => s.messages.filter((m) => m.status === "new").length);
  const seeded = useDB((s) => s.users.some((u) => u.seed));
  return (
    <Shell
      variant="admin"
      bellTo="/admin/thong-bao"
      search={<TopSearch placeholder="Tìm người dùng theo tên hoặc email…" onSearch={(q) => nav(`/admin/nguoi-dung?q=${encodeURIComponent(q)}`)} />}
      groups={[
        { title: "Theo dõi", items: [
          { to: "/admin", end: true, label: "Tổng quan", icon: <Gauge /> },
          { to: "/admin/cong-kiem-chung", label: "Cổng kiểm chứng", icon: <Flag /> },
        ] },
        { title: "Vận hành", items: [
          { to: "/admin/nguoi-dung", label: "Người dùng", icon: <Users /> },
          { to: "/admin/don-hang", label: "Đơn hàng & doanh thu", icon: <ShoppingCart />, count: pendingOrders, countTone: "sun" },
          { to: "/admin/ho-tro-cv", label: "Hỗ trợ CV", icon: <FileSearch />, count: newServices },
          { to: "/admin/to-chuc", label: "Tổ chức & chương trình", icon: <Building2 /> },
        ] },
        { title: "Nội dung", items: [
          { to: "/admin/mau-cv", label: "Mẫu CV", icon: <LayoutTemplate /> },
          { to: "/admin/noi-dung", label: "Cẩm nang & thông báo", icon: <Newspaper /> },
          { to: "/admin/hop-thu", label: "Hộp thư liên hệ", icon: <Inbox />, count: newMsgs },
        ] },
        { title: "Hệ thống", items: [
          { to: "/admin/nhat-ky", label: "Nhật ký hệ thống", icon: <ClipboardList /> },
          { to: "/admin/cai-dat", label: "Cài đặt & dữ liệu", icon: <Settings /> },
        ] },
      ]}
      foot={
        <div className="stack gap-6" style={{ padding: 12, borderRadius: 14, background: "rgba(255,255,255,.06)", color: "rgba(255,255,255,.75)", fontSize: 12.5 }}>
          <b className="row gap-6" style={{ color: "#fff" }}><FileStack size={15} color="#FFC93C" /> Chế độ dữ liệu</b>
          {seeded ? "Đang có dữ liệu mô phỏng để trình diễn. Xóa trong Cài đặt & dữ liệu trước khi vận hành thật." : "Chỉ dữ liệu thật — dữ liệu mô phỏng đã được gỡ."}
        </div>
      }
    />
  );
}
