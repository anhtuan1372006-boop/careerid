import { useState } from "react";
import { BadgeCheck, BarChart3, CalendarCheck, Check, ClipboardCheck, GraduationCap, Lock, Plus, School, Send, ShieldCheck, Users } from "lucide-react";
import { useReveal } from "./Home";
import { db, audit, useDB } from "../../lib/db";
import { nowISO, uid, vnd } from "../../lib/util";
import { Field, Progress, useUI } from "../../components/ui";

export default function ForSchools() {
  useReveal();
  const price = useDB((s) => s.settings.prices.program);
  const faqs = useDB((s) => s.faqs.filter((f) => f.group === "Nhà trường & tổ chức").sort((a, b) => a.order - b.order));
  const { toast } = useUI();
  const [f, setF] = useState({ name: "", email: "", org: "", seats: "30", message: "" });
  const [sent, setSent] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim() || !/^\S+@\S+\.\S+$/.test(f.email) || !f.org.trim()) return toast("Vui lòng nhập họ tên, email hợp lệ và tên đơn vị", "error");
    db.insert("messages", { id: uid("msg"), name: f.name.trim(), email: f.email.trim(), org: f.org.trim(), topic: `Hợp tác chương trình (${f.seats} suất)`, message: f.message.trim() || "Đề nghị tư vấn chương trình đồng hành hồ sơ nghề nghiệp.", at: nowISO(), status: "new" });
    audit("Nhận yêu cầu hợp tác", f.org);
    setSent(true);
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow"><School size={15} /> Dành cho khoa, trường & trung tâm</span>
          <h1>Đồng hành cùng sinh viên xây hồ sơ nghề nghiệp — có số liệu để báo cáo.</h1>
          <p>Chương trình 30 suất giúp đơn vị hướng dẫn sinh viên ghi nhận hành trình học tập, tích lũy minh chứng và chuẩn bị ứng tuyển; đơn vị nhận báo cáo tổng hợp, không chạm vào dữ liệu cá nhân.</p>
          <div className="row gap-10 mt-24 wrap">
            <a href="#dang-ky-tu-van" className="btn btn-primary btn-lg">Đăng ký tư vấn <Send /></a>
            <a href="#bao-cao" className="btn btn-outline btn-lg">Xem mẫu báo cáo</a>
          </div>
        </div>
      </section>

      <section className="section tight">
        <div className="container">
          <div className="sec-head reveal"><span className="eyebrow">Chương trình đồng hành</span><h2>Một gói, đủ để triển khai trong một học kỳ</h2><p>{vnd(price)} cho 30 sinh viên — tương đương khoảng {vnd(Math.round(price / 30))}/sinh viên cho 12 tháng.</p></div>
          <div className="value-grid reveal">
            {[
              { i: <GraduationCap />, t: "Buổi hướng dẫn tại lớp", d: "Hướng dẫn sinh viên tạo hồ sơ nền, ghi hoạt động đầu tiên theo khung Bối cảnh – Vai trò – Đóng góp – Kết quả và gắn minh chứng." },
              { i: <Users />, t: "30 tài khoản Plus 12 tháng", d: "Sinh viên nhập mã chương trình khi đăng ký: không giới hạn CV, toàn bộ mẫu, portfolio + QR, lưu phiên bản." },
              { i: <ClipboardCheck />, t: "Xác nhận minh chứng", d: "Cán bộ đơn vị xác nhận các minh chứng sinh viên gửi (CLB, cuộc thi, hoạt động khoa) ngay trên cổng đối tác." },
              { i: <BarChart3 />, t: "Báo cáo tổng hợp", d: "Mức hoàn thiện hồ sơ, tỷ lệ có minh chứng, tỷ lệ quay lại, loại hoạt động — xuất CSV giữa kỳ và cuối kỳ." },
              { i: <ShieldCheck />, t: "Bảo vệ dữ liệu cá nhân", d: "Đơn vị không xem hồ sơ cá nhân. Nhóm dưới 5 sinh viên được ẩn chỉ số chi tiết để tránh suy đoán danh tính." },
              { i: <CalendarCheck />, t: "Nhắc nhở theo học kỳ", d: "Hệ thống nhắc sinh viên cập nhật cuối mỗi học kỳ — biến việc ghi nhận thành thói quen trong 4 năm." },
            ].map((x) => (
              <div key={x.t} className="value-card"><span className="stat-ico ico-brand">{x.i}</span><h3>{x.t}</h3><p>{x.d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section soft tight" id="bao-cao">
        <div className="container">
          <div className="school-band reveal">
            <div className="stack gap-16">
              <span className="eyebrow" style={{ color: "var(--sun)" }}>Mẫu báo cáo tổng hợp</span>
              <h2>Số liệu đủ để đánh giá — không đủ để nhận diện cá nhân.</h2>
              <p>Báo cáo phục vụ công tác hỗ trợ người học và cải tiến chương trình đào tạo. Mỗi chỉ số đều có định nghĩa rõ ràng, tính trực tiếp từ dữ liệu sinh viên tự ghi nhận.</p>
              <ul className="stack gap-8" style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {["Tỷ lệ hồ sơ hoàn thiện từ 60%", "Tỷ lệ có ≥ 2 bản ghi kèm minh chứng", "Tỷ lệ quay lại cập nhật trong 30 ngày", "Phân bố loại hoạt động: dự án, CLB, thực tập…"].map((t) => <li key={t} className="row gap-8"><Check size={18} color="#FFC93C" /> {t}</li>)}
              </ul>
            </div>
            <div className="report-mock stack gap-14">
              <div className="row between"><b>Báo cáo chương trình · minh họa</b><span className="badge">Mẫu</span></div>
              {[["Hồ sơ hoàn thiện ≥ 60%", 68], ["Có ≥ 2 bản ghi + minh chứng", 54], ["Hoạt động 30 ngày", 47], ["Đã tạo CV", 61]].map(([l, v]) => (
                <div key={l as string} className="stack gap-6"><div className="row between small"><span>{l}</span><b>{v}%</b></div><Progress value={v as number} /></div>
              ))}
              <div className="xs muted">Số liệu minh họa định dạng báo cáo, không phải kết quả thực tế.</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section tight">
        <div className="container">
          <div className="sec-head reveal"><span className="eyebrow">Quy trình triển khai</span><h2>5 bước, khoảng 2 tuần để bắt đầu</h2></div>
          <div className="steps-row reveal">
            {[["Khảo sát nhu cầu", "Trao đổi mục tiêu, nhóm sinh viên, thời điểm phù hợp."], ["Ký thỏa thuận", "Thống nhất phạm vi dữ liệu, báo cáo và mã chương trình."], ["Buổi hướng dẫn", "Sinh viên tạo tài khoản bằng mã, ghi bản ghi đầu tiên."], ["Theo dõi & xác nhận", "Nhắc nhở theo học kỳ, đơn vị xác nhận minh chứng."], ["Báo cáo & đánh giá", "Báo cáo giữa kỳ, cuối kỳ và đề xuất cải tiến."]].map(([t, d]) => (
              <div key={t}><b>{t}</b><span>{d}</span></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section soft tight" id="dang-ky-tu-van">
        <div className="container grid-2" style={{ gap: 48, alignItems: "start" }}>
          <div className="stack gap-16 reveal">
            <span className="eyebrow">Đăng ký tư vấn</span>
            <h2 style={{ fontSize: "clamp(28px,3vw,38px)", letterSpacing: "-0.03em" }}>Bắt đầu với một lớp, một khoa hoặc một câu lạc bộ</h2>
            <p className="muted">Chúng tôi phản hồi trong 2 ngày làm việc. Chương trình thử nghiệm đầu tiên dự kiến triển khai tại Trường Đại học Nghệ An từ học kỳ 2 năm học 2026–2027.</p>
            <div className="stack gap-10">
              {[[<Lock key="l" />, "Không chia sẻ dữ liệu cá nhân của sinh viên cho đơn vị"], [<BadgeCheck key="b" />, "Không thu phí giới thiệu việc làm, không bán dữ liệu"], [<Plus key="p" />, "Có thể mở rộng thêm suất theo từng đợt"]].map(([i, t], k) => <div key={k} className="row gap-10 small">{i}{t}</div>)}
            </div>
            {faqs.length > 0 && (
              <div className="faq mt-16" style={{ maxWidth: "none" }}>
                {faqs.map((q) => <details key={q.id}><summary>{q.q}<Plus /></summary><p>{q.a}</p></details>)}
              </div>
            )}
          </div>
          <form className="card card-pad stack gap-14 reveal" onSubmit={submit}>
            {sent ? (
              <div className="stack gap-12" style={{ alignItems: "center", textAlign: "center", padding: "30px 0" }}>
                <span className="stat-ico ico-mint" style={{ width: 56, height: 56 }}><Check /></span>
                <h3>Đã nhận yêu cầu của {f.org}</h3>
                <p className="muted small">Ban điều hành CareerID sẽ liên hệ qua {f.email} trong 2 ngày làm việc.</p>
              </div>
            ) : (
              <>
                <h3>Thông tin liên hệ</h3>
                <div className="form-grid">
                  <Field label="Họ và tên *"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
                  <Field label="Email công việc *"><input className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
                  <Field label="Đơn vị *" className="span-2"><input className="input" value={f.org} onChange={(e) => setF({ ...f, org: e.target.value })} placeholder="VD: Khoa Kinh tế – Trường ĐH …" /></Field>
                  <Field label="Số sinh viên dự kiến"><select className="select" value={f.seats} onChange={(e) => setF({ ...f, seats: e.target.value })}><option>30</option><option>60</option><option>90</option><option>Trên 90</option></select></Field>
                </div>
                <Field label="Nhu cầu của đơn vị"><textarea className="textarea" rows={4} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} placeholder="Nhóm sinh viên, thời điểm mong muốn, mục tiêu…" /></Field>
                <button className="btn btn-primary btn-lg"><Send /> Gửi yêu cầu tư vấn</button>
                <span className="xs muted">Thông tin chỉ dùng để liên hệ tư vấn chương trình.</span>
              </>
            )}
          </form>
        </div>
      </section>
    </>
  );
}
