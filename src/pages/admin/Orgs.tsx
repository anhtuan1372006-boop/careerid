import { useState } from "react";
import { Building2, Copy, Pencil, Plus, Receipt, Trash2 } from "lucide-react";
import { db, audit, useDB } from "../../lib/db";
import { useSession } from "../../lib/auth";
import type { Organization, Program } from "../../lib/types";
import { fmtDate, nowISO, uid, vnd } from "../../lib/util";
import { Field, Modal, PageHead, Progress, useUI } from "../../components/ui";
import { placeOrder } from "../app/Services";
import { SeedBadge } from "./Overview";

const ORG_TYPE: Record<Organization["type"], string> = { faculty: "Khoa", school: "Trường", center: "Trung tâm", sponsor: "Nhà tài trợ" };
const PG_STATUS: Record<Program["status"], { l: string; c: string }> = {
  proposal: { l: "Đề xuất", c: "badge" },
  contract: { l: "Đã ký hợp đồng", c: "badge badge-info" },
  active: { l: "Đang triển khai", c: "badge badge-success" },
  completed: { l: "Hoàn thành", c: "badge badge-brand" },
};

export default function Orgs() {
  const me = useSession()!;
  const orgs = useDB((s) => s.orgs);
  const programs = useDB((s) => s.programs);
  const users = useDB((s) => s.users);
  const evidence = useDB((s) => s.evidence);
  const price = useDB((s) => s.settings.prices.program);
  const { toast, confirm } = useUI();
  const [org, setOrg] = useState<Partial<Organization> | null>(null);
  const [pg, setPg] = useState<Partial<Program> | null>(null);

  const saveOrg = () => {
    if (!org?.name?.trim()) return toast("Nhập tên đơn vị", "error");
    if (org.id) db.update("orgs", org.id, org);
    else db.insert("orgs", { id: uid("org"), name: org.name, type: org.type || "faculty", contactName: org.contactName || "", contactEmail: org.contactEmail || "", city: org.city || "Nghệ An", createdAt: nowISO() });
    audit(org.id ? "Cập nhật đơn vị" : "Thêm đơn vị", org.name);
    setOrg(null);
  };
  const savePg = () => {
    if (!pg?.name?.trim() || !pg.orgId) return toast("Nhập tên chương trình và chọn đơn vị", "error");
    const code = (pg.code || "").trim().toUpperCase();
    if (!code) return toast("Nhập mã tham gia", "error");
    if (programs.some((p) => p.code === code && p.id !== pg.id)) return toast("Mã tham gia đã tồn tại", "error");
    const data = { ...pg, code, seats: Number(pg.seats) || 30, price: Number(pg.price) || price } as Program;
    if (pg.id) db.update("programs", pg.id, data);
    else db.insert("programs", { ...data, id: uid("pg"), status: data.status || "proposal", paid: false, startAt: data.startAt || nowISO(), endAt: data.endAt || nowISO(), createdAt: nowISO() });
    audit(pg.id ? "Cập nhật chương trình" : "Tạo chương trình", pg.name, code);
    setPg(null);
  };
  const invoice = (p: Program) => {
    const staff = users.find((u) => u.role === "org" && u.orgId === p.orgId);
    const o = placeOrder(staff?.id || me.id, "program", p.price, { programId: p.id, note: `Chương trình ${p.name}` });
    toast(`Đã tạo đơn ${o.code} — xác nhận trong mục Đơn hàng khi nhận được thanh toán`);
  };

  return (
    <div className="content wide" style={{ maxWidth: 1440 }}>
      <PageHead eyebrow={<><Building2 size={14} /> Vận hành</>} title="Tổ chức & chương trình" sub={<span className="row gap-8 wrap">Đơn vị đối tác nhận báo cáo tổng hợp, không truy cập hồ sơ cá nhân. Mỗi chương trình có mã tham gia kích hoạt Plus cho sinh viên. <SeedBadge /></span>}
        actions={<><button className="btn btn-outline btn-sm" onClick={() => setOrg({ type: "faculty" })}><Plus /> Thêm đơn vị</button><button className="btn btn-primary btn-sm" onClick={() => setPg({ seats: 30, price, status: "proposal", orgId: orgs[0]?.id })}><Plus /> Tạo chương trình</button></>} />

      <div className="card mb-24">
        <div className="card-head"><h3>Chương trình ({programs.length})</h3><span className="xs muted">Giá chuẩn {vnd(price)} / 30 sinh viên</span></div>
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Chương trình</th><th>Đơn vị</th><th>Mã tham gia</th><th>Đã kích hoạt</th><th>Thời gian</th><th>Trạng thái</th><th className="num">Giá trị</th><th></th></tr></thead>
          <tbody>{programs.map((p) => {
            const used = users.filter((u) => u.programId === p.id).length;
            return (
              <tr key={p.id}>
                <td><b>{p.name}</b>{p.seed && <span className="badge" style={{ marginLeft: 6 }}>MP</span>}</td>
                <td className="small">{orgs.find((o) => o.id === p.orgId)?.name}</td>
                <td><button className="btn btn-soft btn-xs" onClick={() => { navigator.clipboard.writeText(p.code).catch(() => {}); toast("Đã sao chép mã"); }}><Copy /> {p.code}</button></td>
                <td style={{ minWidth: 140 }}><div className="small mb-8">{used}/{p.seats}</div><Progress value={(used / p.seats) * 100} /></td>
                <td className="small">{fmtDate(p.startAt)} – {fmtDate(p.endAt)}</td>
                <td><span className={PG_STATUS[p.status].c}>{PG_STATUS[p.status].l}</span>{p.paid ? <div className="xs" style={{ color: "var(--success)" }}>Đã thanh toán</div> : <div className="xs muted">Chưa thanh toán</div>}</td>
                <td className="num">{vnd(p.price)}</td>
                <td><div className="row gap-4" style={{ justifyContent: "flex-end" }}>
                  {!p.paid && <button className="btn btn-ghost btn-icon btn-sm" title="Tạo đơn thanh toán" onClick={() => invoice(p)}><Receipt /></button>}
                  <button className="btn btn-ghost btn-icon btn-sm" title="Sửa" onClick={() => setPg({ ...p })}><Pencil /></button>
                  <button className="btn btn-ghost btn-icon btn-sm" title="Xóa" onClick={async () => { if (await confirm({ title: "Xóa chương trình?", body: `${p.name} — sinh viên đã kích hoạt vẫn giữ Plus.`, okText: "Xóa", danger: true })) { db.remove("programs", p.id); audit("Xóa chương trình", p.name, undefined, "warn"); } }}><Trash2 /></button>
                </div></td>
              </tr>
            );
          })}</tbody>
        </table></div>
      </div>

      <div className="grid-3">
        {orgs.map((o) => {
          const staff = users.filter((u) => u.role === "org" && u.orgId === o.id);
          const pend = evidence.filter((e) => e.verifyRequest?.orgId === o.id && e.verifyRequest.state === "pending").length;
          const ok = evidence.filter((e) => e.verifiedBy === o.id).length;
          return (
            <div key={o.id} className="card card-pad stack gap-10">
              <div className="row between"><span className="badge badge-brand">{ORG_TYPE[o.type]}</span><button className="btn btn-ghost btn-icon btn-xs" onClick={() => setOrg({ ...o })}><Pencil /></button></div>
              <b>{o.name}</b>
              <div className="xs muted">{o.contactName} · {o.contactEmail} · {o.city}</div>
              <div className="row gap-12 small"><span><b>{programs.filter((p) => p.orgId === o.id).length}</b> chương trình</span><span><b>{staff.length}</b> cán bộ</span></div>
              <div className="row gap-12 small"><span><b>{ok}</b> minh chứng đã xác nhận</span><span style={{ color: pend ? "var(--sun-700)" : undefined }}><b>{pend}</b> chờ xác nhận</span></div>
              {o.seed && <span className="badge" style={{ alignSelf: "flex-start" }}>Dữ liệu mô phỏng</span>}
            </div>
          );
        })}
      </div>

      {org && (
        <Modal open onClose={() => setOrg(null)} title={org.id ? "Sửa đơn vị" : "Thêm đơn vị"} footer={<><button className="btn btn-ghost" onClick={() => setOrg(null)}>Hủy</button><button className="btn btn-primary" onClick={saveOrg}>Lưu</button></>}>
          <div className="form-grid">
            <Field label="Tên đơn vị" className="span-2"><input className="input" value={org.name || ""} onChange={(e) => setOrg({ ...org, name: e.target.value })} /></Field>
            <Field label="Loại"><select className="select" value={org.type} onChange={(e) => setOrg({ ...org, type: e.target.value as Organization["type"] })}>{Object.entries(ORG_TYPE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
            <Field label="Tỉnh / thành"><input className="input" value={org.city || ""} onChange={(e) => setOrg({ ...org, city: e.target.value })} /></Field>
            <Field label="Người liên hệ"><input className="input" value={org.contactName || ""} onChange={(e) => setOrg({ ...org, contactName: e.target.value })} /></Field>
            <Field label="Email liên hệ"><input className="input" value={org.contactEmail || ""} onChange={(e) => setOrg({ ...org, contactEmail: e.target.value })} /></Field>
          </div>
        </Modal>
      )}
      {pg && (
        <Modal open onClose={() => setPg(null)} size="lg" title={pg.id ? "Sửa chương trình" : "Tạo chương trình"} footer={<><button className="btn btn-ghost" onClick={() => setPg(null)}>Hủy</button><button className="btn btn-primary" onClick={savePg}>Lưu</button></>}>
          <div className="form-grid">
            <Field label="Tên chương trình" className="span-2"><input className="input" value={pg.name || ""} onChange={(e) => setPg({ ...pg, name: e.target.value })} /></Field>
            <Field label="Đơn vị"><select className="select" value={pg.orgId} onChange={(e) => setPg({ ...pg, orgId: e.target.value })}>{orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></Field>
            <Field label="Mã tham gia" hint="Sinh viên nhập khi đăng ký để kích hoạt Plus 12 tháng"><input className="input" value={pg.code || ""} onChange={(e) => setPg({ ...pg, code: e.target.value.toUpperCase() })} placeholder="VD: KETOAN-K12" /></Field>
            <Field label="Số suất"><input className="input" type="number" value={pg.seats} onChange={(e) => setPg({ ...pg, seats: Number(e.target.value) })} /></Field>
            <Field label="Giá trị hợp đồng (VND)"><input className="input" type="number" value={pg.price} onChange={(e) => setPg({ ...pg, price: Number(e.target.value) })} /></Field>
            <Field label="Bắt đầu"><input className="input" type="date" value={(pg.startAt || "").slice(0, 10)} onChange={(e) => setPg({ ...pg, startAt: new Date(e.target.value).toISOString() })} /></Field>
            <Field label="Kết thúc"><input className="input" type="date" value={(pg.endAt || "").slice(0, 10)} onChange={(e) => setPg({ ...pg, endAt: new Date(e.target.value).toISOString() })} /></Field>
            <Field label="Trạng thái"><select className="select" value={pg.status} onChange={(e) => setPg({ ...pg, status: e.target.value as Program["status"] })}>{Object.entries(PG_STATUS).map(([k, v]) => <option key={k} value={k}>{v.l}</option>)}</select></Field>
            <Field label="Thanh toán"><select className="select" value={pg.paid ? "1" : "0"} onChange={(e) => setPg({ ...pg, paid: e.target.value === "1" })}><option value="0">Chưa thanh toán</option><option value="1">Đã thanh toán</option></select></Field>
          </div>
        </Modal>
      )}
    </div>
  );
}
