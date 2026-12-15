const AI_API_URL = import.meta.env.VITE_AI_URL || "http://localhost:5000";

export async function perguntarAoAssistente(mensagem, usuarioId, aula = null) {
  const res = await fetch(`${AI_API_URL}/api/assistente`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      usuario_id: usuarioId,
      mensagem,
      aula,
    }),
  });

  if (!res.ok) {
    throw new Error("Erro ao se comunicar com o assistente de IA.");
  }

  const data = await res.json();
  return data.resposta;
}