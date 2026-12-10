import { useMemo, useState } from "react";
import { CheckCircle2, Download, RotateCcw, Search, ShoppingCart, XCircle } from "lucide-react";
import { db, audit, notify, useDB } from "../../lib/db";
import { isPlus, useSession } from "../../lib/auth";
import type { Order } from "../../lib/types";
import { addDays, downloadFile, fmtDate, normalize, nowISO, toCSV, vnd, vndShort } from "../../lib/util";
import { Empty, PageHead, Pager, useUI } from "../../components/ui";
import { ITEM_LABEL, ORDER_STATUS } from "../app/Services";
import { SeedBadge } from "./Overview";

const PAGE = 15;

export function confirmOrder(o: Order, adminId: string) {
  db.update("orders", o.id, { status: "paid", paidAt: nowISO(), confirmedBy: adminId });
  const u = db.get("users", o.userId);
  if (o.item === "plus" && u) {
    const base = isPlus(u) && u.plusUntil ? u.plusUntil : nowISO();
    db.update("users", u.id, { plan: "plus", plusUntil: addDays(base, 365) });
    notify(u.id, "Đã kích hoạt CareerID Plus", `Đơn ${o.code} đã được xác nhận. Plus có hiệu lực đến ${fmtDate(addDays(base, 365))}.`, "/app/dich-vu", "success");
  }
  if (o.item === "cv_support") {
    notify(o.userId, "Đã xác nhận thanh toán hỗ trợ CV", `Đơn ${o.code}: yêu cầu của bạn đang chờ phân công người hướng dẫn (hạn 3 ngày làm việc).`, "/app/dich-vu", "success");
    db.all("services").filter((r) => r.orderId === o.id).forEach((r) => db.update("services", r.id, { dueAt: addDays(nowISO(), 3) }));
  }
  if (o.item === "program" && o.programId) {
    db.update("programs", o.programId, { paid: true, status: "active" });
  }
  audit("Xác nhận thanh toán", o.code, `${ITEM_LABEL[o.item]} · ${vnd(o.amount)}`);
}

