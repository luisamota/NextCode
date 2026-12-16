import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import Avatar from "../../components/ui/Avatar";
import ProgressBar from "../../components/ui/ProgressBar";
import TrailIcon from "../../components/ui/TrailIcon";
import { Medal } from "../../components/ui/Illustrations";
import { useSession } from "../../services/auth-client";
import "./Perfil.css";

const DEMO_DESTAQUES = [
  { id: 1, titulo: "Primeiros Passos", tipo: "Conquista", tone: "purple", kind: "star" },
  { id: 2, titulo: "Maratona de Código", tipo: "Progressiva", tone: "red", kind: "trophy" },
  { id: 3, titulo: "Mestre dos Laços", tipo: "Conquista", tone: "blue", kind: "star" },
  { id: 4, titulo: "Desafiante", tipo: "Especial", tone: "orange", kind: "star" },
];

const ABAS = [
  { id: "andamento", label: "Minhas Trilhas Ativas" },
  { id: "concluida", label: "Trilhas Concluídas" },
];

function formatarDataMembro(dataISO) {
  if (!dataISO) return "Dez 2026";
  const data = new Date(dataISO);
  if (Number.isNaN(data.getTime())) return "Dez 2026";
  const mes = data.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");
  const mesCapitalizado = mes.charAt(0).toUpperCase() + mes.slice(1);
  return `${mesCapitalizado} ${data.getFullYear()}`;
}

