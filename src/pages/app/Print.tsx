import { useEffect, useRef } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Info, Printer } from "lucide-react";
import { cvDataFor } from "../../lib/hooks";
import { db, audit, useDB } from "../../lib/db";
import { useSession } from "../../lib/auth";
import { CVDocument } from "../../cv/CVDocument";
import { fmtDate } from "../../lib/util";
import type { CoverLetter, Profile } from "../../lib/types";

function PrintFrame({ title, back, onPrint, children }: { title: string; back: string; onPrint: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const old = document.title;
    document.title = title;
    return () => { document.title = old; };
  }, [title]);
  return (
    <div className="print-root">
      <div className="print-bar">
        <Link to={back} className="btn btn-outline btn-sm"><ArrowLeft /> Quay lại</Link>
        <button className="btn btn-primary btn-sm" onClick={onPrint}><Printer /> In / Lưu PDF</button>
        <span className="small muted row gap-6" style={{ alignSelf: "center" }}><Info size={15} /> Chọn “Lưu dưới dạng PDF”, khổ A4, lề “Không”, bật “Đồ họa nền”.</span>
      </div>
      <div className="print-sheet">{children}</div>
    </div>
  );
}

export default function PrintCV() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const user = useSession();
  const cv = useDB((s) => s.cvs.find((c) => c.id === id));
  const done = useRef(false);
  const data = cv ? cvDataFor(cv) : undefined;
  const canView = !!cv && !!user && (cv.userId === user.id || user.role === "admin" || (user.role === "mentor" && db.s.services.some((r) => r.cvId === cv.id && r.mentorId === user.id)));

  const print = () => {
    if (cv && user?.id === cv.userId) {
      db.update("cvs", cv.id, { downloads: cv.downloads + 1 });
      audit("Xuất PDF CV", cv.name);
    }
    setTimeout(() => window.print(), 50);
  };
  useEffect(() => {
    if (params.get("auto") && data && canView && !done.current) {
      done.current = true;
      setTimeout(print, 900); // chờ phông chữ tải xong
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, canView]);

  if (!cv || !data) return <div className="content">Không tìm thấy CV.</div>;
  if (!canView) return <div className="content">Bạn không có quyền xem CV này.</div>;
  return (
    <PrintFrame title={`${data.name} - ${cv.targetRole || "CV"}`} back={user?.role === "student" ? `/app/cv/${cv.id}` : user?.role === "mentor" ? "/mentor" : "/admin"} onPrint={print}>
      <CVDocument data={data} />
    </PrintFrame>
  );
}

export function LetterDoc({ l, p }: { l: CoverLetter; p?: Profile }) {
  const name = p?.fullName || "";
  const meta = [p?.phone, p?.email, p?.city].filter(Boolean).join("  ·  ");
  return (
    <div className={`letter ${l.templateId}`} style={{ ["--lc" as any]: l.color }}>
      <div className="lt-head">
        <div className="lt-name">{name}</div>
        <div className="meta">{p?.headline}</div>
        <div className="meta">{meta}</div>
      </div>
      <p style={{ textAlign: "right" }}>{p?.city ? p.city.replace(/^TP\.\s*/, "") + ", " : ""}ngày {fmtDate(l.updatedAt, "long")}</p>
      <p><b>Kính gửi: {l.recipient || "Bộ phận Tuyển dụng"}</b><br />{l.company}</p>
      <p><b>V/v: Ứng tuyển vị trí {l.position}</b></p>
      <p>{l.opening}</p>
      <p>{l.body}</p>
      <p>{l.closing}</p>
      <p style={{ marginTop: 30 }}>Trân trọng,<br /><br /><b>{name}</b></p>
    </div>
  );
}

export function PrintLetter() {
  const { id } = useParams();
  const user = useSession();
  const l = useDB((s) => s.letters.find((x) => x.id === id));
  const p = useDB((s) => s.profiles.find((x) => x.userId === l?.userId));
  if (!l || l.userId !== user?.id) return <div className="content">Không tìm thấy thư ứng tuyển.</div>;
  return (
    <PrintFrame title={`Thu ung tuyen - ${l.company}`} back="/app/thu-ung-tuyen" onPrint={() => { audit("Xuất PDF thư ứng tuyển", l.company); window.print(); }}>
      <LetterDoc l={l} p={p} />
    </PrintFrame>
  );
}
