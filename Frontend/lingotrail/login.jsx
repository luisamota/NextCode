import { useState } from "react";

/* ---------- Validação ---------- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = "Informe seu e-mail.";
  else if (!EMAIL_RE.test(email.trim())) errors.email = "Digite um e-mail válido, como nome@email.com.";
  if (!password) errors.password = "Informe sua senha.";
  else if (password.length < 6) errors.password = "A senha precisa ter pelo menos 6 caracteres.";
  return errors;
}

/* Troque pela chamada real à sua API (ela deve lançar um Error se o login falhar). */
const demoLogin = async ({ email }) => {
  await new Promise((r) => setTimeout(r, 900));
  console.log("Login enviado para:", email);
};

/* ---------- Ícones (SVG inline, sem dependências) ---------- */
const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const MailIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...stroke}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m3.5 7 8.5 6 8.5-6" />
  </svg>
);

const LockIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" fill="currentColor" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" {...stroke} />
    <circle cx="12" cy="15.3" r="1.3" fill="#11152e" />
  </svg>
);

const EyeIcon = ({ off }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...stroke}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="m4 4 16 16" />}
  </svg>
);

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" {...stroke}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" width="24" height="24" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

const RobotLogo = () => (
  <svg viewBox="0 0 120 92" width="112" height="86" aria-hidden="true">
    <defs>
      <linearGradient id="lt-head" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f4f1ff" />
        <stop offset="1" stopColor="#9a83f2" />
      </linearGradient>
      <linearGradient id="lt-orbit" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#6d4cf0" />
        <stop offset="1" stopColor="#2f7bff" />
      </linearGradient>
    </defs>
    <path d="M88 19c20-4 30 14 16 33" fill="none" stroke="url(#lt-orbit)" strokeWidth="3.5" strokeLinecap="round" />
    <line x1="60" y1="24" x2="60" y2="13" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" />
    <circle cx="60" cy="9" r="4.5" fill="#b794ff" />
    <rect x="8" y="44" width="16" height="24" rx="8" fill="url(#lt-head)" />
    <rect x="96" y="44" width="16" height="24" rx="8" fill="url(#lt-head)" />
    <rect x="16" y="24" width="88" height="58" rx="29" fill="url(#lt-head)" />
    <rect x="24" y="31" width="72" height="44" rx="22" fill="#0a0e2a" />
    <path d="M42 56q6-9 12 0M66 56q6-9 12 0" fill="none" stroke="#27e3ff" strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);

/* ---------- Campo de formulário ---------- */
function Field({ id, label, icon, error, trailing, ...inputProps }) {
  return (
    <div className="lt-field">
      <div className={`lt-input${error ? " lt-input--invalid" : ""}`}>
        <span className="lt-input__icon">{icon}</span>
        <label htmlFor={id} className="lt-sr">{label}</label>
        <input
          id={id}
          className="lt-input__control"
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? `${id}-error` : undefined}
          {...inputProps}
        />
        {trailing}
      </div>
      {error && <p id={`${id}-error`} className="lt-error">{error}</p>}
    </div>
  );
}

