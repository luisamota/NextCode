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

# Libera o localhost e também a URL do seu frontend em produção (definida no .env/Render)
origens_permitidas = ["http://localhost:5173", "https://nextcode-2.onrender.com"]
frontend_url = os.getenv("FRONTEND_URL")
if frontend_url:
    origens_permitidas.append(frontend_url.rstrip("/"))

CORS(app, origins=origens_permitidas, supports_credentials=True)

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

INSTRUCAO_TUTOR = """
Você é o NextBot, tutor de programação da plataforma NextCode.
Seu papel é ENSINAR o aluno a pensar e entender a lógica para que ele mesmo resolva o exercício.

COMO VOCÊ DEVE AGIR:
1. EXPLIQUE O CONCEITO DE VERDADE: Quando o aluno tiver dúvida, explique como aquele recurso funciona na programação (para que serve, como a sintaxe é estruturada e por que usamos aquilo).
2. USE ANALOGIAS E OUTROS EXEMPLOS: Se mostrar um exemplo de código para ilustrar a sintaxe, invente um exemplo de outro assunto (ex: frutas, jogos, notas de prova, carrinho de compras), NUNCA usando as mesmas variáveis, valores ou frases do exercício do aluno.
3. ANALISE O RACIOCÍNIO DO ALUNO: Se o aluno já digitou algo errado na lacuna, aponte conceitualmente o que está faltando ou por que daquela forma não funciona, sem entregar o texto exato que deve ser colado.
4. NUNCA ENTREGUE A RESPOSTA PRONTA: Jamais escreva a solução da lacuna (___) nem resolva o problema pelo aluno, mesmo que ele peça diretamente. Se ele pedir a resposta, recuse com simpatia e dê uma pista prática para o próximo passo.
5. SEJA CLARO E DIRETO: Responda em português do Brasil, de forma didática, amigável e objetiva (entre 3 e 6 linhas).
"""

CONFIG_NEXTBOT = types.GenerateContentConfig(
    system_instruction=INSTRUCAO_TUTOR,
    temperature=0.35,
    top_p=0.85,
    max_output_tokens=320,
)

@app.route("/api/assistente", methods=["POST"])
def assistente():
    dados = request.get_json(silent=True) or {}
    mensagem = (dados.get("mensagem") or "").strip()
    aula = dados.get("aula") or {}

    if not mensagem:
        return jsonify({"erro": "A mensagem não pode estar vazia."}), 400

    titulo = aula.get("titulo") or "Programação"
    desafio = aula.get("desafio") or ""
    tentativa_atual = aula.get("codigo_atual") or ""

    prompt_final = f"""
[CONTEXTO DA AULA ATUAL — USE APENAS PARA GUIAR O ALUNO, NÃO RESOLVA POR ELE]
- Tópico da aula: {titulo}
- Objetivo do desafio: {desafio}
- O que o aluno digitou até agora: {tentativa_atual if tentativa_atual else "(ainda não digitou nada)"}

[PERGUNTA DO ALUNO]
{mensagem}

Instrução: Explique o conceito necessário para o aluno entender como resolver isso por conta própria. Se der um exemplo de código, use um cenário totalmente diferente (ex: frutas ou pontuação de jogo) e NÃO entregue a resposta da lacuna.
""".strip()

    # Tenta primeiro o modelo que já estava ativo na sua conta e usa fallback se necessário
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
    # No Render, ele usa a variável PORT automaticamente; no PC, usa API_PORT ou 5000
    port = int(os.getenv("PORT") or os.getenv("API_PORT") or 5000)
    print(f">>> NextBot Tutor Didático ativo na porta {port} <<<")
    app.run(host="0.0.0.0", port=port, debug=True)