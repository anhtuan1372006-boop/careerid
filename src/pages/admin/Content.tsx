import { useState } from "react";
import { ArrowDown, ArrowUp, Eye, Megaphone, Newspaper, Pencil, Plus, Trash2 } from "lucide-react";
import { db, audit, useDB } from "../../lib/db";
import type { Article, FAQ, Settings } from "../../lib/types";
import { cx, fmtDate, nowISO, slugify, uid } from "../../lib/util";
import { Field, Modal, PageHead, Seg, Switch, useUI } from "../../components/ui";

type Tab = "articles" | "faqs" | "announce";

export default function Content() {
  const [tab, setTab] = useState<Tab>("articles");
  const articles = useDB((s) => s.articles);
  const faqs = useDB((s) => s.faqs);
  return (
    <div className="content wide" style={{ maxWidth: 1300 }}>
      <PageHead eyebrow={<><Newspaper size={14} /> Nội dung</>} title="Cẩm nang, hỏi đáp & thông báo" sub="Quản lý nội dung hiển thị trên trang công khai." />
      <div className="tabs mb-24">
        <button className={cx("tab", tab === "articles" && "active")} onClick={() => setTab("articles")}>Bài viết cẩm nang <span className="count">{articles.length}</span></button>
        <button className={cx("tab", tab === "faqs" && "active")} onClick={() => setTab("faqs")}>Hỏi đáp <span className="count">{faqs.length}</span></button>
        <button className={cx("tab", tab === "announce" && "active")} onClick={() => setTab("announce")}>Thanh thông báo</button>
      </div>
      {tab === "articles" && <Articles />}
      {tab === "faqs" && <Faqs />}
      {tab === "announce" && <Announce />}
    </div>
  );
}

function Articles() {
  const list = useDB((s) => s.articles).slice().sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const { confirm } = useUI();
  const [ed, setEd] = useState<Partial<Article> | null>(null);
  return (
    <>
      <div className="row between mb-16"><span className="small muted">{list.filter((a) => a.status === "published").length} bài đã xuất bản</span><button className="btn btn-primary btn-sm" onClick={() => setEd({ status: "draft", cover: "indigo", category: "Viết CV", author: "Ban biên tập CareerID" })}><Plus /> Bài viết mới</button></div>
      <div className="card"><div className="table-wrap"><table className="table">
        <thead><tr><th>Tiêu đề</th><th>Chuyên mục</th><th>Trạng thái</th><th className="num">Lượt xem</th><th>Ngày</th><th></th></tr></thead>
        <tbody>{list.map((a) => (
          <tr key={a.id}>
            <td><b>{a.title}</b><div className="xs muted">/cam-nang/{a.slug} · {a.readMin} phút đọc</div></td>
            <td className="small">{a.category}</td>
            <td>{a.status === "published" ? <span className="badge badge-success">Đã xuất bản</span> : <span className="badge">Bản nháp</span>}</td>
            <td className="num">{a.views}</td>
            <td className="small">{fmtDate(a.publishedAt)}</td>
            <td><div className="row gap-4" style={{ justifyContent: "flex-end" }}>
              <a className="btn btn-ghost btn-icon btn-sm" href={`#/cam-nang/${a.slug}`} target="_blank" rel="noreferrer" title="Xem"><Eye /></a>
              <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setEd({ ...a })} title="Sửa"><Pencil /></button>
              <button className="btn btn-ghost btn-icon btn-sm" title="Xóa" onClick={async () => { if (await confirm({ title: "Xóa bài viết?", body: a.title, okText: "Xóa", danger: true })) { db.remove("articles", a.id); audit("Xóa bài viết", a.title, undefined, "warn"); } }}><Trash2 /></button>
            </div></td>
          </tr>
        ))}</tbody>
      </table></div></div>
      {ed && <ArticleForm a={ed} onClose={() => setEd(null)} />}
    </>
  );
}

