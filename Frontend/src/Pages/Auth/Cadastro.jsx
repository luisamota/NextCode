import { useState } from "react";
import { AuthShell, GoogleAuth, Field, UserIcon, MailIcon, LockIcon, EyeIcon, ArrowIcon } from "../../components/auth";

/* ---------- Validação ---------- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD = 8;

function validate({ name, email, password, confirm }) {
  const errors = {};
  if (name.trim().split(/\s+/).filter(Boolean).length < 2) errors.name = "Informe seu nome e sobrenome.";
  if (!email.trim()) errors.email = "Informe seu e-mail.";
  else if (!EMAIL_RE.test(email.trim())) errors.email = "Digite um e-mail válido, como nome@email.com.";
  if (!password) errors.password = "Crie uma senha.";
  else if (password.length < MIN_PASSWORD) errors.password = `A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.`;
  if (!confirm) errors.confirm = "Repita a senha para confirmar.";
  else if (confirm !== password) errors.confirm = "As senhas não são iguais.";
  return errors;
}

/* Troque pela chamada real à sua API (ela deve lançar um Error se o cadastro falhar). */
const demoSignup = async ({ email }) => {
  await new Promise((r) => setTimeout(r, 900));
  console.log("Cadastro enviado para:", email);
};

/* ---------- Tela de cadastro ---------- */
export default function Cadastro({
  onSubmit = demoSignup,  // ({ name, email, password }) => Promise
  onGoogleSignup,         // () => Promise
  onLogin,                // () => void (ex.: navigate("/login"))
}) {
  const [values, setValues] = useState({ name: "", email: "", password: "", confirm: "" });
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
      setFormError(err?.message || "Não foi possível criar a conta. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true, confirm: true });
    if (Object.keys(errors).length) return;
    run(() =>
      onSubmit({ name: values.name.trim(), email: values.email.trim(), password: values.password })
    );
  };

  const passwordType = showPassword ? "text" : "password";

  return (
    <AuthShell
      titleId="lt-title"
      title={<>Comece <span>sua</span> jornada!</>}
      subtitle="Crie sua conta e comece a aprender."
    >
      <GoogleAuth onClick={() => run(async () => onGoogleSignup?.())} disabled={loading} />

      <form onSubmit={handleSubmit} noValidate>
        {formError && <p className="lt-alert" role="alert">{formError}</p>}

        <Field
          id="name"
          name="name"
          type="text"
          label="Nome completo"
          placeholder="Nome completo"
          autoComplete="name"
          icon={<UserIcon />}
          value={values.name}
          onChange={handleChange}
          onBlur={handleBlur}
          error={shown("name")}
        />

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
          type={passwordType}
          label="Senha"
          placeholder="Senha"
          autoComplete="new-password"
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
              aria-label={showPassword ? "Ocultar senhas" : "Mostrar senhas"}
              aria-pressed={showPassword}
            >
              <EyeIcon off={showPassword} />
            </button>
          }
        />

        <Field
          id="confirm"
          name="confirm"
          type={passwordType}
          label="Confirmar senha"
          placeholder="Confirmar senha"
          autoComplete="new-password"
          icon={<LockIcon />}
          value={values.confirm}
          onChange={handleChange}
          onBlur={handleBlur}
          error={shown("confirm")}
        />

        <button type="submit" className="lt-submit lt-submit--spaced" disabled={loading} aria-busy={loading}>
          {loading ? (
            <>
              <span className="lt-spinner" aria-hidden="true" />
              Criando conta…
            </>
          ) : (
            <>
              Criar conta
              <ArrowIcon />
            </>
          )}
        </button>
      </form>

      <p className="lt-footer">
        Já tem uma conta?{" "}
        <button type="button" className="lt-link lt-link--inline" onClick={onLogin}>
          Fazer login
        </button>
      </p>
    </AuthShell>
  );
}
