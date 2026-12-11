import { useState } from "react";
import AppShell from "../../components/layout/AppShell";
import AssistantDock from "../../components/assistant/AssistantDock";
import PageHero from "../../components/ui/PageHero";
import ProgressRing from "../../components/ui/ProgressRing";
import ProgressBar from "../../components/ui/ProgressBar";
import Robot from "../../components/ui/Robot";
import TrailCard from "./TrailCard";
import "./MinhaTrilha.css";

/* ---------- Dados de exemplo (troque pelos dados da sua API) ---------- */
const DEMO_USER = { id: 1, name: "Marina" };
const DEMO_STATS = { progresso: 32, sequencia: 7, conquistas: 12, vidas: 25 };
// status: "andamento" | "bloqueada" — icone: "code" | "python" | "db" | "html"
const DEMO_TRILHAS = [
  { id: "logica", titulo: "Lógica de Programação", descricao: "Aprenda os fundamentos da lógica e resolva seus primeiros desafios.", progresso: 75, status: "andamento", icone: "code" },
  { id: "python", titulo: "Python Essencial", descricao: "Explore a linguagem Python e seus principais conceitos.", progresso: 0, status: "bloqueada", icone: "python" },
  { id: "bd", titulo: "Banco de Dados", descricao: "Aprenda a trabalhar com bancos de dados e SQL.", progresso: 0, status: "bloqueada", icone: "db" },
];

/* ---------- Tela Minha trilha ---------- */
export default function MinhaTrilha({
  user = DEMO_USER,
  stats = DEMO_STATS,
  trilhas = DEMO_TRILHAS,
  onNavigate,       // (idDoMenu) => void
  onContinue,       // (trilha) => void
  onUnlock,         // (trilha) => void
  onDetails,        // (trilha) => void
  onAskAssistant,   // (texto) => Promise<string> — padrão: services/assistente.js
}) {
  const [filtro, setFiltro] = useState("todas");
  const lista = trilhas.filter((t) => filtro === "todas" || t.status === filtro);

  return (
    <AppShell active="trilha" user={user} stats={stats} onNavigate={onNavigate}>
      <div className="nt-content">
        <main className="nt-main">
          <PageHero title="Minha trilha" subtitle="Seu progresso no aprendizado de programação!" art={<Robot size={190} />} />

          <section className="nt-progress" aria-label="Seu progresso">
            <ProgressRing value={stats.progresso} ariaLabel={`Progresso geral: ${stats.progresso}%`} />
            <div className="nt-progress__bar">
              Seu progresso geral
              <div className="nt-bar-row"><ProgressBar value={stats.progresso} /><b>{stats.progresso}%</b></div>
            </div>
            <div className="nt-stat"><b>🔥 {stats.sequencia} dias</b>Sequência</div>
            <div className="nt-stat"><b>🏆 {stats.conquistas}</b>Conquistas</div>
          </section>

          <div className="nt-trails__head">
            <div>
              <h2>Suas trilhas</h2>
              <p>Escolha uma trilha para continuar aprendendo</p>
            </div>
            <label className="nt-select">
              <span className="nt-sr">Filtrar trilhas</span>
              <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
                <option value="todas">Todas as trilhas</option>
                <option value="andamento">Em andamento</option>
                <option value="bloqueada">Bloqueadas</option>
              </select>
            </label>
          </div>

          {lista.map((t) => (
            <TrailCard key={t.id} trilha={t} onContinue={onContinue} onUnlock={onUnlock} onDetails={onDetails} />
          ))}
          {!lista.length && <p className="nt-empty">Nenhuma trilha nesta categoria.</p>}
        </main>

        <AssistantDock usuarioId={user.id ?? 1} onAsk={onAskAssistant} />
      </div>
    </AppShell>
  );
}
