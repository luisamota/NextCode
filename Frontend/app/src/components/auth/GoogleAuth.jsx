import { GoogleIcon } from "./icons";

/* Botão "Continuar com Google" + divisor "OU" */
export function GoogleAuth({ onClick, disabled }) {
  return (
    <>
      <button type="button" className="lt-google" onClick={onClick} disabled={disabled}>
        <GoogleIcon />
        Continuar com Google
      </button>
      <div className="lt-divider" role="separator"><span>OU</span></div>
    </>
  );
}

