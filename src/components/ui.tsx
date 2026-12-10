import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { cx, initials } from "../lib/util";

// ===== Logo (dựng lại theo Bộ nhận diện: tờ hồ sơ Indigo · bậc thang trắng · góc gấp vàng nắng) =====
export function LogoMark({ size = 34, variant = "brand" }: { size?: number; variant?: "brand" | "white" }) {
  const doc = variant === "white" ? "#fff" : "#4338F5";
  const stair = variant === "white" ? "#4338F5" : "#fff";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M9 15.5C9 11.36 12.36 8 16.5 8H39.5L53 21.5V48.5C53 52.64 49.64 56 45.5 56H16.5C12.36 56 9 52.64 9 48.5Z" fill={doc} />
      <path d="M44.5 3.5H60.5V19.5Z" fill="#FFC93C" />
      <path d="M17.5 46.5H25.5V39.5H33.5V32.5H41.5" fill="none" stroke={stair} strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ dark = false, size = 32, tagline = false }: { dark?: boolean; size?: number; tagline?: boolean }) {
  return (
    <span className="row gap-10" style={{ lineHeight: 1 }}>
      <LogoMark size={size} variant="brand" />
      <span className="stack" style={{ gap: 3 }}>
        <span style={{ fontWeight: 800, fontSize: size * 0.66, letterSpacing: "-0.035em", color: dark ? "#fff" : "var(--ink)" }}>
          Career<span style={{ color: dark ? "var(--sun)" : "var(--indigo-600)" }}>ID</span>
        </span>
        {tagline && (
          <span style={{ fontSize: 9.5, letterSpacing: "0.22em", fontWeight: 600, color: dark ? "rgba(255,255,255,.6)" : "var(--muted)" }}>
            HỒ SƠ · MINH CHỨNG · TƯƠNG LAI
          </span>
        )}
      </span>
    </span>
  );
}

// ===== Biểu tượng thương hiệu không có trong bộ icon =====
export const GithubIcon = (p: { size?: number }) => (
  <svg width={p.size ?? 18} height={p.size ?? 18} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
);
export const LinkedinIcon = (p: { size?: number }) => (
  <svg width={p.size ?? 18} height={p.size ?? 18} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
  </svg>
);

// ===== Avatar =====
export function Avatar({ name, src, size = 40, style }: { name: string; src?: string; size?: number; style?: React.CSSProperties }) {
  const hue = [...name].reduce((s, c) => s + c.charCodeAt(0), 0) % 5;
  const bgs = [
    "linear-gradient(135deg,#5c50f8,#281fa6)",
    "linear-gradient(135deg,#7d72fb,#4338f5)",
    "linear-gradient(135deg,#2d2b57,#14123a)",
    "linear-gradient(135deg,#4338f5,#a855f7)",
    "linear-gradient(135deg,#3b9eff,#4338f5)",
  ];
  return (
    <span className="avatar" style={{ ["--s" as any]: size + "px", background: src ? "#eee" : bgs[hue], ...style }}>
      {src ? <img src={src} alt={name} /> : initials(name || "?")}
    </span>
  );
}

// ===== Modal / Drawer =====
export function Modal({
  open, onClose, title, sub, children, footer, size,
}: { open: boolean; onClose: () => void; title: ReactNode; sub?: ReactNode; children: ReactNode; footer?: ReactNode; size?: "lg" | "xl" }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={cx("modal", size === "lg" && "modal-lg", size === "xl" && "modal-xl")} role="dialog" aria-modal="true">
        <div className="modal-head">
          <div className="stack gap-4">
            <h3>{title}</h3>
            {sub && <div className="muted small">{sub}</div>}
          </div>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose} aria-label="Đóng">
            <X />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

export function Drawer({ open, onClose, title, children, actions }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; actions?: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true">
        <div className="drawer-head">
          <div className="grow">{typeof title === "string" ? <h3 style={{ fontSize: 18 }}>{title}</h3> : title}</div>
          {actions}
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose} aria-label="Đóng">
            <X />
          </button>
        </div>
        <div className="drawer-body">{children}</div>
      </aside>
    </>,
    document.body
  );
}

// ===== Toast & Confirm =====
type ToastT = { id: number; kind: "success" | "error" | "info"; text: string };
type ConfirmOpts = { title: string; body?: ReactNode; okText?: string; danger?: boolean };
const UICtx = createContext<{ toast: (text: string, kind?: ToastT["kind"]) => void; confirm: (o: ConfirmOpts) => Promise<boolean> }>({
  toast: () => {},
  confirm: async () => false,
});
export const useUI = () => useContext(UICtx);

