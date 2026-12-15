import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Login from "./Pages/Auth/Login";
import Cadastro from "./Pages/Auth/Cadastro";
import Inicio from "./Pages/Inicio/Inicio";
import MinhaTrilha from "./Pages/Trilha/MinhaTrilha";
import Ranking from "./Pages/Ranking/Ranking";
import Perfil from "./Pages/Perfil/Perfil";
import Aula from "./Pages/Aula/Aula";

const ROTAS = {
  inicio: "/inicio",
  trilha: "/trilha",
  ranking: "/ranking",
  conquistas: "/conquistas",
  perfil: "/perfil",
};

function useMenu() {
  const navigate = useNavigate();
  return (id) => navigate(ROTAS[id] ?? "/inicio");
}

const InicioPage = () => <Inicio onNavigate={useMenu()} />;
const RankingPage = () => <Ranking onNavigate={useMenu()} />;
const PerfilPage = () => <Perfil onNavigate={useMenu()} />;

function TrilhaPage() {
  const navigate = useNavigate();
  return (
    <MinhaTrilha
      onNavigate={useMenu()}
      onContinue={(trilha) => navigate(`/aula/${trilha.id}`)}
    />
  );
}

function AulaPage() {
  const navigate = useNavigate();
  return <Aula onNavigate={useMenu()} onBack={() => navigate("/trilha")} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/inicio" element={<InicioPage />} />
        <Route path="/trilha" element={<TrilhaPage />} />
        <Route path="/aula" element={<AulaPage />} />
        <Route path="/aula/:trilhaId" element={<AulaPage />} />
        <Route path="/ranking" element={<RankingPage />} />
        <Route path="/perfil" element={<PerfilPage />} />
        <Route path="/conquistas" element={<Navigate to="/inicio" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}