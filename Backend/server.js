import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { toNodeHandler, fromNodeHeaders } from "better-auth/node";
import { auth, pool } from "./auth.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const origensPermitidas = [
  "https://nextcode-2.onrender.com",
  "http://localhost:5173",
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Permite requisições sem origin (ex.: curl/Postman) ou que estejam na lista
      if (!origin || origensPermitidas.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`Origem não permitida pelo CORS: ${origin}`));
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// Rotas do Better Auth (precisam vir antes de express.json())
app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());

// Helper: busca o usuário autenticado e garante matrícula apenas nas trilhas obrigatórias
async function getUsuarioAutenticado(req) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });
  if (!session) return null;

  await pool.execute(
    `INSERT IGNORE INTO USUARIO (nome, email, senha, data_cadastro)
     VALUES (?, ?, 'AUTH_SESSION', NOW())`,
    [session.user.name, session.user.email]
  );

  const [users] = await pool.execute(
    "SELECT ID_usuario, nome, email, data_cadastro FROM USUARIO WHERE email = ? LIMIT 1",
    [session.user.email]
  );
  const usuario = users[0];

  const [obrigatorias] = await pool.execute(
    "SELECT ID_trilha FROM TRILHA WHERE obrigatoria = 1"
  );

  for (const t of obrigatorias) {
    await pool.execute(
      `INSERT IGNORE INTO USUARIO_TRILHA (ID_usuario, ID_trilha, data_inicio, status)
       VALUES (?, ?, NOW(), 'andamento')`,
      [usuario.ID_usuario, t.ID_trilha]
    );
  }

  return { session: session.user, usuario };
}

// Helper: calcula XP, taxa de acerto, conquistas, sequência e vidas reais da tabela TENTATIVA
async function calcularEstatisticasUsuario(usuarioId) {
  const [tentativasRows] = await pool.execute(
    `SELECT 
       COUNT(*) AS totalTentativas,
       COALESCE(SUM(CASE WHEN acerto = 1 THEN 1 ELSE 0 END), 0) AS totalAcertos,
       COALESCE(SUM(CASE WHEN DATE(data_tentativa) = CURDATE() THEN 1 ELSE 0 END), 0) AS tentativasHoje,
       COUNT(DISTINCT CASE WHEN acerto = 1 THEN ID_exercicio END) AS exerciciosUnicosConcluidos,
       COUNT(DISTINCT DATE(data_tentativa)) AS diasAtivos
     FROM TENTATIVA
     WHERE ID_usuario = ?`,
    [usuarioId]
  );

  const statsRow = tentativasRows[0];
  const totalTentativas = Number(statsRow.totalTentativas || 0);
  const totalAcertos = Number(statsRow.totalAcertos || 0);
  const tentativasHoje = Number(statsRow.tentativasHoje || 0);
  const exerciciosConcluidos = Number(statsRow.exerciciosUnicosConcluidos || 0);
  const diasAtivos = Number(statsRow.diasAtivos || 0);

  const xp = exerciciosConcluidos * 50 + Math.max(0, totalAcertos - exerciciosConcluidos) * 10;
  const taxaAcerto = totalTentativas > 0 ? Math.round((totalAcertos / totalTentativas) * 100) : 100;
  const conquistas = Math.min(12, 1 + Math.floor(exerciciosConcluidos / 1));
  const sequencia = Math.max(1, diasAtivos);

  // Desconta 1 vida a cada tentativa enviada hoje (acertando ou errando), mínimo 0
  const vidas = Math.max(0, 25 - tentativasHoje);

  const [trilhasRows] = await pool.execute(
    "SELECT COUNT(*) AS qtd FROM USUARIO_TRILHA WHERE ID_usuario = ?",
    [usuarioId]
  );

  return {
    xp,
    taxaAcerto,
    conquistas,
    sequencia,
    vidas,
    exerciciosConcluidos,
    trilhasIniciadas: Number(trilhasRows[0]?.qtd || 1),
  };
}

