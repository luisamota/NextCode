/* ---------- Ícones (SVG inline, sem dependências) ---------- */
const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export const MailIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...stroke}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m3.5 7 8.5 6 8.5-6" />
  </svg>
);

export const LockIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" fill="currentColor" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" {...stroke} />
    <circle cx="12" cy="15.3" r="1.3" fill="#11152e" />
  </svg>
);

export const EyeIcon = ({ off }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...stroke}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="m4 4 16 16" />}
  </svg>
);

export const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" {...stroke}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" width="24" height="24" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

export const RobotLogo = () => (
  <svg viewBox="0 0 120 92" width="112" height="86" aria-hidden="true">
    <defs>
      <linearGradient id="lt-head" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f4f1ff" />
        <stop offset="1" stopColor="#9a83f2" />
      </linearGradient>
      <linearGradient id="lt-orbit" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#6d4cf0" />
        <stop offset="1" stopColor="#2f7bff" />
      </linearGradient>
    </defs>
    <path d="M88 19c20-4 30 14 16 33" fill="none" stroke="url(#lt-orbit)" strokeWidth="3.5" strokeLinecap="round" />
    <line x1="60" y1="24" x2="60" y2="13" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" />
    <circle cx="60" cy="9" r="4.5" fill="#b794ff" />
    <rect x="8" y="44" width="16" height="24" rx="8" fill="url(#lt-head)" />
    <rect x="96" y="44" width="16" height="24" rx="8" fill="url(#lt-head)" />
    <rect x="16" y="24" width="88" height="58" rx="29" fill="url(#lt-head)" />
    <rect x="24" y="31" width="72" height="44" rx="22" fill="#0a0e2a" />
    <path d="M42 56q6-9 12 0M66 56q6-9 12 0" fill="none" stroke="#27e3ff" strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);

export const UserIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <circle cx="12" cy="8" r="4.2" fill="currentColor" />
    <path d="M4 20.5C4 16.5 7.6 14 12 14s8 2.5 8 6.5c0 .8-.6 1.5-1.5 1.5h-13c-.9 0-1.5-.7-1.5-1.5Z" fill="currentColor" />
  </svg>
);

