/* Faixa de destaque no topo das telas (título, subtítulo e uma ilustração à direita). */
export default function PageHero({ title, subtitle, art }) {
  return (
    <section className="nt-hero">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {art && <div className="nt-hero__art">{art}</div>}
    </section>
  );
}
