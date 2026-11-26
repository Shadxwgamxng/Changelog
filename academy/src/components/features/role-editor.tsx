"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setRoleAction } from "@/server/actions/members";
import { YOUTHS, youthLabel, type YouthKey } from "@/lib/validation";

type Role = "SPIELER" | "TRAINER" | "ADMIN";

export function RoleEditor({ userId, role: initialRole, youths: initialYouths }: { userId: string; role: Role; youths: YouthKey[] }) {
  const router = useRouter();
  const [role, setRole] = useState<Role>(initialRole);
  const [youths, setYouths] = useState<YouthKey[]>(initialYouths);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <select className="field !w-auto !py-2" value={role} onChange={(e) => setRole(e.target.value as Role)} aria-label="Rolle">
        <option value="SPIELER">Spieler</option>
        <option value="TRAINER">Trainer</option>
        <option value="ADMIN">Admin</option>
      </select>
      {role === "TRAINER" && (
        <fieldset className="flex flex-wrap gap-2" aria-label="Jugenden">
          {YOUTHS.map((y) => (
            <label key={y} className="flex items-center gap-1 text-xs font-bold" title={youthLabel(y)}>
              <input type="checkbox" className="accent-red" checked={youths.includes(y)} onChange={(e) => setYouths(e.target.checked ? [...youths, y] : youths.filter((v) => v !== y))} />{y}
            </label>
          ))}
        </fieldset>
      )}
      <button
        className="btn btn-navy !px-4 !py-2"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await setRoleAction({ userId, role, youths });
            setMsg(res.ok ? "Gespeichert" : res.error);
            router.refresh();
          })
        }
      >Speichern</button>
      {msg && <span role="status" className="text-xs font-semibold">{msg}</span>}
    </div>
  );
}
