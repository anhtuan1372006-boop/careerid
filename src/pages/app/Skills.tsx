import { useMemo, useState } from "react";
import { CheckCircle2, CircleDashed, Lightbulb, Plus, Target, Trash2 } from "lucide-react";
import { useMe } from "../../lib/hooks";
import { db, audit } from "../../lib/db";
import { FRAMEWORKS, getFramework, type Framework } from "../../lib/frameworks";
import type { Skill } from "../../lib/types";
import { cx, normalize, nowISO, uid } from "../../lib/util";
import { Empty, PageHead, Ring, Seg, useUI } from "../../components/ui";

const CATS: Record<Skill["category"], string> = { hard: "Chuyên môn", tool: "Công cụ", soft: "Kỹ năng mềm", language: "Ngôn ngữ" };
const LVL = ["", "Mới làm quen", "Cơ bản", "Khá", "Thành thạo", "Chuyên sâu"];
const match = (a: string, b: string) => { const x = normalize(a), y = normalize(b); return x.includes(y) || y.includes(x); };

export function coverage(fw: Framework, skills: Skill[]) {
  const total = fw.skills.reduce((s, k) => s + k.weight * 5, 0);
  let got = 0;
  const rows = fw.skills.map((k) => {
    const mine = skills.find((s) => match(s.name, k.name));
    got += (mine?.level ?? 0) * k.weight;
    return { ...k, mine };
  });
  return { pct: Math.round((got / total) * 100), rows };
}

