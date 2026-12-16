import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import AssistantDock from "../../components/assistant/AssistantDock";
import PageHero from "../../components/ui/PageHero";
import ProgressRing from "../../components/ui/ProgressRing";
import ProgressBar from "../../components/ui/ProgressBar";
import Robot from "../../components/ui/Robot";
import TrailCard from "./TrailCard";
import { useSession } from "../../services/auth-client";
import { perguntarAoAssistente } from "../../services/assistente";
import "./MinhaTrilha.css";

export default function MinhaTrilha({ onNavigate, onContinue, onAskAssistant }) {
  const navigate = useNavigate();
  const { data: session, isPending } = useSession();
  const [usuarioBanco, setUsuarioBanco] = useState(null);
  const [stats, setStats] = useState({ progresso: 0, sequencia: 1, conquistas: 1, vidas: 25 });
  const [trilhas, setTrilhas] = useState([]);
  const [filtro, setFiltro] = useState("todas");
  const [trilhaDetalhes, setTrilhaDetalhes] = useState(null);

  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";

  const carregarDados = useCallback(async () => {
    try {
      const [resDash, resTrilhas] = await Promise.all([
        fetch(`${apiUrl}/api/dashboard`, { credentials: "include" }),
        fetch(`${apiUrl}/api/trilhas`, { credentials: "include" }),
      ]);

      if (resDash.ok) {
        const dash = await resDash.json();
        setUsuarioBanco(dash.usuario);
        setStats(dash.stats);
      }
      if (resTrilhas.ok) {
        const dataT = await resTrilhas.json();
        setTrilhas(dataT.trilhas || []);
      }
    } catch (err) {
      console.error("Erro ao carregar trilhas do banco:", err);
    }
  }, [apiUrl]);

  useEffect(() => {
    if (!isPending && !session) {
      navigate("/login", { replace: true });
      return;
    }
    if (session) {
      carregarDados();
    }
  }, [isPending, session, navigate, carregarDados]);

  if (isPending || !session) return null;

  const userReal = {
    id: usuarioBanco?.ID_usuario || session.user.id,
    name: usuarioBanco?.nome || session.user.name || "Estudante",
    email: usuarioBanco?.email || session.user.email,
  };

  // Só libera manualmente se quiser, mas agora o desbloqueio principal ocorre ao concluir a trilha anterior
  const handleUnlock = async (trilha) => {
    alert(`A trilha "${trilha.titulo}" está bloqueada. Conclua a trilha anterior para liberá-la!`);
  };

  // Abre modal informativo sem desbloquear e sem ir para /aula
  const handleDetails = (trilha) => {
    setTrilhaDetalhes(trilha);
  };

  // Só entra na aula se a trilha não estiver bloqueada
  const handleContinueSeguro = (trilha) => {
    if (trilha.status === "bloqueada") {
      handleUnlock(trilha);
      return;
    }
    onContinue?.(trilha);
  };

  const lista = trilhas.filter((t) => filtro === "todas" || t.status === filtro);

  const perguntarNaTrilha = (mensagem) => {
    if (onAskAssistant) return onAskAssistant(mensagem);
    const resumo = trilhas.map((t) => `${t.titulo}: ${t.progresso}% (${t.status})`).join(", ");
    return perguntarAoAssistente(mensagem, userReal.id, {
      titulo: "Minhas Trilhas",
      desafio: `Progresso atual do aluno: ${resumo}`,
      codigo_atual: [],
    });
  };

  return (
    <AppShell active="trilha" user={userReal} stats={stats} onNavigate={onNavigate}>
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
                <option value="concluida">Concluídas</option>
                <option value="bloqueada">Bloqueadas</option>
              </select>
            </label>
          </div>

          {lista.map((t) => (
            <TrailCard
              key={t.id}
              trilha={t}
              onContinue={handleContinueSeguro}
              onUnlock={handleUnlock}
              onDetails={handleDetails}
            />
          ))}
          {!lista.length && <p className="nt-empty">Nenhuma trilha nesta categoria.</p>}

          {trilhaDetalhes && (
            <div
              role="dialog"
              aria-modal="true"
              style={{
                position: "fixed",
                inset: 0,
                backgroundColor: "rgba(0, 0, 0, 0.65)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1000,
                padding: "16px",
              }}
              onClick={() => setTrilhaDetalhes(null)}
            >
              <div
                className="nt-card"
                style={{ maxWidth: "440px", width: "100%", padding: "24px" }}
                onClick={(e) => e.stopPropagation()}
              >
                <h2 style={{ marginTop: 0 }}>{trilhaDetalhes.titulo}</h2>
                <p>{trilhaDetalhes.descricao}</p>
                <p>
                  <strong>Status:</strong>{" "}
                  {trilhaDetalhes.status === "concluida"
                    ? "Concluída (100%)"
                    : trilhaDetalhes.status === "bloqueada"
                    ? "Bloqueada — conclua a trilha anterior para liberar"
                    : "Em andamento"}
                </p>
                <p>
                  <strong>Progresso:</strong> {trilhaDetalhes.conteudosFeitos || 0} de{" "}
                  {trilhaDetalhes.totalConteudos || 0} aulas ({trilhaDetalhes.progresso}%)
                </p>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "16px" }}>
                  <button
                    type="button"
                    className="nt-btn nt-btn--ghost nt-btn--auto"
                    onClick={() => setTrilhaDetalhes(null)}
                  >
                    Fechar
                  </button>
                  {trilhaDetalhes.status !== "bloqueada" && (
                    <button
                      type="button"
                      className="nt-btn nt-btn--auto"
                      onClick={() => {
                        const selecionada = trilhaDetalhes;
                        setTrilhaDetalhes(null);
                        handleContinueSeguro(selecionada);
                      }}
                    >
                      {trilhaDetalhes.status === "concluida" ? "Revisar" : "Continuar"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>

        <AssistantDock usuarioId={userReal.id} onAsk={perguntarNaTrilha} />
      </div>
    </AppShell>
  );
}