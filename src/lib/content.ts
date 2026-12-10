import type { Article, FAQ } from "./types";

// Nội dung mặc định cho Cẩm nang & Hỏi đáp — quản trị viên chỉnh sửa trong Admin › Nội dung.

export const DEFAULT_ARTICLES: Omit<Article, "id" | "views">[] = [
  {
    slug: "ghi-nhan-hoat-dong-dung-cach",
    title: "Ghi nhận hoạt động thế nào để 3 năm sau vẫn dùng được?",
    excerpt: "Khung 4 ô Bối cảnh – Vai trò – Đóng góp – Kết quả giúp mỗi bản ghi đủ thông tin để biến thành dòng CV thuyết phục.",
    category: "Ghi nhận hành trình",
    cover: "indigo",
    readMin: 5,
    status: "published",
    publishedAt: "2026-11-20T08:00:00.000Z",
    author: "Nhóm CareerID",
    body: `Phần lớn sinh viên chỉ bắt đầu viết CV khi sắp nộp hồ sơ. Lúc đó, những hoạt động của năm nhất, năm hai đã mờ nhạt: không nhớ thời gian, không nhớ mình làm phần nào, minh chứng thì nằm rải rác trong email và điện thoại cũ.

## Ghi ngay trong tuần diễn ra hoạt động
Một bản ghi được viết trong vòng 7 ngày sau hoạt động thường chính xác hơn rất nhiều so với việc nhớ lại sau 2 năm. Bạn không cần viết hay — chỉ cần viết đủ.

## Khung 4 ô của CareerID
- **Bối cảnh:** Hoạt động diễn ra ở đâu, trong khuôn khổ nào, nhằm mục đích gì?
- **Vai trò:** Bạn giữ vị trí gì? Trong nhóm bao nhiêu người?
- **Đóng góp cá nhân:** Bạn trực tiếp làm những việc gì? Bắt đầu bằng động từ hành động.
- **Kết quả:** Điều gì thay đổi nhờ đóng góp của bạn? Có số liệu nào đo được?

## Ví dụ trước và sau
Trước: “Tham gia đồ án quản lý thư viện.”

Sau: “Phụ trách giao diện trong nhóm 4 người; thiết kế luồng mượn – trả và trang danh sách 2.000 đầu sách; phát hiện, sửa 18 lỗi dữ liệu nhập trước buổi bảo vệ.”

## Đừng quên minh chứng
Chụp ảnh giao diện, lưu báo cáo PDF, liên kết mã nguồn — và chỉ chia sẻ khi bạn có quyền. CareerID cho phép đặt từng minh chứng ở chế độ Riêng tư cho đến khi bạn sẵn sàng.`,
  },
  {
    slug: "lam-ro-phan-viec-ca-nhan-trong-do-an-nhom",
    title: "Làm rõ phần việc cá nhân trong đồ án nhóm",
    excerpt: "Nhà tuyển dụng không chấm điểm cả nhóm — họ muốn biết bạn đã làm gì. Đây là cách trình bày trung thực và rõ ràng.",
    category: "Viết CV",
    cover: "sun",
    readMin: 4,
    status: "published",
    publishedAt: "2026-11-25T08:00:00.000Z",
    author: "Nhóm CareerID",
    body: `Đồ án nhóm là nguồn kinh nghiệm lớn nhất của sinh viên, nhưng cũng là nơi dễ “nói quá” nhất. Câu hỏi phỏng vấn phổ biến là: “Cụ thể bạn làm phần nào?”

## Ba câu hỏi cần trả lời
- Nhóm có bao nhiêu người và chia việc thế nào?
- Phần bạn chịu trách nhiệm chính là gì?
- Bạn có thể giải thích chi tiết phần đó trong 2 phút không?

## Cách viết
Dùng cấu trúc “Phụ trách X trong nhóm N người” rồi liệt kê 2–3 việc cụ thể. Nếu bạn hỗ trợ một phần khác, ghi “hỗ trợ” thay vì “xây dựng”.

## Minh chứng cho sản phẩm nhóm
Sản phẩm nhóm thuộc về cả nhóm. Trước khi công khai mã nguồn hoặc báo cáo, hãy hỏi ý kiến các thành viên. CareerID yêu cầu bạn xác nhận quyền chia sẻ trước khi minh chứng xuất hiện trên portfolio.`,
  },
  {
    slug: "minh-chung-va-quyen-chia-se",
    title: "Minh chứng là gì và khi nào bạn có quyền chia sẻ?",
    excerpt: "Ba trạng thái minh chứng — Tự khai, Có tệp/liên kết, Được xác nhận — và nguyên tắc chia sẻ an toàn.",
    category: "Minh chứng",
    cover: "mint",
    readMin: 4,
    status: "published",
    publishedAt: "2026-12-01T08:00:00.000Z",
    author: "Nhóm CareerID",
    body: `Minh chứng là tệp, liên kết hoặc tài liệu hỗ trợ xác nhận một hoạt động, vai trò hoặc kết quả.

## Ba trạng thái
- **Tự khai:** Bạn mô tả hoạt động nhưng chưa có tài liệu kèm theo.
- **Có minh chứng:** Có tệp hoặc liên kết đi kèm (báo cáo, ảnh, chứng chỉ, mã nguồn).
- **Đã xác nhận:** Đơn vị có thẩm quyền (khoa, CLB, doanh nghiệp) xác nhận khi có căn cứ.

## Khi nào được chia sẻ?
- Tài liệu do bạn tự tạo: được chia sẻ.
- Sản phẩm nhóm: cần đồng thuận của nhóm.
- Tài liệu nội bộ của doanh nghiệp nơi thực tập: không chia sẻ, chỉ ghi nhận mô tả.
- Thông tin cá nhân của người khác: không chia sẻ.

## Thu hồi liên kết
Mỗi liên kết chia sẻ trên CareerID có thể đặt hạn dùng và thu hồi bất cứ lúc nào trong mục Chia sẻ & Portfolio.`,
  },
  {
    slug: "mot-ho-so-nhieu-cv",
    title: "Một hồ sơ, nhiều CV: điều chỉnh CV theo từng vị trí",
    excerpt: "Đừng gửi một CV cho mọi công việc. Từ cùng một nguồn dữ liệu, hãy chọn lọc trải nghiệm phù hợp nhất cho từng vị trí.",
    category: "Viết CV",
    cover: "coral",
    readMin: 6,
    status: "published",
    publishedAt: "2026-12-05T08:00:00.000Z",
    author: "Nhóm CareerID",
    body: `Cùng một sinh viên Công nghệ thông tin có thể ứng tuyển thực tập Front-end, Tester hoặc Hỗ trợ kỹ thuật. Mỗi vị trí cần nhấn mạnh những trải nghiệm khác nhau.

## Quy trình 4 bước trên CareerID
- Chọn vị trí mục tiêu — hệ thống tải bộ tiêu chí năng lực tương ứng.
- Tích chọn hoạt động liên quan từ Dòng thời gian.
- Xem mức khớp từ khóa và kỹ năng còn thiếu.
- Chọn mẫu, xuất PDF và lưu phiên bản.

## Giữ lịch sử phiên bản
Mỗi lần gửi hồ sơ, hãy lưu một phiên bản. Khi được gọi phỏng vấn, bạn biết chính xác nhà tuyển dụng đang cầm bản CV nào.`,
  },
  {
    slug: "viet-gach-dau-dong-co-so-lieu",
    title: "Viết gạch đầu dòng có số liệu: ví dụ theo ngành",
    excerpt: "Số liệu biến một câu mô tả chung chung thành bằng chứng năng lực. Gợi ý cho CNTT, Kế toán, Marketing, Logistics.",
    category: "Viết CV",
    cover: "indigo",
    readMin: 5,
    status: "published",
    publishedAt: "2026-12-08T08:00:00.000Z",
    author: "Nhóm CareerID",
    body: `Công thức: **Động từ hành động + việc cụ thể + kết quả đo được.**

## Công nghệ thông tin
- Xây dựng 6 màn hình quản lý đơn hàng bằng React, giảm 35% thời gian tải trang.
- Viết 40 ca kiểm thử tự động cho API đăng nhập.

## Kế toán
- Đối soát 320 chứng từ thu chi tháng 7 tại đơn vị thực tập, không phát sinh sai lệch.
- Lập bảng tính theo dõi công nợ cho 45 khách hàng.

## Marketing
- Lên kế hoạch và thực hiện 12 bài đăng cho fanpage CLB, tăng 40% lượt tương tác.
- Tổ chức sự kiện chào tân sinh viên với 300 người tham dự.

## Logistics
- Cập nhật tồn kho hằng ngày cho 1.200 mã hàng.
- Đề xuất sắp xếp lại vị trí kệ giúp giảm 15% thời gian lấy hàng.

Lưu ý: chỉ ghi số liệu bạn có căn cứ. CareerID không tự thêm số liệu vào hồ sơ của bạn.`,
  },
  {
    slug: "lo-trinh-4-nam-ho-so-nghe-nghiep",
    title: "Lộ trình 4 năm: mỗi học kỳ nên làm gì cho hồ sơ nghề nghiệp",
    excerpt: "Năm nhất khởi tạo, năm hai tích lũy, năm ba phát triển, năm tư ứng tuyển — mục tiêu cụ thể cho từng giai đoạn.",
    category: "Ghi nhận hành trình",
    cover: "sun",
    readMin: 7,
    status: "published",
    publishedAt: "2026-12-10T08:00:00.000Z",
    author: "Nhóm CareerID",
    body: `## Năm nhất — Khởi tạo
- Hoàn thiện hồ sơ nền và ghi mục tiêu nghề nghiệp ban đầu.
- Lưu bài thực hành đầu tiên kèm sản phẩm.
- Tham gia ít nhất một CLB hoặc hoạt động.

## Năm hai — Tích lũy
- Mỗi học kỳ ghi ít nhất 2 bản ghi có vai trò rõ ràng.
- Kiểm tra liên kết minh chứng còn hoạt động.

## Năm ba — Phát triển
- Dự án chuyên ngành, cuộc thi, chứng chỉ.
- Đối chiếu kỹ năng với vị trí mục tiêu để tìm khoảng trống.
- Bắt đầu tìm thực tập.

## Năm tư — Ứng tuyển
- Tạo CV theo từng vị trí từ dữ liệu đã tích lũy.
- Xuất bản portfolio với quyền truy cập có kiểm soát.
- Cân nhắc hỗ trợ CV chuyên sâu cho vị trí quan trọng.`,
  },
];

