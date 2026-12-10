import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  BadgeCheck, Copy, Eye, EyeOff, History, Link2, MoreHorizontal, Paperclip, Pencil, Pin, Plus, Route, Search, Sparkles, Trash2,
} from "lucide-react";
import { useMe } from "../../lib/hooks";
import { db, audit } from "../../lib/db";
import { ACTIVITY_TYPES, typeColor, typeLabel } from "../../lib/cvdata";
import { activityQuality } from "../../lib/analyze";
import { ACTION_VERBS } from "../../lib/frameworks";
import type { Activity, ActivityType } from "../../lib/types";
import { cx, fmtDate, monthRange, normalize, nowISO, uid } from "../../lib/util";
import { Dropdown, Empty, Field, Modal, PageHead, Seg, useUI } from "../../components/ui";

const YEAR_NAMES = ["Khởi tạo", "Tích lũy", "Phát triển", "Ứng tuyển", "Sau tốt nghiệp"];
const qualColor = (s: number) => (s >= 80 ? "var(--success)" : s >= 50 ? "var(--sun-600)" : "var(--danger)");

export default function Timeline() {
  const { activities, evidence, profile } = useMe();
  const [params, setParams] = useSearchParams();
  const { toast, confirm } = useUI();
  const [q, setQ] = useState(params.get("q") || "");
  const [year, setYear] = useState<string>(params.get("nam") || "all");
  const [type, setType] = useState<string>("all");
  const [missing, setMissing] = useState(false);
  const [editing, setEditing] = useState<Activity | "new" | null>(null);
  const [history, setHistory] = useState<Activity | null>(null);

  useEffect(() => {
    const id = params.get("id");
    if (id) {
      const a = activities.find((x) => x.id === id);
      if (a) setEditing(a);
    }
    if (params.get("q") !== null) setQ(params.get("q") || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const filtered = useMemo(() => {
    const nq = normalize(q.trim());
    return activities
      .filter((a) => year === "all" || String(a.year) === year)
      .filter((a) => type === "all" || a.type === type)
      .filter((a) => !missing || a.evidenceIds.length === 0)
      .filter((a) => !nq || normalize([a.title, a.org, a.role, a.contribution, a.outcome, a.skills.join(" ")].join(" ")).includes(nq))
      .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || (b.start || "").localeCompare(a.start || ""));
  }, [activities, q, year, type, missing]);

  const groups = [5, 4, 3, 2, 1].map((y) => ({ y, items: filtered.filter((a) => a.year === y) })).filter((g) => g.items.length);
  const avgQ = activities.length ? Math.round(activities.reduce((s, a) => s + activityQuality(a).score, 0) / activities.length) : 0;

  const del = async (a: Activity) => {
    if (!(await confirm({ title: "Xóa hoạt động này?", body: `“${a.title}” sẽ bị xóa khỏi dòng thời gian và các CV đang dùng. Minh chứng gắn kèm vẫn được giữ trong kho.`, okText: "Xóa", danger: true }))) return;
    db.remove("activities", a.id);
    db.all("cvs").filter((c) => c.activityIds.includes(a.id)).forEach((c) => db.update("cvs", c.id, { activityIds: c.activityIds.filter((x) => x !== a.id) }));
    audit("Xóa hoạt động", a.title);
    toast("Đã xóa hoạt động");
  };
  const dup = (a: Activity) => {
    const n: Activity = { ...a, id: uid("ac"), title: a.title + " (bản sao)", createdAt: nowISO(), updatedAt: nowISO(), revisions: [{ at: nowISO(), note: "Tạo từ bản sao" }], pinned: false, seed: undefined };
    db.insert("activities", n);
    toast("Đã nhân bản hoạt động");
  };

  return (
    <div className="content">
      <PageHead
        eyebrow={<><Route size={14} /> Hồ sơ của tôi</>}
        title="Hành trình 4 năm"
        sub="Ghi lại học tập, dự án, hoạt động và thực tập theo từng năm — mỗi bản ghi theo khung Bối cảnh · Vai trò · Đóng góp · Kết quả."
        actions={<button className="btn btn-primary" onClick={() => setEditing("new")}><Plus /> Thêm hoạt động</button>}
      />

      <div className="row gap-12 wrap mb-16">
        <div className="mini-stat"><b>{activities.length}</b><span>Tổng bản ghi</span></div>
        {[1, 2, 3, 4].map((y) => (
          <div key={y} className="mini-stat"><b>{activities.filter((a) => a.year === y).length}</b><span>Năm {y} · {YEAR_NAMES[y - 1]}</span></div>
        ))}
        <div className="mini-stat"><b style={{ color: qualColor(avgQ) }}>{avgQ}<span className="xs muted">/100</span></b><span>Chất lượng TB</span></div>
      </div>

      <div className="card mb-24">
        <div className="filters" style={{ borderBottom: 0 }}>
          <div className="input-icon" style={{ flex: "1 1 240px" }}>
            <Search />
            <input className="input" placeholder="Tìm theo tên, đơn vị, kỹ năng…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Seg value={year} onChange={(v) => { setYear(v); setParams(v === "all" ? {} : { nam: v }); }} options={[{ value: "all", label: "Tất cả" }, ...[1, 2, 3, 4].map((y) => ({ value: String(y), label: `Năm ${y}` }))]} />
          <select className="select" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">Mọi loại hoạt động</option>
            {ACTIVITY_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
          <label className="check small"><input type="checkbox" checked={missing} onChange={(e) => setMissing(e.target.checked)} /> Chỉ hiện bản ghi thiếu minh chứng</label>
        </div>
      </div>

      {activities.length === 0 ? (
        <div className="card">
          <Empty icon={<Route />} title="Dòng thời gian đang trống" text="Bắt đầu bằng một môn học có bài thực hành, một hoạt động câu lạc bộ hay đồ án nhóm gần nhất." action={<button className="btn btn-primary" onClick={() => setEditing("new")}><Plus /> Ghi hoạt động đầu tiên</button>} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card"><Empty icon={<Search />} title="Không có kết quả phù hợp" text="Thử đổi bộ lọc hoặc từ khóa tìm kiếm." /></div>
      ) : (
        <div className="tl">
          {groups.map((g) => (
            <div key={g.y}>
              <div className="tl-year">
                <h3>Năm {g.y} — {YEAR_NAMES[g.y - 1]}</h3>
                <span className="badge">{g.items.length} bản ghi</span>
                {profile?.currentYear === g.y && <span className="badge badge-brand">Năm hiện tại</span>}
              </div>
              {g.items.map((a) => {
                const ql = activityQuality(a);
                const evs = evidence.filter((e) => a.evidenceIds.includes(e.id));
                return (
                  <div key={a.id} className="tl-item" style={{ ["--tc" as any]: typeColor(a.type) }}>
                    <div className="act-card">
                      <div className="row between gap-12" style={{ alignItems: "flex-start" }}>
                        <div className="stack gap-6" style={{ minWidth: 0 }}>
                          <div className="row gap-8 wrap">
                            <span className="act-type" style={{ background: typeColor(a.type) + "18", color: typeColor(a.type) }}>{typeLabel(a.type)}</span>
                            {a.pinned && <span className="badge badge-sun"><Pin />Ghim</span>}
                            {a.visibility === "portfolio" ? <span className="badge badge-info"><Eye />Hiện trên portfolio</span> : <span className="badge"><EyeOff />Riêng tư</span>}
                            <span className="xs muted">HK{a.semester === 3 ? " hè" : a.semester} · {monthRange(a.start, a.end)}</span>
                          </div>
                          <h4 style={{ fontSize: 17 }}>{a.title}</h4>
                          <div className="small muted">{a.org}{a.role && <> · <b style={{ color: "var(--ink-3)" }}>{a.role}</b></>}</div>
                        </div>
                        <div className="row gap-6">
                          <div className="qual hide-sm" title={ql.tips.join("\n")} style={{ color: qualColor(ql.score) }}>
                            <span className="bar"><span style={{ width: ql.score + "%", background: qualColor(ql.score) }} /></span>{ql.score}
                          </div>
                          <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setEditing(a)} aria-label="Sửa"><Pencil /></button>
                          <Dropdown trigger={() => <button className="btn btn-ghost btn-icon btn-sm" aria-label="Thêm"><MoreHorizontal /></button>}>
                            {(close) => (
                              <>
                                <button className="menu-item" onClick={() => { close(); db.update("activities", a.id, { pinned: !a.pinned }); }}><Pin /> {a.pinned ? "Bỏ ghim" : "Ghim lên đầu"}</button>
                                <button className="menu-item" onClick={() => { close(); db.update("activities", a.id, { visibility: a.visibility === "portfolio" ? "private" : "portfolio" }); toast(a.visibility === "portfolio" ? "Đã chuyển sang riêng tư" : "Đã cho phép hiển thị trên portfolio"); }}>
                                  {a.visibility === "portfolio" ? <EyeOff /> : <Eye />} {a.visibility === "portfolio" ? "Ẩn khỏi portfolio" : "Hiện trên portfolio"}
                                </button>
                                <button className="menu-item" onClick={() => { close(); dup(a); }}><Copy /> Nhân bản</button>
                                <button className="menu-item" onClick={() => { close(); setHistory(a); }}><History /> Lịch sử chỉnh sửa ({a.revisions.length})</button>
                                <div className="menu-sep" />
                                <button className="menu-item danger" onClick={() => { close(); del(a); }}><Trash2 /> Xóa</button>
                              </>
                            )}
                          </Dropdown>
                        </div>
                      </div>
                      <div className="act-grid">
                        <div><div className="k">Bối cảnh</div>{a.context || <span className="muted">—</span>}</div>
                        <div><div className="k">Đóng góp</div>{a.contribution || <span className="muted">—</span>}</div>
                        <div><div className="k">Kết quả</div>{a.outcome || <span className="muted">—</span>}</div>
                      </div>
                      <div className="row gap-8 wrap mt-12">
                        {a.skills.map((s) => <span key={s} className="tag">{s}</span>)}
                        <span className="grow" />
                        {a.link && <a className="btn btn-ghost btn-xs" href={a.link} target="_blank" rel="noreferrer"><Link2 /> Liên kết</a>}
                        {evs.length > 0 ? (
                          <span className="badge badge-success"><BadgeCheck />{evs.length} minh chứng{evs.some((e) => e.status === "verified") && " · có xác nhận"}</span>
                        ) : (
                          <button className="btn btn-soft btn-xs" onClick={() => setEditing(a)}><Paperclip /> Gắn minh chứng</button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {editing && <ActivityForm activity={editing === "new" ? undefined : editing} onClose={() => { setEditing(null); if (params.get("id")) setParams({}); }} />}
      <Modal open={!!history} onClose={() => setHistory(null)} title="Lịch sử chỉnh sửa" sub={history?.title}>
        <div className="stack gap-10">
          <div className="small muted">Tạo lúc {fmtDate(history?.createdAt, "time")}</div>
          {[...(history?.revisions || [])].reverse().map((r, i) => (
            <div key={i} className="row gap-10 small" style={{ padding: "8px 0", borderBottom: "1px dashed var(--line)" }}>
              <History size={15} color="var(--indigo-600)" />
              <span className="grow">{r.note}</span>
              <span className="muted xs nowrap">{fmtDate(r.at, "time")}</span>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}

const blank = (year: number): Partial<Activity> => ({
  title: "", type: "project", org: "", start: new Date().toISOString().slice(0, 7), end: "", year: year as Activity["year"], semester: 1,
  role: "", context: "", contribution: "", outcome: "", skills: [], link: "", evidenceIds: [], visibility: "portfolio",
});

/** Biểu mẫu thêm / sửa hoạt động — dùng chung cho Bảng điều khiển và Dòng thời gian. */
export function ActivityForm({ activity, onClose }: { activity?: Activity; onClose: () => void }) {
  const { user, evidence, profile } = useMe();
  const { toast } = useUI();
  const [f, setF] = useState<Partial<Activity>>(() => (activity ? { ...activity } : blank(profile?.currentYear ?? 1)));
  const [skillText, setSkillText] = useState((activity?.skills || []).join(", "));
  const [err, setErr] = useState("");
  const set = <K extends keyof Activity>(k: K, v: Activity[K]) => setF((x) => ({ ...x, [k]: v }));
  const ql = activityQuality({ ...f, evidenceIds: f.evidenceIds });

  const save = () => {
    if (!f.title?.trim()) return setErr("Vui lòng nhập tên hoạt động.");
    if (!f.org?.trim()) return setErr("Vui lòng nhập đơn vị / nơi thực hiện.");
    const skills = skillText.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 12);
    const now = nowISO();
    if (activity) {
      db.update("activities", activity.id, { ...(f as Activity), skills, end: f.end || undefined, updatedAt: now, revisions: [...activity.revisions, { at: now, note: "Cập nhật nội dung bản ghi" }] });
      audit("Cập nhật hoạt động", f.title);
      toast("Đã lưu thay đổi");
    } else {
      const a: Activity = {
        ...(f as Activity), id: uid("ac"), userId: user.id, skills, end: f.end || undefined, createdAt: now, updatedAt: now,
        revisions: [{ at: now, note: "Tạo bản ghi" }],
      };
      db.insert("activities", a);
      // liên kết ngược minh chứng → hoạt động
      a.evidenceIds.forEach((id) => db.update("evidence", id, { activityId: a.id }));
      audit("Thêm hoạt động", a.title);
      toast("Đã thêm vào hành trình");
    }
    onClose();
  };

  const addVerb = (v: string) => set("contribution", (f.contribution ? f.contribution.trimEnd() + "\n" : "") + v + " ");

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={activity ? "Sửa hoạt động" : "Ghi hoạt động mới"}
      sub="Ghi đúng những gì bạn đã làm — CareerID chỉ gợi ý cách trình bày, không tự thêm thành tích."
      footer={
        <>
          <div className="qual grow" style={{ color: qualColor(ql.score) }}>
            <span className="bar" style={{ width: 120 }}><span style={{ width: ql.score + "%", background: qualColor(ql.score) }} /></span>
            Chất lượng bản ghi: {ql.score}/100
          </div>
          <button className="btn btn-ghost" onClick={onClose}>Hủy</button>
          <button className="btn btn-primary" onClick={save}>{activity ? "Lưu thay đổi" : "Thêm vào hành trình"}</button>
        </>
      }
    >
      <div className="stack gap-16">
        {err && <div className="callout danger">{err}</div>}
        <div className="form-sec">Thông tin chung</div>
        <div className="form-grid">
          <Field label="Tên hoạt động *" className="span-2">
            <input className="input" value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="VD: Đồ án Website quản lý thư viện" autoFocus />
          </Field>
          <Field label="Loại hoạt động">
            <select className="select" value={f.type} onChange={(e) => set("type", e.target.value as ActivityType)}>
              {ACTIVITY_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </Field>
          <Field label="Đơn vị / nơi thực hiện *">
            <input className="input" value={f.org} onChange={(e) => set("org", e.target.value)} placeholder="VD: Khoa CNTT – ĐH Nghệ An" />
          </Field>
          <Field label="Bắt đầu">
            <input className="input" type="month" value={f.start} onChange={(e) => set("start", e.target.value)} />
          </Field>
          <Field label="Kết thúc" hint="Để trống nếu đang diễn ra">
            <input className="input" type="month" value={f.end || ""} onChange={(e) => set("end", e.target.value)} />
          </Field>
          <Field label="Năm học">
            <select className="select" value={f.year} onChange={(e) => set("year", Number(e.target.value) as Activity["year"])}>
              {[1, 2, 3, 4, 5].map((y) => <option key={y} value={y}>Năm {y}{y === 5 ? " (sau tốt nghiệp)" : ""}</option>)}
            </select>
          </Field>
          <Field label="Học kỳ">
            <select className="select" value={f.semester} onChange={(e) => set("semester", Number(e.target.value) as Activity["semester"])}>
              <option value={1}>Học kỳ 1</option><option value={2}>Học kỳ 2</option><option value={3}>Học kỳ hè</option>
            </select>
          </Field>
        </div>

        <div className="form-sec">Bối cảnh · Vai trò · Đóng góp · Kết quả</div>
        <Field label="Bối cảnh" hint="Hoạt động diễn ra ở đâu, nhằm mục đích gì, quy mô thế nào?">
          <textarea className="textarea" rows={2} value={f.context} onChange={(e) => set("context", e.target.value)} placeholder="VD: Đồ án nhóm 4 người của học phần Lập trình Web, xây dựng hệ thống mượn – trả sách." />
        </Field>
        <Field label="Vai trò của bạn">
          <input className="input" value={f.role} onChange={(e) => set("role", e.target.value)} placeholder="VD: Phụ trách giao diện và kiểm thử" />
        </Field>
        <Field label="Đóng góp cá nhân" hint="Mỗi ý một dòng, bắt đầu bằng động từ hành động.">
          <textarea className="textarea" rows={4} value={f.contribution} onChange={(e) => set("contribution", e.target.value)} placeholder={"Thiết kế 6 màn hình chính…\nKiểm thử dữ liệu nhập…"} />
          <div className="verb-chips mt-4">
            {ACTION_VERBS.slice(0, 14).map((v) => <button type="button" key={v} onClick={() => addVerb(v)}>+ {v}</button>)}
          </div>
        </Field>
        <Field label="Kết quả" hint="Có số liệu càng tốt: số người, %, điểm, sản phẩm…">
          <textarea className="textarea" rows={2} value={f.outcome} onChange={(e) => set("outcome", e.target.value)} placeholder="VD: Đạt 9,0 điểm bảo vệ; sửa 18 lỗi trước hạn." />
        </Field>

        <div className="form-sec">Kỹ năng & minh chứng</div>
        <div className="form-grid">
          <Field label="Kỹ năng thể hiện" hint="Ngăn cách bằng dấu phẩy" className="span-2">
            <input className="input" value={skillText} onChange={(e) => setSkillText(e.target.value)} placeholder="React, Làm việc nhóm, Kiểm thử" />
          </Field>
          <Field label="Liên kết sản phẩm (nếu có)">
            <input className="input" value={f.link || ""} onChange={(e) => set("link", e.target.value)} placeholder="https://…" />
          </Field>
          <Field label="Hiển thị">
            <select className="select" value={f.visibility} onChange={(e) => set("visibility", e.target.value as Activity["visibility"])}>
              <option value="portfolio">Cho phép hiện trên portfolio</option>
              <option value="private">Chỉ mình tôi</option>
            </select>
          </Field>
        </div>
        <Field label={`Gắn minh chứng từ kho (${f.evidenceIds?.length || 0} đã chọn)`}>
          {evidence.length === 0 ? (
            <div className="small muted">Kho minh chứng đang trống — bạn có thể tải tệp lên ở mục Kho minh chứng rồi gắn sau.</div>
          ) : (
            <div className="stack gap-6" style={{ maxHeight: 180, overflowY: "auto" }}>
              {evidence.map((e) => {
                const on = f.evidenceIds?.includes(e.id);
                return (
                  <label key={e.id} className={cx("pick-row", on && "on")}>
                    <input type="checkbox" checked={!!on} onChange={() => set("evidenceIds", on ? f.evidenceIds!.filter((x) => x !== e.id) : [...(f.evidenceIds || []), e.id])} />
                    <span className="grow small semi">{e.title}</span>
                    {e.status === "verified" && <span className="badge badge-success"><BadgeCheck />Đã xác nhận</span>}
                  </label>
                );
              })}
            </div>
          )}
        </Field>
        {ql.tips.length > 0 && (
          <div className="callout sun">
            <Sparkles />
            <div className="stack gap-4">
              <b className="small">Gợi ý để bản ghi thuyết phục hơn</b>
              {ql.tips.slice(0, 4).map((t) => <span key={t} className="small">• {t}</span>)}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
