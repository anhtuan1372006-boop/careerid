import { useMemo } from "react";
import { CheckCircle2, CircleDashed, Flag, Info } from "lucide-react";
import { useDB } from "../../lib/db";
import { PageHead, Progress } from "../../components/ui";
import { num, pct } from "../../lib/util";
import { computeStats } from "./stats";
import { SeedBadge } from "./Overview";

type Metric = { label: string; cur: number; target: number; fmt?: (n: number) => string };

export default function Gates() {
  const s = useDB((x) => x);
  const st = useMemo(() => computeStats(s), [s]);
  const total = Math.max(1, st.total);
  const contracts = s.programs.filter((p) => p.status !== "proposal").length;
  const P = (n: number) => pct(n, 0);

  const gates: { id: string; when: string; title: string; goal: string; metrics: Metric[]; ifFail: string }[] = [
    {
      id: "G1", when: "03/2027", title: "Kiểm chứng nhu cầu ghi chép", goal: "Sinh viên có thực sự ghi lại hành trình khi được hướng dẫn?",
      metrics: [
        { label: "Tài khoản sinh viên", cur: st.total, target: 100 },
        { label: "Hồ sơ hoàn thiện ≥ 60%", cur: st.complete60 / total, target: 0.6, fmt: P },
        { label: "Có ≥ 2 bản ghi kèm minh chứng", cur: st.twoRecords / total, target: 0.3, fmt: P },
      ],
      ifFail: "Rút gọn biểu mẫu ghi chép, tăng buổi hướng dẫn tại lớp và nhắc nhở cuối học kỳ trước khi mở rộng.",
    },
    {
      id: "G2", when: "06/2027", title: "Kiểm chứng sẵn lòng chi trả", goal: "Người dùng có trả tiền cho Plus và đơn vị có ký chương trình?",
      metrics: [
        { label: "Tài khoản sinh viên", cur: st.total, target: 200 },
        { label: "Tài khoản Plus", cur: st.plusCount, target: 50 },
        { label: "Tỷ lệ quay lại (30 ngày)", cur: st.active30 / total, target: 0.4, fmt: P },
        { label: "Hợp đồng chương trình tổ chức", cur: contracts, target: 1 },
      ],
      ifFail: "Điều chỉnh gói quyền lợi/giá Plus, thử nghiệm chương trình tổ chức quy mô nhỏ hơn trước khi đầu tư thêm.",
    },
    {
      id: "G3", when: "12/2027", title: "Kết thúc năm vận hành đầu tiên", goal: "Mô hình doanh thu ba nguồn vận hành ổn định.",
      metrics: [
        { label: "Tài khoản sinh viên", cur: st.total, target: 400 },
        { label: "Tài khoản Plus", cur: st.plusCount, target: 100 },
        { label: "Lượt hỗ trợ CV đã thanh toán", cur: st.cvSupportPaid, target: 40 },
        { label: "Chương trình tổ chức đã thanh toán", cur: st.programsPaid, target: 2 },
      ],
      ifFail: "Giữ quy mô, tập trung tăng tỷ lệ hoàn thiện hồ sơ và chất lượng dịch vụ hỗ trợ CV.",
    },
    {
      id: "G4", when: "2028", title: "Mở rộng ra các trường trong tỉnh", goal: "Nhân rộng sang trường thứ hai, có đơn vị ký lặp lại.",
      metrics: [
        { label: "Tài khoản sinh viên", cur: st.total, target: 1500 },
        { label: "Tài khoản Plus", cur: st.plusCount, target: 400 },
        { label: "Lượt hỗ trợ CV", cur: st.cvSupportPaid, target: 120 },
        { label: "Chương trình tổ chức", cur: st.programsPaid, target: 8 },
        { label: "Đơn vị ký lặp lại", cur: st.repeatOrgs, target: 2 },
      ],
      ifFail: "Hoãn mở rộng, củng cố quan hệ với đơn vị hiện có và hoàn thiện báo cáo tác động.",
    },
    {
      id: "2029", when: "2029", title: "Mục tiêu dài hạn", goal: "Trở thành hạ tầng hồ sơ nghề nghiệp của sinh viên khu vực Bắc Trung Bộ.",
      metrics: [
        { label: "Tài khoản sinh viên", cur: st.total, target: 4000 },
        { label: "Tài khoản Plus", cur: st.plusCount, target: 1000 },
        { label: "Lượt hỗ trợ CV", cur: st.cvSupportPaid, target: 300 },
        { label: "Chương trình tổ chức", cur: st.programsPaid, target: 20 },
      ],
      ifFail: "Đánh giá lại thị trường mục tiêu và kênh phân phối.",
    },
  ];

  return (
    <div className="content wide" style={{ maxWidth: 1440 }}>
      <PageHead eyebrow={<><Flag size={14} /> Theo dõi</>} title="Cổng kiểm chứng" sub={<span className="row gap-8 wrap">Mỗi cổng là điều kiện để đi tiếp theo kế hoạch kinh doanh — đối chiếu tự động với số liệu hiện tại. <SeedBadge /></span>} />
      <div className="callout mb-24"><Info /><span className="small">Chỉ tiêu lấy từ kế hoạch khởi nghiệp CareerID. Số liệu “hiện tại” được tính trực tiếp từ dữ liệu hệ thống; khi còn dữ liệu mô phỏng, kết quả chỉ mang tính trình diễn cách theo dõi.</span></div>
      <div className="grid-2">
        {gates.map((g) => {
          const ok = g.metrics.map((m) => m.cur >= m.target);
          const pass = ok.every(Boolean);
          const done = ok.filter(Boolean).length;
          return (
            <div key={g.id} className={"gate-card " + (pass ? "pass" : "fail")}>
              <div className="row between gap-12">
                <div className="row gap-12">
                  <span className="stat-ico ico-ink" style={{ width: 48, height: 48, borderRadius: 14, fontWeight: 800, fontSize: g.id.length > 2 ? 13 : 16 }}>{g.id}</span>
                  <div><b style={{ fontSize: 16.5 }}>{g.title}</b><div className="xs muted">Mốc {g.when} · {g.goal}</div></div>
                </div>
                {pass ? <span className="badge badge-success"><CheckCircle2 />Đạt</span> : <span className="badge badge-warning">{done}/{g.metrics.length} chỉ tiêu</span>}
              </div>
              <div className="stack gap-12">
                {g.metrics.map((m, i) => {
                  const f = m.fmt || num;
                  return (
                    <div key={m.label} className="stack gap-6">
                      <div className="metric-row">
                        <span className="row gap-8">{ok[i] ? <CheckCircle2 size={16} color="var(--success)" /> : <CircleDashed size={16} color="var(--muted-2)" />}{m.label}</span>
                        <span className="tabular"><b>{f(m.cur)}</b> <span className="muted">/ {f(m.target)}</span></span>
                      </div>
                      <Progress value={Math.min(100, (m.cur / m.target) * 100)} tone={ok[i] ? "mint" : undefined} />
                    </div>
                  );
                })}
              </div>
              {!pass && <div className="xs muted" style={{ borderTop: "1px dashed var(--line)", paddingTop: 10 }}><b>Nếu chưa đạt:</b> {g.ifFail}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
