import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Clock, Copy, Info, Landmark, ShieldCheck } from "lucide-react";
import { useMe } from "../../lib/hooks";
import { db, audit, notify, useDB } from "../../lib/db";
import { fmtDate, nowISO, vnd } from "../../lib/util";
import { PageHead, useUI } from "../../components/ui";
import { ITEM_LABEL, ORDER_STATUS } from "./Services";

export default function Checkout() {
  const { id } = useParams();
  const { user } = useMe();
  const order = useDB((s) => s.orders.find((o) => o.id === id));
  const bank = useDB((s) => s.settings.bank);
  const contact = useDB((s) => s.settings.contactEmail);
  const admins = useDB((s) => s.users.filter((u) => u.role === "admin"));
  const nav = useNavigate();
  const { toast } = useUI();
  if (!order || order.userId !== user.id) return <div className="content">Không tìm thấy đơn hàng. <Link to="/app/dich-vu" className="text-brand semi">Quay lại</Link></div>;
  const memo = `CAREERID ${order.code}`;
  const hasBank = !!(bank.bankName && bank.account && bank.holder);
  const copy = async (t: string) => { await navigator.clipboard.writeText(t).catch(() => {}); toast("Đã sao chép"); };
  const markPaid = () => {
    db.update("orders", order.id, { status: "reviewing", note: `Người dùng báo đã chuyển khoản lúc ${fmtDate(nowISO(), "time")}` });
    admins.forEach((a) => notify(a.id, "Đơn hàng chờ đối soát", `${order.code} · ${ITEM_LABEL[order.item]} · ${vnd(order.amount)}`, "/admin/don-hang", "warning"));
    audit("Báo đã chuyển khoản", order.code, vnd(order.amount));
    toast("Đã ghi nhận — chúng tôi sẽ đối soát và kích hoạt trong vòng 24 giờ làm việc");
  };

  return (
    <div className="content" style={{ maxWidth: 980 }}>
      <button className="btn btn-ghost btn-sm mb-16" onClick={() => nav("/app/dich-vu")}><ArrowLeft /> Gói & dịch vụ</button>
      <PageHead title="Thanh toán đơn hàng" sub={`Mã đơn ${order.code} · tạo ${fmtDate(order.createdAt, "time")}`} actions={<span className={ORDER_STATUS[order.status].c}>{ORDER_STATUS[order.status].l}</span>} />
      <div className="grid-2" style={{ gridTemplateColumns: "minmax(0,1.2fr) minmax(0,1fr)", alignItems: "start" }}>
        <div className="pay-box stack gap-16">
          <div className="row gap-10"><span className="stat-ico ico-brand"><Landmark /></span><div><b>Chuyển khoản ngân hàng</b><div className="xs muted">Đối soát thủ công bởi quản trị viên CareerID</div></div></div>
          {hasBank ? (
            <div className="detail-list">
              <dt>Ngân hàng</dt><dd>{bank.bankName}</dd>
              <dt>Số tài khoản</dt><dd className="row gap-6">{bank.account}<button className="btn btn-ghost btn-icon btn-xs" onClick={() => copy(bank.account)}><Copy /></button></dd>
              <dt>Chủ tài khoản</dt><dd>{bank.holder}</dd>
              <dt>Số tiền</dt><dd className="row gap-6"><b>{vnd(order.amount)}</b><button className="btn btn-ghost btn-icon btn-xs" onClick={() => copy(String(order.amount))}><Copy /></button></dd>
              <dt>Nội dung</dt><dd className="row gap-6"><b className="text-brand">{memo}</b><button className="btn btn-ghost btn-icon btn-xs" onClick={() => copy(memo)}><Copy /></button></dd>
            </div>
          ) : (
            <div className="callout sun"><Info /><span className="small">Tài khoản nhận thanh toán đang được cập nhật. Vui lòng liên hệ <b>{contact || "ban quản trị CareerID"}</b> và ghi mã đơn <b>{order.code}</b> để được hướng dẫn. Đơn hàng của bạn vẫn được giữ.</span></div>
          )}
          {order.status === "awaiting" && <button className="btn btn-primary btn-lg" onClick={markPaid}><CheckCircle2 /> Tôi đã chuyển khoản</button>}
          {order.status === "reviewing" && <div className="callout"><Clock /><span className="small">Đang đối soát. Bạn sẽ nhận thông báo khi đơn được xác nhận (thường trong 24 giờ làm việc).</span></div>}
          {order.status === "paid" && <div className="callout mint"><CheckCircle2 /><span className="small">Đã thanh toán lúc {fmtDate(order.paidAt, "time")}. Quyền lợi đã được kích hoạt.</span></div>}
        </div>
        <div className="card card-pad stack gap-12">
          <b>Tóm tắt đơn hàng</b>
          <div className="row between small"><span>{ITEM_LABEL[order.item]}</span><b>{vnd(order.amount)}</b></div>
          <div className="divider" />
          <div className="row between"><b>Tổng thanh toán</b><b style={{ fontSize: 20 }}>{vnd(order.amount)}</b></div>
          <div className="xs muted">Giá đã bao gồm thuế (nếu có). CareerID xuất xác nhận thanh toán theo yêu cầu.</div>
          <div className="callout mt-8"><ShieldCheck /><span className="xs">Chúng tôi không lưu thông tin thẻ hay tài khoản ngân hàng của bạn. Nếu không hài lòng với dịch vụ hỗ trợ CV, bạn có thể yêu cầu hoàn tiền trước khi người hướng dẫn bắt đầu góp ý.</span></div>
          <Link to="/dieu-khoan" className="xs text-brand semi">Điều khoản dịch vụ</Link>
        </div>
      </div>
    </div>
  );
}
