import { Link } from "react-router-dom";
import { Check, Minus, Plus, ShieldCheck, Wallet } from "lucide-react";
import { PriceCards, useReveal } from "./Home";
import { useDB } from "../../lib/db";
import { vnd } from "../../lib/util";

export default function Pricing() {
  useReveal();
  const p = useDB((s) => s.settings.prices);
  const st = useDB((s) => s.settings.storage);
  const faqs = useDB((s) => s.faqs.filter((f) => f.group === "Gói dịch vụ"));
  const rows: [string, string | boolean, string | boolean][] = [
    ["Hồ sơ nền, dòng thời gian, kỹ năng", true, true],
    ["Kho minh chứng", `${st.basicMB} MB`, `${Math.round(st.plusMB / 1024)} GB`],
    ["Số CV theo vị trí", "1 CV", "Không giới hạn"],
    ["Mẫu CV", "8 mẫu miễn phí", "Toàn bộ 14 mẫu"],
    ["Xuất PDF không gắn logo", true, true],
    ["Trợ lý chấm điểm & đối chiếu vị trí", true, true],
    ["Lịch sử & khôi phục phiên bản CV", false, true],
    ["Portfolio công khai + QR có hạn dùng/thu hồi", false, true],
    ["CV song ngữ Việt – Anh", false, true],
    ["Thư ứng tuyển", "1 thư", "Không giới hạn"],
    ["Yêu cầu xác nhận minh chứng", true, true],
    ["Xuất / nhập / xóa dữ liệu", true, true],
  ];
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow"><Wallet size={15} /> Bảng giá minh bạch</span>
          <h1>Miễn phí để bắt đầu. Rõ ràng khi nâng cấp.</h1>
          <p>Không bẫy thanh toán ở bước tải CV. Không tự động gia hạn ngầm. Hết hạn Plus, dữ liệu cốt lõi vẫn thuộc về bạn.</p>
        </div>
      </section>
      <section className="section tight">
        <div className="container">
          <PriceCards />
          <p className="footnote">
            Mức giá là giá thử nghiệm của dự án ({vnd(p.plus)}/năm, {vnd(p.cvSupport)}/lượt, {vnd(p.program)}/30 suất) và có thể điều chỉnh sau cổng kiểm chứng; giá đã bao gồm thuế theo quy định hiện hành nếu có.
          </p>
        </div>
      </section>
      <section className="section soft tight">
        <div className="container">
          <div className="sec-head reveal">
            <h2>So sánh chi tiết Cơ bản và Plus</h2>
          </div>
          <div className="compare reveal table-wrap" style={{ maxWidth: 900, margin: "0 auto" }}>
            <table>
              <thead>
                <tr><th>Quyền lợi</th><th>Cơ bản · 0đ</th><th className="us">Plus · {vnd(p.plus)}/năm</th></tr>
              </thead>
              <tbody>
                {rows.map(([k, a, b]) => (
                  <tr key={k}>
                    <td>{k}</td>
                    <td>{a === true ? <Check className="yes" /> : a === false ? <Minus className="no" /> : a}</td>
                    <td className="us">{b === true ? <Check className="yes" /> : b === false ? <Minus className="no" /> : b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="callout mint mt-24" style={{ maxWidth: 900, margin: "24px auto 0" }}>
            <ShieldCheck />
            <span><b>Cam kết dữ liệu:</b> Khi Plus hết hạn, bạn vẫn xem, sửa và xuất toàn bộ hồ sơ; chỉ các tính năng mở rộng tạm dừng cho đến khi gia hạn.</span>
          </div>
        </div>
      </section>
      <section className="section tight">
        <div className="container">
          <div className="sec-head reveal"><h2>Câu hỏi về gói dịch vụ</h2></div>
          <div className="faq">
            {faqs.map((f) => (
              <details key={f.id}><summary>{f.q}<Plus /></summary><p>{f.a}</p></details>
            ))}
          </div>
          <div className="row center mt-32">
            <Link to="/dang-ky" className="btn btn-primary btn-lg">Tạo hồ sơ miễn phí</Link>
          </div>
        </div>
      </section>
    </>
  );
}
