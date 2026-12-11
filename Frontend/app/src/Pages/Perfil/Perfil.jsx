import { useState } from "react";
import AppShell from "../../components/layout/AppShell";
import Avatar from "../../components/ui/Avatar";
import ProgressBar from "../../components/ui/ProgressBar";
import TrailIcon from "../../components/ui/TrailIcon";
import { Medal } from "../../components/ui/Illustrations";
import "./Perfil.css";

/* ---------- Dados de exemplo (troque pelos dados da sua API) ---------- */
const DEMO_USER = { id: 1, name: "Marina Silva" };
const DEMO_PERFIL = {
  cargo: "Estudante de Programação",
  desde: "Nov 2026",
  avatarUrl: "", // URL da foto; vazio = inicial do nome
  sequencia: 7,
  conquistas: 12,
  xp: 15420,
  trilhasIniciadas: 3,
};
// tone: purple | red | blue | orange — kind: "star" | "trophy"
const DEMO_DESTAQUES = [
  { id: 1, titulo: "Primeiros Passos", tipo: "Conquista", tone: "purple", kind: "star" },
  { id: 2, titulo: "Maratona de Código", tipo: "Progressiva", tone: "red", kind: "trophy" },
  { id: 3, titulo: "Mestre dos Laços", tipo: "Conquista", tone: "blue", kind: "star" },
  { id: 4, titulo: "Desafiante", tipo: "Especial", tone: "orange", kind: "star" },
];
// status: "ativa" | "concluida" — icone: "code" | "python" | "db" | "html"
const DEMO_TRILHAS = [
  { id: "logica", titulo: "Lógica de Programação", descricao: "Aprenda os fundamentos da lógica e resolva seus primeiros desafios.", progresso: 75, status: "ativa", icone: "code" },
  { id: "python", titulo: "Python Essencial", descricao: "Explore a linguagem Python e seus principais conceitos.", progresso: 100, status: "concluida", icone: "python" },
  { id: "html", titulo: "HTML & CSS", descricao: "Aprenda a estruturar e estilizar páginas web.", progresso: 100, status: "concluida", icone: "html" },
];

const ABAS = [
  { id: "ativa", label: "Minhas Trilhas Ativas" },
  { id: "concluida", label: "Trilhas Concluídas" },
];

/* ---------- Tela Perfil ---------- */
export default function Perfil({
  user = DEMO_USER,
  perfil = DEMO_PERFIL,
  destaques = DEMO_DESTAQUES,
  trilhas = DEMO_TRILHAS,
  stats = { vidas: 25 },
  onNavigate,    // (idDoMenu) => void
  onEditProfile, // () => void
}) {
  const [aba, setAba] = useState("concluida");
  const lista = trilhas.filter((t) => t.status === aba);
  const temAtivas = trilhas.some((t) => t.status === "ativa");

  const cards = [
    { icon: "🔥", valor: `${perfil.sequencia} dias`, label: "Sequência atual" },
    { icon: "🏆", valor: perfil.conquistas, label: "Conquistas" },
    { icon: "⭐", valor: perfil.xp.toLocaleString("pt-BR"), label: "Total de XP" },
    { valor: perfil.trilhasIniciadas, label: "Trilhas iniciadas" },
  ];

  return (
    <AppShell active="perfil" user={user} stats={stats} onNavigate={onNavigate}>
      <div className="nt-content">
        <main className="nt-main nt-perfil">
          <section className="nt-card nt-perfil__head">
            <Avatar name={user.name} src={perfil.avatarUrl} size={120} label={`Foto de ${user.name}`} />
            <div className="nt-perfil__id">
              <h1>{user.name}</h1>
              <p>{perfil.cargo}</p>
              <small>Membro desde {perfil.desde}</small>
            </div>
            <button type="button" className="nt-btn nt-btn--auto" onClick={onEditProfile}>Editar Perfil</button>
          </section>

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
            {destaques.map((c) => (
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
                <button key={a.id} type="button" role="tab" aria-selected={aba === a.id}
                  className="nt-utabs__tab" onClick={() => setAba(a.id)}>
                  {a.label}
                  {a.id === "ativa" && temAtivas && <i className="nt-dot" aria-label="há trilhas ativas" />}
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
