import { Icon } from "../../components/ui/Icon";
import ProgressBar from "../../components/ui/ProgressBar";
import TrailIcon from "../../components/ui/TrailIcon";

export default function TrailCard({ trilha: t, onContinue, onUnlock, onDetails }) {
  const bloqueada = t.status === "bloqueada";
  const concluida = t.status === "concluida" || t.progresso >= 100;

  return (
    <article className={`nt-trail${bloqueada ? "" : " nt-trail--active"}`}>
      <div className="nt-trail__icon"><TrailIcon type={t.icone} /></div>
      <div className="nt-trail__body">
        <span
          className={`nt-chip${bloqueada ? "" : " nt-chip--on"}`}
          style={
            concluida
              ? {
                  backgroundColor: "rgba(16, 185, 129, 0.16)",
                  color: "#10b981",
                  border: "1px solid rgba(16, 185, 129, 0.35)",
                }
              : undefined
          }
        >
          {bloqueada && <Icon name="lock" size={12} />}
          {bloqueada ? "Bloqueada" : concluida ? "Concluída" : "Em andamento"}
        </span>
        <h3>{t.titulo}</h3>
        <p>{t.descricao}</p>
        <div className="nt-bar-row"><ProgressBar value={t.progresso} /><b>{t.progresso}%</b></div>
      </div>
      <div className="nt-trail__actions">
        {bloqueada ? (
          <button type="button" className="nt-btn nt-btn--ghost" onClick={() => onUnlock?.(t)}>
            <Icon name="lock" size={16} />Bloqueada
          </button>
        ) : concluida ? (
          <button
            type="button"
            className="nt-btn nt-btn--ghost"
            style={{ borderColor: "#10b981", color: "#10b981" }}
            onClick={() => onContinue?.(t)}
          >
            ✓ Concluída • Revisar
          </button>
        ) : (
          <button type="button" className="nt-btn" onClick={() => onContinue?.(t)}>
            <Icon name="play" size={16} />Continuar
          </button>
        )}
        <button type="button" className="nt-link" onClick={() => onDetails?.(t)}>
          Ver detalhes <Icon name="arrow" size={14} />
        </button>
      </div>
    </article>
  );
}