import { useState } from "react";
import AppShell from "../../components/layout/AppShell";
import PageHero from "../../components/ui/PageHero";
import ProgressRing from "../../components/ui/ProgressRing";
import RankingTable from "../../components/ranking/RankingTable";
import Robot from "../../components/ui/Robot";
import { Icon } from "../../components/ui/Icon";
import { TrophyArt } from "../../components/ui/Illustrations";
import "./Ranking.css";

/* ---------- Dados de exemplo (troque pelos dados da sua API) ---------- */
const DEMO_USER = { id: 1, name: "Marina" };
const DEMO_STATS = { vidas: 25, sequencia: 7, conquistas: 12, taxaAcerto: 75 };
const JOGADORES = [
  { nome: "TechMaster99", avatar: "robot" },
  { nome: "SaraDev", cor: "#7c3aed" },
  { nome: "KaioCode", cor: "#14a39a" },
  { nome: "PlayerPro", cor: "#2f7be0" },
  { nome: "CoderBR", cor: "#f0a23a" },
  { nome: "VictorDev", cor: "#7c3aed" },
  { nome: "StarLearner", cor: "#a24be0" },
];
const comXp = (xps) => JOGADORES.map((j, i) => ({ ...j, xp: xps[i] }));
const DEMO_RANKINGS = {
  geral: { jogadores: comXp([48750, 42300, 39870, 36210, 34950, 32720, 30540]), voce: { nome: "Marina", posicao: 12430, xp: 1250 } },
  semanal: { jogadores: comXp([12450, 11980, 11730, 10560, 10320, 9870, 9410]), voce: { nome: "Marina", posicao: 12430, xp: 850 } },
  mensal: { jogadores: comXp([21300, 20150, 19400, 17820, 16990, 15300, 14760]), voce: { nome: "Marina", posicao: 11980, xp: 2100 } },
};

const PERIODOS = [
  { id: "geral", label: "Geral", icon: "globe" },
  { id: "semanal", label: "Semanal", icon: "calendar" },
  { id: "mensal", label: "Mensal", icon: "calendar" },
];

/* ---------- Tela Ranking ---------- */
export default function Ranking({
  user = DEMO_USER,
  stats = DEMO_STATS,
  rankings = DEMO_RANKINGS, // { geral, semanal, mensal } — cada um: { jogadores, voce }
  onNavigate,               // (idDoMenu) => void
  onPeriodChange,           // (periodo) => void — use para buscar o ranking na API
}) {
  const [periodo, setPeriodo] = useState("geral");
  const atual = rankings[periodo];

  const escolher = (id) => {
    setPeriodo(id);
    onPeriodChange?.(id);
  };

  return (
    <AppShell active="ranking" user={user} stats={stats} onNavigate={onNavigate}
      subtitle="Veja como você se sai na comunidade NextCode!">
      <div className="nt-content">
        <main className="nt-main">
          <PageHero title="Ranking" subtitle="Veja sua posição e compare seu progresso com outros aprendizes!"
            art={<TrophyArt size={200} />} />

          <div className="nt-tabs" role="tablist" aria-label="Período do ranking">
            {PERIODOS.map((p) => (
              <button key={p.id} type="button" role="tab" className="nt-tabs__tab"
                aria-selected={periodo === p.id} onClick={() => escolher(p.id)}>
                <Icon name={p.icon} size={20} />{p.label}
              </button>
            ))}
          </div>

          <div className="nt-rstats">
            <div className="nt-rstat">
              <span className="nt-rstat__icon"><Icon name="users" size={28} /></span>
              <div><b>{atual.voce.posicao.toLocaleString("pt-BR")}°</b>Sua posição {periodo === "geral" ? "geral" : periodo === "semanal" ? "na semana" : "no mês"}</div>
            </div>
            <div className="nt-rstat">
              <span className="nt-rstat__icon"><Icon name="bars" size={28} /></span>
              <div><b>{atual.voce.xp.toLocaleString("pt-BR")} XP</b>Seu total de XP</div>
            </div>
            <div className="nt-rstat">
              <span className="nt-rstat__icon"><Icon name="star" size={28} /></span>
              <div><b>{stats.taxaAcerto}%</b>Taxa de acerto</div>
            </div>
          </div>

          <section className="nt-card" aria-label={`Ranking ${periodo}`}>
            <RankingTable jogadores={atual.jogadores} voce={atual.voce} />
          </section>
        </main>

        <aside className="nt-aside">
          <section className="nt-aside__card nt-aside__card--stats">
            <h2 className="nt-card__title"><Icon name="bars" size={24} />Suas estatísticas</h2>
            <ProgressRing value={stats.taxaAcerto} size={190} label="Taxa de acerto" />
            <div className="nt-aside__split">
              <div><b>🔥 {stats.sequencia} dias</b>Sequência</div>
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
