"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { STATUS_ORDER, STATUS_META } from "../lib/status";
import { createIssueAction } from "../app/actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
    >
      {pending ? "Creating…" : "Create issue"}
    </button>
  );
}

export function CreateIssueForm() {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
      >
        + New issue
      </button>
    );
  }

  return (
    <form
      action={createIssueAction}
      className="space-y-3 rounded-lg border border-gray-200 bg-white p-4"
    >
      <input
        name="title"
        required
        autoFocus
        placeholder="Issue title"
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
      />
      <textarea
        name="body"
        rows={3}
        placeholder="Description (markdown supported)"
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
      />
      <input
        name="urls"
        placeholder="Related URLs (comma or newline separated)"
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
      />
      <div className="flex items-center gap-3">
        <select
          name="status"
          defaultValue="todo"
          className="rounded-md border border-gray-300 px-2 py-1.5 text-sm"
        >
          {STATUS_ORDER.map((s) => (
            <option key={s} value={s}>
              {STATUS_META[s].label}
            </option>
          ))}
        </select>
        <SubmitButton />
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-sm text-gray-500 hover:text-gray-900"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
