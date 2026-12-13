export default function Faq({ items }: { items: [string, string][] }) {
  return (
    <div className="divide-y divide-neutral-200 border-y border-neutral-200">
      {items.map(([q, a]) => (
        <details key={q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-serif text-xl text-navy">
            {q}<span className="text-2xl text-gold transition group-open:rotate-45">+</span>
          </summary>
          <p className="mt-4 max-w-3xl leading-relaxed text-muted">{a}</p>
        </details>
      ))}
    </div>
  );
}
