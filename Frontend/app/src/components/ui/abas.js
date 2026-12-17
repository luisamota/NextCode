/* Setas, Home e End dentro de um role="tablist" */
export function teclasDasAbas(e) {
  const abas = [...e.currentTarget.querySelectorAll('[role="tab"]')];
  const i = abas.indexOf(document.activeElement);
  const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: abas.length - 1 }[e.key];
  if (i < 0 || n === undefined) return;
  e.preventDefault();
  const alvo = abas[(n + abas.length) % abas.length];
  alvo.focus();
  alvo.click();
}
