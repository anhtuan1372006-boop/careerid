import { useEffect, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, BadgeCheck, Ban, Clock, FileCheck2, Globe, Link2, Mail, Paperclip, Printer, ShieldCheck, Sparkles } from "lucide-react";
import { db } from "../../lib/db";
import { decode, type CVPayload, type PortfolioPayload } from "../../lib/share";
import { typeColor, typeLabel } from "../../lib/cvdata";
import type { ActivityType } from "../../lib/types";
import { fmtDate, nowISO } from "../../lib/util";
import { Avatar, GithubIcon, LinkedinIcon, Logo } from "../../components/ui";
import { CVDocument, CVPreview } from "../../cv/CVDocument";

const EV = { self: { l: "Tự khai", c: "badge" }, attached: { l: "Có tệp/liên kết", c: "badge badge-info" }, verified: { l: "Được xác nhận", c: "badge badge-success" } } as Record<string, { l: string; c: string }>;

function Gone({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="gone">
      <div className="card card-pad stack gap-14" style={{ maxWidth: 460, alignItems: "center", textAlign: "center", padding: 40 }}>
        <Logo size={30} />
        <span className="stat-ico ico-coral" style={{ width: 56, height: 56 }}>{icon}</span>
        <h2 style={{ fontSize: 22 }}>{title}</h2>
        <p className="muted small">{text}</p>
        <Link to="/" className="btn btn-primary btn-sm">Về trang CareerID</Link>
      </div>
    </div>
  );
}

