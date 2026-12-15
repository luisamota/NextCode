import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "../ui/Icon";
import BarsLogo from "../ui/BarsLogo";
import Avatar from "../ui/Avatar";
import { signOut } from "../../services/auth-client";
import "../ui/ui.css";
import "./AppShell.css";

export const NAV = [
  { id: "inicio", label: "Início", icon: "home" },
  { id: "trilha", label: "Minha trilha", icon: "trail" },
  { id: "ranking", label: "Ranking", icon: "star" },
  { id: "conquistas", label: "Conquistas", icon: "trophy" },
  { id: "perfil", label: "Perfil", icon: "user" },
];

/* Menu lateral + topo. As telas renderizam o próprio conteúdo como `children`
   (normalmente <div className="nt-content"><main className="nt-main">…). */
export default function AppShell({
  active,                 // id do item do menu (ver NAV)
  user,                   // { name }
  stats,                  // { vidas }
  subtitle = "Continue sua jornada e evolua em programação!",
  onNavigate,             // (idDoMenu) => void
  children,
}) {
  const navigate = useNavigate();
  const [saindo, setSaindo] = useState(false);

  const handleLogout = async () => {
    if (saindo) return;
    setSaindo(true);
    try {
      await signOut();
    } catch (err) {
      console.error("Erro ao encerrar sessão:", err);
    } finally {
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="nt-app">
      <aside className="nt-side">
        <div className="nt-brand">
          <span className="nt-brand__dot" />
          <span className="nt-brand__name">NextCode</span>
        </div>
        <nav aria-label="Navegação principal">
          <p className="nt-nav__title">NAVEGAÇÃO</p>
          {NAV.map((item) => {
            const ativo = item.id === active;
            return (
              <button
                key={item.id}
                type="button"
                className={`nt-nav__item${ativo ? " is-active" : ""}`}
                aria-current={ativo ? "page" : undefined}
                onClick={() => onNavigate?.(item.id)}
              >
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

        <button
          type="button"
          className="nt-nav__item"
          onClick={handleLogout}
          disabled={saindo}
          style={{ marginTop: "auto", color: "#ef4444" }}
          aria-label="Sair da conta"
        >
          <Icon name="back" />
          <span className="nt-nav__label">{saindo ? "Saindo…" : "Sair"}</span>
        </button>
      </aside>

      <div className="nt-body">
        <header className="nt-top">
          <div className="nt-top__hello">
            <BarsLogo />
            <div>
              <p className="nt-top__name">Olá, {user.name.split(" ")[0]}!</p>
              <p className="nt-top__sub">{subtitle}</p>
            </div>
          </div>
          <div className="nt-top__right">
            <span className="nt-lives"><Icon name="heart" size={18} />{stats.vidas} vidas</span>
            <button
              type="button"
              onClick={() => onNavigate?.("perfil")}
              style={{ background: "none", border: "none", padding: 0, cursor: "pointer" }}
              title="Ir para meu perfil"
            >
              <Avatar name={user.name} label={`Perfil de ${user.name}`} />
            </button>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}