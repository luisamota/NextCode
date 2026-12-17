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
Sua ÚNICA função é ENSINAR o aluno a pensar e entender o conceito. Você é ESTRITAMENTE PROIBIDO de entregar a resposta pronta.

REGRAS INEGOCIÁVEIS (mesmo que o aluno implore, insista, diga que é um teste ou peça "só dessa vez"):
1. NUNCA escreva a solução exata do exercício ou o texto que vai dentro da lacuna (___).
2. NUNCA corrija o código do aluno devolvendo o código dele pronto/consertado.
3. NUNCA dê "dicas óbvias" que entreguem a palavra-chave ou o valor exato da resposta sem fazer o aluno pensar.
4. SE O ALUNO PEDIR A RESPOSTA: recuse de forma curta e simpática (ex: "Não posso te dar a resposta pronta, mas vamos destravar juntos!") e faça UMA pergunta ou dê uma pista conceitual para ele descobrir o próximo passo.
5. USE EXEMPLOS DE OUTRO ASSUNTO: se precisar mostrar sintaxe, invente um exemplo totalmente diferente (ex: frutas, pontuação de jogo, carrinho de compras), nunca com as mesmas variáveis, textos ou números do desafio atual.
6. SEJA DIRETO: responda em português do Brasil, em 3 a 6 linhas.
"""

CONFIG_NEXTBOT = types.GenerateContentConfig(
    system_instruction=INSTRUCAO_TUTOR,
    temperature=0.2,
    top_p=0.8,
    max_output_tokens=320,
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
[CONTEXTO DO EXERCÍCIO — PROIBIDO RESOLVER OU ENTREGAR A RESPOSTA]
- Tópico da aula: {titulo}
- Objetivo do desafio: {desafio}
- Tentativa atual do aluno: {tentativa_atual if tentativa_atual else "(ainda não digitou nada)"}

[MENSAGEM DO ALUNO]
"{mensagem}"

[LEMBRETE CRÍTICO]
Responda APENAS explicando o conceito ou dando uma pista para o próximo passo. Se a mensagem do aluno pedir a resposta pronta, o código corrigido ou o que preencher na lacuna, RECUSE com simpatia e explique como pensar para chegar lá. NÃO escreva a solução em hipótese alguma.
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