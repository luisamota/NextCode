import Avatar from "../ui/Avatar";
import Robot from "../ui/Robot";
import { useSession } from "../../services/auth-client";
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
  const { data: session } = useSession();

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
                <span className="nt-sr">Posição </span>
                {podio ? <span className={`nt-medal nt-medal--${podio}`}>{pos}</span> : pos}
              </span>
              <span className="nt-rank__player"><PlayerAvatar jogador={j} /><span className="nt-rank__name">{j.nome}</span></span>
              <span className="nt-rank__xp">
                {fmt(j.xp)} XP{podio && <span aria-hidden="true"> 🔥</span>}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="nt-rank__row nt-rank__row--you">
        <span className="nt-rank__pos nt-rank__pos--you">{fmt(voce.posicao)}°</span>
        <span className="nt-rank__player"><Avatar size={38} name={voce.nome ?? nomeVoce} src={session?.user?.image} />
          <span className="nt-rank__name">{nomeVoce}{voce.nome && ` (${voce.nome.split(" ")[0]})`}</span>
        </span>
        <span className="nt-rank__xp">{fmt(voce.xp)} XP</span>
      </div>
    </div>
  );
}
