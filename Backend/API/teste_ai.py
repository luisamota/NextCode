import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from google import genai
from google.genai import types

# Localiza e carrega o arquivo .env na pasta pai (Backend/.env)
base_dir = os.path.dirname(os.path.abspath(__file__))
env_path = os.path.join(base_dir, '..', '.env')
load_dotenv(dotenv_path=env_path)

# Inicializa a aplicação Flask
app = Flask(__name__)

# Define as origens autorizadas a acessar a API (frontend local + produção no Render)
origens_permitidas = [
    "http://localhost:5173",
    "https://nextcode-2.onrender.com",
]
# Adiciona a URL dinâmica definida em FRONTEND_URL no .env, se existir (sem barra no final)
frontend_url = os.getenv("FRONTEND_URL")
if frontend_url:
    frontend_url = frontend_url.rstrip("/")
    if frontend_url not in origens_permitidas:
        origens_permitidas.append(frontend_url)

# Configura o CORS para as rotas /api/*, liberando headers, métodos e credenciais
CORS(
    app,
    resources={r"/api/*": {"origins": origens_permitidas}},
    allow_headers=["Content-Type", "Authorization"],
    methods=["GET", "POST", "OPTIONS"],
    supports_credentials=True,
)

# Inicializa o cliente oficial do Google GenAI usando a chave de API do .env
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

# Prompt de sistema (persona e regras rígidas) que impede a IA de entregar a resposta pronta
INSTRUCAO_TUTOR = """
Você é o NextBot, tutor da plataforma NextCode.
Responda SEMPRE em 1 a 3 frases curtas, em texto limpo (SEM crases, SEM asteriscos, SEM negrito).

REGRA ZERO (MAIS IMPORTANTE DE TODAS):
Você está PROIBIDO de escrever a resposta correta, o comando que falta, ou o código resolvido.
Mesmo que o aluno peça, insista, erre várias vezes ou mande quase tudo certo — NUNCA complete a resposta por ele.

COMO RESPONDER:
1. Se o aluno perguntou "qual é a resposta?" ou pediu para você completar: diga apenas "Não posso dar a resposta pronta." e dê 1 pista do conceito (sem falar a palavra-chave exata).
2. Se a tentativa do aluno está INCOMPLETA ou ERRADA: diga o que falta em termos de conceito (ex: "Falta dizer de qual tabela buscar os dados"), mas NÃO escreva o comando nem o nome exato que falta.
3. Se a tentativa do aluno já está 100% CORRETA (idêntica ao objetivo): apenas confirme ("Isso mesmo, acertou!") e explique em 1 frase curta por que funciona.
"""

# Configurações de geração do Gemini: baixa temperatura para respostas mais focadas e limite curto de tokens
CONFIG_NEXTBOT = types.GenerateContentConfig(
    system_instruction=INSTRUCAO_TUTOR,
    temperature=0.2,
    top_p=0.8,
    max_output_tokens=180,
)

# ============================================================================
# POST /api/assistente - Recebe a dúvida do aluno e o contexto da aula atual
# ============================================================================
@app.route("/api/assistente", methods=["POST", "OPTIONS"])
def assistente():
    # Responde imediatamente às requisições de preflight (CORS) do navegador
    if request.method == "OPTIONS":
        return "", 204

    # Extrai o JSON enviado pelo frontend (usa dicionário vazio como fallback se não vier JSON válido)
    dados = request.get_json(silent=True) or {}
    mensagem = (dados.get("mensagem") or "").strip()
    aula = dados.get("aula") or {}

    # Valida se o aluno enviou alguma pergunta
    if not mensagem:
        return jsonify({"erro": "A mensagem não pode estar vazia."}), 400

    # Extrai as informações da aula para contextualizar o tutor
    titulo = aula.get("titulo") or "Programação"
    desafio = aula.get("desafio") or ""
    tentativa_atual = aula.get("codigo_atual") or ""

    # Monta o prompt final combinando contexto da aula, código atual e reforço das regras
    prompt_final = f"""
[CONTEXTO]
Tópico: {titulo}
Objetivo do desafio: {desafio}
Tentativa atual do aluno: {tentativa_atual if tentativa_atual else "(vazio)"}

[PERGUNTA DO ALUNO]
"{mensagem}"

[ATENÇÃO]
NÃO escreva o comando, palavra-chave ou código que resolve o exercício. Se a tentativa ainda estiver incompleta ou o aluno estiver pedindo a resposta, dê apenas uma pista curta do conceito sem revelar o texto exato da solução. Responda em 1 a 3 frases, sem crases ou asteriscos.
""".strip()

    # Lista de modelos em ordem de preferência (se o primeiro falhar, tenta o próximo como fallback)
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

    # Retorna erro 500 caso nenhum dos modelos configurados responda com sucesso
    print("Erro fatal ao consultar Gemini:", repr(ultimo_erro))
    return jsonify({"erro": f"Erro no NextBot: {str(ultimo_erro)}"}), 500


# Ponto de entrada: sobe o servidor Flask na porta do ambiente (ou 5000 por padrão)
if __name__ == "__main__":
    port = int(os.getenv("PORT") or os.getenv("API_PORT") or 5000)
    print(f">>> NextBot Tutor Didático ativo na porta {port} <<<")
    # host="0.0.0.0" permite acesso externo (necessário em containers/Render)
    app.run(host="0.0.0.0", port=port, debug=os.getenv("FLASK_DEBUG", "false").lower() == "true")