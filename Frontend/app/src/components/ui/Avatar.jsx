import { useState } from "react";

/* Círculo com foto, inicial do nome ou qualquer filho (ex.: <Robot />). */
export default function Avatar({ name = "", src, size = 44, color, label, children }) {
  const [falhou, setFalhou] = useState(null);
  const style = { "--size": `${size}px`, ...(color ? { "--avatar-bg": color } : {}) };
  return (
    <span className="nt-avatar" style={style} role="img" aria-label={label ?? name}>
      {src && falhou !== src ? <img src={src} alt="" onError={() => setFalhou(src)} /> : children ?? name.trim()[0]?.toUpperCase()}
    </span>
  );
}
