import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Clock, Search, Sparkles } from "lucide-react";
import { useReveal } from "./Home";
import { db, useDB } from "../../lib/db";
import { cx, fmtDate, normalize } from "../../lib/util";
import { Empty, Prose } from "../../components/ui";
import type { Article } from "../../lib/types";

function Card({ a }: { a: Article }) {
  return (
    <Link to={`/cam-nang/${a.slug}`} className="art-card">
      <div className={"art-cover " + a.cover}><span className="cat">{a.category}</span></div>
      <div className="art-body">
        <h3>{a.title}</h3>
        <p>{a.excerpt}</p>
        <span className="xs muted row gap-6 mt-8"><Clock size={13} /> {a.readMin} phút đọc · {fmtDate(a.publishedAt)}</span>
      </div>
    </Link>
  );
}

export default function Guides() {
  const list = useDB((s) => s.articles.filter((a) => a.status === "published")).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const cats = ["Tất cả", ...new Set(list.map((a) => a.category))];
  const [cat, setCat] = useState("Tất cả");
  const [q, setQ] = useState("");
  useReveal(cat + q);
  const shown = list.filter((a) => (cat === "Tất cả" || a.category === cat) && (!q || normalize(a.title + " " + a.excerpt).includes(normalize(q))));
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow"><BookOpen size={15} /> Cẩm nang</span>
          <h1>Kỹ năng xây hồ sơ, từng bước một.</h1>
          <p>Hướng dẫn ngắn gọn, thực hành được ngay: ghi nhận hoạt động, làm rõ vai trò trong dự án nhóm, viết gạch đầu dòng có số liệu và chia sẻ minh chứng an toàn.</p>
        </div>
      </section>
      <section className="section tight">
        <div className="container">
          <div className="row between wrap gap-12 mb-24">
            <div className="row wrap gap-8">{cats.map((c) => <button key={c} className={cx("chip", cat === c && "active")} onClick={() => setCat(c)}>{c}</button>)}</div>
            <div className="input-icon" style={{ width: 280 }}><Search /><input className="input" placeholder="Tìm bài viết…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          </div>
          {shown.length === 0 ? <Empty icon={<BookOpen />} title="Chưa có bài viết phù hợp" /> : <div className="art-grid">{shown.map((a) => <div key={a.id} className="reveal"><Card a={a} /></div>)}</div>}
        </div>
      </section>
    </>
  );
}

export function ArticlePage() {
  const { slug } = useParams();
  const a = useDB((s) => s.articles.find((x) => x.slug === slug && x.status === "published"));
  const related = useDB((s) => s.articles.filter((x) => x.status === "published" && x.slug !== slug)).slice(0, 3);
  useReveal(slug);
  useEffect(() => {
    if (!a) return;
    window.scrollTo(0, 0);
    const k = "careerid.read." + a.id;
    if (!sessionStorage.getItem(k)) {
      sessionStorage.setItem(k, "1");
      db.update("articles", a.id, { views: a.views + 1 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a?.id]);
  if (!a) return <div className="container section"><Empty icon={<BookOpen />} title="Không tìm thấy bài viết" action={<Link to="/cam-nang" className="btn btn-primary">Về Cẩm nang</Link>} /></div>;
  return (
    <>
      <section className={cx("art-hero art-cover", a.cover)} style={{ height: "auto", alignItems: "stretch", padding: "64px 0 52px" }}>
        <div className="container" style={{ position: "relative", zIndex: 1 }}>
          <Link to="/cam-nang" className="btn btn-glass btn-sm"><ArrowLeft /> Cẩm nang</Link>
          <h1 style={{ fontSize: "clamp(30px,4vw,46px)", letterSpacing: "-0.035em", lineHeight: 1.15, maxWidth: 860, margin: "18px 0 12px" }}>{a.title}</h1>
          <div className="small" style={{ opacity: 0.85 }}>{a.category} · {a.readMin} phút đọc · {a.author} · {fmtDate(a.publishedAt, "long")}</div>
        </div>
      </section>
      <section className="section tight">
        <div className="container" style={{ maxWidth: 780 }}>
          <p style={{ fontSize: 19, lineHeight: 1.7, color: "var(--ink-2)", fontWeight: 500, marginBottom: 28 }}>{a.excerpt}</p>
          <Prose text={a.body} />
          <div className="callout mt-32" style={{ alignItems: "center" }}>
            <Sparkles />
            <span className="grow">Áp dụng ngay: ghi một hoạt động theo khung Bối cảnh – Vai trò – Đóng góp – Kết quả.</span>
            <Link to="/dang-ky" className="btn btn-primary btn-sm">Bắt đầu miễn phí <ArrowRight /></Link>
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="section soft tight">
          <div className="container">
            <h2 style={{ fontSize: 26, marginBottom: 24 }}>Đọc tiếp</h2>
            <div className="art-grid">{related.map((r) => <Card key={r.id} a={r} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
