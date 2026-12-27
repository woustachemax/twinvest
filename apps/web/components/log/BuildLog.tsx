import { build, days, log } from "@/content";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function pretty(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export default function BuildLog() {
  if (days.length === 0) return null;
  const sorted = [...days].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <section aria-labelledby="build-log" className="mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6">
      <h2 id="build-log" className="text-[2rem] leading-[1.08] font-black tracking-tight sm:text-5xl">
        {log.heading}
      </h2>
      <p className="mt-3 max-w-xl text-lg text-pretty">{log.line}</p>
      <ol className="mt-10 space-y-12">
        {sorted.map((day) => (
          <li key={day.date} className="sticker max-w-3xl px-4 pt-5 pb-6 sm:px-6">
            <p className="font-mono text-sm font-bold tracking-wide uppercase">
              <time dateTime={day.date}>{pretty(day.date)}</time>
            </p>
            <h3 className="mt-2 text-2xl leading-tight font-black tracking-tight sm:text-3xl">{day.title}</h3>
            <p className="mt-2 max-w-2xl text-base leading-snug text-pretty">{day.text}</p>
            <ul className="ticklist mt-4 space-y-2 text-[15px] leading-snug">
              {day.done.map((item) => (
                <li key={item} data-done="true">
                  <span className="sr-only">{build.done}: </span>
                  {item}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
