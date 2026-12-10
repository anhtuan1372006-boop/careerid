// Bộ tiêu chí năng lực theo vị trí — bám 8 ngành mục tiêu của dự án
// (CNTT, Kế toán, Kinh tế, QTKD, Tài chính – Ngân hàng, Marketing, Logistics, TMĐT).
// Đây là khung tham khảo để người học đối chiếu, không phải chuẩn tuyển dụng.

export interface Framework {
  id: string;
  title: string;
  major: string;
  icon: string;
  skills: { name: string; weight: number }[];
  keywords: string[];
  tips: string[];
}

export const FRAMEWORKS: Framework[] = [
  {
    id: "frontend",
    title: "Lập trình viên Front-end",
    major: "Công nghệ thông tin",
    icon: "code",
    skills: [
      { name: "HTML/CSS", weight: 3 }, { name: "JavaScript", weight: 3 }, { name: "TypeScript", weight: 2 },
      { name: "React", weight: 3 }, { name: "Responsive design", weight: 2 }, { name: "Git", weight: 2 },
      { name: "REST API", weight: 2 }, { name: "Kiểm thử", weight: 1 }, { name: "Làm việc nhóm", weight: 1 },
    ],
    keywords: ["giao diện", "react", "javascript", "responsive", "component", "api", "git", "figma", "tối ưu", "website"],
    tips: ["Gắn liên kết GitHub/bản demo cho mỗi dự án.", "Nêu rõ phần việc cá nhân trong đồ án nhóm.", "Đưa số liệu: số trang, thời gian tải, số người dùng thử."],
  },
  {
    id: "backend",
    title: "Lập trình viên Back-end",
    major: "Công nghệ thông tin",
    icon: "server",
    skills: [
      { name: "C#/.NET", weight: 3 }, { name: "SQL", weight: 3 }, { name: "REST API", weight: 3 }, { name: "Git", weight: 2 },
      { name: "Thiết kế CSDL", weight: 2 }, { name: "Docker", weight: 1 }, { name: "Kiểm thử", weight: 2 }, { name: "Bảo mật", weight: 1 },
    ],
    keywords: ["api", "cơ sở dữ liệu", "sql", "server", ".net", "xác thực", "kiểm thử", "docker", "hiệu năng"],
    tips: ["Mô tả kiến trúc và lý do chọn công nghệ.", "Nêu cách bạn kiểm thử và xử lý lỗi.", "Có sơ đồ CSDL hoặc tài liệu API làm minh chứng."],
  },
  {
    id: "data",
    title: "Chuyên viên Phân tích dữ liệu",
    major: "Công nghệ thông tin",
    icon: "chart",
    skills: [
      { name: "SQL", weight: 3 }, { name: "Excel", weight: 2 }, { name: "Python", weight: 2 }, { name: "Power BI", weight: 2 },
      { name: "Thống kê", weight: 2 }, { name: "Trực quan hóa dữ liệu", weight: 2 }, { name: "Tư duy phản biện", weight: 1 },
    ],
    keywords: ["dữ liệu", "phân tích", "báo cáo", "dashboard", "sql", "python", "excel", "insight", "khảo sát"],
    tips: ["Trình bày câu hỏi → dữ liệu → phát hiện → đề xuất.", "Đính kèm dashboard hoặc notebook làm minh chứng."],
  },
  {
    id: "uiux",
    title: "Thiết kế UI/UX",
    major: "Công nghệ thông tin",
    icon: "pen",
    skills: [
      { name: "Figma", weight: 3 }, { name: "Nghiên cứu người dùng", weight: 3 }, { name: "Wireframe", weight: 2 },
      { name: "Prototype", weight: 2 }, { name: "Design system", weight: 2 }, { name: "Giao tiếp", weight: 1 },
    ],
    keywords: ["figma", "người dùng", "phỏng vấn", "prototype", "wireframe", "trải nghiệm", "giao diện", "kiểm thử"],
    tips: ["Portfolio quan trọng hơn CV: chọn 3 case study tốt nhất.", "Mô tả vấn đề, quá trình và kết quả đo được."],
  },
  {
    id: "accountant",
    title: "Kế toán viên",
    major: "Kế toán",
    icon: "calc",
    skills: [
      { name: "Kế toán tài chính", weight: 3 }, { name: "Excel", weight: 3 }, { name: "Phần mềm kế toán (MISA)", weight: 2 },
      { name: "Thuế", weight: 2 }, { name: "Lập báo cáo tài chính", weight: 2 }, { name: "Cẩn thận, chính xác", weight: 1 },
      { name: "Chứng chỉ kế toán", weight: 1 },
    ],
    keywords: ["chứng từ", "sổ sách", "báo cáo", "thuế", "misa", "excel", "đối soát", "hóa đơn", "quyết toán"],
    tips: ["Ghi rõ nghiệp vụ đã thực hành và phần mềm sử dụng.", "Kỳ thực tập: nêu số chứng từ/khối lượng công việc xử lý."],
  },
  {
    id: "marketing",
    title: "Chuyên viên Marketing",
    major: "Marketing",
    icon: "megaphone",
    skills: [
      { name: "Content marketing", weight: 3 }, { name: "Social media", weight: 3 }, { name: "Nghiên cứu thị trường", weight: 2 },
      { name: "Canva/Design cơ bản", weight: 2 }, { name: "Quảng cáo số", weight: 2 }, { name: "Phân tích số liệu", weight: 2 },
      { name: "Sáng tạo", weight: 1 },
    ],
    keywords: ["chiến dịch", "nội dung", "fanpage", "tiếp cận", "tương tác", "khách hàng", "thương hiệu", "sự kiện", "quảng cáo"],
    tips: ["Luôn kèm số liệu: lượt tiếp cận, tỷ lệ tương tác, số người tham dự.", "Đính kèm ảnh chụp bài đăng/kế hoạch chiến dịch."],
  },
  {
    id: "business",
    title: "Quản trị kinh doanh",
    major: "Quản trị kinh doanh",
    icon: "briefcase",
    skills: [
      { name: "Lập kế hoạch", weight: 3 }, { name: "Quản lý dự án", weight: 2 }, { name: "Đàm phán", weight: 2 },
      { name: "Phân tích kinh doanh", weight: 2 }, { name: "Excel", weight: 2 }, { name: "Lãnh đạo", weight: 2 }, { name: "Thuyết trình", weight: 1 },
    ],
    keywords: ["kế hoạch", "kinh doanh", "doanh thu", "khách hàng", "đội nhóm", "quản lý", "điều phối", "đề xuất"],
    tips: ["Nêu quy mô đội nhóm và ngân sách bạn từng phụ trách.", "Cuộc thi khởi nghiệp là minh chứng giá trị."],
  },
  {
    id: "finance",
    title: "Chuyên viên Tài chính – Ngân hàng",
    major: "Tài chính – Ngân hàng",
    icon: "bank",
    skills: [
      { name: "Phân tích tài chính", weight: 3 }, { name: "Excel", weight: 3 }, { name: "Thẩm định tín dụng", weight: 2 },
      { name: "Kiến thức sản phẩm ngân hàng", weight: 2 }, { name: "Chăm sóc khách hàng", weight: 2 }, { name: "Tiếng Anh", weight: 1 },
    ],
    keywords: ["tài chính", "tín dụng", "phân tích", "khách hàng", "rủi ro", "báo cáo", "ngân hàng", "đầu tư"],
    tips: ["Nêu rõ mô hình/bảng tính đã xây dựng.", "Kỳ thực tập ngân hàng: số hồ sơ, chỉ tiêu đã hỗ trợ."],
  },
  {
    id: "logistics",
    title: "Chuyên viên Logistics",
    major: "Logistics và chuỗi cung ứng",
    icon: "truck",
    skills: [
      { name: "Quản lý kho", weight: 2 }, { name: "Chứng từ xuất nhập khẩu", weight: 3 }, { name: "Excel", weight: 2 },
      { name: "Điều phối vận tải", weight: 2 }, { name: "Tiếng Anh", weight: 2 }, { name: "Giải quyết vấn đề", weight: 1 },
    ],
    keywords: ["kho", "vận tải", "chứng từ", "xuất nhập khẩu", "chuỗi cung ứng", "tồn kho", "đơn hàng", "tối ưu"],
    tips: ["Ghi rõ quy trình đã tham gia và khối lượng đơn hàng.", "Đề xuất cải tiến có số liệu là điểm cộng lớn."],
  },
  {
    id: "ecommerce",
    title: "Chuyên viên Thương mại điện tử",
    major: "Thương mại điện tử",
    icon: "cart",
    skills: [
      { name: "Vận hành sàn TMĐT", weight: 3 }, { name: "Quảng cáo số", weight: 2 }, { name: "Content marketing", weight: 2 },
      { name: "Phân tích số liệu", weight: 2 }, { name: "Chăm sóc khách hàng", weight: 2 }, { name: "Excel", weight: 1 },
    ],
    keywords: ["shopee", "sàn", "đơn hàng", "doanh số", "livestream", "quảng cáo", "tỷ lệ chuyển đổi", "khách hàng"],
    tips: ["Nêu doanh số, số đơn, tỷ lệ chuyển đổi bạn đã đóng góp.", "Ảnh chụp dashboard cửa hàng là minh chứng tốt."],
  },
  {
    id: "economics",
    title: "Chuyên viên Kinh tế – Kế hoạch",
    major: "Kinh tế",
    icon: "trend",
    skills: [
      { name: "Phân tích kinh tế", weight: 3 }, { name: "Nghiên cứu", weight: 2 }, { name: "Excel", weight: 2 },
      { name: "Viết báo cáo", weight: 2 }, { name: "Thống kê", weight: 2 }, { name: "Thuyết trình", weight: 1 },
    ],
    keywords: ["nghiên cứu", "phân tích", "chính sách", "khảo sát", "báo cáo", "số liệu", "kinh tế", "dự báo"],
    tips: ["Nghiên cứu khoa học sinh viên nên được ghi rõ vai trò và kết quả.", "Kèm báo cáo/bài báo làm minh chứng."],
  },
];

export const ACTION_VERBS = [
  "Xây dựng", "Thiết kế", "Phát triển", "Triển khai", "Tối ưu", "Phân tích", "Quản lý", "Điều phối", "Tổ chức",
  "Lập kế hoạch", "Đề xuất", "Cải thiện", "Giảm", "Tăng", "Hoàn thành", "Phụ trách", "Hướng dẫn", "Nghiên cứu",
  "Thực hiện", "Kiểm thử", "Đối soát", "Lập báo cáo", "Dẫn dắt", "Đàm phán", "Khảo sát", "Viết", "Vận hành",
];

export const getFramework = (id?: string) => FRAMEWORKS.find((f) => f.id === id);

export const MAJORS = [
  "Công nghệ thông tin", "Kế toán", "Kinh tế", "Quản trị kinh doanh", "Tài chính – Ngân hàng",
  "Marketing", "Logistics và chuỗi cung ứng", "Thương mại điện tử", "Ngôn ngữ Anh", "Khác",
];
