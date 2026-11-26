import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata = { title: "Impressum" };

export default function ImpressumPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-12">
        <h1 className="text-6xl">Impressum</h1>
        <p className="mt-6 border-l-4 border-red bg-red/10 p-4 text-sm font-semibold">Platzhalter: Der Verein muss hier seine Pflichtangaben nach § 5 DDG eintragen (Vereinsname, Anschrift, Vertretungsberechtigte, Vereinsregister, Kontakt). Diese Seite ist noch nicht rechtsgültig.</p>
        <div className="mt-6 space-y-2 leading-relaxed">
          <p><b>SV Struppen e.V.</b></p>
          <p>[Straße und Hausnummer]<br />[PLZ Ort]</p>
          <p>Vertreten durch: [Vorstand]</p>
          <p>Registergericht / Vereinsregisternummer: [Angabe]</p>
          <p>Kontakt: [E-Mail] · [Telefon]</p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
