import { useEffect, useState } from "react";
import { Camera, GraduationCap, Languages, Plus, Save, Trash2, UserRound } from "lucide-react";
import { useMe } from "../../lib/hooks";
import { db, audit } from "../../lib/db";
import { profileCompletion } from "../../lib/analyze";
import { MAJORS } from "../../lib/frameworks";
import type { Education, Profile as P } from "../../lib/types";
import { nowISO, resizeImage, uid } from "../../lib/util";
import { Avatar, Field, PageHead, Progress, useUI } from "../../components/ui";

export default function Profile() {
  const { user, profile, activities, evidence, skills } = useMe();
  const { toast } = useUI();
  const [f, setF] = useState<P | undefined>(profile);
  const [dirty, setDirty] = useState(false);
  useEffect(() => { if (!dirty) setF(profile); }, [profile, dirty]);
  if (!f) return <div className="content">Đang tải…</div>;
  const set = <K extends keyof P>(k: K, v: P[K]) => { setF({ ...f, [k]: v }); setDirty(true); };
  const comp = profileCompletion(f, activities, evidence, skills);
  const words = f.summary.split(/\s+/).filter(Boolean).length;

  const save = () => {
    if (!f.fullName.trim()) return toast("Họ tên không được để trống", "error");
    db.update("profiles", user.id, { ...f, updatedAt: nowISO() });
    if (f.fullName !== user.name) db.update("users", user.id, { name: f.fullName });
    audit("Cập nhật hồ sơ nền", f.fullName);
    setDirty(false);
    toast("Đã lưu hồ sơ nền");
  };
  const onAvatar = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast("Vui lòng chọn tệp ảnh", "error");
    const data = await resizeImage(file, 360);
    set("avatar", data);
  };
  const setEdu = (id: string, patch: Partial<Education>) => set("education", f.education.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  return (
    <div className="content">
      <PageHead
        eyebrow={<><UserRound size={14} /> Hồ sơ của tôi</>}
        title="Hồ sơ nền"
        sub="Thông tin dùng chung cho mọi CV, portfolio và thư ứng tuyển. Cập nhật một lần — dùng lại mọi nơi."
        actions={<button className="btn btn-primary" disabled={!dirty} onClick={save}><Save /> {dirty ? "Lưu thay đổi" : "Đã lưu"}</button>}
      />
      <div className="dash-grid">
        <div className="stack gap-20">
          <div className="card card-pad stack gap-16">
            <div className="row gap-20 wrap">
              <div className="avatar-edit">
                <Avatar name={f.fullName} src={f.avatar} size={96} />
                <label title="Đổi ảnh"><Camera /><input type="file" accept="image/*" hidden onChange={(e) => onAvatar(e.target.files?.[0])} /></label>
              </div>
              <div className="stack gap-4 grow">
                <h3>{f.fullName || "Chưa có tên"}</h3>
                <div className="muted small">{f.headline || "Thêm tiêu đề nghề nghiệp để nhà tuyển dụng hiểu bạn trong 3 giây"}</div>
                {f.avatar && <button className="btn btn-ghost btn-xs" style={{ alignSelf: "flex-start" }} onClick={() => set("avatar", undefined)}><Trash2 /> Gỡ ảnh</button>}
              </div>
            </div>
            <div className="form-grid">
              <Field label="Họ và tên *"><input className="input" value={f.fullName} onChange={(e) => set("fullName", e.target.value)} /></Field>
              <Field label="Tiêu đề nghề nghiệp" hint="VD: Sinh viên năm 3 CNTT · Định hướng Front-end"><input className="input" value={f.headline} onChange={(e) => set("headline", e.target.value)} /></Field>
              <Field label="Ngày sinh"><input className="input" type="date" value={f.dob || ""} onChange={(e) => set("dob", e.target.value)} /></Field>
              <Field label="Giới tính">
                <select className="select" value={f.gender || ""} onChange={(e) => set("gender", e.target.value)}>
                  <option value="">Không muốn nêu</option><option>Nam</option><option>Nữ</option><option>Khác</option>
                </select>
              </Field>
              <Field label="Số điện thoại"><input className="input" value={f.phone || ""} onChange={(e) => set("phone", e.target.value)} placeholder="09xx xxx xxx" /></Field>
              <Field label="Email liên hệ"><input className="input" type="email" value={f.email || ""} onChange={(e) => set("email", e.target.value)} /></Field>
              <Field label="Tỉnh / thành phố"><input className="input" value={f.city || ""} onChange={(e) => set("city", e.target.value)} placeholder="TP. Vinh, Nghệ An" /></Field>
              <Field label="Website / Portfolio"><input className="input" value={f.website || ""} onChange={(e) => set("website", e.target.value)} placeholder="https://" /></Field>
              <Field label="LinkedIn"><input className="input" value={f.linkedin || ""} onChange={(e) => set("linkedin", e.target.value)} placeholder="linkedin.com/in/…" /></Field>
              <Field label="GitHub"><input className="input" value={f.github || ""} onChange={(e) => set("github", e.target.value)} placeholder="github.com/…" /></Field>
            </div>
          </div>

          <div className="card card-pad stack gap-16">
            <h3>Giới thiệu & mục tiêu</h3>
            <Field label="Giới thiệu bản thân" hint={`${words} từ · nên 25–90 từ: bạn là ai, thế mạnh, điều bạn đang hướng tới.`}>
              <textarea className="textarea" rows={4} value={f.summary} onChange={(e) => set("summary", e.target.value)} />
            </Field>
            <Field label="Mục tiêu nghề nghiệp" hint="Ngắn hạn (1–2 năm) và dài hạn.">
              <textarea className="textarea" rows={3} value={f.careerGoal} onChange={(e) => set("careerGoal", e.target.value)} />
            </Field>
            <Field label="Sở thích"><input className="input" value={f.hobbies} onChange={(e) => set("hobbies", e.target.value)} placeholder="Đọc sách, chạy bộ, nhiếp ảnh…" /></Field>
          </div>

          <div className="card card-pad stack gap-14">
            <div className="row between">
              <h3 className="row gap-8"><GraduationCap size={20} color="var(--indigo-600)" /> Học vấn</h3>
              <button className="btn btn-soft btn-sm" onClick={() => set("education", [...f.education, { id: uid("ed"), school: "", degree: "Cử nhân", major: f.major, from: "" }])}><Plus /> Thêm</button>
            </div>
            {f.education.length === 0 && <div className="small muted">Chưa có thông tin học vấn.</div>}
            {f.education.map((e) => (
              <div key={e.id} className="repeat-row">
                <div className="form-grid">
                  <Field label="Trường" className="span-2"><input className="input" value={e.school} onChange={(x) => setEdu(e.id, { school: x.target.value })} /></Field>
                  <Field label="Bậc / bằng"><input className="input" value={e.degree} onChange={(x) => setEdu(e.id, { degree: x.target.value })} /></Field>
                  <Field label="Chuyên ngành"><input className="input" value={e.major} onChange={(x) => setEdu(e.id, { major: x.target.value })} /></Field>
                  <Field label="Từ"><input className="input" type="month" value={e.from} onChange={(x) => setEdu(e.id, { from: x.target.value })} /></Field>
                  <Field label="Đến (dự kiến)"><input className="input" type="month" value={e.to || ""} onChange={(x) => setEdu(e.id, { to: x.target.value })} /></Field>
                  <Field label="GPA"><input className="input" value={e.gpa || ""} onChange={(x) => setEdu(e.id, { gpa: x.target.value })} placeholder="3.2/4" /></Field>
                  <Field label="Ghi chú"><input className="input" value={e.note || ""} onChange={(x) => setEdu(e.id, { note: x.target.value })} placeholder="Học bổng, khen thưởng…" /></Field>
                </div>
                <button className="btn btn-danger-soft btn-xs" style={{ alignSelf: "flex-end" }} onClick={() => set("education", f.education.filter((x) => x.id !== e.id))}><Trash2 /> Xóa mục này</button>
              </div>
            ))}
          </div>

          <div className="card card-pad stack gap-14">
            <div className="row between">
              <h3 className="row gap-8"><Languages size={20} color="var(--indigo-600)" /> Ngoại ngữ</h3>
              <button className="btn btn-soft btn-sm" onClick={() => set("languages", [...f.languages, { name: "Tiếng Anh", level: "" }])}><Plus /> Thêm</button>
            </div>
            {f.languages.map((l, i) => (
              <div key={i} className="row gap-10">
                <input className="input" value={l.name} onChange={(e) => set("languages", f.languages.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} placeholder="Ngôn ngữ" />
                <input className="input" value={l.level} onChange={(e) => set("languages", f.languages.map((x, j) => (j === i ? { ...x, level: e.target.value } : x)))} placeholder="Trình độ (VD: TOEIC 650, B1)" />
                <button className="btn btn-ghost btn-icon" onClick={() => set("languages", f.languages.filter((_, j) => j !== i))} aria-label="Xóa"><Trash2 /></button>
              </div>
            ))}
            {f.languages.length === 0 && <div className="small muted">Chưa có ngoại ngữ.</div>}
          </div>
        </div>

        <div className="stack gap-20">
          <div className="card card-pad stack gap-12" style={{ position: "sticky", top: 86 }}>
            <div className="row between"><b>Mức hoàn thiện</b><span className="badge badge-brand">{comp.pct}%</span></div>
            <Progress value={comp.pct} />
            {comp.missing.length > 0 ? (
              <div className="stack gap-6 small">
                <span className="muted">Còn thiếu:</span>
                {comp.missing.map((m) => <span key={m.label}>• {m.label}</span>)}
              </div>
            ) : <div className="small muted">Hồ sơ nền đã đầy đủ. Tuyệt vời!</div>}
            <div className="divider" />
            <b>Thông tin học tập</b>
            <Field label="Trường"><input className="input" value={f.university} onChange={(e) => set("university", e.target.value)} /></Field>
            <Field label="Khoa"><input className="input" value={f.faculty} onChange={(e) => set("faculty", e.target.value)} /></Field>
            <Field label="Ngành">
              <select className="select" value={f.major} onChange={(e) => set("major", e.target.value)}>
                {!MAJORS.includes(f.major) && f.major && <option>{f.major}</option>}
                {MAJORS.map((m) => <option key={m}>{m}</option>)}
              </select>
            </Field>
            <div className="form-grid">
              <Field label="Khóa"><input className="input" value={f.cohort} onChange={(e) => set("cohort", e.target.value)} placeholder="K11" /></Field>
              <Field label="Đang là">
                <select className="select" value={f.currentYear} onChange={(e) => set("currentYear", Number(e.target.value) as P["currentYear"])}>
                  {[1, 2, 3, 4].map((y) => <option key={y} value={y}>Năm {y}</option>)}
                  <option value={5}>Đã tốt nghiệp</option>
                </select>
              </Field>
            </div>
            <Field label="Mã sinh viên" hint="Chỉ dùng khi đơn vị xác nhận minh chứng."><input className="input" value={f.studentCode || ""} onChange={(e) => set("studentCode", e.target.value)} /></Field>
            <button className="btn btn-primary btn-block" disabled={!dirty} onClick={save}><Save /> Lưu hồ sơ</button>
          </div>
        </div>
      </div>
    </div>
  );
}
