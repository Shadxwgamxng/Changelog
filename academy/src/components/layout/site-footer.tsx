import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-ink text-sm text-white/60">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8">
        <b className="font-display text-xl uppercase tracking-wide text-white">SVS Academy</b>
        <span>© {new Date().getFullYear()} SV Struppen e.V.</span>
        <nav className="flex gap-5" aria-label="Rechtliches">
          <Link href="/impressum">Impressum</Link>
          <Link href="/datenschutz">Datenschutz</Link>
        </nav>
      </div>
    </footer>
  );
}
