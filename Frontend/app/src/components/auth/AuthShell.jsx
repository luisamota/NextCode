import { RobotLogo } from "./icons";
import "./auth.css";

/* ---------- Casca das telas de autenticação (fundo + card + cabeçalho) ---------- */
export function AuthShell({ titleId, title, subtitle, children }) {
  return (
    <main className="lt-page">
      <div className="lt-bg" aria-hidden="true">
        <span className="lt-blob lt-blob--tl" />
        <span className="lt-blob lt-blob--br" />
        <span className="lt-blob lt-blob--r" />
        <span className="lt-blob lt-blob--bl" />
      </div>

      <section className="lt-card" aria-labelledby={titleId}>
        <header className="lt-head">
          <RobotLogo />
          <p className="lt-brand" aria-label="NextCode">
            Next<span>Code</span>
          </p>
          <h1 id={titleId} className="lt-title">{title}</h1>
          <p className="lt-subtitle">{subtitle}</p>
        </header>
        {children}
      </section>
    </main>
  );
}

