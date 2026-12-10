import { useState } from "react";
import { CheckCircle2, Inbox as InboxIcon, Mail, Trash2 } from "lucide-react";
import { db, audit, useDB } from "../../lib/db";
import type { ContactMessage } from "../../lib/types";
import { cx, fmtDate, timeAgo } from "../../lib/util";
import { Empty, PageHead, Seg, useUI } from "../../components/ui";

const ST: Record<ContactMessage["status"], { l: string; c: string }> = { new: { l: "Mới", c: "badge badge-brand" }, replied: { l: "Đã phản hồi", c: "badge badge-success" }, closed: { l: "Đã đóng", c: "badge" } };

export default function Inbox() {
  const all = useDB((s) => s.messages).slice().sort((a, b) => b.at.localeCompare(a.at));
  const [f, setF] = useState<"all" | ContactMessage["status"]>("all");
  const list = all.filter((m) => f === "all" || m.status === f);
  const [sel, setSel] = useState<string | undefined>(list[0]?.id);
  const m = all.find((x) => x.id === sel);
  const { confirm } = useUI();
  const setStatus = (s: ContactMessage["status"]) => { if (!m) return; db.update("messages", m.id, { status: s }); audit("Cập nhật tin nhắn liên hệ", m.topic, ST[s].l); };
  return (
    <div className="content wide" style={{ maxWidth: 1400 }}>
      <PageHead eyebrow={<><InboxIcon size={14} /> Nội dung</>} title="Hộp thư liên hệ" sub="Tin nhắn từ biểu mẫu liên hệ, yêu cầu hợp tác của nhà trường và yêu cầu khôi phục mật khẩu."
        actions={<Seg value={f} onChange={setF} options={[{ value: "all", label: `Tất cả (${all.length})` }, { value: "new", label: `Mới (${all.filter((x) => x.status === "new").length})` }, { value: "replied", label: "Đã phản hồi" }, { value: "closed", label: "Đã đóng" }]} />} />
      {all.length === 0 ? <div className="card"><Empty icon={<InboxIcon />} title="Hộp thư trống" /></div> : (
        <div className="grid-2" style={{ gridTemplateColumns: "minmax(0, 420px) minmax(0, 1fr)", alignItems: "start" }}>
          <div className="card" style={{ maxHeight: "calc(100vh - 220px)", overflowY: "auto" }}>
            {list.map((x) => (
              <button key={x.id} onClick={() => setSel(x.id)} className={cx("notif", x.status === "new" && "unread")} style={{ width: "100%", textAlign: "left", border: 0, borderBottom: "1px solid var(--line)", cursor: "pointer", background: x.id === sel ? "var(--indigo-50)" : undefined }}>
                <div className="stack grow" style={{ gap: 3, minWidth: 0 }}>
                  <div className="row between gap-8"><b className="truncate">{x.name}</b><span className="xs muted nowrap">{timeAgo(x.at)}</span></div>
                  <span className="small semi truncate">{x.topic}</span>
                  <span className="xs muted truncate">{x.message}</span>
                </div>
              </button>
            ))}
            {list.length === 0 && <div className="card-body small muted">Không có tin nhắn.</div>}
          </div>
          {m ? (
            <div className="card card-pad stack gap-16">
              <div className="row between wrap gap-8">
                <div><h3>{m.topic}</h3><div className="small muted">{m.name} · {m.email}{m.org ? ` · ${m.org}` : ""}</div></div>
                <span className={ST[m.status].c}>{ST[m.status].l}</span>
              </div>
              <div className="xs muted">Nhận lúc {fmtDate(m.at, "time")}{m.seed ? " · dữ liệu mô phỏng" : ""}</div>
              <p style={{ whiteSpace: "pre-wrap", background: "var(--bg-soft)", padding: 16, borderRadius: 14 }}>{m.message}</p>
              <div className="row gap-8 wrap">
                <a className="btn btn-primary btn-sm" href={`mailto:${m.email}?subject=${encodeURIComponent("Re: " + m.topic)}`} onClick={() => setStatus("replied")}><Mail /> Trả lời qua email</a>
                <button className="btn btn-outline btn-sm" onClick={() => setStatus("replied")}><CheckCircle2 /> Đánh dấu đã phản hồi</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setStatus("closed")}>Đóng</button>
                <button className="btn btn-danger-soft btn-sm" onClick={async () => { if (await confirm({ title: "Xóa tin nhắn?", okText: "Xóa", danger: true })) { db.remove("messages", m.id); setSel(undefined); } }}><Trash2 /> Xóa</button>
              </div>
              {m.topic.toLowerCase().includes("mật khẩu") && <div className="callout sun"><Mail /><span className="small">Yêu cầu khôi phục mật khẩu: xác minh danh tính người gửi, sau đó vào <b>Người dùng</b> → chọn tài khoản → <b>Đặt lại mật khẩu</b> và gửi mật khẩu tạm thời qua kênh riêng.</span></div>}
            </div>
          ) : <div className="card card-pad small muted">Chọn một tin nhắn để xem.</div>}
        </div>
      )}
    </div>
  );
}
