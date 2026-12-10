import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowDown, ArrowLeft, ArrowUp, BadgeCheck, Check, CheckCircle2, Copy, Crown, Eye, EyeOff, History, Lock, Palette, Printer, QrCode, RotateCcw, Save, Share2, Sparkles, Trash2, Wand2, XCircle,
} from "lucide-react";
import { cvDataFor, portfolioLinkFor, suggestContent, useMe } from "../../lib/hooks";
import { db, audit, useDB } from "../../lib/db";
import { analyzeCV } from "../../lib/analyze";
import { FRAMEWORKS, getFramework } from "../../lib/frameworks";
import { SECTION_META, typeColor, typeLabel } from "../../lib/cvdata";
import { cvUrl, qrDataUrl, QR_SAFE_LENGTH } from "../../lib/share";
import type { CVCore, CVDoc, CVTheme } from "../../lib/types";
import { addDays, cx, fmtDate, nowISO, uid } from "../../lib/util";
import { CV_COLORS, CV_FONTS, TEMPLATES, getTemplate } from "../../cv/registry";
import { CVPreview } from "../../cv/CVDocument";
import { Field, Modal, Ring, Seg, Switch, useUI } from "../../components/ui";

type Tab = "content" | "design" | "score" | "versions";

export default function CVEditor() {
  const { id } = useParams();
  const stored = useDB((s) => s.cvs.find((c) => c.id === id));
  const { user, profile, activities, skills, evidence, lim } = useMe();
  const cfg = useDB((s) => s.settings.templates);
  const nav = useNavigate();
  const { toast, confirm } = useUI();
  const [cv, setCv] = useState<CVDoc | undefined>(stored);
  const [tab, setTab] = useState<Tab>("content");
  const [saved, setSaved] = useState(true);
  const [sharing, setSharing] = useState(false);
  const first = useRef(true);

  useEffect(() => { if (!cv && stored) setCv(stored); }, [stored, cv]);
  // Tự lưu sau 500ms khi có thay đổi
  useEffect(() => {
    if (!cv) return;
    if (first.current) { first.current = false; return; }
    setSaved(false);
    const t = setTimeout(() => { db.update("cvs", cv.id, { ...cv, updatedAt: nowISO() }); setSaved(true); }, 500);
    return () => clearTimeout(t);
  }, [cv]);

  const data = useMemo(() => (cv ? cvDataFor(cv) : undefined), [cv, profile, activities, skills, evidence]);
  const fw = getFramework(cv?.frameworkId);
  const report = useMemo(() => (data ? analyzeCV(data, fw) : undefined), [data, fw]);

  if (!stored && !cv) {
    return <div className="content"><div className="card card-pad">Không tìm thấy CV. <Link to="/app/cv" className="text-brand semi">Quay lại danh sách</Link></div></div>;
  }
  if (!cv || !data || !report) return <div className="content">Đang tải…</div>;
  if (cv.userId !== user.id) return <div className="content">Bạn không có quyền sửa CV này.</div>;

  const set = (patch: Partial<CVDoc>) => setCv((c) => (c ? { ...c, ...patch } : c));
  const setTheme = (patch: Partial<CVTheme>) => set({ theme: { ...cv.theme, ...patch } });
  const locked = (tid: string) => !!cfg[tid]?.plusOnly && !lim.plus;
  const qrInfo = cv.showQR ? portfolioLinkFor(user.id) : undefined;

  const pickTemplate = (tid: string) => {
    if (locked(tid)) return toast("Mẫu này dành cho gói Plus — nâng cấp để sử dụng.", "error");
    const t = getTemplate(tid);
    set({ templateId: tid, theme: { ...cv.theme, color: t.color, font: t.font, photo: t.photo } });
  };
  const toggleAct = (aid: string) => set({ activityIds: cv.activityIds.includes(aid) ? cv.activityIds.filter((x) => x !== aid) : [...cv.activityIds, aid] });
  const toggleSkill = (sid: string) => set({ skillIds: cv.skillIds.includes(sid) ? cv.skillIds.filter((x) => x !== sid) : [...cv.skillIds, sid] });
  const move = (i: number, d: number) => {
    const arr = [...cv.sections];
    const j = i + d;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    set({ sections: arr });
  };
  const suggest = () => {
    const s = suggestContent(cv.frameworkId, activities, skills);
    set({ activityIds: s.activityIds, skillIds: s.skillIds });
    toast("Đã chọn lại nội dung phù hợp nhất với vị trí");
  };
  const saveVersion = () => {
    if (!lim.versions) return toast("Lưu phiên bản là quyền lợi gói Plus", "error");
    const label = `Phiên bản ${cv.versions.length + 1} · ${fmtDate(nowISO(), "time")}`;
    const { id: _i, userId: _u, createdAt: _c, updatedAt: _up, versions: _v, downloads: _d, seed: _s, ...core } = cv;
    set({ versions: [...cv.versions, { id: uid("v"), at: nowISO(), label, snapshot: structuredClone(core) as CVCore }] });
    toast("Đã lưu phiên bản");
  };
  const restore = async (vid: string) => {
    const v = cv.versions.find((x) => x.id === vid);
    if (!v || !(await confirm({ title: "Khôi phục phiên bản này?", body: "Nội dung hiện tại sẽ được thay bằng bản đã lưu. Bạn nên lưu phiên bản hiện tại trước.", okText: "Khôi phục" }))) return;
    set({ ...structuredClone(v.snapshot) });
    toast("Đã khôi phục " + v.label);
  };
  const exportPdf = () => window.open(`${location.pathname}#/in/cv/${cv.id}?auto=1`, "_blank");

  const scoreColor = report.score >= 80 ? "var(--success)" : report.score >= 55 ? "var(--sun-600)" : "var(--danger)";

  return (
    <div className="editor">
      <aside className="editor-panel">
        <div style={{ padding: "16px 18px 10px" }} className="stack gap-10">
          <div className="row gap-8">
            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => nav("/app/cv")} aria-label="Quay lại"><ArrowLeft /></button>
            <input className="input" style={{ fontWeight: 700 }} value={cv.name} onChange={(e) => set({ name: e.target.value })} />
          </div>
          <div className="row between xs muted">
            <span>{saved ? <><Check size={13} style={{ verticalAlign: -2 }} /> Đã tự lưu</> : "Đang lưu…"}</span>
            <span>Mẫu {getTemplate(cv.templateId).name} · {cv.downloads} lượt tải</span>
          </div>
        </div>
        <div className="tabs">
          {([["content", "Nội dung"], ["design", "Mẫu & màu"], ["score", `Chấm điểm · ${report.score}`], ["versions", "Phiên bản"]] as [Tab, string][]).map(([k, l]) => (
            <button key={k} className={cx("tab", tab === k && "active")} onClick={() => setTab(k)}>{l}</button>
          ))}
        </div>
        <div className="editor-scroll">
          {tab === "content" && (
            <>
              <div className="stack gap-12">
                <Field label="Vị trí ứng tuyển (bộ tiêu chí)">
                  <select className="select" value={cv.frameworkId || ""} onChange={(e) => set({ frameworkId: e.target.value || undefined })}>
                    <option value="">— Chưa chọn —</option>
                    {FRAMEWORKS.map((f) => <option key={f.id} value={f.id}>{f.title}</option>)}
                  </select>
                </Field>
                <Field label="Tiêu đề trên CV"><input className="input" value={cv.headline || ""} onChange={(e) => set({ headline: e.target.value })} placeholder={profile?.headline} /></Field>
                <Field label="Giới thiệu dành riêng cho CV này" hint={cv.summary === undefined ? "Đang dùng giới thiệu từ hồ sơ nền." : undefined}>
                  <textarea className="textarea" rows={4} value={cv.summary ?? profile?.summary ?? ""} onChange={(e) => set({ summary: e.target.value })} />
                  {cv.summary !== undefined && <button className="btn btn-ghost btn-xs" style={{ alignSelf: "flex-start" }} onClick={() => set({ summary: undefined })}><RotateCcw /> Dùng lại bản từ hồ sơ nền</button>}
                </Field>
              </div>

              <div className="stack gap-8">
                <div className="row between">
                  <div className="label">Trải nghiệm ({cv.activityIds.length}/{activities.length})</div>
                  <button className="btn btn-soft btn-xs" onClick={suggest}><Wand2 /> Gợi ý theo vị trí</button>
                </div>
                {activities.length === 0 && <div className="small muted">Chưa có hoạt động. <Link to="/app/hanh-trinh" className="text-brand semi">Thêm vào hành trình</Link></div>}
                {[...activities].sort((a, b) => (b.start || "").localeCompare(a.start || "")).map((a) => {
                  const on = cv.activityIds.includes(a.id);
                  return (
                    <label key={a.id} className={cx("pick-row", on && "on")}>
                      <input type="checkbox" checked={on} onChange={() => toggleAct(a.id)} />
                      <span className="stack grow" style={{ gap: 2, minWidth: 0 }}>
                        <span className="small semi truncate">{a.title}</span>
                        <span className="xs muted"><span style={{ color: typeColor(a.type), fontWeight: 700 }}>{typeLabel(a.type)}</span> · Năm {a.year}{a.evidenceIds.length > 0 && <> · <BadgeCheck size={12} style={{ verticalAlign: -2, color: "var(--success)" }} /> {a.evidenceIds.length}</>}</span>
                      </span>
                    </label>
                  );
                })}
              </div>

              <div className="stack gap-8">
                <div className="label">Kỹ năng ({cv.skillIds.length})</div>
                <div className="row wrap gap-6">
                  {[...skills].sort((a, b) => b.level - a.level).map((s) => (
                    <button key={s.id} className={cx("chip", cv.skillIds.includes(s.id) && "active")} style={{ padding: "5px 11px", fontSize: 13 }} onClick={() => toggleSkill(s.id)}>{s.name}</button>
                  ))}
                </div>
              </div>

              <div className="stack gap-6">
                <div className="label">Thứ tự & hiển thị các mục</div>
                {cv.sections.map((s, i) => (
                  <div key={s.key} className={cx("sec-row", !s.visible && "off")}>
                    <span className="grow small semi">{SECTION_META[s.key][cv.theme.lang]}</span>
                    <button className="btn btn-ghost btn-icon btn-xs" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Lên"><ArrowUp /></button>
                    <button className="btn btn-ghost btn-icon btn-xs" onClick={() => move(i, 1)} disabled={i === cv.sections.length - 1} aria-label="Xuống"><ArrowDown /></button>
                    <button className="btn btn-ghost btn-icon btn-xs" onClick={() => set({ sections: cv.sections.map((x) => (x.key === s.key ? { ...x, visible: !x.visible } : x)) })} aria-label="Ẩn/hiện">{s.visible ? <Eye /> : <EyeOff />}</button>
                  </div>
                ))}
              </div>

              <div className="stack gap-8">
                <Switch checked={cv.showQR} onChange={(v) => set({ showQR: v })} label="In mã QR dẫn tới portfolio minh chứng" />
                {cv.showQR && !qrInfo && <div className="callout sun"><QrCode /><span className="xs">Cần một liên kết portfolio đang hoạt động để tạo mã QR. <Link to="/app/chia-se" className="semi text-brand">Tạo liên kết portfolio</Link></span></div>}
              </div>
            </>
          )}

          {tab === "design" && (
            <>
              <div className="stack gap-8">
                <div className="label">Mẫu CV</div>
                <div className="tpl-pick">
                  {TEMPLATES.filter((t) => cfg[t.id]?.enabled !== false).map((t) => (
                    <button key={t.id} className={cx(cv.templateId === t.id && "on")} onClick={() => pickTemplate(t.id)}>
                      {locked(t.id) && <span className="badge badge-plus lock"><Lock />Plus</span>}
                      <CVPreview data={{ ...data, templateId: t.id, theme: { ...cv.theme, color: t.color, font: t.font, photo: t.photo } }} shadow={false} />
                      <b className="small">{t.name}</b>
                      <span className="xs muted">{t.style}{t.ats ? " · ATS" : ""}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="stack gap-8">
                <div className="label row gap-6"><Palette size={15} /> Màu chủ đạo</div>
                <div className="row wrap gap-8">
                  {CV_COLORS.map((c) => (
                    <button key={c} onClick={() => setTheme({ color: c })} aria-label={c}
                      style={{ width: 30, height: 30, borderRadius: 10, background: c, border: cv.theme.color === c ? "3px solid #fff" : "0", boxShadow: cv.theme.color === c ? `0 0 0 2px ${c}` : "none", cursor: "pointer" }} />
                  ))}
                  <label style={{ width: 30, height: 30, borderRadius: 10, border: "1px dashed var(--line-2)", display: "grid", placeItems: "center", cursor: "pointer", overflow: "hidden", position: "relative" }} title="Màu tùy chỉnh">
                    <span className="xs semi">+</span>
                    <input type="color" value={cv.theme.color} onChange={(e) => setTheme({ color: e.target.value })} style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }} />
                  </label>
                </div>
              </div>
              <Field label="Phông chữ">
                <select className="select" value={cv.theme.font} onChange={(e) => setTheme({ font: e.target.value })} style={{ fontFamily: cv.theme.font }}>
                  {CV_FONTS.map((f) => <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>)}
                </select>
              </Field>
              <div className="form-grid">
                <Field label="Cỡ chữ"><Seg value={cv.theme.size} onChange={(v) => setTheme({ size: v })} options={[{ value: "sm", label: "Nhỏ" }, { value: "md", label: "Vừa" }, { value: "lg", label: "Lớn" }]} /></Field>
                <Field label="Giãn dòng"><Seg value={cv.theme.spacing} onChange={(v) => setTheme({ spacing: v })} options={[{ value: "tight", label: "Gọn" }, { value: "normal", label: "Vừa" }, { value: "airy", label: "Thoáng" }]} /></Field>
              </div>
              <Field label="Ngôn ngữ tiêu đề mục" hint={!lim.bilingual ? "CV tiếng Anh là quyền lợi gói Plus." : "Nội dung bạn tự viết giữ nguyên; tiêu đề mục và nhãn được chuyển ngữ."}>
                <Seg value={cv.theme.lang} onChange={(v) => { if (v === "en" && !lim.bilingual) return toast("CV tiếng Anh dành cho gói Plus", "error"); setTheme({ lang: v }); }} options={[{ value: "vi", label: "Tiếng Việt" }, { value: "en", label: <>English {!lim.bilingual && <Lock size={12} />}</> }]} />
              </Field>
              <Switch checked={cv.theme.photo} onChange={(v) => setTheme({ photo: v })} label="Hiển thị ảnh đại diện" />
              {cv.theme.photo && !profile?.avatar && <div className="xs muted">Bạn chưa có ảnh đại diện — thêm trong <Link to="/app/ho-so" className="text-brand semi">Hồ sơ nền</Link>.</div>}
            </>
          )}

          {tab === "score" && (
            <>
              <div className="score-box row gap-16">
                <Ring value={report.score} size={104} stroke={10} color={scoreColor}><b style={{ fontSize: 26 }}>{report.score}</b><div className="xs muted">/100</div></Ring>
                <div className="stack gap-4">
                  <b>{report.score >= 80 ? "CV rất tốt!" : report.score >= 55 ? "Khá ổn — còn vài điểm cải thiện" : "Cần bổ sung thêm"}</b>
                  <span className="xs muted">Chấm theo 12 tiêu chí minh bạch. Trợ lý chỉ gợi ý — không tự thêm thành tích.</span>
                  <span className="xs">{report.stats.items} trải nghiệm · {report.stats.bullets} ý · {report.stats.words} từ</span>
                </div>
              </div>
              {(["Nội dung", "Minh chứng", "Phù hợp vị trí", "Trình bày"] as const).map((g) => (
                <div key={g}>
                  <div className="label mb-8">{g}</div>
                  {report.checks.filter((c) => c.group === g).map((c) => (
                    <div key={c.id} className="check-row">
                      {c.pass ? <CheckCircle2 color="var(--success)" /> : <XCircle color="var(--danger)" />}
                      <div className="stack" style={{ gap: 2 }}>
                        <span className={c.pass ? "" : "semi"}>{c.label} <span className="xs muted">· {c.weight}đ</span></span>
                        {!c.pass && <span className="xs muted">{c.tip}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
              {fw && (
                <div className="stack gap-8">
                  <div className="label">Từ khóa vị trí “{fw.title}”</div>
                  <div className="row wrap gap-6">
                    {report.keyword.matched.map((k) => <span key={k} className="badge badge-success"><Check />{k}</span>)}
                    {report.keyword.missing.map((k) => <span key={k} className="badge">{k}</span>)}
                  </div>
                  {report.keyword.skillMissing.length > 0 && <div className="xs muted">Kỹ năng vị trí còn thiếu trong CV: {report.keyword.skillMissing.join(", ")}</div>}
                </div>
              )}
            </>
          )}

          {tab === "versions" && (
            <>
              {!lim.versions ? (
                <div className="callout sun"><Crown /><div className="stack gap-6"><b className="small">Lưu & khôi phục phiên bản là quyền lợi Plus</b><span className="xs">Lưu từng bản CV theo đợt ứng tuyển, so sánh và quay lại bất cứ lúc nào.</span><Link to="/app/dich-vu" className="btn btn-sun btn-xs" style={{ alignSelf: "flex-start" }}>Nâng cấp Plus</Link></div></div>
              ) : (
                <button className="btn btn-primary" onClick={saveVersion}><Save /> Lưu phiên bản hiện tại</button>
              )}
              {cv.versions.length === 0 && <div className="small muted">Chưa có phiên bản nào được lưu.</div>}
              {[...cv.versions].reverse().map((v) => (
                <div key={v.id} className="sec-row" style={{ padding: "10px 12px" }}>
                  <History size={16} color="var(--indigo-600)" />
                  <span className="stack grow" style={{ gap: 0 }}><span className="small semi">{v.label}</span><span className="xs muted">Mẫu {getTemplate(v.snapshot.templateId).name} · {v.snapshot.activityIds.length} trải nghiệm</span></span>
                  <button className="btn btn-ghost btn-xs" onClick={() => restore(v.id)} disabled={!lim.versions}><RotateCcw /> Khôi phục</button>
                  <button className="btn btn-ghost btn-icon btn-xs" onClick={() => set({ versions: cv.versions.filter((x) => x.id !== v.id) })} aria-label="Xóa"><Trash2 /></button>
                </div>
              ))}
            </>
          )}
        </div>
      </aside>

      <section className="editor-stage">
        <div className="stage-inner">
          <div className="editor-bar">
            <span className="badge" style={{ background: "#fff" }}><Sparkles /> Điểm CV: <b style={{ color: scoreColor }}>{report.score}</b></span>
            <span className="badge" style={{ background: "#fff" }}>{data.stats.records} trải nghiệm · {data.stats.evidence} minh chứng · {data.stats.verified} xác nhận</span>
            <span className="grow" />
            <button className="btn btn-outline btn-sm" onClick={() => setSharing(true)}><Share2 /> Chia sẻ</button>
            <button className="btn btn-primary btn-sm" onClick={exportPdf}><Printer /> Xuất PDF</button>
          </div>
          <CVPreview data={data} />
          <p className="xs muted center mt-16">Bản xem trước khổ A4. Nội dung vượt 1 trang sẽ tự sang trang 2 khi xuất PDF.</p>
        </div>
      </section>
      {sharing && <ShareCV cv={cv} onClose={() => setSharing(false)} />}
    </div>
  );
}

function ShareCV({ cv, onClose }: { cv: CVDoc; onClose: () => void }) {
  const { user } = useMe();
  const { toast } = useUI();
  const [days, setDays] = useState("30");
  const [label, setLabel] = useState(`CV ${cv.targetRole || cv.name}`);
  const [url, setUrl] = useState("");
  const [qr, setQr] = useState("");
  const create = async () => {
    const share = { id: uid("sh"), userId: user.id, kind: "cv" as const, refId: cv.id, label, createdAt: nowISO(), expiresAt: days === "0" ? undefined : addDays(nowISO(), Number(days)), revoked: false, views: 0 };
    db.insert("shares", share);
    const data = cvDataFor(cv)!;
    const u = cvUrl({ v: 1, sid: share.id, exp: share.expiresAt, data: { ...data, photo: undefined } });
    setUrl(u);
    if (u.length <= QR_SAFE_LENGTH) setQr(await qrDataUrl(u));
    audit("Tạo liên kết chia sẻ CV", cv.name);
  };
  const copy = async () => { await navigator.clipboard.writeText(url).catch(() => {}); toast("Đã sao chép liên kết"); };
  return (
    <Modal open onClose={onClose} title="Chia sẻ CV qua liên kết" sub="Người nhận xem CV trực tuyến, không cần tài khoản."
      footer={url ? <><button className="btn btn-ghost" onClick={onClose}>Đóng</button><button className="btn btn-primary" onClick={copy}><Copy /> Sao chép liên kết</button></> : <><button className="btn btn-ghost" onClick={onClose}>Hủy</button><button className="btn btn-primary" onClick={create}><Share2 /> Tạo liên kết</button></>}>
      {!url ? (
        <div className="stack gap-14">
          <Field label="Tên gợi nhớ"><input className="input" value={label} onChange={(e) => setLabel(e.target.value)} /></Field>
          <Field label="Thời hạn">
            <select className="select" value={days} onChange={(e) => setDays(e.target.value)}>
              <option value="7">7 ngày</option><option value="30">30 ngày</option><option value="90">90 ngày</option><option value="0">Không giới hạn</option>
            </select>
          </Field>
          <div className="callout"><Eye /><span className="small">Liên kết chứa bản chụp CV tại thời điểm tạo (không kèm ảnh đại diện). Bạn có thể thu hồi trong mục <b>Chia sẻ & Portfolio</b>.</span></div>
        </div>
      ) : (
        <div className="stack gap-14" style={{ alignItems: "center" }}>
          {qr ? <div className="qr-box"><img src={qr} alt="Mã QR" /></div> : <div className="small muted">Liên kết dài nên không tạo mã QR — hãy dùng mã QR portfolio.</div>}
          <input className="input" readOnly value={url} onFocus={(e) => e.target.select()} />
          <div className="row gap-8">
            <a className="btn btn-outline btn-sm" href={url} target="_blank" rel="noreferrer"><Eye /> Xem thử</a>
            {qr && <a className="btn btn-outline btn-sm" href={qr} download={`qr-${cv.id}.png`}><QrCode /> Tải mã QR</a>}
          </div>
        </div>
      )}
    </Modal>
  );
}
