import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BadgeCheck, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck, User } from "lucide-react";
import { Field, Logo, useUI } from "../../components/ui";
import { AuthError, DEMO_ACCOUNTS, login, passwordStrength, register, roleHome } from "../../lib/auth";
import { MAJORS } from "../../lib/frameworks";
import { audit, db } from "../../lib/db";
import { nowISO, uid } from "../../lib/util";

function AuthShell({ children, side }: { children: ReactNode; side?: ReactNode }) {
  return (
    <div className="auth">
      <div className="auth-side">
        <Link to="/"><Logo dark size={34} tagline /></Link>
        {side ?? (
          <div>
            <h2>Ghi nhận hành trình. Làm rõ năng lực. Ứng tuyển có minh chứng.</h2>
            <p>Hơn cả một trang tạo CV — CareerID là nơi lưu giữ toàn bộ trải nghiệm đại học của bạn, sẵn sàng biến thành hồ sơ cho từng vị trí.</p>
            <div className="stack gap-12 mt-32">
              {["Dòng thời gian 4 năm theo học kỳ", "Kho minh chứng có quyền chia sẻ", "14 mẫu CV · Xuất PDF miễn phí"].map((t) => (
                <div key={t} className="row gap-10" style={{ fontWeight: 600 }}>
                  <BadgeCheck size={20} color="#FFC93C" /> {t}
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="xs" style={{ color: "rgba(255,255,255,.5)" }}>© 2026 CareerID · Dự án khởi nghiệp sinh viên Trường Đại học Nghệ An</div>
      </div>
      <div className="auth-main">
        <div className="auth-box anim-up">{children}</div>
      </div>
    </div>
  );
}

function PasswordInput({ value, onChange, placeholder, autoComplete }: { value: string; onChange: (v: string) => void; placeholder?: string; autoComplete?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="input-icon" style={{ position: "relative" }}>
      <Lock />
      <input className="input" type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete={autoComplete} required style={{ paddingRight: 44 }} />
      <button type="button" className="btn btn-ghost btn-icon btn-xs" style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)" }} onClick={() => setShow((s) => !s)} aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}>
        {show ? <EyeOff /> : <Eye />}
      </button>
    </div>
  );
}

export function Login() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const { toast } = useUI();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e?: FormEvent, em = email, pw = password) => {
    e?.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const u = await login(em, pw);
      toast(`Chào mừng trở lại, ${u.name.split(" ").pop()}!`);
      const next = params.get("next");
      nav(next && next.startsWith("/") ? next : roleHome(u.role), { replace: true });
    } catch (x) {
      setErr(x instanceof AuthError ? x.message : "Đã có lỗi xảy ra, vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthShell>
      <Link to="/" className="row gap-6 small muted mb-24"><ArrowLeft size={16} /> Về trang chủ</Link>
      <h1>Đăng nhập</h1>
      <p className="muted mt-8">Tiếp tục xây dựng hồ sơ nghề nghiệp của bạn.</p>
      <form className="stack gap-16 mt-24" onSubmit={submit}>
        <Field label="Email">
          <div className="input-icon"><Mail /><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ten@email.com" autoComplete="email" required /></div>
        </Field>
        <Field label={<span className="row between">Mật khẩu <Link to="/quen-mat-khau" className="text-brand xs semi">Quên mật khẩu?</Link></span>}>
          <PasswordInput value={password} onChange={setPassword} placeholder="Nhập mật khẩu" autoComplete="current-password" />
        </Field>
        {err && <div className="callout danger"><ShieldCheck /> {err}</div>}
        <button className="btn btn-primary btn-lg btn-block" disabled={busy}>
          {busy ? <span className="spinner" /> : <>Đăng nhập <ArrowRight /></>}
        </button>
      </form>
      <p className="small muted mt-16" style={{ textAlign: "center" }}>
        Chưa có tài khoản? <Link to="/dang-ky" className="text-brand semi">Tạo hồ sơ miễn phí</Link>
      </p>
      <div className="divider mt-24 mb-16" />
      <div className="small semi mb-8">Trải nghiệm nhanh bằng tài khoản demo</div>
      <div className="demo-acc">
        {DEMO_ACCOUNTS.map((a) => (
          <button key={a.email} type="button" onClick={() => { setEmail(a.email); setPassword(a.password); submit(undefined, a.email, a.password); }} disabled={busy}>
            <b>{a.label}</b>
            <span>{a.desc}</span>
          </button>
        ))}
      </div>
      <p className="xs muted mt-12">Tài khoản demo dùng dữ liệu mô phỏng. Dữ liệu được lưu trên trình duyệt của bạn.</p>
    </AuthShell>
  );
}

export function Register() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const { toast } = useUI();
  const open = db.s.settings.registrationOpen;
  const [f, setF] = useState({ name: "", email: "", password: "", major: "Công nghệ thông tin", year: 1, code: params.get("ma") || "", agree: false });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const st = passwordStrength(f.password);
  const set = (k: keyof typeof f, v: any) => setF((x) => ({ ...x, [k]: v }));
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr("");
    if (f.name.trim().split(/\s+/).length < 2) return setErr("Vui lòng nhập đầy đủ họ và tên.");
    if (f.password.length < 8) return setErr("Mật khẩu cần tối thiểu 8 ký tự.");
    if (st.score < 2) return setErr("Mật khẩu còn yếu — thêm chữ hoa, chữ số hoặc ký tự đặc biệt.");
    if (!f.agree) return setErr("Bạn cần đồng ý với Điều khoản và Chính sách quyền riêng tư.");
    setBusy(true);
    try {
      await register({ name: f.name, email: f.email, password: f.password, major: f.major, year: f.year, programCode: f.code || undefined });
      toast("Tạo tài khoản thành công! Hãy bắt đầu với hồ sơ nền.");
      const goi = params.get("goi");
      nav(goi === "plus" || goi === "cv" ? "/app/dich-vu" : params.get("mau") ? `/app/cv?mau=${params.get("mau")}` : "/app?chao-mung=1", { replace: true });
    } catch (x) {
      setErr(x instanceof AuthError ? x.message : "Đã có lỗi xảy ra.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthShell>
      <Link to="/" className="row gap-6 small muted mb-24"><ArrowLeft size={16} /> Về trang chủ</Link>
      <h1>Tạo hồ sơ miễn phí</h1>
      <p className="muted mt-8">Chỉ mất 1 phút. Không cần thẻ thanh toán.</p>
      {!open && <div className="callout sun mt-16"><ShieldCheck /> Hệ thống đang tạm dừng nhận đăng ký mới.</div>}
      <form className="stack gap-14 mt-24" style={{ gap: 14 }} onSubmit={submit}>
        <Field label="Họ và tên">
          <div className="input-icon"><User /><input className="input" value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Nguyễn Văn A" autoComplete="name" required /></div>
        </Field>
        <Field label="Email">
          <div className="input-icon"><Mail /><input className="input" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="ten@email.com" autoComplete="email" required /></div>
        </Field>
        <Field label="Mật khẩu" hint={f.password ? `Độ mạnh: ${st.label}` : "Tối thiểu 8 ký tự, nên có chữ hoa, số và ký tự đặc biệt"}>
          <PasswordInput value={f.password} onChange={(v) => set("password", v)} placeholder="Tạo mật khẩu" autoComplete="new-password" />
          {f.password && (
            <div className="row gap-4" style={{ marginTop: 4 }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} style={{ flex: 1, height: 4, borderRadius: 4, background: i < st.score ? (st.score <= 2 ? "var(--warning)" : "var(--success)") : "var(--line)" }} />
              ))}
            </div>
          )}
        </Field>
        <div className="form-grid">
          <Field label="Ngành học">
            <select className="select" value={f.major} onChange={(e) => set("major", e.target.value)}>
              {MAJORS.map((m) => <option key={m}>{m}</option>)}
            </select>
          </Field>
          <Field label="Năm học">
            <select className="select" value={f.year} onChange={(e) => set("year", Number(e.target.value))}>
              {[1, 2, 3, 4, 5].map((y) => <option key={y} value={y}>{y === 5 ? "Đã tốt nghiệp" : `Năm ${y}`}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Mã chương trình (nếu có)" hint="Do khoa/trường cung cấp — kích hoạt Plus 12 tháng">
          <div className="input-icon"><KeyRound /><input className="input" value={f.code} onChange={(e) => set("code", e.target.value.toUpperCase())} placeholder="VD: CNTT-K11" /></div>
        </Field>
        <label className="check small">
          <input type="checkbox" checked={f.agree} onChange={(e) => set("agree", e.target.checked)} />
          <span>Tôi đồng ý với <Link to="/dieu-khoan" target="_blank" className="text-brand semi">Điều khoản sử dụng</Link> và <Link to="/chinh-sach" target="_blank" className="text-brand semi">Chính sách quyền riêng tư</Link> của CareerID.</span>
        </label>
        {err && <div className="callout danger"><ShieldCheck /> {err}</div>}
        <button className="btn btn-primary btn-lg btn-block" disabled={busy || !open}>
          {busy ? <span className="spinner" /> : <>Tạo tài khoản <ArrowRight /></>}
        </button>
      </form>
      <p className="small muted mt-16" style={{ textAlign: "center" }}>
        Đã có tài khoản? <Link to="/dang-nhap" className="text-brand semi">Đăng nhập</Link>
      </p>
    </AuthShell>
  );
}

export function Forgot() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    db.insert("messages", { id: uid("m"), name: "Yêu cầu đặt lại mật khẩu", email, topic: "Đặt lại mật khẩu", message: `Người dùng ${email} yêu cầu đặt lại mật khẩu.`, at: nowISO(), status: "new" });
    audit("Yêu cầu đặt lại mật khẩu", email, undefined, "security");
    setSent(true);
  };
  return (
    <AuthShell>
      <Link to="/dang-nhap" className="row gap-6 small muted mb-24"><ArrowLeft size={16} /> Quay lại đăng nhập</Link>
      <h1>Quên mật khẩu</h1>
      {sent ? (
        <div className="callout mint mt-24">
          <BadgeCheck />
          <span>Yêu cầu đã được gửi tới bộ phận hỗ trợ. Nếu email <b>{email}</b> có tài khoản, quản trị viên sẽ xác minh và cấp mật khẩu tạm thời cho bạn.</span>
        </div>
      ) : (
        <form className="stack gap-16 mt-24" onSubmit={submit}>
          <p className="muted">Nhập email đã đăng ký. Bộ phận hỗ trợ sẽ xác minh danh tính và giúp bạn đặt lại mật khẩu.</p>
          <Field label="Email">
            <div className="input-icon"><Mail /><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="ten@email.com" /></div>
          </Field>
          <button className="btn btn-primary btn-lg btn-block">Gửi yêu cầu</button>
        </form>
      )}
    </AuthShell>
  );
}
