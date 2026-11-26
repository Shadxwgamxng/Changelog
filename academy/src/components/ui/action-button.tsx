"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { ActionResult } from "@/lib/action";

export function ActionButton({ action, children, className = "btn btn-navy", confirm }: { action: () => Promise<ActionResult>; children: React.ReactNode; className?: string; confirm?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <span className="inline-flex flex-col">
      <button
        type="button"
        disabled={pending}
        className={className}
        onClick={() => {
          if (confirm && !window.confirm(confirm)) return;
          start(async () => {
            const res = await action();
            setError(res.ok ? null : res.error);
            router.refresh();
          });
        }}
      >
        {pending ? "…" : children}
      </button>
      {error && <span role="alert" className="mt-1 text-xs font-semibold text-red-dark">{error}</span>}
    </span>
  );
}
