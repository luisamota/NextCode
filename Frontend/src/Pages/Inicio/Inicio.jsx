import AppShell from "../../components/layout/AppShell";
import PageHero from "../../components/ui/PageHero";
import ProgressRing from "../../components/ui/ProgressRing";
import RankingTable from "../../components/ranking/RankingTable";
import Robot from "../../components/ui/Robot";
import { Icon } from "../../components/ui/Icon";
import { HexBadgeArt, BookArt } from "../../components/ui/Illustrations";
import WeeklyChart from "./WeeklyChart";
import "./Inicio.css";

/* ---------- Dados de exemplo (troque pelos dados da sua API) ---------- */
const DEMO_USER = { id: 1, name: "Marina" };
const DEMO_STATS = { vidas: 25, conquistas: 12 };
const DEMO_SEMANA = {
  taxaAcerto: 75,
  variacao: 18, // % em relação à semana passada
  atual: [3500, 7000, 9000, 10500, 12000, 13000, 14000],
  anterior: [2500, 5500, 7500, 8500, 9500, 10500, 11500],
};
const DEMO_RANKING = {
  jogadores: [
    { nome: "TechMaster99", xp: 12450, avatar: "robot" },
    { nome: "SaraDev", xp: 11980, cor: "#7c3aed" },
    { nome: "KaioCode", xp: 11730, cor: "#2f9bf0" },
    { nome: "PlayerPro", xp: 10560, cor: "#4a9df0" },
    { nome: "CoderBR", xp: 10320, cor: "#f0a23a" },
  ],
  voce: { nome: "Marina", posicao: 12430, xp: 850 },
};

const ATALHOS = [
  { id: "trilha", icon: "play", texto: "Continuar sua trilha" },
  { id: "ranking", icon: "bars", texto: "Ver ranking" },
  { id: "conquistas", icon: "trophy", texto: "Ver conquistas" },
];

/* ---------- Tela Início ---------- */
export default function Inicio({
  user = DEMO_USER,
  stats = DEMO_STATS,
  semana = DEMO_SEMANA,
  ranking = DEMO_RANKING,
  onNavigate, // (idDoMenu) => void
}) {
  const nome = user.name.split(" ")[0];

  return (
    <AppShell active="inicio" user={user} stats={stats} onNavigate={onNavigate}
      subtitle="Que bom te ver por aqui! Continue aprendendo e evoluindo!">
      <div className="nt-content">
        <main className="nt-main">
          <PageHero title={`Bem-vinda de volta, ${nome}!`} subtitle="Continue sua jornada no NextCode e alcance novos desafios!"
            art={<Robot size={190} />} />

          <section className="nt-card nt-week" aria-labelledby="semana-titulo">
            <h2 id="semana-titulo" className="nt-card__title"><Icon name="trend" />Seu progresso da semana</h2>
            <div className="nt-week__grid">
              <ProgressRing value={semana.taxaAcerto} size={136} label="Taxa de acerto" />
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
            <RankingTable jogadores={ranking.jogadores} voce={ranking.voce} colunaXp="XP da Semana" />
          </section>
        </main>

        <aside className="nt-aside">
          <section className="nt-aside__card">
            <h2>Suas conquistas</h2>
            <HexBadgeArt size={170} />
            <h3>{stats.conquistas} conquistas</h3>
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
