import { useState } from "react";
import { Link } from "react-router-dom";
import { Ban, Copy, Crown, ExternalLink, Eye, FileText, Globe, Info, Plus, QrCode, RotateCcw, Share2, Trash2 } from "lucide-react";
import { useMe } from "../../lib/hooks";
import { db, audit } from "../../lib/db";
import { buildPortfolio, portfolioUrl, qrDataUrl, QR_SAFE_LENGTH } from "../../lib/share";
import type { Share } from "../../lib/types";
import { addDays, fmtDate, nowISO, timeAgo, uid } from "../../lib/util";
import { Empty, Field, Modal, PageHead, useUI } from "../../components/ui";

const state = (s: Share) => (s.revoked ? { l: "Đã thu hồi", c: "badge badge-danger" } : s.expiresAt && new Date(s.expiresAt) < new Date() ? { l: "Hết hạn", c: "badge badge-warning" } : { l: "Đang hoạt động", c: "badge badge-success" });

export default function Sharing() {
  const { user, profile, activities, skills, evidence, shares, cvs, lim } = useMe();
  const { toast, confirm } = useUI();
  const [creating, setCreating] = useState(false);
  const [qr, setQr] = useState<{ img: string; label: string } | null>(null);
  const portfolio = shares.filter((s) => s.kind === "portfolio").sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const cvShares = shares.filter((s) => s.kind === "cv").sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const visible = activities.filter((a) => a.visibility === "portfolio").length;

  const linkFor = (s: Share, compact = false) => (profile ? portfolioUrl(buildPortfolio(s, profile, activities, skills, evidence, compact)) : "");
  const copy = async (s: Share) => {
    await navigator.clipboard.writeText(linkFor(s)).catch(() => {});
    toast("Đã sao chép liên kết portfolio");
  };
  const showQR = async (s: Share) => {
    let u = linkFor(s, true);
    if (u.length > QR_SAFE_LENGTH + 600) return toast("Hồ sơ quá dài để mã hóa QR — hãy ẩn bớt hoạt động khỏi portfolio.", "error");
    setQr({ img: await qrDataUrl(u), label: s.label });
  };
  const revoke = async (s: Share) => {
    if (!s.revoked && !(await confirm({ title: "Thu hồi liên kết?", body: "Người có liên kết sẽ thấy thông báo hồ sơ không còn được chia sẻ (khi mở trên thiết bị có dữ liệu của bạn hoặc sau khi kết nối máy chủ).", okText: "Thu hồi", danger: true }))) return;
    db.update("shares", s.id, { revoked: !s.revoked });
    audit(s.revoked ? "Khôi phục liên kết chia sẻ" : "Thu hồi liên kết chia sẻ", s.label);
    toast(s.revoked ? "Đã kích hoạt lại liên kết" : "Đã thu hồi liên kết");
  };

  return (
    <div className="content">
      <PageHead eyebrow={<><Share2 size={14} /> Ứng tuyển</>} title="Chia sẻ & Portfolio"
        sub="Bạn kiểm soát hoàn toàn: chỉ hoạt động bật “hiện trên portfolio” và minh chứng không ở chế độ riêng tư mới được chia sẻ."
        actions={lim.portfolio ? <button className="btn btn-primary" onClick={() => setCreating(true)}><Plus /> Tạo liên kết portfolio</button> : undefined} />

      {!lim.portfolio && (
        <div className="callout sun mb-24" style={{ alignItems: "center" }}>
          <Crown />
          <span className="grow small">Portfolio minh chứng trực tuyến và mã QR in trên CV là quyền lợi của gói <b>Plus</b>. Gói Basic vẫn chia sẻ được từng CV qua liên kết trong trình soạn CV.</span>
          <Link to="/app/dich-vu" className="btn btn-sun btn-sm">Nâng cấp Plus</Link>
        </div>
      )}

      <div className="grid-3 mb-24">
        <div className="card stat"><span className="stat-label"><Globe size={15} /> Hoạt động hiện trên portfolio</span><span className="stat-value">{visible}<span className="small muted"> / {activities.length}</span></span><Link to="/app/hanh-trinh" className="stat-foot text-brand semi">Chọn trong Hành trình →</Link></div>
        <div className="card stat"><span className="stat-label"><Eye size={15} /> Tổng lượt xem</span><span className="stat-value">{shares.reduce((s, x) => s + x.views, 0)}</span><span className="stat-foot">{shares.filter((s) => s.lastViewAt).length ? `Gần nhất ${timeAgo(shares.map((s) => s.lastViewAt || "").sort().pop())}` : "Chưa có lượt xem"}</span></div>
        <div className="card stat"><span className="stat-label"><Share2 size={15} /> Liên kết đang hoạt động</span><span className="stat-value">{shares.filter((s) => state(s).l === "Đang hoạt động").length}</span><span className="stat-foot">{shares.filter((s) => s.revoked).length} đã thu hồi</span></div>
      </div>

      <div className="card mb-24">
        <div className="card-head"><h3>Liên kết portfolio</h3></div>
        {portfolio.length === 0 ? (
          <Empty icon={<Globe />} title="Chưa có liên kết portfolio" text="Tạo liên kết để gửi nhà tuyển dụng hoặc in mã QR lên CV — họ xem được hành trình và minh chứng của bạn mà không cần tài khoản." />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Tên liên kết</th><th>Trạng thái</th><th>Hết hạn</th><th className="num">Lượt xem</th><th></th></tr></thead>
              <tbody>
                {portfolio.map((s) => (
                  <tr key={s.id}>
                    <td><b>{s.label}</b><div className="xs muted">Tạo {fmtDate(s.createdAt)}</div></td>
                    <td><span className={state(s).c}>{state(s).l}</span></td>
                    <td className="small">{s.expiresAt ? fmtDate(s.expiresAt) : "Không giới hạn"}</td>
                    <td className="num">{s.views}</td>
                    <td>
                      <div className="row gap-4" style={{ justifyContent: "flex-end" }}>
                        {!s.revoked && <>
                          <button className="btn btn-ghost btn-icon btn-sm" title="Sao chép" onClick={() => copy(s)}><Copy /></button>
                          <a className="btn btn-ghost btn-icon btn-sm" title="Mở xem" href={linkFor(s)} target="_blank" rel="noreferrer"><ExternalLink /></a>
                          <button className="btn btn-ghost btn-icon btn-sm" title="Mã QR" onClick={() => showQR(s)}><QrCode /></button>
                        </>}
                        <button className="btn btn-ghost btn-icon btn-sm" title={s.revoked ? "Kích hoạt lại" : "Thu hồi"} onClick={() => revoke(s)}>{s.revoked ? <RotateCcw /> : <Ban />}</button>
                        <button className="btn btn-ghost btn-icon btn-sm" title="Xóa" onClick={() => { db.remove("shares", s.id); toast("Đã xóa liên kết"); }}><Trash2 /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card mb-24">
        <div className="card-head"><h3>Liên kết CV đã chia sẻ</h3><Link to="/app/cv" className="btn btn-ghost btn-sm"><FileText /> Mở danh sách CV</Link></div>
        {cvShares.length === 0 ? <div className="card-body small muted">Chưa chia sẻ CV nào. Mở một CV và bấm “Chia sẻ”.</div> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Tên</th><th>CV</th><th>Trạng thái</th><th>Hết hạn</th><th className="num">Lượt xem</th><th></th></tr></thead>
              <tbody>
                {cvShares.map((s) => (
                  <tr key={s.id}>
                    <td><b>{s.label}</b><div className="xs muted">Tạo {fmtDate(s.createdAt)}</div></td>
                    <td className="small">{cvs.find((c) => c.id === s.refId)?.name || <span className="muted">Đã xóa</span>}</td>
                    <td><span className={state(s).c}>{state(s).l}</span></td>
                    <td className="small">{s.expiresAt ? fmtDate(s.expiresAt) : "Không giới hạn"}</td>
                    <td className="num">{s.views}</td>
                    <td><div className="row gap-4" style={{ justifyContent: "flex-end" }}>
                      <button className="btn btn-ghost btn-icon btn-sm" title={s.revoked ? "Kích hoạt lại" : "Thu hồi"} onClick={() => revoke(s)}>{s.revoked ? <RotateCcw /> : <Ban />}</button>
                      <button className="btn btn-ghost btn-icon btn-sm" title="Xóa" onClick={() => db.remove("shares", s.id)}><Trash2 /></button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="callout"><Info /><span className="small">Liên kết CareerID là <b>tự chứa</b>: nội dung hồ sơ được nén ngay trong đường dẫn nên mở được trên mọi thiết bị, kèm hạn dùng. Ở phiên bản thử nghiệm không có máy chủ, thao tác thu hồi và đếm lượt xem có hiệu lực trên thiết bị của bạn; khi kết nối máy chủ CareerID, liên kết sẽ dùng mã ngắn và thu hồi có hiệu lực tức thì ở mọi nơi.</span></div>

      {creating && <CreatePortfolio onClose={() => setCreating(false)} onCreate={(label, days) => {
        const s: Share = { id: uid("sh"), userId: user.id, kind: "portfolio", label, createdAt: nowISO(), expiresAt: days ? addDays(nowISO(), days) : undefined, revoked: false, views: 0 };
        db.insert("shares", s);
        audit("Tạo liên kết portfolio", label);
        toast("Đã tạo liên kết portfolio");
        setCreating(false);
      }} />}
      <Modal open={!!qr} onClose={() => setQr(null)} title="Mã QR portfolio" sub={qr?.label}
        footer={<a className="btn btn-primary" href={qr?.img} download="careerid-portfolio-qr.png"><QrCode /> Tải ảnh PNG</a>}>
        <div className="stack gap-12" style={{ alignItems: "center" }}>
          <div className="qr-box" style={{ width: 240, height: 240 }}>{qr && <img src={qr.img} alt="QR" />}</div>
          <p className="small muted center">In mã này lên CV, danh thiếp hoặc poster dự án. Bản QR dùng phiên bản rút gọn (6 hoạt động nổi bật nhất).</p>
        </div>
      </Modal>
    </div>
  );
}

function CreatePortfolio({ onClose, onCreate }: { onClose: () => void; onCreate: (label: string, days: number) => void }) {
  const [label, setLabel] = useState("Portfolio – Ngày hội việc làm");
  const [days, setDays] = useState(90);
  return (
    <Modal open onClose={onClose} title="Tạo liên kết portfolio" footer={<><button className="btn btn-ghost" onClick={onClose}>Hủy</button><button className="btn btn-primary" onClick={() => onCreate(label, days)}>Tạo liên kết</button></>}>
      <div className="stack gap-14">
        <Field label="Tên gợi nhớ" hint="Chỉ mình bạn thấy — giúp phân biệt liên kết gửi cho từng nơi."><input className="input" value={label} onChange={(e) => setLabel(e.target.value)} /></Field>
        <Field label="Thời hạn">
          <select className="select" value={days} onChange={(e) => setDays(Number(e.target.value))}>
            <option value={30}>30 ngày</option><option value={90}>90 ngày</option><option value={180}>180 ngày</option><option value={0}>Không giới hạn</option>
          </select>
        </Field>
      </div>
    </Modal>
  );
}
