export default function Steps({ steps }: { steps: [string, string][] }) {
  return (
    <ol className="grid gap-px bg-neutral-200 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map(([t, d], i) => (
        <li key={t} className="bg-white p-8">
          <span className="font-serif text-5xl text-gold">{String(i + 1).padStart(2, "0")}</span>
          <h3 className="mt-5 text-xl">{t}</h3>
          <p className="mt-3 leading-relaxed text-muted">{d}</p>
        </li>
      ))}
    </ol>
  );
}
