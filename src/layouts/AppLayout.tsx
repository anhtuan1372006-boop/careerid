import { useNavigate } from "react-router-dom";
import { Bell, Crown, FileText, FolderLock, Gauge, Mail, Route, Settings, Share2, Target, UserRound, Wallet } from "lucide-react";
import { Shell, TopSearch } from "./Shell";
import { useMe } from "../lib/hooks";
import { fmtDate } from "../lib/util";

export default function AppLayout() {
  const { user, notifications, evidence, lim } = useMe();
  const nav = useNavigate();
  const unread = notifications.filter((n) => !n.read).length;
  const pendingVerify = evidence.filter((e) => e.verifyRequest?.state === "pending").length;
  return (
    <Shell
      bellTo="/app/thong-bao"
      settingsTo="/app/cai-dat"
      search={<TopSearch placeholder="Tìm hoạt động, minh chứng, CV…" onSearch={(q) => nav(`/app/hanh-trinh?q=${encodeURIComponent(q)}`)} />}
      groups={[
        { items: [{ to: "/app", end: true, label: "Tổng quan", icon: <Gauge /> }] },
        {
          title: "Hồ sơ của tôi",
          items: [
            { to: "/app/ho-so", label: "Hồ sơ nền", icon: <UserRound /> },
            { to: "/app/hanh-trinh", label: "Hành trình 4 năm", icon: <Route /> },
            { to: "/app/minh-chung", label: "Kho minh chứng", icon: <FolderLock />, count: pendingVerify, countTone: "sun" },
            { to: "/app/ky-nang", label: "Kỹ năng & vị trí", icon: <Target /> },
          ],
        },
        {
          title: "Ứng tuyển",
          items: [
            { to: "/app/cv", label: "CV của tôi", icon: <FileText /> },
            { to: "/app/thu-ung-tuyen", label: "Thư ứng tuyển", icon: <Mail /> },
            { to: "/app/chia-se", label: "Chia sẻ & Portfolio", icon: <Share2 /> },
          ],
        },
        {
          title: "Tài khoản",
          items: [
            { to: "/app/dich-vu", label: "Gói & dịch vụ", icon: <Wallet /> },
            { to: "/app/thong-bao", label: "Thông báo", icon: <Bell />, count: unread },
            { to: "/app/cai-dat", label: "Cài đặt & dữ liệu", icon: <Settings /> },
          ],
        },
      ]}
      foot={
        lim.plus ? (
          <div className="plan-card">
            <div className="row gap-8"><Crown size={18} color="#FFC93C" /><b>CareerID Plus</b></div>
            <p>Hiệu lực đến {fmtDate(user.plusUntil)}. Cảm ơn bạn đã đồng hành!</p>
            <button className="btn btn-glass btn-sm btn-block" onClick={() => nav("/app/dich-vu")}>Quản lý gói</button>
          </div>
        ) : (
          <div className="plan-card">
            <div className="row gap-8"><Crown size={18} color="#FFC93C" /><b>Nâng cấp Plus</b></div>
            <p>Không giới hạn CV, toàn bộ mẫu, portfolio & QR — chỉ 99.000đ/năm.</p>
            <button className="btn btn-sun btn-sm btn-block" onClick={() => nav("/app/dich-vu")}>Xem quyền lợi</button>
          </div>
        )
      }
    />
  );
}