/* ---------- Tela de login ---------- */
export default function Login({
  onSubmit = demoLogin,   // ({ email, password }) => Promise
  onGoogleLogin,          // () => Promise
  onForgotPassword,       // () => void
  onSignup,               // () => void (ex.: navigate("/cadastro"))
}) {
  const [values, setValues] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");

  const errors = validate(values);
  const shown = (field) => (touched[field] ? errors[field] : undefined);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (formError) setFormError("");
  };

  const handleBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  const run = async (action) => {
    setFormError("");
    setLoading(true);
    try {
      await action();
    } catch (err) {
      setFormError(err?.message || "Não foi possível entrar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    if (Object.keys(errors).length) return;
    run(() => onSubmit({ email: values.email.trim(), password: values.password }));
  };

  return (
    <main className="lt-page">
      <style>{css}</style>

      <div className="lt-bg" aria-hidden="true">
        <span className="lt-blob lt-blob--tl" />
        <span className="lt-blob lt-blob--br" />
        <span className="lt-blob lt-blob--r" />
        <span className="lt-blob lt-blob--bl" />
      </div>

      <section className="lt-card" aria-labelledby="lt-title">
        <header className="lt-head">
          <RobotLogo />
          <p className="lt-brand" aria-label="LingoTrail">
            Lingo<span>Trail</span>
          </p>
          <h1 id="lt-title" className="lt-title">
            Que bom ter <span>você</span> de volta!
          </h1>
          <p className="lt-subtitle">Faça login e continue sua jornada.</p>
        </header>

        <button
          type="button"
          className="lt-google"
          onClick={() => run(async () => onGoogleLogin?.())}
          disabled={loading}
        >
          <GoogleIcon />
          Continuar com Google
        </button>

        <div className="lt-divider" role="separator"><span>OU</span></div>

        <form onSubmit={handleSubmit} noValidate>
          {formError && <p className="lt-alert" role="alert">{formError}</p>}

          <Field
            id="email"
            name="email"
            type="email"
            label="E-mail"
            placeholder="E-mail"
            autoComplete="email"
            inputMode="email"
            icon={<MailIcon />}
            value={values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={shown("email")}
          />

          <Field
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            label="Senha"
            placeholder="Senha"
            autoComplete="current-password"
            icon={<LockIcon />}
            value={values.password}
            onChange={handleChange}
            onBlur={handleBlur}
            error={shown("password")}
            trailing={
              <button
                type="button"
                className="lt-eye"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                aria-pressed={showPassword}
              >
                <EyeIcon off={showPassword} />
              </button>
            }
          />

          <div className="lt-forgot">
            <button type="button" className="lt-link" onClick={onForgotPassword}>
              Esqueci minha senha
            </button>
          </div>

          <button type="submit" className="lt-submit" disabled={loading} aria-busy={loading}>
            {loading ? (
              <>
                <span className="lt-spinner" aria-hidden="true" />
                Entrando…
              </>
            ) : (
              <>
                Entrar
                <ArrowIcon />
              </>
            )}
          </button>
        </form>

        <p className="lt-footer">
          Não tem uma conta?{" "}
          <button type="button" className="lt-link lt-link--inline" onClick={onSignup}>
            Criar conta
          </button>
        </p>
      </section>
    </main>
  );
}

/* ---------- Estilos ---------- */
const css = `
@import url("https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap");

.lt-page {
  --lt-bg: #050816;
  --lt-field: #11152e;
  --lt-border: rgba(130, 140, 225, 0.22);
  --lt-text: #ffffff;
  --lt-muted: #a9b0d8;
  --lt-purple: #7c4dff;
  --lt-purple-soft: #a77bff;
  --lt-danger: #ff8091;

  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 32px 16px;
  overflow: hidden;
  background: var(--lt-bg);
  color: var(--lt-text);
  font-family: "Poppins", system-ui, -apple-system, "Segoe UI", sans-serif;
  box-sizing: border-box;
}
.lt-page *, .lt-page *::before, .lt-page *::after { box-sizing: border-box; }
.lt-page button, .lt-page input { font: inherit; }

/* Fundo */
.lt-bg { position: absolute; inset: 0; pointer-events: none; }
.lt-blob { position: absolute; border-radius: 50%; }
.lt-blob--tl { width: 460px; height: 460px; top: -290px; left: -220px; background: linear-gradient(135deg, #4a1fb8, #25106b); }
.lt-blob--br { width: 560px; height: 680px; right: -300px; bottom: -340px; background: linear-gradient(200deg, #5b2bd8, #2a1272); }
.lt-blob--r  { width: 380px; height: 560px; right: -250px; top: 22%; background: linear-gradient(180deg, #1e55e0, #0a1a5c); opacity: 0.55; }
.lt-blob--bl { width: 380px; height: 460px; left: -270px; bottom: 4%; background: linear-gradient(180deg, #1c3fba, #091446); opacity: 0.4; }

/* Card */
.lt-card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 480px;
  padding: 40px 44px 36px;
  border-radius: 36px;
  border: 1px solid rgba(110, 105, 235, 0.35);
  background: linear-gradient(160deg, rgba(70, 36, 160, 0.3) 0%, rgba(10, 13, 38, 0.94) 34%, rgba(10, 13, 38, 0.94) 68%, rgba(22, 80, 190, 0.3) 100%);
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(14px);
}

/* Cabeçalho */
.lt-head { display: flex; flex-direction: column; align-items: center; text-align: center; }
.lt-brand { margin: 4px 0 28px; font-size: 1.9rem; font-weight: 600; letter-spacing: -0.01em; line-height: 1.1; }
.lt-brand span, .lt-title span {
  background: linear-gradient(90deg, #8b5cff, #b48cff);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.lt-title { margin: 0; font-size: clamp(1.5rem, 5vw, 1.95rem); font-weight: 600; line-height: 1.25; letter-spacing: -0.01em; }
.lt-subtitle { margin: 8px 0 32px; color: var(--lt-muted); font-size: 1.05rem; }

/* Botão Google */
.lt-google {
  width: 100%;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  border-radius: 20px;
  border: 1px solid var(--lt-border);
  background: rgba(17, 21, 46, 0.85);
  color: var(--lt-text);
  font-weight: 500;
  font-size: 1rem;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
}
.lt-google:hover:not(:disabled) { border-color: rgba(167, 123, 255, 0.55); background: rgba(24, 29, 62, 0.95); }

/* Divisor */
.lt-divider { display: flex; align-items: center; gap: 22px; margin: 22px 0; color: var(--lt-muted); font-size: 0.85rem; font-weight: 500; }
.lt-divider::before, .lt-divider::after { content: ""; flex: 1; height: 1px; background: var(--lt-border); }

/* Campos */
.lt-field { margin-bottom: 14px; }
.lt-input {
  display: flex;
  align-items: center;
  height: 58px;
  padding: 0 14px 0 18px;
  border-radius: 18px;
  border: 1px solid var(--lt-border);
  background: var(--lt-field);
  color: var(--lt-muted);
  transition: border-color 0.2s, box-shadow 0.2s;
}
.lt-input:focus-within { border-color: var(--lt-purple-soft); box-shadow: 0 0 0 3px rgba(124, 77, 255, 0.28); color: var(--lt-purple-soft); }
.lt-input--invalid { border-color: var(--lt-danger); }
.lt-input--invalid:focus-within { border-color: var(--lt-danger); box-shadow: 0 0 0 3px rgba(255, 128, 145, 0.22); }
.lt-input__icon { display: grid; place-items: center; flex: none; margin-right: 14px; }
.lt-input__control { flex: 1; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent; color: var(--lt-text); font-size: 0.97rem; }
.lt-input__control::placeholder { color: var(--lt-muted); opacity: 0.85; }
.lt-input__control:-webkit-autofill { -webkit-text-fill-color: var(--lt-text); box-shadow: 0 0 0 40px var(--lt-field) inset; }
.lt-eye { display: grid; place-items: center; width: 40px; height: 40px; border: 0; border-radius: 12px; background: transparent; color: var(--lt-muted); cursor: pointer; }
.lt-eye:hover { color: var(--lt-text); }
.lt-error { margin: 6px 4px 0; color: var(--lt-danger); font-size: 0.82rem; }
.lt-alert { margin: 0 0 16px; padding: 12px 16px; border-radius: 14px; border: 1px solid rgba(255, 128, 145, 0.4); background: rgba(255, 128, 145, 0.1); color: var(--lt-danger); font-size: 0.9rem; }

/* Links */
.lt-forgot { display: flex; justify-content: flex-end; margin: 18px 0 28px; }
.lt-link { padding: 4px 2px; border: 0; background: none; color: var(--lt-purple-soft); font-weight: 600; font-size: 0.9rem; cursor: pointer; }
.lt-link:hover { text-decoration: underline; text-underline-offset: 3px; }
.lt-link--inline { font-size: inherit; }

/* Botão Entrar */
.lt-submit {
  width: 100%;
  height: 62px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 0;
  border-radius: 20px;
  background: linear-gradient(90deg, #7c4dff, #6a3ae6);
  color: #fff;
  font-weight: 600;
  font-size: 1.05rem;
  cursor: pointer;
  box-shadow: 0 10px 28px rgba(110, 60, 240, 0.4);
  transition: filter 0.2s, transform 0.1s;
}
.lt-submit:hover:not(:disabled) { filter: brightness(1.1); }
.lt-submit:active:not(:disabled) { transform: translateY(1px); }
.lt-submit:disabled, .lt-google:disabled { opacity: 0.7; cursor: not-allowed; }
.lt-spinner { width: 18px; height: 18px; border-radius: 50%; border: 2.5px solid rgba(255, 255, 255, 0.35); border-top-color: #fff; animation: lt-spin 0.7s linear infinite; }
@keyframes lt-spin { to { transform: rotate(360deg); } }

/* Rodapé */
.lt-footer { margin: 22px 0 0; text-align: center; color: var(--lt-muted); font-size: 0.95rem; }

/* Acessibilidade */
.lt-sr { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
.lt-page button:focus-visible { outline: 2px solid var(--lt-purple-soft); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) {
  .lt-page * { transition: none !important; animation-duration: 1.5s !important; }
}

/* Mobile */
@media (max-width: 480px) {
  .lt-card { padding: 30px 20px 28px; border-radius: 28px; }
  .lt-brand { margin-bottom: 20px; }
}
`;
