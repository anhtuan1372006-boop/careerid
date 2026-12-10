import { useRef, useState } from "react";
import { Database, Download, Eraser, Landmark, RefreshCw, Save, Settings as Cog, ShieldAlert, Upload } from "lucide-react";
import { db, audit, useDB } from "../../lib/db";
import { useSession } from "../../lib/auth";
import { files } from "../../lib/files";
import { seedDatabase } from "../../lib/seed";
import type { DBShape, Settings } from "../../lib/types";
import { downloadFile, fmtDate, fmtSize, nowISO } from "../../lib/util";
import { Field, PageHead, Switch, useUI } from "../../components/ui";

const LISTS = ["users", "profiles", "activities", "evidence", "skills", "cvs", "letters", "shares", "orders", "services", "orgs", "programs", "notifications", "audit", "articles", "faqs", "messages"] as const;

export default function SettingsAdmin() {
  const me = useSession()!;
  const settings = useDB((s) => s.settings);
  const meta = useDB((s) => s.meta);
  const counts = useDB((s) => LISTS.map((k) => [k, (s[k] as any[]).length, (s[k] as any[]).filter((x) => x.seed).length] as const));
  const [f, setF] = useState<Settings>(settings);
  const { toast, confirm } = useUI();
  const imp = useRef<HTMLInputElement>(null);
  const seedUsers = counts.find((c) => c[0] === "users")?.[2] || 0;

  const save = () => {
    db.setSettings({ prices: f.prices, bank: f.bank, contactEmail: f.contactEmail, registrationOpen: f.registrationOpen, maintenance: f.maintenance, storage: f.storage, basicCvLimit: f.basicCvLimit, siteName: f.siteName });
    audit("Cập nhật cài đặt hệ thống", undefined, undefined, "security");
    toast("Đã lưu cài đặt");
  };

  const removeSeed = async () => {
    if (!(await confirm({ title: "Gỡ toàn bộ dữ liệu mô phỏng?", body: "Xóa các tài khoản, hồ sơ, đơn hàng, nhật ký… được đánh dấu mô phỏng. Tài khoản thật, tài khoản trình diễn, nội dung cẩm nang và cài đặt được giữ nguyên. Không thể hoàn tác (trừ khi khởi tạo lại).", okText: "Gỡ dữ liệu mô phỏng", danger: true }))) return;
    const seedIds = new Set(db.s.users.filter((u) => u.seed).map((u) => u.id));
    for (const k of LISTS) db.remove(k as any, (x: any) => !!x.seed || (x.userId && seedIds.has(x.userId)));
    db.setMeta({ seedRemoved: true });
    audit("Gỡ dữ liệu mô phỏng", `${seedIds.size} tài khoản`, undefined, "security");
    toast("Đã gỡ dữ liệu mô phỏng — hệ thống chỉ còn dữ liệu thật");
  };
  const reseed = async () => {
    if (!(await confirm({ title: "Khởi tạo lại dữ liệu trình diễn?", body: "TOÀN BỘ dữ liệu hiện tại (kể cả tài khoản thật và tệp minh chứng) sẽ bị xóa và thay bằng bộ dữ liệu trình diễn ban đầu. Nên xuất bản sao lưu trước.", okText: "Khởi tạo lại", danger: true }))) return;
    await files.clear().catch(() => {});
    db.wipe();
    await seedDatabase();
    toast("Đã khởi tạo lại dữ liệu trình diễn");
    setTimeout(() => location.reload(), 600);
  };
  const resetEmpty = async () => {
    if (!(await confirm({ title: "Đưa hệ thống về trạng thái trống?", body: "Xóa mọi tài khoản (trừ tài khoản quản trị bạn đang dùng), hồ sơ, đơn hàng, tổ chức và tệp minh chứng. Giữ cẩm nang, hỏi đáp và cài đặt. Dùng khi chuẩn bị vận hành thật.", okText: "Xóa và bắt đầu từ đầu", danger: true }))) return;
    await files.clear().catch(() => {});
    const keep = db.s.users.filter((u) => u.id === me.id);
    for (const k of LISTS) if (k !== "articles" && k !== "faqs") db.remove(k as any, () => true);
    db.insertMany("users", keep);
    db.setMeta({ seedRemoved: true });
    audit("Đặt lại hệ thống về trạng thái trống", undefined, undefined, "security");
    toast("Hệ thống đã sẵn sàng vận hành thật");
  };
  const backup = () => {
    downloadFile(`careerid-sao-luu-${nowISO().slice(0, 10)}.json`, JSON.stringify({ format: "careerid-backup", at: nowISO(), data: db.s }));
    audit("Xuất bản sao lưu hệ thống", undefined, undefined, "security");
  };
  const restore = async (file?: File) => {
    if (!file) return;
    try {
      const j = JSON.parse(await file.text());
      if (j.format !== "careerid-backup" || !j.data?.users) throw new Error();
      if (!(await confirm({ title: "Khôi phục từ bản sao lưu?", body: `Bản sao lưu lúc ${fmtDate(j.at, "time")} sẽ thay thế toàn bộ dữ liệu hiện tại.`, okText: "Khôi phục", danger: true }))) return;
      db.replaceAll(j.data as DBShape);
      audit("Khôi phục bản sao lưu hệ thống", file.name, undefined, "security");
      toast("Đã khôi phục dữ liệu");
    } catch {
      toast("Tệp sao lưu không hợp lệ", "error");
    }
  };

  const num = (v: string) => Math.max(0, Number(v) || 0);
  return (
    <div className="content wide" style={{ maxWidth: 1300 }}>
      <PageHead eyebrow={<><Cog size={14} /> Hệ thống</>} title="Cài đặt & dữ liệu" sub="Giá dịch vụ, thanh toán, giới hạn gói, chế độ vận hành và quản lý dữ liệu." actions={<button className="btn btn-primary" onClick={save}><Save /> Lưu cài đặt</button>} />
      <div className="grid-2" style={{ alignItems: "start" }}>
        <div className="stack gap-20">
          <div className="card card-pad stack gap-14">
            <h3>Bảng giá</h3>
            <div className="form-grid">
              <Field label="CareerID Plus (đ/năm)"><input className="input" type="number" value={f.prices.plus} onChange={(e) => setF({ ...f, prices: { ...f.prices, plus: num(e.target.value) } })} /></Field>
              <Field label="Hỗ trợ CV chuyên sâu (đ/lượt)"><input className="input" type="number" value={f.prices.cvSupport} onChange={(e) => setF({ ...f, prices: { ...f.prices, cvSupport: num(e.target.value) } })} /></Field>
              <Field label="Chương trình tổ chức (đ/30 SV)"><input className="input" type="number" value={f.prices.program} onChange={(e) => setF({ ...f, prices: { ...f.prices, program: num(e.target.value) } })} /></Field>
            </div>
          </div>
          <div className="card card-pad stack gap-14">
            <h3 className="row gap-8"><Landmark size={19} color="var(--indigo-600)" /> Tài khoản nhận thanh toán</h3>
            <p className="xs muted">Hiển thị cho khách hàng ở bước thanh toán. Để trống nếu chưa sẵn sàng — khách sẽ được hướng dẫn liên hệ.</p>
            <div className="form-grid">
              <Field label="Ngân hàng"><input className="input" value={f.bank.bankName} onChange={(e) => setF({ ...f, bank: { ...f.bank, bankName: e.target.value } })} /></Field>
              <Field label="Số tài khoản"><input className="input" value={f.bank.account} onChange={(e) => setF({ ...f, bank: { ...f.bank, account: e.target.value } })} /></Field>
              <Field label="Chủ tài khoản" className="span-2"><input className="input" value={f.bank.holder} onChange={(e) => setF({ ...f, bank: { ...f.bank, holder: e.target.value.toUpperCase() } })} /></Field>
              <Field label="Email liên hệ hiển thị công khai" className="span-2"><input className="input" value={f.contactEmail} onChange={(e) => setF({ ...f, contactEmail: e.target.value })} /></Field>
            </div>
          </div>
          <div className="card card-pad stack gap-14">
            <h3>Giới hạn gói & vận hành</h3>
            <div className="form-grid">
              <Field label="Số CV tối đa gói Basic"><input className="input" type="number" min={1} value={f.basicCvLimit} onChange={(e) => setF({ ...f, basicCvLimit: Math.max(1, num(e.target.value)) })} /></Field>
              <Field label="Dung lượng Basic (MB)"><input className="input" type="number" value={f.storage.basicMB} onChange={(e) => setF({ ...f, storage: { ...f.storage, basicMB: num(e.target.value) } })} /></Field>
              <Field label="Dung lượng Plus (MB)"><input className="input" type="number" value={f.storage.plusMB} onChange={(e) => setF({ ...f, storage: { ...f.storage, plusMB: num(e.target.value) } })} /></Field>
            </div>
            <Switch checked={f.registrationOpen} onChange={(v) => setF({ ...f, registrationOpen: v })} label="Cho phép đăng ký tài khoản mới" />
            <Switch checked={f.maintenance} onChange={(v) => setF({ ...f, maintenance: v })} label="Chế độ bảo trì (hiện thông báo trên trang công khai)" />
          </div>
        </div>
        <div className="stack gap-20">
          <div className="card">
            <div className="card-head"><h3 className="row gap-8"><Database size={19} color="var(--indigo-600)" /> Dữ liệu hệ thống</h3><span className="xs muted">{fmtSize(db.sizeBytes())} trong bộ nhớ</span></div>
            <div className="table-wrap"><table className="table">
              <thead><tr><th>Bảng</th><th className="num">Bản ghi</th><th className="num">Mô phỏng</th></tr></thead>
              <tbody>{counts.map(([k, n, sd]) => <tr key={k}><td className="small">{k}</td><td className="num">{n}</td><td className="num muted">{sd}</td></tr>)}</tbody>
            </table></div>
            <div className="card-body xs muted">Khởi tạo: {fmtDate(meta.seededAt, "time")} {meta.seedRemoved ? "· đã gỡ dữ liệu mô phỏng" : ""}</div>
          </div>
          <div className="card card-pad stack gap-12">
            <h3>Sao lưu & khôi phục</h3>
            <div className="row gap-8 wrap">
              <button className="btn btn-outline btn-sm" onClick={backup}><Download /> Xuất bản sao lưu (JSON)</button>
              <button className="btn btn-outline btn-sm" onClick={() => imp.current?.click()}><Upload /> Khôi phục</button>
              <input ref={imp} type="file" accept="application/json" hidden onChange={(e) => { restore(e.target.files?.[0]); e.target.value = ""; }} />
            </div>
            <div className="xs muted">Bản sao lưu gồm toàn bộ bảng dữ liệu (không gồm tệp minh chứng lưu trên thiết bị người dùng).</div>
          </div>
          <div className="card card-pad stack gap-12" style={{ borderColor: "#ffd5d5" }}>
            <h3 className="row gap-8" style={{ color: "var(--danger)" }}><ShieldAlert size={19} /> Vùng nguy hiểm</h3>
            <button className="btn btn-outline btn-sm" style={{ justifyContent: "flex-start" }} onClick={removeSeed} disabled={!seedUsers}><Eraser /> Gỡ dữ liệu mô phỏng ({seedUsers} tài khoản)</button>
            <button className="btn btn-outline btn-sm" style={{ justifyContent: "flex-start" }} onClick={reseed}><RefreshCw /> Khởi tạo lại dữ liệu trình diễn</button>
            <button className="btn btn-danger-soft btn-sm" style={{ justifyContent: "flex-start" }} onClick={resetEmpty}><ShieldAlert /> Đưa hệ thống về trạng thái trống</button>
          </div>
        </div>
      </div>
    </div>
  );
}
