"use client";

import { useTransition } from "react";
import type { IssueStatus } from "@vibe-kanban/server";
import { STATUS_ORDER, STATUS_META } from "../lib/status";
import { updateStatusAction } from "../app/actions";

export function StatusSelect({ issueKey, status }: { issueKey: string; status: IssueStatus }) {
  const [pending, startTransition] = useTransition();

  return (
    <select
      value={status}
      disabled={pending}
      onChange={(e) => {
        const next = e.target.value as IssueStatus;
        startTransition(() => updateStatusAction(issueKey, next));
      }}
      className="rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm disabled:opacity-50"
    >
      {STATUS_ORDER.map((s) => (
        <option key={s} value={s}>
          {STATUS_META[s].label}
        </option>
      ))}
    </select>
  );
}
