import { useEffect, useRef, useState } from "react";

/* ---------- Dados de exemplo (troque pelos dados da sua API) ---------- */
const DEMO_USER = { id: 1, name: "Marina" };
const DEMO_STATS = { progresso: 32, sequencia: 7, conquistas: 12, vidas: 25 };
// status: "andamento" | "bloqueada" — icone: "code" | "python" | "db"
const DEMO_TRILHAS = [
  { id: "logica", titulo: "Lógica de Programação", descricao: "Aprenda os fundamentos da lógica e resolva seus primeiros desafios.", progresso: 75, status: "andamento", icone: "code" },
  { id: "python", titulo: "Python Essencial", descricao: "Explore a linguagem Python e seus principais conceitos.", progresso: 0, status: "bloqueada", icone: "python" },
  { id: "bd", titulo: "Banco de Dados", descricao: "Aprenda a trabalhar com bancos de dados e SQL.", progresso: 0, status: "bloqueada", icone: "db" },
];

/* Conexão real com o back-end Python (Flask + Antigravity + MySQL) */
const conectarAssistente = async (texto, usuarioId = 1) => {
  const response = await fetch("http://localhost:5000/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      pergunta: texto,
      usuario_id: usuarioId,
    }),
  });

  if (!response.ok) {
    throw new Error("Erro na resposta do servidor");
  }

  const dados = await response.json();
  return dados.resposta;
};

const NAV = [
  { id: "inicio", label: "Início", icon: "home" },
  { id: "trilha", label: "Minha trilha", icon: "trail" },
  { id: "ranking", label: "Ranking", icon: "star" },
  { id: "conquistas", label: "Conquistas", icon: "trophy" },
  { id: "perfil", label: "Perfil", icon: "user" },
];
const SUGESTOES = [
  { emoji: "💡", texto: "Me dê uma dica" },
  { emoji: "📖", texto: "Explique a atividade" },
  { code: true, texto: "Analise meu código" },
];

