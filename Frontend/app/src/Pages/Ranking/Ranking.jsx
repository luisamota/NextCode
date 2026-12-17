import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import PageHero from "../../components/ui/PageHero";
import ProgressRing from "../../components/ui/ProgressRing";
import RankingTable from "../../components/ranking/RankingTable";
import Robot from "../../components/ui/Robot";
import { Icon } from "../../components/ui/Icon";
import { TrophyArt } from "../../components/ui/Illustrations";
import { useSession } from "../../services/auth-client";
import { teclasDasAbas } from "../../components/ui/abas";
import "./Ranking.css";

const PERIODOS = [
  { id: "geral", label: "Geral", icon: "globe" },
  { id: "semanal", label: "Semanal", icon: "calendar" },
  { id: "mensal", label: "Mensal", icon: "calendar" },
];

/* ---------- Tela Ranking ---------- */
export default function Ranking({ onNavigate, onPeriodChange }) {
  const navigate = useNavigate();
  const { data: session, isPending } = useSession();

  const [usuarioBanco, setUsuarioBanco] = useState(null);
  const [stats, setStats] = useState({ vidas: 25, sequencia: 1, conquistas: 1, taxaAcerto: 100, xp: 0 });
  const [rankingReal, setRankingReal] = useState({
    jogadores: [],
    voce: { nome: "Você", posicao: 1, xp: 0 },
  });
  const [periodo, setPeriodo] = useState("geral");

  useEffect(() => {
    if (!isPending && !session) {
      navigate("/login", { replace: true });
      return;
    }

    if (session) {
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";
      fetch(`${apiUrl}/api/dashboard`, { credentials: "include" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) {
            if (data.usuario) setUsuarioBanco(data.usuario);
            if (data.stats) setStats(data.stats);
            if (data.ranking) setRankingReal(data.ranking);
          }
        })
        .catch((err) => console.error("Erro ao carregar ranking do banco:", err));
    }
  }, [isPending, session, navigate]);

  if (isPending || !session) return null;

  const userReal = {
    id: usuarioBanco?.ID_usuario || session.user.id,
    name: usuarioBanco?.nome || session.user.name || "Estudante",
    email: usuarioBanco?.email || session.user.email,
  };

  // Garante keys únicas no RankingTable mesmo se houver usuários com o mesmo nome no banco
  const nomesVistos = new Map();
  const jogadoresSemDuplicados = rankingReal.jogadores.map((j) => {
    const count = nomesVistos.get(j.nome) || 0;
    nomesVistos.set(j.nome, count + 1);
    return {
      ...j,
      nome: count > 0 ? `${j.nome}${"\u200B".repeat(count)}` : j.nome,
    };
  });

  const atual = {
    jogadores: jogadoresSemDuplicados,
    voce: {
      ...rankingReal.voce,
      nome: userReal.name,
    },
  };

  const escolher = (id) => {
    setPeriodo(id);
    onPeriodChange?.(id);
  };

  return (
    <AppShell
      active="ranking"
      user={userReal}
      stats={stats}
      onNavigate={onNavigate}
      subtitle="Veja como você se sai na comunidade NextCode!"
    >
      <div className="nt-content">
        <main className="nt-main">
          <PageHero
            title="Ranking"
            subtitle="Veja sua posição e compare seu progresso com outros aprendizes!"
            art={<TrophyArt size={200} />}
          />

          <div className="nt-tabs" role="tablist" onKeyDown={teclasDasAbas} aria-label="Período do ranking">
            {PERIODOS.map((p) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                className="nt-tabs__tab"
                aria-selected={periodo === p.id}
                onClick={() => escolher(p.id)}
              >
                <Icon name={p.icon} size={20} />
                {p.label}
              </button>
            ))}
          </div>

          <div className="nt-rstats">
            <div className="nt-rstat">
              <span className="nt-rstat__icon"><Icon name="users" size={28} /></span>
              <div>
                <b>{atual.voce.posicao.toLocaleString("pt-BR")}°</b>
                Sua posição {periodo === "geral" ? "geral" : periodo === "semanal" ? "na semana" : "no mês"}
              </div>
            </div>
            <div className="nt-rstat">
              <span className="nt-rstat__icon"><Icon name="bars" size={28} /></span>
              <div>
                <b>{atual.voce.xp.toLocaleString("pt-BR")} XP</b>
                Seu total de XP
              </div>
            </div>
            <div className="nt-rstat">
              <span className="nt-rstat__icon"><Icon name="star" size={28} /></span>
              <div>
                <b>{stats.taxaAcerto ?? 100}%</b>
                Taxa de acerto
              </div>
            </div>
          </div>

          <section className="nt-card" aria-label={`Ranking ${periodo}`}>
            <RankingTable jogadores={atual.jogadores} voce={atual.voce} />
          </section>
        </main>

        <aside className="nt-aside">
          <section className="nt-aside__card nt-aside__card--stats">
            <h2 className="nt-card__title"><Icon name="bars" size={24} />Suas estatísticas</h2>
            <ProgressRing value={stats.taxaAcerto ?? 100} size={190} label="Taxa de acerto" />
            <div className="nt-aside__split">
              <div><b>🔥 {stats.sequencia} {stats.sequencia === 1 ? "dia" : "dias"}</b>Sequência</div>
              <div><b>🏆 {stats.conquistas}</b>Conquistas</div>
            </div>
          </section>

          <section className="nt-aside__card">
            <Robot size={150} />
            <h3>Continue evoluindo!</h3>
            <p>Você está indo muito bem no NextCode!</p>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}