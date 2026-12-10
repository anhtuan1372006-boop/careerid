import { useState } from "react";
import { Link } from "react-router-dom";
import { HelpCircle, Plus, Search } from "lucide-react";
import { useDB } from "../../lib/db";
import { cx, normalize } from "../../lib/util";
import { Empty } from "../../components/ui";

export default function FAQPage() {
  const faqs = useDB((s) => s.faqs).slice().sort((a, b) => a.order - b.order);
  const groups = ["Tất cả", ...new Set(faqs.map((f) => f.group))];
  const [g, setG] = useState("Tất cả");
  const [q, setQ] = useState("");
  const list = faqs.filter((f) => (g === "Tất cả" || f.group === g) && (!q || normalize(f.q + " " + f.a).includes(normalize(q))));
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow"><HelpCircle size={15} /> Hỏi đáp</span>
          <h1>Câu hỏi thường gặp</h1>
          <p>Mọi điều bạn cần biết về sản phẩm, gói dịch vụ, quyền riêng tư và chương trình dành cho nhà trường.</p>
          <div className="input-icon mt-24" style={{ maxWidth: 520 }}><Search /><input className="input" placeholder="Nhập từ khóa, VD: thanh toán, minh chứng, xóa dữ liệu…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        </div>
      </section>
      <section className="section tight">
        <div className="container">
          <div className="row wrap gap-8 mb-24" style={{ justifyContent: "center" }}>{groups.map((x) => <button key={x} className={cx("chip", g === x && "active")} onClick={() => setG(x)}>{x}</button>)}</div>
          {list.length === 0 ? <Empty icon={<HelpCircle />} title="Không tìm thấy câu hỏi phù hợp" text={<>Hãy <Link to="/lien-he" className="text-brand semi">gửi câu hỏi cho chúng tôi</Link>.</>} /> : (
            <div className="faq">{list.map((f) => <details key={f.id}><summary>{f.q}<Plus /></summary><p>{f.a}</p></details>)}</div>
          )}
          <p className="center muted small mt-32">Chưa thấy câu trả lời? <Link to="/lien-he" className="text-brand semi">Liên hệ ban điều hành</Link></p>
        </div>
      </section>
    </>
  );
}
