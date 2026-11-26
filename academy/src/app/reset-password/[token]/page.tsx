import { resetPasswordAction } from "@/server/actions/auth";
import { ActionForm, Field } from "@/components/ui/action-form";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata = { title: "Neues Passwort" };

export default async function ResetPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-md px-4 py-12">
        <section className="card">
          <h1 className="text-4xl">Neues Passwort</h1>
          <ActionForm action={resetPasswordAction} submit="Passwort speichern" className="mt-6 space-y-4">
            <>
                <input type="hidden" name="token" value={token} />
                <Field name="password" label="Neues Passwort" type="password" autoComplete="new-password" />
                <Field name="confirm" label="Passwort wiederholen" type="password" autoComplete="new-password" />
              </>
          </ActionForm>
        </section>
      </main>
    </>
  );
}
