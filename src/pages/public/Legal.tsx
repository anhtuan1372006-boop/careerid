import { Link } from "react-router-dom";
import { FileText, ShieldCheck } from "lucide-react";
import { useDB } from "../../lib/db";

type Sec = { id: string; h: string; p: string[] };

const PRIVACY: Sec[] = [
  { id: "pham-vi", h: "1. Phạm vi áp dụng", p: ["Chính sách này mô tả cách CareerID thu thập, sử dụng, lưu trữ và bảo vệ dữ liệu cá nhân của người dùng (sinh viên, người hướng dẫn, cán bộ đơn vị đối tác) khi sử dụng nền tảng CareerID.", "CareerID tuân thủ các quy định pháp luật Việt Nam về bảo vệ dữ liệu cá nhân. Khi có khác biệt, quy định pháp luật được ưu tiên áp dụng."] },
  { id: "du-lieu", h: "2. Dữ liệu chúng tôi xử lý", p: ["Thông tin tài khoản: họ tên, email, mật khẩu (chỉ lưu dạng băm PBKDF2-SHA256, không lưu bản rõ).", "Hồ sơ do bạn tự nhập: thông tin học tập, hoạt động, kỹ năng, mục tiêu nghề nghiệp, ảnh đại diện.", "Minh chứng do bạn tải lên: tệp, ảnh, liên kết. Mặc định ở chế độ riêng tư.", "Dữ liệu giao dịch: mã đơn hàng, dịch vụ, số tiền, trạng thái. CareerID không lưu số thẻ hay thông tin tài khoản ngân hàng của bạn.", "Nhật ký thao tác phục vụ bảo mật: đăng nhập, thay đổi dữ liệu quan trọng."] },
  { id: "muc-dich", h: "3. Mục đích sử dụng", p: ["Cung cấp tính năng: lưu hồ sơ, tạo CV, chấm điểm theo quy tắc, chia sẻ portfolio theo lựa chọn của bạn.", "Vận hành dịch vụ trả phí: kích hoạt Plus, phân công người hướng dẫn hỗ trợ CV.", "Tạo báo cáo tổng hợp, không định danh cho đơn vị đối tác khi bạn tham gia chương trình của đơn vị.", "CareerID không bán dữ liệu, không dùng dữ liệu cho quảng cáo của bên thứ ba và không làm môi giới tuyển dụng."] },
  { id: "chia-se", h: "4. Chia sẻ dữ liệu", p: ["Chỉ bạn quyết định chia sẻ: liên kết portfolio/CV có hạn dùng và có thể thu hồi; chỉ hoạt động bạn bật “hiện trên portfolio” và minh chứng không ở chế độ riêng tư mới xuất hiện.", "Người hướng dẫn chỉ xem CV và nội dung bạn gửi kèm yêu cầu hỗ trợ được phân công.", "Đơn vị đối tác chỉ xem minh chứng khi bạn chủ động gửi yêu cầu xác nhận; báo cáo chương trình chỉ gồm số liệu tổng hợp và ẩn chỉ số chi tiết với nhóm dưới 5 người."] },
  { id: "luu-tru", h: "5. Lưu trữ & bảo mật", p: ["Ở phiên bản thử nghiệm hiện tại, dữ liệu và tệp minh chứng được lưu trong bộ nhớ trình duyệt trên thiết bị của bạn. Khi CareerID kết nối máy chủ chính thức, dữ liệu sẽ được mã hóa khi truyền và khi lưu trữ.", "Mật khẩu được băm kèm muối ngẫu nhiên; các thao tác nhạy cảm được ghi nhật ký."] },
  { id: "quyen", h: "6. Quyền của bạn", p: ["Xem, chỉnh sửa toàn bộ hồ sơ bất cứ lúc nào.", "Xuất bản sao dữ liệu (JSON) và khôi phục từ bản sao trong Cài đặt & dữ liệu.", "Rút lại chia sẻ bằng cách thu hồi liên kết.", "Xóa tài khoản vĩnh viễn cùng toàn bộ dữ liệu liên quan.", "Liên hệ ban điều hành để khiếu nại hoặc yêu cầu hỗ trợ về dữ liệu."] },
  { id: "thay-doi", h: "7. Thay đổi chính sách", p: ["Khi có thay đổi quan trọng, CareerID sẽ thông báo trên nền tảng trước khi áp dụng. Phiên bản hiện hành có hiệu lực từ ngày 01/12/2026."] },
];

