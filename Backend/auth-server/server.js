import express from "express";
import cors from "cors";
import { toNodeHandler, fromNodeHeaders } from "better-auth/node";
import { auth, pool } from "./auth.js";

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

app.all("/api/auth/*splat", toNodeHandler(auth));
app.use(express.json());

// Rota que cruza a sessão do Better Auth com a sua tabela USUARIO do MySQL
app.get("/api/usuario/me", async (req, res) => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      return res.status(401).json({ erro: "Usuário não autenticado" });
    }

    const [rows] = await pool.execute(
      "SELECT ID_usuario, nome, email, data_cadastro FROM USUARIO WHERE email = ?",
      [session.user.email]
    );

    if (rows.length === 0) {
      return res.status(404).json({ erro: "Usuário não encontrado na tabela USUARIO" });
    }

    return res.json({
      session: session.user,
      usuarioBanco: rows[0], // Contém ID_usuario, nome, email, data_cadastro
    });
  } catch (err) {
    console.error("Erro ao buscar usuário:", err);
    return res.status(500).json({ erro: "Erro interno ao consultar o banco" });
  }
});

app.listen(3000, () => {
  console.log("Servidor rodando na porta 3000!");
});