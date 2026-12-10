import { useState } from "react";
import { AlarmClock, FileSearch, Star, UserCheck } from "lucide-react";
import { db, audit, notify, useDB } from "../../lib/db";
import type { ServiceRequest, ServiceStatus } from "../../lib/types";
import { fmtDate, timeAgo } from "../../lib/util";
import { Field, Modal, PageHead, useUI } from "../../components/ui";
import { ORDER_STATUS, SERVICE_STATUS } from "../app/Services";
import { SeedBadge } from "./Overview";

const COLS: ServiceStatus[] = ["new", "assigned", "in_progress", "delivered", "closed"];

export default function ServicesAdmin() {
  const reqs = useDB((s) => s.services);
  const users = useDB((s) => s.users);
  const orders = useDB((s) => s.orders);
  const [open, setOpen] = useState<string | null>(null);
  const now = Date.now();
  const overdue = reqs.filter((r) => (r.status === "assigned" || r.status === "in_progress" || r.status === "new") && new Date(r.dueAt).getTime() < now);
  const rated = reqs.filter((r) => r.rating);
  const avg = rated.length ? (rated.reduce((s, r) => s + (r.rating || 0), 0) / rated.length).toFixed(1) : "—";
  const onTime = reqs.filter((r) => r.deliveredAt && new Date(r.deliveredAt) <= new Date(r.dueAt)).length;
  const delivered = reqs.filter((r) => r.deliveredAt).length;

  return (
    <div className="content wide" style={{ maxWidth: 1500 }}>
      <PageHead eyebrow={<><FileSearch size={14} /> Vận hành</>} title="Hỗ trợ CV chuyên sâu" sub={<span className="row gap-8 wrap">Phân công người hướng dẫn, theo dõi cam kết 3 ngày làm việc và chất lượng góp ý. <SeedBadge /></span>} />
      <div className="grid-4 mb-24">
        <div className="card stat"><span className="stat-label">Đang xử lý</span><span className="stat-value">{reqs.filter((r) => r.status === "assigned" || r.status === "in_progress").length}</span><span className="stat-foot">{reqs.filter((r) => r.status === "new").length} chờ phân công</span></div>
        <div className="card stat"><span className="stat-label"><AlarmClock size={15} /> Quá hạn</span><span className="stat-value" style={{ color: overdue.length ? "var(--danger)" : undefined }}>{overdue.length}</span><span className="stat-foot">Cam kết trả kết quả trong 3 ngày</span></div>
        <div className="card stat"><span className="stat-label">Đúng hạn</span><span className="stat-value">{delivered ? Math.round((onTime / delivered) * 100) : 0}%</span><span className="stat-foot">{onTime}/{delivered} lượt đã trả kết quả</span></div>
        <div className="card stat"><span className="stat-label"><Star size={15} /> Điểm hài lòng</span><span className="stat-value">{avg}<span className="small muted">/5</span></span><span className="stat-foot">{rated.length} lượt đánh giá</span></div>
      </div>
      <div className="kanban">
        {COLS.map((c) => {
          const items = reqs.filter((r) => r.status === c).sort((a, b) => a.dueAt.localeCompare(b.dueAt));
          return (
            <div key={c} className="kcol">
              <div className="kcol-head"><span>{SERVICE_STATUS[c].l}</span><span className="badge">{items.length}</span></div>
              {items.slice(0, 30).map((r) => {
                const st = users.find((u) => u.id === r.userId);
                const m = users.find((u) => u.id === r.mentorId);
                const o = orders.find((x) => x.id === r.orderId);
                const late = c !== "delivered" && c !== "closed" && new Date(r.dueAt).getTime() < now;
                return (
                  <div key={r.id} className="kcard" onClick={() => setOpen(r.id)}>
                    <b className="small">{r.targetRole}</b>
                    <span className="xs muted">{st?.name || "—"} · {timeAgo(r.createdAt)}</span>
                    <div className="row gap-6 wrap">
                      {o && o.status !== "paid" && <span className={ORDER_STATUS[o.status].c}>{ORDER_STATUS[o.status].l}</span>}
                      {late && <span className="badge badge-danger"><AlarmClock />Quá hạn</span>}
                      {r.rating && <span className="badge badge-sun"><Star />{r.rating}</span>}
                    </div>
                    <span className="xs row gap-6"><UserCheck size={13} /> {m?.name || <span className="muted">Chưa phân công</span>}</span>
                  </div>
                );
              })}
              {items.length > 30 && <span className="xs muted center">+{items.length - 30} yêu cầu khác</span>}
            </div>
          );
        })}
      </div>
      {open && <RequestAdmin id={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function RequestAdmin({ id, onClose }: { id: string; onClose: () => void }) {
  const r = useDB((s) => s.services.find((x) => x.id === id)) as ServiceRequest;
  const users = useDB((s) => s.users);
  const order = useDB((s) => s.orders.find((o) => o.id === r?.orderId));
  const mentors = users.filter((u) => u.role === "mentor" && u.status === "active");
  const { toast } = useUI();
  if (!r) return null;
  const st = users.find((u) => u.id === r.userId);
  const assign = (mid: string) => {
    db.update("services", r.id, { mentorId: mid || undefined, status: mid ? (r.status === "new" ? "assigned" : r.status) : "new" });
    if (mid) {
      notify(mid, "Bạn được phân công hỗ trợ CV", `Vị trí “${r.targetRole}” · hạn ${fmtDate(r.dueAt)}.`, "/mentor", "info");
      notify(r.userId, "Đã phân công người hướng dẫn", `${users.find((u) => u.id === mid)?.name} sẽ góp ý CV “${r.targetRole}” của bạn.`, "/app/dich-vu", "success");
    }
    audit("Phân công hỗ trợ CV", r.targetRole, users.find((u) => u.id === mid)?.name);
    toast("Đã cập nhật phân công");
  };
  return (
    <Modal open onClose={onClose} size="lg" title={r.targetRole} sub={`${st?.name} · gửi ${fmtDate(r.createdAt, "time")} · hạn ${fmtDate(r.dueAt)}`}>
      <div className="stack gap-16">
        {order && order.status !== "paid" && <div className="callout sun"><AlarmClock /><span className="small">Đơn {order.code} chưa được xác nhận thanh toán ({ORDER_STATUS[order.status].l}). Nên phân công sau khi đối soát.</span></div>}
        <div className="form-grid">
          <Field label="Người hướng dẫn">
            <select className="select" value={r.mentorId || ""} onChange={(e) => assign(e.target.value)}>
              <option value="">— Chưa phân công —</option>
              {mentors.map((m) => <option key={m.id} value={m.id}>{m.name} ({db.s.services.filter((x) => x.mentorId === m.id && (x.status === "assigned" || x.status === "in_progress")).length} đang xử lý)</option>)}
            </select>
          </Field>
          <Field label="Trạng thái">
            <select className="select" value={r.status} onChange={(e) => { db.update("services", r.id, { status: e.target.value as ServiceStatus }); audit("Đổi trạng thái hỗ trợ CV", r.targetRole, SERVICE_STATUS[e.target.value as ServiceStatus].l); }}>
              {COLS.map((c) => <option key={c} value={c}>{SERVICE_STATUS[c].l}</option>)}
            </select>
          </Field>
        </div>
        <div><div className="label mb-8">Mô tả công việc sinh viên gửi</div><p className="small" style={{ whiteSpace: "pre-wrap", background: "var(--bg-soft)", padding: 14, borderRadius: 12 }}>{r.jobDesc}</p>{r.goal && <p className="small muted mt-8">Mong muốn: {r.goal}</p>}</div>
        <div>
          <div className="label mb-8">Góp ý đã gửi ({r.feedback.length})</div>
          {r.feedback.length === 0 ? <div className="small muted">Chưa có góp ý.</div> : r.feedback.map((f) => (
            <div key={f.id} className="small" style={{ padding: "8px 0", borderBottom: "1px dashed var(--line)" }}><b>{f.section || "Chung"}</b> · <span className="muted">{f.byName}, {fmtDate(f.at)}</span><div style={{ whiteSpace: "pre-wrap" }}>{f.text}</div></div>
          ))}
        </div>
        {r.rating && <div className="small">Đánh giá của sinh viên: <b>{r.rating}/5</b></div>}
      </div>
    </Modal>
  );
}
