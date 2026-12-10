import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Clock, Mail, MapPin, MessageSquare, School, Send } from "lucide-react";
import { db, audit, useDB } from "../../lib/db";
import { nowISO, uid } from "../../lib/util";
import { Field, useUI } from "../../components/ui";

const TOPICS = ["Hỏi về sản phẩm", "Gói Plus & thanh toán", "Hỗ trợ CV chuyên sâu", "Hợp tác nhà trường / tổ chức", "Báo lỗi", "Quyền riêng tư & dữ liệu", "Khác"];

export default function Contact() {
  const email = useDB((s) => s.settings.contactEmail);
  const { toast } = useUI();
  const [f, setF] = useState({ name: "", email: "", topic: TOPICS[0], message: "" });
  const [sent, setSent] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim() || !/^\S+@\S+\.\S+$/.test(f.email) || f.message.trim().length < 10) return toast("Vui lòng nhập họ tên, email hợp lệ và nội dung (ít nhất 10 ký tự)", "error");
    db.insert("messages", { id: uid("msg"), name: f.name.trim(), email: f.email.trim(), topic: f.topic, message: f.message.trim(), at: nowISO(), status: "new" });
    audit("Nhận tin nhắn liên hệ", f.topic);
    setSent(true);
  };
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow"><MessageSquare size={15} /> Liên hệ</span>
          <h1>Chúng tôi luôn muốn nghe từ bạn.</h1>
          <p>Câu hỏi về sản phẩm, góp ý tính năng, báo lỗi hay đề nghị hợp tác — gửi cho ban điều hành CareerID, phản hồi trong 1–2 ngày làm việc.</p>
        </div>
      </section>
      <section className="section tight">
        <div className="container grid-2" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1.3fr)", gap: 40, alignItems: "start" }}>
          <div className="stack gap-16">
            {[
              { i: <Mail />, t: "Email", d: email || "Đang cập nhật — vui lòng dùng biểu mẫu bên cạnh" },
              { i: <MapPin />, t: "Địa chỉ", d: "Trường Đại học Nghệ An, TP. Vinh, Nghệ An" },
              { i: <Clock />, t: "Thời gian phản hồi", d: "Thứ Hai – Thứ Sáu, trong 1–2 ngày làm việc" },
            ].map((x) => (
              <div key={x.t} className="card card-pad row gap-14"><span className="stat-ico ico-brand">{x.i}</span><div><b>{x.t}</b><div className="small muted">{x.d}</div></div></div>
            ))}
            <div className="card card-pad row gap-14" style={{ background: "var(--indigo-25)" }}>
              <span className="stat-ico ico-sun"><School /></span>
              <div className="stack gap-6"><b>Nhà trường & tổ chức</b><span className="small muted">Tìm hiểu chương trình đồng hành 30 suất kèm báo cáo tổng hợp.</span><Link to="/nha-truong" className="small semi text-brand">Xem chương trình →</Link></div>
            </div>
            <div className="small muted">Câu hỏi thường gặp đã có lời giải đáp tại <Link to="/hoi-dap" className="text-brand semi">trang Hỏi đáp</Link>.</div>
          </div>
          <form className="card card-pad stack gap-14" onSubmit={submit}>
            {sent ? (
              <div className="stack gap-12" style={{ alignItems: "center", textAlign: "center", padding: "40px 0" }}>
                <span className="stat-ico ico-mint" style={{ width: 56, height: 56 }}><Check /></span>
                <h3>Cảm ơn {f.name}!</h3>
                <p className="muted small">Tin nhắn đã được gửi tới ban điều hành. Chúng tôi sẽ phản hồi qua {f.email}.</p>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => { setSent(false); setF({ ...f, message: "" }); }}>Gửi tin nhắn khác</button>
              </div>
            ) : (
              <>
                <h3>Gửi tin nhắn</h3>
                <div className="form-grid">
                  <Field label="Họ và tên *"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
                  <Field label="Email *"><input className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
                  <Field label="Chủ đề" className="span-2"><select className="select" value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select></Field>
                </div>
                <Field label="Nội dung *"><textarea className="textarea" rows={6} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></Field>
                <button className="btn btn-primary btn-lg"><Send /> Gửi tin nhắn</button>
                <span className="xs muted">Bằng việc gửi, bạn đồng ý để CareerID dùng thông tin này nhằm phản hồi yêu cầu. Xem <Link to="/chinh-sach" className="text-brand">Chính sách quyền riêng tư</Link>.</span>
              </>
            )}
          </form>
        </div>
      </section>
    </>
  );
}
