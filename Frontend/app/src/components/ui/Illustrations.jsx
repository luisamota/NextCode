import { useId } from "react";
import { ICONS } from "./Icon";

const useGid = (p) => `${p}${useId().replace(/:/g, "")}`;
const Sparkle = ({ x, y, s = 1, o = 1 }) => (
  <path d="M0-8C1 -3 3 -1 8 0 3 1 1 3 0 8-1 3-3 1-8 0-3-1-1-3 0-8z" fill="#8b5cf6" opacity={o}
    transform={`translate(${x} ${y}) scale(${s})`} />
);

export function TrophyArt({ size = 190 }) {
  const g = useGid("tr");
  return (
    <svg viewBox="0 0 160 150" width={size} height={size * 0.94} aria-hidden="true">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b79bff" />
          <stop offset="1" stopColor="#6d28d9" />
        </linearGradient>
      </defs>
      <Sparkle x={22} y={50} s={1.1} /><Sparkle x={140} y={118} s={0.8} o={0.7} /><Sparkle x={134} y={20} s={0.6} o={0.6} />
      <path d="M44 28H22c0 22 10 34 28 36M116 28h22c0 22-10 34-28 36" fill="none" stroke="#9d86f5" strokeWidth="9" strokeLinecap="round" />
      <path d="M42 12h76v40a38 38 0 0 1-76 0z" fill={`url(#${g})`} />
      <rect x="72" y="88" width="16" height="26" fill="#7c4dff" />
      <path d="M50 118h60l8 22H42z" fill={`url(#${g})`} />
      <g transform="translate(60 22) scale(1.7)" fill="#fff"><path d={ICONS.star.d} /></g>
    </svg>
  );
}

export function HexBadgeArt({ size = 150 }) {
  const g = useGid("hx");
  return (
    <svg viewBox="0 0 160 150" width={size} height={size * 0.94} aria-hidden="true">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#4338ca" />
        </linearGradient>
      </defs>
      <Sparkle x={18} y={70} s={0.8} /><Sparkle x={144} y={34} s={0.9} /><Sparkle x={140} y={110} s={0.7} o={0.7} />
      <polygon points="80,12 136,44 136,104 80,136 24,104 24,44" fill="#241a6b" stroke="#a78bfa" strokeWidth="4" strokeLinejoin="round" />
      <polygon points="80,26 124,51 124,97 80,122 36,97 36,51" fill={`url(#${g})`} />
      <g transform="translate(54 48) scale(2.2)" fill="#e9defe"><path d={ICONS.star.d} /></g>
    </svg>
  );
}

export function BookArt({ size = 150 }) {
  const g = useGid("bk");
  return (
    <svg viewBox="0 0 160 150" width={size} height={size * 0.94} aria-hidden="true">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9d6bff" />
          <stop offset="1" stopColor="#5b21d6" />
        </linearGradient>
      </defs>
      <Sparkle x={20} y={30} s={0.8} /><Sparkle x={142} y={26} s={1} /><Sparkle x={30} y={120} s={0.7} o={0.7} />
      <g transform="rotate(-10 80 75)">
        <rect x="34" y="30" width="92" height="96" rx="14" fill="#3b1c9c" />
        <rect x="40" y="20" width="92" height="96" rx="14" fill={`url(#${g})`} />
        <text x="86" y="82" textAnchor="middle" fontSize="34" fontWeight="700" fill="#fff" fontFamily="Poppins, sans-serif">&lt;/&gt;</text>
      </g>
    </svg>
  );
}

const TONES = {
  purple: ["#33205f", "#8b5cf6"],
  red: ["#561a2c", "#ef4464"],
  blue: ["#1f2f66", "#6d83f5"],
  orange: ["#5a3420", "#f59e42"],
};

/* Medalha de conquista. tone: purple | red | blue | orange — kind: "star" | "trophy" */
export function Medal({ tone = "purple", kind = "star", size = 76 }) {
  const [bg, ring] = TONES[tone] ?? TONES.purple;
  return (
    <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden="true">
      <circle cx="40" cy="40" r="36" fill={bg} stroke={ring} strokeWidth="4" />
      <path d="M26 6l6 14h6L30 6zM54 6l-6 14h-6l8-14z" fill="#fff" opacity="0.85" />
      <g transform="translate(23.8 23.8) scale(1.35)" fill="#f5b53d"><path d={ICONS[kind === "trophy" ? "trophy" : "star"].d} /></g>
    </svg>
  );
}
