import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

app = Flask(__name__)
# Permite requisições vindas do Front-end Vite
CORS(app, origins=["http://localhost:5173"], supports_credentials=True)

# Inicializa o cliente oficial do Gemini
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

INSTRUCAO_TUTOR = (
    "Você é o NextBot, tutor de programação da plataforma NextCode. "
    "Responda em português de forma clara, encorajadora e objetiva. "
    "Quando o aluno estiver em um exercício, dê dicas passo a passo e explique a lógica, "
    "mas nunca entregue a resposta pronta diretamente."
)

@app.route("/api/assistente", methods=["POST"])
def assistente():
    dados = request.get_json(silent=True) or {}
    mensagem = (dados.get("mensagem") or "").strip()
    usuario_id = dados.get("usuario_id")
    aula = dados.get("aula")  # Contexto opcional vindo da tela Aula.jsx

    if not mensagem:
        return jsonify({"erro": "A mensagem não pode estar vazia."}), 400

    prompt_final = mensagem
    if aula:
        prompt_final = (
            f"Contexto da aula atual do aluno (ID {usuario_id}):\n"
            f"- Título: {aula.get('titulo')}\n"
            f"- Desafio: {aula.get('desafio')}\n"
            f"- Respostas atuais nas lacunas: {aula.get('codigo_atual')}\n\n"
            f"Pergunta do aluno: {mensagem}"
        )

    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt_final,
            config=types.GenerateContentConfig(
                system_instruction=INSTRUCAO_TUTOR,
                temperature=0.6,
            ),
        )
        return jsonify({"resposta": response.text})
    except Exception as e:
        print("Erro ao consultar Gemini:", e)
        return jsonify({"erro": "Não foi possível gerar uma resposta agora."}), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)