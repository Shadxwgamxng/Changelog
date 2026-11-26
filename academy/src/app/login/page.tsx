import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { loginAction, registerAction } from "@/server/actions/auth";
import { ActionForm, Field, SelectField } from "@/components/ui/action-form";
import { YOUTHS, youthLabel } from "@/lib/validation";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata = { title: "Anmelden" };

export default async function LoginPage() {
  if (await getSessionUser()) redirect("/challenges");
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid max-w-5xl gap-8 px-4 py-12 md:grid-cols-2">
        <section className="card">
          <h1 className="text-4xl">Login</h1>
          <ActionForm action={loginAction} submit="Einloggen" className="mt-6 space-y-4">
            <>
                <Field name="identifier" label="Benutzername oder E-Mail" autoComplete="username" />
                <Field name="password" label="Passwort" type="password" autoComplete="current-password" />
                <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="remember" className="h-4 w-4 accent-red" /> Angemeldet bleiben</label>
              </>
          </ActionForm>
          <Link href="/forgot-password" className="mt-4 inline-block text-sm font-bold text-red underline">Passwort vergessen?</Link>
        </section>
        <section className="card">
          <h2 className="text-4xl">Registrieren</h2>
          <p className="mt-2 text-sm text-muted">Nach der Registrierung gibt dich ein Trainer frei. Erst dann kannst du Challenges starten.</p>
          <ActionForm action={registerAction} submit="Jetzt registrieren" className="mt-6 space-y-4">
            <>
                <Field name="playerName" label="Name des Spielers" autoComplete="name" />
                <SelectField name="youth" label="Jugend" placeholder="Bitte Jugend auswählen" options={YOUTHS.map((y) => ({ value: y, label: youthLabel(y) }))} />
                <Field name="username" label="Benutzername" autoComplete="username" />
                <Field name="email" label="E-Mail-Adresse" type="email" autoComplete="email" />
                <Field name="password" label="Passwort" type="password" autoComplete="new-password" />
                <Field name="passwordRepeat" label="Passwort wiederholen" type="password" autoComplete="new-password" />
              </>
          </ActionForm>
        </section>
      </main>
    </>
  );
}
