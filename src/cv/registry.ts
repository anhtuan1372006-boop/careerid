import type { SectionKey } from "../lib/types";

export type Layout = "single" | "sidebar-left" | "sidebar-right" | "split";
export type SkillStyle = "bars" | "chips" | "dots" | "list" | "tags";

export interface TemplateMeta {
  id: string;
  name: string;
  style: "Hiện đại" | "Cổ điển" | "Tối giản" | "Sáng tạo" | "Chuyên nghiệp" | "Công nghệ";
  desc: string;
  bestFor: string;
  ats: boolean;
  layout: Layout;
  side: SectionKey[];
  skill: SkillStyle;
  color: string;
  font: string;
  photo: boolean;
  signature?: boolean;
}

export const TEMPLATES: TemplateMeta[] = [
  { id: "aurora", name: "Aurora", style: "Hiện đại", desc: "Cột bên chuyển sắc, ảnh tròn, thanh kỹ năng — nổi bật mà vẫn gọn gàng.", bestFor: "CNTT, Marketing, TMĐT", ats: false, layout: "sidebar-left", side: ["skills", "languages", "certificates", "hobbies"], skill: "bars", color: "#4338F5", font: "Be Vietnam Pro", photo: true },
  { id: "ivy", name: "Ivy League", style: "Cổ điển", desc: "Một cột, chữ có chân, đường kẻ mảnh — chuẩn ATS, phù hợp hồ sơ học thuật.", bestFor: "Kế toán, Tài chính, Học bổng", ats: true, layout: "single", side: [], skill: "list", color: "#14123A", font: "Lora", photo: false },
  { id: "nordic", name: "Nordic", style: "Tối giản", desc: "Nhiều khoảng trắng, tiêu đề chữ nhỏ giãn cách — tinh tế và dễ đọc.", bestFor: "Mọi ngành", ats: true, layout: "single", side: [], skill: "chips", color: "#0F766E", font: "Inter", photo: false },
  { id: "journey", name: "Journey", style: "Sáng tạo", desc: "Trải nghiệm hiển thị như dòng thời gian — kể câu chuyện 4 năm của bạn.", bestFor: "Sinh viên năm 3–4", ats: false, layout: "sidebar-right", side: ["skills", "languages", "certificates", "hobbies"], skill: "dots", color: "#4338F5", font: "Be Vietnam Pro", photo: true, signature: true },
  { id: "spark", name: "Spark", style: "Sáng tạo", desc: "Đầu trang khối màu cắt chéo, điểm nhấn vàng nắng — năng lượng và cá tính.", bestFor: "Marketing, Truyền thông, Thiết kế", ats: false, layout: "single", side: [], skill: "chips", color: "#4338F5", font: "Montserrat", photo: true },
  { id: "executive", name: "Executive", style: "Chuyên nghiệp", desc: "Đầu trang mực sẫm, chữ tên có chân, cột phụ xám nhạt — chững chạc.", bestFor: "Quản trị, Tài chính – Ngân hàng", ats: false, layout: "sidebar-right", side: ["skills", "languages", "certificates", "hobbies"], skill: "list", color: "#B8860B", font: "Playfair Display", photo: true },
  { id: "devcode", name: "DevCode", style: "Công nghệ", desc: "Tiêu đề dạng mã nguồn, đầu trang kiểu cửa sổ terminal — dành cho dân code.", bestFor: "Lập trình, Dữ liệu", ats: false, layout: "single", side: [], skill: "tags", color: "#16A34A", font: "Source Code Pro", photo: false },
  { id: "evidence", name: "Evidence+", style: "Chuyên nghiệp", desc: "Độc quyền CareerID: mỗi trải nghiệm gắn trạng thái minh chứng, kèm mã QR portfolio.", bestFor: "Ngày hội việc làm, thực tập", ats: false, layout: "sidebar-right", side: ["skills", "evidence", "languages", "certificates"], skill: "bars", color: "#4338F5", font: "Be Vietnam Pro", photo: true, signature: true },
  { id: "compact", name: "Compact", style: "Chuyên nghiệp", desc: "Hai cột cân đối, mật độ cao — chứa nhiều nội dung trong một trang.", bestFor: "Hồ sơ nhiều hoạt động", ats: true, layout: "split", side: ["education", "skills", "awards", "certificates", "languages", "hobbies"], skill: "dots", color: "#1D4ED8", font: "Inter", photo: false },
  { id: "editorial", name: "Editorial", style: "Sáng tạo", desc: "Phong cách tạp chí: tên cỡ lớn, đánh số mục, chữ có chân thanh lịch.", bestFor: "Ngôn ngữ, Truyền thông, Sáng tạo", ats: false, layout: "single", side: [], skill: "list", color: "#BE123C", font: "Playfair Display", photo: false },
  { id: "fresh", name: "Fresh Grad", style: "Hiện đại", desc: "Tiêu đề viên thuốc nhiều màu, học vấn lên đầu — tươi trẻ cho năm nhất, năm hai.", bestFor: "Sinh viên năm 1–2", ats: false, layout: "single", side: [], skill: "dots", color: "#7C3AED", font: "Be Vietnam Pro", photo: true },
  { id: "midnight", name: "Midnight", style: "Hiện đại", desc: "Cột phải màu mực sẫm, tiêu đề vàng nắng — sang trọng, khác biệt.", bestFor: "CNTT, Thiết kế, Kinh doanh", ats: false, layout: "sidebar-right", side: ["skills", "languages", "certificates", "hobbies"], skill: "bars", color: "#FFC93C", font: "Be Vietnam Pro", photo: true },
  { id: "mosaic", name: "Mosaic", style: "Sáng tạo", desc: "Các mục dạng thẻ, số liệu nổi bật ở đầu trang — trực quan như infographic.", bestFor: "Marketing, Dữ liệu, Kinh doanh", ats: false, layout: "single", side: [], skill: "bars", color: "#EA580C", font: "Montserrat", photo: true },
  { id: "zen", name: "Zen", style: "Tối giản", desc: "Tiêu đề nằm ở lề trái, một đường dọc mảnh — tĩnh lặng và có trật tự.", bestFor: "Mọi ngành", ats: true, layout: "single", side: [], skill: "list", color: "#334155", font: "Roboto Slab", photo: false },
];

export const getTemplate = (id: string) => TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];

export const CV_COLORS = ["#4338F5", "#14123A", "#0F766E", "#1D4ED8", "#7C3AED", "#BE123C", "#EA580C", "#16A34A", "#B8860B", "#334155", "#0891B2", "#DB2777"];

export const CV_FONTS = ["Be Vietnam Pro", "Inter", "Montserrat", "Lora", "Playfair Display", "Roboto Slab", "Merriweather", "Source Code Pro"];

export const TEMPLATE_STYLES = ["Tất cả", "Hiện đại", "Cổ điển", "Tối giản", "Sáng tạo", "Chuyên nghiệp", "Công nghệ"] as const;
