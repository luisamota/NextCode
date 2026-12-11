/* Círculo com foto, inicial do nome ou qualquer filho (ex.: <Robot />). */
export default function Avatar({ name = "", src, size = 44, color, label, children }) {
  const style = { "--size": `${size}px`, ...(color ? { "--avatar-bg": color } : {}) };
  return (
    <span className="nt-avatar" style={style} role="img" aria-label={label ?? name}>
      {src ? <img src={src} alt="" /> : children ?? name.trim()[0]?.toUpperCase()}
    </span>
  );
}
