import { useState } from "react";
import AppShell from "../../components/layout/AppShell";
import AssistantDock from "../../components/assistant/AssistantDock";
import ProgressBar from "../../components/ui/ProgressBar";
import { Icon } from "../../components/ui/Icon";
import CodeEditor from "./CodeEditor";
import "./Aula.css";

/* ---------- Dados de exemplo (troque pelos dados da sua API) ---------- */
const DEMO_USER = { id: 1, name: "Marina" };
const DEMO_STATS = { vidas: 25 };
const DEMO_AULA = {
  trilhaTitulo: "Lógica de Programação",
  numero: 2,
  total: 3,
  progresso: 60,
  titulo: "Laço de Repetição Para (For)",
  tipo: "Desafio Prático",
  xp: 50,
  desafio: "Imprima os números de 1 a 5 usando um laço 'for'",
  descricao: "Complete o código abaixo para que o laço percorra de 1 até 5 (inclusive) e exiba cada número no console.",
  // "___" marca cada lacuna que a pessoa precisa preencher
  codigo: ["# Complete o laço para contar de 1 a 5", "for i in range(___):", "    print(i)"],
  dicaInline: "insira o range",
  dica: "Lembre-se que o limite superior no range() não é incluído!",
  saidaEsperada: ["1", "2", "3", "4", "5"],
};

/* Troque pelas chamadas reais à sua API.
   onRun(respostas) → Promise<string> (a saída do código)
   onCheck(respostas) → Promise<{ correto: boolean, mensagem: string }> */
const demoRun = async (respostas) => {
  await new Promise((r) => setTimeout(r, 500));
  return respostas[0]?.replace(/\s/g, "") === "1,6" ? "1\n2\n3\n4\n5" : "Erro: confira os valores do range().";
};
const demoCheck = async (respostas) => {
  await new Promise((r) => setTimeout(r, 500));
  return respostas[0]?.replace(/\s/g, "") === "1,6"
    ? { correto: true, mensagem: "Resposta correta! Você ganhou +50 XP." }
    : { correto: false, mensagem: "Ainda não é isso. Revise os limites do range()." };
};

/* ---------- Tela Aula ---------- */
export default function Aula({
  user = DEMO_USER,
  stats = DEMO_STATS,
  aula = DEMO_AULA,
  onNavigate,       // (idDoMenu) => void
  onBack,           // () => void — voltar para a trilha
  onRun = demoRun,
  onCheck = demoCheck,
  onAskAssistant,   // (texto) => Promise<string> — padrão: services/assistente.js
}) {
  const totalLacunas = aula.codigo.join("\n").split("___").length - 1;
  const [respostas, setRespostas] = useState(() => Array(totalLacunas).fill(""));
  const [saida, setSaida] = useState(null);      // { texto, erro }
  const [resultado, setResultado] = useState(null); // { correto, mensagem }
  const [busy, setBusy] = useState(null);        // "run" | "check" | null

  const mudar = (i, valor) => {
    setRespostas((r) => r.map((v, idx) => (idx === i ? valor : v)));
    setResultado(null);
  };

  const executar = async () => {
    setBusy("run");
    try {
      const texto = await onRun(respostas);
      setSaida({ texto, erro: texto.startsWith("Erro") });
    } catch {
      setSaida({ texto: "Não foi possível executar o código agora.", erro: true });
    } finally {
      setBusy(null);
    }
  };

  const verificar = async () => {
    setBusy("check");
    try {
      setResultado(await onCheck(respostas));
    } catch {
      setResultado({ correto: false, mensagem: "Não foi possível verificar agora. Tente novamente." });
    } finally {
      setBusy(null);
    }
  };

  return (
    <AppShell active="trilha" user={user} stats={stats} onNavigate={onNavigate}>
      <div className="nt-content">
        <main className="nt-main">
          <button type="button" className="nt-back" onClick={onBack}>
            <Icon name="back" size={20} />Voltar para {aula.trilhaTitulo}
          </button>

          <section className="nt-card nt-aula__progress" aria-label="Progresso da aula">
            <div className="nt-aula__progress-text">
              <strong>Progresso da aula: {aula.progresso}%</strong>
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

        <AssistantDock usuarioId={user.id ?? 1} onAsk={onAskAssistant} />
      </div>
    </AppShell>
  );
}
