import path from "path";
import { fileURLToPath } from "url";
import { betterAuth } from "better-auth";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

// Aponta para o .env unificado na pasta pai (Backend/.env)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: { rejectUnauthorized: false },
});

// Libera localhost e também a URL do frontend em produção (definida no .env/Render)
const origensConfiaveis = ["http://localhost:5173"];
if (process.env.FRONTEND_URL) {
  origensConfiaveis.push(process.env.FRONTEND_URL.replace(/\/$/, ""));
}

export const auth = betterAuth({
  database: pool,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    // SÓ PARA DESENVOLVIMENTO: o link sai no terminal. Em produção, envie por e-mail.
    sendResetPassword: async ({ url }) => {
      if (process.env.NODE_ENV !== "production") console.log("Link de recuperação:", url);
    },
  },
  trustedOrigins: origensConfiaveis,
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          const [accounts] = await pool.execute(
            "SELECT password FROM account WHERE userId = ? LIMIT 1",
            [user.id]
          );
          const senhaCriptografada = accounts[0]?.password || "OAUTH_GOOGLE";

          await pool.execute(
            `INSERT IGNORE INTO USUARIO (nome, email, senha, data_cadastro)
              VALUES (?, ?, ?, NOW())`,
            [user.name, user.email, senhaCriptografada]
          );
        },
      },
    },
  },
});