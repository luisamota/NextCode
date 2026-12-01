import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Login from "./Pages/Auth/Login";
import Cadastro from "./Pages/Auth/Cadastro";
import MinhaTrilha from "./Pages/Trilha/MinhaTrilha";

// TEMPORÁRIO: simula o envio e entra sem validar nada,
// até existirem as APIs de login e cadastro. Depois, remova.
const entrarDeMentira = (navigate) => async () => {
  await new Promise((r) => setTimeout(r, 600));
  navigate("/trilha");
};

function LoginPage() {
  const navigate = useNavigate();
  return <Login onSignup={() => navigate("/cadastro")} onSubmit={entrarDeMentira(navigate)} />;
}

function CadastroPage() {
  const navigate = useNavigate();
  return <Cadastro onLogin={() => navigate("/login")} onSubmit={entrarDeMentira(navigate)} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/cadastro" element={<CadastroPage />} />
        <Route path="/trilha" element={<MinhaTrilha />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
