import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AuthShell, Field, LockIcon, MailIcon } from "../../components/auth";
import { authClient } from "../../services/auth-client";

/* modo: "pedir" | "redefinir" | "alterar" */
const TELAS = {
  pedir: ["Recuperar senha", [["email", "E-mail", "email"]], "Enviar link"],
  redefinir: ["Nova senha", [["nova", "Nova senha", "password"]], "Salvar senha"],
  alterar: ["Alterar senha", [["atual", "Senha atual", "password"], ["nova", "Nova senha", "password"]], "Salvar senha"],
};

export default function Senha({ modo }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [v, setV] = useState({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [titulo, campos, acao] = TELAS[modo];

  const enviar = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { error } = await (modo === "pedir"
        ? authClient.requestPasswordReset({ email: v.email, redirectTo: `${window.location.origin}/redefinir-senha` })
        : modo === "redefinir"
          ? authClient.resetPassword({ newPassword: v.nova, token: params.get("token") })
          : authClient.changePassword({ currentPassword: v.atual, newPassword: v.nova, revokeOtherSessions: true }));
      setMsg(error ? "Não foi possível concluir. Confira os dados e tente novamente."
        : modo === "pedir" ? "Se o e-mail tiver cadastro, o link de recuperação foi gerado." : "Senha salva.");
    } catch {
      setMsg("Sem conexão com o servidor. Tente novamente.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell titleId="lt-title" title={titulo} subtitle="Use pelo menos 6 caracteres na senha.">
      <form onSubmit={enviar}>
        <p role="status">{msg}</p>
        {campos.map(([id, label, type]) => (
          <Field key={id} id={id} label={label} placeholder={label} type={type} required
            minLength={id === "nova" ? 6 : undefined} icon={type === "email" ? <MailIcon /> : <LockIcon />}
            value={v[id] || ""} onChange={(e) => setV({ ...v, [id]: e.target.value })} />
        ))}
        <button className="lt-submit" disabled={busy}>{busy ? "Enviando…" : acao}</button>
      </form>
      <p className="lt-footer">
        <button type="button" className="lt-link" onClick={() => navigate(modo === "alterar" ? "/perfil" : "/login")}>Voltar</button>
      </p>
    </AuthShell>
  );
}
