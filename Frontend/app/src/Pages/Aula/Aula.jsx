import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import AssistantDock from "../../components/assistant/AssistantDock";
import ProgressBar from "../../components/ui/ProgressBar";
import { Icon } from "../../components/ui/Icon";
import { useSession } from "../../services/auth-client";
import { perguntarAoAssistente } from "../../services/assistente";
import CodeEditor from "./CodeEditor";
import "./Aula.css";

export default function Aula({ onNavigate, onBack, onAskAssistant }) {
  const navigate = useNavigate();
  const { trilhaId } = useParams();
  const idTrilhaAtual = trilhaId || 1;

  const { data: session, isPending } = useSession();
  const [usuarioBanco, setUsuarioBanco] = useState(null);
  const [stats, setStats] = useState({ vidas: 25 });
  const [aula, setAula] = useState(null);

  const [respostas, setRespostas] = useState([""]);
  const [saida, setSaida] = useState(null);
  const [resultado, setResultado] = useState(null);
  const [busy, setBusy] = useState(null);

  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";

  const carregarAula = useCallback(async () => {
    try {
      const [resUser, resAula] = await Promise.all([
        fetch(`${apiUrl}/api/usuario/me`, { credentials: "include" }),
        fetch(`${apiUrl}/api/trilhas/${idTrilhaAtual}/aula`, { credentials: "include" }),
      ]);

      if (resUser.ok) {
        const uData = await resUser.json();
        setUsuarioBanco(uData.usuarioBanco);
        if (uData.stats) setStats(uData.stats);
      }

      if (resAula.ok) {
        const aData = await resAula.json();
        if (aData.aula) {
          setAula(aData.aula);
          const totalLacunas = Math.max(1, aData.aula.codigo.join("\n").split("___").length - 1);
          setRespostas(Array(totalLacunas).fill(""));
          setSaida(null);
          setResultado(null);
        }
      }
    } catch (err) {
      console.error("Erro ao carregar aula do banco:", err);
    }
  }, [apiUrl, idTrilhaAtual]);

  useEffect(() => {
    if (!isPending && !session) {
      navigate("/login", { replace: true });
      return;
    }
    if (session) {
      carregarAula();
    }
  }, [isPending, session, navigate, carregarAula]);

  if (isPending || !session || !aula) return null;

  const userReal = {
    id: usuarioBanco?.ID_usuario || session.user.id,
    name: usuarioBanco?.nome || session.user.name || "Estudante",
    email: usuarioBanco?.email || session.user.email,
  };

  const mudar = (i, valor) => {
    setRespostas((r) => r.map((v, idx) => (idx === i ? valor : v)));
    setResultado(null);
  };

  const executar = async () => {
    setBusy("run");
    try {
      const res = await fetch(`${apiUrl}/api/exercicios/${aula.idExercicio}/responder`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ respostas, modo: "run" }),
      });
      const data = await res.json();
      setSaida({ texto: data.saida, erro: data.erro });
    } catch {
      setSaida({ texto: "Não foi possível executar o código agora.", erro: true });
    } finally {
      setBusy(null);
    }
  };

  const verificar = async () => {
    setBusy("check");
    try {
      const res = await fetch(`${apiUrl}/api/exercicios/${aula.idExercicio}/responder`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ respostas, modo: "check" }),
      });
      const data = await res.json();
      setResultado({ correto: data.correto, mensagem: data.mensagem });

      // Atualiza imediatamente o contador de vidas no topo da tela
      if (typeof data.vidas === "number") {
        setStats((prev) => ({ ...prev, vidas: data.vidas }));
      }

      // Se acertou, recarrega automaticamente a próxima aula da trilha após 1.5s
      if (data.correto) {
        setTimeout(() => {
          carregarAula();
        }, 1500);
      }
    } catch {
      setResultado({ correto: false, mensagem: "Não foi possível verificar agora. Tente novamente." });
    } finally {
      setBusy(null);
    }
  };

  const perguntarComContexto = (mensagem) => {
    if (onAskAssistant) return onAskAssistant(mensagem);
    return perguntarAoAssistente(mensagem, userReal.id, {
      titulo: aula.titulo,
      desafio: aula.desafio,
      codigo_atual: respostas,
    });
  };

  return (
    <AppShell active="trilha" user={userReal} stats={stats} onNavigate={onNavigate}>
      <div className="nt-content">
        <main className="nt-main">
          <button type="button" className="nt-back" onClick={onBack}>
            <Icon name="back" size={20} />Voltar para {aula.trilhaTitulo}
          </button>

          <section className="nt-card nt-aula__progress" aria-label="Progresso da aula">
            <div className="nt-aula__progress-text">
              <strong>Progresso da trilha: {aula.progresso}%</strong>
              <span>Aula {aula.numero} de {aula.total} • {aula.progresso}% concluído</span>
            </div>
            <ProgressBar value={aula.progresso} gradient label="Progresso da aula" />
          </section>

          <section className="nt-aula" aria-labelledby="aula-titulo">
            <div className="nt-aula__title">
              <h1 id="aula-titulo">Aula {aula.numero}: {aula.titulo}</h1>
              <span className="nt-chip nt-chip--on">{aula.tipo} • <b>+{aula.xp} XP</b></span>
            </div>
            <h2>Desafio: {aula.desafio}</h2>
            <p className="nt-aula__desc">{aula.descricao}</p>

            <CodeEditor linhas={aula.codigo} respostas={respostas} onChange={mudar} dicaInline={aula.dicaInline} />

            <div className="nt-console" role="region" aria-label="Console">
              <div className="nt-console__head"><Icon name="terminal" size={16} />Console / Saída</div>
              <pre className="nt-console__body" aria-live="polite">
{`Saída esperada:\n${aula.saidaEsperada.join("\n")}`}
                {saida && (
                  <span className={saida.erro ? "nt-console__err" : "nt-console__out"}>
                    {`\n\nSua saída:\n${saida.texto}`}
                  </span>
                )}
              </pre>
            </div>

            {resultado && (
              <p className={`nt-feedback nt-feedback--${resultado.correto ? "ok" : "erro"}`} role="status">
                {resultado.mensagem}
              </p>
            )}

            <div className="nt-aula__actions">
              <p className="nt-aula__tip">Dica: {aula.dica}</p>
              <button type="button" className="nt-btn nt-btn--ghost nt-btn--auto" onClick={executar} disabled={!!busy}>
                <Icon name="play" size={16} />{busy === "run" ? "Executando…" : "Executar Código"}
              </button>
              <button type="button" className="nt-btn nt-btn--auto" onClick={verificar} disabled={!!busy}>
                {busy === "check" ? "Verificando…" : "Verificar Resposta"}<Icon name="arrow" size={16} />
              </button>
            </div>
          </section>
        </main>

        <AssistantDock usuarioId={userReal.id} onAsk={perguntarComContexto} />
      </div>
    </AppShell>
  );
}