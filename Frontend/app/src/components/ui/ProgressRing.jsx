import { useId } from "react";

/* Anel de progresso. `label` (opcional) aparece abaixo da porcentagem. */
export default function ProgressRing({ value, size = 100, label, ariaLabel }) {
  const gid = `ring${useId().replace(/:/g, "")}`;
  const r = 44;
  const c = 2 * Math.PI * r;
  return (
    <div className="nt-ring" role="img" aria-label={ariaLabel ?? `${label ?? "Progresso"}: ${value}%`}
      style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size}>
        <defs>
          <linearGradient id={gid} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#7c3aed" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={r} fill="none" stroke="#14233a" strokeWidth="8" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={`url(#${gid})`} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} transform="rotate(-90 50 50)" />
      </svg>
      <span style={{ fontSize: size * 0.24 }}>
        <b>{value}%</b>
        {label && <small>{label}</small>}
      </span>
    </div>
  );
}
