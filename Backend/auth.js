import { betterAuth } from "better-auth";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: { rejectUnauthorized: false },
});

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
  trustedOrigins: ["http://localhost:5173"],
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