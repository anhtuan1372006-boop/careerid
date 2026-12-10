import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Download, KeyRound, LogOut, Settings as Cog, ShieldAlert, ShieldCheck, Trash2, Upload } from "lucide-react";
import { useMe } from "../../lib/hooks";
import { db, audit, useDB } from "../../lib/db";
import { AuthError, changePassword, deleteAccount, logout, passwordStrength } from "../../lib/auth";
import { files } from "../../lib/files";
import { downloadFile, fmtDate, nowISO } from "../../lib/util";
import { Field, Modal, PageHead, Progress, useUI } from "../../components/ui";

const OWN = ["activities", "evidence", "skills", "cvs", "letters", "shares"] as const;

export default function Settings() {
  const { user, profile } = useMe();
  const logs = useDB((s) => s.audit.filter((l) => l.actorId === user.id).slice(0, 30));
  const nav = useNavigate();
  const { toast, confirm } = useUI();
  const [pw, setPw] = useState({ old: "", next: "", again: "" });
  const [busy, setBusy] = useState(false);
  const [del, setDel] = useState(false);
  const imp = useRef<HTMLInputElement>(null);
  const st = passwordStrength(pw.next);

  const submitPw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.next.length < 8) return toast("Mật khẩu mới cần ít nhất 8 ký tự", "error");
    if (pw.next !== pw.again) return toast("Mật khẩu nhập lại không khớp", "error");
    setBusy(true);
    try {
      await changePassword(user.id, pw.old, pw.next);
      setPw({ old: "", next: "", again: "" });
      toast("Đã đổi mật khẩu");
    } catch (err) {
      toast(err instanceof AuthError ? err.message : "Không đổi được mật khẩu", "error");
    } finally { setBusy(false); }
  };

  const exportData = () => {
    const s = db.s;
    const out: Record<string, unknown> = {
      format: "careerid-export", version: 2, exportedAt: nowISO(),
      user: { name: user.name, email: user.email, plan: user.plan, plusUntil: user.plusUntil, createdAt: user.createdAt },
      profile,
    };
    OWN.forEach((k) => (out[k] = (s[k] as any[]).filter((x) => x.userId === user.id)));
    out.orders = s.orders.filter((o) => o.userId === user.id);
    downloadFile(`careerid-${user.email.split("@")[0]}-${nowISO().slice(0, 10)}.json`, JSON.stringify(out, null, 2));
    audit("Xuất dữ liệu cá nhân", user.email, undefined, "security");
    toast("Đã tải xuống bản sao dữ liệu (JSON)");
  };

  const importData = async (file?: File) => {
    if (!file) return;
    try {
      const j = JSON.parse(await file.text());
      if (j.format !== "careerid-export") throw new Error();
      if (!(await confirm({ title: "Khôi phục dữ liệu từ tệp?", body: "Dữ liệu hồ sơ, hoạt động, minh chứng, kỹ năng, CV, thư và liên kết hiện tại sẽ được thay bằng nội dung trong tệp. Tệp đính kèm minh chứng (PDF, ảnh) không nằm trong bản xuất.", okText: "Khôi phục" }))) return;
      OWN.forEach((k) => {
        db.remove(k, (x: any) => x.userId === user.id);
        const rows = (j[k] || []).map((x: any) => ({ ...x, userId: user.id }));
        if (rows.length) db.insertMany(k, rows);
      });
      if (j.profile) db.update("profiles", user.id, { ...j.profile, userId: user.id, updatedAt: nowISO() });
      audit("Nhập dữ liệu cá nhân từ tệp", file.name, undefined, "security");
      toast("Đã khôi phục dữ liệu");
    } catch {
      toast("Tệp không hợp lệ — hãy dùng tệp xuất từ CareerID", "error");
    }
  };

  return (
    <div className="content" style={{ maxWidth: 1080 }}>
      <PageHead eyebrow={<><Cog size={14} /> Tài khoản</>} title="Cài đặt & dữ liệu" sub="Dữ liệu là của bạn: xem, tải về, khôi phục hoặc xóa vĩnh viễn bất cứ lúc nào." />
      <div className="grid-2" style={{ alignItems: "start" }}>
        <div className="stack gap-20">
          <div className="card card-pad stack gap-12">
            <h3>Tài khoản</h3>
            <div className="detail-list">
              <dt>Email đăng nhập</dt><dd>{user.email}</dd>
              <dt>Vai trò</dt><dd>Sinh viên</dd>
              <dt>Gói</dt><dd>{user.plan === "plus" ? `Plus · đến ${fmtDate(user.plusUntil)}` : "Basic"}</dd>
              <dt>Tham gia</dt><dd>{fmtDate(user.createdAt, "long")}</dd>
            </div>
          </div>
          <form className="card card-pad stack gap-12" onSubmit={submitPw}>
            <h3 className="row gap-8"><KeyRound size={19} color="var(--indigo-600)" /> Đổi mật khẩu</h3>
            <Field label="Mật khẩu hiện tại"><input className="input" type="password" autoComplete="current-password" value={pw.old} onChange={(e) => setPw({ ...pw, old: e.target.value })} /></Field>
            <Field label="Mật khẩu mới" hint={pw.next ? `Độ mạnh: ${st.label}` : "Ít nhất 8 ký tự, nên có chữ hoa, số và ký tự đặc biệt."}>
              <input className="input" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
              {pw.next && <Progress value={(st.score / 5) * 100} tone={st.score >= 4 ? "mint" : st.score >= 2 ? "sun" : "danger"} />}
            </Field>
            <Field label="Nhập lại mật khẩu mới"><input className="input" type="password" autoComplete="new-password" value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} /></Field>
            <button className="btn btn-primary" disabled={busy || !pw.old}>{busy && <span className="spinner" />} Cập nhật mật khẩu</button>
          </form>
          <div className="card card-pad stack gap-12">
            <h3 className="row gap-8"><ShieldCheck size={19} color="var(--success)" /> Quyền riêng tư</h3>
            <div className="small muted">• Minh chứng mặc định ở chế độ <b>riêng tư</b>; chỉ chia sẻ khi bạn chọn.</div>
            <div className="small muted">• Nhà trường / đơn vị đối tác chỉ nhận <b>báo cáo tổng hợp</b>, không xem hồ sơ cá nhân của bạn.</div>
            <div className="small muted">• Tệp minh chứng được lưu trong bộ nhớ trình duyệt trên thiết bị này; mật khẩu được băm PBKDF2-SHA256.</div>
            <div className="small muted">• CareerID không bán dữ liệu và không làm môi giới tuyển dụng.</div>
          </div>
        </div>
        <div className="stack gap-20">
          <div className="card card-pad stack gap-12">
            <h3>Dữ liệu của tôi</h3>
            <p className="small muted">Tải bản sao toàn bộ hồ sơ (JSON) để lưu trữ hoặc chuyển sang thiết bị khác, rồi khôi phục bằng tệp này.</p>
            <div className="row gap-8 wrap">
              <button className="btn btn-outline" onClick={exportData}><Download /> Xuất dữ liệu</button>
              <button className="btn btn-outline" onClick={() => imp.current?.click()}><Upload /> Khôi phục từ tệp</button>
              <input ref={imp} type="file" accept="application/json" hidden onChange={(e) => { importData(e.target.files?.[0]); e.target.value = ""; }} />
            </div>
          </div>
          <div className="card">
            <div className="card-head"><h3>Nhật ký truy cập & thao tác</h3><span className="xs muted">30 mục gần nhất</span></div>
            <div className="card-body" style={{ maxHeight: 340, overflowY: "auto", paddingTop: 0 }}>
              {logs.length === 0 && <div className="small muted">Chưa có hoạt động.</div>}
              {logs.map((l) => (
                <div key={l.id} className="row gap-10 small" style={{ padding: "9px 0", borderBottom: "1px dashed var(--line)" }}>
                  {l.level === "security" ? <ShieldAlert size={15} color="var(--sun-700)" /> : <span className="dot" style={{ background: "var(--indigo-300)" }} />}
                  <span className="grow">{l.action}{l.target ? <span className="muted"> · {l.target}</span> : null}</span>
                  <span className="xs muted nowrap">{fmtDate(l.at, "time")}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="card card-pad stack gap-12" style={{ borderColor: "#ffd5d5" }}>
            <h3 style={{ color: "var(--danger)" }}>Vùng nguy hiểm</h3>
            <div className="row gap-8 wrap">
              <button className="btn btn-outline" onClick={() => { logout(); nav("/"); }}><LogOut /> Đăng xuất</button>
              <button className="btn btn-danger-soft" onClick={() => setDel(true)}><Trash2 /> Xóa tài khoản vĩnh viễn</button>
            </div>
          </div>
        </div>
      </div>
      {del && <DeleteAccount email={user.email} onClose={() => setDel(false)} onConfirm={async () => {
        const ids = db.s.evidence.filter((e) => e.userId === user.id && e.fileId).map((e) => e.fileId!);
        await Promise.all(ids.map((id) => files.remove(id).catch(() => {})));
        deleteAccount(user.id);
        nav("/");
      }} />}
    </div>
  );
}

function DeleteAccount({ email, onClose, onConfirm }: { email: string; onClose: () => void; onConfirm: () => void }) {
  const [v, setV] = useState("");
  return (
    <Modal open onClose={onClose} title="Xóa tài khoản vĩnh viễn?"
      footer={<><button className="btn btn-ghost" onClick={onClose}>Hủy</button><button className="btn btn-danger" disabled={v !== email} onClick={onConfirm}><Trash2 /> Xóa vĩnh viễn</button></>}>
      <div className="stack gap-12">
        <div className="callout danger"><ShieldAlert /><span className="small">Toàn bộ hồ sơ, hoạt động, minh chứng (kể cả tệp), CV, thư và liên kết chia sẻ sẽ bị xóa và <b>không thể khôi phục</b>. Hãy xuất dữ liệu trước nếu cần.</span></div>
        <Field label={<>Nhập <b>{email}</b> để xác nhận</>}><input className="input" value={v} onChange={(e) => setV(e.target.value)} /></Field>
      </div>
    </Modal>
  );
}
