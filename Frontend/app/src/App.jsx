import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Login from "./Pages/Auth/Login";
import Cadastro from "./Pages/Auth/Cadastro";
import Inicio from "./Pages/Inicio/Inicio";
import MinhaTrilha from "./Pages/Trilha/MinhaTrilha";
import Ranking from "./Pages/Ranking/Ranking";
import Perfil from "./Pages/Perfil/Perfil";
import Aula from "./Pages/Aula/Aula";

// Item do menu lateral -> rota
const ROTAS = {
  inicio: "/inicio",
  trilha: "/trilha",
  ranking: "/ranking",
  conquistas: "/conquistas",
  perfil: "/perfil",
};

// TEMPORÁRIO: simula o envio e entra sem validar nada,
// até existirem as APIs de login e cadastro. Depois, remova.
const entrarDeMentira = (navigate) => async () => {
  await new Promise((r) => setTimeout(r, 600));
  navigate("/inicio");
};

// Devolve a função (idDoMenu) => void que as telas esperam em `onNavigate`
function useMenu() {
  const navigate = useNavigate();
  return (id) => navigate(ROTAS[id] ?? "/inicio");
}

function LoginPage() {
  const navigate = useNavigate();
  return <Login onSignup={() => navigate("/cadastro")} onSubmit={entrarDeMentira(navigate)} />;
}

function CadastroPage() {
  const navigate = useNavigate();
  return <Cadastro onLogin={() => navigate("/login")} onSubmit={entrarDeMentira(navigate)} />;
}

const InicioPage = () => <Inicio onNavigate={useMenu()} />;
const RankingPage = () => <Ranking onNavigate={useMenu()} />;
const PerfilPage = () => <Perfil onNavigate={useMenu()} />;

function TrilhaPage() {
  const navigate = useNavigate();
  return <MinhaTrilha onNavigate={useMenu()} onContinue={() => navigate("/aula")} />;
}

function AulaPage() {
  const navigate = useNavigate();
  return <Aula onNavigate={useMenu()} onBack={() => navigate("/trilha")} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/cadastro" element={<CadastroPage />} />
        <Route path="/inicio" element={<InicioPage />} />
        <Route path="/trilha" element={<TrilhaPage />} />
        <Route path="/aula" element={<AulaPage />} />
        <Route path="/ranking" element={<RankingPage />} />
        <Route path="/perfil" element={<PerfilPage />} />
        {/* TODO: tela de Conquistas ainda não existe; por ora volta para o início */}
        <Route path="/conquistas" element={<Navigate to="/inicio" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
