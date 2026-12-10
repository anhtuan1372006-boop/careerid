import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, BadgeCheck, CalendarClock, Check, CheckCircle2, Clock, Download, FileStack, FolderLock, GraduationCap,
  Languages, Layers, Lock, Minus, Paperclip, Plus, QrCode, Route, Search, ShieldCheck, Sparkles, Stamp, Target, TriangleAlert, Wand2, X,
} from "lucide-react";
import { CVPreview } from "../../cv/CVDocument";
import { TEMPLATES } from "../../cv/registry";
import { sampleCVData } from "../../lib/cvdata";
import { useDB } from "../../lib/db";
import { Ring } from "../../components/ui";
import { vnd } from "../../lib/util";

export function useReveal(dep?: unknown) {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal:not(.in)");
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
      { rootMargin: "0px 0px -8% 0px" }
    );
    els.forEach((el) => io.observe(el));
    // Dự phòng: luôn hiển thị nội dung kể cả khi trình duyệt không kích hoạt IntersectionObserver
    const t = setTimeout(() => document.querySelectorAll(".reveal:not(.in)").forEach((el) => el.classList.add("in")), 2500);
    return () => {
      io.disconnect();
      clearTimeout(t);
    };
  }, [dep]);
}

export default function Home() {
  useReveal();
  const prices = useDB((s) => s.settings.prices);
  const faqs = useDB((s) => [...s.faqs].sort((a, b) => a.order - b.order).slice(0, 6));
  const heroFront = useMemo(() => ({ ...sampleCVData("aurora"), qr: undefined }), []);
  const heroBack = useMemo(() => ({ ...sampleCVData("journey", { color: "#7C3AED" }), qr: undefined }), []);
  const marquee = useMemo(
    () => TEMPLATES.map((t) => ({ t, d: { ...sampleCVData(t.id, { color: t.color, font: t.font, photo: t.photo }), qr: t.id === "evidence" ? "https://careerid.example/p/demo" : undefined } })),
    []
  );

  return (
    <>
      {/* ===== HERO ===== */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="anim-up">
            <span className="hero-pill">
              <span>MỚI</span> CareerID 2.0 · Dự án khởi nghiệp sinh viên Trường ĐH Nghệ An
            </span>
            <h1>
              Hồ sơ nghề nghiệp của bạn bắt đầu từ{" "}
              <span className="hl">
                năm nhất
                <svg viewBox="0 0 200 18" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M3 12 Q 50 2 100 9 T 197 6" fill="none" stroke="#FFC93C" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="hero-sub">
              CareerID ghi nhận hành trình 4 năm đại học — hoạt động, vai trò, kết quả và minh chứng — để khi ứng tuyển, bạn tạo CV thuyết phục cho từng vị trí chỉ trong vài phút, từ chính dữ liệu thật của mình.
            </p>
            <div className="hero-cta">
              <Link to="/dang-ky" className="btn btn-sun btn-lg">
                Tạo hồ sơ miễn phí <ArrowRight />
              </Link>
              <Link to="/mau-cv" className="btn btn-glass btn-lg">
                Xem 14 mẫu CV
              </Link>
            </div>
            <div className="hero-trust">
              <span><CheckCircle2 /> Tải PDF miễn phí, không gắn logo</span>
              <span><CheckCircle2 /> Dữ liệu thuộc về bạn</span>
              <span><CheckCircle2 /> Không quảng cáo</span>
            </div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="hv-cv back">
              <CVPreview data={heroBack} fixedScale={0.42} shadow={false} />
            </div>
            <div className="hv-cv front">
              <CVPreview data={heroFront} fixedScale={0.5} shadow={false} />
            </div>
            <div className="hv-card c2">
              <Ring value={82} size={54} stroke={6}>
                <b style={{ fontSize: 15 }}>82</b>
              </Ring>
              <div>
                <b>Khớp 82% vị trí</b>
                <span className="muted">Lập trình viên Front-end</span>
              </div>
            </div>
            <div className="hv-card c1">
              <span className="stat-ico ico-mint"><BadgeCheck /></span>
              <div>
                <b>Minh chứng đã xác nhận</b>
                <span className="muted">Khoa Công nghệ thông tin</span>
              </div>
            </div>
            <div className="hv-card c3">
              <span className="stat-ico ico-ink"><QrCode /></span>
              <div>
                <b>Portfolio có QR</b>
                <span className="muted">Hạn dùng 31/03 · Thu hồi bất cứ lúc nào</span>
              </div>
            </div>
            <div className="hv-card c4">
              <div className="hv-steps">
                <i className="on" style={{ height: 14 }} />
                <i className="on" style={{ height: 22 }} />
                <i className="now" style={{ height: 30 }} />
                <i style={{ height: 38 }} />
              </div>
              <div>
                <b>Năm 3 · Phát triển</b>
                <span className="muted">11 bản ghi · 8 học kỳ</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== STAT BAND ===== */}
      <div className="container stat-band">
        <div className="inner">
          <div className="s">
            <div className="v">313.572</div>
            <div className="l">sinh viên tốt nghiệp đại học năm học 2023–2024</div>
            <div className="src">Nguồn: Bộ GD&ĐT · số tham chiếu, không phải khách hàng CareerID</div>
          </div>
          <div className="s">
            <div className="v">8,64<small>%</small></div>
            <div className="l">tỷ lệ thất nghiệp thanh niên 15–24 tuổi năm 2025</div>
            <div className="src">Nguồn: số liệu thống kê lao động · bối cảnh tham chiếu</div>
          </div>
          <div className="s">
            <div className="v">8 <small>học kỳ</small></div>
            <div className="l">dữ liệu nghề nghiệp phát sinh trong 4 năm — thường bị bỏ sót</div>
            <div className="src">Giả thuyết vấn đề, kiểm chứng qua thử nghiệm 2027</div>
          </div>
          <div className="s">
            <div className="v">14 <small>mẫu CV</small></div>
            <div className="l">từ cổ điển chuẩn ATS đến sáng tạo — đổi màu, phông, ngôn ngữ</div>
            <div className="src">Xuất PDF không giới hạn ở mọi gói</div>
          </div>
        </div>
      </div>

      {/* ===== PROBLEM ===== */}
      <section className="section">
        <div className="container">
          <div className="sec-head reveal">
            <span className="eyebrow">Vấn đề chúng tôi giải quyết</span>
            <h2>Vì sao CV của sinh viên thường thiếu thuyết phục?</h2>
            <p>Không phải vì thiếu trải nghiệm — mà vì trải nghiệm không được ghi lại đúng lúc, đúng cách. Công cụ CV chỉ xử lý bước cuối; nó không thể tạo lại những gì chưa từng được ghi nhận.</p>
          </div>
          <div className="problem-grid">
            {[
              { ico: <Clock />, cls: "ico-coral", t: "Ghi nhận quá muộn", p: "Đến năm cuối mới nhớ lại hoạt động, dự án, chứng chỉ của 3 năm trước.", f: "Tạo hồ sơ từ năm nhất, nhắc cập nhật theo từng học kỳ." },
              { ico: <Layers />, cls: "ico-sun", t: "Dữ liệu phân tán", p: "Đồ án, CLB, chứng chỉ nằm rải rác ở email, mạng xã hội, máy tính cũ.", f: "Một dòng thời gian thống nhất theo năm học, học kỳ, loại hoạt động." },
              { ico: <FolderLock />, cls: "ico-violet", t: "Thiếu minh chứng, chưa rõ quyền", p: "Liên kết hỏng, tệp thất lạc, sản phẩm nhóm chưa rõ ai được chia sẻ.", f: "Kho minh chứng có trạng thái, quyền chia sẻ và thu hồi liên kết." },
              { ico: <Target />, cls: "ico-brand", t: "Khó chọn lọc theo vị trí", p: "Không biết trải nghiệm nào phù hợp với vị trí đang ứng tuyển.", f: "Đối chiếu bộ tiêu chí theo ngành, lọc dữ liệu và tạo CV theo vị trí." },
            ].map((x, i) => (
              <div className="problem reveal" key={x.t} style={{ transitionDelay: i * 80 + "ms" }}>
                <div className="row between">
                  <span className={"ico " + x.cls}>{x.ico}</span>
                  <span className="num">0{i + 1}</span>
                </div>
                <h3>{x.t}</h3>
                <p>{x.p}</p>
                <div className="fix"><CheckCircle2 /> {x.f}</div>
              </div>
            ))}
          </div>
          <p className="footnote">Các khó khăn trên là giả thuyết của nhóm và sẽ được kiểm chứng bằng phỏng vấn và hành vi dùng thử trong năm 2027.</p>
        </div>
      </section>

      {/* ===== JOURNEY ===== */}
      <section className="section mist">
        <div className="container">
          <div className="sec-head reveal">
            <span className="eyebrow">Hành trình 4 năm</span>
            <h2>Mỗi năm học là một bậc thang — <span className="grad-text">mỗi bậc là một minh chứng</span></h2>
            <p>CV là đầu ra, không phải toàn bộ sản phẩm. CareerID đồng hành từ ngày đầu nhập học đến khi bạn nộp hồ sơ ứng tuyển đầu tiên.</p>
          </div>
          <div className="stairs reveal">
            {[
              { c: "s1", y: "NĂM 1", t: "Khởi tạo", p: "Tạo thói quen ghi nhận ngay từ đầu.", l: ["Hồ sơ nền & mục tiêu nghề nghiệp", "Bài thực hành đầu tiên", "Minh chứng đầu tiên"], m: "Chỉ tiêu: hoàn thiện hồ sơ nền" },
              { c: "s2", y: "NĂM 2", t: "Tích lũy", p: "Kỹ năng, dự án, CLB theo học kỳ.", l: ["Bản ghi định kỳ mỗi học kỳ", "Làm rõ vai trò trong dự án nhóm", "Kiểm tra liên kết minh chứng"], m: "Chỉ tiêu: ≥ 2 bản ghi/học kỳ" },
              { c: "s3", y: "NĂM 3", t: "Phát triển", p: "Chiều sâu chuyên ngành, tìm khoảng trống.", l: ["Dự án chuyên ngành, cuộc thi", "Chứng chỉ, thực tập", "Đối chiếu kỹ năng với vị trí"], m: "Chỉ tiêu: có hồ sơ thực tập/dự án" },
              { c: "s4", y: "NĂM 4", t: "Ứng tuyển", p: "Tổng hợp thành CV & portfolio.", l: ["Nhiều CV theo từng vị trí", "Portfolio + QR có kiểm soát", "Hỗ trợ CV chuyên sâu khi cần"], m: "Chỉ tiêu: CV theo vị trí từ dữ liệu thật" },
            ].map((s) => (
              <div key={s.c} className={"stair " + s.c}>
                <span className="yr">{s.y}</span>
                <h3>{s.t}</h3>
                <p>{s.p}</p>
                <ul>{s.l.map((x) => <li key={x}><Check />{x}</li>)}</ul>
                <div className="metric">{s.m}</div>
              </div>
            ))}
          </div>
          <div className="stairs-base" />
        </div>
      </section>

      {/* ===== FEATURES BENTO ===== */}
      <section className="section" id="tinh-nang">
        <div className="container">
          <div className="sec-head reveal">
            <span className="eyebrow">Tính năng</span>
            <h2>Mọi thứ để biến trải nghiệm thật thành hồ sơ thuyết phục</h2>
            <p>Thiết kế quanh vòng đời dữ liệu nghề nghiệp — không phải quanh một đơn hàng CV đơn lẻ.</p>
          </div>
          <div className="bento">
            <div className="bcard w4 reveal">
              <span className="bico ico-brand"><Route /></span>
              <h3>Dòng thời gian nghề nghiệp 4 năm</h3>
              <p>Mỗi bản ghi theo khung Bối cảnh – Vai trò – Đóng góp – Kết quả, phân loại theo năm học, học kỳ, loại hoạt động; có lịch sử chỉnh sửa.</p>
              <div className="demo mini-tl">
                {[
                  ["N1 · HK1", "Bài thực hành HTML/CSS đầu tiên", "Thực hiện cá nhân", "attached"],
                  ["N2 · HK1", "Giải Nhì Hackathon Sinh viên Nghệ An", "Trưởng nhóm · 3 người", "verified"],
                  ["N2 · Hè", "Thực tập sinh Front-end — giảm 35% thời gian tải", "Thực tập sinh", "attached"],
                ].map((r) => (
                  <div className="row" key={r[1]}>
                    <span className="yr">{r[0]}</span>
                    <span className="grow truncate semi">{r[1]}</span>
                    <span className="muted xs desk-only nowrap">{r[2]}</span>
                    {r[3] === "verified" ? <span className="badge badge-success"><BadgeCheck />Xác nhận</span> : <span className="badge badge-brand"><Paperclip />Minh chứng</span>}
                  </div>
                ))}
              </div>
            </div>
            <div className="bcard ink reveal">
              <span className="bico ico-ink"><FolderLock /></span>
              <h3>Kho minh chứng có phân quyền</h3>
              <p>Tệp, ảnh, liên kết, chứng chỉ — mỗi minh chứng có trạng thái và quyền chia sẻ riêng.</p>
              <div className="demo mini-ev">
                <div className="row"><BadgeCheck color="#4ee0ad" /> Đã xác nhận bởi đơn vị</div>
                <div className="row"><Paperclip color="#FFC93C" /> Có tệp / liên kết kèm theo</div>
                <div className="row"><Lock color="#a39bff" /> Riêng tư — chỉ mình bạn</div>
              </div>
            </div>
            <div className="bcard brand reveal">
              <span className="bico" style={{ background: "rgba(255,255,255,.14)" }}><FileStack color="#fff" /></span>
              <h3>Một hồ sơ — nhiều CV</h3>
              <p>Tạo CV riêng cho Front-end, Tester, Hỗ trợ kỹ thuật… từ cùng một nguồn dữ liệu. Lưu và khôi phục từng phiên bản đã gửi.</p>
              <div className="demo row gap-8 wrap">
                <span className="badge" style={{ background: "rgba(255,255,255,.14)", color: "#fff", borderColor: "transparent" }}>CV Front-end · v3</span>
                <span className="badge" style={{ background: "rgba(255,255,255,.14)", color: "#fff", borderColor: "transparent" }}>CV tiếng Anh · v1</span>
                <span className="badge badge-plus">+ Tạo theo vị trí</span>
              </div>
            </div>
            <div className="bcard reveal">
              <span className="bico ico-sun"><Wand2 /></span>
              <h3>Trợ lý hồ sơ minh bạch</h3>
              <p>Chấm điểm CV theo 12 tiêu chí rõ ràng: vai trò, số liệu, động từ hành động, minh chứng, độ dài, từ khóa vị trí.</p>
              <div className="demo row gap-12">
                <Ring value={86} size={64} stroke={7} color="var(--sun-600)" track="var(--sun-50)"><b>86</b></Ring>
                <div className="stack gap-4 small">
                  <span className="row gap-6"><CheckCircle2 size={15} color="var(--success)" /> Có số liệu định lượng</span>
                  <span className="row gap-6"><TriangleAlert size={15} color="var(--warning)" /> Thiếu từ khóa “API”</span>
                </div>
              </div>
            </div>
            <div className="bcard reveal">
              <span className="bico ico-violet"><QrCode /></span>
              <h3>Portfolio & QR có thu hồi</h3>
              <p>Chọn nội dung công khai, đặt hạn dùng, theo dõi lượt xem và thu hồi liên kết bất cứ lúc nào.</p>
            </div>
            <div className="bcard sunny reveal">
              <span className="bico" style={{ background: "#fff" }}><Stamp color="var(--sun-700)" /></span>
              <h3>Minh chứng được đơn vị xác nhận</h3>
              <p>Gửi yêu cầu xác nhận tới khoa, CLB hoặc đơn vị tổ chức — chỉ mục bạn chọn, không lộ phần còn lại của hồ sơ.</p>
            </div>
            <div className="bcard w3 reveal">
              <span className="bico ico-mint"><ShieldCheck /></span>
              <h3>Quyền dữ liệu thuộc về người học</h3>
              <p>Xem, sửa, xuất toàn bộ dữ liệu (JSON), nhập lại hoặc xóa vĩnh viễn tài khoản. Nhật ký truy cập cho từng liên kết chia sẻ. Tổ chức chỉ nhận báo cáo tổng hợp không định danh.</p>
            </div>
            <div className="bcard w3 reveal">
              <span className="bico ico-sky"><Languages /></span>
              <h3>CV song ngữ & thư ứng tuyển</h3>
              <p>Chuyển tiêu đề CV sang tiếng Anh chỉ với một nút, soạn thư ứng tuyển theo mẫu gắn với từng CV, xuất PDF chuẩn A4 không gắn logo.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== TEMPLATES ===== */}
      <section className="section dark">
        <div className="container">
          <div className="sec-head reveal">
            <span className="eyebrow">Thư viện mẫu CV</span>
            <h2>14 phong cách. Một nguồn dữ liệu. Đổi mẫu trong một cú nhấp.</h2>
            <p>Hiện đại, cổ điển chuẩn ATS, tối giản, sáng tạo, công nghệ — mỗi mẫu tùy biến màu, phông chữ, cỡ chữ, khoảng cách và ngôn ngữ.</p>
          </div>
        </div>
        <div className="marquee">
          <div className="marquee-track">
            {[...marquee, ...marquee].map(({ t, d }, i) => (
              <Link to={`/mau-cv?mau=${t.id}`} className="mq-item" key={i}>
                <CVPreview data={d} fixedScale={0.3} shadow={false} />
                <div className="nm">
                  {t.name}
                  <span>{t.style}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
        <div className="container row center mt-24">
          <Link to="/mau-cv" className="btn btn-sun btn-lg">
            Khám phá thư viện mẫu <ArrowRight />
          </Link>
        </div>
      </section>

      {/* ===== BEFORE / AFTER ===== */}
      <section className="section">
        <div className="container">
          <div className="sec-head reveal">
            <span className="eyebrow">Trợ lý hồ sơ</span>
            <h2>Từ một dòng mô tả chung chung đến bằng chứng năng lực</h2>
            <p>Trợ lý không viết hộ, không tự thêm thành tích. Nó chỉ ra chỗ thiếu — bạn là người xác nhận mọi nội dung.</p>
          </div>
          <div className="ba">
            <div className="ba-card bad reveal">
              <div className="row between">
                <span className="badge badge-danger"><X /> Trước</span>
                <span className="muted small">Điểm chất lượng: <b style={{ color: "var(--danger)" }}>25/100</b></span>
              </div>
              <div className="ba-quote">“Tham gia đồ án quản lý thư viện.”</div>
              <div className="ba-checks">
                <div><X color="var(--danger)" /> Không rõ vai trò cá nhân trong nhóm</div>
                <div><X color="var(--danger)" /> Không có kết quả, không có số liệu</div>
                <div><X color="var(--danger)" /> Không có minh chứng đi kèm</div>
              </div>
            </div>
            <div className="ba-card good reveal">
              <div className="row between">
                <span className="badge badge-success"><Check /> Sau</span>
                <span className="muted small">Điểm chất lượng: <b style={{ color: "var(--success)" }}>95/100</b></span>
              </div>
              <div className="ba-quote">
                “<b>Phụ trách giao diện</b> trong nhóm 4 người; thiết kế luồng mượn – trả và trang danh sách <b>2.000 đầu sách</b>; phát hiện, sửa <b>18 lỗi</b> dữ liệu trước buổi bảo vệ.”
              </div>
              <div className="ba-checks">
                <div><CheckCircle2 color="var(--success)" /> Vai trò rõ ràng, bắt đầu bằng động từ hành động</div>
                <div><CheckCircle2 color="var(--success)" /> Có kết quả định lượng</div>
                <div><CheckCircle2 color="var(--success)" /> Gắn báo cáo PDF + mã nguồn (đã được nhóm đồng ý chia sẻ)</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== COMPARE ===== */}
      <section className="section soft">
        <div className="container">
          <div className="sec-head reveal">
            <span className="eyebrow">So sánh</span>
            <h2>Vì sao chọn CareerID thay vì một trình tạo CV?</h2>
            <p>Chúng tôi học từ những nền tảng CV hàng đầu — và tập trung vào phần họ chưa giải quyết: dữ liệu trước khi viết CV.</p>
          </div>
          <div className="compare reveal table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tiêu chí</th>
                  <th className="us">CareerID</th>
                  <th>Trình tạo CV thông thường</th>
                  <th>Dịch vụ viết CV thuê</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Đồng hành từ năm nhất, nhắc theo học kỳ", 1, 0, 0],
                  ["Minh chứng gắn với từng trải nghiệm", 1, 0, 0],
                  ["Nhiều CV theo vị trí từ một nguồn dữ liệu", 1, 2, 0],
                  ["Tải PDF miễn phí, không gắn logo", 1, 2, 2],
                  ["Xác nhận minh chứng bởi đơn vị", 1, 0, 0],
                  ["Xuất / xóa toàn bộ dữ liệu cá nhân", 1, 2, 0],
                  ["Người hướng dẫn biên tập theo vị trí", 1, 0, 1],
                ].map((r) => (
                  <tr key={r[0] as string}>
                    <td>{r[0]}</td>
                    {[r[1], r[2], r[3]].map((v, i) => (
                      <td key={i} className={i === 0 ? "us" : ""}>
                        {v === 1 ? <Check className="yes" /> : v === 2 ? <span className="muted small">Một phần / có phí</span> : <Minus className="no" />}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <td>Chi phí</td>
                  <td className="us">Miễn phí · Plus {vnd(prices.plus)}/năm</td>
                  <td className="muted small">Thường thu phí khi tải xuống</td>
                  <td className="muted small">Theo lượt, chi phí cao hơn</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ===== PRICING ===== */}
      <section className="section">
        <div className="container">
          <div className="sec-head reveal">
            <span className="eyebrow">Bảng giá</span>
            <h2>Bắt đầu miễn phí. Chỉ trả khi bạn cần thêm.</h2>
            <p>Hồ sơ cốt lõi luôn miễn phí và không bao giờ bị khóa khi gói trả phí hết hạn.</p>
          </div>
          <PriceCards />
        </div>
      </section>

      {/* ===== SCHOOLS ===== */}
      <section className="section tight">
        <div className="container">
          <div className="school-band reveal">
            <div className="stack gap-16">
              <span className="eyebrow" style={{ color: "var(--sun)" }}><GraduationCap size={16} /> Dành cho Khoa · Trường · Nhà tài trợ</span>
              <h2>Chương trình đồng hành hồ sơ nghề nghiệp theo nhóm 30 sinh viên</h2>
              <p>Buổi hướng dẫn, mốc cập nhật theo học kỳ, xác nhận minh chứng và báo cáo tổng hợp. Tổ chức không mặc nhiên xem dữ liệu cá nhân — người học luôn giữ quyền kiểm soát.</p>
              <div className="row gap-10 wrap">
                <Link to="/nha-truong" className="btn btn-sun">Tìm hiểu chương trình <ArrowRight /></Link>
                <Link to="/lien-he" className="btn btn-glass">Đặt lịch trao đổi</Link>
              </div>
            </div>
            <div className="report-mock">
              <div className="row between mb-16">
                <b>Báo cáo tổng hợp · K11 CNTT</b>
                <span className="badge badge-brand">Không định danh</span>
              </div>
              <div className="grid-3" style={{ gap: 10 }}>
                {[["24/30", "Suất đã kích hoạt"], ["71%", "Hoàn thiện hồ sơ TB"], ["3,8", "Bản ghi / SV"]].map((x) => (
                  <div key={x[1]} style={{ background: "var(--bg-soft)", borderRadius: 12, padding: 12 }}>
                    <div style={{ fontWeight: 800, fontSize: 22 }}>{x[0]}</div>
                    <div className="xs muted">{x[1]}</div>
                  </div>
                ))}
              </div>
              <div className="stack gap-8 mt-16">
                {[["Hoàn thiện ≥ 60%", 78], ["Có ≥ 2 minh chứng", 54], ["Cập nhật học kỳ này", 63]].map((x) => (
                  <div key={x[0] as string}>
                    <div className="row between xs mb-8" style={{ marginBottom: 4 }}><span>{x[0]}</span><b>{x[1]}%</b></div>
                    <div className="progress"><span style={{ width: x[1] + "%" }} /></div>
                  </div>
                ))}
              </div>
              <div className="xs muted mt-12">Minh họa giao diện báo cáo · dữ liệu mô phỏng</div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== ROADMAP ===== */}
      <section className="section">
        <div className="container">
          <div className="sec-head reveal">
            <span className="eyebrow"><CalendarClock size={16} /> Lộ trình minh bạch</span>
            <h2>Phát triển theo 4 cổng kiểm chứng</h2>
            <p>Mỗi cổng có ngưỡng định trước để quyết định tiếp tục, điều chỉnh hay dừng — mọi con số dưới đây là kế hoạch, không phải kết quả đã đạt.</p>
          </div>
          <div className="roadmap reveal">
            {[
              { n: "G1", w: "03/2027", t: "Thử nghiệm 90 ngày", l: ["100 tài khoản thử tại ĐH Nghệ An", "≥ 60% hoàn thiện hồ sơ", "≥ 30% có ≥ 2 bản ghi/minh chứng"], now: true },
              { n: "G2", w: "06/2027", t: "Xác nhận nhu cầu trả phí", l: ["200 tài khoản, ≥ 50 Plus", "≥ 40% quay lại cập nhật", "≥ 1 hợp đồng tổ chức"] },
              { n: "G3", w: "12/2027", t: "Hoàn thành năm 1", l: ["400 tài khoản · 100 Plus", "40 lượt hỗ trợ CV · 2 chương trình", "Mở rộng ĐH Vinh sau G2"] },
              { n: "G4", w: "2028–2029", t: "Mở rộng Bắc Trung Bộ", l: ["2028: 1.500 tài khoản · 8 chương trình", "≥ 2 tổ chức mua lặp lại", "2029: 4.000 tài khoản · 20 chương trình"] },
            ].map((g) => (
              <div key={g.n} className={"gate" + (g.now ? " now" : "")}>
                <div className="node">{g.n}</div>
                <div className="when">{g.w}</div>
                <h4>{g.t}</h4>
                <ul>{g.l.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="section soft">
        <div className="container">
          <div className="sec-head reveal">
            <span className="eyebrow">Hỏi đáp</span>
            <h2>Câu hỏi thường gặp</h2>
          </div>
          <div className="faq">
            {faqs.map((f) => (
              <details key={f.id}>
                <summary>{f.q}<Plus /></summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
          <div className="row center mt-24">
            <Link to="/hoi-dap" className="btn btn-outline">Xem tất cả câu hỏi <ArrowRight /></Link>
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="section">
        <div className="container">
          <div className="cta-band reveal">
            <div className="cta-stairs" aria-hidden="true">
              {[60, 110, 160, 210].map((h) => <i key={h} style={{ height: h }} />)}
            </div>
            <Sparkles size={34} color="#FFC93C" style={{ margin: "0 auto 18px" }} />
            <h2>Bước lên bậc thang đầu tiên của hồ sơ nghề nghiệp ngay hôm nay</h2>
            <p>Miễn phí, không cần thẻ thanh toán. Ghi lại hoạt động đầu tiên chỉ trong 3 phút.</p>
            <div className="row center gap-12 wrap">
              <Link to="/dang-ky" className="btn btn-sun btn-lg">Tạo hồ sơ miễn phí <ArrowRight /></Link>
              <Link to="/dang-nhap" className="btn btn-glass btn-lg"><Search /> Trải nghiệm tài khoản demo</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function PriceCards() {
  const prices = useDB((s) => s.settings.prices);
  const st = useDB((s) => s.settings.storage);
  const cards = [
    { k: "basic", n: "Cơ bản", a: "0đ", s: "mãi mãi", d: "Cho mọi sinh viên bắt đầu tích lũy hồ sơ.", l: ["Hồ sơ nền & dòng thời gian không giới hạn", `Kho minh chứng ${st.basicMB} MB`, "1 CV · 8 mẫu miễn phí", "Xuất PDF không gắn logo", "Trợ lý chấm điểm CV", "Xuất / xóa dữ liệu"], cta: "Bắt đầu miễn phí", to: "/dang-ky", btn: "btn-outline" },
    { k: "plus", n: "CareerID Plus", a: vnd(prices.plus), s: "/năm", d: "Khi bạn bắt đầu ứng tuyển nhiều vị trí.", l: ["Không giới hạn CV theo vị trí", "Toàn bộ 14 mẫu cao cấp", "Lịch sử & khôi phục phiên bản", "Portfolio + QR có hạn dùng, thu hồi", `Dung lượng ${Math.round(st.plusMB / 1024)} GB`, "CV song ngữ Việt – Anh"], cta: "Nâng cấp Plus", to: "/dang-ky?goi=plus", btn: "btn-sun", hot: true },
    { k: "cv", n: "Hỗ trợ CV chuyên sâu", a: vnd(prices.cvSupport), s: "/lượt", d: "Người hướng dẫn biên tập CV cho một vị trí cụ thể.", l: ["Chọn minh chứng phù hợp vị trí", "Góp ý từng mục, có lịch sử", "Mục tiêu phản hồi trong 3 ngày", "Không cam kết kết quả tuyển dụng"], cta: "Đặt lịch hỗ trợ", to: "/dang-ky?goi=cv", btn: "btn-outline" },
    { k: "org", n: "Chương trình tổ chức", a: "7,9 tr", s: "/30 suất", d: "Cho khoa, trường, trung tâm, nhà tài trợ.", l: ["30 suất Plus 12 tháng", "Hướng dẫn & mốc cập nhật học kỳ", "Xác nhận minh chứng", "Báo cáo tổng hợp không định danh"], cta: "Liên hệ tư vấn", to: "/nha-truong", btn: "btn-outline" },
  ];
  return (
    <div className="price-grid">
      {cards.map((c) => (
        <div key={c.k} className={"price reveal" + (c.hot ? " hot" : "")}>
          {c.hot && <span className="ribbon">PHỔ BIẾN NHẤT</span>}
          <h3>{c.n}</h3>
          <div className="amt">{c.a} <small>{c.s}</small></div>
          <p className="muted small">{c.d}</p>
          <ul>{c.l.map((x) => <li key={x}><CheckCircle2 />{x}</li>)}</ul>
          <Link to={c.to} className={"btn btn-block " + c.btn}>{c.cta}</Link>
        </div>
      ))}
    </div>
  );
}
