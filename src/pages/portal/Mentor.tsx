import { useState } from "react";
import { AlarmClock, CheckCircle2, FileSearch, Play, Printer, Send, Star } from "lucide-react";
import { db, audit, notify, useDB } from "../../lib/db";
import { useSession } from "../../lib/auth";
import { cvDataFor } from "../../lib/hooks";
import { SECTION_META } from "../../lib/cvdata";
import type { ServiceRequest } from "../../lib/types";
import { cx, fmtDate, nowISO, timeAgo, uid } from "../../lib/util";
import { CVPreview } from "../../cv/CVDocument";
import { Empty, Field, PageHead, Seg, useUI } from "../../components/ui";
import { SERVICE_STATUS } from "../app/Services";

export default function Mentor() {
  const me = useSession()!;
  const mine = useDB((s) => s.services.filter((r) => r.mentorId === me.id)).sort((a, b) => a.dueAt.localeCompare(b.dueAt));
  const [tab, setTab] = useState<"open" | "done" | "all">("open");
  const list = mine.filter((r) => tab === "all" || (tab === "open" ? r.status === "assigned" || r.status === "in_progress" : r.status === "delivered" || r.status === "closed"));
  const [sel, setSel] = useState<string | undefined>(list[0]?.id);
  const cur = mine.find((r) => r.id === sel);
  const rated = mine.filter((r) => r.rating);
  return (
    <div className="content wide" style={{ maxWidth: 1500 }}>
      <PageHead eyebrow={<><FileSearch size={14} /> Người hướng dẫn</>} title="Yêu cầu hỗ trợ CV" sub="Góp ý cách trình bày theo mô tả công việc sinh viên gửi. Nguyên tắc: không viết hộ, không thêm thành tích không có thật."
        actions={<Seg value={tab} onChange={setTab} options={[{ value: "open", label: `Đang xử lý (${mine.filter((r) => r.status === "assigned" || r.status === "in_progress").length})` }, { value: "done", label: "Đã trả" }, { value: "all", label: "Tất cả" }]} />} />
      <div className="row gap-12 wrap mb-16">
        <div className="mini-stat"><b>{mine.length}</b><span>Tổng yêu cầu</span></div>
        <div className="mini-stat"><b>{mine.filter((r) => r.deliveredAt && r.deliveredAt <= r.dueAt).length}</b><span>Trả đúng hạn</span></div>
        <div className="mini-stat"><b>{rated.length ? (rated.reduce((s, r) => s + (r.rating || 0), 0) / rated.length).toFixed(1) : "—"}</b><span>Điểm hài lòng TB</span></div>
      </div>
      {list.length === 0 ? <div className="card"><Empty icon={<FileSearch />} title="Không có yêu cầu" text="Khi quản trị viên phân công, yêu cầu sẽ xuất hiện tại đây kèm thông báo." /></div> : (
        <div className="grid-2" style={{ gridTemplateColumns: "minmax(0, 340px) minmax(0, 1fr)", alignItems: "start" }}>
          <div className="card">
            {list.map((r) => {
              const late = (r.status === "assigned" || r.status === "in_progress") && new Date(r.dueAt) < new Date();
              return (
                <button key={r.id} onClick={() => setSel(r.id)} className="notif" style={{ width: "100%", textAlign: "left", border: 0, borderBottom: "1px solid var(--line)", cursor: "pointer", background: r.id === sel ? "var(--indigo-50)" : undefined }}>
                  <div className="stack grow" style={{ gap: 4 }}>
                    <b className="small">{r.targetRole}</b>
                    <div className="row gap-6 wrap"><span className={SERVICE_STATUS[r.status].c}>{SERVICE_STATUS[r.status].l}</span>{late && <span className="badge badge-danger"><AlarmClock />Quá hạn</span>}</div>
                    <span className="xs muted">Hạn {fmtDate(r.dueAt)} · nhận {timeAgo(r.createdAt)}</span>
                  </div>
                </button>
              );
            })}
          </div>
          {cur ? <Workspace r={cur} /> : <div className="card card-pad small muted">Chọn một yêu cầu.</div>}
        </div>
      )}
    </div>
  );
}

