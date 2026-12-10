import { BarChart3, Bell, ClipboardCheck, FileSearch, Inbox } from "lucide-react";
import { Shell } from "./Shell";
import { useSession } from "../lib/auth";
import { useDB } from "../lib/db";

export default function PortalLayout({ kind }: { kind: "mentor" | "org" }) {
  const user = useSession()!;
  const mine = useDB((s) => s.services.filter((r) => r.mentorId === user.id && (r.status === "assigned" || r.status === "in_progress")).length);
  const pending = useDB((s) => s.evidence.filter((e) => e.verifyRequest?.state === "pending" && e.verifyRequest.orgId === user.orgId).length);
  const unread = useDB((s) => s.notifications.filter((n) => n.userId === user.id && !n.read).length);
  const base = kind === "mentor" ? "/mentor" : "/to-chuc";
  return (
    <Shell
      bellTo={`${base}/thong-bao`}
      groups={
        kind === "mentor"
          ? [{ title: "Người hướng dẫn", items: [
              { to: "/mentor", end: true, label: "Yêu cầu hỗ trợ CV", icon: <FileSearch />, count: mine },
              { to: "/mentor/thong-bao", label: "Thông báo", icon: <Bell />, count: unread },
            ] }]
          : [{ title: "Đơn vị đối tác", items: [
              { to: "/to-chuc", end: true, label: "Báo cáo chương trình", icon: <BarChart3 /> },
              { to: "/to-chuc/xac-nhan", label: "Xác nhận minh chứng", icon: <ClipboardCheck />, count: pending, countTone: "sun" },
              { to: "/to-chuc/thong-bao", label: "Thông báo", icon: <Bell />, count: unread },
            ] }]
      }
      foot={
        <div className="stack gap-6 small" style={{ padding: 12, borderRadius: 14, background: "var(--bg-soft)", color: "var(--muted)" }}>
          <b className="row gap-6" style={{ color: "var(--ink)" }}><Inbox size={15} color="var(--indigo-600)" /> Nguyên tắc dữ liệu</b>
          {kind === "mentor" ? "Chỉ xem CV và nội dung sinh viên gửi kèm yêu cầu được phân công." : "Đơn vị chỉ nhận số liệu tổng hợp, không xem hồ sơ cá nhân. Minh chứng chỉ hiển thị khi sinh viên chủ động gửi xác nhận."}
        </div>
      }
    />
  );
}
