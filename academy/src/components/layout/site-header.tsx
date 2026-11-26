import Link from "next/link";
import Image from "next/image";
import { getSessionUser } from "@/lib/auth";
import { logoutAction } from "@/server/actions/auth";

export async function SiteHeader({ dark = false }: { dark?: boolean }) {
  const user = await getSessionUser();
  const links: [string, string][] = user?.approved
    ? [["/challenges", "Challenges"], ["/rangliste", "Rangliste"], ["/profil", "Profil"], ...(user.role !== "SPIELER" ? ([["/trainer/postfach", "Postfach"]] as [string, string][]) : [])]
    : [];
  return (
    <header className={dark ? "relative z-10 text-white" : "bg-navy text-white"}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/logo.png" alt="SV Struppen" width={36} height={50} priority />
          <span className="font-display text-2xl uppercase tracking-wide">SVS Academy</span>
        </Link>
        <nav className="hidden items-center gap-7 text-[13px] font-bold uppercase tracking-[.16em] md:flex" aria-label="Hauptnavigation">
          {links.map(([href, label]) => <Link key={href} href={href} className="opacity-80 hover:opacity-100">{label}</Link>)}
        </nav>
        {user ? (
          <form action={logoutAction}><button className="border-2 border-white px-4 py-2 text-[13px] font-bold uppercase tracking-[.14em]">Logout</button></form>
        ) : (
          <Link href="/login" className="border-2 border-white px-4 py-2 text-[13px] font-bold uppercase tracking-[.14em]">Login</Link>
        )}
      </div>
      {links.length > 0 && (
        <nav className="flex gap-5 overflow-x-auto px-4 pb-3 text-[12px] font-bold uppercase tracking-[.14em] md:hidden" aria-label="Mobile Navigation">
          {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
      )}
    </header>
  );
}