// 1. Dados do usuário logado + estatísticas reais
async function buscarPerfil(id) {
  try {
    const [rows] = await pool.execute(
      "SELECT usuario, bio, objetivo, notificar, metaXp FROM PERFIL_USUARIO WHERE ID_usuario = ?",
      [id]
    );
    return rows[0] ? { ...rows[0], notificar: Boolean(rows[0].notificar) } : {};
  } catch (err) {
    console.error("Erro em buscarPerfil (verifique a tabela PERFIL_USUARIO):", err.message);
    return {};
  }
}

app.get("/api/usuario/me", async (req, res) => {
  try {
    const authData = await getUsuarioAutenticado(req);
    if (!authData) return res.status(401).json({ error: "Não autenticado" });

    const stats = await calcularEstatisticasUsuario(authData.usuario.ID_usuario);

    return res.json({
      session: authData.session,
      usuarioBanco: { ...authData.usuario, ...(await buscarPerfil(authData.usuario.ID_usuario)) },
      stats,
    });
  } catch (err) {
    console.error("Erro em /api/usuario/me:", err);
    return res.status(500).json({ error: err.message || "Erro interno ao buscar usuário" });
  }
});

// 2. Atualizar nome do usuário no perfil
app.put("/api/usuario/perfil", async (req, res) => {
  try {
    const authData = await getUsuarioAutenticado(req);
    if (!authData) return res.status(401).json({ error: "Não autenticado" });

    const novoNome = (req.body?.nome || "").trim();
    if (!novoNome || novoNome.length < 2) {
      return res.status(400).json({ error: "Informe um nome válido." });
    }

    const usuario = String(req.body.usuario || "").trim().replace(/^@/, "") || null;
    const bio = String(req.body.bio || "").trim();
    const objetivo = req.body.objetivo || "web";
    const metaXp = Number(req.body.metaXp || 30);
    const notificar = req.body.notificar === false ? 0 : 1;
    if (
      (usuario && !/^[\w.]{3,30}$/.test(usuario)) || bio.length > 160 ||
      !["web", "python", "dados"].includes(objetivo) || ![10, 30, 50].includes(metaXp)
    ) {
      return res.status(400).json({ error: "Confira o nome de usuário (3 a 30 letras, números, _ ou .) e a bio (até 160)." });
    }

    if (usuario) {
      const [outro] = await pool.execute(
        "SELECT 1 FROM PERFIL_USUARIO WHERE usuario = ? AND ID_usuario <> ?",
        [usuario, authData.usuario.ID_usuario]
      );
      if (outro.length) return res.status(409).json({ error: "Esse nome de usuário já está em uso." });
    }

    await pool.execute(
      `INSERT INTO PERFIL_USUARIO (ID_usuario, usuario, bio, objetivo, notificar, metaXp)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE usuario = VALUES(usuario), bio = VALUES(bio),
         objetivo = VALUES(objetivo), notificar = VALUES(notificar), metaXp = VALUES(metaXp)`,
      [authData.usuario.ID_usuario, usuario, bio, objetivo, notificar, metaXp]
    );
    await pool.execute(
      "UPDATE USUARIO SET nome = ? WHERE ID_usuario = ?",
      [novoNome, authData.usuario.ID_usuario]
    );

    return res.json({ ok: true, nome: novoNome });
  } catch (err) {
    console.error("Erro em PUT /api/usuario/perfil:", err);
    return res.status(500).json({ error: "Erro ao atualizar perfil" });
  }
});

