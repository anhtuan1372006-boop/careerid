import { useMemo, useState } from "react";
import { ClipboardList, Download, Search } from "lucide-react";
import { useDB } from "../../lib/db";
import { downloadFile, fmtDate, normalize, nowISO, toCSV } from "../../lib/util";
import { Empty, PageHead, Pager, Seg } from "../../components/ui";

const PAGE = 25;
const LV = { info: { l: "Thông tin", c: "badge" }, warn: { l: "Cảnh báo", c: "badge badge-warning" }, security: { l: "Bảo mật", c: "badge badge-danger" } } as const;

export default function Audit() {
  const logs = useDB((s) => s.audit);
  const [q, setQ] = useState("");
  const [lv, setLv] = useState<"all" | keyof typeof LV>("all");
  const [from, setFrom] = useState("");
  const [page, setPage] = useState(1);
  const list = useMemo(() => {
    const nq = normalize(q.trim());
    return logs
      .filter((l) => lv === "all" || l.level === lv)
      .filter((l) => !from || l.at >= from)
      .filter((l) => !nq || normalize(`${l.actorName} ${l.action} ${l.target || ""} ${l.detail || ""}`).includes(nq));
  }, [logs, q, lv, from]);
  return (
    <div className="content wide" style={{ maxWidth: 1400 }}>
      <PageHead eyebrow={<><ClipboardList size={14} /> Hệ thống</>} title="Nhật ký hệ thống" sub={`Ghi lại mọi thao tác quan trọng: đăng nhập, thay đổi dữ liệu, thanh toán, phân quyền (${logs.length} mục, lưu tối đa 3.000 mục gần nhất).`}
        actions={<button className="btn btn-outline btn-sm" onClick={() => downloadFile(`careerid-nhat-ky-${nowISO().slice(0, 10)}.csv`, toCSV([["Thời gian", "Người thực hiện", "Hành động", "Đối tượng", "Chi tiết", "Mức"], ...list.map((l) => [l.at, l.actorName, l.action, l.target, l.detail, LV[l.level].l])]), "text/csv;charset=utf-8")}><Download /> Xuất CSV</button>} />
      <div className="card">
        <div className="filters">
          <div className="input-icon" style={{ flex: "1 1 260px" }}><Search /><input className="input" placeholder="Tìm theo người, hành động, đối tượng…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></div>
          <Seg value={lv} onChange={(v) => { setLv(v); setPage(1); }} options={[{ value: "all", label: "Tất cả" }, { value: "info", label: "Thông tin" }, { value: "warn", label: "Cảnh báo" }, { value: "security", label: "Bảo mật" }]} />
          <label className="row gap-6 small muted">Từ ngày <input className="input" type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} /></label>
        </div>
        {list.length === 0 ? <Empty icon={<ClipboardList />} title="Không có bản ghi phù hợp" /> : (
          <div className="table-wrap"><table className="table">
            <thead><tr><th>Thời gian</th><th>Người thực hiện</th><th>Hành động</th><th>Đối tượng</th><th>Chi tiết</th><th>Mức</th></tr></thead>
            <tbody>{list.slice((page - 1) * PAGE, page * PAGE).map((l) => (
              <tr key={l.id}>
                <td className="small nowrap">{fmtDate(l.at, "time")}</td>
                <td className="small semi">{l.actorName}{l.seed && <span className="badge" style={{ marginLeft: 6 }}>MP</span>}</td>
                <td className="small">{l.action}</td>
                <td className="small">{l.target || "—"}</td>
                <td className="xs muted" style={{ maxWidth: 280 }}>{l.detail || ""}</td>
                <td><span className={LV[l.level].c}>{LV[l.level].l}</span></td>
              </tr>
            ))}</tbody>
          </table></div>
        )}
        <Pager page={page} pages={Math.max(1, Math.ceil(list.length / PAGE))} total={list.length} onPage={setPage} />
      </div>
    </div>
  );
}
