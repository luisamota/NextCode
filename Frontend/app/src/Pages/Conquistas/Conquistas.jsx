import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { Medal } from "../../components/ui/Illustrations";
import { useSession } from "../../services/auth-client";
import "../extras.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:3000";
const NOMES = ["Primeiros Passos", "Primeiro Acerto", "Aquecendo", "Persistente", "Maratona de Código", "Mestre dos Laços",
  "Desafiante", "Dedicação", "Focado", "Veterano", "Especialista", "Lenda NextCode"];

export default function Conquistas({ onNavigate }) {
  const navigate = useNavigate();
  const { data: session, isPending } = useSession();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (isPending) return;
    if (!session) return navigate("/login", { replace: true });
    fetch(`${API}/api/usuario/me`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setStats(d.stats))
      .catch(console.error);
  }, [isPending, session, navigate]);

  if (isPending || !session) return null;
  const total = stats?.conquistas || 0;

  return (
    <AppShell active="conquistas" user={{ name: session.user.name }} stats={stats || { vidas: 25 }} onNavigate={onNavigate}>
      <div className="nt-content">
        <main className="nt-main nt-extra">
          <h1>Conquistas</h1>
          <p>{stats ? `${total} de ${NOMES.length} desbloqueadas` : "Carregando…"}</p>
          <ul className="nt-grade">
            {NOMES.map((n, i) => (
              <li key={n} className={`nt-card${i < total ? "" : " is-off"}`}>
                <Medal tone={["purple", "red", "blue", "orange"][i % 4]} />
                <strong>{n}</strong>
                <span>{i < total ? "Desbloqueada" : `Conclua ${i} exercícios`}</span>
              </li>
            ))}
          </ul>
        </main>
      </div>
    </AppShell>
  );
}
