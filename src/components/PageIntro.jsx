export default function PageIntro({ label, title, children }) {
  return (
    <section className="page-intro">
      <p className="eyebrow">{label}</p>
      <h1>{title}</h1>
      <div className="page-description">{children}</div>
    </section>
  );
}
