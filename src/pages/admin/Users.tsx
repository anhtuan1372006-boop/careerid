import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Crown, Download, KeyRound, Lock, Search, Trash2, Unlock, UserPlus, Users as UsersIcon } from "lucide-react";
import { db, audit, notify, useDB } from "../../lib/db";
import { adminResetPassword, deleteAccount, emptyProfile, hashPassword, isPlus, newSalt, roleLabel, useSession } from "../../lib/auth";
import { profileCompletion } from "../../lib/analyze";
import type { Role, User } from "../../lib/types";
import { addDays, downloadFile, fmtDate, normalize, nowISO, timeAgo, toCSV, uid, vnd } from "../../lib/util";
import { Avatar, Drawer, Empty, Field, Modal, PageHead, Pager, Progress, useUI } from "../../components/ui";
import { ITEM_LABEL, ORDER_STATUS } from "../app/Services";

const PAGE = 15;
const tempPass = () => "Cid@" + Math.random().toString(36).slice(2, 8) + Math.floor(10 + Math.random() * 89);

export default function Users() {
  const [params] = useSearchParams();
  const users = useDB((s) => s.users);
  const profiles = useDB((s) => s.profiles);
  const [q, setQ] = useState(params.get("q") || "");
  const [role, setRole] = useState("all");
  const [plan, setPlan] = useState("all");
  const [src, setSrc] = useState("all");
  const [page, setPage] = useState(1);
  const [sel, setSel] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const list = useMemo(() => {
    const nq = normalize(q.trim());
    return users
      .filter((u) => role === "all" || u.role === role)
      .filter((u) => plan === "all" || (plan === "plus" ? isPlus(u) : !isPlus(u)))
      .filter((u) => src === "all" || (src === "seed" ? u.seed : !u.seed))
      .filter((u) => !nq || normalize(u.name + " " + u.email).includes(nq))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [users, q, role, plan, src]);
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const rows = list.slice((page - 1) * PAGE, page * PAGE);

  const exportCSV = () => {
    downloadFile(`careerid-nguoi-dung-${nowISO().slice(0, 10)}.csv`, toCSV([
      ["Họ tên", "Email", "Vai trò", "Gói", "Plus đến", "Trạng thái", "Ngành", "Năm", "Ngày tạo", "Hoạt động gần nhất", "Nguồn"],
      ...list.map((u) => {
        const p = profiles.find((x) => x.userId === u.id);
        return [u.name, u.email, roleLabel[u.role], isPlus(u) ? "Plus" : "Basic", u.plusUntil?.slice(0, 10), u.status === "active" ? "Hoạt động" : "Đã khóa", p?.major, p?.currentYear, u.createdAt.slice(0, 10), u.lastActiveAt?.slice(0, 10), u.seed ? "Mô phỏng" : "Thật"];
      }),
    ]), "text/csv;charset=utf-8");
    audit("Xuất danh sách người dùng", `${list.length} dòng`, undefined, "security");
  };

  return (
    <div className="content wide" style={{ maxWidth: 1440 }}>
      <PageHead eyebrow={<><UsersIcon size={14} /> Vận hành</>} title="Người dùng" sub={`${users.length} tài khoản · ${users.filter((u) => u.role === "student").length} sinh viên · ${users.filter((u) => isPlus(u)).length} Plus`}
        actions={<><button className="btn btn-outline btn-sm" onClick={exportCSV}><Download /> Xuất CSV</button><button className="btn btn-primary btn-sm" onClick={() => setCreating(true)}><UserPlus /> Tạo tài khoản</button></>} />
      <div className="card">
        <div className="filters">
          <div className="input-icon" style={{ flex: "1 1 260px" }}><Search /><input className="input" placeholder="Tìm tên hoặc email…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></div>
          <select className="select" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
            <option value="all">Mọi vai trò</option>{(Object.keys(roleLabel) as Role[]).map((r) => <option key={r} value={r}>{roleLabel[r]}</option>)}
          </select>
          <select className="select" value={plan} onChange={(e) => { setPlan(e.target.value); setPage(1); }}><option value="all">Mọi gói</option><option value="plus">Plus</option><option value="basic">Basic</option></select>
          <select className="select" value={src} onChange={(e) => { setSrc(e.target.value); setPage(1); }}><option value="all">Mọi nguồn</option><option value="real">Tài khoản thật</option><option value="seed">Dữ liệu mô phỏng</option></select>
        </div>
        {rows.length === 0 ? <Empty icon={<UsersIcon />} title="Không có người dùng phù hợp" /> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Người dùng</th><th>Vai trò</th><th>Gói</th><th>Ngành · Năm</th><th>Trạng thái</th><th>Hoạt động</th><th>Ngày tạo</th></tr></thead>
              <tbody>
                {rows.map((u) => {
                  const p = profiles.find((x) => x.userId === u.id);
                  return (
                    <tr key={u.id} className="clickable" onClick={() => setSel(u.id)}>
                      <td><div className="user-cell"><Avatar name={u.name} src={p?.avatar} size={34} /><div className="stack" style={{ gap: 0 }}><b className="truncate">{u.name}</b><span className="xs muted truncate">{u.email}</span></div>{u.seed && <span className="badge" title="Dữ liệu mô phỏng">MP</span>}</div></td>
                      <td className="small">{roleLabel[u.role]}</td>
                      <td>{isPlus(u) ? <span className="badge badge-plus"><Crown />Plus</span> : <span className="badge">Basic</span>}</td>
                      <td className="small">{p ? `${p.major} · N${p.currentYear}` : "—"}</td>
                      <td>{u.status === "active" ? <span className="badge badge-success">Hoạt động</span> : <span className="badge badge-danger">Đã khóa</span>}</td>
                      <td className="small muted">{u.lastActiveAt ? timeAgo(u.lastActiveAt) : "—"}</td>
                      <td className="small">{fmtDate(u.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <Pager page={page} pages={pages} total={list.length} onPage={setPage} />
      </div>
      {sel && <UserDrawer id={sel} onClose={() => setSel(null)} />}
      {creating && <CreateUser onClose={() => setCreating(false)} />}
    </div>
  );
}

function UserDrawer({ id, onClose }: { id: string; onClose: () => void }) {
  const me = useSession()!;
  const u = useDB((s) => s.users.find((x) => x.id === id));
  const p = useDB((s) => s.profiles.find((x) => x.userId === id));
  const acts = useDB((s) => s.activities.filter((x) => x.userId === id));
  const ev = useDB((s) => s.evidence.filter((x) => x.userId === id));
  const sk = useDB((s) => s.skills.filter((x) => x.userId === id));
  const cvs = useDB((s) => s.cvs.filter((x) => x.userId === id));
  const orders = useDB((s) => s.orders.filter((x) => x.userId === id));
  const orgs = useDB((s) => s.orgs);
  const { toast, confirm } = useUI();
  const [pass, setPass] = useState("");
  if (!u) return null;
  const self = u.id === me.id;
  const comp = profileCompletion(p, acts, ev, sk).pct;

  const toggleLock = async () => {
    const lock = u.status === "active";
    if (lock && !(await confirm({ title: `Khóa tài khoản ${u.name}?`, body: "Người dùng sẽ không đăng nhập được cho đến khi được mở khóa.", okText: "Khóa", danger: true }))) return;
    db.update("users", u.id, { status: lock ? "locked" : "active" });
    audit(lock ? "Khóa tài khoản" : "Mở khóa tài khoản", u.email, undefined, "security");
    toast(lock ? "Đã khóa tài khoản" : "Đã mở khóa");
  };
  const grantPlus = () => {
    const base = isPlus(u) && u.plusUntil ? u.plusUntil : nowISO();
    db.update("users", u.id, { plan: "plus", plusUntil: addDays(base, 365) });
    notify(u.id, "Tài khoản được kích hoạt CareerID Plus", "Quản trị viên đã kích hoạt Plus 12 tháng cho tài khoản của bạn.", "/app/dich-vu", "success");
    audit("Cấp Plus 12 tháng", u.email, undefined, "security");
    toast("Đã cấp Plus 12 tháng");
  };
  const revokePlus = async () => {
    if (!(await confirm({ title: "Thu hồi Plus?", body: "Tài khoản chuyển về Basic ngay lập tức.", okText: "Thu hồi", danger: true }))) return;
    db.update("users", u.id, { plan: "basic", plusUntil: undefined });
    audit("Thu hồi Plus", u.email, undefined, "security");
  };
  const reset = async () => {
    const t = tempPass();
    await adminResetPassword(u.id, t);
    setPass(t);
  };
  const del = async () => {
    if (!(await confirm({ title: `Xóa vĩnh viễn ${u.name}?`, body: "Toàn bộ hồ sơ, hoạt động, minh chứng, CV của tài khoản sẽ bị xóa. Không thể hoàn tác.", okText: "Xóa vĩnh viễn", danger: true }))) return;
    deleteAccount(u.id);
    toast("Đã xóa tài khoản");
    onClose();
  };

  return (
    <Drawer open onClose={onClose} title={<div className="row gap-12"><Avatar name={u.name} src={p?.avatar} size={44} /><div><b style={{ fontSize: 17 }}>{u.name}</b><div className="xs muted">{u.email}</div></div></div>}>
      <div className="stack gap-20">
        <div className="row gap-8 wrap">
          <span className="badge badge-brand">{roleLabel[u.role]}</span>
          {isPlus(u) ? <span className="badge badge-plus"><Crown />Plus đến {fmtDate(u.plusUntil)}</span> : <span className="badge">Basic</span>}
          {u.status === "locked" && <span className="badge badge-danger">Đã khóa</span>}
          {u.seed && <span className="badge badge-sun">Dữ liệu mô phỏng</span>}
        </div>
        <dl className="detail-list">
          <dt>Ngày tạo</dt><dd>{fmtDate(u.createdAt, "time")}</dd>
          <dt>Hoạt động gần nhất</dt><dd>{u.lastActiveAt ? fmtDate(u.lastActiveAt, "time") : "—"}</dd>
          {p && <><dt>Trường / ngành</dt><dd>{p.university} · {p.major}</dd><dt>Năm học</dt><dd>Năm {p.currentYear} · {p.cohort}</dd></>}
          {u.orgId && <><dt>Đơn vị</dt><dd>{orgs.find((o) => o.id === u.orgId)?.name}</dd></>}
        </dl>
        {u.role === "student" && (
          <div className="stack gap-10">
            <div className="row between small"><b>Hoàn thiện hồ sơ</b><span>{comp}%</span></div>
            <Progress value={comp} />
            <div className="grid-4" style={{ gap: 8 }}>
              {[["Hoạt động", acts.length], ["Minh chứng", ev.length], ["Kỹ năng", sk.length], ["CV", cvs.length]].map(([l, v]) => <div key={l} className="mini-stat" style={{ minWidth: 0 }}><b>{v}</b><span>{l}</span></div>)}
            </div>
            <div className="xs muted">Quản trị viên chỉ thấy số liệu tổng quát; nội dung chi tiết hồ sơ thuộc quyền riêng tư của sinh viên.</div>
          </div>
        )}
        {orders.length > 0 && (
          <div className="stack gap-6">
            <b className="small">Đơn hàng ({orders.length})</b>
            {orders.map((o) => <div key={o.id} className="row between small" style={{ padding: "6px 0", borderBottom: "1px dashed var(--line)" }}><span>{o.code} · {ITEM_LABEL[o.item]}</span><span className="row gap-6">{vnd(o.amount)} <span className={ORDER_STATUS[o.status].c}>{ORDER_STATUS[o.status].l}</span></span></div>)}
          </div>
        )}
        {!self && (
          <div className="stack gap-10">
            <b className="small">Thao tác quản trị</b>
            <Field label="Vai trò">
              <select className="select" value={u.role} onChange={(e) => { db.update("users", u.id, { role: e.target.value as Role }); audit("Đổi vai trò", u.email, e.target.value, "security"); toast("Đã đổi vai trò"); }}>
                {(Object.keys(roleLabel) as Role[]).map((r) => <option key={r} value={r}>{roleLabel[r]}</option>)}
              </select>
            </Field>
            {u.role === "org" && (
              <Field label="Thuộc đơn vị">
                <select className="select" value={u.orgId || ""} onChange={(e) => db.update("users", u.id, { orgId: e.target.value || undefined })}>
                  <option value="">— Chưa gán —</option>{orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
              </Field>
            )}
            <div className="row gap-8 wrap">
              {u.role === "student" && <button className="btn btn-soft btn-sm" onClick={grantPlus}><Crown /> {isPlus(u) ? "Gia hạn Plus +12 tháng" : "Cấp Plus 12 tháng"}</button>}
              {isPlus(u) && <button className="btn btn-ghost btn-sm" onClick={revokePlus}>Thu hồi Plus</button>}
              <button className="btn btn-outline btn-sm" onClick={toggleLock}>{u.status === "active" ? <><Lock /> Khóa</> : <><Unlock /> Mở khóa</>}</button>
              <button className="btn btn-outline btn-sm" onClick={reset}><KeyRound /> Đặt lại mật khẩu</button>
              <button className="btn btn-danger-soft btn-sm" onClick={del}><Trash2 /> Xóa tài khoản</button>
            </div>
            {pass && <div className="callout sun"><KeyRound /><span className="small">Mật khẩu tạm thời: <b className="kbd" style={{ fontSize: 13 }}>{pass}</b> — gửi riêng cho người dùng và yêu cầu đổi ngay sau khi đăng nhập. Mật khẩu này chỉ hiển thị một lần.</span></div>}
          </div>
        )}
      </div>
    </Drawer>
  );
}

function CreateUser({ onClose }: { onClose: () => void }) {
  const orgs = useDB((s) => s.orgs);
  const { toast } = useUI();
  const [f, setF] = useState({ name: "", email: "", role: "mentor" as Role, orgId: orgs[0]?.id || "" });
  const [created, setCreated] = useState("");
  const submit = async () => {
    const email = f.email.trim().toLowerCase();
    if (!f.name.trim() || !/^\S+@\S+\.\S+$/.test(email)) return toast("Nhập họ tên và email hợp lệ", "error");
    if (db.s.users.some((u) => u.email === email)) return toast("Email đã tồn tại", "error");
    const pw = tempPass();
    const salt = newSalt();
    const u: User = { id: uid("u"), email, name: f.name.trim(), role: f.role, passHash: await hashPassword(pw, salt), salt, status: "active", plan: "basic", createdAt: nowISO(), orgId: f.role === "org" ? f.orgId : undefined };
    db.insert("users", u);
    if (u.role === "student") db.insert("profiles", emptyProfile(u.id, u.name, u.email));
    audit("Tạo tài khoản (quản trị)", email, roleLabel[u.role], "security");
    setCreated(pw);
  };
  return (
    <Modal open onClose={onClose} title="Tạo tài khoản" sub="Dùng cho người hướng dẫn, cán bộ đơn vị đối tác hoặc quản trị viên."
      footer={created ? <button className="btn btn-primary" onClick={onClose}>Xong</button> : <><button className="btn btn-ghost" onClick={onClose}>Hủy</button><button className="btn btn-primary" onClick={submit}><UserPlus /> Tạo</button></>}>
      {created ? (
        <div className="callout mint"><KeyRound /><span className="small">Đã tạo tài khoản <b>{f.email}</b>. Mật khẩu tạm thời: <b className="kbd" style={{ fontSize: 13 }}>{created}</b> — chỉ hiển thị một lần.</span></div>
      ) : (
        <div className="stack gap-14">
          <Field label="Họ tên"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
          <Field label="Email"><input className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
          <Field label="Vai trò">
            <select className="select" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as Role })}>
              {(Object.keys(roleLabel) as Role[]).map((r) => <option key={r} value={r}>{roleLabel[r]}</option>)}
            </select>
          </Field>
          {f.role === "org" && <Field label="Đơn vị"><select className="select" value={f.orgId} onChange={(e) => setF({ ...f, orgId: e.target.value })}>{orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></Field>}
        </div>
      )}
    </Modal>
  );
}
