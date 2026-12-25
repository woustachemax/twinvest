import { footer } from "@/content";

export default function Footer() {
  return (
    <footer className="mx-auto max-w-6xl border-t-2 border-ink/80 px-4 py-8 sm:px-6">
      <p className="font-mono text-sm">
        {footer.credit}{" "}
        <a
          href={footer.href}
          target="_blank"
          rel="noopener noreferrer"
          className="swipe font-bold underline decoration-red decoration-2 underline-offset-4 hover:decoration-ink"
        >
          {footer.name}
        </a>
      </p>
    </footer>
  );
}
