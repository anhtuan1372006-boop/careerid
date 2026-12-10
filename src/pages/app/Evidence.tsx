import { useEffect, useMemo, useRef, useState } from "react";
import {
  Award, BadgeCheck, Clock, Download, ExternalLink, FileText, FolderLock, Image as ImageIcon, Link2, MoreHorizontal, Pencil, Search, Send, ShieldCheck, Trash2, Upload, XCircle,
} from "lucide-react";
import { useMe } from "../../lib/hooks";
import { db, audit, notify, useDB } from "../../lib/db";
import { files, ALLOWED_TYPES, MAX_FILE_MB } from "../../lib/files";
import type { Evidence as Ev, EvidenceStatus } from "../../lib/types";
import { cx, fmtDate, fmtSize, normalize, nowISO, uid } from "../../lib/util";
import { Dropdown, Empty, Field, Modal, PageHead, useUI } from "../../components/ui";

export const EV_STATUS: Record<EvidenceStatus, { label: string; cls: string }> = {
  self: { label: "Tự khai", cls: "badge" },
  attached: { label: "Có tệp / liên kết", cls: "badge badge-info" },
  verified: { label: "Được xác nhận", cls: "badge badge-success" },
};

function Thumb({ ev }: { ev: Ev }) {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    let u: string | undefined;
    if (ev.kind === "image" && ev.fileId) files.url(ev.fileId).then((x) => { u = x; setSrc(x); }).catch(() => {});
    return () => { if (u) URL.revokeObjectURL(u); };
  }, [ev.fileId, ev.kind]);
  return (
    <div className="ev-thumb">
      {src ? <img src={src} alt={ev.title} /> : ev.kind === "link" ? <Link2 /> : ev.kind === "certificate" ? <Award /> : ev.kind === "image" ? <ImageIcon /> : <FileText />}
      <span className={EV_STATUS[ev.status].cls}>{ev.status === "verified" && <BadgeCheck />}{EV_STATUS[ev.status].label}</span>
    </div>
  );
}

