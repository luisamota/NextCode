import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthShell, GoogleAuth, Field, MailIcon, LockIcon, EyeIcon, ArrowIcon } from "./AuthKit";
import { signIn } from "./auth-client";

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

/* Traduz os códigos de erro mais comuns do Better Auth */
function traduzirErroLogin(error) {
  if (!error) return "Não foi possível entrar. Tente novamente.";
  if (error.code === "INVALID_EMAIL_OR_PASSWORD") return "E-mail ou senha incorretos.";
  if (error.code === "EMAIL_NOT_VERIFIED") return "Verifique seu e-mail antes de fazer login.";
  if (error.code === "TOO_MANY_REQUESTS") return "Muitas tentativas. Aguarde alguns instantes.";
  return error.message || "Não foi possível entrar. Tente novamente.";
}

/* ---------- Tela de login ---------- */
export default function Login({
  onForgotPassword, // () => void (opcional, caso use modal ou função customizada)
}) {
  const navigate = useNavigate();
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

    run(async () => {
      const { error } = await signIn.email({
        email: values.email.trim(),
        password: values.password,
      });

      if (error) {
        throw new Error(traduzirErroLogin(error));
      }

      navigate("/trilha");
    });
  };

  const handleGoogleLogin = () => {
    run(async () => {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/trilha`,
      });

      if (error) {
        throw new Error(error.message || "Não foi possível entrar com o Google.");
      }
    });
  };

  return (
    <AuthShell
      titleId="lt-title"
      title={<>Que bom ter <span>você</span> de volta!</>}
      subtitle="Faça login e continue sua jornada."
    >
      <GoogleAuth onClick={handleGoogleLogin} disabled={loading} />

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
          <button
            type="button"
            className="lt-link"
            onClick={onForgotPassword || (() => navigate("/recuperar-senha"))}
          >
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
        <button
          type="button"
          className="lt-link lt-link--inline"
          onClick={() => navigate("/cadastro")}
        >
          Criar conta
        </button>
      </p>
    </AuthShell>
  );
}