"use client";

import { useFormStatus } from "react-dom";
import { addCommentAction } from "../app/actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
    >
      {pending ? "Adding…" : "Comment"}
    </button>
  );
}

export function AddCommentForm({ issueKey }: { issueKey: string }) {
  return (
    <form action={addCommentAction.bind(null, issueKey)} className="space-y-2">
      <input
        name="title"
        placeholder="Title (optional)"
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
      />
      <textarea
        name="body"
        rows={3}
        required
        placeholder="Add a comment (markdown supported)"
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
      />
      <SubmitButton />
    </form>
  );
}
