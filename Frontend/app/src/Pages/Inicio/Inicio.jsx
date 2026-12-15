import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import PageHero from "../../components/ui/PageHero";
import ProgressRing from "../../components/ui/ProgressRing";
import RankingTable from "../../components/ranking/RankingTable";
import Robot from "../../components/ui/Robot";
import { Icon } from "../../components/ui/Icon";
import { HexBadgeArt, BookArt } from "../../components/ui/Illustrations";
import { useSession } from "../../services/auth-client";
import WeeklyChart from "./WeeklyChart";
import "./Inicio.css";

const DEMO_SEMANA = {
  variacao: 18,
  atual: [3500, 7000, 9000, 10500, 12000, 13000, 14000],
  anterior: [2500, 5500, 7500, 8500, 9500, 10500, 11500],
};

const ATALHOS = [
  { id: "trilha", icon: "play", texto: "Continuar sua trilha" },
  { id: "ranking", icon: "bars", texto: "Ver ranking" },
  { id: "conquistas", icon: "trophy", texto: "Ver conquistas" },
];

/* ---------- Tela Início ---------- */
export default function Inicio({ semana = DEMO_SEMANA, onNavigate }) {
  const navigate = useNavigate();
  const { data: session, isPending } = useSession();

  const [usuarioBanco, setUsuarioBanco] = useState(null);
  const [stats, setStats] = useState({ vidas: 25, conquistas: 1, taxaAcerto: 100, xp: 0 });
  const [ranking, setRanking] = useState({
    jogadores: [],
    voce: { nome: "Você", posicao: 1, xp: 0 },
  });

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
            if (data.ranking) setRanking(data.ranking);
          }
        })
        .catch((err) => console.error("Erro ao carregar dashboard no início:", err));
    }
  }, [isPending, session, navigate]);

  if (isPending || !session) return null;

  const userReal = {
    id: usuarioBanco?.ID_usuario || session.user.id,
    name: usuarioBanco?.nome || session.user.name || "Estudante",
    email: usuarioBanco?.email || session.user.email,
  };

  const primeiroNome = userReal.name.split(" ")[0];

  const rankingReal = {
    jogadores: ranking.jogadores,
    voce: {
      ...ranking.voce,
      nome: userReal.name,
    },
  };

  const taxaAcertoReal = stats.taxaAcerto ?? 100;

  return (
    <AppShell
      active="inicio"
      user={userReal}
      stats={stats}
      onNavigate={onNavigate}
      subtitle="Que bom te ver por aqui! Continue aprendendo e evoluindo!"
    >
      <div className="nt-content">
        <main className="nt-main">
          <PageHero
            title={`Boas-vindas de volta, ${primeiroNome}!`}
            subtitle="Continue sua jornada no NextCode e alcance novos desafios!"
            art={<Robot size={190} />}
          />

          <section className="nt-card nt-week" aria-labelledby="semana-titulo">
            <h2 id="semana-titulo" className="nt-card__title"><Icon name="trend" />Seu progresso da semana</h2>
            <div className="nt-week__grid">
              <ProgressRing value={taxaAcertoReal} size={136} label="Taxa de acerto" />
              <div className="nt-week__delta">
                <b>↑ +{semana.variacao}%</b>
                <span>em relação à semana passada</span>
              </div>
              <div className="nt-week__chart">
                <ul className="nt-legend">
                  <li><i className="nt-legend__dot nt-legend__dot--now" />Esta semana</li>
                  <li><i className="nt-legend__dot nt-legend__dot--prev" />Semana passada</li>
                </ul>
                <WeeklyChart atual={semana.atual} anterior={semana.anterior} />
              </div>
            </div>
          </section>

          <div className="nt-quick">
            {ATALHOS.map((a) => (
              <button key={a.id} type="button" className="nt-quick__btn" onClick={() => onNavigate?.(a.id)}>
                <Icon name={a.icon} size={30} />
                <span>{a.texto}</span>
                <Icon name="chevron" size={18} />
              </button>
            ))}
          </div>

          <section className="nt-card" aria-labelledby="rank-titulo">
            <div className="nt-card__bar">
              <h2 id="rank-titulo" className="nt-card__title"><Icon name="crown" size={24} />Ranking semanal</h2>
              <button type="button" className="nt-pill-link" onClick={() => onNavigate?.("ranking")}>
                Ver ranking completo <Icon name="arrow" size={14} />
              </button>
            </div>
            <RankingTable jogadores={rankingReal.jogadores} voce={rankingReal.voce} colunaXp="XP Total" />
          </section>
        </main>

        <aside className="nt-aside">
          <section className="nt-aside__card">
            <h2>Suas conquistas</h2>
            <HexBadgeArt size={170} />
            <h3>{stats.conquistas} {stats.conquistas === 1 ? "conquista" : "conquistas"}</h3>
            <p>Você está indo muito bem!</p>
            <button type="button" className="nt-btn nt-btn--outline nt-btn--pill" onClick={() => onNavigate?.("conquistas")}>
              Ver todas <Icon name="arrow" size={16} />
            </button>
          </section>

          <section className="nt-aside__card">
            <BookArt size={160} />
            <h3>Desafie-se ainda mais!</h3>
            <p>Explore novos conteúdos e evolua no seu ritmo.</p>
            <button type="button" className="nt-btn nt-btn--pill" onClick={() => onNavigate?.("trilha")}>
              Ir para a trilha <Icon name="arrow" size={16} />
            </button>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}