function ArticleForm({ a, onClose }: { a: Partial<Article>; onClose: () => void }) {
  const [f, setF] = useState<Partial<Article>>(a);
  const { toast } = useUI();
  const save = () => {
    if (!f.title?.trim() || !f.body?.trim()) return toast("Nhập tiêu đề và nội dung", "error");
    const slug = f.slug?.trim() || slugify(f.title);
    if (db.s.articles.some((x) => x.slug === slug && x.id !== f.id)) return toast("Đường dẫn đã tồn tại", "error");
    const readMin = Math.max(1, Math.round(f.body.split(/\s+/).length / 220));
    const data = { ...f, slug, readMin, excerpt: f.excerpt || f.body.replace(/[#*\-]/g, "").slice(0, 160) } as Article;
    if (f.id) db.update("articles", f.id, data);
    else db.insert("articles", { ...data, id: uid("ar"), views: 0, publishedAt: nowISO() });
    audit(f.id ? "Cập nhật bài viết" : "Tạo bài viết", f.title);
    toast("Đã lưu bài viết");
    onClose();
  };
  return (
    <Modal open onClose={onClose} size="xl" title={f.id ? "Sửa bài viết" : "Bài viết mới"} footer={<><button className="btn btn-ghost" onClick={onClose}>Hủy</button><button className="btn btn-primary" onClick={save}>Lưu</button></>}>
      <div className="form-grid">
        <Field label="Tiêu đề" className="span-2"><input className="input" value={f.title || ""} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
        <Field label="Đường dẫn (slug)" hint="Để trống để tạo tự động"><input className="input" value={f.slug || ""} onChange={(e) => setF({ ...f, slug: slugify(e.target.value) })} /></Field>
        <Field label="Chuyên mục"><input className="input" value={f.category || ""} onChange={(e) => setF({ ...f, category: e.target.value })} list="cats" /><datalist id="cats"><option>Viết CV</option><option>Ghi nhận hành trình</option><option>Minh chứng</option><option>Phỏng vấn</option></datalist></Field>
        <Field label="Màu ảnh bìa"><Seg value={(f.cover as any) || "indigo"} onChange={(v) => setF({ ...f, cover: v })} options={[{ value: "indigo", label: "Indigo" }, { value: "sun", label: "Vàng" }, { value: "mint", label: "Xanh" }, { value: "coral", label: "San hô" }]} /></Field>
        <Field label="Trạng thái"><Seg value={f.status || "draft"} onChange={(v) => setF({ ...f, status: v })} options={[{ value: "draft", label: "Bản nháp" }, { value: "published", label: "Xuất bản" }]} /></Field>
        <Field label="Tóm tắt" className="span-2"><textarea className="textarea" rows={2} value={f.excerpt || ""} onChange={(e) => setF({ ...f, excerpt: e.target.value })} /></Field>
        <Field label="Nội dung" hint="Định dạng: ## Tiêu đề mục, - gạch đầu dòng, **in đậm**" className="span-2"><textarea className="textarea" rows={14} value={f.body || ""} onChange={(e) => setF({ ...f, body: e.target.value })} style={{ fontFamily: "ui-monospace, monospace", fontSize: 13.5 }} /></Field>
        <Field label="Tác giả"><input className="input" value={f.author || ""} onChange={(e) => setF({ ...f, author: e.target.value })} /></Field>
      </div>
    </Modal>
  );
}

function Faqs() {
  const list = useDB((s) => s.faqs).slice().sort((a, b) => a.order - b.order);
  const [ed, setEd] = useState<Partial<FAQ> | null>(null);
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    db.update("faqs", list[i].id, { order: list[j].order });
    db.update("faqs", list[j].id, { order: list[i].order });
  };
  const save = () => {
    if (!ed?.q?.trim() || !ed.a?.trim()) return;
    if (ed.id) db.update("faqs", ed.id, ed);
    else db.insert("faqs", { id: uid("fq"), q: ed.q, a: ed.a, group: ed.group || "Sản phẩm", order: Math.max(0, ...list.map((x) => x.order)) + 1 });
    audit("Cập nhật hỏi đáp", ed.q);
    setEd(null);
  };
  return (
    <>
      <div className="row between mb-16"><span className="small muted">Hiển thị trên trang Hỏi đáp và trang chủ theo thứ tự dưới đây.</span><button className="btn btn-primary btn-sm" onClick={() => setEd({ group: "Sản phẩm" })}><Plus /> Thêm câu hỏi</button></div>
      <div className="card">
        {list.map((f, i) => (
          <div key={f.id} className="row gap-12" style={{ padding: "14px 18px", borderBottom: "1px solid var(--line)", alignItems: "flex-start" }}>
            <div className="stack" style={{ gap: 2 }}>
              <button className="btn btn-ghost btn-icon btn-xs" onClick={() => move(i, -1)} disabled={i === 0}><ArrowUp /></button>
              <button className="btn btn-ghost btn-icon btn-xs" onClick={() => move(i, 1)} disabled={i === list.length - 1}><ArrowDown /></button>
            </div>
            <div className="stack grow" style={{ gap: 4 }}><span className="badge" style={{ alignSelf: "flex-start" }}>{f.group}</span><b>{f.q}</b><span className="small muted">{f.a}</span></div>
            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setEd({ ...f })}><Pencil /></button>
            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => db.remove("faqs", f.id)}><Trash2 /></button>
          </div>
        ))}
      </div>
      {ed && (
        <Modal open onClose={() => setEd(null)} title={ed.id ? "Sửa câu hỏi" : "Thêm câu hỏi"} footer={<><button className="btn btn-ghost" onClick={() => setEd(null)}>Hủy</button><button className="btn btn-primary" onClick={save}>Lưu</button></>}>
          <div className="stack gap-14">
            <Field label="Nhóm"><input className="input" value={ed.group || ""} onChange={(e) => setEd({ ...ed, group: e.target.value })} list="faq-groups" /><datalist id="faq-groups"><option>Sản phẩm</option><option>Gói dịch vụ</option><option>Dữ liệu & quyền riêng tư</option><option>Nhà trường & tổ chức</option></datalist></Field>
            <Field label="Câu hỏi"><input className="input" value={ed.q || ""} onChange={(e) => setEd({ ...ed, q: e.target.value })} /></Field>
            <Field label="Trả lời"><textarea className="textarea" rows={5} value={ed.a || ""} onChange={(e) => setEd({ ...ed, a: e.target.value })} /></Field>
          </div>
        </Modal>
      )}
    </>
  );
}

function Announce() {
  const a = useDB((s) => s.settings.announcement);
  const [f, setF] = useState<Settings["announcement"]>(a);
  const { toast } = useUI();
  return (
    <div className="card card-pad stack gap-16" style={{ maxWidth: 760 }}>
      <div className="row gap-10"><Megaphone size={20} color="var(--indigo-600)" /><b>Thanh thông báo đầu trang công khai</b></div>
      <Switch checked={f.enabled} onChange={(v) => setF({ ...f, enabled: v })} label="Hiển thị thanh thông báo" />
      <Field label="Nội dung"><textarea className="textarea" rows={2} value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></Field>
      <Field label="Màu"><Seg value={f.tone} onChange={(v) => setF({ ...f, tone: v })} options={[{ value: "brand", label: "Indigo" }, { value: "sun", label: "Vàng nắng" }, { value: "ink", label: "Mực" }]} /></Field>
      <button className="btn btn-primary" style={{ alignSelf: "flex-start" }} onClick={() => { db.setSettings({ announcement: f }); audit("Cập nhật thanh thông báo", f.text); toast("Đã cập nhật thông báo"); }}>Lưu thông báo</button>
    </div>
  );
}
