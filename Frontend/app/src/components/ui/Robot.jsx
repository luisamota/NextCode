import { useId } from "react";

export default function Robot({ size = 120 }) {
  const gid = `rb${useId().replace(/:/g, "")}`; // id único por instância
  return (
    <svg viewBox="0 0 160 150" width={size} height={size * 0.94} aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4f1ff" />
          <stop offset="1" stopColor="#9d86f5" />
        </linearGradient>
      </defs>
      <line x1="80" y1="24" x2="80" y2="12" stroke="#a78bfa" strokeWidth="3" strokeLinecap="round" />
      <circle cx="80" cy="8" r="6" fill="#b794ff" />
      <path d="M46 112h68l10 30H36z" fill={`url(#${gid})`} opacity="0.9" />
      <rect x="10" y="54" width="20" height="34" rx="10" fill={`url(#${gid})`} />
      <rect x="130" y="54" width="20" height="34" rx="10" fill={`url(#${gid})`} />
      <rect x="20" y="24" width="120" height="88" rx="40" fill={`url(#${gid})`} />
      <rect x="30" y="34" width="100" height="68" rx="32" fill="#140c3a" />
      <ellipse cx="60" cy="68" rx="9" ry="11" fill="#8b5cf6" />
      <ellipse cx="100" cy="68" rx="9" ry="11" fill="#8b5cf6" />
      <circle cx="63" cy="63" r="3" fill="#fff" opacity="0.85" />
      <circle cx="103" cy="63" r="3" fill="#fff" opacity="0.85" />
    </svg>
  );
}
