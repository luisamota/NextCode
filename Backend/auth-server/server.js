// Módulos nativos do Node.js para manipulação de caminhos de arquivos (necessário em ES Modules)
import path from "path";
import { fileURLToPath } from "url";

// Framework web, middleware de CORS e carregador de variáveis de ambiente
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Adaptadores do Better Auth para integrar com o Node/Express e ler headers HTTP
import { toNodeHandler, fromNodeHeaders } from "better-auth/node";

// Instância de autenticação configurada e pool de conexões do MySQL
import { auth, pool } from "./auth.js";

// Configura __filename e __dirname manualmente (pois "type": "module" não os possui nativamente)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Carrega as variáveis do arquivo .env localizado na pasta pai (Backend/.env)
dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

// Inicializa o servidor Express e define a porta (prioriza variáveis de ambiente ou usa 3000)
const app = express();
const PORT = process.env.PORT || process.env.AUTH_PORT || 3000;

// Lista de origens permitidas no CORS (frontend local + URL de produção sem barra no final)
const origensPermitidas = ["http://localhost:5173"];
if (process.env.FRONTEND_URL) {
  origensPermitidas.push(process.env.FRONTEND_URL.replace(/\/$/, ""));
}

// Configura o middleware CORS para permitir requisições e cookies/credenciais das origens autorizadas
app.use(
  cors({
    origin: origensPermitidas,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
  })
);

// Delega todas as rotas /api/auth/* para o Better Auth
// IMPORTANTE: Deve ser registrado antes do express.json() para não corromper o corpo bruto da requisição
app.all("/api/auth/*splat", toNodeHandler(auth));

// Habilita o parse automático de requisições com corpo em JSON
app.use(express.json());

/**
 * Helper: Valida a sessão atual via Better Auth, sincroniza o usuário na tabela USUARIO
 * e garante que ele esteja matriculado em todas as trilhas obrigatórias.
 */
async function getUsuarioAutenticado(req) {
  // Obtém a sessão usando os headers da requisição convertidos para o formato Fetch API
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });
  if (!session) return null;

  // Insere o usuário na tabela de domínio caso ainda não exista (ignora se já houver duplicata de email)
  await pool.execute(
    `INSERT IGNORE INTO USUARIO (nome, email, senha, data_cadastro)
     VALUES (?, ?, 'AUTH_SESSION', NOW())`,
    [session.user.name, session.user.email]
  );

  // Busca o registro completo do usuário no banco da aplicação
  const [users] = await pool.execute(
    "SELECT ID_usuario, nome, email, data_cadastro FROM USUARIO WHERE email = ? LIMIT 1",
    [session.user.email]
  );
  const usuario = users[0];

  // Busca todas as trilhas marcadas como obrigatórias
  const [obrigatorias] = await pool.execute(
    "SELECT ID_trilha FROM TRILHA WHERE obrigatoria = 1"
  );

  // Matricula o usuário automaticamente nas trilhas obrigatórias (se ainda não estiver)
  for (const t of obrigatorias) {
    await pool.execute(
      `INSERT IGNORE INTO USUARIO_TRILHA (ID_usuario, ID_trilha, data_inicio, status)
       VALUES (?, ?, NOW(), 'andamento')`,
      [usuario.ID_usuario, t.ID_trilha]
    );
  }

  return { session: session.user, usuario };
}

/**
 * Helper: Calcula estatísticas gamificadas do usuário (XP, taxa de acerto, conquistas,
 * sequência de dias e vidas restantes do dia) com base no histórico da tabela TENTATIVA.
 */
async function calcularEstatisticasUsuario(usuarioId) {
  // Agrega em uma única query todas as métricas de desempenho do usuário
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

  // Cálculo de XP: 50 XP por exercício único concluído + 10 XP por acerto extra (revisão)
  const xp = exerciciosConcluidos * 50 + Math.max(0, totalAcertos - exerciciosConcluidos) * 10;
  // Taxa de acerto em porcentagem (padrão 100% se ainda não houve tentativas)
  const taxaAcerto = totalTentativas > 0 ? Math.round((totalAcertos / totalTentativas) * 100) : 100;
  // Conquistas limitadas a no máximo 12 (1 inicial + 1 por exercício concluído)
  const conquistas = Math.min(12, 1 + Math.floor(exerciciosConcluidos / 1));
  // Sequência de dias ativos (mínimo de 1)
  const sequencia = Math.max(1, diasAtivos);

  // Limite diário de 25 vidas: desconta 1 a cada tentativa enviada hoje (acertando ou errando)
  const vidas = Math.max(0, 25 - tentativasHoje);

  // Conta quantas trilhas o usuário já iniciou/possui matrícula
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

/**
 * Helper: Busca os dados complementares do perfil (arroba, bio, objetivo, preferências).
 */
async function buscarPerfil(id) {
  const [rows] = await pool.execute(
    "SELECT usuario, bio, objetivo, notificar, metaXp FROM PERFIL_USUARIO WHERE ID_usuario = ?",
    [id]
  );
  // Converte o campo tinyint (0/1) do MySQL para boolean
  return rows[0] ? { ...rows[0], notificar: Boolean(rows[0].notificar) } : {};
}

// ============================================================================
// 1. GET /api/usuario/me - Retorna sessão, dados do banco, perfil e estatísticas
// ============================================================================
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
    return res.status(500).json({ error: "Erro interno ao buscar usuário" });
  }
});

