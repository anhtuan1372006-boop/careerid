import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, BadgeCheck, Crown, Eye, Languages, ScanLine, Sparkles } from "lucide-react";
import { CVPreview } from "../../cv/CVDocument";
import { CV_COLORS, CV_FONTS, TEMPLATES, TEMPLATE_STYLES, getTemplate } from "../../cv/registry";
import { sampleCVData } from "../../lib/cvdata";
import { useDB } from "../../lib/db";
import { useSession } from "../../lib/auth";
import { Modal, Seg } from "../../components/ui";
import { cx } from "../../lib/util";

export default function Templates() {
  const [params, setParams] = useSearchParams();
  const [style, setStyle] = useState<(typeof TEMPLATE_STYLES)[number]>("Tất cả");
  const [atsOnly, setAts] = useState(false);
  const [colors, setColors] = useState<Record<string, string>>({});
  const cfg = useDB((s) => s.settings.templates);
  const list = TEMPLATES.filter((t) => cfg[t.id]?.enabled !== false)
    .filter((t) => style === "Tất cả" || t.style === style)
    .filter((t) => !atsOnly || t.ats);
  const open = params.get("mau");

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow"><Sparkles size={15} /> Thư viện mẫu CV</span>
          <h1>14 mẫu CV — mỗi mẫu một cá tính</h1>
          <p>
            Tất cả mẫu đều dựng trực tiếp từ dữ liệu hồ sơ của bạn: đổi mẫu không phải nhập lại. Tùy biến màu, phông chữ, cỡ chữ, khoảng cách, ảnh đại diện và ngôn ngữ Việt/Anh. Xuất PDF A4 không gắn logo.
          </p>
          <div className="row gap-20 wrap mt-16 small muted">
            <span className="row gap-6"><BadgeCheck size={17} color="var(--success)" /> 5 mẫu chuẩn ATS</span>
            <span className="row gap-6"><ScanLine size={17} color="var(--indigo-600)" /> Mẫu có QR minh chứng</span>
            <span className="row gap-6"><Languages size={17} color="var(--indigo-600)" /> Song ngữ Việt – Anh</span>
          </div>
        </div>
      </section>
      <div className="tpl-toolbar">
        <div className="container row between gap-12 wrap">
          <div className="row gap-8 wrap">
            {TEMPLATE_STYLES.map((s) => (
              <button key={s} className={cx("chip", style === s && "active")} onClick={() => setStyle(s)}>
                {s}
              </button>
            ))}
          </div>
          <label className="check small">
            <input type="checkbox" checked={atsOnly} onChange={(e) => setAts(e.target.checked)} /> Chỉ mẫu thân thiện ATS
          </label>
        </div>
      </div>
      <div className="container">
        <div className="tpl-grid">
          {list.map((t) => {
            const color = colors[t.id] || t.color;
            const d = { ...sampleCVData(t.id, { color, font: t.font, photo: t.photo }), qr: t.id === "evidence" || t.id === "journey" ? "https://careerid.example/p/demo" : undefined };
            const plus = cfg[t.id]?.plusOnly;
            return (
              <div key={t.id} className="tpl-card">
                <div className="thumb" onClick={() => setParams({ mau: t.id })}>
                  <div className="flags">
                    {plus ? <span className="badge badge-plus"><Crown /> Plus</span> : <span className="badge badge-success">Miễn phí</span>}
                    {t.ats && <span className="badge" style={{ background: "#fff" }}>ATS</span>}
                    {t.signature && <span className="badge badge-brand">Độc quyền</span>}
                  </div>
                  <CVPreview data={d} shadow={false} />
                  <div className="over">
                    <span className="btn btn-sun btn-sm"><Eye /> Xem lớn</span>
                  </div>
                </div>
                <div className="tpl-meta">
                  <div className="row between">
                    <h3>{t.name}</h3>
                    <span className="badge">{t.style}</span>
                  </div>
                  <p>{t.desc}</p>
                </div>
                <div className="swatches">
                  {[t.color, ...CV_COLORS.filter((c) => c !== t.color).slice(0, 5)].map((c) => (
                    <span key={c} className={cx("swatch", color === c && "active")} style={{ background: c }} onClick={() => setColors((x) => ({ ...x, [t.id]: c }))} title={c} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {open && <TemplateModal id={open} onClose={() => setParams({})} />}
    </>
  );
}

function TemplateModal({ id, onClose }: { id: string; onClose: () => void }) {
  const t = getTemplate(id);
  const user = useSession();
  const nav = useNavigate();
  const [color, setColor] = useState(t.color);
  const [font, setFont] = useState(t.font);
  const [lang, setLang] = useState<"vi" | "en">("vi");
  const d = useMemo(() => ({ ...sampleCVData(t.id, { color, font, lang, photo: t.photo }), qr: "https://careerid.example/p/demo" }), [t.id, color, font, lang, t.photo]);
  const use = () => {
    if (!user) nav(`/dang-ky?mau=${t.id}`);
    else nav(`/app/cv?mau=${t.id}`);
  };
  return (
    <Modal open onClose={onClose} title={`Mẫu ${t.name}`} sub={`${t.style} · Phù hợp: ${t.bestFor}`} size="xl">
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 300px", gap: 28 }} className="tpl-modal-grid">
        <div style={{ background: "var(--bg-soft)", borderRadius: 16, padding: 20, maxHeight: "72vh", overflow: "auto" }}>
          <CVPreview data={d} />
        </div>
        <div className="stack gap-20">
          <p className="muted">{t.desc}</p>
          <div className="stack gap-8">
            <span className="label">Màu chủ đạo</span>
            <div className="swatches">
              {CV_COLORS.map((c) => <span key={c} className={cx("swatch", color === c && "active")} style={{ background: c }} onClick={() => setColor(c)} />)}
            </div>
          </div>
          <div className="stack gap-8">
            <span className="label">Phông chữ</span>
            <select className="select" value={font} onChange={(e) => setFont(e.target.value)}>
              {CV_FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div className="stack gap-8">
            <span className="label">Ngôn ngữ tiêu đề</span>
            <Seg value={lang} onChange={setLang} options={[{ value: "vi", label: "Tiếng Việt" }, { value: "en", label: "English" }]} />
          </div>
          <div className="callout">
            <Sparkles />
            <span>Dữ liệu trong mẫu là nhân vật minh họa. Khi dùng, CV được dựng từ hồ sơ thật của bạn.</span>
          </div>
          <button className="btn btn-primary btn-lg btn-block" onClick={use}>
            Dùng mẫu này <ArrowRight />
          </button>
          <Link to="/bang-gia" className="small muted" style={{ textAlign: "center" }}>So sánh gói Cơ bản và Plus</Link>
        </div>
      </div>
    </Modal>
  );
}
