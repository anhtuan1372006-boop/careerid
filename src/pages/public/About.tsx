import { Link } from "react-router-dom";
import { ArrowRight, Compass, Eye, FileCheck2, HandHeart, Lock, Sparkles, Target } from "lucide-react";
import { useReveal } from "./Home";
import { Avatar, LogoMark } from "../../components/ui";

const TEAM = [
  { n: "Nguyễn Anh Tuấn", r: "Đại diện nhóm · Sản phẩm", c: "K11A1 Công nghệ thông tin" },
  { n: "Bùi Hoàng Anh", r: "Kỹ thuật & dữ liệu", c: "K11A1 Công nghệ thông tin" },
  { n: "Hoàng Hoắc Đô", r: "Phát triển nền tảng", c: "K11A1 Công nghệ thông tin" },
  { n: "Trương Thanh Thủy", r: "Tài chính & vận hành", c: "K11A2 Kế toán" },
  { n: "Lê Thị Cẩm Tú", r: "Kế hoạch & đối tác", c: "K11A2 Kế toán" },
];

export default function About() {
  useReveal();
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow"><Compass size={15} /> Về CareerID</span>
          <h1>Hồ sơ nghề nghiệp không được viết trong một đêm trước hạn nộp.</h1>
          <p>CareerID giúp sinh viên ghi nhận hành trình 4 năm đại học — học tập, dự án, hoạt động, thực tập — cùng minh chứng, để khi ứng tuyển, mỗi dòng CV đều có câu chuyện và bằng chứng đi kèm.</p>
        </div>
      </section>

      <section className="section tight">
        <div className="container grid-2" style={{ gap: 56, alignItems: "center" }}>
          <div className="stack gap-16 reveal">
            <span className="eyebrow">Vì sao chúng tôi làm CareerID</span>
            <h2 style={{ fontSize: "clamp(28px,3vw,40px)", letterSpacing: "-0.03em" }}>Sinh viên có trải nghiệm — nhưng thiếu dấu vết để chứng minh.</h2>
            <p className="muted" style={{ fontSize: 16.5, lineHeight: 1.75 }}>
              Mỗi năm có hơn 300 nghìn sinh viên tốt nghiệp đại học. Đến năm cuối, nhiều bạn mới bắt đầu nhớ lại mình đã làm gì, ở đâu, kết quả ra sao — giấy khen thất lạc, sản phẩm đồ án không còn, vai trò trong dự án nhóm mơ hồ. Các công cụ tạo CV chỉ xử lý bước cuối cùng; còn quá trình 4 năm thì không ai đồng hành.
            </p>
            <p className="muted" style={{ fontSize: 16.5, lineHeight: 1.75 }}>
              CareerID ra đời từ chính trải nghiệm của nhóm sinh viên Trường Đại học Nghệ An: một nơi để ghi lại đều đặn, lưu minh chứng an toàn, và biến dữ liệu tích lũy thành CV đúng vị trí chỉ trong vài phút.
            </p>
          </div>
          <div className="card card-pad stack gap-14 reveal" style={{ background: "linear-gradient(160deg, var(--indigo-25), #fff)" }}>
            <div className="row gap-12"><LogoMark size={46} /><div><b style={{ fontSize: 18 }}>CareerID</b><div className="xs muted semi" style={{ letterSpacing: ".14em" }}>HỒ SƠ · MINH CHỨNG · TƯƠNG LAI</div></div></div>
            <div className="divider" />
            <div className="row gap-12"><span className="stat-ico ico-brand"><Target /></span><div><b>Sứ mệnh</b><p className="small muted">Giúp mỗi sinh viên ra trường với một hồ sơ nghề nghiệp trung thực, có minh chứng, phản ánh đúng năng lực tích lũy.</p></div></div>
            <div className="row gap-12"><span className="stat-ico ico-sun"><Eye /></span><div><b>Tầm nhìn 2029</b><p className="small muted">Trở thành hạ tầng hồ sơ nghề nghiệp cho sinh viên các trường đại học khu vực Bắc Trung Bộ.</p></div></div>
            <img src="./brand-kit.jpg" alt="Bộ nhận diện thương hiệu CareerID" style={{ borderRadius: 14, border: "1px solid var(--line)", width: "100%" }} />
          </div>
        </div>
      </section>

      <section className="section soft tight">
        <div className="container">
          <div className="sec-head reveal"><span className="eyebrow">Nguyên tắc sản phẩm</span><h2>Ba điều chúng tôi không đánh đổi</h2></div>
          <div className="value-grid reveal">
            <div className="value-card"><span className="stat-ico ico-brand"><FileCheck2 /></span><h3>Trung thực trước tiên</h3><p>Trợ lý hồ sơ chỉ gợi ý cách trình bày, không tự tạo thành tích. Mỗi minh chứng hiển thị rõ mức độ: Tự khai, Có tệp/liên kết, hoặc Được xác nhận.</p></div>
            <div className="value-card"><span className="stat-ico ico-mint"><Lock /></span><h3>Dữ liệu là của sinh viên</h3><p>Mặc định riêng tư. Sinh viên quyết định chia sẻ gì, với ai, trong bao lâu; có thể xuất hoặc xóa toàn bộ bất cứ lúc nào. Nhà trường chỉ nhận số liệu tổng hợp.</p></div>
            <div className="value-card"><span className="stat-ico ico-sun"><HandHeart /></span><h3>Không môi giới việc làm</h3><p>CareerID không thu phí giới thiệu việc làm và không bán dữ liệu. Doanh thu đến từ gói Plus, dịch vụ hỗ trợ CV và chương trình đồng hành với nhà trường.</p></div>
          </div>
        </div>
      </section>

      <section className="section tight">
        <div className="container">
          <div className="sec-head reveal"><span className="eyebrow">Đội ngũ</span><h2>Nhóm sáng lập</h2><p>Sinh viên Trường Đại học Nghệ An, kết hợp chuyên môn công nghệ và tài chính – kế toán.</p></div>
          <div className="team-grid reveal">
            {TEAM.map((m) => (
              <div key={m.n} className="team-card"><Avatar name={m.n} size={72} /><b>{m.n}</b><span className="small" style={{ color: "var(--indigo-600)", fontWeight: 600 }}>{m.r}</span><span className="xs muted">{m.c}</span></div>
            ))}
            <div className="team-card" style={{ background: "linear-gradient(160deg, var(--sun-50), #fff)", borderColor: "#ffe6a0" }}><Avatar name="Ngô Hà Châu Loan" size={72} /><b>GV. Ngô Hà Châu Loan</b><span className="small" style={{ color: "var(--sun-700)", fontWeight: 600 }}>Giảng viên hướng dẫn</span><span className="xs muted">Trường Đại học Nghệ An</span></div>
          </div>
        </div>
      </section>

      <section className="section soft tight">
        <div className="container">
          <div className="cta-band reveal">
            <h2>Bắt đầu ghi lại hành trình của bạn hôm nay</h2>
            <p>Miễn phí với gói Basic. Không cần thẻ thanh toán.</p>
            <div className="row center gap-12 wrap">
              <Link to="/dang-ky" className="btn btn-sun btn-lg"><Sparkles /> Tạo hồ sơ miễn phí</Link>
              <Link to="/nha-truong" className="btn btn-glass btn-lg">Hợp tác cùng CareerID <ArrowRight /></Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