const TERMS: Sec[] = [
  { id: "dich-vu", h: "1. Dịch vụ", p: ["CareerID là nền tảng hồ sơ nghề nghiệp số giúp sinh viên ghi nhận hành trình học tập, lưu minh chứng và tạo CV. CareerID không phải dịch vụ việc làm và không bảo đảm kết quả tuyển dụng."] },
  { id: "tai-khoan", h: "2. Tài khoản", p: ["Bạn chịu trách nhiệm bảo mật mật khẩu và mọi hoạt động trong tài khoản.", "Mỗi người dùng chỉ sử dụng một tài khoản cá nhân. Tài khoản vi phạm có thể bị tạm khóa."] },
  { id: "noi-dung", h: "3. Trung thực nội dung", p: ["Bạn cam kết thông tin và minh chứng là đúng sự thật và bạn có quyền sử dụng.", "Trợ lý hồ sơ chỉ gợi ý cách trình bày, không tạo thành tích. Nhãn “Được xác nhận” chỉ do đơn vị đối tác cấp sau khi kiểm tra.", "Nghiêm cấm giả mạo minh chứng, mạo danh đơn vị xác nhận."] },
  { id: "thanh-toan", h: "4. Gói dịch vụ & thanh toán", p: ["Gói Basic miễn phí. Gói Plus có thời hạn 12 tháng kể từ khi đơn được xác nhận; gia hạn sẽ cộng dồn thời gian, không tự động trừ tiền.", "Hết hạn Plus, dữ liệu cốt lõi vẫn được giữ; các tính năng Plus tạm khóa cho tới khi gia hạn.", "Dịch vụ hỗ trợ CV chuyên sâu: kết quả trong 3 ngày làm việc sau khi xác nhận thanh toán; có thể yêu cầu hoàn tiền trước khi người hướng dẫn bắt đầu góp ý."] },
  { id: "so-huu", h: "5. Quyền sở hữu", p: ["Nội dung hồ sơ thuộc về bạn. Bạn cấp cho CareerID quyền lưu trữ và hiển thị nội dung trong phạm vi cần thiết để cung cấp dịch vụ.", "Giao diện, mẫu CV, nhãn hiệu CareerID thuộc quyền của nhóm phát triển."] },
  { id: "gioi-han", h: "6. Giới hạn trách nhiệm", p: ["Phiên bản thử nghiệm lưu dữ liệu trên thiết bị; bạn nên định kỳ xuất bản sao dữ liệu. CareerID không chịu trách nhiệm với dữ liệu mất do người dùng xóa bộ nhớ trình duyệt."] },
  { id: "hieu-luc", h: "7. Hiệu lực", p: ["Điều khoản có hiệu lực từ ngày 01/12/2026 và có thể được cập nhật; thay đổi quan trọng sẽ được thông báo trước."] },
];

export default function Legal({ kind }: { kind: "privacy" | "terms" }) {
  const email = useDB((s) => s.settings.contactEmail);
  const secs = kind === "privacy" ? PRIVACY : TERMS;
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">{kind === "privacy" ? <><ShieldCheck size={15} /> Quyền riêng tư</> : <><FileText size={15} /> Điều khoản</>}</span>
          <h1>{kind === "privacy" ? "Chính sách quyền riêng tư" : "Điều khoản sử dụng"}</h1>
          <p>{kind === "privacy" ? "Viết bằng ngôn ngữ dễ hiểu: dữ liệu nào được xử lý, để làm gì, ai được xem và bạn có những quyền gì." : "Những thỏa thuận cơ bản khi bạn sử dụng CareerID."}</p>
        </div>
      </section>
      <section className="section tight">
        <div className="container legal">
          <nav>{secs.map((s) => <a key={s.id} href={`#${s.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>{s.h}</a>)}</nav>
          <div className="prose" style={{ maxWidth: 760 }}>
            {secs.map((s) => (
              <div key={s.id} id={s.id} style={{ scrollMarginTop: 96 }}>
                <h2>{s.h}</h2>
                {s.p.length > 1 ? <ul>{s.p.map((x) => <li key={x}>{x}</li>)}</ul> : <p>{s.p[0]}</p>}
              </div>
            ))}
            <p className="small muted mt-32">Liên hệ về {kind === "privacy" ? "dữ liệu cá nhân" : "điều khoản"}: {email || <Link to="/lien-he" className="text-brand">biểu mẫu liên hệ</Link>}. Xem thêm {kind === "privacy" ? <Link to="/dieu-khoan" className="text-brand">Điều khoản sử dụng</Link> : <Link to="/chinh-sach" className="text-brand">Chính sách quyền riêng tư</Link>}.</p>
          </div>
        </div>
      </section>
    </>
  );
}
