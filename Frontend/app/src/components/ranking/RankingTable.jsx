import Avatar from "../ui/Avatar";
import Robot from "../ui/Robot";
import "./RankingTable.css";

const fmt = (n) => n.toLocaleString("pt-BR");
const PODIO = { 1: "gold", 2: "silver", 3: "bronze" };

function PlayerAvatar({ jogador }) {
  if (jogador.avatar === "robot")
    return <Avatar size={38} color="#140c3a" label={jogador.nome}><Robot size={30} /></Avatar>;
  return <Avatar size={38} name={jogador.nome} color={jogador.cor} />;
}

/* jogadores: [{ nome, xp, cor?, avatar?: "robot" }] já ordenados (1º, 2º, 3º…)
   voce: { posicao, xp, nome? } — linha fixa no final */
export default function RankingTable({ jogadores, voce, colunaXp = "XP", nomeVoce = "Você" }) {
  return (
    <div className="nt-rank">
      <div className="nt-rank__head" aria-hidden="true">
        <span>Posição</span><span>Jogador</span><span>{colunaXp}</span>
      </div>

      <ol className="nt-rank__list">
        {jogadores.map((j, i) => {
          const pos = i + 1;
          const podio = PODIO[pos];
          return (
            <li key={j.nome} className={`nt-rank__row${podio ? ` nt-rank__row--${podio}` : ""}`}>
              <span className="nt-rank__pos">
                {podio ? <span className={`nt-medal nt-medal--${podio}`}>{pos}</span> : pos}
              </span>
              <span className="nt-rank__player"><PlayerAvatar jogador={j} />{j.nome}</span>
              <span className="nt-rank__xp">
                {fmt(j.xp)} XP{podio && <span aria-hidden="true"> 🔥</span>}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="nt-rank__row nt-rank__row--you">
        <span className="nt-rank__pos nt-rank__pos--you">{fmt(voce.posicao)}°</span>
        <span className="nt-rank__player"><Avatar size={38} name={voce.nome ?? nomeVoce} />{nomeVoce} ({voce.nome})</span>
        <span className="nt-rank__xp">{fmt(voce.xp)} XP</span>
      </div>
    </div>
  );
}