export function UIProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastT[]>([]);
  const [conf, setConf] = useState<(ConfirmOpts & { resolve: (b: boolean) => void }) | null>(null);
  const idRef = useRef(0);
  const toast = useCallback((text: string, kind: ToastT["kind"] = "success") => {
    const id = ++idRef.current;
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);
  const confirm = useCallback((o: ConfirmOpts) => new Promise<boolean>((resolve) => setConf({ ...o, resolve })), []);
  const close = (v: boolean) => {
    conf?.resolve(v);
    setConf(null);
  };
  return (
    <UICtx.Provider value={{ toast, confirm }}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={cx("toast", t.kind)}>
            {t.kind === "success" ? <CheckCircle2 /> : t.kind === "error" ? <AlertTriangle /> : <Info />}
            <span>{t.text}</span>
          </div>
        ))}
      </div>
      <Modal
        open={!!conf}
        onClose={() => close(false)}
        title={conf?.title}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => close(false)}>
              Hủy
            </button>
            <button className={cx("btn", conf?.danger ? "btn-danger" : "btn-primary")} onClick={() => close(true)}>
              {conf?.okText || "Xác nhận"}
            </button>
          </>
        }
      >
        <div className="muted">{conf?.body}</div>
      </Modal>
    </UICtx.Provider>
  );
}

// ===== Dropdown menu =====
export function Dropdown({ trigger, children, align = "right" }: { trigger: (open: boolean) => ReactNode; children: (close: () => void) => ReactNode; align?: "left" | "right" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);
  return (
    <div className="menu-wrap" ref={ref}>
      <div onClick={() => setOpen((o) => !o)}>{trigger(open)}</div>
      {open && (
        <div className="menu" style={align === "left" ? { left: 0, right: "auto" } : undefined}>
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

// ===== Misc =====
export function Empty({ icon, title, text, action }: { icon: ReactNode; title: string; text?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-ico">{icon}</div>
      <h4>{title}</h4>
      {text && <div style={{ maxWidth: 420 }}>{text}</div>}
      {action && <div className="mt-8">{action}</div>}
    </div>
  );
}

export function Ring({ value, size = 120, stroke = 11, color = "var(--indigo-600)", track = "var(--indigo-50)", children }: { value: number; size?: number; stroke?: number; color?: string; track?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(100, value)) / 100)}
          style={{ transition: "stroke-dashoffset .8s cubic-bezier(.2,.8,.2,1)" }}
        />
      </svg>
      <div className="ring-val">{children}</div>
    </div>
  );
}

export function Progress({ value, tone }: { value: number; tone?: "sun" | "mint" | "danger" }) {
  return (
    <div className={cx("progress", tone)}>
      <span style={{ width: Math.max(0, Math.min(100, value)) + "%" }} />
    </div>
  );
}

export function Field({ label, hint, error, children, className }: { label?: ReactNode; hint?: ReactNode; error?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cx("field", className)}>
      {label && <label>{label}</label>}
      {children}
      {error ? <span className="err">{error}</span> : hint ? <span className="hint">{hint}</span> : null}
    </div>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <label className="switch" aria-label={label}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span />
    </label>
  );
}

export function Seg<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void }) {
  return (
    <div className="seg">
      {options.map((o) => (
        <button key={o.value} className={cx(value === o.value && "active")} onClick={() => onChange(o.value)} type="button">
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function PageHead({ title, sub, actions, eyebrow }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="page-head">
      <div className="stack gap-6 grow">
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {sub && <p className="muted">{sub}</p>}
      </div>
      {actions && <div className="row gap-8 wrap">{actions}</div>}
    </div>
  );
}

export function useDebounced<T>(v: T, ms = 250) {
  const [d, setD] = useState(v);
  useEffect(() => {
    const t = setTimeout(() => setD(v), ms);
    return () => clearTimeout(t);
  }, [v, ms]);
  return d;
}

export function Pager({ page, pages, total, onPage }: { page: number; pages: number; total: number; onPage: (p: number) => void }) {
  return (
    <div className="pager">
      <span>
        Tổng <b className="tabular">{total}</b> bản ghi · Trang {page}/{Math.max(1, pages)}
      </span>
      <div className="row gap-6">
        <button className="btn btn-outline btn-xs" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Trước
        </button>
        <button className="btn btn-outline btn-xs" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          Sau
        </button>
      </div>
    </div>
  );
}

/** Hiển thị văn bản dạng markdown tối giản (## tiêu đề, - danh sách, **đậm**). */
export function Prose({ text }: { text: string }) {
  const blocks = text.split(/\n\s*\n/);
  const inline = (s: string) =>
    s.split(/(\*\*[^*]+\*\*)/g).map((p, i) => (p.startsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : <span key={i}>{p}</span>));
  return (
    <div className="prose">
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        if (lines[0].startsWith("## ")) {
          const rest = lines.slice(1);
          return (
            <div key={i}>
              <h2>{lines[0].slice(3)}</h2>
              {rest.length > 0 && rest.every((l) => l.startsWith("- ")) ? (
                <ul>{rest.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul>
              ) : rest.length > 0 ? (
                <p>{inline(rest.join(" "))}</p>
              ) : null}
            </div>
          );
        }
        if (lines.every((l) => l.startsWith("- "))) return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul>;
        return <p key={i}>{inline(b)}</p>;
      })}
    </div>
  );
}