export default function Perfil({ destaques = DEMO_DESTAQUES, onNavigate }) {
  const navigate = useNavigate();
  const { data: session, isPending } = useSession();

  const [usuarioBanco, setUsuarioBanco] = useState(null);
  const [stats, setStats] = useState({
    vidas: 25,
    sequencia: 1,
    conquistas: 1,
    xp: 0,
    trilhasIniciadas: 1,
  });
  const [trilhas, setTrilhas] = useState([]);
  const [aba, setAba] = useState("andamento");

  // Estados do modal de edição de perfil
  const [editando, setEditando] = useState(false);
  const [novoNome, setNovoNome] = useState("");
  const [salvando, setSalvando] = useState(false);

  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";

  useEffect(() => {
    if (!isPending && !session) {
      navigate("/login", { replace: true });
      return;
    }

    if (session) {
      Promise.all([
        fetch(`${apiUrl}/api/usuario/me`, { credentials: "include" }),
        fetch(`${apiUrl}/api/trilhas`, { credentials: "include" }),
      ])
        .then(async ([resUser, resTrilhas]) => {
          if (resUser.ok) {
            const dataU = await resUser.json();
            if (dataU.usuarioBanco) {
              setUsuarioBanco(dataU.usuarioBanco);
              setNovoNome(dataU.usuarioBanco.nome);
            }
            if (dataU.stats) setStats(dataU.stats);
          }
          if (resTrilhas.ok) {
            const dataT = await resTrilhas.json();
            setTrilhas(dataT.trilhas || []);
          }
        })
        .catch((err) => console.error("Erro ao carregar perfil do banco:", err));
    }
  }, [isPending, session, navigate, apiUrl]);

  if (isPending || !session) return null;

  const userReal = {
    id: usuarioBanco?.ID_usuario || session.user.id,
    name: usuarioBanco?.nome || session.user.name || "Estudante",
    email: usuarioBanco?.email || session.user.email,
  };

  const handleSalvarPerfil = async (e) => {
    e.preventDefault();
    if (!novoNome.trim() || salvando) return;
    setSalvando(true);
    try {
      const res = await fetch(`${apiUrl}/api/usuario/perfil`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ nome: novoNome.trim() }),
      });
      if (res.ok) {
        setUsuarioBanco((prev) => ({ ...(prev || {}), nome: novoNome.trim() }));
        setEditando(false);
      }
    } catch (err) {
      console.error("Erro ao salvar perfil:", err);
    } finally {
      setSalvando(false);
    }
  };

  const membroDesde = formatarDataMembro(usuarioBanco?.data_cadastro || session.user.createdAt);
  const fotoAvatar = session.user.image || "";

  const trilhasDoAluno = trilhas.filter((t) => t.status === "andamento" || t.status === "concluida");
  const lista = trilhasDoAluno.filter((t) => t.status === aba);
  const temAtivas = trilhasDoAluno.some((t) => t.status === "andamento");

  const cards = [
    { icon: "🔥", valor: `${stats.sequencia} ${stats.sequencia === 1 ? "dia" : "dias"}`, label: "Sequência atual" },
    { icon: "🏆", valor: stats.conquistas, label: "Conquistas" },
    { icon: "⭐", valor: (stats.xp || 0).toLocaleString("pt-BR"), label: "Total de XP" },
    { valor: stats.trilhasIniciadas || trilhasDoAluno.length, label: "Trilhas iniciadas" },
  ];

  return (
    <AppShell active="perfil" user={userReal} stats={stats} onNavigate={onNavigate}>
      <div className="nt-content">
        <main className="nt-main nt-perfil">
          <section className="nt-card nt-perfil__head">
            <Avatar name={userReal.name} src={fotoAvatar} size={120} label={`Foto de ${userReal.name}`} />
            <div className="nt-perfil__id">
              <h1>{userReal.name}</h1>
              <p>{userReal.email}</p>
              <small>Membro desde {membroDesde}</small>
            </div>
            <button
              type="button"
              className="nt-btn nt-btn--auto"
              onClick={() => {
                setNovoNome(userReal.name);
                setEditando((v) => !v);
              }}
            >
              {editando ? "Cancelar" : "Editar Perfil"}
            </button>
          </section>

          {editando && (
            <form onSubmit={handleSalvarPerfil} className="nt-card" style={{ display: "flex", gap: "12px", alignItems: "center", marginTop: "14px" }}>
              <input
                type="text"
                value={novoNome}
                onChange={(e) => setNovoNome(e.target.value)}
                placeholder="Seu nome completo"
                required
                style={{ flex: 1, padding: "10px 14px", borderRadius: "10px", border: "1px solid #cbd5e1" }}
              />
              <button type="submit" className="nt-btn nt-btn--auto" disabled={salvando}>
                {salvando ? "Salvando…" : "Salvar Nome"}
              </button>
            </form>
          )}

          <h2 className="nt-perfil__h">Estatísticas</h2>
          <div className="nt-pstats">
            {cards.map((s) => (
              <div key={s.label} className="nt-pstat">
                <b>{s.icon && <span aria-hidden="true">{s.icon} </span>}{s.valor}</b>
                {s.label}
              </div>
            ))}
          </div>

          <h2 className="nt-perfil__h">Conquistas em destaque</h2>
          <ul className="nt-achv">
            {destaques.slice(0, Math.max(1, stats.conquistas)).map((c) => (
              <li key={c.id}>
                <Medal tone={c.tone} kind={c.kind} size={76} />
                <div><strong>{c.titulo}</strong><span>{c.tipo}</span></div>
              </li>
            ))}
          </ul>

          <div className="nt-perfil__tabs">
            <h2 className="nt-perfil__h">Trilhas</h2>
            <div role="tablist" aria-label="Filtro de trilhas" className="nt-utabs">
              {ABAS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  role="tab"
                  aria-selected={aba === a.id}
                  className="nt-utabs__tab"
                  onClick={() => setAba(a.id)}
                >
                  {a.label}
                  {a.id === "andamento" && temAtivas && <i className="nt-dot" aria-label="há trilhas ativas" />}
                </button>
              ))}
            </div>
          </div>

          <div className="nt-ptrails">
            {lista.map((t) => (
              <article key={t.id} className={`nt-ptrail${t.status === "concluida" ? " nt-ptrail--done" : ""}`}>
                <div className="nt-trail__icon"><TrailIcon type={t.icone} /></div>
                <div className="nt-ptrail__body">
                  <div className="nt-ptrail__top">
                    <h3>{t.titulo}</h3>
                    <span className={`nt-tag${t.status === "concluida" ? " nt-tag--done" : ""}`}>
                      {t.status === "concluida" ? "Concluído" : "Em andamento"}
                    </span>
                  </div>
                  <p>{t.descricao}</p>
                  <div className="nt-bar-row"><ProgressBar value={t.progresso} /><b>{t.progresso}%</b></div>
                </div>
              </article>
            ))}
            {!lista.length && <p className="nt-empty">Nenhuma trilha nesta aba ainda.</p>}
          </div>
        </main>
      </div>
    </AppShell>
  );
}