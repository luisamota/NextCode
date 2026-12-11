/* Editor de código com lacunas ("___") para preencher. */
const TOKEN = /(#.*$|\b(?:for|in|while|if|elif|else|def|return)\b|\b(?:print|range|len|input)\b|\b\d+\b)/;
const KEYWORDS = new Set(["for", "in", "while", "if", "elif", "else", "def", "return"]);
const BUILTINS = new Set(["print", "range", "len", "input"]);

function tipo(trecho) {
  if (trecho.startsWith("#")) return "cm";
  if (KEYWORDS.has(trecho)) return "kw";
  if (BUILTINS.has(trecho)) return "fn";
  if (/^\d+$/.test(trecho)) return "num";
  return null;
}

const Colorido = ({ texto }) =>
  texto.split(TOKEN).filter(Boolean).map((t, i) => {
    const k = tipo(t);
    return k ? <span key={i} className={`nt-tk nt-tk--${k}`}>{t}</span> : t;
  });

const MIN_LINHAS = 8;

export default function CodeEditor({ linhas, respostas, onChange, dicaInline }) {
  let lacuna = 0; // índice da próxima lacuna (na ordem do código)
  const total = Math.max(MIN_LINHAS, linhas.length);

  return (
    <div className="nt-code" role="group" aria-label="Editor de código">
      {Array.from({ length: total }, (_, n) => {
        const texto = linhas[n];
        const partes = texto?.split("___") ?? [];
        const temLacuna = partes.length > 1;
        const primeira = lacuna;
        lacuna += Math.max(0, partes.length - 1);
        return (
          <div key={n} className={`nt-code__line${temLacuna ? " is-focus" : ""}`}>
            <span className="nt-code__num" aria-hidden="true">{n + 1}</span>
            <code>
              {partes.map((parte, i) => {
                const idx = primeira + i;
                return (
                  <span key={i}>
                    <Colorido texto={parte} />
                    {i < partes.length - 1 && (
                      <input className="nt-code__blank" value={respostas[idx]} spellCheck={false}
                        autoComplete="off" placeholder="______" aria-label={`Lacuna ${idx + 1}`}
                        size={Math.max(7, respostas[idx].length + 1)}
                        onChange={(e) => onChange(idx, e.target.value)} />
                    )}
                  </span>
                );
              })}
              {temLacuna && dicaInline && !respostas[primeira] && (
                <span className="nt-code__ghost">  {dicaInline}</span>
              )}
            </code>
          </div>
        );
      })}
    </div>
  );
}