export default function Skills() {
  const { user, profile, skills, activities } = useMe();
  const { toast } = useUI();
  const [name, setName] = useState("");
  const [cat, setCat] = useState<Skill["category"]>("hard");
  const [filter, setFilter] = useState<"all" | Skill["category"]>("all");
  const targets = profile?.targetRoleIds ?? [];
  const [active, setActive] = useState(targets[0] || "");
  const fw = getFramework(active) || getFramework(targets[0]);
  const cov = fw ? coverage(fw, skills) : null;
  const majors = useMemo(() => [...new Set(FRAMEWORKS.map((f) => f.major))], []);

  const toggleTarget = (id: string) => {
    const on = targets.includes(id);
    if (!on && targets.length >= 3) return toast("Chọn tối đa 3 vị trí mục tiêu", "error");
    const next = on ? targets.filter((x) => x !== id) : [...targets, id];
    db.update("profiles", user.id, { targetRoleIds: next, updatedAt: nowISO() });
    if (!on) setActive(id);
    else if (active === id) setActive(next[0] || "");
  };
  const add = (n = name, c = cat, level: Skill["level"] = 2) => {
    const v = n.trim();
    if (!v) return;
    if (skills.some((s) => normalize(s.name) === normalize(v))) return toast("Kỹ năng đã có trong danh sách", "info");
    db.insert("skills", { id: uid("sk"), userId: user.id, name: v, category: c, level });
    audit("Thêm kỹ năng", v);
    setName("");
  };
  const proof = (s: Skill) => activities.filter((a) => a.skills.some((x) => match(x, s.name))).length;
  const shown = skills.filter((s) => filter === "all" || s.category === filter).sort((a, b) => b.level - a.level);

  return (
    <div className="content">
      <PageHead eyebrow={<><Target size={14} /> Hồ sơ của tôi</>} title="Kỹ năng & vị trí mục tiêu"
        sub="Chọn tối đa 3 vị trí bạn hướng tới. CareerID đối chiếu kỹ năng hiện có với bộ tiêu chí tham khảo của từng vị trí để bạn biết cần bồi đắp gì." />

      <div className="card card-pad mb-24">
        <div className="row between mb-16 wrap gap-8">
          <h3>1 · Vị trí mục tiêu <span className="muted small" style={{ fontWeight: 500 }}>({targets.length}/3 đã chọn)</span></h3>
          <span className="xs muted">Bộ tiêu chí mang tính tham khảo, không phải chuẩn tuyển dụng chính thức.</span>
        </div>
        <div className="stack gap-16">
          {majors.map((m) => (
            <div key={m}>
              <div className="xs semi muted mb-8">{m}</div>
              <div className="grid-4">
                {FRAMEWORKS.filter((f) => f.major === m).map((f) => (
                  <button key={f.id} className={cx("fw-card", targets.includes(f.id) && "on")} onClick={() => toggleTarget(f.id)}>
                    <div className="row between"><b style={{ fontSize: 14.5 }}>{f.title}</b>{targets.includes(f.id) ? <CheckCircle2 size={18} color="var(--indigo-600)" /> : <CircleDashed size={18} color="var(--muted-2)" />}</div>
                    <span className="xs muted">{f.skills.length} kỹ năng · {f.keywords.length} từ khóa</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="dash-grid">
        <div className="card">
          <div className="card-head wrap gap-12">
            <h3>2 · Kỹ năng của tôi <span className="muted small" style={{ fontWeight: 500 }}>({skills.length})</span></h3>
            <Seg value={filter} onChange={setFilter} options={[{ value: "all", label: "Tất cả" }, ...Object.entries(CATS).map(([k, v]) => ({ value: k as Skill["category"], label: v }))]} />
          </div>
          <div className="card-body">
            <form className="row gap-8 mb-16 wrap" onSubmit={(e) => { e.preventDefault(); add(); }}>
              <input className="input" style={{ flex: "1 1 200px" }} value={name} onChange={(e) => setName(e.target.value)} placeholder="Thêm kỹ năng, VD: Excel nâng cao" />
              <select className="select" style={{ width: 150 }} value={cat} onChange={(e) => setCat(e.target.value as Skill["category"])}>
                {Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <button className="btn btn-primary"><Plus /> Thêm</button>
            </form>
            {shown.length === 0 ? <Empty icon={<Target />} title="Chưa có kỹ năng" text="Thêm kỹ năng hoặc chọn từ gợi ý theo vị trí mục tiêu bên cạnh." /> : shown.map((s) => (
              <div key={s.id} className="skill-row">
                <div className="stack" style={{ gap: 2, minWidth: 0 }}>
                  <b className="truncate">{s.name}</b>
                  <span className="xs muted">{CATS[s.category]} · {proof(s) ? `${proof(s)} hoạt động chứng minh` : "chưa có hoạt động chứng minh"}</span>
                </div>
                <div className="stack" style={{ gap: 4 }}>
                  <div className="lvl">
                    {[1, 2, 3, 4, 5].map((l) => <button key={l} className={cx(l <= s.level && "on")} title={LVL[l]} onClick={() => db.update("skills", s.id, { level: l as Skill["level"] })} />)}
                  </div>
                  <span className="xs muted">{LVL[s.level]}</span>
                </div>
                <button className="btn btn-ghost btn-icon btn-sm" aria-label="Xóa" onClick={() => { db.remove("skills", s.id); toast("Đã xóa kỹ năng"); }}><Trash2 /></button>
              </div>
            ))}
          </div>
        </div>

        <div className="stack gap-20">
          <div className="card">
            <div className="card-head"><h3>3 · Đối chiếu năng lực</h3></div>
            <div className="card-body stack gap-16">
              {targets.length === 0 || !fw || !cov ? (
                <div className="small muted">Chọn ít nhất một vị trí mục tiêu ở bước 1 để xem mức đáp ứng.</div>
              ) : (
                <>
                  {targets.length > 1 && (
                    <Seg value={fw.id} onChange={setActive} options={targets.map((t) => ({ value: t, label: getFramework(t)?.title.replace("Lập trình viên ", "LTV ") || t }))} />
                  )}
                  <div className="row gap-16">
                    <Ring value={cov.pct} size={104} stroke={10} color={cov.pct >= 60 ? "var(--success)" : cov.pct >= 35 ? "var(--sun-600)" : "var(--indigo-600)"}>
                      <b style={{ fontSize: 22 }}>{cov.pct}%</b>
                    </Ring>
                    <div className="stack gap-4">
                      <b>{fw.title}</b>
                      <span className="small muted">Mức đáp ứng theo trọng số kỹ năng và trình độ tự đánh giá.</span>
                    </div>
                  </div>
                  <div className="stack gap-6">
                    {cov.rows.sort((a, b) => b.weight - a.weight).map((r) => (
                      <div key={r.name} className="row gap-10 small">
                        {r.mine ? <CheckCircle2 size={17} color="var(--success)" /> : <CircleDashed size={17} color="var(--muted-2)" />}
                        <span className="grow">{r.name} <span className="xs muted">· trọng số {r.weight}</span></span>
                        {r.mine ? <span className="xs semi">{LVL[r.mine.level]}</span> : <button className="btn btn-soft btn-xs" onClick={() => add(r.name, "hard", 1)}><Plus /> Thêm</button>}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
          {fw && (
            <div className="card card-pad stack gap-10">
              <div className="row gap-8"><Lightbulb size={18} color="var(--sun-600)" /><b>Lời khuyên cho vị trí {fw.title}</b></div>
              {fw.tips.map((t) => <div key={t} className="small">• {t}</div>)}
              <div className="xs muted mt-4">Từ khóa nên xuất hiện trong CV: {fw.keywords.join(", ")}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