// 3. Dashboard / Ranking real do banco
app.get("/api/dashboard", async (req, res) => {
  try {
    const authData = await getUsuarioAutenticado(req);
    if (!authData) return res.status(401).json({ error: "Não autenticado" });

    const usuarioId = authData.usuario.ID_usuario;
    const stats = await calcularEstatisticasUsuario(usuarioId);

    const [rankingRows] = await pool.execute(`
      SELECT 
        u.ID_usuario,
        u.nome,
        COALESCE(COUNT(DISTINCT CASE WHEN t.acerto = 1 THEN t.ID_exercicio END), 0) * 50 AS xp
      FROM USUARIO u
      LEFT JOIN TENTATIVA t ON t.ID_usuario = u.ID_usuario
      GROUP BY u.ID_usuario, u.nome
      ORDER BY xp DESC, u.ID_usuario ASC
    `);

    const cores = ["#7c3aed", "#14a39a", "#2f7be0", "#f0a23a", "#a24be0"];
    const jogadores = rankingRows.slice(0, 7).map((r, idx) => ({
      nome: r.nome,
      xp: Number(r.xp),
      cor: cores[idx % cores.length],
    }));

    const idxVoce = rankingRows.findIndex((r) => r.ID_usuario === usuarioId);
    const voce = {
      nome: authData.usuario.nome,
      posicao: idxVoce >= 0 ? idxVoce + 1 : rankingRows.length + 1,
      xp: stats.xp,
    };

    const [progRows] = await pool.execute(
      `SELECT COALESCE(AVG(p.percentual_conclusao), 0) AS media
       FROM PROGRESSO p
       JOIN USUARIO_TRILHA ut ON ut.ID_usuario_trilha = p.ID_usuario_trilha
       WHERE ut.ID_usuario = ?`,
      [usuarioId]
    );
    const progressoGeral = Math.round(Number(progRows[0]?.media || 0));

    return res.json({
      usuario: authData.usuario,
      stats: { ...stats, progresso: progressoGeral },
      ranking: { jogadores, voce },
    });
  } catch (err) {
    console.error("Erro em /api/dashboard:", err);
    return res.status(500).json({ error: "Erro ao carregar dashboard" });
  }
});

// 4. Listar todas as trilhas + status e progresso real do aluno
app.get("/api/trilhas", async (req, res) => {
  try {
    const authData = await getUsuarioAutenticado(req);
    if (!authData) return res.status(401).json({ error: "Não autenticado" });

    const usuarioId = authData.usuario.ID_usuario;

    const [rows] = await pool.execute(
      `SELECT 
         t.ID_trilha,
         t.nome_trilha,
         t.obrigatoria,
         tec.nome_tecnologia,
         tec.tipo_tecnologia,
         ut.ID_usuario_trilha,
         ut.status AS status_matricula,
         (SELECT COUNT(*) FROM CONTEUDO c WHERE c.ID_trilha = t.ID_trilha) AS total_conteudos,
         (
           SELECT COUNT(DISTINCT c2.ID_conteudo)
           FROM CONTEUDO c2
           JOIN EXERCICIO e2 ON e2.ID_conteudo = c2.ID_conteudo
           JOIN TENTATIVA ten ON ten.ID_exercicio = e2.ID_exercicio
           WHERE c2.ID_trilha = t.ID_trilha AND ten.ID_usuario = ? AND ten.acerto = 1
         ) AS conteudos_feitos
       FROM TRILHA t
       LEFT JOIN TECNOLOGIA tec ON tec.ID_tecnologia = t.ID_tecnologia
       LEFT JOIN USUARIO_TRILHA ut ON ut.ID_trilha = t.ID_trilha AND ut.ID_usuario = ?
       ORDER BY t.obrigatoria DESC, t.ID_trilha ASC`,
      [usuarioId, usuarioId]
    );

    const mapaIcones = {
      "Lógica de Programação": "code",
      Python: "python",
      SQL: "db",
      "HTML5 & CSS3": "html",
    };

    const trilhasFormatadas = rows.map((r) => {
      const total = Number(r.total_conteudos || 0);
      const feitos = Number(r.conteudos_feitos || 0);
      const progresso = total > 0 ? Math.min(100, Math.round((feitos / total) * 100)) : 0;

      let status = "bloqueada";
      if (r.ID_usuario_trilha) {
        status = progresso >= 100 ? "concluida" : "andamento";
      }

      return {
        id: r.ID_trilha,
        titulo: r.nome_trilha,
        descricao: `Domine ${r.nome_tecnologia || r.nome_trilha} (${r.tipo_tecnologia || "Programação"}) com desafios práticos.`,
        progresso,
        status,
        icone: mapaIcones[r.nome_tecnologia] || "code",
        totalConteudos: total,
        conteudosFeitos: feitos,
      };
    });

    return res.json({ trilhas: trilhasFormatadas });
  } catch (err) {
    console.error("Erro em /api/trilhas:", err);
    return res.status(500).json({ error: "Erro ao buscar trilhas" });
  }
});

