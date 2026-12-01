import { useRef } from "react";
import { useGoogleLogin } from "@react-oauth/google";

const API_URL = import.meta.env.VITE_API_URL;

/**
 * Abre o popup do Google, recebe o "code" e envia ao seu backend.
 * Retorna uma função async, pronta para usar em onGoogleLogin / onGoogleSignup.
 * Se algo falhar, ela lança um Error e a tela mostra a mensagem no formulário.
 */
export default function useGoogleAuth() {
  const pending = useRef(null);

  const login = useGoogleLogin({
    flow: "auth-code",
    onSuccess: ({ code }) => pending.current?.resolve(code),
    onError: () => pending.current?.reject(new Error("Não foi possível entrar com o Google.")),
    // popup bloqueado ou fechado antes de terminar
    onNonOAuthError: () => pending.current?.reject(new Error("O login com o Google foi cancelado.")),
  });

  return async function loginWithGoogle() {
    const code = await new Promise((resolve, reject) => {
      pending.current = { resolve, reject };
      login();
    });

    const res = await fetch(`${API_URL}/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ code }),
    });
    if (!res.ok) throw new Error("Não foi possível entrar com o Google.");
    return res.json();
  };
}
