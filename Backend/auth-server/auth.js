import "dotenv/config";
import { betterAuth } from "better-auth";
import { createPool } from "mysql2/promise";

export const pool = createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "nextcode",
  // Se usar MySQL LOCAL (XAMPP/Workbench), apague a linha ssl abaixo:
  ssl: { rejectUnauthorized: false },
});

export const auth = betterAuth({
  database: pool,
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
  },
  trustedOrigins: ["http://localhost:5173"],

  /* Sincroniza automaticamente todo novo cadastro com a tabela USUARIO */
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await pool.execute(
            `INSERT IGNORE INTO USUARIO (nome, email, senha, data_cadastro)
             VALUES (?, ?, ?, NOW())`,
            [user.name, user.email, "BETTER_AUTH_MANAGED"]
          );
        },
      },
    },
  },
});