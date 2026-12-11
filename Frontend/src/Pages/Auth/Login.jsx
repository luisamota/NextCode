import { useState } from "react";
import { AuthShell, GoogleAuth, Field, MailIcon, LockIcon, EyeIcon, ArrowIcon } from "../../components/auth";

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
    <AuthShell
      titleId="lt-title"
      title={<>Que bom ter <span>você</span> de volta!</>}
      subtitle="Faça login e continue sua jornada."
    >
      <GoogleAuth onClick={() => run(async () => onGoogleLogin?.())} disabled={loading} />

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
    </AuthShell>
  );
}
