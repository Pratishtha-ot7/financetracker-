export default function Screen({ title, cards }: { title: string; cards: [string, string][] }) {
  return (
    <main>
      <h1>{title}</h1>
      <div className="grid">
        {cards.map(([heading, text]) => (
          <section className="card" key={heading}>
            <h2>{heading}</h2>
            <p>{text}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
