import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthShell, GoogleAuth, Field, UserIcon, MailIcon, LockIcon, EyeIcon, ArrowIcon } from "./AuthKit";
import { signUp, signIn } from "./auth-client";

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

/* Traduz os códigos de erro mais comuns do Better Auth */
function traduzirErroAuth(error) {
  if (!error) return "Não foi possível criar a conta. Tente novamente.";
  if (error.code === "USER_ALREADY_EXISTS") return "Este e-mail já está cadastrado.";
  if (error.code === "INVALID_EMAIL") return "O formato do e-mail é inválido.";
  if (error.code === "PASSWORD_TOO_SHORT") return `A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.`;
  return error.message || "Não foi possível criar a conta. Tente novamente.";
}

/* ---------- Tela de cadastro ---------- */
export default function Cadastro() {
  const navigate = useNavigate();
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

    run(async () => {
      const { error } = await signUp.email({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      });

      if (error) {
        throw new Error(traduzirErroAuth(error));
      }

      navigate("/dashboard"); // Rota de destino após criar a conta
    });
  };

  const handleGoogleSignup = () => {
    run(async () => {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/dashboard`, // Volta dinamicamente para o seu domínio + /dashboard
      });

      if (error) {
        throw new Error(error.message || "Erro ao conectar com o Google.");
      }
    });
  };

  const passwordType = showPassword ? "text" : "password";

  return (
    <AuthShell
      titleId="lt-title"
      title={<>Comece <span>sua</span> jornada!</>}
      subtitle="Crie sua conta e comece a aprender."
    >
      <GoogleAuth onClick={handleGoogleSignup} disabled={loading} />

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
        <button
          type="button"
          className="lt-link lt-link--inline"
          onClick={() => navigate("/login")}
        >
          Fazer login
        </button>
      </p>
    </AuthShell>
  );
}