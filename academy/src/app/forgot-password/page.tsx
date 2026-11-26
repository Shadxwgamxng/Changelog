import { requestResetAction } from "@/server/actions/auth";
import { ActionForm, Field } from "@/components/ui/action-form";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata = { title: "Passwort vergessen" };

export default function ForgotPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-md px-4 py-12">
        <section className="card">
          <h1 className="text-4xl">Passwort vergessen</h1>
          <ActionForm action={requestResetAction} submit="Link anfordern" className="mt-6 space-y-4">
            <Field name="email" label="E-Mail-Adresse" type="email" autoComplete="email" />
          </ActionForm>
        </section>
      </main>
    </>
  );
}
