/* Conexão com o back-end Python (Flask + Antigravity + MySQL).
   Defina VITE_API_URL no .env (ex.: VITE_API_URL=http://localhost:5000). */
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

export async function perguntarAoAssistente(texto, usuarioId = 1) {
  const response = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pergunta: texto, usuario_id: usuarioId }),
  });

  if (!response.ok) throw new Error("Erro na resposta do servidor");

  const dados = await response.json();
  return dados.resposta;
}
