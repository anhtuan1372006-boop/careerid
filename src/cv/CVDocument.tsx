import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { BadgeCheck, Globe, Mail, MapPin, Paperclip, Phone, ShieldCheck } from "lucide-react";
import { SECTION_META, UI_LABELS, type CVData, type CVItem } from "../lib/cvdata";
import { qrDataUrl } from "../lib/share";
import type { SectionKey } from "../lib/types";
import { initials } from "../lib/util";
import { GithubIcon, LinkedinIcon } from "../components/ui";
import { getTemplate, type SkillStyle } from "./registry";

const CONTACT_ICON = {
  phone: <Phone />, email: <Mail />, city: <MapPin />, web: <Globe />, linkedin: <LinkedinIcon size={12} />, github: <GithubIcon size={12} />,
};

function useQR(url?: string, dark = "#14123A") {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    let alive = true;
    if (!url) return setSrc(undefined);
    qrDataUrl(url, dark).then((s) => alive && setSrc(s)).catch(() => setSrc(undefined));
    return () => {
      alive = false;
    };
  }, [url, dark]);
  return src;
}

function has(d: CVData, k: SectionKey) {
  switch (k) {
    case "summary": return !!d.summary?.trim();
    case "education": return d.education.length > 0;
    case "experience": return d.experience.length > 0;
    case "projects": return d.projects.length > 0;
    case "activities": return d.activities.length > 0;
    case "awards": return d.awards.length > 0;
    case "certificates": return d.certificates.length > 0;
    case "skills": return d.skills.length > 0;
    case "languages": return d.languages.length > 0;
    case "hobbies": return !!d.hobbies?.trim();
    case "evidence": return d.evidence.length > 0;
  }
}