function Workspace({ r }: { r: ServiceRequest }) {
  const me = useSession()!;
  const cv = useDB((s) => s.cvs.find((c) => c.id === r.cvId));
  const student = useDB((s) => s.users.find((u) => u.id === r.userId));
  const { toast } = useUI();
  const [section, setSection] = useState("");
  const [text, setText] = useState("");
  const data = cv ? cvDataFor(cv) : undefined;
  const editable = r.status === "assigned" || r.status === "in_progress";

  const add = () => {
    if (text.trim().length < 10) return toast("Góp ý cần ít nhất 10 ký tự", "error");
    db.update("services", r.id, { feedback: [...r.feedback, { id: uid("fb"), at: nowISO(), by: me.id, byName: me.name, section: section || undefined, text: text.trim() }], status: "in_progress" });
    setText("");
    toast("Đã thêm góp ý");
  };
  const deliver = () => {
    if (r.feedback.length === 0) return toast("Thêm ít nhất một góp ý trước khi trả kết quả", "error");
    db.update("services", r.id, { status: "delivered", deliveredAt: nowISO() });
    notify(r.userId, "Đã có kết quả góp ý CV", `${me.name} đã gửi ${r.feedback.length} góp ý cho CV “${r.targetRole}”. Hãy xem và đánh giá nhé!`, "/app/dich-vu", "success");
    audit("Trả kết quả hỗ trợ CV", r.targetRole);
    toast("Đã trả kết quả cho sinh viên");
  };

  return (
    <div className="stack gap-16">
      <div className="card card-pad stack gap-12">
        <div className="row between wrap gap-8">
          <div><h3>{r.targetRole}</h3><div className="small muted">Sinh viên: {student?.name} · hạn {fmtDate(r.dueAt, "time")}</div></div>
          <div className="row gap-8">
            {r.status === "assigned" && <button className="btn btn-outline btn-sm" onClick={() => db.update("services", r.id, { status: "in_progress" })}><Play /> Bắt đầu</button>}
            {cv && <a className="btn btn-outline btn-sm" href={`#/in/cv/${cv.id}`} target="_blank" rel="noreferrer"><Printer /> Mở bản in</a>}
            {editable && <button className="btn btn-primary btn-sm" onClick={deliver}><Send /> Trả kết quả</button>}
          </div>
        </div>
        <details open><summary className="small semi" style={{ cursor: "pointer" }}>Mô tả công việc & mong muốn</summary>
          <p className="small mt-8" style={{ whiteSpace: "pre-wrap", background: "var(--bg-soft)", padding: 12, borderRadius: 12 }}>{r.jobDesc}</p>
          {r.goal && <p className="small muted mt-8">Mong muốn: {r.goal}</p>}
        </details>
      </div>
      <div className="grid-2" style={{ gridTemplateColumns: "minmax(0,1.1fr) minmax(0,1fr)", alignItems: "start" }}>
        <div className="card card-pad" style={{ background: "#eeedf6" }}>{data ? <CVPreview data={data} /> : <div className="small muted">CV đã bị sinh viên xóa.</div>}</div>
        <div className="stack gap-12">
          {editable && (
            <div className="card card-pad stack gap-12">
              <b>Thêm góp ý</b>
              <Field label="Mục">
                <select className="select" value={section} onChange={(e) => setSection(e.target.value)}>
                  <option value="">Nhận xét chung</option>
                  {Object.values(SECTION_META).map((m) => <option key={m.vi} value={m.vi}>{m.vi}</option>)}
                </select>
              </Field>
              <textarea className="textarea" rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder="Góp ý cụ thể: điều gì nên giữ, nên sửa thế nào, vì sao phù hợp/không phù hợp với JD…" />
              <button className="btn btn-primary btn-sm" style={{ alignSelf: "flex-end" }} onClick={add}>Thêm góp ý</button>
            </div>
          )}
          <div className="card card-pad stack gap-10">
            <b>Góp ý đã viết ({r.feedback.length})</b>
            {r.feedback.length === 0 && <span className="small muted">Chưa có góp ý.</span>}
            {r.feedback.map((f) => (
              <div key={f.id} className={cx("callout")} style={{ flexDirection: "column", gap: 4 }}>
                <div className="row between xs"><b>{f.section || "Nhận xét chung"}</b><span className="muted">{fmtDate(f.at, "time")}</span></div>
                <span className="small" style={{ whiteSpace: "pre-wrap" }}>{f.text}</span>
              </div>
            ))}
            {r.status === "delivered" && <div className="callout mint"><CheckCircle2 /><span className="small">Đã trả kết quả {fmtDate(r.deliveredAt, "time")} — chờ sinh viên đánh giá.</span></div>}
            {r.rating && <div className="small row gap-6"><Star size={16} fill="#FFC93C" color="#E6A800" /> Sinh viên đánh giá {r.rating}/5</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
