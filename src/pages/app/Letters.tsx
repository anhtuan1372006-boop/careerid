import { useEffect, useRef, useState } from "react";
import { Crown, Mail, Plus, Printer, Trash2, Wand2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useMe } from "../../lib/hooks";
import { db, audit, useDB } from "../../lib/db";
import type { CoverLetter } from "../../lib/types";
import { cx, nowISO, timeAgo, uid } from "../../lib/util";
import { getFramework } from "../../lib/frameworks";
import { CV_COLORS } from "../../cv/registry";
import { Empty, Field, PageHead, Seg, useUI } from "../../components/ui";
import { LetterDoc } from "./Print";

function draftFrom(name: string, position: string, company: string, strengths: string[], goal: string): Pick<CoverLetter, "opening" | "body" | "closing"> {
  return {
    opening: `Tôi là ${name}, ${goal ? goal.charAt(0).toLowerCase() + goal.slice(1) : "sinh viên đang tìm kiếm cơ hội phát triển nghề nghiệp"}. Qua tìm hiểu, tôi rất mong được ứng tuyển vị trí ${position} tại ${company}.`,
    body: strengths.length
      ? `Trong quá trình học tập, tôi đã tích lũy những trải nghiệm liên quan trực tiếp đến vị trí này:\n${strengths.map((s) => "• " + s).join("\n")}\nCác trải nghiệm trên đều có minh chứng trong hồ sơ CareerID mà tôi đính kèm, giúp Quý công ty dễ dàng kiểm chứng.`
      : "Hãy mô tả 2–3 trải nghiệm nổi bật nhất liên quan đến vị trí, kèm kết quả cụ thể.",
    closing: `Tôi mong có cơ hội được trao đổi thêm để trình bày rõ hơn về khả năng đóng góp của mình cho ${company}. Xin chân thành cảm ơn Quý công ty đã dành thời gian xem xét hồ sơ.`,
  };
}

