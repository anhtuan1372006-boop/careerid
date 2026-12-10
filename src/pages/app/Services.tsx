import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, Clock, Crown, FileSearch, MessageSquareText, ShoppingBag, Star, Wallet, XCircle } from "lucide-react";
import { useMe } from "../../lib/hooks";
import { db, audit, notify, useDB } from "../../lib/db";
import type { Order, OrderItem, ServiceRequest, ServiceStatus } from "../../lib/types";
import { addDays, cx, fmtDate, nowISO, uid, vnd } from "../../lib/util";
import { Empty, Field, Modal, PageHead, useUI } from "../../components/ui";

export const ITEM_LABEL: Record<OrderItem, string> = { plus: "CareerID Plus (12 tháng)", cv_support: "Hỗ trợ CV chuyên sâu", program: "Chương trình tổ chức (30 SV)" };
export const ORDER_STATUS: Record<Order["status"], { l: string; c: string }> = {
  awaiting: { l: "Chờ thanh toán", c: "badge badge-warning" },
  reviewing: { l: "Đang đối soát", c: "badge badge-info" },
  paid: { l: "Đã thanh toán", c: "badge badge-success" },
  cancelled: { l: "Đã hủy", c: "badge" },
  refunded: { l: "Đã hoàn tiền", c: "badge badge-danger" },
};
export const SERVICE_STATUS: Record<ServiceStatus, { l: string; c: string }> = {
  new: { l: "Mới tiếp nhận", c: "badge badge-info" },
  assigned: { l: "Đã phân công", c: "badge badge-brand" },
  in_progress: { l: "Đang góp ý", c: "badge badge-warning" },
  delivered: { l: "Đã trả kết quả", c: "badge badge-success" },
  closed: { l: "Hoàn tất", c: "badge" },
};
export const netOf = (item: OrderItem, amount: number) => (item === "plus" ? amount : Math.round(amount / 1.1));
export const orderCode = () => {
  const d = new Date();
  const mmdd = String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
  return `CID-${mmdd}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
};

export function placeOrder(userId: string, item: OrderItem, amount: number, extra: Partial<Order> = {}) {
  const o: Order = { id: uid("od"), code: orderCode(), userId, item, amount, net: netOf(item, amount), status: "awaiting", method: "bank", createdAt: nowISO(), ...extra };
  db.insert("orders", o);
  audit("Tạo đơn hàng", o.code, `${ITEM_LABEL[item]} · ${vnd(amount)}`);
  return o;
}

export default function Services() {
  const { user, cvs, lim } = useMe();
  const settings = useDB((s) => s.settings);
  const orders = useDB((s) => s.orders.filter((o) => o.userId === user.id)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const reqs = useDB((s) => s.services.filter((r) => r.userId === user.id)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const users = useDB((s) => s.users);
  const nav = useNavigate();
  const { toast, confirm } = useUI();
  const [booking, setBooking] = useState(false);
  const [open, setOpen] = useState<ServiceRequest | null>(null);
  const pendingPlus = orders.find((o) => o.item === "plus" && (o.status === "awaiting" || o.status === "reviewing"));

  const buyPlus = () => {
    if (pendingPlus) return nav(`/app/thanh-toan/${pendingPlus.id}`);
    const o = placeOrder(user.id, "plus", settings.prices.plus);
    nav(`/app/thanh-toan/${o.id}`);
  };
  const cancel = async (o: Order) => {
    if (!(await confirm({ title: "Hủy đơn hàng?", body: `Đơn ${o.code} sẽ bị hủy.`, okText: "Hủy đơn", danger: true }))) return;
    db.update("orders", o.id, { status: "cancelled" });
    db.all("services").filter((r) => r.orderId === o.id).forEach((r) => db.update("services", r.id, { status: "closed" }));
    audit("Hủy đơn hàng", o.code);
    toast("Đã hủy đơn hàng");
  };

  return (
    <div className="content">
      <PageHead eyebrow={<><Wallet size={14} /> Tài khoản</>} title="Gói & dịch vụ" sub="Minh bạch giá, không phí ẩn. CareerID không thu phí giới thiệu việc làm và không bán dữ liệu của bạn." />

      <div className="grid-3 mb-24">
        <div className={cx("card card-pad stack gap-10")} style={!lim.plus ? { borderColor: "var(--indigo-300)", boxShadow: "var(--ring)" } : undefined}>
          <div className="row between"><b>Basic</b>{!lim.plus && <span className="badge badge-brand">Gói hiện tại</span>}</div>
          <div style={{ fontSize: 26, fontWeight: 800 }}>0đ</div>
          <div className="small muted">Hồ sơ nền, dòng thời gian 4 năm, kho minh chứng 100 MB, {settings.basicCvLimit} CV, 1 thư ứng tuyển, mẫu cơ bản.</div>
        </div>
        <div className="card card-pad stack gap-10" style={{ background: "linear-gradient(160deg, var(--indigo-600), var(--indigo-900))", color: "#fff", borderColor: "transparent" }}>
          <div className="row between"><b className="row gap-6"><Crown size={17} color="#FFC93C" /> Plus</b>{lim.plus && <span className="badge badge-sun">Đang dùng</span>}</div>
          <div style={{ fontSize: 26, fontWeight: 800 }}>{vnd(settings.prices.plus)}<span className="small" style={{ opacity: 0.7 }}>/năm</span></div>
          <div className="small" style={{ opacity: 0.8 }}>CV không giới hạn, toàn bộ 14 mẫu, CV tiếng Anh, lưu phiên bản, portfolio + QR, 2 GB minh chứng.</div>
          {lim.plus ? (
            <div className="xs" style={{ opacity: 0.8 }}>Hiệu lực đến {fmtDate(user.plusUntil, "long")}. Gia hạn sẽ cộng dồn 12 tháng.</div>
          ) : null}
          <button className="btn btn-sun btn-sm" onClick={buyPlus}>{pendingPlus ? "Tiếp tục thanh toán" : lim.plus ? "Gia hạn thêm 12 tháng" : "Nâng cấp Plus"}</button>
        </div>
        <div className="card card-pad stack gap-10">
          <div className="row between"><b className="row gap-6"><FileSearch size={17} color="var(--indigo-600)" /> Hỗ trợ CV chuyên sâu</b></div>
          <div style={{ fontSize: 26, fontWeight: 800 }}>{vnd(settings.prices.cvSupport)}<span className="small muted">/lượt</span></div>
          <div className="small muted">Người hướng dẫn đọc CV theo mô tả công việc bạn nhắm tới, góp ý từng mục trong 3 ngày làm việc. Không viết hộ, không thêm thành tích.</div>
          <button className="btn btn-primary btn-sm" onClick={() => (cvs.length ? setBooking(true) : toast("Hãy tạo ít nhất một CV trước khi đặt hỗ trợ", "error"))}>Đặt lịch hỗ trợ</button>
        </div>
      </div>

      <div className="card mb-24">
        <div className="card-head"><h3>Yêu cầu hỗ trợ CV</h3></div>
        {reqs.length === 0 ? <div className="card-body small muted">Chưa có yêu cầu nào.</div> : (
          <div className="table-wrap"><table className="table">
            <thead><tr><th>Vị trí</th><th>Trạng thái</th><th>Người hướng dẫn</th><th>Hạn trả</th><th>Góp ý</th><th></th></tr></thead>
            <tbody>{reqs.map((r) => {
              const o = orders.find((x) => x.id === r.orderId);
              return (
                <tr key={r.id} className="clickable" onClick={() => setOpen(r)}>
                  <td><b>{r.targetRole}</b><div className="xs muted">Gửi {fmtDate(r.createdAt)}</div></td>
                  <td>{o && o.status !== "paid" ? <span className={ORDER_STATUS[o.status].c}>{ORDER_STATUS[o.status].l}</span> : <span className={SERVICE_STATUS[r.status].c}>{SERVICE_STATUS[r.status].l}</span>}</td>
                  <td className="small">{users.find((u) => u.id === r.mentorId)?.name || <span className="muted">Chờ phân công</span>}</td>
                  <td className="small">{fmtDate(r.dueAt)}</td>
                  <td className="small">{r.feedback.length} mục</td>
                  <td className="num"><MessageSquareText size={17} color="var(--muted-2)" /></td>
                </tr>
              );
            })}</tbody>
          </table></div>
        )}
      </div>

      <div className="card">
        <div className="card-head"><h3>Lịch sử đơn hàng</h3></div>
        {orders.length === 0 ? <Empty icon={<ShoppingBag />} title="Chưa có đơn hàng" /> : (
          <div className="table-wrap"><table className="table">
            <thead><tr><th>Mã đơn</th><th>Dịch vụ</th><th className="num">Số tiền</th><th>Trạng thái</th><th>Ngày tạo</th><th></th></tr></thead>
            <tbody>{orders.map((o) => (
              <tr key={o.id}>
                <td className="semi">{o.code}</td>
                <td className="small">{ITEM_LABEL[o.item]}</td>
                <td className="num">{vnd(o.amount)}</td>
                <td><span className={ORDER_STATUS[o.status].c}>{ORDER_STATUS[o.status].l}</span></td>
                <td className="small">{fmtDate(o.createdAt, "time")}</td>
                <td><div className="row gap-6" style={{ justifyContent: "flex-end" }}>
                  {(o.status === "awaiting" || o.status === "reviewing") && <Link className="btn btn-soft btn-xs" to={`/app/thanh-toan/${o.id}`}>{o.status === "awaiting" ? "Thanh toán" : "Xem"}</Link>}
                  {o.status === "awaiting" && <button className="btn btn-ghost btn-xs" onClick={() => cancel(o)}>Hủy</button>}
                </div></td>
              </tr>
            ))}</tbody>
          </table></div>
        )}
      </div>

      {booking && <BookSupport onClose={() => setBooking(false)} />}
      {open && <RequestDetail r={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function BookSupport({ onClose }: { onClose: () => void }) {
  const { user, cvs } = useMe();
  const price = useDB((s) => s.settings.prices.cvSupport);
  const nav = useNavigate();
  const { toast } = useUI();
  const [cvId, setCvId] = useState(cvs[0]?.id || "");
  const [role, setRole] = useState(cvs[0]?.targetRole || "");
  const [jd, setJd] = useState("");
  const [goal, setGoal] = useState("");
  const submit = () => {
    if (!role.trim() || jd.trim().length < 30) return toast("Nhập vị trí và mô tả công việc (ít nhất 30 ký tự)", "error");
    const o = placeOrder(user.id, "cv_support", price);
    const r: ServiceRequest = { id: uid("sr"), userId: user.id, orderId: o.id, cvId, targetRole: role, jobDesc: jd, goal, status: "new", dueAt: addDays(nowISO(), 3), createdAt: nowISO(), feedback: [] };
    db.insert("services", r);
    nav(`/app/thanh-toan/${o.id}`);
  };
  return (
    <Modal open onClose={onClose} size="lg" title="Đặt hỗ trợ CV chuyên sâu" sub={`${vnd(price)} / lượt · trả kết quả trong 3 ngày làm việc sau khi xác nhận thanh toán`}
      footer={<><button className="btn btn-ghost" onClick={onClose}>Hủy</button><button className="btn btn-primary" onClick={submit}>Tiếp tục thanh toán</button></>}>
      <div className="stack gap-14">
        <div className="form-grid">
          <Field label="CV cần góp ý">
            <select className="select" value={cvId} onChange={(e) => { setCvId(e.target.value); setRole(cvs.find((c) => c.id === e.target.value)?.targetRole || role); }}>
              {cvs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Vị trí nhắm tới *"><input className="input" value={role} onChange={(e) => setRole(e.target.value)} /></Field>
        </div>
        <Field label="Mô tả công việc (JD) *" hint="Dán mô tả tuyển dụng của vị trí bạn định ứng tuyển."><textarea className="textarea" rows={6} value={jd} onChange={(e) => setJd(e.target.value)} /></Field>
        <Field label="Điều bạn muốn được góp ý"><textarea className="textarea" rows={3} value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="VD: Cách trình bày dự án nhóm, phần giới thiệu bản thân…" /></Field>
        <div className="callout"><CheckCircle2 /><span className="small">Người hướng dẫn chỉ xem CV bạn chọn và nội dung bạn gửi. Họ góp ý cách trình bày — <b>không viết hộ hay thêm thành tích</b>.</span></div>
      </div>
    </Modal>
  );
}

function RequestDetail({ r, onClose }: { r: ServiceRequest; onClose: () => void }) {
  const live = useDB((s) => s.services.find((x) => x.id === r.id)) || r;
  const mentor = useDB((s) => s.users.find((u) => u.id === live.mentorId));
  const { toast } = useUI();
  const [rating, setRating] = useState(live.rating || 0);
  const steps: ServiceStatus[] = ["new", "assigned", "in_progress", "delivered", "closed"];
  const idx = steps.indexOf(live.status);
  const rate = () => {
    db.update("services", live.id, { rating, status: "closed" });
    if (live.mentorId) notify(live.mentorId, "Học viên đã đánh giá góp ý", `Yêu cầu “${live.targetRole}” nhận ${rating}/5 sao.`, "/mentor", "success");
    audit("Đánh giá dịch vụ hỗ trợ CV", live.targetRole, `${rating}/5`);
    toast("Cảm ơn bạn đã đánh giá!");
  };
  return (
    <Modal open onClose={onClose} size="lg" title={`Hỗ trợ CV · ${live.targetRole}`} sub={`Người hướng dẫn: ${mentor?.name || "đang phân công"} · hạn ${fmtDate(live.dueAt)}`}>
      <div className="stack gap-16">
        <div className="row gap-6 wrap">
          {steps.map((s, i) => <span key={s} className={i <= idx ? "badge badge-brand" : "badge"}>{i < idx ? <CheckCircle2 /> : i === idx ? <Clock /> : null}{SERVICE_STATUS[s].l}</span>)}
        </div>
        <div>
          <div className="label mb-8">Góp ý từ người hướng dẫn ({live.feedback.length})</div>
          {live.feedback.length === 0 ? <div className="small muted">Chưa có góp ý. Bạn sẽ nhận thông báo khi có kết quả.</div> : live.feedback.map((f) => (
            <div key={f.id} className="callout mb-8" style={{ flexDirection: "column", gap: 4 }}>
              <div className="row between xs"><b>{f.section || "Nhận xét chung"}</b><span className="muted">{f.byName} · {fmtDate(f.at)}</span></div>
              <span className="small" style={{ whiteSpace: "pre-wrap" }}>{f.text}</span>
            </div>
          ))}
        </div>
        {(live.status === "delivered" || live.status === "closed") && (
          <div className="stack gap-8">
            <div className="label">Đánh giá chất lượng góp ý</div>
            <div className="row gap-4">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} className="btn btn-ghost btn-icon btn-sm" onClick={() => !live.rating && setRating(n)} aria-label={`${n} sao`}>
                  <Star fill={n <= rating ? "#FFC93C" : "none"} color={n <= rating ? "#E6A800" : "var(--muted-2)"} />
                </button>
              ))}
              {!live.rating ? <button className="btn btn-primary btn-sm" disabled={!rating} onClick={rate}>Gửi đánh giá & hoàn tất</button> : <span className="small muted">Bạn đã đánh giá {live.rating}/5</span>}
            </div>
          </div>
        )}
        <details><summary className="small semi" style={{ cursor: "pointer" }}>Nội dung bạn đã gửi</summary><p className="small mt-8" style={{ whiteSpace: "pre-wrap" }}>{live.jobDesc}</p>{live.goal && <p className="small muted">Mong muốn: {live.goal}</p>}</details>
        {live.status === "new" && !live.mentorId && <div className="xs muted row gap-6"><XCircle size={14} /> Yêu cầu sẽ được phân công sau khi đơn hàng được xác nhận thanh toán.</div>}
      </div>
    </Modal>
  );
}