/* ---------- Ícones e ilustrações (SVG inline, sem dependências) ---------- */
const ICONS = {
  home: { d: "M3 11.5 12 3l9 8.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
  trail: { d: "M12 2 22 12 12 22 2 12z" },
  star: { d: "m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.1-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" },
  trophy: { d: "M7 3h10v6a5 5 0 0 1-10 0zM5 5H3v2a3 3 0 0 0 3 3V8a1 1 0 0 1-1-1zM19 5h2v2a3 3 0 0 1-3 3V8a1 1 0 0 0 1-1zM11 14h2v3h3v2H8v-2h3z" },
  user: { d: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm0 14a8 8 0 0 1-6-2.7C6.2 15.8 9 15 12 15s5.8.8 6 2.3A8 8 0 0 1 12 20z" },
  lock: { d: "M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z" },
  play: { d: "M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z" },
  heart: { d: "M12 21s-8-4.9-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.1-8 11-8 11z" },
  send: { d: "M2.5 11 21 3l-8 18.5-2.7-7.8z" },
  arrow: { d: "M5 12h14M13 6l6 6-6 6", stroke: true },
  close: { d: "M6 6l12 12M18 6 6 18", stroke: true },
};

const Icon = ({ name, size = 20 }) => {
  const { d, stroke } = ICONS[name];
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"
      fill={stroke ? "none" : "currentColor"} stroke={stroke ? "currentColor" : "none"}
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
};

const BarsLogo = () => (
  <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
    <rect x="4" y="22" width="8" height="14" rx="2" fill="#7c5cff" />
    <rect x="16" y="14" width="8" height="22" rx="2" fill="#4f7cff" />
    <rect x="28" y="4" width="8" height="32" rx="2" fill="#2fb6ff" />
  </svg>
);

function Robot({ size = 120 }) {
  return (
    <svg viewBox="0 0 160 150" width={size} height={size * 0.94} aria-hidden="true">
      <defs>
        <linearGradient id="nt-rb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4f1ff" />
          <stop offset="1" stopColor="#9d86f5" />
        </linearGradient>
      </defs>
      <line x1="80" y1="24" x2="80" y2="12" stroke="#a78bfa" strokeWidth="3" strokeLinecap="round" />
      <circle cx="80" cy="8" r="6" fill="#b794ff" />
      <path d="M46 112h68l10 30H36z" fill="url(#nt-rb)" opacity="0.9" />
      <rect x="10" y="54" width="20" height="34" rx="10" fill="url(#nt-rb)" />
      <rect x="130" y="54" width="20" height="34" rx="10" fill="url(#nt-rb)" />
      <rect x="20" y="24" width="120" height="88" rx="40" fill="url(#nt-rb)" />
      <rect x="30" y="34" width="100" height="68" rx="32" fill="#140c3a" />
      <ellipse cx="60" cy="68" rx="9" ry="11" fill="#8b5cf6" />
      <ellipse cx="100" cy="68" rx="9" ry="11" fill="#8b5cf6" />
      <circle cx="63" cy="63" r="3" fill="#fff" opacity="0.85" />
      <circle cx="103" cy="63" r="3" fill="#fff" opacity="0.85" />
    </svg>
  );
}

function TrailIcon({ type }) {
  if (type === "python")
    return (
      <svg viewBox="0 0 48 48" width="54" height="54" aria-hidden="true">
        <path d="M23 4c-9 0-8.5 4-8.5 4v5H24v2H11S4 14.5 4 24s6 9 6 9h4v-5s-.5-6 6-6h9s6 .1 6-5.5V10S36 4 23 4z" fill="#3d7ab8" />
        <path d="M25 44c9 0 8.5-4 8.5-4v-5H24v-2h13s7 .5 7-9-6-9-6-9h-4v5s.5 6-6 6H19s-6-.1-6 5.5V38S12 44 25 44z" fill="#f5c842" />
        <circle cx="18" cy="9" r="1.8" fill="#fff" />
        <circle cx="30" cy="39" r="1.8" fill="#fff" />
      </svg>
    );
  if (type === "db")
    return (
      <svg viewBox="0 0 48 48" width="54" height="54" aria-hidden="true">
        <ellipse cx="24" cy="11" rx="15" ry="6" fill="#4aa8ff" />
        <path d="M9 11v10c0 3.3 6.7 6 15 6s15-2.7 15-6V11c0 3.3-6.7 6-15 6S9 14.3 9 11z" fill="#2f86e0" />
        <path d="M9 23v10c0 3.3 6.7 6 15 6s15-2.7 15-6V23c0 3.3-6.7 6-15 6S9 26.3 9 23z" fill="#2a74c9" />
      </svg>
    );
  return <span className="nt-trail__glyph">&lt;/&gt;</span>;
}

function Ring({ value }) {
  const r = 44;
  const c = 2 * Math.PI * r;
  return (
    <div className="nt-ring" role="img" aria-label={`Progresso geral: ${value}%`}>
      <svg viewBox="0 0 100 100" width="100" height="100">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#14233a" strokeWidth="8" />
        <circle cx="50" cy="50" r={r} fill="none" stroke="#22d3ee" strokeWidth="8" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} transform="rotate(-90 50 50)" />
      </svg>
      <span>{value}%</span>
    </div>
  );
}

const Bar = ({ value }) => (
  <div className="nt-bar" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
    <span style={{ width: `${value}%` }} />
  </div>
);

/* ---------- Tela Minha trilha ---------- */
export default function MinhaTrilha({
  user = DEMO_USER,
  stats = DEMO_STATS,
  trilhas = DEMO_TRILHAS,
  onNavigate,
  onContinue,
  onUnlock,
  onDetails,
  onAskAssistant = (texto) => conectarAssistente(texto, user.id ?? 1),
}) {
  const [filtro, setFiltro] = useState("todas");
  const [chatOpen, setChatOpen] = useState(
    () => typeof window === "undefined" || window.matchMedia("(min-width: 1101px)").matches
  );
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const lista = trilhas.filter((t) => filtro === "todas" || t.status === filtro);

  const send = async (text) => {
    const content = text.trim();
    if (!content || typing) return;
    setMessages((m) => [...m, { role: "user", content }]);
    setDraft("");
    setTyping(true);
    try {
      const reply = await onAskAssistant(content);
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "Não consegui responder agora. Tente novamente." }]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="nt-app">
      <style>{css}</style>

      <aside className="nt-side">
        <div className="nt-brand">
          <span className="nt-brand__dot" />
          <span className="nt-brand__name">NextCode</span>
        </div>
        <nav aria-label="Navegação principal">
          <p className="nt-nav__title">NAVEGAÇÃO</p>
          {NAV.map((item) => {
            const ativo = item.id === "trilha";
            return (
              <button key={item.id} type="button" className={`nt-nav__item${ativo ? " is-active" : ""}`}
                aria-current={ativo ? "page" : undefined} onClick={() => onNavigate?.(item.id)}>
                <Icon name={item.icon} />
                <span className="nt-nav__label">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="nt-tip">
          <strong>⚡ Dica rápida</strong>
          Complete sua trilha para desbloquear novas conquistas!
        </div>
      </aside>

      <div className="nt-body">
        <header className="nt-top">
          <div className="nt-top__hello">
            <BarsLogo />
            <div>
              <p className="nt-top__name">Olá, {user.name.split(" ")[0]}!</p>
              <p className="nt-top__sub">Continue sua jornada e evolua em programação!</p>
            </div>
          </div>
          <div className="nt-top__right">
            <span className="nt-lives"><Icon name="heart" size={18} />{stats.vidas} vidas</span>
            <span className="nt-avatar" role="img" aria-label={`Perfil de ${user.name}`}>{user.name[0]}</span>
          </div>
        </header>

        <div className="nt-content">
          <main className="nt-main">
            <section className="nt-hero">
              <div>
                <h1>Minha trilha</h1>
                <p>Seu progresso no aprendizado de programação!</p>
              </div>
              <div className="nt-hero__robot"><Robot size={190} /></div>
            </section>

            <section className="nt-progress" aria-label="Seu progresso">
              <Ring value={stats.progresso} />
              <div className="nt-progress__bar">
                Seu progresso geral
                <div className="nt-bar-row"><Bar value={stats.progresso} /><b>{stats.progresso}%</b></div>
              </div>
              <div className="nt-stat"><b>🔥 {stats.sequencia} dias</b>Sequência</div>
              <div className="nt-stat"><b>🏆 {stats.conquistas}</b>Conquistas</div>
            </section>

            <div className="nt-trails__head">
              <div>
                <h2>Suas trilhas</h2>
                <p>Escolha uma trilha para continuar aprendendo</p>
              </div>
              <label className="nt-select">
                <span className="nt-sr">Filtrar trilhas</span>
                <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
                  <option value="todas">Todas as trilhas</option>
                  <option value="andamento">Em andamento</option>
                  <option value="bloqueada">Bloqueadas</option>
                </select>
              </label>
            </div>

            {lista.map((t) => {
              const bloqueada = t.status === "bloqueada";
              return (
                <article key={t.id} className={`nt-trail${bloqueada ? "" : " nt-trail--active"}`}>
                  <div className="nt-trail__icon"><TrailIcon type={t.icone} /></div>
                  <div className="nt-trail__body">
                    <span className={`nt-chip${bloqueada ? "" : " nt-chip--on"}`}>
                      {bloqueada && <Icon name="lock" size={12} />}
                      {bloqueada ? "Bloqueada" : "Em andamento"}
                    </span>
                    <h3>{t.titulo}</h3>
                    <p>{t.descricao}</p>
                    <div className="nt-bar-row"><Bar value={t.progresso} /><b>{t.progresso}%</b></div>
                  </div>
                  <div className="nt-trail__actions">
                    {bloqueada ? (
                      <button type="button" className="nt-btn nt-btn--ghost" onClick={() => onUnlock?.(t)}>
                        <Icon name="lock" size={16} />Desbloquear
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
            })}
            {!lista.length && <p className="nt-empty">Nenhuma trilha nesta categoria.</p>}
          </main>

          {chatOpen ? (
            <aside className="nt-chat" aria-label="Assistente NextCode">
              <header className="nt-chat__head">
                <Robot size={52} />
                <div>
                  <strong>Assistente NextCode</strong>
                  <span className="nt-online">Online</span>
                </div>
                <button type="button" className="nt-x" onClick={() => setChatOpen(false)} aria-label="Fechar assistente">
                  <Icon name="close" />
                </button>
              </header>

              <div className="nt-chat__body" aria-live="polite">
                {messages.length === 0 ? (
                  <div className="nt-chat__empty">
                    <Robot size={110} />
                    <h3>Precisa de ajuda?</h3>
                    <p>Estou aqui para te auxiliar na sua jornada!</p>
                    {SUGESTOES.map((s) => (
                      <button key={s.texto} type="button" className="nt-suggest" onClick={() => send(s.texto)}>
                        {s.code ? <span className="nt-suggest__code">&lt;/&gt;</span> : <span>{s.emoji}</span>}
                        {s.texto}
                      </button>
                    ))}
                  </div>
                ) : (
                  <>
                    {messages.map((m, i) => (
                      <p key={i} className={`nt-msg nt-msg--${m.role}`}>{m.content}</p>
                    ))}
                    {typing && <p className="nt-msg nt-msg--assistant">Digitando…</p>}
                    <div ref={endRef} />
                  </>
                )}
              </div>

              <form className="nt-chat__form" onSubmit={(e) => { e.preventDefault(); send(draft); }}>
                <input value={draft} onChange={(e) => setDraft(e.target.value)}
                  placeholder="Digite sua dúvida..." aria-label="Digite sua dúvida" />
                <button type="submit" className="nt-send" aria-label="Enviar" disabled={!draft.trim() || typing}>
                  <Icon name="send" size={20} />
                </button>
              </form>
            </aside>
          ) : (
            <button type="button" className="nt-fab" onClick={() => setChatOpen(true)} aria-label="Abrir assistente">
              <Robot size={40} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- Estilos ---------- */
const css = `
@import url("https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap");

.nt-app{--card:#0a1424;--line:rgba(120,130,225,.22);--muted:#9ba7c9;display:grid;grid-template-columns:230px 1fr;height:100vh;height:100dvh;overflow:hidden;background:linear-gradient(180deg,#07121f,#050a14);color:#fff;font-family:"Poppins",system-ui,-apple-system,"Segoe UI",sans-serif}
.nt-app *,.nt-app *::before,.nt-app *::after{box-sizing:border-box}
.nt-app h1,.nt-app h2,.nt-app h3,.nt-app p{margin:0}
.nt-app button,.nt-app input,.nt-app select{font:inherit}
.nt-app button:focus-visible{outline:2px solid #a77bff;outline-offset:2px}

/* Menu lateral */
.nt-side{display:flex;flex-direction:column;padding:24px 16px;background:#050b15;border-right:2px solid #1296c8}
.nt-brand{display:flex;align-items:center;gap:12px;margin:0 6px 34px}
.nt-brand__dot{flex:none;width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#8b5cf6,#6d28d9)}
.nt-brand__name{font-size:1.35rem;font-weight:600}
.nt-nav__title{margin:0 6px 14px;color:var(--muted);font-size:.72rem;letter-spacing:.06em}
.nt-nav__item{display:flex;align-items:center;gap:14px;width:100%;height:48px;margin-bottom:10px;padding:0 18px;border:0;border-radius:12px;background:#02050a;color:#e8ecfa;font-size:.92rem;text-align:left;cursor:pointer;transition:background .2s}
.nt-nav__item:hover{background:#0b1322}
.nt-nav__item.is-active{background:linear-gradient(90deg,#7c3aed,#6d28d9);box-shadow:0 8px 22px rgba(109,40,217,.35)}
.nt-tip{margin-top:auto;padding:16px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--muted);font-size:.78rem}
.nt-tip strong{display:block;margin-bottom:6px;color:#fff;font-size:.9rem}

/* Topo e conteúdo */
.nt-body{display:flex;flex-direction:column;min-width:0;min-height:0}
.nt-top{display:flex;flex:none;align-items:center;justify-content:space-between;gap:16px;padding:14px 28px}
.nt-top__hello{display:flex;align-items:center;gap:14px}
.nt-top__name{font-size:1.05rem;font-weight:600}
.nt-top__sub{color:var(--muted);font-size:.85rem}
.nt-top__right{display:flex;align-items:center;gap:26px}
.nt-lives{display:flex;align-items:center;gap:8px;font-weight:500}
.nt-avatar{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,#8b5cf6,#6d28d9);font-weight:600}
.nt-content{display:flex;flex:1;gap:20px;min-height:0;padding:0 20px 20px}
.nt-main{flex:1;min-width:0;overflow-y:auto;padding-right:4px}

/* Destaque e progresso */
.nt-hero{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:172px;margin-bottom:20px;padding:0 36px;border-radius:22px;border:1px solid rgba(124,92,255,.35);background:linear-gradient(100deg,#171048,#0e1131 60%,#0a1226);overflow:hidden}
.nt-hero h1{font-size:clamp(1.9rem,4vw,2.6rem);font-weight:700;line-height:1.1}
.nt-hero p{margin-top:8px;color:#d7dcf3;font-size:1.05rem}
.nt-progress{display:flex;align-items:center;gap:28px;margin-bottom:28px;padding:20px 28px;border-radius:20px;border:1px solid var(--line);background:var(--card)}
.nt-ring{position:relative;flex:none;width:100px;height:100px}
.nt-ring span{position:absolute;inset:0;display:grid;place-items:center;font-size:1.5rem;font-weight:600}
.nt-progress__bar{flex:1;min-width:180px;font-size:.92rem}
.nt-bar-row{display:flex;align-items:center;gap:14px;margin-top:8px}
.nt-bar-row b{min-width:42px;font-size:.9rem;font-weight:500}
.nt-bar{flex:1;height:8px;border-radius:99px;background:#18233b;overflow:hidden}
.nt-bar span{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#7c3aed,#8b5cf6)}
.nt-stat{display:flex;flex-direction:column;align-items:center;gap:4px;padding:0 28px;border-left:1px solid var(--line);color:var(--muted);font-size:.82rem}
.nt-stat b{color:#fff;font-size:1.25rem;font-weight:600;white-space:nowrap}

/* Trilhas */
.nt-trails__head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:18px}
.nt-trails__head h2{font-size:1.5rem;font-weight:600}
.nt-trails__head p{margin-top:2px;color:var(--muted)}
.nt-select select{height:44px;padding:0 16px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:#fff;font-size:.85rem;cursor:pointer}
.nt-select select:focus-visible{outline:2px solid #a77bff;outline-offset:2px}
.nt-trail{display:flex;align-items:center;gap:24px;margin-bottom:14px;padding:20px 26px;border-radius:20px;border:1px solid var(--line);background:#09111f}
.nt-trail--active{border-color:#8b5cf6;background:linear-gradient(90deg,#150f3a,#0a1226);box-shadow:0 0 28px rgba(124,58,237,.22)}
.nt-trail__icon{display:grid;place-items:center;flex:none;width:96px;height:96px;border-radius:22px;background:#0d172b}
.nt-trail__glyph{display:grid;place-items:center;width:80px;height:80px;border-radius:18px;background:linear-gradient(135deg,#7c3aed,#6d28d9);font-size:1.7rem;font-weight:700}
.nt-trail__body{flex:1;min-width:0}
.nt-trail__body h3{margin-top:6px;font-size:1.15rem;font-weight:600}
.nt-trail__body p{margin-top:2px;color:var(--muted);font-size:.9rem}
.nt-chip{display:inline-flex;align-items:center;gap:6px;padding:3px 12px;border-radius:99px;background:#16213a;color:#c5cbe6;font-size:.75rem}
.nt-chip--on{background:#2a1b66;color:#e5dcff}
.nt-trail__actions{display:flex;flex:none;flex-direction:column;align-items:center;gap:14px;width:170px}
.nt-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:46px;border:0;border-radius:12px;background:linear-gradient(90deg,#7c3aed,#6d28d9);color:#fff;font-weight:500;cursor:pointer;transition:filter .2s}
.nt-btn:hover{filter:brightness(1.12)}
.nt-btn--ghost{background:#16213a;color:#aab3d1}
.nt-link{display:flex;align-items:center;gap:8px;padding:2px;border:0;background:none;color:#e8ecfa;font-size:.82rem;cursor:pointer}
.nt-link:hover{color:#c4b5fd}
.nt-empty{padding:24px;text-align:center;color:var(--muted)}

/* Assistente */
.nt-chat{display:flex;flex:none;flex-direction:column;width:360px;border-radius:22px;border:1px solid var(--line);background:#09121f;overflow:hidden}
.nt-chat__head{display:flex;align-items:center;gap:12px;padding:16px 20px;border-bottom:1px solid var(--line)}
.nt-chat__head div{flex:1}
.nt-chat__head strong{display:block}
.nt-online{display:flex;align-items:center;gap:6px;color:#34d399;font-size:.82rem}
.nt-online::before{content:"";width:9px;height:9px;border-radius:50%;background:#34d399}
.nt-x{display:grid;place-items:center;width:36px;height:36px;border:0;background:none;color:#a78bfa;cursor:pointer}
.nt-chat__body{display:flex;flex:1;flex-direction:column;gap:10px;padding:18px;overflow-y:auto}
.nt-chat__empty{display:flex;flex:1;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center}
.nt-chat__empty h3{margin-top:10px;font-size:1.2rem;font-weight:600}
.nt-chat__empty p{margin-bottom:14px;color:var(--muted);font-size:.9rem}
.nt-suggest{display:flex;align-items:center;gap:14px;width:100%;height:48px;padding:0 20px;border:0;border-radius:99px;background:#101a2e;color:#fff;font-size:.9rem;cursor:pointer}
.nt-suggest:hover{background:#17233d}
.nt-suggest__code{color:#a78bfa;font-weight:700}
.nt-msg{max-width:85%;padding:10px 14px;border-radius:16px;font-size:.88rem;line-height:1.45;white-space:pre-wrap}
.nt-msg--user{align-self:flex-end;background:linear-gradient(90deg,#7c3aed,#6d28d9)}
.nt-msg--assistant{align-self:flex-start;background:#101a2e}
.nt-chat__form{display:flex;align-items:center;gap:8px;margin:0 16px 16px;padding:6px 6px 6px 18px;border-radius:99px;border:1px solid var(--line);background:var(--card)}
.nt-chat__form:focus-within{border-color:#a77bff}
.nt-chat__form input{flex:1;min-width:0;height:40px;border:0;outline:0;background:none;color:#fff;font-size:.88rem}
.nt-send{display:grid;place-items:center;width:44px;height:44px;border:0;border-radius:50%;background:linear-gradient(135deg,#8b5cf6,#6d28d9);color:#fff;cursor:pointer}
.nt-send:disabled{opacity:.5;cursor:not-allowed}
.nt-fab{position:fixed;right:24px;bottom:24px;display:grid;place-items:center;width:64px;height:64px;border:1px solid var(--line);border-radius:50%;background:#0d172b;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.5)}
.nt-sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

/* Responsivo */
@media (max-width:1100px){
  .nt-chat{position:fixed;z-index:20;top:84px;right:16px;bottom:16px;width:min(360px,calc(100vw - 32px));box-shadow:0 20px 60px rgba(0,0,0,.6)}
}
@media (max-width:820px){
  .nt-app{grid-template-columns:72px 1fr}
  .nt-brand__name,.nt-nav__label,.nt-nav__title,.nt-tip,.nt-hero__robot,.nt-top__sub{display:none}
  .nt-brand{justify-content:center;margin-inline:0}
  .nt-nav__item{justify-content:center;padding:0}
  .nt-top{padding:12px 16px}
  .nt-progress,.nt-trail{flex-wrap:wrap}
  .nt-stat{border-left:0;padding:0 12px}
  .nt-trail__actions{width:100%;flex-direction:row}
}
@media (prefers-reduced-motion:reduce){.nt-app *{transition:none!important}}
`;