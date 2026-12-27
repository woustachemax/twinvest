import { build, topics, type Topic } from "@/content";
import TopicLoop from "./TopicLoop";
import { scenes } from "./index";

function Card({ topic }: { topic: Topic }) {
  const badge = scenes[topic.scene]?.badge;
  return (
    <article className="sticker flex flex-col">
      <div className="relative">
        <TopicLoop id={topic.scene} />
        {badge && (
          <p
            className={`pointer-events-none absolute -top-3 right-3 rotate-2 px-2 py-1 font-mono text-[11px] font-bold tracking-widest text-cream uppercase shadow-[0_0_0_3px_var(--color-cream)] sm:text-xs ${badge.tone === "red" ? "bg-red" : "bg-ink"}`}
          >
            {badge.text}
          </p>
        )}
      </div>
      <div className="px-4 pt-6 pb-5 sm:px-5">
        <h3 className="text-2xl leading-tight font-black tracking-tight sm:text-3xl">{topic.title}</h3>
        <p className="mt-2 text-base leading-snug text-pretty">{topic.line}</p>
        <ul className="ticklist mt-4 space-y-2 text-[15px] leading-snug">
          {topic.checklist.map((c) => (
            <li key={c.item} data-done={c.done ? "true" : "false"}>
              <span className="sr-only">{c.done ? build.done : build.notDone}: </span>
              {c.item}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export default function Topics() {
  return (
    <section aria-labelledby="under-the-hood" className="mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6">
      <h2 id="under-the-hood" className="text-[2rem] leading-[1.08] font-black tracking-tight sm:text-5xl">
        {build.heading}
      </h2>
      <p className="mt-3 max-w-xl text-lg text-pretty">{build.line}</p>
      <div className="mt-10 grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
        {topics.map((t) => (
          <Card key={t.id} topic={t} />
        ))}
      </div>
    </section>
  );
}