function Items({ items, lang }: { items: CVItem[]; lang: "vi" | "en" }) {
  const UL = UI_LABELS[lang];
  return (
    <div className="cv-items">
      {items.map((it) => (
        <div className="cv-item" key={it.id}>
          <div className="cv-item-head">
            <div className="cv-item-title">{it.title}</div>
            <div className="cv-item-period">{it.period}</div>
          </div>
          {(it.org || it.role) && (
            <div className="cv-item-sub">
              {it.org}
              {it.org && it.role ? " · " : ""}
              {it.role && <span className="cv-role">{it.role}</span>}
            </div>
          )}
          {it.bullets.length > 0 && (
            <ul className="cv-bullets">
              {it.bullets.map((b, i) => <li key={i}>{b}</li>)}
            </ul>
          )}
          {it.evidence.length > 0 && (
            <div className="cv-ev">
              {it.evidence.slice(0, 3).map((e, i) => (
                <span key={i} className={"cv-evb ev-" + e.status}>
                  {e.status === "verified" ? <BadgeCheck /> : <Paperclip />}
                  {e.status === "verified" ? UL.verified : e.title}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function Skills({ d, style }: { d: CVData; style: SkillStyle }) {
  const lang = d.theme.lang;
  if (style === "bars")
    return (
      <div className="cv-skill-bars">
        {d.skills.map((s) => (
          <div key={s.name} className="cv-skill-bar">
            <span>{s.name}</span>
            <i><b style={{ width: s.level * 20 + "%" }} /></i>
          </div>
        ))}
      </div>
    );
  if (style === "dots")
    return (
      <div className="cv-skill-dots">
        {d.skills.map((s) => (
          <div key={s.name} className="cv-skill-dot">
            <span>{s.name}</span>
            <i>{[1, 2, 3, 4, 5].map((n) => <b key={n} className={n <= s.level ? "on" : ""} />)}</i>
          </div>
        ))}
      </div>
    );
  if (style === "chips" || style === "tags")
    return (
      <div className={style === "chips" ? "cv-chips" : "cv-tags"}>
        {d.skills.map((s) => <span key={s.name}>{s.name}</span>)}
      </div>
    );
  const groups: [string, string[]][] = [
    [lang === "vi" ? "Chuyên môn" : "Technical", d.skills.filter((s) => s.category === "hard").map((s) => s.name)],
    [lang === "vi" ? "Công cụ" : "Tools", d.skills.filter((s) => s.category === "tool").map((s) => s.name)],
    [lang === "vi" ? "Kỹ năng mềm" : "Soft skills", d.skills.filter((s) => s.category === "soft").map((s) => s.name)],
    [lang === "vi" ? "Khác" : "Other", d.skills.filter((s) => s.category === "language").map((s) => s.name)],
  ];
  return (
    <div className="cv-skill-list">
      {groups.filter((g) => g[1].length).map(([g, n]) => (
        <div key={g}><b>{g}:</b> {n.join(", ")}</div>
      ))}
    </div>
  );
}

function Section({ k, d, skill }: { k: SectionKey; d: CVData; skill: SkillStyle }) {
  const lang = d.theme.lang;
  const UL = UI_LABELS[lang];
  let body: ReactNode = null;
  switch (k) {
    case "summary":
      body = <p className="cv-summary">{d.summary}</p>;
      break;
    case "education":
      body = (
        <div className="cv-items">
          {d.education.map((e) => (
            <div className="cv-item" key={e.id}>
              <div className="cv-item-head">
                <div className="cv-item-title">{e.school}</div>
                <div className="cv-item-period">{e.period}</div>
              </div>
              <div className="cv-item-sub">
                {[e.degree, e.major].filter(Boolean).join(" · ")}
                {e.gpa && <span className="cv-gpa"> · {UL.gpa} {e.gpa}</span>}
              </div>
              {e.note && <div className="cv-note">{e.note}</div>}
            </div>
          ))}
        </div>
      );
      break;
    case "experience":
    case "projects":
    case "activities":
    case "awards":
      body = <Items items={d[k]} lang={lang} />;
      break;
    case "certificates":
      body = (
        <div className="cv-certs">
          {d.certificates.map((c) => (
            <div key={c.id} className="cv-cert">
              <b>{c.title}</b>
              <span>{[c.org, c.period].filter(Boolean).join(" · ")}</span>
            </div>
          ))}
        </div>
      );
      break;
    case "skills":
      body = <Skills d={d} style={skill} />;
      break;
    case "languages":
      body = (
        <div className="cv-langs">
          {d.languages.map((l) => (
            <div key={l.name}><b>{l.name}</b><span>{l.level}</span></div>
          ))}
        </div>
      );
      break;
    case "hobbies":
      body = <p className="cv-hobbies">{d.hobbies}</p>;
      break;
    case "evidence":
      body = (
        <div className="cv-evlist">
          {d.evidence.slice(0, 8).map((e, i) => (
            <div key={i} className={"ev-" + e.status}>
              {e.status === "verified" ? <BadgeCheck /> : <Paperclip />}
              <span>{e.title}</span>
            </div>
          ))}
        </div>
      );
      break;
  }
  return (
    <section className={"cv-sec cv-sec-" + k}>
      <h2 className="cv-h"><span>{SECTION_META[k][lang]}</span></h2>
      {body}
    </section>
  );
}

function Photo({ d, show }: { d: CVData; show: boolean }) {
  if (!show || !d.theme.photo) return null;
  return <div className="cv-photo">{d.photo ? <img src={d.photo} alt="" /> : <span>{initials(d.name)}</span>}</div>;
}

function Contacts({ d, title }: { d: CVData; title?: boolean }) {
  if (!d.contacts.length) return null;
  return (
    <div className="cv-contacts-wrap">
      {title && <h2 className="cv-h"><span>{UI_LABELS[d.theme.lang].contact}</span></h2>}
      <div className="cv-contacts">
        {d.contacts.map((c) => (
          <span key={c.kind + c.value} className="cv-contact">
            {CONTACT_ICON[c.kind]}
            {c.value}
          </span>
        ))}
      </div>
    </div>
  );
}

function QR({ src, label }: { src?: string; label: string }) {
  if (!src) return null;
  return (
    <div className="cv-qr">
      <img src={src} alt="QR" />
      <span>{label}</span>
    </div>
  );
}

export function CVDocument({ data: d }: { data: CVData }) {
  const t = getTemplate(d.templateId);
  const lang = d.theme.lang;
  const qr = useQR(d.qr);
  const keys = d.sections.filter((k) => has(d, k));
  const sideKeys = t.layout === "single" ? [] : keys.filter((k) => t.side.includes(k));
  const mainKeys = keys.filter((k) => !sideKeys.includes(k));
  const S = (k: SectionKey) => <Section key={k} k={k} d={d} skill={t.skill} />;
  const style = {
    ["--cv-accent" as any]: d.theme.color,
    ["--cv-font" as any]: `"${d.theme.font}"`,
  } as React.CSSProperties;
  const cls = `cv-page tpl-${t.id} size-${d.theme.size} sp-${d.theme.spacing}`;
  const nameBlock = (
    <div className="cv-id">
      <h1 className="cv-name">{d.name}</h1>
      {d.headline && <div className="cv-headline">{d.headline}</div>}
    </div>
  );
  const scan = UI_LABELS[lang].scan;

  if (t.id === "aurora")
    return (
      <div className={cls} style={style}>
        <aside className="cv-side">
          <Photo d={d} show />
          <Contacts d={d} title />
          {sideKeys.map(S)}
          <QR src={qr} label={scan} />
        </aside>
        <main className="cv-main">
          <header className="cv-header">{nameBlock}</header>
          {mainKeys.map(S)}
        </main>
      </div>
    );

  if (t.id === "midnight")
    return (
      <div className={cls} style={style}>
        <main className="cv-main">
          <header className="cv-header">
            {nameBlock}
            <Contacts d={d} />
          </header>
          {mainKeys.map(S)}
        </main>
        <aside className="cv-side">
          <Photo d={d} show />
          {sideKeys.map(S)}
          <QR src={qr} label={scan} />
        </aside>
      </div>
    );

  if (t.id === "journey" || t.id === "executive" || t.id === "evidence")
    return (
      <div className={cls} style={style}>
        <header className="cv-header">
          <Photo d={d} show />
          <div className="grow">
            {nameBlock}
            <Contacts d={d} />
          </div>
          {t.id === "evidence" && (
            <div className="cv-evstats">
              <div><b>{d.stats.records}</b><span>{lang === "vi" ? "trải nghiệm" : "records"}</span></div>
              <div><b>{d.stats.evidence}</b><span>{lang === "vi" ? "minh chứng" : "evidence"}</span></div>
              <div><b>{d.stats.verified}</b><span>{lang === "vi" ? "đã xác nhận" : "verified"}</span></div>
            </div>
          )}
          {t.id === "evidence" ? <QR src={qr} label={scan} /> : null}
        </header>
        <div className="cv-body">
          <main className="cv-main">{mainKeys.map(S)}</main>
          <aside className="cv-side">
            {sideKeys.map(S)}
            {t.id !== "evidence" && <QR src={qr} label={scan} />}
          </aside>
        </div>
        {t.id === "evidence" && (
          <footer className="cv-foot">
            <ShieldCheck /> {lang === "vi" ? "Hồ sơ tích lũy và quản lý minh chứng trên CareerID" : "Evidence-backed profile managed on CareerID"}
          </footer>
        )}
      </div>
    );

  if (t.id === "compact")
    return (
      <div className={cls} style={style}>
        <header className="cv-header">
          <Photo d={d} show />
          {nameBlock}
          <Contacts d={d} />
        </header>
        <div className="cv-body">
          <main className="cv-main">{mainKeys.map(S)}</main>
          <aside className="cv-side">{sideKeys.map(S)}<QR src={qr} label={scan} /></aside>
        </div>
      </div>
    );

  if (t.id === "devcode")
    return (
      <div className={cls} style={style}>
        <header className="cv-header">
          <div className="cv-term"><i /><i /><i /><span>~/careerid/{(d.name || "cv").split(" ").pop()?.toLowerCase()}.md</span></div>
          <div className="cv-term-body">
            <div className="cv-prompt">$ whoami</div>
            {nameBlock}
            <Contacts d={d} />
          </div>
          <QR src={qr} label={scan} />
        </header>
        <main className="cv-main">{mainKeys.map(S)}</main>
      </div>
    );

  // Các mẫu một cột: ivy, nordic, spark, editorial, fresh, mosaic, zen
  return (
    <div className={cls} style={style}>
      <header className="cv-header">
        <Photo d={d} show={t.photo} />
        <div className="cv-header-text">
          {nameBlock}
          <Contacts d={d} />
        </div>
        {t.id === "mosaic" && (
          <div className="cv-evstats">
            <div><b>{d.stats.records}</b><span>{lang === "vi" ? "trải nghiệm" : "records"}</span></div>
            <div><b>{d.skills.length}</b><span>{lang === "vi" ? "kỹ năng" : "skills"}</span></div>
            <div><b>{d.stats.verified}</b><span>{lang === "vi" ? "xác nhận" : "verified"}</span></div>
          </div>
        )}
        <QR src={qr} label={scan} />
      </header>
      <main className="cv-main">{mainKeys.map(S)}</main>
    </div>
  );
}

/** Khung xem trước A4 tự co giãn theo bề rộng vùng chứa. */
export function CVPreview({ data, fixedScale, className, shadow = true }: { data: CVData; fixedScale?: number; className?: string; shadow?: boolean }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(fixedScale ?? 0.5);
  const [h, setH] = useState(1123);
  useLayoutEffect(() => {
    if (fixedScale) return;
    if (!outer.current) return;
    const ro = new ResizeObserver((e) => setScale(e[0].contentRect.width / 794));
    ro.observe(outer.current);
    return () => ro.disconnect();
  }, [fixedScale]);
  useLayoutEffect(() => {
    if (!inner.current) return;
    const ro = new ResizeObserver((e) => setH(Math.max(1123, e[0].contentRect.height)));
    ro.observe(inner.current);
    return () => ro.disconnect();
  }, []);
  const s = fixedScale ?? scale;
  return (
    <div ref={outer} className={"cv-preview " + (className || "")} style={{ height: h * s, ...(fixedScale ? { width: 794 * s } : {}) }}>
      <div ref={inner} className={"cv-preview-inner" + (shadow ? " shadow" : "")} style={{ transform: `scale(${s})` }}>
        <CVDocument data={data} />
      </div>
      {h > 1130 && (
        <div className="cv-pagebreak" style={{ top: 1123 * s }}>
          <span>Trang 2</span>
        </div>
      )}
    </div>
  );
}
