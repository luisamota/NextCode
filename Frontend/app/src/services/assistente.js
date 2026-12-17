const AI_API_URL = (
  import.meta.env.VITE_AI_URL || "https://nextcode-1.onrender.com"
).replace(/\/$/, "");

export async function perguntarAoAssistente(mensagem, usuarioId, aula = null) {
  // Envia apenas o contexto pedagógico (sem gabarito, caso exista no objeto)
  const aulaSegura = aula
    ? {
        titulo: aula.titulo || "",
        desafio: aula.desafio || "",
        codigo_atual: aula.codigo_atual || [],
      }
    : null;

  const res = await fetch(`${AI_API_URL}/api/assistente`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      usuario_id: usuarioId,
      mensagem,
      aula: aulaSegura,
    }),
  });

  if (!res.ok) {
    throw new Error("Erro ao se comunicar com o assistente de IA.");
  }

  const data = await res.json();
  return data.resposta;
}