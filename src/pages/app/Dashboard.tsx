import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight, BadgeCheck, CalendarClock, CheckCircle2, ChevronRight, Eye, FileText, FolderLock, Lightbulb, Plus, Route, Sparkles, Target, X,
} from "lucide-react";
import { useMe } from "../../lib/hooks";
import { profileCompletion } from "../../lib/analyze";
import { getFramework } from "../../lib/frameworks";
import { typeColor, typeLabel } from "../../lib/cvdata";
import { currentSemester, fmtDate, shortName, timeAgo } from "../../lib/util";
import { Ring } from "../../components/ui";
import { ActivityForm } from "./Timeline";

const YEAR_NAMES = ["Khởi tạo", "Tích lũy", "Phát triển", "Ứng tuyển", "Sau tốt nghiệp"];

export default function Dashboard() {
  const { user, profile, activities, evidence, skills, cvs, shares } = useMe();
  const [params, setParams] = useSearchParams();
  const nav = useNavigate();
  const [adding, setAdding] = useState(false);
  const comp = profileCompletion(profile, activities, evidence, skills);
  const sem = currentSemester();
  const thisSem = activities.filter((a) => (a.updatedAt || "") >= new Date(sem.from + "-01").toISOString());
  const recent = [...activities].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4);
  const verified = evidence.filter((e) => e.status === "verified").length;
  const views = shares.reduce((s, x) => s + x.views, 0);
  const year = profile?.currentYear ?? 1;
  const fw = getFramework(profile?.targetRoleIds[0]);
  const byYear = useMemo(() => [1, 2, 3, 4].map((y) => activities.filter((a) => a.year === y).length), [activities]);
  const welcome = params.get("chao-mung");

  const tips = [
    thisSem.length === 0 && { t: `Chưa có bản ghi nào trong ${sem.label}`, d: "Ghi lại một hoạt động, bài thực hành hay dự án của học kỳ này.", a: "Thêm hoạt động", fn: () => setAdding(true) },
    activities.some((a) => a.evidenceIds.length === 0) && { t: `${activities.filter((a) => a.evidenceIds.length === 0).length} hoạt động chưa có minh chứng`, d: "Gắn tệp, ảnh hoặc liên kết để hồ sơ thuyết phục hơn.", a: "Mở kho minh chứng", fn: () => nav("/app/minh-chung") },
    !fw && { t: "Chưa chọn vị trí mục tiêu", d: "Chọn vị trí để hệ thống đối chiếu kỹ năng và gợi ý dữ liệu cho CV.", a: "Chọn vị trí", fn: () => nav("/app/ky-nang") },
    cvs.length === 0 && { t: "Bạn chưa có CV nào", d: "Tạo CV đầu tiên từ dữ liệu đã tích lũy chỉ trong 1 phút.", a: "Tạo CV", fn: () => nav("/app/cv") },
  ].filter(Boolean) as { t: string; d: string; a: string; fn: () => void }[];

  return (
    <div className="content">
      {welcome && (
        <div className="callout mint mb-16" style={{ alignItems: "center" }}>
          <Sparkles />
          <span className="grow">Tài khoản đã sẵn sàng! Bắt đầu bằng 3 bước: <b>hồ sơ nền → hoạt động đầu tiên → minh chứng đầu tiên</b>.</span>
          <button className="btn btn-ghost btn-icon btn-xs" onClick={() => setParams({})}><X /></button>
        </div>
      )}
      <div className="welcome">
        <div>
          <div className="row gap-8 small" style={{ color: "rgba(255,255,255,.75)", fontWeight: 600 }}>
            <CalendarClock size={16} /> {sem.label} · Năm {year} — {YEAR_NAMES[year - 1]}
          </div>
          <h2 className="mt-8">Chào {shortName(user.name)}, hôm nay bạn đã làm được gì?</h2>
          <p>Mỗi trải nghiệm nhỏ được ghi lại hôm nay là một dòng minh chứng cho hồ sơ ứng tuyển ngày mai.</p>
          <div className="row gap-10 mt-16 wrap">
            <button className="btn btn-sun" onClick={() => setAdding(true)}><Plus /> Ghi hoạt động mới</button>
            <Link to="/app/cv" className="btn btn-glass"><FileText /> Tạo CV theo vị trí</Link>
          </div>
        </div>
        <div className="stack gap-8" style={{ alignItems: "center" }}>
          <Ring value={comp.pct} size={128} stroke={12} color="#FFC93C" track="rgba(255,255,255,.16)">
            <b>{comp.pct}%</b>
            <div className="xs" style={{ color: "rgba(255,255,255,.7)" }}>hoàn thiện</div>
          </Ring>
          <Link to="/app/ho-so" className="xs semi" style={{ color: "rgba(255,255,255,.85)" }}>Hoàn thiện hồ sơ →</Link>
        </div>
      </div>

      <div className="grid-4 mt-24">
        {[
          { l: "Hoạt động đã ghi", v: activities.length, f: `${thisSem.length} cập nhật trong ${sem.label}`, ico: <Route />, c: "ico-brand", to: "/app/hanh-trinh" },
          { l: "Minh chứng", v: evidence.length, f: `${verified} đã được xác nhận`, ico: <FolderLock />, c: "ico-mint", to: "/app/minh-chung" },
          { l: "CV theo vị trí", v: cvs.length, f: `${cvs.reduce((s, c) => s + c.versions.length, 0)} phiên bản đã lưu`, ico: <FileText />, c: "ico-sun", to: "/app/cv" },
          { l: "Lượt xem hồ sơ", v: views, f: `${shares.filter((s) => !s.revoked).length} liên kết đang hoạt động`, ico: <Eye />, c: "ico-violet", to: "/app/chia-se" },
        ].map((s) => (
          <Link to={s.to} key={s.l} className="card card-hover stat">
            <div className="row between">
              <span className="stat-label">{s.l}</span>
              <span className={"stat-ico " + s.c}>{s.ico}</span>
            </div>
            <div className="stat-value">{s.v}</div>
            <div className="stat-foot">{s.f}</div>
          </Link>
        ))}
      </div>

      <div className="dash-grid mt-24">
        <div className="stack gap-20">
          <div className="card">
            <div className="card-head">
              <div>
                <h3>Hành trình 4 năm</h3>
                <div className="xs muted">Số bản ghi theo từng năm học</div>
              </div>
              <Link to="/app/hanh-trinh" className="btn btn-ghost btn-sm">Xem dòng thời gian <ChevronRight /></Link>
            </div>
            <div className="card-body">
              <div className="year-track">
                {[1, 2, 3, 4].map((y) => (
                  <div key={y} className={"year-cell" + (y < year ? " done" : y === year ? " now" : "")} onClick={() => nav(`/app/hanh-trinh?nam=${y}`)}>
                    <span className="yn">NĂM {y}</span>
                    <span className="semi">{YEAR_NAMES[y - 1]}</span>
                    <span className="yc">{byYear[y - 1]}<span className="xs muted" style={{ fontWeight: 500 }}> bản ghi</span></span>
                    {y === year ? <span className="badge badge-brand">Đang ở đây</span> : y < year ? <span className="badge badge-success"><CheckCircle2 />Đã qua</span> : <span className="badge">Sắp tới</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <h3>Cập nhật gần đây</h3>
              <button className="btn btn-soft btn-sm" onClick={() => setAdding(true)}><Plus /> Thêm</button>
            </div>
            <div className="card-body" style={{ paddingTop: 6, paddingBottom: 6 }}>
              {recent.length === 0 && <p className="muted small" style={{ padding: "16px 0" }}>Chưa có hoạt động nào. Hãy ghi lại trải nghiệm đầu tiên!</p>}
              {recent.map((a) => (
                <Link to={`/app/hanh-trinh?id=${a.id}`} key={a.id} className="task">
                  <span className="act-type" style={{ background: typeColor(a.type) + "18", color: typeColor(a.type) }}>{typeLabel(a.type)}</span>
                  <span className="grow truncate semi">{a.title}</span>
                  {a.evidenceIds.length > 0 ? <BadgeCheck size={17} color="var(--success)" /> : <span className="badge badge-warning">Thiếu minh chứng</span>}
                  <span className="xs muted nowrap">{timeAgo(a.updatedAt)}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="stack gap-20">
          <div className="card">
            <div className="card-head"><h3>Việc nên làm tiếp</h3><Lightbulb size={18} color="var(--sun-600)" /></div>
            <div className="card-body stack gap-12">
              {tips.length === 0 && <div className="callout mint"><CheckCircle2 /> Tuyệt vời! Hồ sơ của bạn đang được cập nhật đều đặn.</div>}
              {tips.map((t) => (
                <div key={t.t} className="stack gap-6" style={{ padding: 14, borderRadius: 14, background: "var(--bg-soft)" }}>
                  <b style={{ fontSize: 14 }}>{t.t}</b>
                  <span className="small muted">{t.d}</span>
                  <button className="btn btn-outline btn-xs" style={{ alignSelf: "flex-start" }} onClick={t.fn}>{t.a} <ArrowRight /></button>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <h3>Mức hoàn thiện hồ sơ</h3>
              <span className="badge badge-brand">{comp.pct}%</span>
            </div>
            <div className="card-body stack gap-8">
              {comp.missing.slice(0, 5).map((m) => (
                <Link key={m.label} to={m.link} className="row gap-10 small" style={{ padding: "6px 0" }}>
                  <span className="task" style={{ padding: 0, border: 0 }}><span className="tick" /></span>
                  <span className="grow">{m.label}</span>
                  <ChevronRight size={16} color="var(--muted-2)" />
                </Link>
              ))}
              {comp.missing.length === 0 && <div className="small muted">Hồ sơ nền đã hoàn thiện.</div>}
            </div>
          </div>

          <div className="card card-pad stack gap-12">
            <div className="row gap-10">
              <span className="stat-ico ico-brand"><Target /></span>
              <div>
                <div className="xs muted semi">Vị trí mục tiêu</div>
                <b>{fw ? fw.title : "Chưa chọn"}</b>
              </div>
            </div>
            <p className="small muted">{fw ? fw.tips[0] : "Chọn vị trí để nhận bộ tiêu chí năng lực theo ngành."}</p>
            <Link to="/app/ky-nang" className="btn btn-outline btn-sm">Đối chiếu năng lực <ArrowRight /></Link>
          </div>
          <div className="xs muted">Thành viên từ {fmtDate(user.createdAt, "long")}</div>
        </div>
      </div>
      {adding && <ActivityForm onClose={() => setAdding(false)} />}
    </div>
  );
}