// 5. Desbloquear / iniciar uma trilha manualmente (caso necessário)
app.post("/api/trilhas/:id/iniciar", async (req, res) => {
  try {
    const authData = await getUsuarioAutenticado(req);
    if (!authData) return res.status(401).json({ error: "Não autenticado" });

    const trilhaId = Number(req.params.id);
    const usuarioId = authData.usuario.ID_usuario;

    await pool.execute(
      `INSERT IGNORE INTO USUARIO_TRILHA (ID_usuario, ID_trilha, data_inicio, status)
       VALUES (?, ?, NOW(), 'andamento')`,
      [usuarioId, trilhaId]
    );

    const [utRows] = await pool.execute(
      "SELECT ID_usuario_trilha FROM USUARIO_TRILHA WHERE ID_usuario = ? AND ID_trilha = ? LIMIT 1",
      [usuarioId, trilhaId]
    );

    if (utRows[0]) {
      await pool.execute(
        `INSERT IGNORE INTO PROGRESSO (ID_usuario_trilha, ID_nivel, conteudos_concluidos, exercicios_concluidos, percentual_conclusao, data_atualizacao)
         VALUES (?, 1, 0, 0, 0.00, NOW())`,
        [utRows[0].ID_usuario_trilha]
      );
    }

    return res.json({ ok: true });
  } catch (err) {
    console.error("Erro em /api/trilhas/:id/iniciar:", err);
    return res.status(500).json({ error: "Erro ao desbloquear trilha" });
  }
});

// 6. Buscar a aula/exercício atual de uma trilha (NÃO desbloqueia se estiver bloqueada)
app.get("/api/trilhas/:id/conteudos", async (req, res) => {
  try {
    const authData = await getUsuarioAutenticado(req);
    if (!authData) return res.status(401).json({ error: "Não autenticado" });
    const uid = authData.usuario.ID_usuario;
    const [aulas] = await pool.execute(
      `SELECT c.ID_conteudo AS id, c.titulo, n.nome_nivel AS modulo, t.nome_trilha,
         EXISTS(SELECT 1 FROM EXERCICIO e JOIN TENTATIVA x ON x.ID_exercicio = e.ID_exercicio
                WHERE e.ID_conteudo = c.ID_conteudo AND x.ID_usuario = ? AND x.acerto = 1) AS feita
       FROM CONTEUDO c
       JOIN TRILHA t ON t.ID_trilha = c.ID_trilha
       JOIN NIVEL n ON n.ID_nivel = c.ID_nivel
       WHERE c.ID_trilha = ? ORDER BY c.ID_nivel, c.ordem`,
      [uid, req.params.id]
    );
    if (!aulas.length) return res.status(404).json({ error: "Trilha sem conteúdo." });
    const [matricula] = await pool.execute(
      "SELECT 1 FROM USUARIO_TRILHA WHERE ID_usuario = ? AND ID_trilha = ?",
      [uid, req.params.id]
    );
    return res.json({
      titulo: aulas[0].nome_trilha,
      liberada: matricula.length > 0,
      aulas: aulas.map((a) => ({ ...a, feita: Boolean(a.feita) })),
      stats: await calcularEstatisticasUsuario(uid),
    });
  } catch (err) {
    console.error("Erro ao listar conteúdos:", err);
    return res.status(500).json({ error: "Erro ao listar conteúdos" });
  }
});