export default function Orders() {
  const me = useSession()!;
  const orders = useDB((s) => s.orders);
  const users = useDB((s) => s.users);
  const { toast, confirm } = useUI();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [item, setItem] = useState("all");
  const [page, setPage] = useState(1);

  const list = useMemo(() => {
    const nq = normalize(q.trim());
    return orders
      .filter((o) => status === "all" || o.status === status || (status === "open" && (o.status === "awaiting" || o.status === "reviewing")))
      .filter((o) => item === "all" || o.item === item)
      .filter((o) => { if (!nq) return true; const u = users.find((x) => x.id === o.userId); return normalize(`${o.code} ${u?.name} ${u?.email}`).includes(nq); })
      .sort((a, b) => (a.status === "reviewing" ? -1 : 0) - (b.status === "reviewing" ? -1 : 0) || b.createdAt.localeCompare(a.createdAt));
  }, [orders, users, q, status, item]);
  const paid = orders.filter((o) => o.status === "paid");
  const rows = list.slice((page - 1) * PAGE, page * PAGE);

  const act = async (o: Order, kind: "confirm" | "cancel" | "refund") => {
    const t = { confirm: "Xác nhận đã nhận tiền?", cancel: "Hủy đơn hàng?", refund: "Đánh dấu đã hoàn tiền?" }[kind];
    const b = { confirm: `Đơn ${o.code} · ${vnd(o.amount)}. Quyền lợi sẽ được kích hoạt ngay cho khách hàng.`, cancel: `Đơn ${o.code} sẽ chuyển sang “Đã hủy”.`, refund: `Ghi nhận hoàn ${vnd(o.amount)} cho đơn ${o.code}. Doanh thu sẽ được trừ tương ứng.` }[kind];
    if (!(await confirm({ title: t, body: b, okText: "Xác nhận", danger: kind !== "confirm" }))) return;
    if (kind === "confirm") confirmOrder(o, me.id);
    if (kind === "cancel") {
      db.update("orders", o.id, { status: "cancelled" });
      notify(o.userId, "Đơn hàng đã bị hủy", `Đơn ${o.code} đã bị hủy. Liên hệ CareerID nếu bạn cần hỗ trợ.`, "/app/dich-vu", "warning");
      audit("Hủy đơn hàng (quản trị)", o.code, undefined, "warn");
    }
    if (kind === "refund") {
      db.update("orders", o.id, { status: "refunded" });
      if (o.item === "plus") { const u = db.get("users", o.userId); if (u) db.update("users", u.id, { plan: "basic", plusUntil: undefined }); }
      notify(o.userId, "Đã hoàn tiền", `Đơn ${o.code} đã được hoàn ${vnd(o.amount)}.`, "/app/dich-vu", "info");
      audit("Hoàn tiền đơn hàng", o.code, vnd(o.amount), "warn");
    }
    toast("Đã cập nhật đơn hàng");
  };

  const exportCSV = () => downloadFile(`careerid-don-hang-${nowISO().slice(0, 10)}.csv`, toCSV([
    ["Mã đơn", "Khách hàng", "Email", "Dịch vụ", "Số tiền", "Doanh thu thuần", "Trạng thái", "Ngày tạo", "Ngày thanh toán", "Nguồn"],
    ...list.map((o) => { const u = users.find((x) => x.id === o.userId); return [o.code, u?.name, u?.email, ITEM_LABEL[o.item], o.amount, o.net, ORDER_STATUS[o.status].l, o.createdAt.slice(0, 10), o.paidAt?.slice(0, 10), o.seed ? "Mô phỏng" : "Thật"]; }),
  ]), "text/csv;charset=utf-8");

  return (
    <div className="content wide" style={{ maxWidth: 1440 }}>
      <PageHead eyebrow={<><ShoppingCart size={14} /> Vận hành</>} title="Đơn hàng & doanh thu" sub={<span className="row gap-8 wrap">Đối soát chuyển khoản, kích hoạt quyền lợi và theo dõi doanh thu thuần. <SeedBadge /></span>}
        actions={<button className="btn btn-outline btn-sm" onClick={exportCSV}><Download /> Xuất CSV</button>} />
      <div className="grid-4 mb-24">
        {[
          ["Doanh thu thuần", vndShort(paid.reduce((t, o) => t + o.net, 0)), `Tổng thu ${vnd(paid.reduce((t, o) => t + o.amount, 0))}`],
          ["Đơn chờ đối soát", orders.filter((o) => o.status === "reviewing").length, `${orders.filter((o) => o.status === "awaiting").length} đơn chưa chuyển khoản`],
          ["Đơn đã thanh toán", paid.length, `${paid.filter((o) => o.item === "plus").length} Plus · ${paid.filter((o) => o.item === "cv_support").length} hỗ trợ CV · ${paid.filter((o) => o.item === "program").length} chương trình`],
          ["Hoàn tiền", orders.filter((o) => o.status === "refunded").length, vnd(orders.filter((o) => o.status === "refunded").reduce((t, o) => t + o.amount, 0))],
        ].map(([l, v, f]) => <div key={l as string} className="card stat"><span className="stat-label">{l}</span><span className="stat-value">{v}</span><span className="stat-foot">{f}</span></div>)}
      </div>
      <div className="card">
        <div className="filters">
          <div className="input-icon" style={{ flex: "1 1 240px" }}><Search /><input className="input" placeholder="Mã đơn, tên, email…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></div>
          <select className="select" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="all">Mọi trạng thái</option><option value="open">Cần xử lý</option>
            {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v.l}</option>)}
          </select>
          <select className="select" value={item} onChange={(e) => { setItem(e.target.value); setPage(1); }}>
            <option value="all">Mọi dịch vụ</option>{Object.entries(ITEM_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        {rows.length === 0 ? <Empty icon={<ShoppingCart />} title="Không có đơn hàng" /> : (
          <div className="table-wrap"><table className="table">
            <thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>Dịch vụ</th><th className="num">Số tiền</th><th className="num">Thuần</th><th>Trạng thái</th><th>Ngày</th><th></th></tr></thead>
            <tbody>{rows.map((o) => {
              const u = users.find((x) => x.id === o.userId);
              return (
                <tr key={o.id}>
                  <td className="semi">{o.code}{o.seed && <span className="badge" style={{ marginLeft: 6 }}>MP</span>}</td>
                  <td><div className="stack" style={{ gap: 0 }}><span className="small semi">{u?.name || "—"}</span><span className="xs muted">{u?.email}</span></div></td>
                  <td className="small">{ITEM_LABEL[o.item]}</td>
                  <td className="num">{vnd(o.amount)}</td>
                  <td className="num muted">{vnd(o.net)}</td>
                  <td><span className={ORDER_STATUS[o.status].c}>{ORDER_STATUS[o.status].l}</span>{o.note && <div className="xs muted" style={{ maxWidth: 220 }}>{o.note}</div>}</td>
                  <td className="small">{fmtDate(o.createdAt)}</td>
                  <td><div className="row gap-4" style={{ justifyContent: "flex-end" }}>
                    {(o.status === "awaiting" || o.status === "reviewing") && <>
                      <button className="btn btn-soft btn-xs" onClick={() => act(o, "confirm")}><CheckCircle2 /> Xác nhận</button>
                      <button className="btn btn-ghost btn-xs" onClick={() => act(o, "cancel")}><XCircle /> Hủy</button>
                    </>}
                    {o.status === "paid" && <button className="btn btn-ghost btn-xs" onClick={() => act(o, "refund")}><RotateCcw /> Hoàn tiền</button>}
                  </div></td>
                </tr>
              );
            })}</tbody>
          </table></div>
        )}
        <Pager page={page} pages={Math.max(1, Math.ceil(list.length / PAGE))} total={list.length} onPage={setPage} />
      </div>
    </div>
  );
}
