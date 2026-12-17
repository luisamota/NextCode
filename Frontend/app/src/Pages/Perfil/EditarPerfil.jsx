import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import Avatar from "../../components/ui/Avatar";
import { useSession } from "../../services/auth-client";
import "./EditarPerfil.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function EditarPerfil({ onNavigate }) {
  const navigate = useNavigate();
  const { data: session, isPending } = useSession();
  const [form, setForm] = useState(null);
  const [stats, setStats] = useState({ vidas: 25 });
  const [aviso, setAviso] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (isPending) return;
    if (!session) return navigate("/login", { replace: true });

    fetch(`${API}/api/usuario/me`, { credentials: "include" })
      .then(async (r) => {
        if (!r.ok) {
          const erro = await r.json().catch(() => ({}));
          throw new Error(erro.error || `Erro HTTP ${r.status}`);
        }
        return r.json();
      })
      .then(({ usuarioBanco: u = {}, stats: s }) => {
        if (s) setStats(s);
        setForm({
          nome: u.nome || session.user.name || "",
          usuario: u.usuario || "",
          email: u.email || session.user.email,
          bio: u.bio || "",
          objetivo: u.objetivo || "web",
          notificar: u.notificar ?? true,
          metaXp: u.metaXp || 30,
        });
      })
      .catch((err) => {
        console.error("Erro ao carregar perfil:", err);
        setAviso("Não foi possível carregar seu perfil. Recarregue a página.");
      });
  }, [isPending, session, navigate]);

  if (isPending || !session) return null;

  const campo = (nome) => ({
    value: form[nome],
    onChange: (e) => setForm({ ...form, [nome]: e.target.value }),
  });

  const salvar = async (e) => {
    e.preventDefault();
    setSalvando(true);
    setAviso("");
    try {
      const res = await fetch(`${API}/api/usuario/perfil`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error);
      navigate("/perfil");
    } catch (err) {
      setAviso(err.message || "Não foi possível salvar. Tente novamente.");
    } finally {
      setSalvando(false);
    }
  };

  const user = {
    id: session.user.id,
    name: form?.nome || session.user.name,
    email: session.user.email,
  };

  return (
    <AppShell active="perfil" user={user} stats={stats} onNavigate={onNavigate}>
      <div
        className="nt-content nt-content--edit"
        style={{
          display: "block",
          width: "100%",
          height: "calc(100vh - 80px)",
          overflowY: "auto",
          boxSizing: "border-box",
        }}
      >
        <main
          className="nt-main nt-edit"
          style={{
            width: "100%",
            maxWidth: "960px",
            margin: "0 auto",
            padding: "24px 24px 80px",
            height: "auto",
            overflow: "visible",
          }}
        >
          <button
            type="button"
            className="nt-link"
            onClick={() => navigate("/perfil")}
          >
            ← Voltar para Perfil
          </button>
          <h1>Editar Perfil</h1>
          <p role="status">{aviso || (!form && "Carregando…")}</p>
          {form && (
            <form onSubmit={salvar}>
              <section className="nt-card nt-edit__foto">
                <Avatar name={form.nome} src={session.user.image} size={104} />
                <div>
                  <h2>{form.nome}</h2>
                  <p>Troca de foto em breve</p>
                </div>
              </section>
              <section className="nt-card nt-edit__grid">
                <label>
                  Nome completo
                  <input required autoComplete="name" {...campo("nome")} />
                </label>
                <label>
                  Nome de usuário
                  <input autoComplete="username" {...campo("usuario")} />
                </label>
                <label>
                  E-mail
                  <input type="email" readOnly value={form.email} />
                </label>
                <label>
                  Título / Bio
                  <input {...campo("bio")} />
                </label>
                <label>
                  Objetivo de aprendizado
                  <select {...campo("objetivo")}>
                    <option value="web">Desenvolvimento Web &amp; Lógica</option>
                    <option value="python">Python</option>
                    <option value="dados">Banco de Dados</option>
                  </select>
                </label>
                <label>
                  Meta diária de XP
                  <select {...campo("metaXp")}>
                    {[10, 30, 50].map((v) => (
                      <option key={v} value={v}>
                        {v} XP / dia
                      </option>
                    ))}
                  </select>
                </label>
                <label className="nt-edit__check">
                  Notificações de sequência diária
                  <input
                    type="checkbox"
                    checked={form.notificar}
                    onChange={(e) =>
                      setForm({ ...form, notificar: e.target.checked })
                    }
                  />
                </label>
              </section>
              <div className="nt-edit__acoes">
                <button
                  type="button"
                  className="nt-btn nt-btn--outline nt-btn--auto"
                  onClick={() => navigate("/alterar-senha")}
                >
                  Alterar senha
                </button>
                <button
                  type="button"
                  className="nt-btn nt-btn--ghost nt-btn--auto"
                  onClick={() => navigate("/perfil")}
                >
                  Cancelar
                </button>
                <button className="nt-btn nt-btn--auto" disabled={salvando}>
                  {salvando ? "Salvando…" : "Salvar alterações"}
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
    </AppShell>
  );
}