import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata = { title: "Freigabe ausstehend" };

export default async function WaitingPage() {
  const user = await requireUser();
  if (user.approved) redirect("/challenges");
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-xl px-4 py-16">
        <section className="card">
          <h1 className="text-4xl">Fast geschafft, {user.playerName.split(" ")[0]}</h1>
          <p className="mt-4 leading-relaxed text-muted">Ein Trainer oder Admin prüft deinen Account und gibt dich frei. Sobald das passiert ist, kannst du Challenges starten und XP sammeln. Schau einfach später noch mal vorbei.</p>
        </section>
      </main>
    </>
  );
}