export default function Letters() {
  const { user, profile, activities, cvs, lim } = useMe();
  const letters = useDB((s) => s.letters.filter((l) => l.userId === user.id)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const { toast, confirm } = useUI();
  const [sel, setSel] = useState<string | undefined>(letters[0]?.id);
  const cur = letters.find((l) => l.id === sel);
  const [f, setF] = useState<CoverLetter | undefined>(cur);
  const first = useRef(true);
  useEffect(() => { setF(cur); first.current = true; }, [sel]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!f) return;
    if (first.current) { first.current = false; return; }
    const t = setTimeout(() => db.update("letters", f.id, { ...f, updatedAt: nowISO() }), 400);
    return () => clearTimeout(t);
  }, [f]);

  const create = () => {
    if (letters.length >= lim.lettersMax) return toast("Gói Basic có 1 thư ứng tuyển. Nâng cấp Plus để tạo không giới hạn.", "error");
    const fw = getFramework(profile?.targetRoleIds[0]);
    const position = fw?.title || "Thực tập sinh";
    const strengths = [...activities].filter((a) => a.evidenceIds.length).sort((a, b) => (b.start || "").localeCompare(a.start || "")).slice(0, 3)
      .map((a) => `${a.title} (${a.org}) — ${a.role ? a.role.toLowerCase() + "; " : ""}${a.outcome || a.contribution}`.replace(/\s+/g, " ").slice(0, 220));
    const l: CoverLetter = {
      id: uid("lt"), userId: user.id, cvId: cvs[0]?.id, company: "Công ty …", position, recipient: "Bộ phận Tuyển dụng",
      ...draftFrom(profile?.fullName || user.name, position, "Quý công ty", strengths, profile?.careerGoal || ""),
      templateId: "modern", color: "#4338F5", createdAt: nowISO(), updatedAt: nowISO(),
    };
    db.insert("letters", l);
    audit("Tạo thư ứng tuyển", position);
    setSel(l.id);
    toast("Đã tạo bản nháp từ hồ sơ — hãy chỉnh cho đúng công ty bạn ứng tuyển");
  };
  const del = async (l: CoverLetter) => {
    if (!(await confirm({ title: "Xóa thư ứng tuyển?", body: `Thư gửi ${l.company} sẽ bị xóa.`, okText: "Xóa", danger: true }))) return;
    db.remove("letters", l.id);
    setSel(letters.find((x) => x.id !== l.id)?.id);
  };
  const set = (patch: Partial<CoverLetter>) => setF((x) => (x ? { ...x, ...patch } : x));

  return (
    <div className="content wide" style={{ maxWidth: 1500 }}>
      <PageHead eyebrow={<><Mail size={14} /> Ứng tuyển</>} title="Thư ứng tuyển"
        sub="Bản nháp được dựng từ các trải nghiệm có minh chứng của bạn. Hãy cá nhân hóa theo từng công ty trước khi gửi."
        actions={<button className="btn btn-primary" onClick={create}><Plus /> Thư mới</button>} />
      {letters.length >= lim.lettersMax && !lim.plus && (
        <div className="callout sun mb-16" style={{ alignItems: "center" }}><Crown /><span className="grow small">Gói Basic tạo được 1 thư. Plus mở khóa thư không giới hạn.</span><Link to="/app/dich-vu" className="btn btn-sun btn-sm">Nâng cấp</Link></div>
      )}
      {letters.length === 0 || !f ? (
        <div className="card"><Empty icon={<Mail />} title="Chưa có thư ứng tuyển" text="Tạo thư đầu tiên — hệ thống sẽ gợi ý khung nội dung từ hồ sơ, bạn chỉnh sửa và xuất PDF." action={<button className="btn btn-primary" onClick={create}><Wand2 /> Tạo thư từ hồ sơ</button>} /></div>
      ) : (
        <div className="grid-2" style={{ gridTemplateColumns: "minmax(0, 440px) minmax(0, 1fr)", alignItems: "start" }}>
          <div className="stack gap-16">
            {letters.length > 1 && (
              <div className="card">
                {letters.map((l) => (
                  <button key={l.id} className={cx("menu-item")} style={{ width: "100%", background: l.id === sel ? "var(--indigo-25)" : undefined }} onClick={() => setSel(l.id)}>
                    <Mail /> <span className="grow truncate" style={{ textAlign: "left" }}>{l.company} · {l.position}</span><span className="xs muted">{timeAgo(l.updatedAt)}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="card card-pad stack gap-14">
              <div className="form-grid">
                <Field label="Công ty"><input className="input" value={f.company} onChange={(e) => set({ company: e.target.value })} /></Field>
                <Field label="Vị trí"><input className="input" value={f.position} onChange={(e) => set({ position: e.target.value })} /></Field>
                <Field label="Người nhận" className="span-2"><input className="input" value={f.recipient} onChange={(e) => set({ recipient: e.target.value })} /></Field>
              </div>
              <Field label="Mở đầu"><textarea className="textarea" rows={3} value={f.opening} onChange={(e) => set({ opening: e.target.value })} /></Field>
              <Field label="Nội dung chính"><textarea className="textarea" rows={8} value={f.body} onChange={(e) => set({ body: e.target.value })} /></Field>
              <Field label="Kết thư"><textarea className="textarea" rows={3} value={f.closing} onChange={(e) => set({ closing: e.target.value })} /></Field>
              <Field label="Kiểu trình bày"><Seg value={f.templateId} onChange={(v) => set({ templateId: v })} options={[{ value: "modern", label: "Hiện đại" }, { value: "classic", label: "Cổ điển" }, { value: "bold", label: "Nổi bật" }]} /></Field>
              <div className="row wrap gap-8">
                {CV_COLORS.slice(0, 8).map((c) => <button key={c} onClick={() => set({ color: c })} aria-label={c} style={{ width: 26, height: 26, borderRadius: 8, background: c, border: f.color === c ? "3px solid #fff" : 0, boxShadow: f.color === c ? `0 0 0 2px ${c}` : "none", cursor: "pointer" }} />)}
              </div>
              <div className="row gap-8">
                <button className="btn btn-primary grow" onClick={() => window.open(`${location.pathname}#/in/thu/${f.id}`, "_blank")}><Printer /> Xuất PDF</button>
                <button className="btn btn-danger-soft" onClick={() => del(f)}><Trash2 /></button>
              </div>
            </div>
          </div>
          <div style={{ overflow: "auto", background: "#eeedf6", borderRadius: 20, padding: 24 }}>
            <div style={{ width: 794 * 0.82, height: 1123 * 0.82, margin: "0 auto" }}>
              <div style={{ transform: "scale(.82)", transformOrigin: "top left", width: 794, boxShadow: "var(--shadow-lg)" }}>
                <LetterDoc l={f} p={profile} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
