import { LayoutTemplate } from "lucide-react";
import { db, audit, useDB } from "../../lib/db";
import { sampleCVData } from "../../lib/cvdata";
import { TEMPLATES } from "../../cv/registry";
import { CVPreview } from "../../cv/CVDocument";
import { PageHead, Switch } from "../../components/ui";
import type { TemplateConfig } from "../../lib/types";

export default function TemplatesAdmin() {
  const cfg = useDB((s) => s.settings.templates);
  const cvs = useDB((s) => s.cvs);
  const set = (id: string, patch: Partial<TemplateConfig>) => {
    const cur = cfg[id] || { enabled: true, plusOnly: false, featured: false };
    db.setSettings({ templates: { ...cfg, [id]: { ...cur, ...patch } } });
    audit("Cập nhật cấu hình mẫu CV", id, JSON.stringify(patch));
  };
  const enabled = TEMPLATES.filter((t) => cfg[t.id]?.enabled !== false).length;
  return (
    <div className="content wide" style={{ maxWidth: 1440 }}>
      <PageHead eyebrow={<><LayoutTemplate size={14} /> Nội dung</>} title="Mẫu CV" sub={`${enabled}/${TEMPLATES.length} mẫu đang bật · ${TEMPLATES.filter((t) => cfg[t.id]?.plusOnly).length} mẫu dành cho Plus · thay đổi áp dụng ngay cho thư viện mẫu và trình soạn CV.`} />
      <div className="cv-list" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))" }}>
        {TEMPLATES.map((t) => {
          const c = cfg[t.id] || { enabled: true, plusOnly: false, featured: false };
          const used = cvs.filter((x) => x.templateId === t.id).length;
          return (
            <div key={t.id} className="cv-tile" style={{ opacity: c.enabled ? 1 : 0.6 }}>
              <div className="thumb" style={{ cursor: "default" }}><CVPreview data={sampleCVData(t.id, { color: t.color, font: t.font, photo: t.photo })} /></div>
              <div className="meta" style={{ gap: 10 }}>
                <div className="row between"><b>{t.name}</b><span className="badge">{used} CV</span></div>
                <div className="xs muted">{t.style}{t.ats ? " · Chuẩn ATS" : ""} · {t.bestFor}</div>
                <Switch checked={c.enabled} onChange={(v) => set(t.id, { enabled: v })} label="Hiển thị cho người dùng" />
                <Switch checked={c.plusOnly} onChange={(v) => set(t.id, { plusOnly: v })} label="Chỉ dành cho Plus" />
                <Switch checked={c.featured} onChange={(v) => set(t.id, { featured: v })} label="Nổi bật trên thư viện" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
