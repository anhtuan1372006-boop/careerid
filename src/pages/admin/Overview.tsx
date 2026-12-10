import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Activity, ArrowRight, ClipboardCheck, Crown, Download, FileSearch, Inbox, ShoppingCart, TrendingUp, Users, Wallet } from "lucide-react";
import { useDB } from "../../lib/db";
import { AreaChart, ChartCard, Donut, Funnel, HBars, SERIES, StackedColumns } from "../../components/charts";
import { PageHead } from "../../components/ui";
import { downloadFile, num, pct, timeAgo, toCSV, vnd, vndShort } from "../../lib/util";
import { getTemplate } from "../../cv/registry";
import { computeStats } from "./stats";

export function SeedBadge() {
  const seeded = useDB((s) => s.users.some((u) => u.seed));
  return seeded ? <span className="badge badge-sun" title="Bao gồm dữ liệu mô phỏng để trình diễn — gỡ trong Cài đặt & dữ liệu">Có dữ liệu mô phỏng</span> : <span className="badge badge-success">Dữ liệu thật</span>;
}

export default function Overview() {
  const s = useDB((x) => x);
  const st = useMemo(() => computeStats(s), [s]);
  const audit = s.audit.slice(0, 8);
  const delta = st.prev30 ? Math.round(((st.new30 - st.prev30) / st.prev30) * 100) : 0;
  const todo = [
    { n: s.orders.filter((o) => o.status === "reviewing").length, l: "đơn chờ đối soát", to: "/admin/don-hang", ico: <ShoppingCart /> },
    { n: s.services.filter((r) => r.status === "new").length, l: "yêu cầu hỗ trợ CV chưa phân công", to: "/admin/ho-tro-cv", ico: <FileSearch /> },
    { n: s.messages.filter((m) => m.status === "new").length, l: "tin nhắn liên hệ mới", to: "/admin/hop-thu", ico: <Inbox /> },
    { n: s.evidence.filter((e) => e.verifyRequest?.state === "pending").length, l: "minh chứng chờ đơn vị xác nhận", to: "/admin/to-chuc", ico: <ClipboardCheck /> },
  ];
  const exportReport = () => {
    downloadFile(`careerid-bao-cao-${new Date().toISOString().slice(0, 10)}.csv`, toCSV([
      ["Chỉ số", "Giá trị"],
      ["Tài khoản sinh viên", st.total], ["Đăng ký 30 ngày", st.new30], ["Plus đang hiệu lực", st.plusCount], ["Tỷ lệ Plus", pct(st.plusRate, 1)],
      ["Hồ sơ hoàn thiện ≥60%", st.complete60], ["Có ≥2 bản ghi + minh chứng", st.twoRecords], ["Hoạt động 30 ngày", st.active30],
      ["Doanh thu thuần (VND)", st.revenueNet], ["Lượt hỗ trợ CV đã thanh toán", st.cvSupportPaid], ["Chương trình đã thanh toán", st.programsPaid],
      [], ["Tháng", "Đăng ký mới", "DT Plus", "DT Hỗ trợ CV", "DT Chương trình"],
      ...st.revenue.map((r, i) => [r.label, st.signups[i].value, r.plus, r.cv, r.program]),
    ]), "text/csv;charset=utf-8");
  };

  return (
    <div className="content wide" style={{ maxWidth: 1440 }}>
      <PageHead eyebrow={<>Bảng điều khiển quản trị</>} title="Tổng quan hệ thống" sub={<span className="row gap-8 wrap">Số liệu tính trực tiếp từ dữ liệu hệ thống. <SeedBadge /></span>}
        actions={<button className="btn btn-outline btn-sm" onClick={exportReport}><Download /> Xuất báo cáo CSV</button>} />

      <div className="grid-4 mb-24">
        {[
          { l: "Tài khoản sinh viên", v: num(st.total), f: <><span className={"kpi-delta " + (delta >= 0 ? "up" : "down")}>{delta >= 0 ? "▲" : "▼"} {Math.abs(delta)}%</span> · {st.new30} đăng ký trong 30 ngày</>, ico: <Users />, c: "ico-brand" },
          { l: "Plus đang hiệu lực", v: num(st.plusCount), f: <>Tỷ lệ chuyển đổi {pct(st.plusRate, 1)}</>, ico: <Crown />, c: "ico-sun" },
          { l: "Doanh thu thuần", v: vndShort(st.revenueNet), f: <>Tổng thu {vnd(st.revenueGross)}</>, ico: <Wallet />, c: "ico-mint" },
          { l: "Hoạt động 30 ngày", v: num(st.active30), f: <>Tỷ lệ quay lại {pct(st.active30 / Math.max(1, st.total), 0)}</>, ico: <Activity />, c: "ico-violet" },
        ].map((k) => (
          <div key={k.l} className="card stat">
            <div className="row between"><span className="stat-label">{k.l}</span><span className={"stat-ico " + k.c}>{k.ico}</span></div>
            <div className="stat-value">{k.v}</div>
            <div className="stat-foot">{k.f}</div>
          </div>
        ))}
      </div>

      <div className="grid-2 mb-24" style={{ gridTemplateColumns: "minmax(0,1.5fr) minmax(0,1fr)" }}>
        <ChartCard title="Đăng ký mới theo tháng" sub="Tài khoản sinh viên, 7 tháng gần nhất" table={{ head: ["Tháng", "Đăng ký"], rows: st.signups.map((d) => [d.label, d.value]) }}>
          <AreaChart data={st.signups} />
        </ChartCard>
        <div className="card card-pad stack gap-12">
          <div className="row between"><h3 style={{ fontSize: 15.5 }}>Việc cần xử lý</h3><TrendingUp size={18} color="var(--indigo-600)" /></div>
          {todo.map((t) => (
            <Link key={t.l} to={t.to} className="row gap-12" style={{ padding: "10px 12px", borderRadius: 12, background: t.n ? "var(--sun-50)" : "var(--bg-soft)" }}>
              <span className={"stat-ico " + (t.n ? "ico-sun" : "ico-brand")}>{t.ico}</span>
              <span className="grow small"><b style={{ fontSize: 18 }}>{t.n}</b> {t.l}</span>
              <ArrowRight size={16} color="var(--muted-2)" />
            </Link>
          ))}
        </div>
      </div>

      <div className="grid-2 mb-24" style={{ gridTemplateColumns: "minmax(0,1.5fr) minmax(0,1fr)" }}>
        <ChartCard title="Doanh thu thuần theo nguồn" sub="Đã thanh toán, theo tháng xác nhận (VND)"
          legend={[{ label: "CareerID Plus", color: SERIES[0] }, { label: "Hỗ trợ CV", color: SERIES[1] }, { label: "Chương trình tổ chức", color: SERIES[2] }]}
          table={{ head: ["Tháng", "Plus", "Hỗ trợ CV", "Chương trình"], rows: st.revenue.map((r) => [r.label, vnd(r.plus), vnd(r.cv), vnd(r.program)]) }}>
          <StackedColumns data={st.revenue} keys={["plus", "cv", "program"]} labels={["Plus", "Hỗ trợ CV", "Chương trình"]} fmt={vndShort} />
        </ChartCard>
        <ChartCard title="Phễu kích hoạt" sub="Tỷ lệ so với tổng tài khoản đăng ký" table={{ head: ["Bước", "Số SV"], rows: st.funnel.map((f) => [f.label, f.value]) }}>
          <Funnel data={st.funnel} />
        </ChartCard>
      </div>

      <div className="grid-3 mb-24">
        <ChartCard title="Sinh viên theo ngành" table={{ head: ["Ngành", "SV"], rows: st.majors.map((m) => [m.label, m.value]) }}>
          <HBars data={st.majors.slice(0, 8)} />
        </ChartCard>
        <ChartCard title="Cơ cấu gói" sub="Basic và Plus đang hiệu lực" legend={[{ label: "Basic", color: SERIES[0], value: num(st.total - st.plusCount) }, { label: "Plus", color: SERIES[1], value: num(st.plusCount) }]}
          table={{ head: ["Gói", "SV"], rows: [["Basic", st.total - st.plusCount], ["Plus", st.plusCount]] }}>
          <div className="row" style={{ justifyContent: "center", padding: "10px 0" }}>
            <Donut data={[{ label: "Basic", value: st.total - st.plusCount }, { label: "Plus", value: st.plusCount }]} center={<><b>{pct(st.plusRate, 0)}</b><span className="xs muted">dùng Plus</span></>} />
          </div>
        </ChartCard>
        <ChartCard title="Mẫu CV được dùng nhiều" table={{ head: ["Mẫu", "CV"], rows: st.templates.map((t) => [getTemplate(t.label).name, t.value]) }}>
          <HBars data={st.templates.slice(0, 7).map((t) => ({ label: getTemplate(t.label).name, value: t.value }))} />
        </ChartCard>
      </div>

      <div className="grid-2">
        <ChartCard title="Sinh viên theo năm học" table={{ head: ["Năm", "SV"], rows: st.years.map((y) => [y.label, y.value]) }}>
          <HBars data={st.years} />
        </ChartCard>
        <div className="card">
          <div className="card-head"><h3 style={{ fontSize: 15.5 }}>Hoạt động hệ thống gần đây</h3><Link to="/admin/nhat-ky" className="btn btn-ghost btn-sm">Xem nhật ký <ArrowRight /></Link></div>
          <div className="card-body" style={{ paddingTop: 0 }}>
            {audit.map((l) => (
              <div key={l.id} className="row gap-10 small" style={{ padding: "9px 0", borderBottom: "1px dashed var(--line)" }}>
                <span className="dot" style={{ background: l.level === "security" ? "var(--sun-600)" : l.level === "warn" ? "var(--danger)" : "var(--indigo-400)" }} />
                <span className="grow truncate"><b>{l.actorName}</b> · {l.action}{l.target ? <span className="muted"> · {l.target}</span> : null}</span>
                <span className="xs muted nowrap">{timeAgo(l.at)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
