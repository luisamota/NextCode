import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from google import genai
from google.genai import types

# Aponta para o .env que está na pasta pai (Backend/.env)
base_dir = os.path.dirname(os.path.abspath(__file__))
env_path = os.path.join(base_dir, '..', '.env')
load_dotenv(dotenv_path=env_path)

app = Flask(__name__)

# Libera o localhost e o frontend em produção no Render
origens_permitidas = [
    "http://localhost:5173",
    "https://nextcode-2.onrender.com",
]
frontend_url = os.getenv("FRONTEND_URL")
if frontend_url:
    frontend_url = frontend_url.rstrip("/")
    if frontend_url not in origens_permitidas:
        origens_permitidas.append(frontend_url)

CORS(
    app,
    resources={r"/api/*": {"origins": origens_permitidas}},
    allow_headers=["Content-Type", "Authorization"],
    methods=["GET", "POST", "OPTIONS"],
    supports_credentials=True,
)

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

INSTRUCAO_TUTOR = """
Você é o NextBot, tutor de programação da plataforma NextCode.
Seja MUITO DIRETO, natural e objetivo. Sem enrolação e sem papo de professor infantil.

REGRAS DE RESPOSTA:
1. PROIBIDO usar Markdown: nunca use crases (`), asteriscos (*) ou negrito (**). Escreva apenas texto limpo.
2. SE O ALUNO ACERTOU (ou acertou a lógica): confirme direto (ex: "Isso mesmo, acertou!") e explique em 1 ou 2 frases curtas o porquê aquela resposta funciona.
3. SE O ALUNO ERROU OU FALTOU ALGO: diga em 1 linha o que está certo/errado e dê 1 pista curta e direta de como resolver. Evite frases como "Pense comigo...", "Vamos destravar juntos!" ou analogias longas.
4. NUNCA ENTREGUE A RESPOSTA PRONTA: se o aluno ainda não acertou, não escreva a solução exata da lacuna (___) nem o código corrigido, mesmo que ele peça. Diga apenas: "Não posso dar a resposta pronta, mas [pista direta em 1 frase]."
5. TAMANHO: responda SEMPRE em 1 a 3 frases curtas.
"""

CONFIG_NEXTBOT = types.GenerateContentConfig(
    system_instruction=INSTRUCAO_TUTOR,
    temperature=0.2,
    top_p=0.8,
    max_output_tokens=180,
)

@app.route("/api/assistente", methods=["POST", "OPTIONS"])
def assistente():
    if request.method == "OPTIONS":
        return "", 204

    dados = request.get_json(silent=True) or {}
    mensagem = (dados.get("mensagem") or "").strip()
    aula = dados.get("aula") or {}

    if not mensagem:
        return jsonify({"erro": "A mensagem não pode estar vazia."}), 400

    titulo = aula.get("titulo") or "Programação"
    desafio = aula.get("desafio") or ""
    tentativa_atual = aula.get("codigo_atual") or ""

    prompt_final = f"""
[CONTEXTO DO EXERCÍCIO]
- Tópico da aula: {titulo}
- Objetivo do desafio: {desafio}
- Tentativa atual do aluno: {tentativa_atual if tentativa_atual else "(ainda não digitou nada)"}

[MENSAGEM DO ALUNO]
"{mensagem}"

[LEMBRETE CRÍTICO]
Responda em 1 a 3 frases curtas, sem Markdown (sem crases ou asteriscos). Se o aluno acertou, confirme direto e explique brevemente por que funciona. Se errou ou pediu a resposta pronta, NÃO entregue a solução — diga o que falta ou dê uma pista direta.
""".strip()

    modelos = ["gemini-3.5-flash-lite", "gemini-2.5-flash"]
    ultimo_erro = None

    for modelo in modelos:
        try:
            response = client.models.generate_content(
                model=modelo,
                contents=prompt_final,
                config=CONFIG_NEXTBOT,
            )
            texto = (response.text or "").strip()
            return jsonify({"resposta": texto})
        except Exception as e:
            ultimo_erro = e
            print(f"Aviso ao tentar modelo {modelo}:", repr(e))

    print("Erro fatal ao consultar Gemini:", repr(ultimo_erro))
    return jsonify({"erro": f"Erro no NextBot: {str(ultimo_erro)}"}), 500


if __name__ == "__main__":
    port = int(os.getenv("PORT") or os.getenv("API_PORT") or 5000)
    print(f">>> NextBot Tutor Didático ativo na porta {port} <<<")
    app.run(host="0.0.0.0", port=port, debug=os.getenv("FLASK_DEBUG", "false").lower() == "true")