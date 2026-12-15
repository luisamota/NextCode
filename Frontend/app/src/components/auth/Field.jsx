/* ---------- Campo de formulário ---------- */
export function Field({ id, label, icon, error, trailing, ...inputProps }) {
  return (
    <div className="lt-field">
      <div className={`lt-input${error ? " lt-input--invalid" : ""}`}>
        <span className="lt-input__icon">{icon}</span>
        <label htmlFor={id} className="lt-sr">{label}</label>
        <input
          id={id}
          className="lt-input__control"
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? `${id}-error` : undefined}
          {...inputProps}
        />
        {trailing}
      </div>
      {error && <p id={`${id}-error`} className="lt-error">{error}</p>}
    </div>
  );
}