export default function Evidence() {
  const { user, evidence, activities, lim } = useMe();
  const orgs = useDB((s) => s.orgs);
  const { toast, confirm } = useUI();
  const [tab, setTab] = useState<"all" | EvidenceStatus | "pending">("all");
  const [q, setQ] = useState("");
  const [over, setOver] = useState(false);
  const [draft, setDraft] = useState<{ ev: Partial<Ev>; file?: File } | null>(null);
  const [verify, setVerify] = useState<Ev | null>(null);
  const inp = useRef<HTMLInputElement>(null);

  const used = evidence.reduce((s, e) => s + (e.size || 0), 0);
  const cap = lim.storageMB * 1024 * 1024;
  const list = useMemo(() => {
    const nq = normalize(q);
    return evidence
      .filter((e) => tab === "all" || (tab === "pending" ? e.verifyRequest?.state === "pending" : e.status === tab))
      .filter((e) => !nq || normalize(e.title + " " + (e.issuer || "") + " " + (e.fileName || "")).includes(nq))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [evidence, tab, q]);

  const pick = (fl?: FileList | null) => {
    const f = fl?.[0];
    if (!f) return;
    if (!ALLOWED_TYPES.includes(f.type)) return toast("Định dạng chưa hỗ trợ. Dùng PDF, ảnh, Word, PowerPoint, Excel, ZIP hoặc TXT.", "error");
    if (f.size > MAX_FILE_MB * 1024 * 1024) return toast(`Tệp vượt quá ${MAX_FILE_MB} MB`, "error");
    if (used + f.size > cap) return toast(`Vượt dung lượng gói (${lim.storageMB} MB). Nâng cấp Plus để có ${db.s.settings.storage.plusMB / 1024} GB.`, "error");
    setDraft({
      file: f,
      ev: { title: f.name.replace(/\.[^.]+$/, ""), kind: f.type.startsWith("image/") ? "image" : "file", sharing: "private", rightsConfirmed: false },
    });
  };

  const del = async (e: Ev) => {
    if (!(await confirm({ title: "Xóa minh chứng?", body: `“${e.title}” và tệp đính kèm sẽ bị xóa vĩnh viễn khỏi thiết bị này.`, okText: "Xóa vĩnh viễn", danger: true }))) return;
    if (e.fileId) await files.remove(e.fileId).catch(() => {});
    db.remove("evidence", e.id);
    activities.filter((a) => a.evidenceIds.includes(e.id)).forEach((a) => db.update("activities", a.id, { evidenceIds: a.evidenceIds.filter((x) => x !== e.id) }));
    audit("Xóa minh chứng", e.title);
    toast("Đã xóa minh chứng");
  };

  const open = async (e: Ev) => {
    if (e.url) return window.open(e.url, "_blank", "noopener");
    if (e.fileId) {
      const u = await files.url(e.fileId);
      if (!u) return toast("Không tìm thấy tệp trên thiết bị này (có thể đã xóa dữ liệu trình duyệt).", "error");
      const a = document.createElement("a");
      a.href = u; a.download = e.fileName || e.title; a.target = "_blank"; a.click();
      setTimeout(() => URL.revokeObjectURL(u), 4000);
    }
  };

  const counts = {
    all: evidence.length,
    self: evidence.filter((e) => e.status === "self").length,
    attached: evidence.filter((e) => e.status === "attached").length,
    verified: evidence.filter((e) => e.status === "verified").length,
    pending: evidence.filter((e) => e.verifyRequest?.state === "pending").length,
  };

  return (
    <div className="content">
      <PageHead
        eyebrow={<><FolderLock size={14} /> Hồ sơ của tôi</>}
        title="Kho minh chứng"
        sub="Chứng chỉ, sản phẩm, báo cáo, ảnh hoạt động — mặc định riêng tư, bạn quyết định chia sẻ gì và với ai."
        actions={
          <>
            <button className="btn btn-outline" onClick={() => setDraft({ ev: { kind: "link", title: "", url: "", sharing: "private", rightsConfirmed: false } })}><Link2 /> Thêm liên kết</button>
            <button className="btn btn-outline" onClick={() => setDraft({ ev: { kind: "certificate", title: "", sharing: "private", rightsConfirmed: false } })}><Award /> Khai báo chứng nhận</button>
            <button className="btn btn-primary" onClick={() => inp.current?.click()}><Upload /> Tải tệp lên</button>
          </>
        }
      />
      <input ref={inp} type="file" hidden accept={ALLOWED_TYPES.join(",")} onChange={(e) => { pick(e.target.files); e.target.value = ""; }} />

      <div className="grid-2 mb-24" style={{ gridTemplateColumns: "minmax(0,1.4fr) minmax(0,1fr)" }}>
        <div
          className={cx("dropzone", over && "over")}
          onClick={() => inp.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files); }}
        >
          <Upload size={28} />
          <div className="semi mt-8">Kéo thả tệp vào đây hoặc bấm để chọn</div>
          <div className="xs mt-4">PDF, ảnh, Word, PowerPoint, Excel, ZIP · tối đa {MAX_FILE_MB} MB/tệp · lưu riêng tư trên thiết bị của bạn</div>
        </div>
        <div className="card card-pad stack gap-10">
          <div className="row between"><b>Dung lượng đã dùng</b><span className="small semi">{fmtSize(used)} / {lim.storageMB >= 1024 ? lim.storageMB / 1024 + " GB" : lim.storageMB + " MB"}</span></div>
          <div className="storage-bar"><span style={{ width: Math.min(100, (used / cap) * 100) + "%" }} /></div>
          <div className="xs muted">{lim.plus ? "Gói Plus · 2 GB lưu trữ minh chứng." : "Gói Basic · 100 MB. Nâng cấp Plus để mở rộng lên 2 GB."}</div>
          <div className="row gap-16 small mt-4">
            <span><b>{counts.verified}</b> <span className="muted">đã xác nhận</span></span>
            <span><b>{counts.pending}</b> <span className="muted">chờ xác nhận</span></span>
            <span><b>{evidence.filter((e) => e.sharing !== "private").length}</b> <span className="muted">đang chia sẻ</span></span>
          </div>
        </div>
      </div>

      <div className="card mb-16">
        <div className="filters">
          <div className="tabs" style={{ borderBottom: 0, flex: "1 1 auto" }}>
            {([["all", "Tất cả"], ["attached", "Có tệp / liên kết"], ["verified", "Được xác nhận"], ["self", "Tự khai"], ["pending", "Chờ xác nhận"]] as const).map(([k, l]) => (
              <button key={k} className={cx("tab", tab === k && "active")} onClick={() => setTab(k)}>{l} <span className="count">{counts[k]}</span></button>
            ))}
          </div>
          <div className="input-icon" style={{ width: 260 }}><Search /><input className="input" placeholder="Tìm minh chứng…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="card"><Empty icon={<FolderLock />} title={evidence.length ? "Không có minh chứng phù hợp" : "Kho minh chứng đang trống"} text="Tải lên chứng chỉ, báo cáo đồ án, ảnh hoạt động hoặc dán liên kết sản phẩm để làm bằng chứng cho hồ sơ." /></div>
      ) : (
        <div className="ev-grid">
          {list.map((e) => {
            const act = activities.find((a) => a.id === e.activityId || a.evidenceIds.includes(e.id));
            return (
              <div key={e.id} className="ev-card">
                <Thumb ev={e} />
                <div className="ev-body">
                  <b className="truncate" title={e.title}>{e.title}</b>
                  <div className="xs muted">{e.issuer ? e.issuer + " · " : ""}{e.fileName ? fmtSize(e.size) : e.url ? "Liên kết ngoài" : "Khai báo"} · {fmtDate(e.createdAt)}</div>
                  {act && <div className="xs truncate"><span className="muted">Gắn với:</span> <b>{act.title}</b></div>}
                  {e.verifyRequest?.state === "pending" && <span className="badge badge-warning" style={{ alignSelf: "flex-start" }}><Clock />Đang chờ {orgs.find((o) => o.id === e.verifyRequest!.orgId)?.name || "đơn vị"} xác nhận</span>}
                  {e.verifyRequest?.state === "rejected" && <span className="badge badge-danger" style={{ alignSelf: "flex-start" }}><XCircle />Bị từ chối{e.verifyRequest.note ? `: ${e.verifyRequest.note}` : ""}</span>}
                  {e.status === "verified" && <div className="xs" style={{ color: "var(--success)" }}><ShieldCheck size={13} style={{ verticalAlign: -2 }} /> Xác nhận bởi {orgs.find((o) => o.id === e.verifiedBy)?.name || e.verifiedBy} · {fmtDate(e.verifiedAt)}</div>}
                </div>
                <div className="ev-foot">
                  <span className="badge" style={{ marginRight: "auto" }}>{e.sharing === "private" ? "Riêng tư" : e.sharing === "link" ? "Qua liên kết" : "Công khai"}</span>
                  {(e.fileId || e.url) && <button className="btn btn-ghost btn-icon btn-sm" onClick={() => open(e)} title="Mở / tải xuống">{e.url ? <ExternalLink /> : <Download />}</button>}
                  <Dropdown trigger={() => <button className="btn btn-ghost btn-icon btn-sm"><MoreHorizontal /></button>}>
                    {(close) => (
                      <>
                        <button className="menu-item" onClick={() => { close(); setDraft({ ev: { ...e } }); }}><Pencil /> Sửa thông tin</button>
                        {e.status !== "verified" && e.verifyRequest?.state !== "pending" && e.status !== "self" && (
                          <button className="menu-item" onClick={() => { close(); setVerify(e); }}><Send /> Gửi yêu cầu xác nhận</button>
                        )}
                        <div className="menu-sep" />
                        <button className="menu-item danger" onClick={() => { close(); del(e); }}><Trash2 /> Xóa</button>
                      </>
                    )}
                  </Dropdown>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {draft && <EvidenceForm draft={draft} userId={user.id} onClose={() => setDraft(null)} />}
      {verify && <VerifyModal ev={verify} onClose={() => setVerify(null)} />}
    </div>
  );
}

function EvidenceForm({ draft, userId, onClose }: { draft: { ev: Partial<Ev>; file?: File }; userId: string; onClose: () => void }) {
  const { activities } = useMe();
  const { toast } = useUI();
  const [f, setF] = useState<Partial<Ev>>(draft.ev);
  const [busy, setBusy] = useState(false);
  const editing = !!draft.ev.id;
  const set = <K extends keyof Ev>(k: K, v: Ev[K]) => setF((x) => ({ ...x, [k]: v }));

  const save = async () => {
    if (!f.title?.trim()) return toast("Nhập tên minh chứng", "error");
    if (f.kind === "link" && !/^https?:\/\//.test(f.url || "")) return toast("Liên kết cần bắt đầu bằng http:// hoặc https://", "error");
    if (!editing && !f.rightsConfirmed) return toast("Vui lòng xác nhận quyền sử dụng minh chứng", "error");
    setBusy(true);
    try {
      if (editing) {
        db.update("evidence", f.id!, f);
        audit("Cập nhật minh chứng", f.title);
      } else {
        const id = uid("ev");
        let fileId: string | undefined;
        if (draft.file) {
          fileId = uid("f");
          await files.put(fileId, draft.file);
        }
        const ev: Ev = {
          id, userId, title: f.title!.trim(), kind: f.kind || "file", fileId, fileName: draft.file?.name, mime: draft.file?.type, size: draft.file?.size,
          url: f.url || undefined, activityId: f.activityId || undefined, status: draft.file || f.url ? "attached" : "self",
          sharing: f.sharing || "private", rightsConfirmed: true, issuer: f.issuer, issuedAt: f.issuedAt, note: f.note, createdAt: nowISO(),
        };
        db.insert("evidence", ev);
        if (ev.activityId) {
          const a = db.get("activities", ev.activityId);
          if (a && !a.evidenceIds.includes(id)) db.update("activities", a.id, { evidenceIds: [...a.evidenceIds, id], updatedAt: nowISO() });
        }
        audit("Thêm minh chứng", ev.title, draft.file ? `${draft.file.name} (${fmtSize(draft.file.size)})` : ev.url);
      }
      toast(editing ? "Đã lưu minh chứng" : "Đã thêm vào kho minh chứng");
      onClose();
    } catch {
      toast("Không lưu được tệp — bộ nhớ trình duyệt có thể đã đầy.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} title={editing ? "Sửa minh chứng" : f.kind === "link" ? "Thêm liên kết minh chứng" : f.kind === "certificate" ? "Khai báo chứng nhận" : "Tải minh chứng lên"}
      sub={draft.file ? `${draft.file.name} · ${fmtSize(draft.file.size)}` : undefined}
      footer={<><button className="btn btn-ghost" onClick={onClose}>Hủy</button><button className="btn btn-primary" disabled={busy} onClick={save}>{busy ? <span className="spinner" /> : null}{editing ? "Lưu" : "Thêm vào kho"}</button></>}
    >
      <div className="stack gap-14">
        <Field label="Tên minh chứng *"><input className="input" value={f.title} onChange={(e) => set("title", e.target.value)} autoFocus /></Field>
        {f.kind === "link" && <Field label="Đường dẫn *"><input className="input" value={f.url || ""} onChange={(e) => set("url", e.target.value)} placeholder="https://github.com/…" /></Field>}
        <div className="form-grid">
          <Field label="Đơn vị cấp / nguồn"><input className="input" value={f.issuer || ""} onChange={(e) => set("issuer", e.target.value)} placeholder="VD: Khoa CNTT, IIG Việt Nam" /></Field>
          <Field label="Ngày cấp"><input className="input" type="date" value={f.issuedAt || ""} onChange={(e) => set("issuedAt", e.target.value)} /></Field>
        </div>
        <Field label="Gắn với hoạt động">
          <select className="select" value={f.activityId || ""} onChange={(e) => set("activityId", e.target.value || undefined)}>
            <option value="">— Không gắn —</option>
            {activities.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
          </select>
        </Field>
        <Field label="Chế độ chia sẻ">
          <select className="select" value={f.sharing} onChange={(e) => set("sharing", e.target.value as Ev["sharing"])}>
            <option value="private">Riêng tư — chỉ mình tôi</option>
            <option value="link">Hiện tên minh chứng trong liên kết hồ sơ tôi chia sẻ</option>
            <option value="public">Công khai trên portfolio</option>
          </select>
        </Field>
        <Field label="Ghi chú"><textarea className="textarea" rows={2} value={f.note || ""} onChange={(e) => set("note", e.target.value)} /></Field>
        {!editing && (
          <label className="check small">
            <input type="checkbox" checked={!!f.rightsConfirmed} onChange={(e) => set("rightsConfirmed", e.target.checked)} />
            <span>Tôi xác nhận minh chứng này là của tôi hoặc tôi có quyền sử dụng; không chứa thông tin nhạy cảm của người khác.</span>
          </label>
        )}
        {f.kind === "certificate" && !draft.file && <div className="callout"><Award /><span className="small">Chứng nhận khai báo không kèm tệp sẽ được đánh dấu <b>Tự khai</b>. Thêm tệp hoặc liên kết để nâng mức tin cậy.</span></div>}
      </div>
    </Modal>
  );
}

function VerifyModal({ ev, onClose }: { ev: Ev; onClose: () => void }) {
  const orgs = useDB((s) => s.orgs);
  const users = useDB((s) => s.users);
  const { toast } = useUI();
  const [orgId, setOrgId] = useState(orgs[0]?.id || "");
  const send = () => {
    if (!orgId) return;
    db.update("evidence", ev.id, { verifyRequest: { orgId, at: nowISO(), state: "pending" } });
    users.filter((u) => u.role === "org" && u.orgId === orgId).forEach((u) => notify(u.id, "Yêu cầu xác nhận minh chứng mới", `Sinh viên gửi yêu cầu xác nhận “${ev.title}”.`, "/to-chuc", "info"));
    audit("Gửi yêu cầu xác nhận minh chứng", ev.title, orgs.find((o) => o.id === orgId)?.name);
    toast("Đã gửi yêu cầu xác nhận");
    onClose();
  };
  return (
    <Modal open onClose={onClose} title="Gửi yêu cầu xác nhận" sub={ev.title}
      footer={<><button className="btn btn-ghost" onClick={onClose}>Hủy</button><button className="btn btn-primary" onClick={send}><Send /> Gửi yêu cầu</button></>}>
      <div className="stack gap-14">
        <p className="small muted">Đơn vị đối tác (khoa, trung tâm, CLB…) sẽ xem tên và tệp minh chứng này để xác nhận. Khi được duyệt, minh chứng hiển thị nhãn <b>Được xác nhận</b> trên CV và portfolio.</p>
        <Field label="Đơn vị xác nhận">
          <select className="select" value={orgId} onChange={(e) => setOrgId(e.target.value)}>
            {orgs.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        </Field>
      </div>
    </Modal>
  );
}