app.get("/api/trilhas/:id/aula", async (req, res) => {
  try {
    const authData = await getUsuarioAutenticado(req);
    if (!authData) return res.status(401).json({ error: "Não autenticado" });

    const trilhaId = Number(req.params.id);
    const usuarioId = authData.usuario.ID_usuario;

    const [matricula] = await pool.execute(
      "SELECT ID_usuario_trilha, status FROM USUARIO_TRILHA WHERE ID_usuario = ? AND ID_trilha = ? LIMIT 1",
      [usuarioId, trilhaId]
    );

    if (!matricula.length) {
      return res.status(403).json({
        error: "Trilha bloqueada. Conclua a trilha anterior para liberá-la!",
        bloqueada: true,
      });
    }

    const [conteudos] = await pool.execute(
      `SELECT 
         c.ID_conteudo, c.ID_trilha, c.ID_nivel, c.titulo, c.tipo_conteudo, c.ordem,
         t.nome_trilha,
         e.ID_exercicio, e.enunciado, e.tipo_exercicio, e.dificuldade,
         (
           SELECT COUNT(*) FROM TENTATIVA ten
           WHERE ten.ID_usuario = ? AND ten.ID_exercicio = e.ID_exercicio AND ten.acerto = 1
         ) AS ja_acertou
       FROM CONTEUDO c
       JOIN TRILHA t ON t.ID_trilha = c.ID_trilha
       LEFT JOIN EXERCICIO e ON e.ID_conteudo = c.ID_conteudo
       WHERE c.ID_trilha = ?
       ORDER BY c.ordem ASC`,
      [usuarioId, trilhaId]
    );

    if (!conteudos.length) {
      return res.status(404).json({ error: "Nenhum conteúdo cadastrado nesta trilha ainda." });
    }

    const total = conteudos.length;
    const concluidos = conteudos.filter((c) => Number(c.ja_acertou) > 0).length;
    const atual = conteudos.find((c) => Number(c.ja_acertou) === 0) || conteudos[total - 1];

    let dadosExercicio = {};
    try {
      dadosExercicio = JSON.parse(atual.enunciado || "{}");
    } catch {
      dadosExercicio = {
        desafio: atual.enunciado || "Complete o exercício",
        descricao: "Preencha a lacuna abaixo e clique em Verificar Resposta.",
        codigo: ["# Digite sua resposta", "___"],
        dicaInline: "sua resposta",
        dica: "Revise o conteúdo da aula.",
        saidaEsperada: ["Sucesso"],
      };
    }

    return res.json({
      aula: {
        idTrilha: atual.ID_trilha,
        idConteudo: atual.ID_conteudo,
        idNivel: atual.ID_nivel,
        idExercicio: atual.ID_exercicio,
        trilhaTitulo: atual.nome_trilha,
        numero: atual.ordem,
        total,
        progresso: Math.round((concluidos / total) * 100),
        titulo: atual.titulo,
        tipo: atual.tipo_conteudo,
        xp: atual.dificuldade === "dificil" ? 100 : atual.dificuldade === "medio" ? 75 : 50,
        desafio: dadosExercicio.desafio,
        descricao: dadosExercicio.descricao,
        codigo: dadosExercicio.codigo,
        dicaInline: dadosExercicio.dicaInline,
        dica: dadosExercicio.dica,
        saidaEsperada: dadosExercicio.saidaEsperada || ["Sucesso"],
      },
    });
  } catch (err) {
    console.error("Erro em /api/trilhas/:id/aula:", err);
    return res.status(500).json({ error: "Erro ao carregar aula" });
  }
});