/** Kiểm tra hạn dùng & thu hồi; ghi nhận lượt xem nếu liên kết thuộc thiết bị này. */
function useShareCheck(sid?: string, exp?: string) {
  const local = sid ? db.s.shares.find((s) => s.id === sid) : undefined;
  useEffect(() => {
    if (!local || local.revoked) return;
    const k = "careerid.view." + sid;
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, "1");
    db.update("shares", local.id, { views: local.views + 1, lastViewAt: nowISO() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sid]);
  if (exp && new Date(exp) < new Date()) return "expired" as const;
  if (local?.revoked) return "revoked" as const;
  return "ok" as const;
}

const Bar = ({ right }: { right?: ReactNode }) => (
  <div style={{ background: "#fff", borderBottom: "1px solid var(--line)" }} className="no-print">
    <div className="container row between" style={{ height: 64 }}>
      <Link to="/"><Logo size={28} /></Link>
      <div className="row gap-8">{right}<Link to="/dang-ky" className="btn btn-primary btn-sm hide-sm">Tạo hồ sơ của bạn <ArrowRight /></Link></div>
    </div>
  </div>
);

export default function PublicPortfolio() {
  const { data } = useParams();
  const p = data ? decode<PortfolioPayload>(data) : null;
  const state = useShareCheck(p?.sid, p?.exp);
  useEffect(() => { if (p) document.title = `${p.name} — Portfolio CareerID`; }, [p?.name]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!p || p.v !== 1) return <Gone icon={<Link2 />} title="Liên kết không hợp lệ" text="Liên kết có thể bị cắt ngắn khi sao chép. Hãy đề nghị chủ hồ sơ gửi lại liên kết đầy đủ." />;
  if (state === "expired") return <Gone icon={<Clock />} title="Liên kết đã hết hạn" text={`Liên kết này hết hạn vào ${fmtDate(p.exp, "long")}. Chủ hồ sơ có thể tạo liên kết mới.`} />;
  if (state === "revoked") return <Gone icon={<Ban />} title="Hồ sơ không còn được chia sẻ" text="Chủ hồ sơ đã thu hồi liên kết này." />;
  const contactIcon = (k: string) => (k === "email" ? <Mail size={15} /> : k === "github" ? <GithubIcon size={15} /> : k === "linkedin" ? <LinkedinIcon size={15} /> : <Globe size={15} />);

  return (
    <div style={{ background: "var(--bg-soft)", minHeight: "100vh" }}>
      <Bar />
      <section className="pf-hero">
        <div className="container row gap-24 wrap" style={{ alignItems: "center" }}>
          <Avatar name={p.name} size={104} style={{ fontSize: 34, boxShadow: "0 0 0 6px rgba(255,255,255,.14)" }} />
          <div className="stack gap-8 grow">
            <span className="xs semi" style={{ letterSpacing: ".14em", color: "var(--sun)" }}>HỒ SƠ NGHỀ NGHIỆP · CAREERID</span>
            <h1 style={{ fontSize: "clamp(30px,4vw,44px)", letterSpacing: "-0.035em" }}>{p.name}</h1>
            <div style={{ fontSize: 17, opacity: 0.88 }}>{p.headline}</div>
            <div className="small" style={{ opacity: 0.72 }}>{p.school} · {p.major} · {p.year <= 4 ? `Sinh viên năm ${p.year}` : "Đã tốt nghiệp"}</div>
            <div className="row gap-8 wrap mt-8">
              {p.contacts.map((c) => (
                <a key={c.k + c.v} href={c.k === "email" ? `mailto:${c.v}` : c.v.startsWith("http") ? c.v : `https://${c.v}`} target="_blank" rel="noreferrer" className="btn btn-glass btn-xs">{contactIcon(c.k)} {c.v}</a>
              ))}
            </div>
          </div>
          <div className="grid-2" style={{ gap: 10, minWidth: 260 }}>
            {[["Bản ghi hành trình", p.stats.records], ["Minh chứng", p.stats.evidence], ["Được xác nhận", p.stats.verified], ["Năm học có dữ liệu", p.stats.years]].map(([l, v]) => (
              <div key={l as string} style={{ padding: "12px 14px", borderRadius: 14, background: "rgba(255,255,255,.1)", border: "1px solid rgba(255,255,255,.14)" }}>
                <div style={{ fontSize: 24, fontWeight: 800 }}>{v}</div><div className="xs" style={{ opacity: 0.75 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className="container pf-card" style={{ paddingBottom: 60 }}>
        <div className="grid-2" style={{ gridTemplateColumns: "minmax(0,1.7fr) minmax(0,1fr)", alignItems: "start" }}>
          <div className="card card-pad stack gap-16">
            {p.summary && <div><div className="eyebrow mb-8">Giới thiệu</div><p style={{ lineHeight: 1.75 }}>{p.summary}</p></div>}
            {p.goal && <div className="callout"><Sparkles /><span><b>Mục tiêu nghề nghiệp:</b> {p.goal}</span></div>}
            <div>
              <div className="eyebrow mb-8">Hành trình & minh chứng</div>
              {p.items.length === 0 && <p className="small muted">Chủ hồ sơ chưa chọn hoạt động nào để hiển thị.</p>}
              {p.items.map((it, i) => (
                <div key={i} className="pf-item">
                  <div className="small muted semi">{it.p}</div>
                  <div className="stack gap-6">
                    <span className="act-type" style={{ background: typeColor(it.ty as ActivityType) + "18", color: typeColor(it.ty as ActivityType), alignSelf: "flex-start" }}>{typeLabel(it.ty as ActivityType)}</span>
                    <b style={{ fontSize: 16.5 }}>{it.t}</b>
                    <div className="small muted">{it.o}{it.r && <> · <b style={{ color: "var(--ink-3)" }}>{it.r}</b></>}</div>
                    {it.c && <p className="small" style={{ whiteSpace: "pre-wrap" }}>{it.c}</p>}
                    {it.out && <p className="small"><b>Kết quả:</b> {it.out}</p>}
                    <div className="row gap-6 wrap">
                      {it.sk.map((s) => <span key={s} className="tag">{s}</span>)}
                      {it.l && <a href={it.l} target="_blank" rel="noreferrer" className="btn btn-ghost btn-xs"><Link2 /> Sản phẩm</a>}
                    </div>
                    {it.ev.length > 0 && (
                      <div className="row gap-6 wrap">
                        {it.ev.map((e, j) => (
                          <span key={j} className={EV[e.s]?.c || "badge"} title={EV[e.s]?.l}>
                            {e.s === "verified" ? <BadgeCheck /> : <Paperclip />}
                            {e.u ? <a href={e.u} target="_blank" rel="noreferrer">{e.t}</a> : e.t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="stack gap-16">
            {p.skills.length > 0 && (
              <div className="card card-pad stack gap-10">
                <div className="eyebrow">Kỹ năng</div>
                {p.skills.map((s) => <div key={s.n} className="pf-skill"><span>{s.n}</span><span className="b"><span style={{ width: s.l * 20 + "%" }} /></span></div>)}
                <span className="xs muted">Mức độ do chủ hồ sơ tự đánh giá (1–5).</span>
              </div>
            )}
            <div className="card card-pad stack gap-10">
              <div className="eyebrow"><ShieldCheck size={14} /> Cách đọc minh chứng</div>
              <div className="row gap-8 small"><span className="badge">Tự khai</span> Chủ hồ sơ tự kê khai</div>
              <div className="row gap-8 small"><span className="badge badge-info">Có tệp/liên kết</span> Có tệp hoặc liên kết đính kèm</div>
              <div className="row gap-8 small"><span className="badge badge-success">Được xác nhận</span> Đơn vị tổ chức đã xác nhận</div>
            </div>
            <div className="card card-pad stack gap-8 small muted">
              <span className="row gap-6"><FileCheck2 size={15} /> Ảnh chụp hồ sơ lúc {fmtDate(p.at, "time")}</span>
              {p.exp && <span className="row gap-6"><Clock size={15} /> Liên kết có hiệu lực đến {fmtDate(p.exp, "long")}</span>}
              <span>Nội dung do chủ hồ sơ cung cấp và chịu trách nhiệm. CareerID không tự thêm thành tích.</span>
            </div>
            <Link to="/dang-ky" className="btn btn-primary"><Sparkles /> Tạo portfolio minh chứng của bạn</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PublicCV() {
  const { data } = useParams();
  const p = data ? decode<CVPayload>(data) : null;
  const state = useShareCheck(p?.sid, p?.exp);
  useEffect(() => { if (p) document.title = `CV ${p.data.name}`; }, [p?.data.name]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!p || p.v !== 1 || !p.data) return <Gone icon={<Link2 />} title="Liên kết không hợp lệ" text="Liên kết có thể bị cắt ngắn khi sao chép. Hãy đề nghị người gửi chia sẻ lại." />;
  if (state === "expired") return <Gone icon={<Clock />} title="Liên kết đã hết hạn" text={`Liên kết CV hết hạn vào ${fmtDate(p.exp, "long")}.`} />;
  if (state === "revoked") return <Gone icon={<Ban />} title="CV không còn được chia sẻ" text="Người gửi đã thu hồi liên kết này." />;
  return (
    <div style={{ background: "#eeedf6", minHeight: "100vh" }}>
      <Bar right={<button className="btn btn-outline btn-sm" onClick={() => window.print()}><Printer /> In / PDF</button>} />
      <div className="container screen-only" style={{ maxWidth: 860, padding: "28px 16px 60px" }}>
        <CVPreview data={p.data} />
        <p className="xs muted center mt-16">CV được chia sẻ qua CareerID{p.exp ? ` · hiệu lực đến ${fmtDate(p.exp, "long")}` : ""}. Nội dung do chủ hồ sơ cung cấp.</p>
      </div>
      <div className="print-only"><CVDocument data={p.data} /></div>
    </div>
  );
}
