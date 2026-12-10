import { useMemo, useState } from "react";
import { BadgeCheck, BarChart3, ClipboardCheck, Copy, Download, ExternalLink, Info, ShieldCheck, Users, XCircle } from "lucide-react";
import { db, audit, notify, useDB } from "../../lib/db";
import { useSession } from "../../lib/auth";
import { profileCompletion } from "../../lib/analyze";
import { files } from "../../lib/files";
import { ChartCard, HBars, SERIES } from "../../components/charts";
import { Empty, Field, Modal, PageHead, Progress, useUI } from "../../components/ui";
import { downloadFile, fmtDate, nowISO, pct, toCSV } from "../../lib/util";
import { ACTIVITY_TYPES } from "../../lib/cvdata";
import type { Evidence } from "../../lib/types";

/** Báo cáo tổng hợp — tuyệt đối không hiển thị danh tính sinh viên. */
export default function Org() {
  const me = useSession()!;
  const s = useDB((x) => x);
  const { toast } = useUI();
  const org = s.orgs.find((o) => o.id === me.orgId);
  const programs = s.programs.filter((p) => p.orgId === me.orgId);
  const [pid, setPid] = useState(programs[0]?.id || "");
  const pg = programs.find((p) => p.id === pid);

  const r = useMemo(() => {
    const members = s.users.filter((u) => u.programId === pid && u.role === "student");
    const ids = new Set(members.map((u) => u.id));
    const acts = s.activities.filter((a) => ids.has(a.userId));
    const evs = s.evidence.filter((e) => ids.has(e.userId));
    const comps = members.map((u) => profileCompletion(s.profiles.find((p) => p.userId === u.id), acts.filter((a) => a.userId === u.id), evs.filter((e) => e.userId === u.id), s.skills.filter((k) => k.userId === u.id)).pct);
    const n = Math.max(1, members.length);
    const d30 = Date.now() - 30 * 86400e3;
    return {
      n: members.length,
      avgComp: comps.length ? Math.round(comps.reduce((a, b) => a + b, 0) / comps.length) : 0,
      comp60: comps.filter((c) => c >= 60).length / n,
      two: members.filter((u) => acts.filter((a) => a.userId === u.id).length >= 2 && evs.some((e) => e.userId === u.id)).length / n,
      active: members.filter((u) => u.lastActiveAt && new Date(u.lastActiveAt).getTime() > d30).length / n,
      cv: members.filter((u) => s.cvs.some((c) => c.userId === u.id)).length / n,
      acts: acts.length,
      evs: evs.length,
      verified: evs.filter((e) => e.status === "verified").length,
      types: ACTIVITY_TYPES.map((t) => ({ label: t.label, value: acts.filter((a) => a.type === t.id).length })).filter((x) => x.value > 0).sort((a, b) => b.value - a.value),
      bands: [["0–39%", 0, 39], ["40–59%", 40, 59], ["60–79%", 60, 79], ["80–100%", 80, 100]].map(([l, a, b]) => ({ label: l as string, value: comps.filter((c) => c >= (a as number) && c <= (b as number)).length })),
    };
  }, [s, pid]);
  const small = r.n > 0 && r.n < 5;

  const exportCSV = () => {
    if (!pg) return;
    downloadFile(`bao-cao-${pg.code}-${nowISO().slice(0, 10)}.csv`, toCSV([
      ["Báo cáo tổng hợp CareerID", pg.name], ["Đơn vị", org?.name], ["Thời điểm", fmtDate(nowISO(), "time")], [],
      ["Chỉ số", "Giá trị"], ["Sinh viên đã kích hoạt", `${r.n}/${pg.seats}`], ["Mức hoàn thiện hồ sơ TB", r.avgComp + "%"], ["Tỷ lệ hồ sơ ≥ 60%", pct(r.comp60)],
      ["Tỷ lệ có ≥2 bản ghi + minh chứng", pct(r.two)], ["Tỷ lệ hoạt động 30 ngày", pct(r.active)], ["Tỷ lệ đã tạo CV", pct(r.cv)], ["Tổng bản ghi hoạt động", r.acts], ["Tổng minh chứng", r.evs], ["Minh chứng được xác nhận", r.verified],
      [], ["Loại hoạt động", "Số bản ghi"], ...r.types.map((t) => [t.label, t.value]),
      [], ["Ghi chú", "Báo cáo chỉ gồm số liệu tổng hợp, không chứa thông tin định danh sinh viên."],
    ]), "text/csv;charset=utf-8");
    audit("Xuất báo cáo tổng hợp chương trình", pg.code);
  };

  if (!org) return <div className="content"><div className="callout sun"><Info /><span>Tài khoản chưa được gán vào đơn vị nào. Vui lòng liên hệ quản trị viên CareerID.</span></div></div>;
  return (
    <div className="content wide" style={{ maxWidth: 1400 }}>
      <PageHead eyebrow={<><BarChart3 size={14} /> {org.name}</>} title="Báo cáo chương trình" sub="Số liệu tổng hợp về mức độ tham gia và chất lượng hồ sơ. Đơn vị không xem được hồ sơ cá nhân của sinh viên."
        actions={<>{programs.length > 1 && <select className="select" value={pid} onChange={(e) => setPid(e.target.value)} style={{ width: "auto" }}>{programs.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>}<button className="btn btn-outline btn-sm" onClick={exportCSV} disabled={!pg}><Download /> Xuất báo cáo CSV</button></>} />
      {!pg ? <div className="card"><Empty icon={<BarChart3 />} title="Chưa có chương trình" text="Liên hệ CareerID để thiết kế chương trình đồng hành hồ sơ nghề nghiệp cho sinh viên của đơn vị." /></div> : (
        <>
          <div className="card card-pad mb-24 row gap-20 wrap" style={{ background: "linear-gradient(135deg, var(--indigo-600), var(--indigo-900))", color: "#fff", borderColor: "transparent" }}>
            <div className="stack gap-6 grow">
              <span className="xs" style={{ opacity: 0.75, fontWeight: 700, letterSpacing: ".08em" }}>CHƯƠNG TRÌNH · {fmtDate(pg.startAt)} – {fmtDate(pg.endAt)}</span>
              <h2 style={{ fontSize: 22 }}>{pg.name}</h2>
              <span className="small" style={{ opacity: 0.8 }}>Sinh viên nhập mã tham gia khi đăng ký để được kích hoạt CareerID Plus 12 tháng.</span>
            </div>
            <div className="stack gap-8" style={{ alignItems: "flex-end" }}>
              <button className="btn btn-sun" onClick={() => { navigator.clipboard.writeText(pg.code).catch(() => {}); toast("Đã sao chép mã tham gia"); }}><Copy /> Mã: {pg.code}</button>
              <span className="small" style={{ opacity: 0.85 }}>{r.n}/{pg.seats} suất đã kích hoạt</span>
              <div style={{ width: 200 }}><Progress value={(r.n / pg.seats) * 100} tone="sun" /></div>
            </div>
          </div>
          {small && <div className="callout sun mb-16"><ShieldCheck /><span className="small">Nhóm dưới 5 sinh viên: một số chỉ số chi tiết được ẩn để tránh suy đoán danh tính cá nhân.</span></div>}
          <div className="grid-4 mb-24">
            {[
              ["Hoàn thiện hồ sơ TB", r.n ? r.avgComp + "%" : "—", `${pct(r.comp60)} đạt từ 60% trở lên`],
              ["Có ≥ 2 bản ghi + minh chứng", r.n ? pct(r.two) : "—", "Thói quen ghi nhận hành trình"],
              ["Hoạt động 30 ngày", r.n ? pct(r.active) : "—", "Tỷ lệ quay lại cập nhật"],
              ["Đã tạo CV", r.n ? pct(r.cv) : "—", `${r.acts} bản ghi · ${r.evs} minh chứng · ${r.verified} xác nhận`],
            ].map(([l, v, f]) => <div key={l} className="card stat"><span className="stat-label">{l}</span><span className="stat-value">{v}</span><span className="stat-foot">{f}</span></div>)}
          </div>
          {!small && r.n > 0 && (
            <div className="grid-2">
              <ChartCard title="Phân bố mức hoàn thiện hồ sơ" sub="Số sinh viên theo khoảng" table={{ head: ["Khoảng", "SV"], rows: r.bands.map((b) => [b.label, b.value]) }}>
                <HBars data={r.bands} color={SERIES[0]} />
              </ChartCard>
              <ChartCard title="Loại hoạt động được ghi nhận" table={{ head: ["Loại", "Bản ghi"], rows: r.types.map((t) => [t.label, t.value]) }}>
                <HBars data={r.types.slice(0, 8)} color={SERIES[0]} />
              </ChartCard>
            </div>
          )}
          {r.n === 0 && <div className="card"><Empty icon={<Users />} title="Chưa có sinh viên kích hoạt" text={`Chia sẻ mã ${pg.code} cho sinh viên trong buổi hướng dẫn để bắt đầu.`} /></div>}
        </>
      )}
    </div>
  );
}

export function OrgVerify() {
  const me = useSession()!;
  const org = useDB((s) => s.orgs.find((o) => o.id === me.orgId));
  const pending = useDB((s) => s.evidence.filter((e) => e.verifyRequest?.orgId === me.orgId && e.verifyRequest?.state === "pending")).sort((a, b) => (a.verifyRequest!.at).localeCompare(b.verifyRequest!.at));
  const history = useDB((s) => s.evidence.filter((e) => e.verifyRequest?.orgId === me.orgId && e.verifyRequest?.state !== "pending")).slice(0, 20);
  const users = useDB((s) => s.users);
  const acts = useDB((s) => s.activities);
  const { toast } = useUI();
  const [rej, setRej] = useState<Evidence | null>(null);
  const [note, setNote] = useState("");

  const approve = (e: Evidence) => {
    db.update("evidence", e.id, { status: "verified", verifiedBy: me.orgId, verifiedAt: nowISO(), verifyRequest: { ...e.verifyRequest!, state: "approved" } });
    notify(e.userId, "Minh chứng đã được xác nhận", `“${e.title}” đã được ${org?.name} xác nhận.`, "/app/minh-chung", "success");
    audit("Xác nhận minh chứng", e.title, org?.name);
    toast("Đã xác nhận minh chứng");
  };
  const reject = () => {
    if (!rej) return;
    db.update("evidence", rej.id, { verifyRequest: { ...rej.verifyRequest!, state: "rejected", note: note.trim() || undefined } });
    notify(rej.userId, "Minh chứng chưa được xác nhận", `${org?.name}: ${note.trim() || "chưa đủ căn cứ xác nhận"}.`, "/app/minh-chung", "warning");
    audit("Từ chối xác nhận minh chứng", rej.title, note, "warn");
    setRej(null); setNote("");
  };
  const open = async (e: Evidence) => {
    if (e.url) return window.open(e.url, "_blank", "noopener");
    const u = e.fileId ? await files.url(e.fileId) : undefined;
    if (!u) return toast("Tệp nằm trên thiết bị của sinh viên — khi kết nối máy chủ, tệp sẽ được truyền an toàn tới đơn vị.", "info");
    window.open(u, "_blank");
  };

  return (
    <div className="content wide" style={{ maxWidth: 1300 }}>
      <PageHead eyebrow={<><ClipboardCheck size={14} /> {org?.name}</>} title="Xác nhận minh chứng" sub="Sinh viên chủ động gửi yêu cầu. Chỉ xác nhận khi đơn vị có căn cứ (danh sách, quyết định, biên bản…)." />
      <div className="card mb-24">
        <div className="card-head"><h3>Chờ xác nhận ({pending.length})</h3></div>
        {pending.length === 0 ? <Empty icon={<BadgeCheck />} title="Không có yêu cầu chờ" /> : (
          <div className="table-wrap"><table className="table">
            <thead><tr><th>Minh chứng</th><th>Sinh viên</th><th>Hoạt động</th><th>Gửi lúc</th><th></th></tr></thead>
            <tbody>{pending.map((e) => {
              const u = users.find((x) => x.id === e.userId);
              const a = acts.find((x) => x.id === e.activityId || x.evidenceIds.includes(e.id));
              return (
                <tr key={e.id}>
                  <td><b>{e.title}</b><div className="xs muted">{e.issuer || ""} {e.fileName || e.url || ""}</div></td>
                  <td className="small">{u?.name}</td>
                  <td className="small">{a ? `${a.title} · ${a.org}` : "—"}</td>
                  <td className="small">{fmtDate(e.verifyRequest!.at, "time")}</td>
                  <td><div className="row gap-4" style={{ justifyContent: "flex-end" }}>
                    {(e.fileId || e.url) && <button className="btn btn-ghost btn-icon btn-sm" title="Xem tệp" onClick={() => open(e)}><ExternalLink /></button>}
                    <button className="btn btn-soft btn-xs" onClick={() => approve(e)}><BadgeCheck /> Xác nhận</button>
                    <button className="btn btn-ghost btn-xs" onClick={() => setRej(e)}><XCircle /> Từ chối</button>
                  </div></td>
                </tr>
              );
            })}</tbody>
          </table></div>
        )}
      </div>
      <div className="card">
        <div className="card-head"><h3>Đã xử lý gần đây</h3></div>
        {history.length === 0 ? <div className="card-body small muted">Chưa có.</div> : (
          <div className="table-wrap"><table className="table"><tbody>{history.map((e) => (
            <tr key={e.id}><td className="small semi">{e.title}</td><td>{e.verifyRequest!.state === "approved" ? <span className="badge badge-success">Đã xác nhận</span> : <span className="badge badge-danger">Từ chối</span>}</td><td className="small muted">{e.verifyRequest!.note || ""}</td><td className="small">{fmtDate(e.verifiedAt || e.verifyRequest!.at)}</td></tr>
          ))}</tbody></table></div>
        )}
      </div>
      <Modal open={!!rej} onClose={() => setRej(null)} title="Từ chối xác nhận" sub={rej?.title} footer={<><button className="btn btn-ghost" onClick={() => setRej(null)}>Hủy</button><button className="btn btn-danger" onClick={reject}>Từ chối</button></>}>
        <Field label="Lý do (gửi tới sinh viên)"><textarea className="textarea" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="VD: Không có tên trong danh sách tham gia; vui lòng bổ sung giấy xác nhận của CLB." /></Field>
      </Modal>
    </div>
  );
}
