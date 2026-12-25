import { hero } from "@/content";
import HeroLoop from "./HeroLoop";

function Line() {
  const [before, after] = hero.line.split(hero.highlight);
  return (
    <>
      {before}
      <span className="swipe">{hero.highlight}</span>
      {after}
    </>
  );
}

export default function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-0 pt-4 pb-12 sm:px-6 lg:grid lg:grid-cols-[1.35fr_1fr] lg:items-center lg:gap-12 lg:pt-10">
      <div className="relative">
        <HeroLoop label={hero.loopLabel} />
        <div className="pointer-events-none absolute right-4 -bottom-3 flex items-end gap-2">
          <p className="-rotate-2 bg-red px-2 py-1 font-mono text-[11px] font-bold tracking-widest text-cream uppercase shadow-[0_0_0_3px_var(--color-cream)] sm:text-xs">
            {hero.demo}
          </p>
          <p className="rotate-2 bg-ink px-2 py-1 font-mono text-[11px] font-bold tracking-widest text-cream uppercase sm:text-xs">
            {hero.vision}
          </p>
        </div>
      </div>
      <div className="px-4 pt-8 sm:px-0 lg:pt-0">
        <p className="font-mono text-xs font-medium tracking-wide uppercase">{hero.kicker}</p>
        <h1 className="mt-3 text-[2rem] leading-[1.08] font-black tracking-tight text-balance sm:text-5xl">
          <Line />
        </h1>
        <p className="mt-4 max-w-md font-serif text-lg text-pretty italic">{hero.note}</p>
        <p className="mt-6 max-w-sm border-l-4 border-red pl-3 text-sm leading-snug">{hero.visionNote}</p>
      </div>
    </section>
  );
}
