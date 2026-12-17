import { useEffect, useRef, useState } from "react";
import { Icon } from "../ui/Icon";
import Robot from "../ui/Robot";
import { perguntarAoAssistente } from "../../services/assistente";
import "./AssistantDock.css";

const SUGESTOES = [
  { icon: "bulb", cls: "nt-suggest__icon--bulb", texto: "Me dê uma dica" },
  { icon: "book", texto: "Explique a atividade" },
  { icon: "code", texto: "Analise meu código" },
];

/* Painel do assistente (ou o botão flutuante, quando fechado).
   O histórico fica guardado aqui, então não se perde ao fechar o painel. */
export default function AssistantDock({
  usuarioId = 1,
  flutuante = false, // começa fechado, só com o botão
  onAsk = (texto) => perguntarAoAssistente(texto, usuarioId), // (texto) => Promise<string>
}) {
  const [open, setOpen] = useState(
    () => !flutuante && (typeof window === "undefined" || window.matchMedia("(min-width: 1101px), (max-width: 820px)").matches)
  );
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const send = async (text) => {
    const content = text.trim();
    if (!content || typing) return;
    setMessages((m) => [...m, { role: "user", content }]);
    setDraft("");
    setTyping(true);
    try {
      const reply = await onAsk(content);
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "Não consegui responder agora. Tente novamente." }]);
    } finally {
      setTyping(false);
    }
  };

  if (!open) {
    return (
      <button type="button" className="nt-fab" onClick={() => setOpen(true)} aria-label="Abrir assistente">
        <Robot size={40} />
      </button>
    );
  }

  return (
    <aside className="nt-chat" aria-label="Assistente NextCode">
      <header className="nt-chat__head">
        <Robot size={52} />
        <div>
          <strong>Assistente NextCode</strong>
          <span className="nt-online">Online</span>
        </div>
        <button type="button" className="nt-x" onClick={() => setOpen(false)} aria-label="Fechar assistente">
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
                <span className={s.cls}><Icon name={s.icon} size={22} /></span>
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
  );
}