// 7. Verificar resposta -> grava TENTATIVA, desconta 1 vida (acertando ou errando), atualiza PROGRESSO e libera próxima trilha
app.post("/api/exercicios/:id/responder", async (req, res) => {
  try {
    const authData = await getUsuarioAutenticado(req);
    if (!authData) return res.status(401).json({ error: "Não autenticado" });

    const exercicioId = Number(req.params.id);
    const usuarioId = authData.usuario.ID_usuario;
    const { respostas = [], modo = "check" } = req.body;
    const respostaUsuario = (respostas[0] || "").trim();

    const statsAtuais = await calcularEstatisticasUsuario(usuarioId);
    if (modo === "check" && statsAtuais.vidas <= 0) {
      return res.json({
        correto: false,
        vidas: 0,
        mensagem: "Você ficou sem vidas por hoje! Revise o conteúdo e volte amanhã.",
      });
    }

    const [exRows] = await pool.execute(
      `SELECT e.ID_exercicio, e.enunciado, e.dificuldade, c.ID_conteudo, c.ID_trilha, c.ID_nivel
       FROM EXERCICIO e
       JOIN CONTEUDO c ON c.ID_conteudo = e.ID_conteudo
       WHERE e.ID_exercicio = ? LIMIT 1`,
      [exercicioId]
    );

    if (!exRows.length) {
      return res.status(404).json({ error: "Exercício não encontrado." });
    }

    const ex = exRows[0];
    let dadosEx = {};
    try {
      dadosEx = JSON.parse(ex.enunciado || "{}");
    } catch {
      dadosEx = {};
    }

    const esperada = (dadosEx.respostaEsperada || "").replace(/\s/g, "").toLowerCase();
    const enviadaNormalizada = respostaUsuario.replace(/\s/g, "").toLowerCase();
    const correto = esperada ? enviadaNormalizada === esperada : respostaUsuario.length > 0;

    if (modo === "run") {
      return res.json({
        saida: correto
          ? (dadosEx.saidaEsperada || ["Executado com sucesso"]).join("\n")
          : `Erro: saída diferente do esperado para "${respostaUsuario || "vazio"}".`,
        erro: !correto,
      });
    }

    await pool.execute(
      `INSERT INTO TENTATIVA (ID_usuario, ID_exercicio, resposta, acerto, data_tentativa)
       VALUES (?, ?, ?, ?, NOW())`,
      [usuarioId, exercicioId, respostaUsuario, correto ? 1 : 0]
    );

    let trilhaConcluidaAgora = false;
    let proximaTrilhaNome = null;

    if (correto) {
      const [utRows] = await pool.execute(
        "SELECT ID_usuario_trilha FROM USUARIO_TRILHA WHERE ID_usuario = ? AND ID_trilha = ? LIMIT 1",
        [usuarioId, ex.ID_trilha]
      );
      const usuarioTrilhaId = utRows[0]?.ID_usuario_trilha;

      if (usuarioTrilhaId) {
        const [contagemRows] = await pool.execute(
          `SELECT 
             (SELECT COUNT(*) FROM CONTEUDO WHERE ID_trilha = ? AND ID_nivel = ?) AS totalNivel,
             (
               SELECT COUNT(DISTINCT c.ID_conteudo)
               FROM CONTEUDO c
               JOIN EXERCICIO e2 ON e2.ID_conteudo = c.ID_conteudo
               JOIN TENTATIVA t ON t.ID_exercicio = e2.ID_exercicio
               WHERE c.ID_trilha = ? AND c.ID_nivel = ? AND t.ID_usuario = ? AND t.acerto = 1
             ) AS concluidosNivel`,
          [ex.ID_trilha, ex.ID_nivel, ex.ID_trilha, ex.ID_nivel, usuarioId]
        );

        const totalNivel = Number(contagemRows[0]?.totalNivel || 1);
        const concluidosNivel = Number(contagemRows[0]?.concluidosNivel || 1);
        const percentual = Math.min(100, Number(((concluidosNivel / totalNivel) * 100).toFixed(2)));

        await pool.execute(
          `INSERT INTO PROGRESSO (ID_usuario_trilha, ID_nivel, conteudos_concluidos, exercicios_concluidos, percentual_conclusao, data_atualizacao)
           VALUES (?, ?, ?, ?, ?, NOW())
           ON DUPLICATE KEY UPDATE
             conteudos_concluidos = VALUES(conteudos_concluidos),
             exercicios_concluidos = VALUES(exercicios_concluidos),
             percentual_conclusao = VALUES(percentual_conclusao),
             data_atualizacao = NOW()`,
          [usuarioTrilhaId, ex.ID_nivel, concluidosNivel, concluidosNivel, percentual]
        );

        const [trilhaTotalRows] = await pool.execute(
          `SELECT 
             (SELECT COUNT(*) FROM CONTEUDO WHERE ID_trilha = ?) AS totalTrilha,
             (
               SELECT COUNT(DISTINCT c.ID_conteudo)
               FROM CONTEUDO c
               JOIN EXERCICIO e2 ON e2.ID_conteudo = c.ID_conteudo
               JOIN TENTATIVA t ON t.ID_exercicio = e2.ID_exercicio
               WHERE c.ID_trilha = ? AND t.ID_usuario = ? AND t.acerto = 1
             ) AS concluidosTrilha`,
          [ex.ID_trilha, ex.ID_trilha, usuarioId]
        );

        if (Number(trilhaTotalRows[0]?.concluidosTrilha) >= Number(trilhaTotalRows[0]?.totalTrilha)) {
          await pool.execute(
            "UPDATE USUARIO_TRILHA SET status = 'concluida' WHERE ID_usuario_trilha = ?",
            [usuarioTrilhaId]
          );
          trilhaConcluidaAgora = true;

          // Libera automaticamente a próxima trilha na ordem
          const [proxRows] = await pool.execute(
            "SELECT ID_trilha, nome_trilha FROM TRILHA WHERE ID_trilha > ? ORDER BY ID_trilha ASC LIMIT 1",
            [ex.ID_trilha]
          );

          if (proxRows.length > 0) {
            const prox = proxRows[0];
            proximaTrilhaNome = prox.nome_trilha;

            await pool.execute(
              `INSERT IGNORE INTO USUARIO_TRILHA (ID_usuario, ID_trilha, data_inicio, status)
               VALUES (?, ?, NOW(), 'andamento')`,
              [usuarioId, prox.ID_trilha]
            );

            const [proxUtRows] = await pool.execute(
              "SELECT ID_usuario_trilha FROM USUARIO_TRILHA WHERE ID_usuario = ? AND ID_trilha = ? LIMIT 1",
              [usuarioId, prox.ID_trilha]
            );

            if (proxUtRows[0]) {
              await pool.execute(
                `INSERT IGNORE INTO PROGRESSO (ID_usuario_trilha, ID_nivel, conteudos_concluidos, exercicios_concluidos, percentual_conclusao, data_atualizacao)
                 VALUES (?, 1, 0, 0, 0.00, NOW())`,
                [proxUtRows[0].ID_usuario_trilha]
              );
            }
          }
        }
      }
    }

    const statsAtualizadas = await calcularEstatisticasUsuario(usuarioId);
    const xpGanho = ex.dificuldade === "dificil" ? 100 : ex.dificuldade === "medio" ? 75 : 50;

    return res.json({
      correto,
      trilhaConcluida: trilhaConcluidaAgora,
      vidas: statsAtualizadas.vidas,
      mensagem: correto
        ? trilhaConcluidaAgora
          ? `Parabéns! Você concluiu esta trilha (+${xpGanho} XP)${proximaTrilhaNome ? ` e desbloqueou "${proximaTrilhaNome}"!` : "!"} (Restam ${statsAtualizadas.vidas} vidas hoje)`
          : `Resposta correta! Você ganhou +${xpGanho} XP e usou 1 vida (restam ${statsAtualizadas.vidas} hoje).`
        : `Resposta incorreta! Você usou 1 vida (restam ${statsAtualizadas.vidas} hoje). Revise a dica e tente novamente!`,
    });
  } catch (err) {
    console.error("Erro em /api/exercicios/:id/responder:", err);
    return res.status(500).json({ error: "Erro ao verificar resposta" });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor Auth & API NextCode rodando em http://localhost:${PORT}`);
});