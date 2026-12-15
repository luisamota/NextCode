import { useId } from "react";

const DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const W = 520, H = 190, L = 44, R = 14, T = 12, B = 30;
const fmtTick = (v) => (v >= 1000 ? `${v / 1000}k` : String(v));

/* atual / anterior: 7 valores de XP acumulado (Seg → Dom) */
export default function WeeklyChart({ atual, anterior, max = 15000 }) {
  const gid = `wk${useId().replace(/:/g, "")}`;
  const iw = W - L - R, ih = H - T - B;
  const x = (i) => L + (iw * i) / (DIAS.length - 1);
  const y = (v) => T + ih - (ih * Math.min(v, max)) / max;
  const line = (arr) => arr.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const ticks = [0, max / 3, (max / 3) * 2, max];

  return (
    <svg className="nt-chart" viewBox={`0 0 ${W} ${H}`} role="img"
      aria-label={`XP acumulado na semana: ${atual.at(-1)} esta semana e ${anterior.at(-1)} na semana passada`}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7c3aed" stopOpacity=".35" />
          <stop offset="1" stopColor="#7c3aed" stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="rgba(120,130,225,.16)" strokeDasharray="3 5" />
          <text x={L - 10} y={y(t) + 4} textAnchor="end" fontSize="12" fill="#c5cbe6">{fmtTick(t)}</text>
        </g>
      ))}
      <polygon points={`${x(0)},${y(0)} ${line(atual)} ${x(atual.length - 1)},${y(0)}`} fill={`url(#${gid})`} />
      <polyline points={line(anterior)} fill="none" stroke="#7a6ff0" strokeWidth="2" strokeLinejoin="round" />
      <polyline points={line(atual)} fill="none" stroke="#a77bff" strokeWidth="2.5" strokeLinejoin="round" />
      {anterior.map((v, i) => <circle key={`p${i}`} cx={x(i)} cy={y(v)} r="3.5" fill="#8f86ff" />)}
      {atual.map((v, i) => <circle key={`a${i}`} cx={x(i)} cy={y(v)} r="4" fill="#b58cff" />)}
      {DIAS.map((d, i) => (
        <text key={d} x={x(i)} y={H - 8} textAnchor="middle" fontSize="12" fill="#c5cbe6">{d}</text>
      ))}
    </svg>
  );
}
