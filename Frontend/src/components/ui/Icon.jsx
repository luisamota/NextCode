/* Ícones SVG inline, sem dependências. `stroke: true` = ícone de contorno. */
export const ICONS = {
  home: { d: "M3 11.5 12 3l9 8.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
  trail: { d: "M12 2 22 12 12 22 2 12z" },
  star: { d: "m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.1-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" },
  trophy: { d: "M7 3h10v6a5 5 0 0 1-10 0zM5 5H3v2a3 3 0 0 0 3 3V8a1 1 0 0 1-1-1zM19 5h2v2a3 3 0 0 1-3 3V8a1 1 0 0 0 1-1zM11 14h2v3h3v2H8v-2h3z" },
  user: { d: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm0 14a8 8 0 0 1-6-2.7C6.2 15.8 9 15 12 15s5.8.8 6 2.3A8 8 0 0 1 12 20z" },
  lock: { d: "M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z" },
  play: { d: "M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z" },
  heart: { d: "M12 21s-8-4.9-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.1-8 11-8 11z" },
  send: { d: "M2.5 11 21 3l-8 18.5-2.7-7.8z" },
  bolt: { d: "M13 2 4 14h7l-1 8 9-12h-7z" },
  bars: { d: "M4 13h4v8H4zM10 8h4v13h-4zM16 3h4v18h-4z" },
  crown: { d: "M3 8l4.5 4L12 5l4.5 7L21 8l-1.8 11H4.8z" },
  users: { d: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 19.5C2.5 16 5.3 14 9 14s6.5 2 6.5 5.5c0 .8-.6 1.5-1.5 1.5H4c-.9 0-1.5-.7-1.5-1.5zM16.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 14.2c2.8.3 4.5 2 4.5 4.8 0 1-.6 1.7-1.5 1.7h-2.8c.4-.6.6-1.3.6-2.1 0-1.8-.7-3.3-1.8-4.4z" },
  arrow: { d: "M5 12h14M13 6l6 6-6 6", stroke: true },
  back: { d: "M19 12H5M11 6l-6 6 6 6", stroke: true },
  chevron: { d: "m9 6 6 6-6 6", stroke: true },
  close: { d: "M6 6l12 12M18 6 6 18", stroke: true },
  trend: { d: "M3 17l6-6 4 4 8-8M15 7h6v6", stroke: true },
  bulb: { d: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z", stroke: true },
  book: { d: "M4 5.5A1.5 1.5 0 0 1 5.5 4H12v15H5.5A1.5 1.5 0 0 0 4 20.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H12v15h6.5a1.5 1.5 0 0 1 1.5 1.5z", stroke: true },
  code: { d: "m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16", stroke: true },
  terminal: { d: "m5 8 4 4-4 4M12 17h7", stroke: true },
  globe: { d: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z", stroke: true },
  calendar: { d: "M5 5.5h14A1.5 1.5 0 0 1 20.5 7v12a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V7A1.5 1.5 0 0 1 5 5.5zM8 3v4M16 3v4M3.5 10.5h17", stroke: true },
};

export const Icon = ({ name, size = 20 }) => {
  const { d, stroke } = ICONS[name];
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"
      fill={stroke ? "none" : "currentColor"} stroke={stroke ? "currentColor" : "none"}
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
};

export default Icon;