// ============================================================================
// 2. PUT /api/usuario/perfil - Atualiza nome e preferências de perfil do usuário
// ============================================================================
app.put("/api/usuario/perfil", async (req, res) => {
  try {
    const authData = await getUsuarioAutenticado(req);
    if (!authData) return res.status(401).json({ error: "Não autenticado" });

    // Validação do nome de exibição
    const novoNome = (req.body?.nome || "").trim();
    if (!novoNome || novoNome.length < 2) {
      return res.status(400).json({ error: "Informe um nome válido." });
    }

    // Normalização e validação dos campos de perfil estendido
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

    // Verifica se o @usuario escolhido já pertence a outra conta
    if (usuario) {
      const [outro] = await pool.execute(
        "SELECT 1 FROM PERFIL_USUARIO WHERE usuario = ? AND ID_usuario <> ?",
        [usuario, authData.usuario.ID_usuario]
      );
      if (outro.length) return res.status(409).json({ error: "Esse nome de usuário já está em uso." });
    }

    // Insere ou atualiza (UPSERT) as configurações na tabela PERFIL_USUARIO
    await pool.execute(
      `INSERT INTO PERFIL_USUARIO (ID_usuario, usuario, bio, objetivo, notificar, metaXp)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE usuario = VALUES(usuario), bio = VALUES(bio),
         objetivo = VALUES(objetivo), notificar = VALUES(notificar), metaXp = VALUES(metaXp)`,
      [authData.usuario.ID_usuario, usuario, bio, objetivo, notificar, metaXp]
    );

    // Atualiza o nome principal na tabela USUARIO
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

// ============================================================================
// 3. GET /api/dashboard - Retorna estatísticas, progresso médio e ranking geral
// ============================================================================
app.get("/api/dashboard", async (req, res) => {
  try {
    const authData = await getUsuarioAutenticado(req);
    if (!authData) return res.status(401).json({ error: "Não autenticado" });

    const usuarioId = authData.usuario.ID_usuario;
    const stats = await calcularEstatisticasUsuario(usuarioId);

    // Calcula o ranking de todos os usuários ordenado por XP decrescente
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

    // Formata o Top 7 atribuindo uma paleta de cores fixa para os avatares
    const cores = ["#7c3aed", "#14a39a", "#2f7be0", "#f0a23a", "#a24be0"];
    const jogadores = rankingRows.slice(0, 7).map((r, idx) => ({
      nome: r.nome,
      xp: Number(r.xp),
      cor: cores[idx % cores.length],
    }));

    // Localiza a posição exata do usuário logado no ranking
    const idxVoce = rankingRows.findIndex((r) => r.ID_usuario === usuarioId);
    const voce = {
      nome: authData.usuario.nome,
      posicao: idxVoce >= 0 ? idxVoce + 1 : rankingRows.length + 1,
      xp: stats.xp,
    };

    // Calcula a média geral de conclusão entre todas as trilhas do usuário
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

// ============================================================================
// 4. GET /api/trilhas - Lista todas as trilhas com status e progresso do aluno
// ============================================================================
app.get("/api/trilhas", async (req, res) => {
  try {
    const authData = await getUsuarioAutenticado(req);
    if (!authData) return res.status(401).json({ error: "Não autenticado" });

    const usuarioId = authData.usuario.ID_usuario;

    // Busca trilhas, tecnologia associada, matrícula e contagem de aulas totais vs. concluídas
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

    // Mapeia o nome da tecnologia para o identificador de ícone do frontend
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

      // Define o status exibido no card da trilha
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

// ============================================================================
// 5. POST /api/trilhas/:id/iniciar - Matricula e inicializa o progresso da trilha
// ============================================================================
app.post("/api/trilhas/:id/iniciar", async (req, res) => {
  try {
    const authData = await getUsuarioAutenticado(req);
    if (!authData) return res.status(401).json({ error: "Não autenticado" });

    const trilhaId = Number(req.params.id);
    const usuarioId = authData.usuario.ID_usuario;

    // Cria a matrícula na trilha caso não exista
    await pool.execute(
      `INSERT IGNORE INTO USUARIO_TRILHA (ID_usuario, ID_trilha, data_inicio, status)
       VALUES (?, ?, NOW(), 'andamento')`,
      [usuarioId, trilhaId]
    );

    const [utRows] = await pool.execute(
      "SELECT ID_usuario_trilha FROM USUARIO_TRILHA WHERE ID_usuario = ? AND ID_trilha = ? LIMIT 1",
      [usuarioId, trilhaId]
    );

    // Inicializa o registro de progresso no nível 1 com 0%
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

// ============================================================================
// 6. GET /api/trilhas/:id/conteudos - Lista o sumário de aulas de uma trilha
// ============================================================================
app.get("/api/trilhas/:id/conteudos", async (req, res) => {
  try {
    const authData = await getUsuarioAutenticado(req);
    if (!authData) return res.status(401).json({ error: "Não autenticado" });
    const uid = authData.usuario.ID_usuario;

    // Busca aulas ordenadas por nível e ordem, indicando se já foram concluídas pelo aluno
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

    // Verifica se o usuário já tem acesso (matrícula) a essa trilha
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

// ============================================================================
// 7. GET /api/trilhas/:id/aula - Retorna a próxima aula/exercício pendente
// ============================================================================
app.get("/api/trilhas/:id/aula", async (req, res) => {
  try {
    const authData = await getUsuarioAutenticado(req);
    if (!authData) return res.status(401).json({ error: "Não autenticado" });

    const trilhaId = Number(req.params.id);
    const usuarioId = authData.usuario.ID_usuario;

    // Bloqueia o acesso caso o usuário não esteja matriculado na trilha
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

    // Busca todos os conteúdos e exercícios da trilha e checa quais já foram acertados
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

    // Seleciona o primeiro conteúdo ainda não acertado; se todos foram feitos, retorna o último
    const total = conteudos.length;
    const concluidos = conteudos.filter((c) => Number(c.ja_acertou) > 0).length;
    const atual = conteudos.find((c) => Number(c.ja_acertou) === 0) || conteudos[total - 1];

    // Faz o parse do enunciado em JSON; se for texto simples, usa um objeto padrão de fallback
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

// ============================================================================
// 8. POST /api/exercicios/:id/responder - Valida resposta, registra tentativa,
//    desconta vida, atualiza progresso e desbloqueia a próxima trilha ao concluir
// ============================================================================
app.post("/api/exercicios/:id/responder", async (req, res) => {
  try {
    const authData = await getUsuarioAutenticado(req);
    if (!authData) return res.status(401).json({ error: "Não autenticado" });

    const exercicioId = Number(req.params.id);
    const usuarioId = authData.usuario.ID_usuario;
    const { respostas = [], modo = "check" } = req.body;
    const respostaUsuario = (respostas[0] || "").trim();

    // No modo de verificação ("check"), impede envio se o usuário estiver sem vidas hoje
    const statsAtuais = await calcularEstatisticasUsuario(usuarioId);
    if (modo === "check" && statsAtuais.vidas <= 0) {
      return res.json({
        correto: false,
        vidas: 0,
        mensagem: "Você ficou sem vidas por hoje! Revise o conteúdo e volte amanhã.",
      });
    }

    // Busca os dados do exercício e sua vinculação com conteúdo/trilha/nível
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

    // Normaliza removendo espaços e ignorando maiúsculas/minúsculas para comparar com a resposta esperada
    const esperada = (dadosEx.respostaEsperada || "").replace(/\s/g, "").toLowerCase();
    const enviadaNormalizada = respostaUsuario.replace(/\s/g, "").toLowerCase();
    const correto = esperada ? enviadaNormalizada === esperada : respostaUsuario.length > 0;

    // Modo "run": apenas simula a execução/saída sem gravar tentativa nem gastar vidas
    if (modo === "run") {
      return res.json({
        saida: correto
          ? (dadosEx.saidaEsperada || ["Executado com sucesso"]).join("\n")
          : `Erro: saída diferente do esperado para "${respostaUsuario || "vazio"}".`,
        erro: !correto,
      });
    }

    // Registra a tentativa no banco (o que automaticamente consome 1 vida no cálculo diário)
    await pool.execute(
      `INSERT INTO TENTATIVA (ID_usuario, ID_exercicio, resposta, acerto, data_tentativa)
       VALUES (?, ?, ?, ?, NOW())`,
      [usuarioId, exercicioId, respostaUsuario, correto ? 1 : 0]
    );

    let trilhaConcluidaAgora = false;
    let proximaTrilhaNome = null;

    // Se o usuário acertou, recalcula o progresso do nível e verifica conclusão da trilha
    if (correto) {
      const [utRows] = await pool.execute(
        "SELECT ID_usuario_trilha FROM USUARIO_TRILHA WHERE ID_usuario = ? AND ID_trilha = ? LIMIT 1",
        [usuarioId, ex.ID_trilha]
      );
      const usuarioTrilhaId = utRows[0]?.ID_usuario_trilha;

      if (usuarioTrilhaId) {
        // Conta conteúdos totais vs. concluídos no nível atual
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

        // Atualiza (ou insere) o progresso do nível na tabela PROGRESSO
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

        // Verifica se todos os conteúdos da trilha inteira foram concluídos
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
          // Marca a trilha atual como concluída
          await pool.execute(
            "UPDATE USUARIO_TRILHA SET status = 'concluida' WHERE ID_usuario_trilha = ?",
            [usuarioTrilhaId]
          );
          trilhaConcluidaAgora = true;

          // Busca a próxima trilha na ordem de ID e a desbloqueia automaticamente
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

    // Recalcula as estatísticas para devolver o número atualizado de vidas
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

// Inicializa o servidor HTTP na porta configurada
app.listen(PORT, () => {
  console.log(`Servidor Auth & API NextCode rodando em http://localhost:${PORT}`);
});