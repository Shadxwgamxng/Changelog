import { ActionForm, Field, SelectField } from "@/components/ui/action-form";
import { CATEGORIES } from "@/lib/challenges";
import { YOUTHS, youthLabel, type YouthKey } from "@/lib/validation";
import type { ActionResult } from "@/lib/action";

export function ChallengeForm({ action, allowedYouths, submit }: { action: (fd: FormData) => Promise<ActionResult>; allowedYouths: YouthKey[]; submit: string }) {
  return (
    <ActionForm action={action} submit={submit} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2"><Field name="title" label="Titel" /></div>
      <div className="sm:col-span-2"><Field name="description" label="Beschreibung (was genau soll gefilmt oder fotografiert werden?)" required={false} /></div>
      <SelectField name="youth" label="Jugend" placeholder="Jugend wählen" options={YOUTHS.filter((y) => allowedYouths.includes(y)).map((y) => ({ value: y, label: youthLabel(y) }))} />
      <SelectField name="category" label="Kategorie" placeholder="Kategorie wählen" options={CATEGORIES.map((c) => ({ value: c, label: c }))} />
      <Field name="xp" label="XP (10–500)" type="number" />
      <SelectField name="difficulty" label="Schwierigkeit" placeholder="Wählen" options={[{ value: "1", label: "Leicht" }, { value: "2", label: "Mittel" }, { value: "3", label: "Schwer" }]} />
    </ActionForm>
  );
}
