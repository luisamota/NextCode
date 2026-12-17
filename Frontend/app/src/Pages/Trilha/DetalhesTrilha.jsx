import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import AssistantDock from "../../components/assistant/AssistantDock";
import ProgressBar from "../../components/ui/ProgressBar";
import TrailIcon from "../../components/ui/TrailIcon";
import { useSession } from "../../services/auth-client";
import "./DetalhesTrilha.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:3000";
const pegar = (url) => fetch(API + url, { credentials: "include" }).then((r) => (r.ok ? r.json() : Promise.reject()));
const porcento = (lista) => (lista.length ? Math.round((lista.filter((a) => a.feita).length / lista.length) * 100) : 0);

export default function DetalhesTrilha({ onNavigate }) {
  const { trilhaId } = useParams();
  const navigate = useNavigate();
  const { data: session, isPending } = useSession();
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (isPending) return;
    if (!session) return navigate("/login", { replace: true });
    Promise.all([pegar(`/api/trilhas/${trilhaId}/conteudos`), pegar("/api/trilhas")])
      .then(([d, t]) => setDados({ ...d, trilha: t.trilhas.find((x) => String(x.id) === trilhaId) }))
      .catch(() => setErro("Não foi possível carregar a trilha. Recarregue a página."));
  }, [isPending, session, navigate, trilhaId]);

  if (isPending || !session) return null;

  const aulas = dados?.aulas || [];
  const atual = aulas.find((a) => !a.feita);
  const modulos = [...new Set(aulas.map((a) => a.modulo))];
  const pct = porcento(aulas);

  return (
    <AppShell active="trilha" user={{ name: session.user.name }} stats={dados?.stats || { vidas: 25 }} onNavigate={onNavigate}>
      <div className="nt-content">
        <main className="nt-main nt-det">
          <button type="button" className="nt-det__voltar" onClick={() => navigate("/trilha")}>← Voltar para Minha trilha</button>
          <p role="status">{erro || (!dados && "Carregando…")}</p>
          {dados && (
            <>
              <section className="nt-det__topo">
                <div className="nt-det__icone"><TrailIcon type={dados.trilha?.icone} /></div>
                <div className="nt-det__info">
                  <div className="nt-det__titulo">
                    <h1>{dados.titulo}</h1>
                    <span className="nt-selo">{pct === 100 ? "Concluída" : dados.liberada ? "Em andamento" : "Bloqueada"}</span>
                  </div>
                  <p>{dados.trilha?.descricao}</p>
                  <div className="nt-bar-row"><ProgressBar value={pct} gradient label="Progresso da trilha" /><b>{pct}%</b></div>
                </div>
              </section>

              <h2 className="nt-det__h">Conteúdo da Trilha</h2>
              <ol className="nt-linha">
                {modulos.map((nome, i) => {
                  const lista = aulas.filter((a) => a.modulo === nome);
                  const feito = porcento(lista) === 100;
                  const emCurso = dados.liberada && atual?.modulo === nome;
                  const estado = feito ? "feito" : emCurso ? "atual" : "trancado";
                  return (
                    <li key={nome} className={`nt-mod nt-mod--${estado}`}>
                      <span className="nt-mod__ponto" aria-hidden="true">{feito ? "✓" : emCurso ? "" : "🔒"}</span>
                      <div className="nt-mod__card">
                        {feito && (
                          <div className="nt-mod__lado">
                            <span className="nt-selo nt-selo--ok">✓ Concluído</span>
                            <div className="nt-bar-row"><ProgressBar value={100} gradient label={`Módulo ${i + 1}`} /><b>100%</b></div>
                          </div>
                        )}
                        <div className="nt-mod__texto">
                          {emCurso && <span className="nt-selo">▶ Em andamento</span>}
                          <h3>Módulo {i + 1}: {nome}</h3>
                          {feito && <p>{lista.map((a) => a.titulo).join(", ")}</p>}
                          {emCurso && (
                            <ul>
                              {lista.map((a, n) => (
                                <li key={a.id}>
                                  Aula {n + 1}: {a.titulo}
                                  <span className={a.feita ? "nt-ok" : "nt-agora"}>
                                    {a.feita ? " • Concluído" : a === atual ? " • Em andamento" : " • Pendente"}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                        {emCurso && <button type="button" className="nt-btn nt-mod__continuar" onClick={() => navigate(`/aula/${trilhaId}`)}>▶ Continuar</button>}
                        {estado === "trancado" && <span className="nt-selo">🔒 Bloqueado</span>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </>
          )}
        </main>
        <div className="nt-flut"><AssistantDock flutuante usuarioId={session.user.id} /></div>
      </div>
    </AppShell>
  );
}