export const DEFAULT_FAQS: Omit<FAQ, "id">[] = [
  { group: "Sản phẩm", order: 1, q: "CareerID khác gì một trang tạo CV?", a: "Trình tạo CV xử lý bước cuối. CareerID đồng hành từ năm nhất: bạn ghi nhận hoạt động theo học kỳ, gắn vai trò – kết quả – minh chứng, rồi tạo nhiều CV theo vị trí từ cùng một nguồn dữ liệu. CV là đầu ra, không phải toàn bộ sản phẩm." },
  { group: "Sản phẩm", order: 2, q: "Tôi có phải trả tiền để tải CV PDF không?", a: "Không. Gói Cơ bản miễn phí vẫn xuất PDF không gắn logo, không giới hạn số lần tải. Chúng tôi không dùng “bẫy thanh toán” ở bước tải xuống." },
  { group: "Sản phẩm", order: 3, q: "Có bao nhiêu mẫu CV?", a: "Hiện có 14 mẫu với nhiều phong cách: hiện đại, cổ điển chuẩn ATS, tối giản, sáng tạo, dòng thời gian, công nghệ, minh chứng… Mỗi mẫu đổi được màu, phông chữ, cỡ chữ, khoảng cách và ngôn ngữ Việt/Anh." },
  { group: "Gói dịch vụ", order: 4, q: "CareerID Plus gồm những gì?", a: "Plus (99.000đ/năm) mở không giới hạn CV theo vị trí, lịch sử phiên bản, toàn bộ mẫu cao cấp, portfolio và mã QR có hạn dùng/thu hồi, dung lượng minh chứng mở rộng và CV song ngữ." },
  { group: "Gói dịch vụ", order: 5, q: "Hết hạn Plus thì dữ liệu có bị khóa không?", a: "Không. Hồ sơ, dòng thời gian và minh chứng cốt lõi luôn thuộc về bạn. Khi Plus hết hạn, bạn chỉ quay về giới hạn của gói Cơ bản." },
  { group: "Gói dịch vụ", order: 6, q: "Hỗ trợ CV chuyên sâu hoạt động thế nào?", a: "Bạn chọn vị trí ứng tuyển, gửi mô tả công việc và CV. Người hướng dẫn cùng bạn chọn minh chứng và biên tập CV cho vị trí đó, trả phản hồi trong mục tiêu 3 ngày làm việc. Chúng tôi không cam kết kết quả tuyển dụng." },
  { group: "Gói dịch vụ", order: 7, q: "Thanh toán bằng cách nào?", a: "Chuyển khoản ngân hàng hoặc ví điện tử theo mã đơn hàng. Sau khi bộ phận vận hành xác nhận giao dịch, quyền lợi được kích hoạt và bạn nhận thông báo." },
  { group: "Dữ liệu & quyền riêng tư", order: 8, q: "Ai được xem hồ sơ của tôi?", a: "Chỉ bạn. Bạn chủ động tạo liên kết chia sẻ, chọn nội dung hiển thị, đặt hạn dùng và thu hồi khi cần. Người hướng dẫn chỉ xem phần bạn gửi trong yêu cầu hỗ trợ." },
  { group: "Dữ liệu & quyền riêng tư", order: 9, q: "Nhà trường mua chương trình có xem được hồ sơ cá nhân không?", a: "Không mặc nhiên. Tổ chức chỉ nhận báo cáo tổng hợp (tỷ lệ kích hoạt, mức hoàn thiện, số lượt cập nhật) không định danh. Dữ liệu cá nhân chỉ được chia sẻ khi bạn đồng ý cho từng minh chứng cụ thể." },
  { group: "Dữ liệu & quyền riêng tư", order: 10, q: "Tôi có thể xuất hoặc xóa dữ liệu không?", a: "Có. Trong Cài đặt › Quyền dữ liệu, bạn tải toàn bộ dữ liệu dạng JSON, nhập lại khi cần, hoặc xóa vĩnh viễn tài khoản." },
  { group: "Dữ liệu & quyền riêng tư", order: 11, q: "CareerID có dùng AI viết CV hộ không?", a: "Trợ lý hồ sơ của CareerID hoạt động theo quy tắc minh bạch: phát hiện thiếu vai trò, thiếu số liệu, thiếu minh chứng và gợi ý cách diễn đạt. Hệ thống không tự thêm thành tích hay số liệu — bạn là người xác nhận mọi nội dung." },
  { group: "Nhà trường & tổ chức", order: 12, q: "Chương trình đồng hành 30 suất gồm gì?", a: "Buổi hướng dẫn tạo hồ sơ, mốc cập nhật theo học kỳ, hướng dẫn lưu minh chứng, hỗ trợ tổng hợp CV ở giai đoạn phù hợp và báo cáo tổng hợp. Giá thử nghiệm 7,9 triệu đồng/30 suất, có hợp đồng và nghiệm thu." },
];
