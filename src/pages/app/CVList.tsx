import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Copy, Crown, Download, FileText, Lock, MoreHorizontal, Pencil, Plus, Printer, Sparkles, Trash2 } from "lucide-react";
import { createCV, cvDataFor, useMe } from "../../lib/hooks";
import { db, audit, useDB } from "../../lib/db";
import { FRAMEWORKS, getFramework } from "../../lib/frameworks";
import type { CVDoc } from "../../lib/types";
import { cx, nowISO, timeAgo, uid } from "../../lib/util";
import { TEMPLATES, getTemplate } from "../../cv/registry";
import { CVPreview } from "../../cv/CVDocument";
import { sampleCVData } from "../../lib/cvdata";
import { Dropdown, Field, Modal, PageHead, useUI } from "../../components/ui";

function Tile({ cv }: { cv: CVDoc }) {
  const nav = useNavigate();
  const { toast, confirm } = useUI();
  const { cvs, lim } = useMe();
  const data = cvDataFor(cv);
  const t = getTemplate(cv.templateId);
  const dup = () => {
    if (cvs.length >= lim.cvMax) return toast("Gói Basic chỉ tạo được 1 CV. Nâng cấp Plus để tạo không giới hạn.", "error");
    const n: CVDoc = { ...structuredClone(cv), id: uid("cv"), name: cv.name + " (bản sao)", createdAt: nowISO(), updatedAt: nowISO(), versions: [], downloads: 0, seed: undefined };
    db.insert("cvs", n);
    toast("Đã nhân bản CV");
  };
  const del = async () => {
    if (!(await confirm({ title: "Xóa CV này?", body: `“${cv.name}” và ${cv.versions.length} phiên bản đã lưu sẽ bị xóa. Dữ liệu hồ sơ gốc không bị ảnh hưởng.`, okText: "Xóa CV", danger: true }))) return;
    db.remove("cvs", cv.id);
    audit("Xóa CV", cv.name);
    toast("Đã xóa CV");
  };
  return (
    <div className="cv-tile">
      <div className="thumb" onClick={() => nav(`/app/cv/${cv.id}`)}>{data && <CVPreview data={data} />}</div>
      <div className="meta">
        <div className="row between gap-8">
          <b className="truncate" title={cv.name}>{cv.name}</b>
          <Dropdown trigger={() => <button className="btn btn-ghost btn-icon btn-xs"><MoreHorizontal /></button>}>
            {(close) => (
              <>
                <button className="menu-item" onClick={() => { close(); nav(`/app/cv/${cv.id}`); }}><Pencil /> Chỉnh sửa</button>
                <button className="menu-item" onClick={() => { close(); window.open(`${location.pathname}#/in/cv/${cv.id}`, "_blank"); }}><Printer /> Xuất PDF / In</button>
                <button className="menu-item" onClick={() => { close(); dup(); }}><Copy /> Nhân bản</button>
                <div className="menu-sep" />
                <button className="menu-item danger" onClick={() => { close(); del(); }}><Trash2 /> Xóa</button>
              </>
            )}
          </Dropdown>
        </div>
        <div className="xs muted truncate">{cv.targetRole || "Chưa đặt vị trí"} · Mẫu {t.name}</div>
        <div className="row gap-8 xs muted">
          <span>Sửa {timeAgo(cv.updatedAt)}</span>·<span><Download size={12} style={{ verticalAlign: -2 }} /> {cv.downloads}</span>·<span>{cv.versions.length} phiên bản</span>
        </div>
      </div>
    </div>
  );
}

