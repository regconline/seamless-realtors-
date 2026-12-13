import Reveal from "./Reveal";
export function SectionHead({ eyebrow, title, text, center = false, light = false }: { eyebrow: string; title: string; text?: string; center?: boolean; light?: boolean }) {
  return (
    <Reveal className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className={`mt-4 text-[34px] leading-[1.12] sm:text-[44px] ${light ? "!text-white" : ""}`}>{title}</h2>
      {text && <p className={`mt-5 text-[17px] leading-relaxed ${light ? "text-white/75" : "text-muted"}`}>{text}</p>}
    </Reveal>
  );
}
export function PageHero({ eyebrow, title, text, image }: { eyebrow: string; title: string; text?: string; image?: string }) {
  return (
    <section className="relative overflow-hidden bg-navy pb-20 pt-40 text-white">
      {image && <img src={image} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-25" />}
      <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-navy/40" />
      <div className="wrap relative">
        <p className="eyebrow !text-gold">{eyebrow}</p>
        <h1 className="mt-5 max-w-3xl text-[40px] leading-[1.06] !text-white sm:text-[60px]">{title}</h1>
        {text && <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/75">{text}</p>}
      </div>
    </section>
  );
}
