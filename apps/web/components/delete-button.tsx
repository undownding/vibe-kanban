"use client";

import { useTransition } from "react";

/**
 * Generic delete button that invokes a bound server action. The action is bound
 * server-side (e.g. `deleteIssueAction.bind(null, key)`) and passed in as a prop.
 */
export function DeleteButton({
  action,
  confirmText,
  label,
  className,
}: {
  action: () => Promise<void>;
  confirmText: string;
  label: string;
  className?: string;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (confirm(confirmText)) startTransition(() => action());
      }}
      className={
        className ??
        "rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
      }
    >
      {pending ? "Deleting…" : label}
    </button>
  );
}