export default function CVList() {
  const { user, profile, cvs, activities, skills, lim } = useMe();
  const [params, setParams] = useSearchParams();
  const [creating, setCreating] = useState<string | null>(null);
  const sorted = [...cvs].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const full = cvs.length >= lim.cvMax;

  useEffect(() => {
    const m = params.get("mau");
    if (m) setCreating(m);
  }, [params]);

  return (
    <div className="content">
      <PageHead eyebrow={<><FileText size={14} /> Ứng tuyển</>} title="CV của tôi"
        sub="Mỗi vị trí ứng tuyển một CV riêng — tất cả lấy từ cùng một kho dữ liệu, sửa hồ sơ gốc là mọi CV cập nhật theo."
        actions={<button className="btn btn-primary" onClick={() => setCreating(profile?.targetRoleIds[0] ? "aurora" : "aurora")} disabled={full}><Plus /> Tạo CV mới</button>} />
      {full && (
        <div className="callout sun mb-24" style={{ alignItems: "center" }}>
          <Crown />
          <span className="grow small">Gói Basic cho phép <b>{lim.cvMax} CV</b>. Nâng cấp <b>Plus 99.000đ/năm</b> để tạo CV không giới hạn cho từng vị trí, dùng toàn bộ 14 mẫu và lưu phiên bản.</span>
          <Link to="/app/dich-vu" className="btn btn-sun btn-sm">Nâng cấp</Link>
        </div>
      )}
      <div className="cv-list">
        <button className="cv-new" onClick={() => setCreating("aurora")} disabled={full} style={full ? { opacity: 0.5, cursor: "not-allowed" } : undefined}>
          <span className="plus"><Plus /></span>
          <b style={{ color: "var(--ink)" }}>Tạo CV mới</b>
          <span className="small" style={{ maxWidth: 200, textAlign: "center" }}>Chọn vị trí và mẫu — hệ thống gợi ý nội dung phù hợp từ hồ sơ của bạn</span>
        </button>
        {sorted.map((cv) => <Tile key={cv.id} cv={cv} />)}
      </div>
      {creating && (
        <CreateCV
          initialTemplate={creating}
          onClose={() => { setCreating(null); if (params.get("mau")) setParams({}); }}
          onCreate={(o) => {
            const cv = createCV({ user, profile, activities, skills, ...o });
            db.insert("cvs", cv);
            audit("Tạo CV", cv.name, `Mẫu ${cv.templateId}`);
            return cv.id;
          }}
          full={full}
        />
      )}
    </div>
  );
}

function CreateCV({ initialTemplate, onClose, onCreate, full }: { initialTemplate: string; onClose: () => void; onCreate: (o: { name: string; targetRole: string; frameworkId?: string; templateId: string; auto: boolean }) => string; full: boolean }) {
  const { profile, lim } = useMe();
  const cfg = useDB((s) => s.settings.templates);
  const nav = useNavigate();
  const { toast } = useUI();
  const [fwId, setFwId] = useState(profile?.targetRoleIds[0] || "");
  const fw = getFramework(fwId);
  const [role, setRole] = useState(fw?.title || "");
  const [name, setName] = useState(fw ? `CV ${fw.title}` : "CV của tôi");
  const [tpl, setTpl] = useState(TEMPLATES.some((t) => t.id === initialTemplate) ? initialTemplate : "aurora");
  const [auto, setAuto] = useState(true);
  const list = TEMPLATES.filter((t) => cfg[t.id]?.enabled !== false);
  const locked = (id: string) => !!cfg[id]?.plusOnly && !lim.plus;

  const submit = () => {
    if (full) return toast("Bạn đã đạt giới hạn CV của gói Basic", "error");
    if (locked(tpl)) return toast("Mẫu này dành cho gói Plus", "error");
    const id = onCreate({ name: name.trim() || "CV của tôi", targetRole: role, frameworkId: fwId || undefined, templateId: tpl, auto });
    toast("Đã tạo CV — tiếp tục tinh chỉnh nhé!");
    nav(`/app/cv/${id}`);
  };

  return (
    <Modal open onClose={onClose} size="xl" title="Tạo CV mới" sub="CV được dựng từ hồ sơ nền, hành trình và kho minh chứng của bạn."
      footer={<><button className="btn btn-ghost" onClick={onClose}>Hủy</button><button className="btn btn-primary" onClick={submit}><Sparkles /> Tạo CV</button></>}>
      <div className="stack gap-16">
        <div className="form-grid">
          <Field label="Vị trí ứng tuyển (bộ tiêu chí)">
            <select className="select" value={fwId} onChange={(e) => { const f = getFramework(e.target.value); setFwId(e.target.value); if (f) { setRole(f.title); setName(`CV ${f.title}`); } }}>
              <option value="">— Chưa chọn —</option>
              {FRAMEWORKS.map((f) => <option key={f.id} value={f.id}>{f.title} · {f.major}</option>)}
            </select>
          </Field>
          <Field label="Tiêu đề vị trí trên CV"><input className="input" value={role} onChange={(e) => setRole(e.target.value)} placeholder="VD: Thực tập sinh Kế toán" /></Field>
          <Field label="Tên CV (chỉ mình bạn thấy)" className="span-2"><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
        </div>
        <label className="check small"><input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} /> Tự chọn 8 hoạt động và 12 kỹ năng phù hợp nhất với vị trí (có thể chỉnh lại sau)</label>
        <div className="label">Chọn mẫu ({list.length})</div>
        <div className="tpl-pick" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }}>
          {list.map((t) => (
            <button key={t.id} className={cx(tpl === t.id && "on")} onClick={() => setTpl(t.id)}>
              {locked(t.id) && <span className="badge badge-plus lock"><Lock />Plus</span>}
              <CVPreview data={sampleCVData(t.id, { color: t.color, font: t.font, photo: t.photo })} shadow={false} />
              <b className="small">{t.name}</b>
              <span className="xs muted">{t.style}{t.ats ? " · ATS" : ""}</span>
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
