"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useId, useState, useTransition, type ReactNode } from "react";
import type { ActionResult } from "@/lib/action";

const ErrorsContext = createContext<Record<string, string>>({});
const FormIdContext = createContext("");

type Action = (fd: FormData) => Promise<ActionResult<{ redirectTo?: string } | undefined>>;

/** Formular, das eine Server Action aufruft und Fehler/Feldfehler anzeigt. */
export function ActionForm({ action, children, submit, className }: { action: Action; children: ReactNode; submit: string; className?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const formId = useId();

  return (
    <form
      className={className ?? "space-y-4"}
      onSubmit={(ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.currentTarget);
        start(async () => {
          setError(null);
          setMessage(null);
          setFields({});
          const res = await action(fd);
          if (!res.ok) {
            setError(res.error);
            setFields(res.fieldErrors ?? {});
            return;
          }
          if (res.message) setMessage(res.message);
          const to = res.data?.redirectTo;
          if (to) router.push(to);
          router.refresh();
        });
      }}
    >
      <FormIdContext.Provider value={formId}><ErrorsContext.Provider value={fields}>{children}</ErrorsContext.Provider></FormIdContext.Provider>
      {error && <p role="alert" className="border-l-4 border-red bg-red/10 px-3 py-2 text-sm font-semibold text-red-dark">{error}</p>}
      {message && <p role="status" className="border-l-4 border-navy bg-navy/10 px-3 py-2 text-sm font-semibold text-navy">{message}</p>}
      <button type="submit" disabled={pending} className="btn btn-red w-full">{pending ? "Bitte warten …" : submit}</button>
    </form>
  );
}

export function Field({ name, label, type = "text", autoComplete, required = true, children }: { name: string; label: string; type?: string; autoComplete?: string; required?: boolean; children?: ReactNode }) {
  const error = useContext(ErrorsContext)[name];
  const id = `${useContext(FormIdContext)}-${name}`;
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      {children ?? <input id={id} name={name} type={type} autoComplete={autoComplete} required={required} className="field" aria-invalid={!!error} />}
      {error && <p className="mt-1 text-sm font-semibold text-red-dark">{error}</p>}
    </div>
  );
}

export function SelectField({ name, label, placeholder, options }: { name: string; label: string; placeholder: string; options: { value: string; label: string }[] }) {
  return (
    <Field name={name} label={label}>
      <SelectInner name={name} placeholder={placeholder} options={options} />
    </Field>
  );
}

function SelectInner({ name, placeholder, options }: { name: string; placeholder: string; options: { value: string; label: string }[] }) {
  const id = `${useContext(FormIdContext)}-${name}`;
  const error = useContext(ErrorsContext)[name];
  return (
    <select id={id} name={name} required defaultValue="" className="field" aria-invalid={!!error}>
      <option value="" disabled>{placeholder}</option>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

export function FileField({ name, label, accept }: { name: string; label: string; accept: string }) {
  return (
    <Field name={name} label={label}>
      <FileInner name={name} accept={accept} />
    </Field>
  );
}

function FileInner({ name, accept }: { name: string; accept: string }) {
  const id = `${useContext(FormIdContext)}-${name}`;
  return <input id={id} name={name} type="file" accept={accept} required className="field file:mr-4 file:border-0 file:bg-navy file:px-3 file:py-1.5 file:text-xs file:font-bold file:uppercase file:text-white" />;
}
